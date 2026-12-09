import React, {useEffect, useMemo, useState} from 'react';
import {
  addDoc,
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CalendarPlus,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  X,
  XCircle,
} from 'lucide-react';
import {useAuth} from '../context/AuthContext';
import {
  BOOKING_FORMATS,
  BookingFormat,
  buildMonthGrid,
  CLINIC_INFO,
  downloadBookingIcs,
  FORMAT_PRICES,
  formatAlbanianDate,
  SERVICE_TYPES,
  ServiceType,
  TIME_SUGGESTIONS,
  WEEKDAYS_SQ,
} from '../data/content';
import {useOnlineStatus} from '../hooks/useOnlineStatus';
import {db, handleFirestoreError, OperationType} from '../lib/firebase';
import {
  normalizeWhatsappDigits,
  sendBookingNotificationToClinicEmail,
  sendClientBookingReceiptEmail,
} from '../lib/notifications';

export interface FirestoreBooking {
  id: string;
  clientUid: string;
  clientName: string;
  contact: string;
  serviceType: ServiceType;
  format: BookingFormat;
  priceLek: number;
  bookingDate: string;
  bookingTime: string;
  note: string;
  status: 'pending' | 'confirmed' | 'cancelled';
}

interface BookingSectionProps {
  prefilledNote?: string;
  prefilledFormat?: BookingFormat;
  prefilledServiceType?: ServiceType;
}

const GUEST_BOOKINGS_KEY = 'prane_teje_guest_bookings_v1';

const STATUS_META: Record<
  FirestoreBooking['status'],
  {label: string; icon: React.ReactNode}
> = {
  pending: {
    label: 'Në pritje të konfirmimit',
    icon: <Clock className="size-3.5 text-sage" aria-hidden="true" />,
  },
  confirmed: {
    label: 'E konfirmuar',
    icon: <CheckCircle2 className="size-3.5 text-sage" aria-hidden="true" />,
  },
  cancelled: {
    label: 'E anuluar',
    icon: <XCircle className="size-3.5 text-blush" aria-hidden="true" />,
  },
};

export const BookingSection: React.FC<BookingSectionProps> = ({
  prefilledNote = '',
  prefilledFormat,
  prefilledServiceType,
}) => {
  const {user, authReady} = useAuth();
  const isOnline = useOnlineStatus();

  const [serviceType, setServiceType] = useState<ServiceType>(
    prefilledServiceType ?? 'Seancë terapie',
  );
  const [format, setFormat] = useState<BookingFormat>(
    prefilledFormat ?? 'Në zyrë',
  );
  const [monthOffset, setMonthOffset] = useState(0);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedTime, setSelectedTime] = useState('');
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [note, setNote] = useState(prefilledNote);
  const [wantsBankDetails, setWantsBankDetails] = useState(
    Boolean(prefilledFormat && prefilledFormat !== 'Në zyrë'),
  );
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedBooking, setSubmittedBooking] =
    useState<FirestoreBooking | null>(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [notifiedVia, setNotifiedVia] = useState<'whatsapp' | 'email' | null>(
    null,
  );
  const [clinicEmailSent, setClinicEmailSent] = useState(false);

  const [cloudBookings, setCloudBookings] = useState<FirestoreBooking[]>([]);
  const [localGuestBookings, setLocalGuestBookings] = useState<
    FirestoreBooking[]
  >(() => {
    try {
      const raw = localStorage.getItem(GUEST_BOOKINGS_KEY);
      return raw ? (JSON.parse(raw) as FirestoreBooking[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    if (prefilledNote) setNote(prefilledNote);
  }, [prefilledNote]);

  useEffect(() => {
    if (prefilledFormat) {
      setFormat(prefilledFormat);
      setWantsBankDetails(prefilledFormat !== 'Në zyrë');
    }
  }, [prefilledFormat]);

  useEffect(() => {
    if (prefilledServiceType) {
      setServiceType(prefilledServiceType);
      if (
        prefilledServiceType === 'Vlerësim psikologjik' &&
        (format === 'Me chat' || format === 'Chat i shkurtër (30 min)')
      ) {
        setFormat('Online');
      }
    }
  }, [prefilledServiceType, format]);

  useEffect(() => {
    if (user?.displayName && !clientName) {
      setClientName(user.displayName);
    }
    if (user?.email && !clientEmail) {
      setClientEmail(user.email);
    }
  }, [user, clientName, clientEmail]);

  useEffect(() => {
    try {
      localStorage.setItem(
        GUEST_BOOKINGS_KEY,
        JSON.stringify(localGuestBookings.slice(0, 5)),
      );
    } catch {
      // Ignore storage errors
    }
  }, [localGuestBookings]);

  useEffect(() => {
    if (!showSuccessModal) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setShowSuccessModal(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showSuccessModal]);

  // Real-time listener only when signed in with verified account
  useEffect(() => {
    if (!authReady || !user?.uid || !user.emailVerified) {
      setCloudBookings([]);
      return;
    }

    const q = query(
      collection(db, 'bookings'),
      where('clientUid', '==', user.uid),
      orderBy('createdAt', 'desc'),
      limit(10),
    );

    const unsub = onSnapshot(
      q,
      (snap) => {
        const items: FirestoreBooking[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            clientUid: String(data.clientUid ?? ''),
            clientName: String(data.clientName ?? ''),
            contact: String(data.contact ?? ''),
            serviceType:
              (data.serviceType as ServiceType) ?? 'Seancë terapie',
            format: (data.format as BookingFormat) ?? 'Në zyrë',
            priceLek: Number(data.priceLek ?? 3000),
            bookingDate: String(data.bookingDate ?? ''),
            bookingTime: String(data.bookingTime ?? ''),
            note: String(data.note ?? ''),
            status:
              (data.status as FirestoreBooking['status']) ?? 'pending',
          };
        });
        setCloudBookings(items);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'bookings');
      },
    );

    return unsub;
  }, [authReady, user?.uid, user?.emailVerified]);

  const today = useMemo(() => new Date(), []);
  const monthGrid = useMemo(
    () => buildMonthGrid(monthOffset, today),
    [monthOffset, today],
  );

  const visibleBookings = user?.emailVerified
    ? cloudBookings
    : localGuestBookings;

  const priceLek = FORMAT_PRICES[format];

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTime = selectedTime.trim().slice(0, 60);
    const trimmedName = clientName.trim().slice(0, 120);
    const trimmedPhone = clientPhone.trim().slice(0, 40);
    const trimmedEmail = clientEmail.trim().slice(0, 110);
    const hasPhone =
      Boolean(normalizeWhatsappDigits(trimmedPhone)) ||
      trimmedPhone.length >= 6;
    const hasEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmedEmail);

    if (!selectedDate) {
      setErrorMsg('Ju lutem zgjidhni një datë në kalendar.');
      return;
    }
    if (trimmedTime.length < 2) {
      setErrorMsg(
        'Ju lutem shkruani ose zgjidhni orën e preferuar (p.sh. 15:30 ose Pasdite).',
      );
      return;
    }
    if (trimmedName.length < 2) {
      setErrorMsg('Ju lutem shkruani emrin dhe mbiemrin tuaj.');
      return;
    }
    if (!hasPhone && !hasEmail) {
      setErrorMsg(
        'Shkruani numrin e telefonit (WhatsApp) ose adresën tuaj të email-it.',
      );
      return;
    }
    if (trimmedEmail && !hasEmail) {
      setErrorMsg('Adresa e email-it nuk duket e saktë. Kontrollojeni edhe një herë.');
      return;
    }

    const combinedContact = [trimmedPhone, trimmedEmail]
      .filter(Boolean)
      .join(' | ')
      .slice(0, 160);
    const bankTag = wantsBankDetails
      ? '[Kërkon numrin e llogarisë bankare (IBAN) për pagesën]'
      : '';
    const trimmedNote = [bankTag, note.trim()]
      .filter(Boolean)
      .join(' · ')
      .slice(0, 1000);
    const uid =
      user && user.emailVerified ? user.uid : 'guest';

    if (!isOnline) {
      const offlineBooking: FirestoreBooking = {
        id: `local-${Date.now()}`,
        clientUid: 'guest',
        clientName: trimmedName,
        contact: combinedContact,
        serviceType,
        format,
        priceLek,
        bookingDate: selectedDate,
        bookingTime: trimmedTime,
        note: trimmedNote,
        status: 'pending',
      };
      setLocalGuestBookings((prev) => [offlineBooking, ...prev]);
      setSubmittedBooking(offlineBooking);
      setClinicEmailSent(false);
      setNotifiedVia(null);
      setErrorMsg(
        'Jeni offline — kërkesa u ruajt përkohësisht. Dërgojeni në WhatsApp ose email kur të keni lidhje.',
      );
      return;
    }

    setSubmitting(true);
    setClinicEmailSent(false);
    setErrorMsg(null);
    try {
      const docRef = await addDoc(collection(db, 'bookings'), {
        clientUid: uid,
        clientName: trimmedName,
        contact: combinedContact,
        serviceType,
        format,
        priceLek,
        bookingDate: selectedDate,
        bookingTime: trimmedTime,
        note: trimmedNote,
        status: 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      const created: FirestoreBooking = {
        id: docRef.id,
        clientUid: uid,
        clientName: trimmedName,
        contact: combinedContact,
        serviceType,
        format,
        priceLek,
        bookingDate: selectedDate,
        bookingTime: trimmedTime,
        note: trimmedNote,
        status: 'pending',
      };

      if (uid === 'guest') {
        setLocalGuestBookings((prev) => [created, ...prev]);
      }
      setSubmittedBooking(created);
      setNotifiedVia(null);

      const [sent] = await Promise.all([
        sendBookingNotificationToClinicEmail({
          ...created,
          wantsBankDetails,
          note: note.trim(),
        }),
        sendClientBookingReceiptEmail(created),
      ]);
      setClinicEmailSent(sent);
      setShowSuccessModal(true);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'bookings');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelBooking = async (bookingId: string) => {
    try {
      await updateDoc(doc(db, 'bookings', bookingId), {
        status: 'cancelled',
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `bookings/${bookingId}`);
    }
  };

  const resetForm = () => {
    setSubmittedBooking(null);
    setShowSuccessModal(false);
    setNotifiedVia(null);
    setClinicEmailSent(false);
    setSelectedDate(null);
    setSelectedTime('');
    setNote('');
    setErrorMsg(null);
  };

  const buildWhatsappConfirmHref = (b: FirestoreBooking) => {
    const text = encodeURIComponent(
      `Përshëndetje Dr. Ermira, sapo dërgova një kërkesë takimi:\n• Emri: ${b.clientName}\n• Kontakti: ${b.contact}\n• Lloji: ${b.serviceType}\n• Formati: ${b.format} (${b.priceLek} Lekë)\n• Data: ${formatAlbanianDate(
        b.bookingDate,
      )}\n• Orari i preferuar: ${b.bookingTime}${b.note ? `\n• Shënim: ${b.note}` : ''}`,
    );
    return `${CLINIC_INFO.whatsappBase}?text=${text}`;
  };

  const buildMailtoHref = (b: FirestoreBooking) => {
    const subject = encodeURIComponent(
      `${b.serviceType} (${b.format}) · ${formatAlbanianDate(
        b.bookingDate,
      )} ${b.bookingTime}`,
    );
    const body = encodeURIComponent(
      `Përshëndetje Dr. Ermira Hoxha,\n\nDëshiroj të konfirmoj takimin tim:\n- Emri: ${b.clientName}\n- Kontakti: ${b.contact}\n- Lloji: ${b.serviceType}\n- Formati: ${b.format} (${b.priceLek} Lekë)\n- Data: ${formatAlbanianDate(
        b.bookingDate,
      )}\n- Ora: ${b.bookingTime}\n- Shënim: ${b.note || 'Pa shënim shtesë'}\n\nFaleminderit!`,
    );
    return `mailto:${CLINIC_INFO.email}?subject=${subject}&body=${body}`;
  };

  const directWhatsappHref = useMemo(() => {
    const parts = [
      `Përshëndetje Dr. Ermira, dëshiroj të caktoj një takim (${serviceType} · ${format}, ${priceLek.toLocaleString('sq-AL')} Lekë).`,
    ];
    if (selectedDate) {
      parts.push(`• Data e preferuar: ${formatAlbanianDate(selectedDate)}`);
    }
    if (selectedTime.trim()) {
      parts.push(`• Orari i preferuar: ${selectedTime.trim()}`);
    }
    if (clientName.trim()) {
      parts.push(`• Emri: ${clientName.trim()}`);
    }
    if (!selectedDate || !selectedTime.trim()) {
      parts.push('Cilat ditë dhe orare keni të lira?');
    }
    return `${CLINIC_INFO.whatsappBase}?text=${encodeURIComponent(parts.join('\n'))}`;
  }, [serviceType, format, priceLek, selectedDate, selectedTime, clientName]);

  return (
    <section id="rezervo" className="scroll-mt-24 py-12 sm:py-16">
      <div className="rounded-3xl bg-sagedeep p-6 sm:p-10 text-canvas">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Column: Clinician, Direct Contact & Recent Bookings */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <div className="flex items-center gap-3">
                <img
                  src="/assets/aistudio/Screenshot_2026_1204_161527_8598400d.jpg"
                  alt="Dr. Ermira Hoxha"
                  referrerPolicy="no-referrer"
                  className="size-12 shrink-0 rounded-full border border-canvas/25 object-cover object-top"
                />
                <div>
                  <p className="text-xs font-medium text-sage">
                    Rezervo një takim
                  </p>
                  <p className="text-xs text-canvas/80">
                    Dr. Ermira Hoxha · Përgjigje brenda 24 orëve
                  </p>
                </div>
              </div>
              <h2 className="mt-4 font-display text-3xl font-medium leading-tight tracking-tight text-balance">
                Gati të fillojmë bisedën?
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-canvas/80">
                Zgjidhni llojin e takimit, formatin, datën dhe orën e preferuar
                djathtas. Nuk kërkohet regjistrim dhe nuk bëhet asnjë pagesë
                paraprake online.
              </p>
            </div>

            {/* Direct Contact Links */}
            <div className="space-y-2.5 border-t border-canvas/15 pt-5 text-sm">
              <a
                href={directWhatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[44px] items-center justify-center gap-2.5 rounded-xl bg-canvas px-4 py-2.5 font-semibold text-sagedeep hover:bg-canvas/90 transition-colors"
              >
                <MessageCircle className="size-4 shrink-0" aria-hidden="true" />
                <span>Pyetje e shpejtë në WhatsApp</span>
              </a>

              <div className="pt-2 space-y-1.5 text-xs">
                <a
                  href={CLINIC_INFO.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-[36px] items-center gap-2.5 text-canvas/90 hover:text-canvas"
                >
                  <MapPin
                    className="size-4 shrink-0 text-sage"
                    aria-hidden="true"
                  />
                  <span>{CLINIC_INFO.officeCity} · Hap në Google Maps</span>
                </a>
                <a
                  href={`mailto:${CLINIC_INFO.email}`}
                  className="flex min-h-[36px] items-center gap-2.5 text-canvas/90 hover:text-canvas"
                >
                  <Mail
                    className="size-4 shrink-0 text-sage"
                    aria-hidden="true"
                  />
                  <span>{CLINIC_INFO.email}</span>
                </a>
                <a
                  href={CLINIC_INFO.phoneHref}
                  className="flex min-h-[36px] items-center gap-2.5 text-canvas/90 hover:text-canvas tabular-nums"
                >
                  <Phone
                    className="size-4 shrink-0 text-sage"
                    aria-hidden="true"
                  />
                  <span>{CLINIC_INFO.phoneDisplay}</span>
                </a>
              </div>
            </div>

            {/* Saved Bookings */}
            {visibleBookings.length > 0 && (
              <div className="rounded-2xl border border-canvas/20 bg-canvas/10 p-4">
                <p className="text-xs font-medium text-sage">
                  Kërkesat e mia të fundit
                </p>
                <div className="mt-3 space-y-2.5">
                  {visibleBookings.slice(0, 3).map((b) => {
                    const meta = STATUS_META[b.status];
                    return (
                      <div
                        key={b.id}
                        className="rounded-xl border border-canvas/15 bg-canvas/5 p-3 text-xs space-y-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-semibold text-canvas">
                              {formatAlbanianDate(b.bookingDate)} ·{' '}
                              {b.bookingTime}
                            </p>
                            <p className="mt-0.5 text-canvas/75">
                              {b.serviceType} · {b.format} ·{' '}
                              {b.priceLek.toLocaleString('sq-AL')} Lekë
                            </p>
                          </div>
                          <span className="inline-flex items-center gap-1 font-medium text-canvas/90">
                            {meta.icon}
                            <span>{meta.label}</span>
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-3 pt-1">
                          {b.status !== 'cancelled' && (
                            <button
                              type="button"
                              onClick={() =>
                                downloadBookingIcs({
                                  id: b.id,
                                  serviceType: b.serviceType,
                                  format: b.format,
                                  priceLek: b.priceLek,
                                  dateIso: b.bookingDate,
                                  time: b.bookingTime,
                                  clientName: b.clientName,
                                })
                              }
                              className="inline-flex items-center gap-1.5 text-xs font-medium text-sage underline underline-offset-4 hover:text-canvas cursor-pointer"
                            >
                              <CalendarPlus
                                className="size-3.5"
                                aria-hidden="true"
                              />
                              <span>Shto në kalendar (.ics)</span>
                            </button>
                          )}
                          {user?.emailVerified && b.status === 'pending' && (
                            <button
                              type="button"
                              onClick={() => handleCancelBooking(b.id)}
                              className="text-xs text-canvas/70 underline underline-offset-4 hover:text-canvas cursor-pointer"
                            >
                              Anulo
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Interactive Calendar & Form */}
          <div className="lg:col-span-7">
            {submittedBooking ? (
              <div className="rounded-2xl border border-canvas/25 bg-canvas/10 p-6 sm:p-8 text-canvas">
                <div className="flex items-center gap-3">
                  <CheckCircle2
                    className="size-6 shrink-0 text-sage"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-xs font-medium text-sage">
                      {clinicEmailSent
                        ? 'Njoftimi u dërgua automatikisht'
                        : 'Hapi i fundit · Zgjidhni vetëm njërën mënyrë'}
                    </p>
                    <h3 className="font-display text-2xl font-medium">
                      {clinicEmailSent
                        ? 'Kërkesa u dërgua me sukses!'
                        : 'Rezervimi u regjistrua — Dërgoni njoftimin!'}
                    </h3>
                  </div>
                </div>
                {clinicEmailSent ? (
                  <p className="mt-3 text-sm leading-relaxed text-canvas/90">
                    Kërkesa juaj për{' '}
                    <strong>{submittedBooking.serviceType}</strong> (
                    {submittedBooking.format} ·{' '}
                    {submittedBooking.priceLek.toLocaleString('sq-AL')} Lekë) më{' '}
                    <strong>
                      {formatAlbanianDate(submittedBooking.bookingDate)}
                    </strong>{' '}
                    në orën <strong>{submittedBooking.bookingTime}</strong> u
                    dërgua te Dr. Ermira Hoxha (
                    <strong>{CLINIC_INFO.email}</strong>). Dr. Ermira do t’ju
                    dërgojë konfirmimin e orarit brenda 24 orëve në{' '}
                    <strong>{submittedBooking.contact}</strong>.
                  </p>
                ) : (
                  <p className="mt-3 text-sm leading-relaxed text-canvas/90">
                    Kërkesa juaj për{' '}
                    <strong>{submittedBooking.serviceType}</strong> (
                    {submittedBooking.format} ·{' '}
                    {submittedBooking.priceLek.toLocaleString('sq-AL')} Lekë) më{' '}
                    <strong>
                      {formatAlbanianDate(submittedBooking.bookingDate)}
                    </strong>{' '}
                    në orën <strong>{submittedBooking.bookingTime}</strong> është
                    gati.{' '}
                    <strong>
                      Mjafton të zgjidhni njërën nga dy mënyrat (ose WhatsApp,
                      ose Email)
                    </strong>{' '}
                    që njoftimi të shkojë te Dr. Ermira Hoxha:
                  </p>
                )}

                {clinicEmailSent ? (
                  <div className="mt-5">
                    <a
                      href={buildWhatsappConfirmHref(submittedBooking)}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setNotifiedVia('whatsapp')}
                      className="inline-flex min-h-[48px] w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-canvas/40 bg-canvas/15 px-5 py-3 text-sm font-semibold text-canvas hover:bg-canvas/25 transition-colors"
                    >
                      <MessageCircle
                        className="size-4 shrink-0"
                        aria-hidden="true"
                      />
                      <span>Dërgo edhe në WhatsApp (opsionale)</span>
                    </a>
                  </div>
                ) : (
                  <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <a
                      href={buildWhatsappConfirmHref(submittedBooking)}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setNotifiedVia('whatsapp')}
                      className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-canvas px-4 py-3 text-sm font-semibold text-sagedeep hover:bg-canvas/90 transition-colors"
                    >
                      <MessageCircle
                        className="size-4 shrink-0"
                        aria-hidden="true"
                      />
                      <span>Dërgo në WhatsApp</span>
                    </a>

                    <a
                      href={buildMailtoHref(submittedBooking)}
                      onClick={() => setNotifiedVia('email')}
                      className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-canvas bg-canvas/15 px-4 py-3 text-sm font-semibold text-canvas hover:bg-canvas/25 transition-colors"
                    >
                      <Mail className="size-4 shrink-0" aria-hidden="true" />
                      <span>Dërgo me Email</span>
                    </a>
                  </div>
                )}

                {notifiedVia && (
                  <p className="mt-3 rounded-xl border border-sage/40 bg-canvas/10 px-3.5 py-2.5 text-xs font-medium text-canvas">
                    {notifiedVia === 'whatsapp'
                      ? 'Dritarja e WhatsApp u hap me të dhënat e gatshme — shtypni "Send / Dërgo" aty nëse dëshironi ta dërgoni edhe në WhatsApp.'
                      : `Aplikacioni i Email-it u hap drejt ${CLINIC_INFO.email} — shtypni "Send / Dërgo" aty që njoftimi të mbërrijë te Dr. Ermira.`}
                  </p>
                )}

                <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-canvas/15 pt-4">
                  <button
                    type="button"
                    onClick={() =>
                      downloadBookingIcs({
                        id: submittedBooking.id,
                        serviceType: submittedBooking.serviceType,
                        format: submittedBooking.format,
                        priceLek: submittedBooking.priceLek,
                        dateIso: submittedBooking.bookingDate,
                        time: submittedBooking.bookingTime,
                        clientName: submittedBooking.clientName,
                      })
                    }
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-canvas/30 px-4 py-2 text-xs font-medium text-canvas hover:bg-canvas/10 transition-colors cursor-pointer"
                  >
                    <CalendarPlus className="size-4" aria-hidden="true" />
                    <span>Shto në kalendar (.ics)</span>
                  </button>

                  <button
                    type="button"
                    onClick={resetForm}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-canvas/20 px-4 py-2 text-xs font-medium text-canvas/85 hover:bg-canvas/10 transition-colors cursor-pointer"
                  >
                    Rezervim i ri
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleConfirm} className="space-y-5">
                {/* Service Purpose */}
                <div>
                  <label className="text-xs font-medium text-canvas/75">
                    Lloji i takimit
                  </label>
                  <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {SERVICE_TYPES.map((st) => {
                      const active = serviceType === st;
                      return (
                        <button
                          key={st}
                          type="button"
                          onClick={() => {
                            setServiceType(st);
                            if (
                              st === 'Vlerësim psikologjik' &&
                              (format === 'Me chat' ||
                                format === 'Chat i shkurtër (30 min)')
                            ) {
                              setFormat('Online');
                            }
                          }}
                          className={`min-h-[44px] rounded-xl px-4 py-2 text-left text-sm font-semibold transition-colors cursor-pointer ${
                            active
                              ? 'bg-canvas text-sagedeep'
                              : 'border border-canvas/30 bg-canvas/10 text-canvas hover:bg-canvas/20'
                          }`}
                        >
                          {st}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Format + Pricing */}
                <div>
                  <label className="text-xs font-medium text-canvas/75">
                    Formati dhe tarifa e seancës
                  </label>
                  <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {BOOKING_FORMATS.map((item) => {
                      const fee = FORMAT_PRICES[item];
                      const active = format === item;
                      return (
                        <button
                          key={item}
                          type="button"
                          onClick={() => {
                            setFormat(item);
                            setWantsBankDetails(item !== 'Në zyrë');
                          }}
                          className={`min-h-[48px] rounded-xl px-4 py-2.5 text-left transition-colors cursor-pointer flex items-center justify-between ${
                            active
                              ? 'bg-canvas text-sagedeep'
                              : 'border border-canvas/30 bg-canvas/10 text-canvas hover:bg-canvas/20'
                          }`}
                        >
                          <span className="text-sm font-semibold">{item}</span>
                          <span
                            className={`text-xs font-medium tabular-nums ${
                              active ? 'text-sagedeep/85' : 'text-canvas/80'
                            }`}
                          >
                            {fee.toLocaleString('sq-AL')} Lekë
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Date Picker */}
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-xs font-medium text-canvas/75 flex items-center gap-1.5">
                      <Calendar className="size-3.5" aria-hidden="true" />
                      <span>Data</span>
                    </label>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setMonthOffset((m) => Math.max(0, m - 1))
                        }
                        disabled={monthOffset === 0}
                        aria-label="Muaji i mëparshëm"
                        className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border border-canvas/30 text-canvas hover:bg-canvas/10 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                      >
                        <ArrowLeft className="size-4" />
                      </button>
                      <span className="min-w-[110px] text-center text-xs font-semibold text-canvas">
                        {monthGrid.label}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setMonthOffset((m) => Math.min(2, m + 1))
                        }
                        disabled={monthOffset === 2}
                        aria-label="Muaji tjetër"
                        className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border border-canvas/30 text-canvas hover:bg-canvas/10 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                      >
                        <ArrowRight className="size-4" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-2 rounded-2xl border border-canvas/20 bg-canvas/5 p-3">
                    <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-medium text-canvas/65">
                      {WEEKDAYS_SQ.map((wd) => (
                        <span key={wd} className="py-1">
                          {wd}
                        </span>
                      ))}
                    </div>
                    <div className="mt-1 grid grid-cols-7 gap-1">
                      {monthGrid.cells.map((cell, idx) =>
                        cell === null ? (
                          <span key={`empty-${idx}`} />
                        ) : (
                          <button
                            key={cell.iso}
                            type="button"
                            disabled={cell.disabled}
                            onClick={() => setSelectedDate(cell.iso)}
                            className={`min-h-[40px] rounded-lg text-sm font-medium tabular-nums transition-colors ${
                              selectedDate === cell.iso
                                ? 'bg-canvas text-sagedeep font-semibold'
                                : cell.disabled
                                  ? 'text-canvas/25 cursor-not-allowed'
                                  : 'text-canvas hover:bg-canvas/15 cursor-pointer'
                            }`}
                          >
                            {cell.day}
                          </button>
                        ),
                      )}
                    </div>
                  </div>
                  <p className="mt-1.5 text-xs text-canvas/70">
                    {selectedDate
                      ? `Data e zgjedhur: ${formatAlbanianDate(selectedDate)}`
                      : 'Të dielën nuk ka takime. Zgjidhni një datë.'}
                  </p>
                </div>

                {/* Open Client-Chosen Time */}
                <div>
                  <label
                    htmlFor="booking-time-text"
                    className="text-xs font-medium text-canvas/75 flex items-center gap-1.5"
                  >
                    <Clock className="size-3.5" aria-hidden="true" />
                    <span>Ora e preferuar (e lirë — e konfirmojmë në WhatsApp)</span>
                  </label>
                  <div className="mt-2 grid grid-cols-1 sm:grid-cols-12 gap-2">
                    <input
                      id="booking-time-text"
                      type="text"
                      value={selectedTime}
                      onChange={(e) => setSelectedTime(e.target.value)}
                      placeholder="Shkruani orën (p.sh. 15:30 ose pas 18:00)"
                      maxLength={60}
                      className="sm:col-span-8 min-h-[44px] rounded-xl border border-canvas/30 bg-canvas/10 px-3.5 py-2.5 text-sm text-canvas placeholder:text-canvas/55 focus:border-canvas focus:outline-none"
                    />
                    <input
                      id="booking-time-picker"
                      type="time"
                      aria-label="Zgjidh orën e saktë"
                      value={/^\d{2}:\d{2}$/.test(selectedTime) ? selectedTime : ''}
                      onChange={(e) => setSelectedTime(e.target.value)}
                      style={{colorScheme: 'dark'}}
                      className="sm:col-span-4 min-h-[44px] rounded-xl border border-canvas/30 bg-canvas/10 px-3 py-2 text-sm font-medium tabular-nums text-canvas focus:border-canvas focus:outline-none cursor-pointer"
                    />
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {TIME_SUGGESTIONS.map((suggestion) => {
                      const active = selectedTime === suggestion;
                      return (
                        <button
                          key={suggestion}
                          type="button"
                          onClick={() => setSelectedTime(suggestion)}
                          className={`min-h-[36px] rounded-xl px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                            active
                              ? 'bg-canvas text-sagedeep font-semibold'
                              : 'border border-canvas/25 bg-canvas/10 text-canvas/85 hover:bg-canvas/20'
                          }`}
                        >
                          {suggestion}
                        </button>
                      );
                    })}
                  </div>
                  <p className="mt-1.5 text-xs text-canvas/70">
                    Zgjidhni çfarëdo ore nga orari ose një fashë — orarin përfundimtar e rregullojmë në WhatsApp.
                  </p>
                </div>

                {/* Client Details */}
                <div className="space-y-3">
                  <div>
                    <label
                      htmlFor="booking-name"
                      className="text-xs font-medium text-canvas/75"
                    >
                      Emri dhe mbiemri
                    </label>
                    <input
                      id="booking-name"
                      type="text"
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      placeholder="Emri dhe mbiemri"
                      maxLength={120}
                      className="mt-1.5 w-full min-h-[44px] rounded-xl border border-canvas/30 bg-canvas/10 px-3.5 py-2.5 text-sm text-canvas placeholder:text-canvas/55 focus:border-canvas focus:outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="booking-phone"
                        className="text-xs font-medium text-canvas/75"
                      >
                        Telefoni / WhatsApp
                      </label>
                      <input
                        id="booking-phone"
                        type="tel"
                        value={clientPhone}
                        onChange={(e) => setClientPhone(e.target.value)}
                        placeholder="P.sh. 069 12 34 567"
                        maxLength={40}
                        className="mt-1.5 w-full min-h-[44px] rounded-xl border border-canvas/30 bg-canvas/10 px-3.5 py-2.5 text-sm text-canvas placeholder:text-canvas/55 focus:border-canvas focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="booking-email"
                        className="text-xs font-medium text-canvas/75"
                      >
                        Email-i (për konfirmimin e orarit)
                      </label>
                      <input
                        id="booking-email"
                        type="email"
                        value={clientEmail}
                        onChange={(e) => setClientEmail(e.target.value)}
                        placeholder="emri@gmail.com"
                        maxLength={110}
                        className="mt-1.5 w-full min-h-[44px] rounded-xl border border-canvas/30 bg-canvas/10 px-3.5 py-2.5 text-sm text-canvas placeholder:text-canvas/55 focus:border-canvas focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label htmlFor="booking-note" className="sr-only">
                    Shënim opsional
                  </label>
                  <textarea
                    id="booking-note"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Shënim i shkurtër (opsional)"
                    rows={2}
                    maxLength={1000}
                    className="w-full rounded-xl border border-canvas/30 bg-canvas/10 px-3.5 py-2.5 text-sm text-canvas placeholder:text-canvas/55 focus:border-canvas focus:outline-none"
                  />
                </div>

                <label className="flex items-start gap-2.5 rounded-xl border border-canvas/20 bg-canvas/5 px-3.5 py-2.5 text-xs text-canvas/90 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={wantsBankDetails}
                    onChange={(e) => setWantsBankDetails(e.target.checked)}
                    className="mt-0.5 size-4 shrink-0 accent-canvas cursor-pointer"
                  />
                  <span>
                    Dëshiroj të më dërgoni numrin e llogarisë bankare (IBAN) për
                    kryerjen e pagesës
                  </span>
                </label>

                {errorMsg && (
                  <p className="text-xs font-medium text-blush" role="alert">
                    {errorMsg}
                  </p>
                )}

                <div className="space-y-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex w-full min-h-[48px] items-center justify-center rounded-2xl bg-canvas px-5 py-3 text-sm font-semibold text-sagedeep transition-colors hover:bg-canvas/90 disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer"
                  >
                    {submitting
                      ? 'Duke dërguar kërkesën...'
                      : 'Dërgo kërkesën për takim'}
                  </button>
                  <p className="text-center text-xs text-canvas/70">
                    {serviceType} · {format} (
                    {priceLek.toLocaleString('sq-AL')} Lekë) · Pagesa bëhet pas
                    konfirmimit të takimit.
                  </p>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Booking Confirmation Modal */}
      {showSuccessModal && submittedBooking && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="booking-success-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setShowSuccessModal(false);
            }
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/55 p-4 backdrop-blur-xs"
        >
          <div className="relative w-full max-w-lg rounded-3xl border border-ink/12 bg-canvas p-6 sm:p-8 text-ink shadow-2xl">
            <button
              type="button"
              onClick={() => setShowSuccessModal(false)}
              aria-label="Mbyll dritaren e konfirmimit"
              className="absolute right-4 top-4 inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-inksoft hover:bg-ink/5 hover:text-ink transition-colors cursor-pointer"
            >
              <X className="size-5" aria-hidden="true" />
            </button>

            <div className="flex items-start gap-3.5 pr-10">
              <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-2xl bg-sagedeep/12 text-sagedeep">
                <CheckCircle2 className="size-6" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs font-medium text-sagedeep">
                  {clinicEmailSent
                    ? 'Konfirmim automatik'
                    : 'Hapi i fundit · Mjafton një klikim'}
                </p>
                <h3
                  id="booking-success-modal-title"
                  className="mt-0.5 font-display text-2xl font-medium tracking-tight text-ink text-balance"
                >
                  {clinicEmailSent
                    ? 'Kërkesa u dërgua me sukses!'
                    : 'Rezervimi u regjistrua — Dërgoni njoftimin!'}
                </h3>
              </div>
            </div>

            {clinicEmailSent ? (
              <p className="mt-4 text-sm leading-relaxed text-inksoft">
                Kërkesa juaj me të gjitha të dhënat e takimit u dërgua te
                Dr. Ermira Hoxha (
                <strong className="font-semibold text-ink">
                  {CLINIC_INFO.email}
                </strong>
                ). Dr. Ermira do t’ju dërgojë konfirmimin përfundimtar brenda
                24 orëve në{' '}
                <strong className="font-semibold text-ink">
                  {submittedBooking.contact}
                </strong>
                .
              </p>
            ) : (
              <p className="mt-4 text-sm leading-relaxed text-inksoft">
                Të dhënat e takimit u ruajtën.{' '}
                <strong className="font-semibold text-ink">
                  Mjafton të zgjidhni vetëm njërën mënyrë (ose WhatsApp, ose
                  Email)
                </strong>{' '}
                që njoftimi të shkojë te Dr. Ermira Hoxha dhe t’ju kthehet
                përgjigje brenda 24 orëve në{' '}
                <strong className="font-semibold text-ink">
                  {submittedBooking.contact}
                </strong>
                .
              </p>
            )}

            {submittedBooking.note.includes('IBAN') && (
              <p className="mt-2.5 text-xs leading-relaxed text-sagedeep font-medium">
                Kërkesa për numrin e llogarisë bankare (IBAN) u përfshi në
                mesazh — do ta merrni në përgjigjen e konfirmimit.
              </p>
            )}

            <div className="mt-4 divide-y divide-ink/10 rounded-2xl border border-ink/10 bg-white/75 px-4 py-1.5 text-xs">
              <div className="flex items-center justify-between gap-3 py-2.5">
                <span className="text-inksoft">Shërbimi</span>
                <span className="font-semibold text-ink text-right">
                  {submittedBooking.serviceType} · {submittedBooking.format}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3 py-2.5">
                <span className="text-inksoft">Data dhe orari i preferuar</span>
                <span className="font-semibold text-ink tabular-nums text-right">
                  {formatAlbanianDate(submittedBooking.bookingDate)} ·{' '}
                  {submittedBooking.bookingTime}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3 py-2.5">
                <span className="text-inksoft">Tarifa e seancës</span>
                <span className="font-semibold text-sagedeep tabular-nums">
                  {submittedBooking.priceLek.toLocaleString('sq-AL')} Lekë
                </span>
              </div>
            </div>

            {clinicEmailSent ? (
              <div className="mt-5 space-y-2.5">
                <button
                  type="button"
                  onClick={() => setShowSuccessModal(false)}
                  className="inline-flex min-h-[48px] w-full items-center justify-center rounded-xl bg-sagedeep px-4 py-2.5 text-sm font-semibold text-canvas hover:opacity-95 transition-opacity cursor-pointer"
                >
                  E kuptova, mbyll
                </button>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <a
                    href={buildWhatsappConfirmHref(submittedBooking)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setNotifiedVia('whatsapp')}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-ink/15 bg-white/80 px-3.5 py-2 text-xs font-medium text-ink hover:bg-white transition-colors"
                  >
                    <MessageCircle
                      className="size-4 text-sagedeep shrink-0"
                      aria-hidden="true"
                    />
                    <span>Dërgo edhe në WhatsApp (opsionale)</span>
                  </a>

                  <button
                    type="button"
                    onClick={() =>
                      downloadBookingIcs({
                        id: submittedBooking.id,
                        serviceType: submittedBooking.serviceType,
                        format: submittedBooking.format,
                        priceLek: submittedBooking.priceLek,
                        dateIso: submittedBooking.bookingDate,
                        time: submittedBooking.bookingTime,
                        clientName: submittedBooking.clientName,
                      })
                    }
                    aria-label="Shto në kalendar (.ics)"
                    className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-ink/15 bg-white/80 px-3.5 py-2 text-xs font-medium text-ink hover:bg-white transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <CalendarPlus
                      className="size-4 text-sagedeep"
                      aria-hidden="true"
                    />
                    <span>Shto në kalendar (.ics)</span>
                  </button>
                </div>

                {notifiedVia === 'whatsapp' && (
                  <p className="rounded-xl border border-sagedeep/30 bg-white/90 px-3.5 py-2.5 text-xs font-medium text-sagedeep">
                    WhatsApp u hap me mesazhin e gatshëm — shtypni "Send / Dërgo"
                    aty nëse dëshironi ta dërgoni edhe në WhatsApp.
                  </p>
                )}
              </div>
            ) : (
              <>
                {/* Fallback Notification Choice: WhatsApp or Email */}
                <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <a
                    href={buildWhatsappConfirmHref(submittedBooking)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setNotifiedVia('whatsapp')}
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-sagedeep px-4 py-2.5 text-sm font-semibold text-canvas hover:opacity-95 transition-opacity"
                  >
                    <MessageCircle
                      className="size-4 shrink-0"
                      aria-hidden="true"
                    />
                    <span>Dërgo në WhatsApp</span>
                  </a>

                  <a
                    href={buildMailtoHref(submittedBooking)}
                    onClick={() => setNotifiedVia('email')}
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border-2 border-sagedeep bg-white px-4 py-2.5 text-sm font-semibold text-sagedeep hover:bg-sagedeep/5 transition-colors"
                  >
                    <Mail className="size-4 shrink-0" aria-hidden="true" />
                    <span>Dërgo me Email</span>
                  </a>
                </div>

                {notifiedVia && (
                  <p className="mt-3 rounded-xl border border-sagedeep/30 bg-white/90 px-3.5 py-2.5 text-xs font-medium text-sagedeep">
                    {notifiedVia === 'whatsapp'
                      ? 'WhatsApp u hap me mesazhin e gatshëm — shtypni "Send / Dërgo" aty për ta finalizuar.'
                      : `Email-i u hap drejt ${CLINIC_INFO.email} — shtypni "Send / Dërgo" aty për ta finalizuar.`}
                  </p>
                )}

                <div className="mt-4 flex items-center justify-between gap-3 border-t border-ink/10 pt-4">
                  <button
                    type="button"
                    onClick={() =>
                      downloadBookingIcs({
                        id: submittedBooking.id,
                        serviceType: submittedBooking.serviceType,
                        format: submittedBooking.format,
                        priceLek: submittedBooking.priceLek,
                        dateIso: submittedBooking.bookingDate,
                        time: submittedBooking.bookingTime,
                        clientName: submittedBooking.clientName,
                      })
                    }
                    aria-label="Shto në kalendar (.ics)"
                    className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-ink/15 bg-white/80 px-3.5 py-2 text-xs font-medium text-ink hover:bg-white transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <CalendarPlus
                      className="size-4 text-sagedeep"
                      aria-hidden="true"
                    />
                    <span>Shto në kalendar (.ics)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowSuccessModal(false)}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-xl px-4 py-2 text-xs font-semibold text-inksoft hover:bg-ink/5 hover:text-ink transition-colors cursor-pointer"
                  >
                    Mbyll dritaren
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
