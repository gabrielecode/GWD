import { ChangeEvent, DragEvent, FormEvent, useEffect, useMemo, useState } from 'react';
import {
  Download,
  Eye,
  File,
  FileText,
  Image as ImageIcon,
  Loader2,
  Plus,
  Search,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react';
import { Affiliate, SharedDocument } from '../../types/affiliate';
import { affiliateApi } from '../../lib/affiliateClient';

interface DocumentsPanelProps {
  mode: 'admin' | 'affiliate';
  documents: SharedDocument[];
  affiliates?: Affiliate[];
  currentAffiliateId?: string;
  onRefresh: () => Promise<void>;
  onError?: (msg: string) => void;
  onNotice?: (msg: string) => void;
  openUploadSignal?: number;
}

const MAX_FILE_BYTES = Math.floor(3.2 * 1024 * 1024);

function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function getFileCategory(fileType: string, fileName: string): 'pdf' | 'image' | 'other' {
  const lowerType = (fileType || '').toLowerCase();
  const lowerName = (fileName || '').toLowerCase();
  if (lowerType.includes('pdf') || lowerName.endsWith('.pdf')) return 'pdf';
  if (
    lowerType.startsWith('image/') ||
    /\.(png|jpe?g|webp|gif|svg|bmp|avif)$/.test(lowerName)
  ) {
    return 'image';
  }
  return 'other';
}

export function DocumentsPanel({
  mode,
  documents,
  affiliates = [],
  currentAffiliateId,
  onRefresh,
  onError,
  onNotice,
  openUploadSignal,
}: DocumentsPanelProps) {
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterScope, setFilterScope] = useState<'all' | 'from_admin' | 'from_affiliate'>('all');
  const [dragOver, setDragOver] = useState(false);
  const [busy, setBusy] = useState(false);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [previewDoc, setPreviewDoc] = useState<{
    doc: SharedDocument;
    objectUrl: string;
    category: 'pdf' | 'image';
  } | null>(null);

  const [form, setForm] = useState({
    title: '',
    description: '',
    target_affiliate_id: '',
    file_name: '',
    file_type: '',
    file_size: 0,
    file_data: '',
  });

  useEffect(() => {
    if (openUploadSignal && openUploadSignal > 0) {
      setForm({
        title: '',
        description: '',
        target_affiliate_id: '',
        file_name: '',
        file_type: '',
        file_size: 0,
        file_data: '',
      });
      setShowUploadModal(true);
    }
  }, [openUploadSignal]);

  useEffect(() => {
    return () => {
      if (previewDoc?.objectUrl) {
        URL.revokeObjectURL(previewDoc.objectUrl);
      }
    };
  }, [previewDoc]);

  const affiliateById = useMemo(() => {
    const m = new Map<string, Affiliate>();
    for (const a of affiliates) m.set(a.id, a);
    return m;
  }, [affiliates]);

  const filteredDocuments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return documents.filter((doc) => {
      if (filterScope === 'from_admin' && doc.uploader_role !== 'admin') return false;
      if (filterScope === 'from_affiliate' && doc.uploader_role !== 'affiliate') return false;
      if (!q) return true;
      return (
        doc.title.toLowerCase().includes(q) ||
        doc.file_name.toLowerCase().includes(q) ||
        (doc.description || '').toLowerCase().includes(q) ||
        doc.uploaded_by.toLowerCase().includes(q)
      );
    });
  }, [documents, filterScope, searchQuery]);

  const readSelectedFile = (file: globalThis.File | undefined | null) => {
    if (!file) return;
    if (file.size === 0) {
      onError?.('Il file selezionato è vuoto.');
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      onError?.(
        `Il file "${file.name}" (${formatFileSize(file.size)}) supera il limite massimo di 3.2 MB.`
      );
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({
        ...prev,
        file_name: file.name,
        file_type: file.type || 'application/octet-stream',
        file_size: file.size,
        file_data: String(reader.result || ''),
        title: prev.title || file.name.replace(/\.[^/.]+$/, ''),
      }));
    };
    reader.onerror = () => {
      onError?.('Impossibile leggere il file selezionato.');
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    readSelectedFile(e.target.files?.[0]);
  };

  const handleDrop = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setDragOver(false);
    readSelectedFile(e.dataTransfer.files?.[0]);
  };

  const handleUploadSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    if (!form.file_data) {
      onError?.('Seleziona un file PDF, immagine o documento da caricare.');
      return;
    }
    setBusy(true);
    try {
      const payload = {
        title: form.title,
        description: form.description || null,
        file_name: form.file_name,
        file_type: form.file_type,
        file_size: form.file_size,
        file_data: form.file_data,
        ...(mode === 'admin' ? { target_affiliate_id: form.target_affiliate_id || null } : {}),
      };

      if (mode === 'admin') {
        await affiliateApi.createAdminDocument(payload);
      } else {
        await affiliateApi.createPortalDocument(payload);
      }

      setShowUploadModal(false);
      setForm({
        title: '',
        description: '',
        target_affiliate_id: '',
        file_name: '',
        file_type: '',
        file_size: 0,
        file_data: '',
      });
      onNotice?.(`File "${payload.file_name}" caricato e disponibile per il download.`);
      await onRefresh();
    } catch (err) {
      onError?.(err instanceof Error ? err.message : 'Caricamento documento fallito.');
    } finally {
      setBusy(false);
    }
  };

  const handleDownload = async (doc: SharedDocument) => {
    if (downloadingId) return;
    setDownloadingId(doc.id);
    try {
      const scope = mode === 'admin' ? 'admin' : 'portal';
      const { blob, fileName } = await affiliateApi.downloadDocumentBlob(
        scope,
        doc.id,
        doc.file_name
      );
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
    } catch (err) {
      onError?.(err instanceof Error ? err.message : 'Download file non riuscito.');
    } finally {
      setDownloadingId(null);
    }
  };

  const handlePreview = async (doc: SharedDocument) => {
    const category = getFileCategory(doc.file_type, doc.file_name);
    if (category === 'other' || downloadingId) return;
    setDownloadingId(doc.id);
    try {
      const scope = mode === 'admin' ? 'admin' : 'portal';
      const { blob } = await affiliateApi.downloadDocumentBlob(scope, doc.id, doc.file_name);
      const objectUrl = URL.createObjectURL(blob);
      if (previewDoc?.objectUrl) {
        URL.revokeObjectURL(previewDoc.objectUrl);
      }
      setPreviewDoc({ doc, objectUrl, category });
    } catch (err) {
      onError?.(err instanceof Error ? err.message : 'Anteprima file non riuscita.');
    } finally {
      setDownloadingId(null);
    }
  };

  const handleDelete = async (doc: SharedDocument) => {
    if (busy) return;
    setBusy(true);
    try {
      if (mode === 'admin') {
        await affiliateApi.deleteAdminDocument(doc.id);
      } else {
        await affiliateApi.deletePortalDocument(doc.id);
      }
      onNotice?.(`Documento "${doc.title}" eliminato.`);
      await onRefresh();
    } catch (err) {
      onError?.(err instanceof Error ? err.message : 'Eliminazione documento fallita.');
    } finally {
      setBusy(false);
    }
  };

  const closePreview = () => {
    if (previewDoc?.objectUrl) {
      URL.revokeObjectURL(previewDoc.objectUrl);
    }
    setPreviewDoc(null);
  };

  return (
    <section className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-sm font-semibold text-[#FAFAF9] flex items-center gap-2">
            <FileText className="h-4 w-4 text-[#2DD4BF]" aria-hidden="true" />
            <span>
              {mode === 'admin'
                ? `Archivio Documenti & File (${documents.length})`
                : `Documenti & Risorse (${documents.length})`}
            </span>
          </h2>
          <p className="text-xs text-[#A8A29E]">
            {mode === 'admin'
              ? 'Carica PDF, immagini, contratti o listini per tutti gli agenti o per un singolo partner, e scarica i file caricati dagli agenti dopo il login.'
              : 'Scarica i documenti aziendali condivisi da Kreativalab e carica i tuoi file (contratti firmati, documenti fiscali, immagini o allegati) in modo riservato.'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setForm({
              title: '',
              description: '',
              target_affiliate_id: '',
              file_name: '',
              file_type: '',
              file_size: 0,
              file_data: '',
            });
            setShowUploadModal(true);
          }}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#2DD4BF] px-4 py-2 text-xs font-semibold text-[#0C0A09] hover:opacity-90 cursor-pointer shrink-0 min-h-[38px]"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Carica Documento / File</span>
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#1C1917] border border-[#292524] p-1 w-fit">
          {(
            [
              { id: 'all', label: 'Tutti' },
              {
                id: 'from_admin',
                label: mode === 'admin' ? 'Caricati da Admin' : 'Da Kreativalab',
              },
              {
                id: 'from_affiliate',
                label: mode === 'admin' ? 'Caricati da Agenti' : 'I tuoi caricamenti',
              },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilterScope(f.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                filterScope === f.id
                  ? 'bg-[#FAFAF9] text-[#0C0A09] font-semibold'
                  : 'text-[#A8A29E] hover:text-[#FAFAF9]'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search
            className="h-4 w-4 text-[#A8A29E] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cerca titolo o nome file..."
            className="w-full rounded-lg border border-[#292524] bg-[#1C1917] pl-9 pr-3 py-2 text-xs text-[#FAFAF9] placeholder:text-[#A8A29E]/60 focus:border-[#2DD4BF] focus:outline-none min-h-[36px]"
          />
        </div>
      </div>

      {/* Document Table */}
      <div className="rounded-xl border border-[#292524] bg-[#1C1917] overflow-hidden">
        {filteredDocuments.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <p className="text-sm font-medium text-[#FAFAF9]">
              {documents.length === 0
                ? 'Nessun documento disponibile'
                : 'Nessun documento corrisponde ai filtri'}
            </p>
            <p className="text-xs text-[#A8A29E] max-w-md mx-auto">
              {mode === 'admin'
                ? 'Carica un PDF, un’immagine o un file generico da condividere con gli agenti.'
                : 'Qui troverai i documenti condivisi da Kreativalab e potrai caricare i tuoi file o allegati.'}
            </p>
            {documents.length === 0 && (
              <button
                type="button"
                onClick={() => setShowUploadModal(true)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#2DD4BF] px-4 py-2 text-xs font-semibold text-[#0C0A09] cursor-pointer min-h-[40px]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Carica Primo File</span>
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#292524] text-[#A8A29E]">
                  <th className="py-3 px-4 font-medium">Documento</th>
                  <th className="py-3 px-4 font-medium">File &amp; Formato</th>
                  <th className="py-3 px-4 font-medium">Visibilità / Origine</th>
                  <th className="py-3 px-4 font-medium">Data</th>
                  <th className="py-3 px-4 font-medium text-right">Azioni</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#292524]">
                {filteredDocuments.map((doc) => {
                  const category = getFileCategory(doc.file_type, doc.file_name);
                  const targetAff = doc.target_affiliate_id
                    ? affiliateById.get(doc.target_affiliate_id)
                    : null;
                  const uploaderAff = doc.uploader_affiliate_id
                    ? affiliateById.get(doc.uploader_affiliate_id)
                    : null;
                  const canDelete =
                    mode === 'admin' ||
                    (doc.uploader_role === 'affiliate' &&
                      Boolean(currentAffiliateId) &&
                      doc.uploader_affiliate_id === currentAffiliateId);
                  const canPreview = category === 'pdf' || category === 'image';
                  const isDownloading = downloadingId === doc.id;

                  return (
                    <tr key={doc.id} className="hover:bg-[#0C0A09]/40 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="flex items-start gap-2.5">
                          <div className="mt-0.5 rounded-md border border-[#292524] bg-[#0C0A09] p-1.5 text-[#2DD4BF] shrink-0">
                            {category === 'image' ? (
                              <ImageIcon className="h-4 w-4" aria-hidden="true" />
                            ) : category === 'pdf' ? (
                              <FileText className="h-4 w-4" aria-hidden="true" />
                            ) : (
                              <File className="h-4 w-4" aria-hidden="true" />
                            )}
                          </div>
                          <div>
                            <div className="font-medium text-[#FAFAF9]">{doc.title}</div>
                            {doc.description && (
                              <div className="text-[#A8A29E] mt-0.5 max-w-md">{doc.description}</div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-mono">
                        <div className="text-[#2DD4BF] break-all max-w-[220px]">{doc.file_name}</div>
                        <div className="text-[11px] text-[#A8A29E] mt-0.5">
                          {formatFileSize(doc.file_size)} ·{' '}
                          {category === 'pdf'
                            ? 'PDF'
                            : category === 'image'
                              ? 'IMMAGINE'
                              : doc.file_name.split('.').pop()?.toUpperCase() || 'FILE'}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-[#A8A29E]">
                        {doc.uploader_role === 'affiliate' ? (
                          <div>
                            <span className="text-[#FBBF24] font-medium">
                              {mode === 'admin'
                                ? `Inviato da Agente${uploaderAff ? `: ${uploaderAff.name}` : ''}`
                                : 'Caricato da te'}
                            </span>
                            <div className="text-[11px] mt-0.5">{doc.uploaded_by}</div>
                          </div>
                        ) : targetAff ? (
                          <div>
                            <span className="text-[#FAFAF9] font-medium">
                              Riservato: {targetAff.name} ({targetAff.code})
                            </span>
                            <div className="text-[11px] mt-0.5">Da Admin ({doc.uploaded_by})</div>
                          </div>
                        ) : doc.target_affiliate_id ? (
                          <div>
                            <span className="text-[#FAFAF9] font-medium">
                              {mode === 'affiliate'
                                ? 'Riservato a te da Kreativalab'
                                : 'Agente specifico'}
                            </span>
                            <div className="text-[11px] mt-0.5">Da Admin ({doc.uploaded_by})</div>
                          </div>
                        ) : (
                          <div>
                            <span className="text-[#2DD4BF] font-medium">
                              Tutti gli agenti attivi
                            </span>
                            <div className="text-[11px] mt-0.5">Da Admin ({doc.uploaded_by})</div>
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-[#A8A29E] whitespace-nowrap">
                        {doc.created_at.slice(0, 10)}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          {canPreview && (
                            <button
                              type="button"
                              disabled={isDownloading}
                              onClick={() => void handlePreview(doc)}
                              title="Anteprima"
                              className="inline-flex items-center gap-1 rounded-md border border-[#292524] bg-[#0C0A09] px-2.5 py-1.5 text-xs font-medium text-[#FAFAF9] hover:border-[#2DD4BF] transition-colors cursor-pointer disabled:opacity-50"
                            >
                              <Eye className="h-3.5 w-3.5 text-[#2DD4BF]" aria-hidden="true" />
                              <span className="hidden sm:inline">Anteprima</span>
                            </button>
                          )}
                          <button
                            type="button"
                            disabled={isDownloading}
                            onClick={() => void handleDownload(doc)}
                            className="inline-flex items-center gap-1 rounded-md bg-[#2DD4BF] px-3 py-1.5 text-xs font-semibold text-[#0C0A09] hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-50"
                          >
                            {isDownloading ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                            ) : (
                              <Download className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                            <span>Scarica</span>
                          </button>
                          {canDelete && (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => void handleDelete(doc)}
                              title="Elimina documento"
                              className="inline-flex items-center gap-1 rounded-md border border-[#292524] bg-[#0C0A09] px-2.5 py-1.5 text-xs text-[#A8A29E] hover:border-[#FB923C] hover:text-[#FB923C] transition-colors cursor-pointer disabled:opacity-50"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* UPLOAD MODAL */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-lg rounded-xl border border-[#292524] bg-[#1C1917] p-6 space-y-4 text-xs max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#FAFAF9]">
                Carica PDF, Immagine o File
              </h2>
              <button
                type="button"
                onClick={() => setShowUploadModal(false)}
                className="text-[#A8A29E] hover:text-[#FAFAF9] cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <p className="text-[#A8A29E] leading-relaxed">
              {mode === 'admin'
                ? 'Carica qualsiasi file (PDF, JPG, PNG, DOCX, XLSX, ZIP, ecc. max 3.2 MB). Sarà scaricabile dopo il login dagli agenti autorizzati.'
                : 'Carica un PDF, un’immagine o un altro file (max 3.2 MB). Il file sarà visibile e scaricabile dopo il login sia da te che dagli amministratori Kreativalab.'}
            </p>

            <form onSubmit={handleUploadSubmit} className="space-y-3.5">
              <label
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOver(true);
                }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                className={`flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed p-5 text-center cursor-pointer transition-colors ${
                  dragOver
                    ? 'border-[#2DD4BF] bg-[#2DD4BF]/10'
                    : 'border-[#292524] bg-[#0C0A09] hover:border-[#2DD4BF]/60'
                }`}
              >
                <UploadCloud className="h-6 w-6 text-[#2DD4BF]" aria-hidden="true" />
                <div className="space-y-0.5">
                  <p className="font-medium text-[#FAFAF9]">
                    Trascina qui il file oppure clicca per selezionarlo
                  </p>
                  <p className="text-[11px] text-[#A8A29E]">
                    PDF, Immagini (PNG, JPG, WEBP), Word, Excel, ZIP · Max 3.2 MB
                  </p>
                </div>
                <input type="file" onChange={handleFileChange} className="sr-only" />
              </label>

              {form.file_name && (
                <div className="rounded-lg border border-[#2DD4BF]/40 bg-[#0C0A09] px-3 py-2 flex items-center justify-between gap-2">
                  <span className="font-mono text-[#2DD4BF] truncate">{form.file_name}</span>
                  <span className="font-mono text-[11px] text-[#A8A29E] shrink-0">
                    {formatFileSize(form.file_size)}
                  </span>
                </div>
              )}

              <div>
                <label className="block text-[#A8A29E] mb-1">Titolo Documento *</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                  placeholder="Es. Contratto Mandato Firmato / Listino Servizi 2026"
                  className="w-full rounded-lg border border-[#292524] bg-[#0C0A09] px-3 py-2 text-[#FAFAF9]"
                />
              </div>

              <div>
                <label className="block text-[#A8A29E] mb-1">Descrizione / Note (opzionale)</label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                  placeholder="Eventuali istruzioni o dettagli sul documento..."
                  className="w-full rounded-lg border border-[#292524] bg-[#0C0A09] px-3 py-2 text-[#FAFAF9]"
                />
              </div>

              {mode === 'admin' && (
                <div>
                  <label className="block text-[#A8A29E] mb-1">Destinatario</label>
                  <select
                    value={form.target_affiliate_id}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, target_affiliate_id: e.target.value }))
                    }
                    className="w-full rounded-lg border border-[#292524] bg-[#0C0A09] px-3 py-2 text-[#FAFAF9]"
                  >
                    <option value="">Tutti gli agenti attivi (Area Agenti)</option>
                    {affiliates.map((a) => (
                      <option key={a.id} value={a.id}>
                        Agente specifico: {a.name} ({a.code})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  className="rounded-lg border border-[#292524] bg-[#0C0A09] px-4 py-2 text-[#A8A29E] cursor-pointer"
                >
                  Annulla
                </button>
                <button
                  type="submit"
                  disabled={busy || !form.file_data}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#2DD4BF] px-4 py-2 font-semibold text-[#0C0A09] cursor-pointer disabled:opacity-50"
                >
                  {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
                  <span>Carica &amp; Salva File</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PREVIEW MODAL (Images & PDF) */}
      {previewDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="w-full max-w-4xl rounded-xl border border-[#292524] bg-[#1C1917] p-4 sm:p-5 space-y-4 max-h-[92vh] flex flex-col">
            <div className="flex items-center justify-between gap-3 border-b border-[#292524] pb-3">
              <div className="min-w-0">
                <h3 className="font-display text-sm sm:text-base font-bold text-[#FAFAF9] truncate">
                  {previewDoc.doc.title}
                </h3>
                <p className="font-mono text-[11px] text-[#A8A29E] truncate">
                  {previewDoc.doc.file_name} · {formatFileSize(previewDoc.doc.file_size)}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => void handleDownload(previewDoc.doc)}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#2DD4BF] px-3 py-1.5 text-xs font-semibold text-[#0C0A09] cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Scarica</span>
                </button>
                <button
                  type="button"
                  onClick={closePreview}
                  className="rounded-lg border border-[#292524] bg-[#0C0A09] p-1.5 text-[#A8A29E] hover:text-[#FAFAF9] cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
            <div className="flex-1 min-h-[360px] rounded-lg border border-[#292524] bg-[#0C0A09] overflow-hidden flex items-center justify-center">
              {previewDoc.category === 'image' ? (
                <img
                  src={previewDoc.objectUrl}
                  alt={previewDoc.doc.title}
                  className="max-w-full max-h-[72vh] object-contain"
                />
              ) : (
                <iframe
                  src={previewDoc.objectUrl}
                  title={previewDoc.doc.title}
                  className="w-full h-[72vh] border-0"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
