import {
  BookingFormat,
  CLINIC_INFO,
  formatAlbanianDate,
  ServiceType,
} from '../data/content';

export interface ParsedContact {
  phone: string | null;
  whatsappDigits: string | null;
  email: string | null;
}

const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit';
const WEB3FORMS_ACCESS_KEY =
  import.meta.env.VITE_WEB3FORMS_ACCESS_KEY ||
  'cc864462-ae62-4610-84f9-1637e674a6eb';

async function postEmailPayload(
  fields: Record<string, string>,
): Promise<boolean> {
  try {
    // Use FormData so the browser performs a CORS-simple POST without an OPTIONS preflight
    const formData = new FormData();
    formData.append('access_key', WEB3FORMS_ACCESS_KEY);
    formData.append('from_name', 'Pranë Teje · Dr. Ermira Hoxha');
    for (const [key, value] of Object.entries(fields)) {
      formData.append(key, value);
    }

    const res = await fetch(WEB3FORMS_ENDPOINT, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
      },
      body: formData,
    });
    if (!res.ok) return false;
    const data = (await res.json().catch(() => null)) as {
      success?: boolean | string;
    } | null;
    if (data && data.success !== undefined) {
      return data.success === true || data.success === 'true';
    }
    return true;
  } catch {
    return false;
  }
}

export function normalizeWhatsappDigits(rawPhone: string): string | null {
  const cleaned = rawPhone.replace(/[^\d+]/g, '');
  if (!cleaned) return null;

  let digits = cleaned.startsWith('+') ? cleaned.slice(1) : cleaned;
  if (digits.startsWith('00')) {
    digits = digits.slice(2);
  }
  // Convert Albanian local 06x / 04x numbers to international 355...
  if (digits.startsWith('0') && digits.length >= 9 && digits.length <= 10) {
    digits = `355${digits.slice(1)}`;
  }

  if (digits.length < 8 || digits.length > 15) return null;
  return digits;
}

export function parseContactInfo(contact: string): ParsedContact {
  const emailMatch = contact.match(EMAIL_REGEX);
  const email = emailMatch ? emailMatch[0].trim() : null;

  const withoutEmail = email
    ? contact.replace(email, ' ').replace(/[|·,;]+/g, ' ').trim()
    : contact.trim();

  const phoneMatches = withoutEmail.match(/[\d+][\d\s().-]{6,}/);
  const phone = phoneMatches ? phoneMatches[0].trim() : null;
  const whatsappDigits = phone ? normalizeWhatsappDigits(phone) : null;

  return {
    phone,
    whatsappDigits,
    email,
  };
}

export async function sendBookingNotificationToClinicEmail(booking: {
  clientName: string;
  contact: string;
  serviceType: ServiceType;
  format: BookingFormat;
  priceLek: number;
  bookingDate: string;
  bookingTime: string;
  wantsBankDetails: boolean;
  note: string;
}): Promise<boolean> {
  const dateLabel = formatAlbanianDate(booking.bookingDate);
  const {phone, email} = parseContactInfo(booking.contact);

  const fields: Record<string, string> = {
    subject: `Kërkesë e re takimi: ${booking.clientName} · ${dateLabel} (${booking.bookingTime})`,
    Klienti: booking.clientName,
    Telefoni_WhatsApp: phone ?? 'Nuk u vendos',
    Email_Klienti: email ?? 'Nuk u vendos',
    Sherbimi: booking.serviceType,
    Formati_Tarifa: `${booking.format} (${booking.priceLek.toLocaleString('sq-AL')} Lekë)`,
    Data: dateLabel,
    Orari_Preferuar: booking.bookingTime,
    Llogaria_Bankare: booking.wantsBankDetails
      ? 'Po — klienti kërkon numrin e llogarisë bankare (IBAN) për pagesën'
      : 'Jo / Pagesë në zyrë',
    Shenim: booking.note || 'Pa shënim shtesë',
    Paneli_Admin: 'https://praneteje.pages.dev',
  };

  if (
    email &&
    EMAIL_REGEX.test(email) &&
    email.toLowerCase() !== CLINIC_INFO.email.toLowerCase()
  ) {
    fields.replyto = email;
  }

  return postEmailPayload(fields);
}

export async function sendNewChatMessageEmailToAdmin(params: {
  clientName: string;
  clientEmail: string;
  body: string;
}): Promise<boolean> {
  const fields: Record<string, string> = {
    subject: `Mesazh i ri privat nga ${params.clientName} · Pranë Teje`,
    Klienti: params.clientName,
    Email_Klienti: params.clientEmail,
    Mesazhi: params.body,
    Pergjigjuni_ne: 'https://praneteje.pages.dev',
  };

  if (
    EMAIL_REGEX.test(params.clientEmail) &&
    params.clientEmail.toLowerCase() !== CLINIC_INFO.email.toLowerCase()
  ) {
    fields.replyto = params.clientEmail;
  }

  return postEmailPayload(fields);
}

export async function sendDigitalProductRequestEmail(params: {
  productTitle: string;
  clientName: string;
  contact: string;
  note?: string;
}): Promise<boolean> {
  const {phone, email} = parseContactInfo(params.contact);

  const fields: Record<string, string> = {
    subject: `Porosi e re libri digjital: ${params.productTitle} · ${params.clientName}`,
    Produkti_Digjital: params.productTitle,
    Klienti: params.clientName,
    Telefoni_WhatsApp: phone ?? 'Nuk u vendos',
    Email_Klienti: email ?? 'Nuk u vendos',
    Shenim: params.note?.trim() || 'Pa shënim shtesë',
    Faqja: 'https://praneteje.pages.dev/#produkte-digjitale',
  };

  if (
    email &&
    EMAIL_REGEX.test(email) &&
    email.toLowerCase() !== CLINIC_INFO.email.toLowerCase()
  ) {
    fields.replyto = email;
  }

  return postEmailPayload(fields);
}

export function buildClientConfirmationWhatsappHref(booking: {
  clientName: string;
  contact: string;
  serviceType: ServiceType;
  format: BookingFormat;
  priceLek: number;
  bookingDate: string;
  bookingTime: string;
  status: 'pending' | 'confirmed' | 'cancelled';
}): string | null {
  const {whatsappDigits} = parseContactInfo(booking.contact);
  if (!whatsappDigits) return null;

  const dateLabel = formatAlbanianDate(booking.bookingDate);
  const text =
    booking.status === 'cancelled'
      ? `Përshëndetje ${booking.clientName}, jam Dr. Ermira Hoxha (Pranë Teje). Për takimin e kërkuar më ${dateLabel} (${booking.bookingTime}), duhet ta riorganizojmë në një orar tjetër. Cila orë ju përshtatet?`
      : `Përshëndetje ${booking.clientName}, jam Dr. Ermira Hoxha (Pranë Teje). Konfirmoj takimin tuaj:\n• Shërbimi: ${booking.serviceType}\n• Formati: ${booking.format} (${booking.priceLek.toLocaleString('sq-AL')} Lekë)\n• Data: ${dateLabel}\n• Orari: ${booking.bookingTime}${
          booking.format === 'Në zyrë'
            ? '\n• Vendndodhja: Tiranë — ju dërgoj adresën e saktë këtu.'
            : '\n• Pagesa: Po ju dërgoj këtu të dhënat e llogarisë bankare për kryerjen e pagesës.'
        }`;

  return `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(text)}`;
}

const EMAILJS_SERVICE_ID =
  import.meta.env.VITE_EMAILJS_SERVICE_ID || 'service_90dr2e6';
const EMAILJS_TEMPLATE_ID =
  import.meta.env.VITE_EMAILJS_TEMPLATE_ID || 'template_xkakflo';
const EMAILJS_PUBLIC_KEY =
  import.meta.env.VITE_EMAILJS_PUBLIC_KEY || 'K8wGZZY5DNOzNO9N6';

export function hasClientAutoEmailConfigured(): boolean {
  return Boolean(
    EMAILJS_SERVICE_ID && EMAILJS_TEMPLATE_ID && EMAILJS_PUBLIC_KEY,
  );
}

async function postEmailJsTemplate(params: {
  toEmail: string;
  toName: string;
  subject: string;
  message: string;
}): Promise<boolean> {
  if (!EMAIL_REGEX.test(params.toEmail) || !hasClientAutoEmailConfigured()) {
    return false;
  }

  try {
    const res = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        service_id: EMAILJS_SERVICE_ID,
        template_id: EMAILJS_TEMPLATE_ID,
        user_id: EMAILJS_PUBLIC_KEY,
        template_params: {
          to_email: params.toEmail,
          email: params.toEmail,
          to_name: params.toName,
          client_email: params.toEmail,
          client_name: params.toName,
          reply_to: CLINIC_INFO.email,
          from_name: 'Dr. Ermira Hoxha · Pranë Teje',
          subject: params.subject,
          message: params.message,
        },
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export function buildClientConfirmationMessageParts(booking: {
  clientName: string;
  contact: string;
  serviceType: ServiceType;
  format: BookingFormat;
  priceLek: number;
  bookingDate: string;
  bookingTime: string;
  status: 'pending' | 'confirmed' | 'cancelled';
}): {email: string | null; subject: string; body: string} {
  const {email} = parseContactInfo(booking.contact);
  const dateLabel = formatAlbanianDate(booking.bookingDate);
  const isCancelled = booking.status === 'cancelled';

  const subject = isCancelled
    ? `Njoftim për takimin (${dateLabel}) · Pranë Teje`
    : `Konfirmim takimi · ${dateLabel} (${booking.bookingTime}) · Pranë Teje`;

  const body = isCancelled
    ? `Përshëndetje ${booking.clientName},\n\nPër takimin e kërkuar më ${dateLabel} (${booking.bookingTime}), ju lutem na shkruani për të caktuar një orar të ri.\n\nMe respekt,\nDr. Ermira Hoxha · ${CLINIC_INFO.phoneDisplay}`
    : `Përshëndetje ${booking.clientName},\n\nJu konfirmoj takimin tuaj te Pranë Teje:\n• Shërbimi: ${booking.serviceType}\n• Formati: ${booking.format} (${booking.priceLek.toLocaleString('sq-AL')} Lekë)\n• Data: ${dateLabel}\n• Orari: ${booking.bookingTime}${
        booking.format === 'Në zyrë'
          ? '\n• Vendndodhja: Tiranë (do t’ju dërgojmë adresën e saktë me mesazh).'
          : '\n• Shënim: Pagesa kryhet pas konfirmimit sipas të dhënave bankare.'
      }\n\nMe respekt,\nDr. Ermira Hoxha · ${CLINIC_INFO.phoneDisplay}`;

  return {email, subject, body};
}

export async function sendClientBookingReceiptEmail(booking: {
  clientName: string;
  contact: string;
  serviceType: ServiceType;
  format: BookingFormat;
  priceLek: number;
  bookingDate: string;
  bookingTime: string;
}): Promise<{sent: boolean; email: string | null}> {
  const {email} = parseContactInfo(booking.contact);
  if (!email) return {sent: false, email: null};

  const dateLabel = formatAlbanianDate(booking.bookingDate);
  const subject = `Kërkesa u mor · ${dateLabel} (${booking.bookingTime}) · Pranë Teje`;
  const message = `Përshëndetje ${booking.clientName},\n\nKërkesa juaj për takim te Pranë Teje u regjistrua me sukses:\n• Shërbimi: ${booking.serviceType}\n• Formati: ${booking.format} (${booking.priceLek.toLocaleString('sq-AL')} Lekë)\n• Data: ${dateLabel}\n• Orari i preferuar: ${booking.bookingTime}\n\nDr. Ermira Hoxha do ta shqyrtojë kërkesën dhe do t’ju dërgojë konfirmimin përfundimtar brenda 24 orëve.\n\nMe respekt,\nDr. Ermira Hoxha · ${CLINIC_INFO.phoneDisplay}`;

  const sent = await postEmailJsTemplate({
    toEmail: email,
    toName: booking.clientName,
    subject,
    message,
  });
  return {sent, email};
}

export async function sendClientBookingStatusEmail(booking: {
  clientName: string;
  contact: string;
  serviceType: ServiceType;
  format: BookingFormat;
  priceLek: number;
  bookingDate: string;
  bookingTime: string;
  status: 'pending' | 'confirmed' | 'cancelled';
}): Promise<{sent: boolean; email: string | null}> {
  const {email, subject, body} = buildClientConfirmationMessageParts(booking);
  if (!email) return {sent: false, email: null};

  const sent = await postEmailJsTemplate({
    toEmail: email,
    toName: booking.clientName,
    subject,
    message: body,
  });
  return {sent, email};
}

export async function sendClientChatReplyEmail(params: {
  clientName: string;
  clientEmail: string;
  replyPreview?: string;
}): Promise<boolean> {
  if (!EMAIL_REGEX.test(params.clientEmail)) return false;
  const subject = 'Përgjigje e re nga Dr. Ermira Hoxha · Pranë Teje';
  const message = `Përshëndetje ${params.clientName},\n\nJu kam kthyer një përgjigje në bisedën tuaj private te https://praneteje.pages.dev.${
    params.replyPreview ? `\n\n"${params.replyPreview}"` : ''
  }\n\nMe respekt,\nDr. Ermira Hoxha · ${CLINIC_INFO.phoneDisplay}`;

  return postEmailJsTemplate({
    toEmail: params.clientEmail,
    toName: params.clientName,
    subject,
    message,
  });
}

export function buildClientConfirmationMailtoHref(booking: {
  clientName: string;
  contact: string;
  serviceType: ServiceType;
  format: BookingFormat;
  priceLek: number;
  bookingDate: string;
  bookingTime: string;
  status: 'pending' | 'confirmed' | 'cancelled';
}): string | null {
  const {email, subject, body} = buildClientConfirmationMessageParts(booking);
  if (!email) return null;
  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function buildClientConfirmationGmailHref(booking: {
  clientName: string;
  contact: string;
  serviceType: ServiceType;
  format: BookingFormat;
  priceLek: number;
  bookingDate: string;
  bookingTime: string;
  status: 'pending' | 'confirmed' | 'cancelled';
}): string | null {
  const {email, subject, body} = buildClientConfirmationMessageParts(booking);
  if (!email) return null;
  return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function buildClientReplyMailtoHref(params: {
  clientName: string;
  clientEmail: string;
  replyPreview?: string;
}): string | null {
  if (!EMAIL_REGEX.test(params.clientEmail)) return null;
  const subject = encodeURIComponent(
    'Përgjigje e re nga Dr. Ermira Hoxha · Pranë Teje',
  );
  const body = encodeURIComponent(
    `Përshëndetje ${params.clientName},\n\nJu kam kthyer një përgjigje në bisedën tuaj private te https://praneteje.pages.dev.${
      params.replyPreview ? `\n\n"${params.replyPreview}"` : ''
    }\n\nMe respekt,\nDr. Ermira Hoxha`,
  );
  return `mailto:${params.clientEmail}?subject=${subject}&body=${body}`;
}

export function buildClientReplyGmailHref(params: {
  clientName: string;
  clientEmail: string;
  replyPreview?: string;
}): string | null {
  if (!EMAIL_REGEX.test(params.clientEmail)) return null;
  const subject = encodeURIComponent(
    'Përgjigje e re nga Dr. Ermira Hoxha · Pranë Teje',
  );
  const body = encodeURIComponent(
    `Përshëndetje ${params.clientName},\n\nJu kam kthyer një përgjigje në bisedën tuaj private te https://praneteje.pages.dev.${
      params.replyPreview ? `\n\n"${params.replyPreview}"` : ''
    }\n\nMe respekt,\nDr. Ermira Hoxha`,
  );
  return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(params.clientEmail)}&su=${subject}&body=${body}`;
}
