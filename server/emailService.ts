import process from 'node:process';
import { BUSINESS_INFO } from '../src/data/business.js';
import { getConfiguredAdminEmails } from './db.js';

export interface EmailSendResult {
  ok: boolean;
  id?: string | null;
  recipients: string[];
  from: string;
  error?: string | null;
}

export interface EmailConfigDiagnostic {
  configured: boolean;
  from_email: string;
  admin_recipients: string[];
  hint?: string | null;
}

export function escapeHtml(value: string): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function getAdminNotificationRecipients(extraEmails: string[] = []): string[] {
  const recipients = new Set<string>();

  for (const email of getConfiguredAdminEmails()) {
    if (email && email.includes('@')) {
      recipients.add(email.trim().toLowerCase());
    }
  }

  if (BUSINESS_INFO.email && BUSINESS_INFO.email.includes('@')) {
    recipients.add(BUSINESS_INFO.email.trim().toLowerCase());
  }

  for (const extra of extraEmails) {
    const clean = (extra || '').trim().toLowerCase();
    if (clean && clean.includes('@')) {
      recipients.add(clean);
    }
  }

  return Array.from(recipients);
}

export function getEmailConfigDiagnostic(): EmailConfigDiagnostic {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const fromEmail =
    process.env.RESEND_FROM_EMAIL?.trim() || 'Kreativalab <noreply@kreativalab.ch>';
  const adminRecipients = getAdminNotificationRecipients();

  return {
    configured: Boolean(apiKey),
    from_email: fromEmail,
    admin_recipients: adminRecipients,
    hint: apiKey
      ? null
      : 'Variabile RESEND_API_KEY mancante su Vercel. Aggiungila in Settings -> Environment Variables e riesegui il deploy.',
  };
}

async function sendViaResendApi(params: {
  apiKey: string;
  from: string;
  to: string[];
  cc?: string[];
  subject: string;
  html: string;
  text?: string;
  replyTo?: string;
}): Promise<{ ok: boolean; id?: string | null; status: number; errorMessage?: string }> {
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${params.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: params.from,
        to: params.to,
        ...(params.cc && params.cc.length > 0 ? { cc: params.cc } : {}),
        subject: params.subject,
        html: params.html,
        ...(params.text ? { text: params.text } : {}),
        ...(params.replyTo ? { reply_to: params.replyTo } : {}),
      }),
    });

    const payload = (await response.json().catch(() => ({}))) as {
      id?: string;
      message?: string;
      error?: string | { message?: string };
    };

    if (response.ok) {
      return {
        ok: true,
        id: payload.id ?? null,
        status: response.status,
      };
    }

    const errMsg =
      payload.message ||
      (typeof payload.error === 'string' ? payload.error : payload.error?.message) ||
      `HTTP ${response.status}`;

    return {
      ok: false,
      status: response.status,
      errorMessage: errMsg,
    };
  } catch (err) {
    return {
      ok: false,
      status: 0,
      errorMessage: err instanceof Error ? err.message : 'Errore di rete verso Resend API',
    };
  }
}

export async function sendTransactionalEmail(options: {
  to: string | string[];
  cc?: string | string[];
  subject: string;
  html: string;
  text?: string;
  replyTo?: string;
}): Promise<EmailSendResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const primaryFrom =
    process.env.RESEND_FROM_EMAIL?.trim() || 'Kreativalab <noreply@kreativalab.ch>';

  const recipients = Array.from(
    new Set(
      (Array.isArray(options.to) ? options.to : [options.to])
        .map((e) => (e || '').trim().toLowerCase())
        .filter((e) => e.includes('@'))
    )
  );

  const ccList = Array.from(
    new Set(
      (options.cc ? (Array.isArray(options.cc) ? options.cc : [options.cc]) : [])
        .map((e) => (e || '').trim().toLowerCase())
        .filter((e) => e.includes('@') && !recipients.includes(e))
    )
  );

  if (recipients.length === 0) {
    return {
      ok: false,
      recipients: [],
      from: primaryFrom,
      error: 'Nessun destinatario email valido.',
    };
  }

  if (!apiKey) {
    console.warn('[Resend] RESEND_API_KEY non configurata. Email non inviata:', options.subject);
    return {
      ok: false,
      recipients,
      from: primaryFrom,
      error: 'RESEND_API_KEY non configurata nelle variabili ambiente.',
    };
  }

  // Send to each recipient individually so a sandbox restriction or single invalid address
  // never blocks delivery to the remaining recipients (e.g. contatto@kreativalab.ch).
  let lastId: string | null = null;
  let usedFrom = primaryFrom;
  const errors: string[] = [];
  let anySuccess = false;

  for (const recipient of recipients) {
    let res = await sendViaResendApi({
      apiKey,
      from: primaryFrom,
      to: [recipient],
      cc: ccList,
      subject: options.subject,
      html: options.html,
      text: options.text,
      replyTo: options.replyTo,
    });

    // If custom domain in RESEND_FROM_EMAIL / noreply@kreativalab.ch is not yet verified in Resend,
    // automatically retry with Resend's default onboarding@resend.dev sender
    if (
      !res.ok &&
      res.errorMessage &&
      /domain is not verified|not verified|verify your domain/i.test(res.errorMessage) &&
      !primaryFrom.includes('onboarding@resend.dev')
    ) {
      const fallbackFrom = 'Kreativalab <onboarding@resend.dev>';
      const retryRes = await sendViaResendApi({
        apiKey,
        from: fallbackFrom,
        to: [recipient],
        cc: ccList,
        subject: options.subject,
        html: paramsTextFallback(options.html, options.text),
        text: options.text,
        replyTo: options.replyTo,
      });
      if (retryRes.ok) {
        res = retryRes;
        usedFrom = fallbackFrom;
      } else {
        res = {
          ok: false,
          status: retryRes.status,
          errorMessage: `${res.errorMessage} (Fallback onboarding@resend.dev: ${retryRes.errorMessage})`,
        };
      }
    }

    if (res.ok) {
      anySuccess = true;
      lastId = res.id ?? lastId;
    } else {
      console.error(`[Resend] Errore invio a ${recipient}:`, res.errorMessage);
      errors.push(`${recipient}: ${res.errorMessage}`);
    }
  }

  return {
    ok: anySuccess,
    id: lastId,
    recipients,
    from: usedFrom,
    error: errors.length > 0 ? errors.join(' | ') : null,
  };
}

export async function sendAdminEmailNotification(
  subject: string,
  htmlContent: string,
  options?: { replyTo?: string; textContent?: string; extraRecipients?: string[] }
): Promise<EmailSendResult> {
  const adminRecipients = getAdminNotificationRecipients(options?.extraRecipients);
  return sendTransactionalEmail({
    to: adminRecipients,
    subject,
    html: htmlContent,
    text: options?.textContent,
    replyTo: options?.replyTo,
  });
}

function paramsTextFallback(html: string, _text?: string): string {
  return html;
}

function round2Email(amount: number): number {
  return Math.round((Number(amount || 0) + Number.EPSILON) * 100) / 100;
}

function formatChfEmail(amount: number): string {
  const num = round2Email(amount);
  const [intPart, decPart] = Math.abs(num).toFixed(2).split('.');
  const grouped = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, "'");
  return `${num < 0 ? '-' : ''}CHF ${grouped}.${decPart}`;
}

export interface QuotePaymentTerm {
  readonly pct: number;
  readonly label: string;
}

export interface SendQuoteEmailPayload {
  clientEmail: string;
  agentEmail?: string | null;
  vatNote: string;
  paymentTerms?: readonly QuotePaymentTerm[];
  paymentNote?: string;
  quote: {
    number: string;
    client_name: string;
    client_company?: string | null;
    items: Array<{
      label: string;
      type: 'one_off' | 'monthly';
      price: number | null;
    }>;
    discount_pct: number;
    total_one_off: number;
    total_monthly: number;
    valid_until: string;
    created_at: string;
  };
}

export async function sendQuoteEmail(payload: SendQuoteEmailPayload): Promise<EmailSendResult> {
  const { quote, clientEmail, agentEmail, vatNote, paymentTerms = [], paymentNote = '' } = payload;
  const issueDate = String(quote.created_at || '').slice(0, 10) || new Date().toISOString().slice(0, 10);

  const itemRowsHtml = quote.items
    .map((item) => {
      const typeLabel = item.type === 'one_off' ? 'Una tantum' : 'Canone mensile';
      const priceLabel =
        item.price === null
          ? 'su richiesta'
          : `${formatChfEmail(item.price)}${item.type === 'monthly' ? '/mese' : ''}`;
      return `<tr>
        <td style="padding:10px 12px;border-bottom:1px solid #e7e5e4;color:#141210;font-size:13px;">
          ${escapeHtml(item.label)}
          <div style="font-size:11px;color:#78716c;margin-top:2px;">${typeLabel}</div>
        </td>
        <td style="padding:10px 12px;border-bottom:1px solid #e7e5e4;text-align:right;font-family:monospace;font-size:13px;color:#141210;white-space:nowrap;">
          ${escapeHtml(priceLabel)}
        </td>
      </tr>`;
    })
    .join('');

  const discountRowHtml =
    quote.discount_pct > 0
      ? `<p style="margin:6px 0;font-size:13px;color:#0f766e;">
           <b>Sconto applicato (voci una tantum):</b> ${Number(quote.discount_pct)}%
         </p>`
      : '';

  const paymentSchedule =
    quote.total_one_off > 0 && paymentTerms.length > 0
      ? (() => {
          let allocated = 0;
          return paymentTerms.map((term, index) => {
            const isLast = index === paymentTerms.length - 1;
            const amount = isLast
              ? round2Email(quote.total_one_off - allocated)
              : round2Email((quote.total_one_off * term.pct) / 100);
            allocated = round2Email(allocated + amount);
            return {
              pct: term.pct,
              label: term.label,
              amount,
            };
          });
        })()
      : [];

  const paymentTermsHtml =
    paymentSchedule.length > 0
      ? `<div style="background:#f8f7f4;border:1px solid #e7e5e4;border-radius:6px;padding:14px 16px;margin:18px 0;">
      <p style="margin:0 0 10px;font-size:11px;text-transform:uppercase;letter-spacing:0.05em;font-weight:700;color:#57534e;">
        Condizioni di pagamento
      </p>
      <table style="width:100%;border-collapse:collapse;">
        <tbody>
          ${paymentSchedule
            .map(
              (row, index) => `<tr>
            <td style="padding:6px 0;${index > 0 ? 'border-top:1px solid #e7e5e4;' : ''}font-size:13px;color:#141210;">
              <span style="font-family:monospace;font-weight:700;color:#0f766e;display:inline-block;width:44px;">${row.pct}%</span>
              ${escapeHtml(row.label)}
            </td>
            <td style="padding:6px 0;${index > 0 ? 'border-top:1px solid #e7e5e4;' : ''}text-align:right;font-family:monospace;font-size:13px;font-weight:600;color:#141210;white-space:nowrap;">
              ${escapeHtml(formatChfEmail(row.amount))}
            </td>
          </tr>`
            )
            .join('')}
        </tbody>
      </table>
      ${
        paymentNote
          ? `<p style="margin:10px 0 0;padding-top:8px;border-top:1px solid #e7e5e4;font-size:11px;color:#57534e;">${escapeHtml(paymentNote)}</p>`
          : ''
      }
    </div>`
      : '';

  const html = `<div style="font-family:sans-serif;line-height:1.6;padding:24px;color:#141210;max-width:640px;margin:0 auto;background:#ffffff;">
    <div style="border-bottom:2px solid #2DD4BF;padding-bottom:16px;margin-bottom:20px;">
      <h2 style="margin:0;color:#141210;font-size:20px;">Kreativalab · Preventivo ${escapeHtml(quote.number)}</h2>
      <p style="margin:4px 0 0;font-size:12px;color:#57534e;">Lugano, Canton Ticino · www.kreativalab.ch</p>
    </div>

    <p style="font-size:14px;">Gentile <b>${escapeHtml(quote.client_name)}</b>${
      quote.client_company ? ` (${escapeHtml(quote.client_company)})` : ''
    },</p>
    <p style="font-size:14px;color:#44403c;">
      in allegato riepilogativo trova la nostra proposta commerciale <b>${escapeHtml(quote.number)}</b> emessa il <b>${escapeHtml(issueDate)}</b> e valida fino al <b>${escapeHtml(quote.valid_until)}</b>.
    </p>

    <table style="width:100%;border-collapse:collapse;margin:20px 0;border:1px solid #e7e5e4;">
      <thead>
        <tr style="background:#f5f5f4;">
          <th style="padding:10px 12px;text-align:left;font-size:12px;color:#57534e;border-bottom:1px solid #e7e5e4;">Voce / Servizio</th>
          <th style="padding:10px 12px;text-align:right;font-size:12px;color:#57534e;border-bottom:1px solid #e7e5e4;">Importo</th>
        </tr>
      </thead>
      <tbody>
        ${itemRowsHtml}
      </tbody>
    </table>

    <div style="background:#f5f5f4;border-left:4px solid #2DD4BF;padding:14px 16px;margin:18px 0;">
      ${discountRowHtml}
      <p style="margin:4px 0;font-size:14px;"><b>Totale una tantum:</b> ${escapeHtml(formatChfEmail(quote.total_one_off))}</p>
      <p style="margin:4px 0;font-size:14px;"><b>Canone mensile:</b> ${escapeHtml(formatChfEmail(quote.total_monthly))}/mese</p>
      <p style="margin:8px 0 0;font-size:12px;color:#57534e;">${escapeHtml(vatNote)} · Offerta valida fino al ${escapeHtml(quote.valid_until)}</p>
    </div>

    ${paymentTermsHtml}

    <p style="font-size:13px;color:#57534e;margin-top:20px;">
      Per qualsiasi domanda o per confermare il preventivo, può rispondere direttamente a questa email.
    </p>
    <p style="font-size:13px;color:#57534e;">
      Cordiali saluti,<br/><b>Team Kreativalab</b> · Lugano, Ticino (CH)
    </p>
  </div>`;

  const textLines = [
    `Kreativalab — Preventivo ${quote.number}`,
    `Data: ${issueDate} | Valido fino al: ${quote.valid_until}`,
    `Cliente: ${quote.client_name}${quote.client_company ? ` (${quote.client_company})` : ''}`,
    '',
    ...quote.items.map(
      (i) =>
        `- ${i.label} (${i.type === 'one_off' ? 'Una tantum' : 'Mensile'}): ${
          i.price === null ? 'su richiesta' : `${formatChfEmail(i.price)}${i.type === 'monthly' ? '/mese' : ''}`
        }`
    ),
    '',
    ...(quote.discount_pct > 0 ? [`Sconto su voci una tantum: ${quote.discount_pct}%`] : []),
    `Totale una tantum: ${formatChfEmail(quote.total_one_off)}`,
    `Canone mensile: ${formatChfEmail(quote.total_monthly)}/mese`,
    vatNote,
    ...(paymentSchedule.length > 0
      ? [
          '',
          'Condizioni di pagamento:',
          ...paymentSchedule.map(
            (row) => `- ${row.pct}% ${row.label}: ${formatChfEmail(row.amount)}`
          ),
          ...(paymentNote ? [paymentNote] : []),
        ]
      : []),
  ].join('\n');

  return sendTransactionalEmail({
    to: clientEmail,
    cc: agentEmail ? [agentEmail] : undefined,
    subject: `Preventivo Kreativalab ${quote.number}`,
    html,
    text: textLines,
    replyTo: agentEmail || BUSINESS_INFO.email,
  });
}
