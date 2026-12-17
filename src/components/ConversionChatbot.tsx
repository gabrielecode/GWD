import { FormEvent, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Loader2,
  Mail,
  Phone,
  RotateCcw,
  Send,
  X,
} from 'lucide-react';
import { Language } from '../types/showcase';
import { BUSINESS_INFO } from '../data/business';
import {
  CHATBOT_COPY,
  QuickFaqItem,
  SuggestedActionType,
} from '../data/chatbotData';
import { AiAgentIcon } from './AiAgentIcon';

interface ConversionChatbotProps {
  lang: Language;
  onNavigate?: (path: string) => void;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  suggestedAction?: SuggestedActionType;
  serviceSlug?: string;
  followUpQuestions?: string[];
  isError?: boolean;
}

function trackChatEvent(detail: 'open' | 'lead_sent' | 'call_click') {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('kl:chat', { detail }));
  }
}

function buildDateTimeCode(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  const yy = String(now.getFullYear()).slice(-2);
  const mm = pad(now.getMonth() + 1);
  const dd = pad(now.getDate());
  const hh = pad(now.getHours());
  const min = pad(now.getMinutes());
  return `KL-${yy}${mm}${dd}-${hh}${min}`;
}

export function ConversionChatbot({ lang, onNavigate }: ConversionChatbotProps) {
  const copy = CHATBOT_COPY[lang];
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'welcome',
      role: 'assistant',
      text: copy.welcomeMessage,
    },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [hasUserAction, setHasUserAction] = useState(false);

  // Inline conversion lead-capture form state
  const [leadFormOpen, setLeadFormOpen] = useState(false);
  const [leadName, setLeadName] = useState('');
  const [leadEmail, setLeadEmail] = useState('');
  const [leadPhone, setLeadPhone] = useState('');
  const [leadService, setLeadService] = useState('');
  const [leadNote, setLeadNote] = useState('');
  const [leadWebsite, setLeadWebsite] = useState('');
  const [leadConsent, setLeadConsent] = useState(false);
  const [leadErrors, setLeadErrors] = useState<{
    name?: string;
    email?: string;
    consent?: string;
  }>({});
  const [isSubmittingLead, setIsSubmittingLead] = useState(false);
  const [leadSubmitError, setLeadSubmitError] = useState<string | null>(null);

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const prevLangRef = useRef<Language>(lang);
  const autoOpenedAtThreeRef = useRef(false);

  const userMessageCount = messages.filter((m) => m.role === 'user').length;
  const showThreeQuestionNudge = userMessageCount >= 3 && !hasUserAction;

  // Keep welcome message synced when user switches site language while chat is untouched
  useEffect(() => {
    if (prevLangRef.current !== lang) {
      prevLangRef.current = lang;
      setMessages((prev) => {
        if (prev.length === 1 && prev[0].id === 'welcome') {
          return [
            {
              id: 'welcome',
              role: 'assistant',
              text: CHATBOT_COPY[lang].welcomeMessage,
            },
          ];
        }
        return prev;
      });
    }
  }, [lang]);

  // Auto-open lead form after 3 user questions without an action
  useEffect(() => {
    if (
      userMessageCount >= 3 &&
      !hasUserAction &&
      !autoOpenedAtThreeRef.current
    ) {
      autoOpenedAtThreeRef.current = true;
      setLeadFormOpen(true);
    }
  }, [userMessageCount, hasUserAction]);

  // Auto-scroll chat feed on new messages or opening lead form
  useEffect(() => {
    if (!isOpen) return;
    const el = scrollContainerRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages, isLoading, leadFormOpen, isOpen]);

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  const handleToggleOpen = () => {
    setIsOpen((prev) => {
      const next = !prev;
      if (next) {
        trackChatEvent('open');
      }
      return next;
    });
  };

  const handleCallClick = () => {
    setHasUserAction(true);
    trackChatEvent('call_click');
  };

  const handleResetChat = () => {
    setMessages([
      {
        id: 'welcome',
        role: 'assistant',
        text: copy.welcomeMessage,
      },
    ]);
    setLeadFormOpen(false);
    setLeadSubmitError(null);
    setLeadErrors({});
    setLeadPhone('');
    setLeadService('');
    setLeadWebsite('');
    setInputValue('');
    setHasUserAction(false);
    autoOpenedAtThreeRef.current = false;
  };

  const openLeadCaptureWithContext = (contextText?: string) => {
    setHasUserAction(true);
    setLeadFormOpen(true);
    setLeadSubmitError(null);
    if (contextText && !leadNote.trim()) {
      setLeadNote(contextText.slice(0, 180));
    }
  };

  const handleSelectQuickFaq = (faq: QuickFaqItem) => {
    if (isLoading) return;
    const followUps = (faq.followUpIds ?? [])
      .map((id) => copy.quickFaqs.find((item) => item.id === id)?.question)
      .filter((q): q is string => Boolean(q));

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: faq.question,
    };
    const botMsg: ChatMessage = {
      id: `a-${Date.now() + 1}`,
      role: 'assistant',
      text: faq.answer,
      suggestedAction: faq.suggestedAction,
      serviceSlug: faq.serviceSlug,
      followUpQuestions: followUps,
    };
    setMessages((prev) => [...prev, userMsg, botMsg]);
  };

  const sendQuestion = async (rawText: string) => {
    const trimmed = rawText.trim().slice(0, 500);
    if (!trimmed || isLoading) return;

    // Check if the text matches one of the curated quick FAQs verbatim (e.g. clicked follow-up)
    const matchedFaq = copy.quickFaqs.find(
      (item) => item.question.toLowerCase() === trimmed.toLowerCase()
    );
    if (matchedFaq) {
      setInputValue('');
      handleSelectQuickFaq(matchedFaq);
      return;
    }

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const historyForApi = messages
      .filter((m) => m.id !== 'welcome' && !m.isError)
      .slice(-6)
      .map((m) => ({ role: m.role, text: m.text }));

    setMessages((prev) => [...prev, userMsg]);
    setInputValue('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          lang,
          history: historyForApi,
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        reply?: string;
        suggestedAction?: SuggestedActionType;
        serviceSlug?: string;
        followUpQuestions?: string[];
        error?: string;
      };

      if (!response.ok || !data.reply) {
        const errorText =
          data.error ||
          copy.leadErrorSubmit;
        setMessages((prev) => [
          ...prev,
          {
            id: `e-${Date.now()}`,
            role: 'assistant',
            text: errorText,
            suggestedAction: 'request_quote',
            isError: true,
          },
        ]);
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: data.reply!,
          suggestedAction: data.suggestedAction ?? 'request_quote',
          serviceSlug: data.serviceSlug || undefined,
          followUpQuestions: Array.isArray(data.followUpQuestions)
            ? data.followUpQuestions.slice(0, 2)
            : [],
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          text: copy.leadErrorSubmit,
          suggestedAction: 'request_quote',
          isError: true,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmitChat = (e: FormEvent) => {
    e.preventDefault();
    void sendQuestion(inputValue);
  };

  const handleSubmitLead = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmittingLead) return;

    const code = buildDateTimeCode();

    // Honeypot triggered: silently show success without submitting
    if (leadWebsite.trim().length > 0) {
      setHasUserAction(true);
      setLeadFormOpen(false);
      setLeadName('');
      setLeadEmail('');
      setLeadPhone('');
      setLeadService('');
      setLeadNote('');
      setLeadWebsite('');
      setLeadConsent(false);
      setMessages((prev) => [
        ...prev,
        {
          id: `lead-ok-${Date.now()}`,
          role: 'assistant',
          text: `${copy.leadSuccessMessage} (Ref: ${code})`,
          suggestedAction: 'book_call',
        },
      ]);
      return;
    }

    const nextErrors: { name?: string; email?: string; consent?: string } = {};
    if (leadName.trim().length < 2) {
      nextErrors.name = copy.leadErrorName;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(leadEmail.trim())) {
      nextErrors.email = copy.leadErrorEmail;
    }
    if (!leadConsent) {
      nextErrors.consent = copy.leadErrorConsent;
    }

    setLeadErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const recentUserTopics = messages
      .filter((m) => m.role === 'user')
      .slice(-3)
      .map((m) => `- ${m.text}`)
      .join('\n');

    const fullMessage = [
      `Origine: Chatbot Assistente (${code})`,
      `Lingua: ${lang.toUpperCase()}`,
      leadService ? `Servizio: ${leadService}` : '',
      leadPhone.trim() ? `Telefono: ${leadPhone.trim()}` : '',
      leadNote.trim() ? `Richiesta: ${leadNote.trim()}` : 'Richiesta: Ricontatto / Preventivo',
      recentUserTopics ? `\nDomande poste in chat:\n${recentUserTopics}` : '',
    ]
      .filter(Boolean)
      .join('\n')
      .slice(0, 2000);

    setIsSubmittingLead(true);
    setLeadSubmitError(null);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nome: leadName.trim(),
          email: leadEmail.trim(),
          messaggio: fullMessage,
          website: leadWebsite,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      setHasUserAction(true);
      trackChatEvent('lead_sent');
      setLeadFormOpen(false);
      setLeadName('');
      setLeadEmail('');
      setLeadPhone('');
      setLeadService('');
      setLeadNote('');
      setLeadWebsite('');
      setLeadConsent(false);
      setMessages((prev) => [
        ...prev,
        {
          id: `lead-ok-${Date.now()}`,
          role: 'assistant',
          text: `${copy.leadSuccessMessage} (Ref: ${code})`,
          suggestedAction: 'book_call',
        },
      ]);
    } catch {
      setLeadSubmitError(copy.leadErrorSubmit);
    } finally {
      setIsSubmittingLead(false);
    }
  };

  const renderActionButton = (msg: ChatMessage) => {
    const action = msg.suggestedAction;
    if (!action || action === 'none') return null;

    if (action === 'explore_service' && msg.serviceSlug && onNavigate) {
      return (
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => {
              setHasUserAction(true);
              onNavigate(`/servizi/${msg.serviceSlug}`);
              setIsOpen(false);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F766E] px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90 dark:bg-[#2DD4BF] dark:text-[#0C0A09] transition-opacity cursor-pointer min-h-[36px]"
          >
            <span>{copy.exploreServiceCta}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => openLeadCaptureWithContext(msg.text)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E2DC] bg-white px-3 py-1.5 text-xs font-medium text-[#141210] hover:border-[#0F766E] dark:border-[#292524] dark:bg-[#0C0A09] dark:text-[#FAFAF9] dark:hover:border-[#2DD4BF] transition-colors cursor-pointer min-h-[36px]"
          >
            <span>{copy.requestQuoteCta}</span>
          </button>
        </div>
      );
    }

    if (action === 'book_call') {
      return (
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          <a
            href={copy.calUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleCallClick}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F766E] px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90 dark:bg-[#2DD4BF] dark:text-[#0C0A09] transition-opacity min-h-[36px]"
          >
            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{copy.bookCallCta}</span>
          </a>
          <button
            type="button"
            onClick={() => openLeadCaptureWithContext(msg.text)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E2DC] bg-white px-3 py-1.5 text-xs font-medium text-[#141210] hover:border-[#0F766E] dark:border-[#292524] dark:bg-[#0C0A09] dark:text-[#FAFAF9] dark:hover:border-[#2DD4BF] transition-colors cursor-pointer min-h-[36px]"
          >
            <span>{copy.requestQuoteCta}</span>
          </button>
        </div>
      );
    }

    if (action === 'contact_direct') {
      return (
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          <a
            href={`tel:${BUSINESS_INFO.phones[0].e164}`}
            onClick={() => setHasUserAction(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E2DC] bg-white px-3 py-1.5 text-xs font-medium text-[#141210] hover:border-[#0F766E] dark:border-[#292524] dark:bg-[#0C0A09] dark:text-[#FAFAF9] dark:hover:border-[#2DD4BF] transition-colors min-h-[36px]"
          >
            <Phone className="h-3.5 w-3.5 text-[#0F766E] dark:text-[#2DD4BF]" aria-hidden="true" />
            <span>{BUSINESS_INFO.phones[0].display}</span>
          </a>
          {onNavigate && (
            <button
              type="button"
              onClick={() => {
                setHasUserAction(true);
                onNavigate('/contatti');
                setIsOpen(false);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F766E] px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90 dark:bg-[#2DD4BF] dark:text-[#0C0A09] transition-opacity cursor-pointer min-h-[36px]"
            >
              <span>{copy.directContactCta}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      );
    }

    // Default: request_quote
    return (
      <div className="mt-2.5 flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => openLeadCaptureWithContext()}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F766E] px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90 dark:bg-[#2DD4BF] dark:text-[#0C0A09] transition-opacity cursor-pointer min-h-[36px]"
        >
          <Mail className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{copy.requestQuoteCta}</span>
        </button>
        <a
          href={copy.calUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={handleCallClick}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E2DC] bg-white px-3 py-1.5 text-xs font-medium text-[#141210] hover:border-[#B45309] dark:border-[#292524] dark:bg-[#0C0A09] dark:text-[#FAFAF9] dark:hover:border-[#FBBF24] transition-colors min-h-[36px]"
        >
          <Calendar className="h-3.5 w-3.5 text-[#B45309] dark:text-[#FBBF24]" aria-hidden="true" />
          <span>{copy.footerCallCta}</span>
        </a>
      </div>
    );
  };

  return (
    <>
      {/* Chat Panel */}
      {isOpen && (
        <section
          role="dialog"
          aria-label={copy.title}
          className="fixed bottom-20 right-4 left-4 sm:left-auto sm:w-[400px] z-50 flex flex-col rounded-2xl border border-[#E5E2DC] bg-white text-[#141210] shadow-2xl dark:border-[#292524] dark:bg-[#1C1917] dark:text-[#FAFAF9] overflow-hidden"
          style={{ height: 'min(580px, calc(100dvh - 6.5rem))' }}
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-3 border-b border-[#E5E2DC] bg-[#F8F7F4] px-4 py-3 dark:border-[#292524] dark:bg-[#141210]">
            <div className="min-w-0">
              <h2 className="font-display text-sm font-semibold text-[#141210] dark:text-[#FAFAF9] truncate">
                {copy.title}
              </h2>
              <p className="text-[11px] text-[#57534E] dark:text-[#A8A29E] truncate">
                {copy.subtitle}
              </p>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              {messages.length > 1 && (
                <button
                  type="button"
                  onClick={handleResetChat}
                  aria-label={copy.resetLabel}
                  title={copy.resetLabel}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#57534E] hover:bg-[#E5E2DC]/60 hover:text-[#141210] dark:text-[#A8A29E] dark:hover:bg-[#292524] dark:hover:text-[#FAFAF9] transition-colors cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label={copy.closeAria}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#57534E] hover:bg-[#E5E2DC]/60 hover:text-[#141210] dark:text-[#A8A29E] dark:hover:bg-[#292524] dark:hover:text-[#FAFAF9] transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Messages & Quick FAQ Feed */}
          <div
            ref={scrollContainerRef}
            aria-live="polite"
            className="flex-1 overflow-y-auto p-4 space-y-4 bg-white dark:bg-[#1C1917]"
          >
            {messages.map((msg, idx) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed ${
                      isUser
                        ? 'bg-[#0F766E] text-white dark:bg-[#2DD4BF] dark:text-[#0C0A09] font-medium rounded-br-sm'
                        : msg.isError
                        ? 'border border-[#C2410C]/35 bg-[#F8F7F4] text-[#141210] dark:border-[#FB923C]/40 dark:bg-[#141210] dark:text-[#FAFAF9] rounded-bl-sm'
                        : 'border border-[#E5E2DC] bg-[#F8F7F4] text-[#141210] dark:border-[#292524] dark:bg-[#141210] dark:text-[#FAFAF9] rounded-bl-sm'
                    }`}
                  >
                    {msg.isError && (
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-[#C2410C] dark:text-[#FB923C] mb-1">
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>Info</span>
                      </div>
                    )}
                    <p className="whitespace-pre-line">{msg.text}</p>
                    {!isUser && renderActionButton(msg)}
                  </div>

                  {/* Follow-up suggestions under latest assistant message */}
                  {!isUser &&
                    idx === messages.length - 1 &&
                    msg.followUpQuestions &&
                    msg.followUpQuestions.length > 0 &&
                    !leadFormOpen && (
                      <div className="mt-2 flex flex-wrap gap-1.5 max-w-[92%]">
                        {msg.followUpQuestions.map((q) => (
                          <button
                            key={q}
                            type="button"
                            onClick={() => void sendQuestion(q)}
                            className="rounded-lg border border-[#E5E2DC] bg-[#F8F7F4] px-2.5 py-1.5 text-left text-xs font-medium text-[#141210] hover:border-[#0F766E] hover:text-[#0F766E] dark:border-[#292524] dark:bg-[#0C0A09] dark:text-[#FAFAF9] dark:hover:border-[#2DD4BF] dark:hover:text-[#2DD4BF] transition-colors cursor-pointer"
                          >
                            {q}
                          </button>
                        ))}
                      </div>
                    )}
                </div>
              );
            })}

            {/* Initial Quick FAQ Grid shown until user asks first question, or after an AI error */}
            {(messages.length === 1 || messages[messages.length - 1]?.isError) && !leadFormOpen && (
              <div className="space-y-2 pt-1">
                <p className="text-[11px] font-medium text-[#57534E] dark:text-[#A8A29E]">
                  {copy.quickTopicsLabel}
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {copy.quickFaqs.map((faq) => (
                    <button
                      key={faq.id}
                      type="button"
                      onClick={() => handleSelectQuickFaq(faq)}
                      className="rounded-xl border border-[#E5E2DC] bg-[#F8F7F4] px-3 py-2 text-left text-xs font-medium text-[#141210] hover:border-[#0F766E] hover:text-[#0F766E] dark:border-[#292524] dark:bg-[#141210] dark:text-[#FAFAF9] dark:hover:border-[#2DD4BF] dark:hover:text-[#2DD4BF] transition-colors cursor-pointer min-h-[40px]"
                    >
                      {faq.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Loading indicator */}
            {isLoading && (
              <div className="flex items-start">
                <div className="inline-flex items-center gap-2 rounded-2xl rounded-bl-sm border border-[#E5E2DC] bg-[#F8F7F4] px-3.5 py-2.5 text-xs text-[#57534E] dark:border-[#292524] dark:bg-[#141210] dark:text-[#A8A29E]">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[#0F766E] dark:text-[#2DD4BF]" aria-hidden="true" />
                  <span>{copy.thinkingLabel}</span>
                </div>
              </div>
            )}

            {/* Prominent Call CTA after 3 user questions without action */}
            {showThreeQuestionNudge && (
              <a
                href={copy.calUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleCallClick}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#B45309] px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:opacity-90 dark:bg-[#FBBF24] dark:text-[#0C0A09] transition-opacity min-h-[40px]"
              >
                <Calendar className="h-4 w-4" aria-hidden="true" />
                <span>{copy.nudgeCallCta}</span>
              </a>
            )}

            {/* Inline Lead Capture Form inside chat */}
            {leadFormOpen && (
              <form
                onSubmit={handleSubmitLead}
                noValidate
                className="relative rounded-xl border border-[#0F766E]/35 bg-[#F8F7F4] p-3.5 space-y-2.5 dark:border-[#2DD4BF]/40 dark:bg-[#141210]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-display text-xs font-semibold text-[#141210] dark:text-[#FAFAF9]">
                      {copy.leadFormTitle}
                    </h3>
                    <p className="text-[11px] text-[#57534E] dark:text-[#A8A29E] mt-0.5">
                      {copy.leadFormSubtitle}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setLeadFormOpen(false)}
                    aria-label={copy.leadCancelLabel}
                    className="text-[#57534E] hover:text-[#141210] dark:text-[#A8A29E] dark:hover:text-[#FAFAF9] p-1 cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>

                {/* Honeypot anti-spam field */}
                <input
                  type="text"
                  name="website"
                  value={leadWebsite}
                  onChange={(e) => setLeadWebsite(e.target.value)}
                  tabIndex={-1}
                  aria-hidden="true"
                  autoComplete="off"
                  className="absolute -left-[9999px] h-0 w-0 opacity-0 pointer-events-none"
                />

                <div>
                  <input
                    type="text"
                    value={leadName}
                    onChange={(e) => {
                      setLeadName(e.target.value);
                      if (leadErrors.name) setLeadErrors((p) => ({ ...p, name: undefined }));
                    }}
                    placeholder={copy.leadNamePlaceholder}
                    disabled={isSubmittingLead}
                    className="w-full rounded-lg border border-[#E5E2DC] bg-white px-3 py-2 text-xs text-[#141210] placeholder:text-[#57534E]/60 focus:border-[#0F766E] focus:outline-none dark:border-[#292524] dark:bg-[#0C0A09] dark:text-[#FAFAF9] dark:placeholder:text-[#A8A29E]/60 dark:focus:border-[#2DD4BF] min-h-[38px]"
                  />
                  {leadErrors.name && (
                    <p className="mt-1 text-[11px] text-[#C2410C] dark:text-[#FB923C]" role="alert">
                      {leadErrors.name}
                    </p>
                  )}
                </div>

                <div>
                  <input
                    type="email"
                    value={leadEmail}
                    onChange={(e) => {
                      setLeadEmail(e.target.value);
                      if (leadErrors.email) setLeadErrors((p) => ({ ...p, email: undefined }));
                    }}
                    placeholder={copy.leadEmailPlaceholder}
                    disabled={isSubmittingLead}
                    className="w-full rounded-lg border border-[#E5E2DC] bg-white px-3 py-2 text-xs text-[#141210] placeholder:text-[#57534E]/60 focus:border-[#0F766E] focus:outline-none dark:border-[#292524] dark:bg-[#0C0A09] dark:text-[#FAFAF9] dark:placeholder:text-[#A8A29E]/60 dark:focus:border-[#2DD4BF] min-h-[38px]"
                  />
                  {leadErrors.email && (
                    <p className="mt-1 text-[11px] text-[#C2410C] dark:text-[#FB923C]" role="alert">
                      {leadErrors.email}
                    </p>
                  )}
                </div>

                <input
                  type="tel"
                  value={leadPhone}
                  onChange={(e) => setLeadPhone(e.target.value)}
                  placeholder={copy.leadPhonePlaceholder}
                  disabled={isSubmittingLead}
                  className="w-full rounded-lg border border-[#E5E2DC] bg-white px-3 py-2 text-xs text-[#141210] placeholder:text-[#57534E]/60 focus:border-[#0F766E] focus:outline-none dark:border-[#292524] dark:bg-[#0C0A09] dark:text-[#FAFAF9] dark:placeholder:text-[#A8A29E]/60 dark:focus:border-[#2DD4BF] min-h-[38px]"
                />

                <select
                  value={leadService}
                  onChange={(e) => setLeadService(e.target.value)}
                  disabled={isSubmittingLead}
                  aria-label={copy.leadServicePlaceholder}
                  className="w-full rounded-lg border border-[#E5E2DC] bg-white px-3 py-2 text-xs text-[#141210] focus:border-[#0F766E] focus:outline-none dark:border-[#292524] dark:bg-[#0C0A09] dark:text-[#FAFAF9] dark:focus:border-[#2DD4BF] min-h-[38px]"
                >
                  <option value="">{copy.leadServicePlaceholder}</option>
                  {copy.leadServiceOptions.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>

                <input
                  type="text"
                  value={leadNote}
                  onChange={(e) => setLeadNote(e.target.value)}
                  placeholder={copy.leadNotePlaceholder}
                  disabled={isSubmittingLead}
                  className="w-full rounded-lg border border-[#E5E2DC] bg-white px-3 py-2 text-xs text-[#141210] placeholder:text-[#57534E]/60 focus:border-[#0F766E] focus:outline-none dark:border-[#292524] dark:bg-[#0C0A09] dark:text-[#FAFAF9] dark:placeholder:text-[#A8A29E]/60 dark:focus:border-[#2DD4BF] min-h-[38px]"
                />

                <label className="flex items-start gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={leadConsent}
                    disabled={isSubmittingLead}
                    onChange={(e) => {
                      setLeadConsent(e.target.checked);
                      if (leadErrors.consent) setLeadErrors((p) => ({ ...p, consent: undefined }));
                    }}
                    className="mt-0.5 h-3.5 w-3.5 rounded accent-[#0F766E] dark:accent-[#2DD4BF] shrink-0"
                  />
                  <span className="text-[11px] text-[#57534E] dark:text-[#A8A29E] leading-snug">
                    {copy.leadConsentLabel}
                  </span>
                </label>
                {leadErrors.consent && (
                  <p className="text-[11px] text-[#C2410C] dark:text-[#FB923C]" role="alert">
                    {leadErrors.consent}
                  </p>
                )}

                {leadSubmitError && (
                  <p className="text-[11px] text-[#C2410C] dark:text-[#FB923C]" role="alert">
                    {leadSubmitError}
                  </p>
                )}

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="submit"
                    disabled={isSubmittingLead}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#0F766E] px-3 py-2 text-xs font-semibold text-white hover:opacity-90 dark:bg-[#2DD4BF] dark:text-[#0C0A09] transition-opacity cursor-pointer min-h-[38px] disabled:opacity-60"
                  >
                    {isSubmittingLead ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    ) : (
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>
                      {isSubmittingLead ? copy.leadSubmittingLabel : copy.leadSubmitLabel}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setLeadFormOpen(false)}
                    className="rounded-lg border border-[#E5E2DC] bg-white px-3 py-2 text-xs font-medium text-[#57534E] hover:text-[#141210] dark:border-[#292524] dark:bg-[#0C0A09] dark:text-[#A8A29E] dark:hover:text-[#FAFAF9] cursor-pointer min-h-[38px]"
                  >
                    {copy.leadCancelLabel}
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Persistent Conversion Shortcuts + Text Composer */}
          <div className="border-t border-[#E5E2DC] bg-[#F8F7F4] p-3 space-y-2.5 dark:border-[#292524] dark:bg-[#141210]">
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <button
                type="button"
                onClick={() => {
                  setHasUserAction(true);
                  setLeadFormOpen((prev) => !prev);
                }}
                className="inline-flex items-center gap-1 font-semibold text-[#0F766E] hover:underline dark:text-[#2DD4BF] cursor-pointer whitespace-nowrap"
              >
                <Mail className="h-3 w-3" aria-hidden="true" />
                <span>{copy.footerLeadCta}</span>
              </button>
              <a
                href={copy.calUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleCallClick}
                className="inline-flex items-center gap-1 font-semibold text-[#B45309] hover:underline dark:text-[#FBBF24] whitespace-nowrap"
              >
                <Calendar className="h-3 w-3" aria-hidden="true" />
                <span>{copy.footerCallCta}</span>
              </a>
            </div>

            <form onSubmit={handleSubmitChat} className="flex items-center gap-2">
              <input
                ref={inputRef}
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder={copy.inputPlaceholder}
                disabled={isLoading}
                maxLength={500}
                className="flex-1 rounded-xl border border-[#E5E2DC] bg-white px-3.5 py-2 text-xs sm:text-sm text-[#141210] placeholder:text-[#57534E]/60 focus:border-[#0F766E] focus:outline-none dark:border-[#292524] dark:bg-[#0C0A09] dark:text-[#FAFAF9] dark:placeholder:text-[#A8A29E]/60 dark:focus:border-[#2DD4BF] min-h-[40px] disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={isLoading || !inputValue.trim()}
                aria-label={copy.sendAria}
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F766E] text-white hover:opacity-90 dark:bg-[#2DD4BF] dark:text-[#0C0A09] transition-opacity cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>
          </div>
        </section>
      )}

      {/* Floating Launcher Button (Bottom Right) */}
      <button
        type="button"
        onClick={handleToggleOpen}
        aria-label={isOpen ? copy.closeAria : copy.launcherAria}
        aria-expanded={isOpen}
        className="fixed bottom-4 right-4 z-40 inline-flex items-center gap-2 rounded-full border border-[#E5E2DC] bg-white/95 text-[#141210] shadow-xl hover:border-[#0F766E] dark:border-[#292524] dark:bg-[#1C1917]/95 dark:text-[#FAFAF9] dark:shadow-2xl dark:hover:border-[#2DD4BF] px-4 py-2.5 text-xs sm:text-sm font-semibold backdrop-blur-xl transition-colors cursor-pointer min-h-[44px]"
      >
        {isOpen ? (
          <X className="h-4 w-4 text-[#0F766E] dark:text-[#2DD4BF] shrink-0" aria-hidden="true" />
        ) : (
          <AiAgentIcon className="h-6 w-6 shrink-0 text-[#3c3e40] dark:text-[#E7E5E4]" />
        )}
        <span className="whitespace-nowrap">
          {isOpen ? copy.closeAria : copy.launcherLabel}
        </span>
      </button>
    </>
  );
}
