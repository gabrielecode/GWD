import express, { NextFunction, Request, Response } from 'express';
import {
  approvePendingQuote,
  createAdminAccount,
  createAffiliate,
  createCustomer,
  createLead,
  createQuote,
  createSalesFromEntry,
  deleteAffiliate,
  findAffiliateByAuthUser,
  generateMonthlyPayouts,
  getAdminOverview,
  getAffiliatePortalData,
  getAuthConfigStatus,
  listAdminAccounts,
  listAllQuotes,
  listMyQuotes,
  loginAdminLocal,
  loginAffiliateLocal,
  notifyQuotePendingReview,
  previewMonthlyPayouts,
  QuoteStatus,
  registerAffiliateAccount,
  removeAdminAccount,
  resendAffiliateNotifications,
  reverseSale,
  reviewApplication,
  sendTestResendNotification,
  ServiceError,
  setupInitialAdminPassword,
  submitAffiliateInvoice,
  submitApplication,
  updateAdminQuoteStatus,
  updateAffiliate,
  updateLeadStatus,
  updatePayoutStatus,
  createSharedDocument,
  deleteSharedDocument,
  getSharedDocumentForDownload,
  listSharedDocuments,
} from './affiliateService.js';
import { verifySessionToken } from './auth.js';
import {
  getSqliteDb,
  getSupabaseAdmin,
  getSupabaseBaseAdminClient,
  getSupabaseConfig,
  isConfiguredAdminEmail,
  requestAuthStorage,
} from './db.js';
import { sendQuoteEmail } from './emailService.js';
import { QUOTE_CONFIG } from '../src/data/quotePricing.js';
import { AffiliateStatus } from '../src/types/affiliate.js';

interface AuthenticatedRequest extends Request {
  authRole?: 'admin' | 'affiliate';
  authEmail?: string;
  affiliateId?: string;
  affiliateStatus?: 'active' | 'disabled' | 'pending_approval';
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || typeof header !== 'string') return null;
  if (!header.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  return token.length > 0 ? token : null;
}

async function isEmailInAdminDirectory(email?: string | null): Promise<boolean> {
  if (!email) return false;
  const norm = email.trim().toLowerCase();
  if (!norm) return false;
  if (isConfiguredAdminEmail(norm)) return true;

  try {
    const db = getSqliteDb();
    const row = db
      .prepare('SELECT id FROM admin_users WHERE lower(email) = ?')
      .get(norm) as { id?: string } | undefined;
    if (row?.id) return true;
  } catch {
    // ignore if SQLite unavailable
  }

  const supabase = getSupabaseAdmin();
  if (supabase) {
    try {
      const { data } = await supabase
        .from('admin_users')
        .select('id')
        .ilike('email', norm)
        .maybeSingle();
      if (data?.id) return true;
    } catch {
      // ignore if public.admin_users table not yet created
    }
  }
  return false;
}

async function resolveAuth(req: AuthenticatedRequest): Promise<boolean> {
  const token = extractBearerToken(req);
  if (!token) return false;

  const store = requestAuthStorage.getStore();
  if (store) {
    store.token = token;
  }

  // First check if token is a locally signed HMAC session token
  const localSession = verifySessionToken(token);
  if (localSession) {
    req.authRole = localSession.role;
    req.authEmail = localSession.email;
    req.affiliateId = localSession.affiliateId;
    if (store) {
      store.role = localSession.role;
      store.email = localSession.email;
    }

    if (localSession.role === 'affiliate' && localSession.affiliateId) {
      try {
        const db = getSqliteDb();
        const aff = db
          .prepare('SELECT status FROM affiliates WHERE id = ?')
          .get(localSession.affiliateId) as { status?: AffiliateStatus } | undefined;
        if (aff) {
          req.affiliateStatus = aff.status;
        }
      } catch {
        // ignore sqlite lookup errors in supabase mode
      }
    }
    return true;
  }

  const supabase = getSupabaseBaseAdminClient() || getSupabaseAdmin();
  if (supabase) {
    const { data, error } = await supabase.auth.getUser(token);
    if (error || !data?.user) return false;
    const user = data.user;
    const appRole =
      (user.app_metadata?.role as string | undefined) ||
      (user.user_metadata?.role as string | undefined);

    const isAdminUser =
      appRole === 'admin' ||
      isConfiguredAdminEmail(user.email) ||
      (await isEmailInAdminDirectory(user.email));

    if (isAdminUser) {
      req.authRole = 'admin';
      req.authEmail = user.email || 'admin@kreativalab.ch';
      if (store) {
        store.role = 'admin';
        store.email = req.authEmail;
        store.userId = user.id;
      }

      // Auto-sync app_metadata.role = 'admin' in background if service_role is available
      const cfg = getSupabaseConfig();
      if (cfg.isServiceRole && user.app_metadata?.role !== 'admin') {
        void supabase.auth.admin
          .updateUserById(user.id, {
            app_metadata: { ...(user.app_metadata || {}), role: 'admin' },
          })
          .catch(() => {});
      }
      return true;
    }

    const aff = await findAffiliateByAuthUser(user.id, user.email);
    if (aff) {
      req.authRole = 'affiliate';
      req.authEmail = aff.email;
      req.affiliateId = aff.id;
      req.affiliateStatus = aff.status;
      if (store) {
        store.role = 'affiliate';
        store.email = aff.email;
        store.userId = user.id;
      }
      return true;
    }
    return false;
  }

  return false;
}

function asyncHandler(
  fn: (req: AuthenticatedRequest, res: Response, next: NextFunction) => Promise<void>
) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    fn(req, res, next).catch((err: unknown) => {
      if (err instanceof ServiceError) {
        res.status(err.statusCode).json({ error: err.message });
        return;
      }
      const message = err instanceof Error ? err.message : 'Errore interno del server.';
      res.status(500).json({ error: message });
    });
  };
}

async function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const ok = await resolveAuth(req);
  if (!ok) {
    res.status(401).json({ error: 'Autenticazione richiesta.' });
    return;
  }
  if (req.authRole !== 'admin') {
    res.status(403).json({ error: 'Accesso riservato agli amministratori.' });
    return;
  }
  next();
}

async function requireAffiliate(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const ok = await resolveAuth(req);
  if (!ok) {
    res.status(401).json({ error: 'Accesso agente richiesto.' });
    return;
  }
  if (req.authRole !== 'affiliate' || !req.affiliateId) {
    res.status(403).json({ error: 'Account non associato a un profilo agente.' });
    return;
  }
  if (req.affiliateStatus && req.affiliateStatus !== 'active') {
    res.status(403).json({
      error:
        req.affiliateStatus === 'pending_approval'
          ? 'Account in attesa di approvazione da Kreativalab.'
          : 'Account agente disabilitato. Contatta Kreativalab.',
    });
    return;
  }
  next();
}

export function createAffiliateRouter(): express.Router {
  const router = express.Router();
  router.use((req, _res, next) => {
    const token = extractBearerToken(req) || undefined;
    requestAuthStorage.run({ token }, () => {
      const bodyReq = req as Request & { _body?: boolean };
      if (bodyReq.body !== undefined) {
        if (typeof bodyReq.body === 'string') {
          try {
            bodyReq.body = JSON.parse(bodyReq.body);
            bodyReq._body = true;
          } catch {
            // Let express.json() handle malformed payload or empty body
          }
        } else if (typeof bodyReq.body === 'object') {
          bodyReq._body = true;
        }
      }
      next();
    });
  });
  router.use(express.json({ limit: '6mb' }));

  // Public auth status & login routes
  router.get(
    '/auth/status',
    asyncHandler(async (_req, res) => {
      const status = await getAuthConfigStatus();
      res.json(status);
    })
  );

  router.post(
    '/auth/setup-admin',
    asyncHandler(async (req, res) => {
      const password = typeof req.body?.password === 'string' ? req.body.password : '';
      const result = setupInitialAdminPassword(password);
      res.status(201).json(result);
    })
  );

  router.post(
    '/auth/create-admin',
    asyncHandler(async (req, res) => {
      const hasAuth = await resolveAuth(req).catch(() => false);
      const result = await createAdminAccount({
        email: typeof req.body?.email === 'string' ? req.body.email : '',
        password: typeof req.body?.password === 'string' ? req.body.password : '',
        master_passcode: typeof req.body?.master_passcode === 'string' ? req.body.master_passcode : undefined,
        requester_is_admin: hasAuth && req.authRole === 'admin',
      });
      res.status(201).json(result);
    })
  );

  router.post(
    '/auth/admin-login',
    asyncHandler(async (req, res) => {
      const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode : '';
      const email = typeof req.body?.email === 'string' ? req.body.email : undefined;
      const result = loginAdminLocal(passcode, email);
      res.json(result);
    })
  );

  router.post(
    '/auth/register',
    asyncHandler(async (req, res) => {
      const result = await registerAffiliateAccount({
        name: typeof req.body?.name === 'string' ? req.body.name : '',
        email: typeof req.body?.email === 'string' ? req.body.email : '',
        password: typeof req.body?.password === 'string' ? req.body.password : '',
        phone: typeof req.body?.phone === 'string' ? req.body.phone : undefined,
        company_name: typeof req.body?.company_name === 'string' ? req.body.company_name : undefined,
        canton: typeof req.body?.canton === 'string' ? req.body.canton : '',
        accept_terms: Boolean(req.body?.accept_terms),
      });
      res.status(201).json(result);
    })
  );

  router.post(
    '/auth/affiliate-login',
    asyncHandler(async (req, res) => {
      const email = typeof req.body?.email === 'string' ? req.body.email : '';
      const password = typeof req.body?.password === 'string' ? req.body.password : '';
      const result = await loginAffiliateLocal(email, password);
      res.json(result);
    })
  );

  router.get(
    '/auth/me',
    asyncHandler(async (req, res) => {
      const ok = await resolveAuth(req);
      if (!ok) {
        res.status(401).json({ error: 'Sessione non valida.' });
        return;
      }
      if (req.authRole === 'affiliate' && req.affiliateStatus && req.affiliateStatus !== 'active') {
        res.status(403).json({
          error:
            req.affiliateStatus === 'pending_approval'
              ? 'Account in attesa di approvazione da Kreativalab.'
              : 'Account agente disabilitato. Contatta Kreativalab.',
        });
        return;
      }
      res.json({
        role: req.authRole,
        email: req.authEmail,
        affiliateId: req.affiliateId ?? null,
      });
    })
  );

  // Public application submission
  router.post(
    '/applications',
    asyncHandler(async (req, res) => {
      const created = await submitApplication(req.body ?? {});
      res.status(201).json({ application: created });
    })
  );

  // ---------------- ADMIN ROUTES ----------------
  router.get(
    '/admin/overview',
    requireAdmin,
    asyncHandler(async (req, res) => {
      const overview = await getAdminOverview(req.authEmail);
      res.json(overview);
    })
  );

  router.get(
    '/admin/admins',
    requireAdmin,
    asyncHandler(async (req, res) => {
      const admins = await listAdminAccounts(req.authEmail);
      res.json({ admins });
    })
  );

  router.post(
    '/admin/admins',
    requireAdmin,
    asyncHandler(async (req, res) => {
      const created = await createAdminAccount({
        email: typeof req.body?.email === 'string' ? req.body.email : '',
        password: typeof req.body?.password === 'string' ? req.body.password : '',
        requester_is_admin: true,
      });
      const admins = await listAdminAccounts(req.authEmail);
      res.status(201).json({ admin: created, admins });
    })
  );

  router.delete(
    '/admin/admins/:id',
    requireAdmin,
    asyncHandler(async (req, res) => {
      const result = await removeAdminAccount(String(req.params.id), req.authEmail);
      const admins = await listAdminAccounts(req.authEmail);
      res.json({ removed: result.removed, admins });
    })
  );

  router.post(
    '/admin/affiliates',
    requireAdmin,
    asyncHandler(async (req, res) => {
      const affiliate = await createAffiliate(req.body ?? {});
      res.status(201).json({ affiliate });
    })
  );

  router.patch(
    '/admin/affiliates/:id',
    requireAdmin,
    asyncHandler(async (req, res) => {
      const affiliate = await updateAffiliate(String(req.params.id), req.body ?? {}, true);
      res.json({ affiliate });
    })
  );

  router.delete(
    '/admin/affiliates/:id',
    requireAdmin,
    asyncHandler(async (req, res) => {
      const result = await deleteAffiliate(String(req.params.id));
      res.json(result);
    })
  );

  router.post(
    '/admin/affiliates/:id/notify',
    requireAdmin,
    asyncHandler(async (req, res) => {
      const result = await resendAffiliateNotifications(String(req.params.id));
      res.json(result);
    })
  );

  router.post(
    '/admin/test-email',
    requireAdmin,
    asyncHandler(async (req, res) => {
      const targetEmail =
        typeof req.body?.email === 'string' && req.body.email.trim()
          ? req.body.email.trim()
          : req.authEmail;
      const result = await sendTestResendNotification(targetEmail);
      res.json(result);
    })
  );

  router.post(
    '/admin/applications/:id/review',
    requireAdmin,
    asyncHandler(async (req, res) => {
      const action = req.body?.action === 'reject' ? 'reject' : 'approve';
      const result = await reviewApplication(String(req.params.id), action, req.body ?? {});
      res.json(result);
    })
  );

  router.post(
    '/admin/leads',
    requireAdmin,
    asyncHandler(async (req, res) => {
      const affiliateId = typeof req.body?.affiliate_id === 'string' ? req.body.affiliate_id : '';
      if (!affiliateId) throw new ServiceError(400, 'Seleziona l’agente proprietario del lead.');
      const lead = await createLead({ ...(req.body ?? {}), affiliate_id: affiliateId });
      res.status(201).json({ lead });
    })
  );

  router.patch(
    '/admin/leads/:id',
    requireAdmin,
    asyncHandler(async (req, res) => {
      const status = req.body?.status;
      if (!['registered', 'in_progress', 'won', 'lost', 'expired'].includes(status)) {
        throw new ServiceError(400, 'Stato lead non valido.');
      }
      const lead = await updateLeadStatus(String(req.params.id), status, req.body?.notes);
      res.json({ lead });
    })
  );

  router.get(
    '/admin/quotes',
    requireAdmin,
    asyncHandler(async (req, res) => {
      const rawStatus = typeof req.query.status === 'string' ? req.query.status.trim() : '';
      const rawAffiliateId =
        typeof req.query.affiliate_id === 'string' ? req.query.affiliate_id.trim() : '';
      if (
        rawStatus &&
        !['draft', 'pending_review', 'sent', 'accepted', 'rejected'].includes(rawStatus)
      ) {
        throw new ServiceError(400, 'Filtro stato preventivo non valido.');
      }
      const quotes = await listAllQuotes({
        status: rawStatus ? (rawStatus as QuoteStatus) : undefined,
        affiliate_id: rawAffiliateId || undefined,
      });
      res.json({ quotes });
    })
  );

  router.post(
    '/admin/quotes/:id/approve',
    requireAdmin,
    asyncHandler(async (req, res) => {
      const itemPrices =
        req.body?.item_prices &&
        typeof req.body.item_prices === 'object' &&
        !Array.isArray(req.body.item_prices)
          ? (req.body.item_prices as Record<string, unknown>)
          : {};
      const quote = await approvePendingQuote(String(req.params.id), itemPrices);
      res.json({ quote });
    })
  );

  router.patch(
    '/admin/quotes/:id/status',
    requireAdmin,
    asyncHandler(async (req, res) => {
      const status = req.body?.status;
      if (status !== 'accepted' && status !== 'rejected') {
        throw new ServiceError(400, 'Stato preventivo non valido (usa accepted o rejected).');
      }
      const quote = await updateAdminQuoteStatus(String(req.params.id), status);
      res.json({ quote });
    })
  );

  router.post(
    '/admin/customers',
    requireAdmin,
    asyncHandler(async (req, res) => {
      const affiliateId = typeof req.body?.affiliate_id === 'string' ? req.body.affiliate_id : '';
      if (!affiliateId) throw new ServiceError(400, 'Seleziona l’agente.');
      const customer = await createCustomer({ ...(req.body ?? {}), affiliate_id: affiliateId });
      res.status(201).json({ customer });
    })
  );

  router.post(
    '/admin/sales',
    requireAdmin,
    asyncHandler(async (req, res) => {
      const sales = await createSalesFromEntry(req.body ?? {});
      res.status(201).json({ sales });
    })
  );

  router.post(
    '/admin/sales/:id/reverse',
    requireAdmin,
    asyncHandler(async (req, res) => {
      const reason = typeof req.body?.reversed_reason === 'string' ? req.body.reversed_reason : '';
      const sale = await reverseSale(String(req.params.id), reason);
      res.json({ sale });
    })
  );

  router.get(
    '/admin/payouts/preview',
    requireAdmin,
    asyncHandler(async (req, res) => {
      const period = typeof req.query.period === 'string' ? req.query.period : '';
      const previews = await previewMonthlyPayouts(period);
      res.json({ previews });
    })
  );

  router.post(
    '/admin/payouts/generate',
    requireAdmin,
    asyncHandler(async (req, res) => {
      const period = typeof req.body?.period_month === 'string' ? req.body.period_month : '';
      const result = await generateMonthlyPayouts(period);
      res.status(201).json(result);
    })
  );

  router.patch(
    '/admin/payouts/:id',
    requireAdmin,
    asyncHandler(async (req, res) => {
      const payout = await updatePayoutStatus(String(req.params.id), req.body ?? {});
      res.json({ payout });
    })
  );

  router.get(
    '/admin/documents',
    requireAdmin,
    asyncHandler(async (_req, res) => {
      const documents = await listSharedDocuments('admin');
      res.json({ documents });
    })
  );

  router.post(
    '/admin/documents',
    requireAdmin,
    asyncHandler(async (req, res) => {
      const document = await createSharedDocument(req.body ?? {}, {
        role: 'admin',
        email: req.authEmail || 'admin@kreativalab.ch',
      });
      res.status(201).json({ document });
    })
  );

  router.get(
    '/admin/documents/:id/download',
    requireAdmin,
    asyncHandler(async (req, res) => {
      const file = await getSharedDocumentForDownload(String(req.params.id), 'admin');
      const safeAscii = file.fileName.replace(/[^\x20-\x7E]/g, '_').replace(/["\\]/g, '_');
      res.setHeader('Content-Type', file.fileType || 'application/octet-stream');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="${safeAscii}"; filename*=UTF-8''${encodeURIComponent(file.fileName)}`
      );
      res.setHeader('Content-Length', String(file.buffer.length));
      res.send(file.buffer);
    })
  );

  router.delete(
    '/admin/documents/:id',
    requireAdmin,
    asyncHandler(async (req, res) => {
      const result = await deleteSharedDocument(String(req.params.id), { role: 'admin' });
      res.json(result);
    })
  );

  // ---------------- AFFILIATE PORTAL ROUTES ----------------
  router.get(
    '/portal/me',
    requireAffiliate,
    asyncHandler(async (req, res) => {
      const data = await getAffiliatePortalData(req.affiliateId!);
      res.json(data);
    })
  );

  router.patch(
    '/portal/profile',
    requireAffiliate,
    asyncHandler(async (req, res) => {
      const updated = await updateAffiliate(req.affiliateId!, req.body ?? {}, false);
      res.json({ affiliate: updated });
    })
  );

  router.post(
    '/portal/leads',
    requireAffiliate,
    asyncHandler(async (req, res) => {
      const lead = await createLead({
        ...(req.body ?? {}),
        affiliate_id: req.affiliateId!,
      });
      res.status(201).json({ lead });
    })
  );

  router.get(
    '/portal/quotes',
    requireAffiliate,
    asyncHandler(async (req, res) => {
      const quotes = await listMyQuotes(req.affiliateId!);
      res.json({ quotes });
    })
  );

  router.post(
    '/portal/quotes',
    requireAffiliate,
    asyncHandler(async (req, res) => {
      const quote = await createQuote({
        affiliate_id: req.affiliateId!,
        client_name: typeof req.body?.client_name === 'string' ? req.body.client_name : '',
        client_company: typeof req.body?.client_company === 'string' ? req.body.client_company : null,
        client_email: typeof req.body?.client_email === 'string' ? req.body.client_email : null,
        client_phone: typeof req.body?.client_phone === 'string' ? req.body.client_phone : null,
        item_ids: Array.isArray(req.body?.item_ids) ? req.body.item_ids : [],
        discount_pct: req.body?.discount_pct,
      });
      if (quote.status === 'pending_review') {
        try {
          await notifyQuotePendingReview(quote);
        } catch (err) {
          console.error('[Quotes] Errore invio notifica preventivo pending_review:', err);
        }
      }
      res.status(201).json({ quote });
    })
  );

  router.post(
    '/portal/quotes/:id/send',
    requireAffiliate,
    asyncHandler(async (req, res) => {
      const quoteId = String(req.params.id || '').trim();
      const affiliateId = req.affiliateId!;
      if (!quoteId) {
        throw new ServiceError(400, 'ID preventivo mancante.');
      }

      const supabase = getSupabaseAdmin();
      type QuoteRecord = {
        id: string;
        number: string;
        affiliate_id: string;
        lead_id: string | null;
        client_name: string;
        client_company: string | null;
        client_email: string | null;
        client_phone: string | null;
        items: Array<{ id: string; serviceSlug: string; label: string; type: 'one_off' | 'monthly'; price: number | null }> | string;
        discount_pct: number;
        total_one_off: number;
        total_monthly: number;
        status: string;
        valid_until: string;
        created_at: string;
        updated_at: string;
      };

      let quoteRow: QuoteRecord | null = null;
      if (supabase) {
        const { data, error } = await supabase
          .from('quotes')
          .select('*')
          .eq('id', quoteId)
          .eq('affiliate_id', affiliateId)
          .maybeSingle();
        if (error) throw new ServiceError(400, error.message);
        quoteRow = (data as QuoteRecord | null) ?? null;
      } else {
        const db = getSqliteDb();
        const row = db
          .prepare('SELECT * FROM quotes WHERE id = ? AND affiliate_id = ?')
          .get(quoteId, affiliateId) as QuoteRecord | undefined;
        quoteRow = row ?? null;
      }

      if (!quoteRow) {
        throw new ServiceError(404, 'Preventivo non trovato.');
      }
      if (quoteRow.status !== 'draft') {
        throw new ServiceError(
          400,
          'Solo i preventivi in stato Bozza possono essere inviati al cliente.'
        );
      }
      const clientEmail = (quoteRow.client_email || '').trim().toLowerCase();
      if (!clientEmail || !clientEmail.includes('@')) {
        throw new ServiceError(
          400,
          'Email cliente mancante nel preventivo: impossibile inviare.'
        );
      }

      const parsedItems = Array.isArray(quoteRow.items)
        ? quoteRow.items
        : typeof quoteRow.items === 'string'
          ? (JSON.parse(quoteRow.items) as Array<{ id: string; serviceSlug: string; label: string; type: 'one_off' | 'monthly'; price: number | null }>)
          : [];

      const emailResult = await sendQuoteEmail({
        clientEmail,
        agentEmail: req.authEmail || null,
        vatNote: QUOTE_CONFIG.vatNote,
        paymentTerms: QUOTE_CONFIG.paymentTerms,
        paymentNote: QUOTE_CONFIG.paymentNote,
        quote: {
          number: quoteRow.number,
          client_name: quoteRow.client_name,
          client_company: quoteRow.client_company,
          items: parsedItems,
          discount_pct: Number(quoteRow.discount_pct ?? 0),
          total_one_off: Number(quoteRow.total_one_off ?? 0),
          total_monthly: Number(quoteRow.total_monthly ?? 0),
          valid_until: quoteRow.valid_until,
          created_at: quoteRow.created_at,
        },
      });

      if (!emailResult.ok) {
        throw new ServiceError(
          502,
          emailResult.error || 'Invio email tramite Resend non riuscito.'
        );
      }

      const now = new Date().toISOString();
      if (supabase) {
        const adminClient = getSupabaseBaseAdminClient() || supabase;
        const { data: updated, error: upErr } = await adminClient
          .from('quotes')
          .update({ status: 'sent', updated_at: now })
          .eq('id', quoteId)
          .eq('affiliate_id', affiliateId)
          .select()
          .single();
        if (upErr) {
          throw new ServiceError(400, upErr.message);
        }
        res.json({
          quote: {
            ...(updated as QuoteRecord),
            items: parsedItems,
            discount_pct: Number((updated as QuoteRecord).discount_pct ?? 0),
            total_one_off: Number((updated as QuoteRecord).total_one_off ?? 0),
            total_monthly: Number((updated as QuoteRecord).total_monthly ?? 0),
          },
          email: emailResult,
        });
        return;
      }

      const db = getSqliteDb();
      db.prepare('UPDATE quotes SET status = ?, updated_at = ? WHERE id = ? AND affiliate_id = ?').run(
        'sent',
        now,
        quoteId,
        affiliateId
      );
      const updatedSqlite = db
        .prepare('SELECT * FROM quotes WHERE id = ? AND affiliate_id = ?')
        .get(quoteId, affiliateId) as QuoteRecord;
      res.json({
        quote: {
          ...updatedSqlite,
          items: parsedItems,
          discount_pct: Number(updatedSqlite.discount_pct ?? 0),
          total_one_off: Number(updatedSqlite.total_one_off ?? 0),
          total_monthly: Number(updatedSqlite.total_monthly ?? 0),
        },
        email: emailResult,
      });
    })
  );

  router.post(
    '/portal/payouts/:id/invoice',
    requireAffiliate,
    asyncHandler(async (req, res) => {
      const payout = await submitAffiliateInvoice(req.affiliateId!, String(req.params.id), {
        agent_invoice_number: String(req.body?.agent_invoice_number ?? ''),
        agent_invoice_date: String(req.body?.agent_invoice_date ?? ''),
      });
      res.json({ payout });
    })
  );

  router.get(
    '/portal/documents',
    requireAffiliate,
    asyncHandler(async (req, res) => {
      const documents = await listSharedDocuments('affiliate', req.affiliateId!);
      res.json({ documents });
    })
  );

  router.post(
    '/portal/documents',
    requireAffiliate,
    asyncHandler(async (req, res) => {
      const document = await createSharedDocument(req.body ?? {}, {
        role: 'affiliate',
        email: req.authEmail || 'agente',
        affiliateId: req.affiliateId!,
      });
      res.status(201).json({ document });
    })
  );

  router.get(
    '/portal/documents/:id/download',
    requireAffiliate,
    asyncHandler(async (req, res) => {
      const file = await getSharedDocumentForDownload(
        String(req.params.id),
        'affiliate',
        req.affiliateId!
      );
      const safeAscii = file.fileName.replace(/[^\x20-\x7E]/g, '_').replace(/["\\]/g, '_');
      res.setHeader('Content-Type', file.fileType || 'application/octet-stream');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="${safeAscii}"; filename*=UTF-8''${encodeURIComponent(file.fileName)}`
      );
      res.setHeader('Content-Length', String(file.buffer.length));
      res.send(file.buffer);
    })
  );

  router.delete(
    '/portal/documents/:id',
    requireAffiliate,
    asyncHandler(async (req, res) => {
      const result = await deleteSharedDocument(String(req.params.id), {
        role: 'affiliate',
        affiliateId: req.affiliateId!,
      });
      res.json(result);
    })
  );

  router.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof ServiceError) {
      res.status(err.statusCode).json({ error: err.message });
      return;
    }
    const message = err instanceof Error ? err.message : 'Errore interno del server.';
    res.status(500).json({ error: message });
  });

  return router;
}
