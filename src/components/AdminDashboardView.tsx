import React, {useEffect, useState} from 'react';
import {
  addDoc,
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';
import {
  ArrowLeft,
  Calendar,
  Check,
  Copy,
  Mail,
  MessageCircle,
  MessageSquare,
  Send,
  X,
} from 'lucide-react';
import {useAuth} from '../context/AuthContext';
import {
  BookingFormat,
  formatAlbanianDate,
  ServiceType,
} from '../data/content';
import {db, handleFirestoreError, OperationType} from '../lib/firebase';
import {
  buildClientConfirmationGmailHref,
  buildClientConfirmationMailtoHref,
  buildClientConfirmationMessageParts,
  buildClientConfirmationWhatsappHref,
  buildClientReplyGmailHref,
  buildClientReplyMailtoHref,
  hasClientAutoEmailConfigured,
  parseContactInfo,
  sendClientBookingStatusEmail,
  sendClientChatReplyEmail,
} from '../lib/notifications';

interface AdminBooking {
  id: string;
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

interface AdminConversation {
  id: string;
  clientName: string;
  clientEmail: string;
  lastMessagePreview: string;
  unreadForAdmin: boolean;
}

interface AdminChatMessage {
  id: string;
  fromAdmin: boolean;
  body: string;
  createdAtLabel: string;
}

interface AdminDashboardViewProps {
  onBackHome: () => void;
}

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({
  onBackHome,
}) => {
  const {user, authReady, isAdmin} = useAuth();
  const [tab, setTab] = useState<'bookings' | 'messages'>('bookings');
  const [statusFilter, setStatusFilter] = useState<
    'all' | 'pending' | 'confirmed' | 'cancelled'
  >('all');
  const [bookings, setBookings] = useState<AdminBooking[]>([]);
  const [conversations, setConversations] = useState<AdminConversation[]>([]);
  const [selectedConvId, setSelectedConvId] = useState<string | null>(null);
  const [threadMessages, setThreadMessages] = useState<AdminChatMessage[]>([]);
  const [replyText, setReplyText] = useState('');
  const [sendingReply, setSendingReply] = useState(false);
  const [bookingFeedback, setBookingFeedback] = useState<Record<string, string>>(
    {},
  );
  const [copiedBookingId, setCopiedBookingId] = useState<string | null>(null);
  const [replyFeedback, setReplyFeedback] = useState<string | null>(null);
  const clientAutoEmailEnabled = hasClientAutoEmailConfigured();

  // Load all bookings for Dr. Ermira
  useEffect(() => {
    if (!authReady || !user || !isAdmin) return;
    const q = query(
      collection(db, 'bookings'),
      orderBy('createdAt', 'desc'),
      limit(50),
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        setBookings(
          snap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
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
                (data.status as AdminBooking['status']) ?? 'pending',
            };
          }),
        );
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'bookings');
      },
    );
    return unsub;
  }, [authReady, user, isAdmin]);

  // Load all client conversations
  useEffect(() => {
    if (!authReady || !user || !isAdmin) return;
    const q = query(
      collection(db, 'conversations'),
      orderBy('updatedAt', 'desc'),
      limit(40),
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            clientName: String(data.clientName ?? 'Klient'),
            clientEmail: String(data.clientEmail ?? ''),
            lastMessagePreview: String(data.lastMessagePreview ?? ''),
            unreadForAdmin: Boolean(data.unreadForAdmin),
          };
        });
        setConversations(list);
        if (!selectedConvId && list.length > 0) {
          setSelectedConvId(list[0].id);
        }
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'conversations');
      },
    );
    return unsub;
  }, [authReady, user, isAdmin, selectedConvId]);

  // Load selected conversation messages
  useEffect(() => {
    if (!authReady || !user || !isAdmin || !selectedConvId) {
      setThreadMessages([]);
      return;
    }

    const q = query(
      collection(db, 'conversations', selectedConvId, 'messages'),
      orderBy('createdAt', 'asc'),
      limit(100),
    );

    const unsub = onSnapshot(
      q,
      (snap) => {
        setThreadMessages(
          snap.docs.map((d) => {
            const data = d.data();
            const ts = data.createdAt as Timestamp | undefined;
            const dt = ts ? ts.toDate() : new Date();
            return {
              id: d.id,
              fromAdmin: Boolean(data.fromAdmin),
              body: String(data.body ?? ''),
              createdAtLabel: dt.toLocaleString('sq-AL', {
                day: 'numeric',
                month: 'short',
                hour: '2-digit',
                minute: '2-digit',
              }),
            };
          }),
        );
      },
      (err) => {
        handleFirestoreError(
          err,
          OperationType.LIST,
          `conversations/${selectedConvId}/messages`,
        );
      },
    );

    return unsub;
  }, [authReady, user, isAdmin, selectedConvId]);

  const selectedConv =
    conversations.find((c) => c.id === selectedConvId) ?? null;

  // Clear unreadForAdmin when opening a conversation thread
  useEffect(() => {
    if (
      tab !== 'messages' ||
      !selectedConvId ||
      !selectedConv?.unreadForAdmin ||
      !isAdmin
    ) {
      return;
    }
    void updateDoc(doc(db, 'conversations', selectedConvId), {
      unreadForAdmin: false,
      updatedAt: serverTimestamp(),
    }).catch(() => {
      // Ignore non-critical read marker failure
    });
  }, [tab, selectedConvId, selectedConv?.unreadForAdmin, isAdmin]);

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <p className="text-sm text-inksoft">
          Ky panel është i aksesueshëm vetëm për llogarinë e administratores.
        </p>
        <button
          type="button"
          onClick={onBackHome}
          className="mt-4 min-h-[44px] rounded-xl bg-sagedeep px-5 py-2.5 text-sm font-semibold text-canvas cursor-pointer"
        >
          Kthehu në faqen kryesore
        </button>
      </div>
    );
  }

  const updateBookingStatus = async (
    booking: AdminBooking,
    status: 'confirmed' | 'cancelled',
  ) => {
    try {
      await updateDoc(doc(db, 'bookings', booking.id), {
        status,
        updatedAt: serverTimestamp(),
      });

      const autoResult = await sendClientBookingStatusEmail({
        ...booking,
        status,
      });
      const {email} = parseContactInfo(booking.contact);
      const targetEmail = autoResult.email ?? email;

      setBookingFeedback((prev) => ({
        ...prev,
        [booking.id]:
          status === 'confirmed'
            ? autoResult.sent && targetEmail
              ? `U konfirmua! Email-i i konfirmimit u dërgua automatikisht te klienti (${targetEmail}).`
              : targetEmail
                ? `Takimi u konfirmua në sistem! Për t’i dërguar klientit (${targetEmail}) konfirmimin në inbox, klikoni «Dërgo me Gmail» ose «WhatsApp» më poshtë.`
                : 'Takimi u konfirmua në sistem! Klikoni «Dërgo konfirmimin në WhatsApp» më poshtë që klienti të marrë përgjigjen.'
            : autoResult.sent && targetEmail
              ? `U anulua! Njoftimi u dërgua automatikisht te klienti (${targetEmail}).`
              : 'U anulua në sistem! Njoftoni klientin me butonat «Dërgo me Gmail» ose «WhatsApp» më poshtë.',
      }));
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `bookings/${booking.id}`);
    }
  };

  const handleCopyConfirmation = async (booking: AdminBooking) => {
    const {subject, body} = buildClientConfirmationMessageParts(booking);
    const fullText = `${subject}\n\n${body}`;
    try {
      await navigator.clipboard.writeText(fullText);
      setCopiedBookingId(booking.id);
      window.setTimeout(() => {
        setCopiedBookingId((prev) => (prev === booking.id ? null : prev));
      }, 2500);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = replyText.trim().slice(0, 2000);
    if (!clean || !selectedConvId || !user) return;
    setSendingReply(true);
    setReplyFeedback(null);
    try {
      await addDoc(collection(db, 'conversations', selectedConvId, 'messages'), {
        senderUid: user.uid,
        fromAdmin: true,
        body: clean,
        createdAt: serverTimestamp(),
      });
      await updateDoc(doc(db, 'conversations', selectedConvId), {
        lastMessagePreview: clean.slice(0, 240),
        unreadForAdmin: false,
        unreadForClient: true,
        updatedAt: serverTimestamp(),
      });
      setReplyText('');

      if (selectedConv) {
        const autoSent = await sendClientChatReplyEmail({
          clientName: selectedConv.clientName,
          clientEmail: selectedConv.clientEmail,
          replyPreview: clean,
        });
        setReplyFeedback(
          autoSent
            ? `Përgjigjja u ruajt dhe njoftimi me email u dërgua automatikisht te ${selectedConv.clientEmail}.`
            : 'Përgjigjja u ruajt në bisedë. Për ta lajmëruar direkt në inbox, përdorni «Njofto me Gmail» më poshtë.',
        );
      }
    } catch (err) {
      handleFirestoreError(
        err,
        OperationType.WRITE,
        `conversations/${selectedConvId}/messages`,
      );
    } finally {
      setSendingReply(false);
    }
  };

  const filteredBookings =
    statusFilter === 'all'
      ? bookings
      : bookings.filter((b) => b.status === statusFilter);

  const pendingCount = bookings.filter((b) => b.status === 'pending').length;
  const unreadThreads = conversations.filter((c) => c.unreadForAdmin).length;

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 sm:py-12">
      <button
        type="button"
        onClick={onBackHome}
        className="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-inksoft hover:text-ink cursor-pointer"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        <span>Kthehu te faqja kryesore</span>
      </button>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-sagedeep">
            Paneli klinik · {user?.email}
          </p>
          <h1 className="mt-1 font-display text-3xl font-medium tracking-tight text-ink">
            Menaxhimi i takimeve &amp; mesazheve
          </h1>
          <p className="mt-1 text-xs text-inksoft">
            Kërkesat e reja vijnë automatikisht këtu dhe te {user?.email}.{' '}
            {clientAutoEmailEnabled
              ? 'Kur konfirmoni një takim, klienti njoftohet automatikisht me email (plus butonat e shpejtë WhatsApp/Gmail).'
              : 'Pasi konfirmoni një takim, përdorni butonin «Dërgo me Gmail» ose «WhatsApp» në kartelë që klienti të marrë konfirmimin në adresën e tij.'}
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-xl bg-ink/5 p-1">
          <button
            type="button"
            onClick={() => setTab('bookings')}
            className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold cursor-pointer ${
              tab === 'bookings'
                ? 'bg-white text-ink shadow-sm'
                : 'text-inksoft hover:text-ink'
            }`}
          >
            <Calendar className="size-3.5" aria-hidden="true" />
            <span>Rezervimet ({pendingCount} në pritje)</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('messages')}
            className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold cursor-pointer ${
              tab === 'messages'
                ? 'bg-white text-ink shadow-sm'
                : 'text-inksoft hover:text-ink'
            }`}
          >
            <MessageSquare className="size-3.5" aria-hidden="true" />
            <span>Mesazhet ({unreadThreads} të reja)</span>
          </button>
        </div>
      </div>

      {tab === 'bookings' ? (
        <div className="mt-8 space-y-5">
          <div className="flex flex-wrap gap-2">
            {(
              [
                ['all', 'Të gjitha'],
                ['pending', 'Në pritje'],
                ['confirmed', 'Të konfirmuara'],
                ['cancelled', 'Të anuluara'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setStatusFilter(key)}
                className={`min-h-[40px] rounded-xl px-3.5 py-2 text-xs font-medium cursor-pointer ${
                  statusFilter === key
                    ? 'bg-sagedeep text-canvas'
                    : 'border border-ink/10 bg-white/75 text-inksoft hover:text-ink'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {filteredBookings.length === 0 ? (
            <div className="rounded-3xl border border-ink/10 bg-white/75 p-10 text-center text-sm text-inksoft">
              Nuk ka rezervime në këtë kategori.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredBookings.map((b) => {
                const waClientHref = buildClientConfirmationWhatsappHref(b);
                const gmailClientHref = buildClientConfirmationGmailHref(b);
                const mailClientHref = buildClientConfirmationMailtoHref(b);
                const feedback = bookingFeedback[b.id];
                const isCopied = copiedBookingId === b.id;
                return (
                  <div
                    key={b.id}
                    className="rounded-2xl border border-ink/10 bg-white/85 p-5 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold text-base text-ink">
                          {b.clientName}
                        </p>
                        <p className="text-xs text-inksoft">{b.contact}</p>
                      </div>
                      <span className="text-xs font-semibold text-sagedeep">
                        {b.status === 'pending'
                          ? 'Në pritje'
                          : b.status === 'confirmed'
                            ? 'Konfirmuar'
                            : 'Anuluar'}
                      </span>
                    </div>

                    <p className="text-xs font-medium text-sagedeep">
                      {b.serviceType}
                    </p>

                    <div className="flex flex-wrap gap-2 text-xs text-inksoft tabular-nums">
                      <span>{formatAlbanianDate(b.bookingDate)}</span>
                      <span aria-hidden="true">·</span>
                      <span>{b.bookingTime}</span>
                      <span aria-hidden="true">·</span>
                      <span>{b.format}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-ink">
                        {b.priceLek.toLocaleString('sq-AL')} Lekë
                      </span>
                    </div>

                    {b.note && (
                      <p className="rounded-xl bg-canvas/70 p-3 text-xs leading-relaxed text-inksoft">
                        {b.note}
                      </p>
                    )}

                    {feedback && (
                      <p className="rounded-xl bg-sage/20 px-3 py-2 text-xs font-medium text-sagedeep">
                        {feedback}
                      </p>
                    )}

                    {b.status === 'pending' && (
                      <div className="flex gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => updateBookingStatus(b, 'confirmed')}
                          className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-sagedeep px-3 py-2 text-xs font-semibold text-canvas hover:bg-sagedeep/90 cursor-pointer"
                        >
                          <Check className="size-3.5" aria-hidden="true" />
                          <span>Konfirmo</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => updateBookingStatus(b, 'cancelled')}
                          className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-ink/15 bg-canvas px-3 py-2 text-xs font-medium text-inksoft hover:text-ink cursor-pointer"
                        >
                          <X className="size-3.5" aria-hidden="true" />
                          <span>Anulo</span>
                        </button>
                      </div>
                    )}

                    {(waClientHref || gmailClientHref || mailClientHref) && (
                      <div className="flex flex-wrap gap-2 border-t border-ink/10 pt-3">
                        {waClientHref && (
                          <a
                            href={waClientHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-sagedeep/25 bg-canvas px-3 py-1.5 text-xs font-semibold text-sagedeep hover:bg-white transition-colors"
                          >
                            <MessageCircle
                              className="size-3.5"
                              aria-hidden="true"
                            />
                            <span>
                              {b.status === 'confirmed'
                                ? 'Dërgo konfirmimin në WhatsApp'
                                : 'Shkruaj në WhatsApp'}
                            </span>
                          </a>
                        )}
                        {gmailClientHref && (
                          <a
                            href={gmailClientHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-sagedeep/25 bg-white px-3 py-1.5 text-xs font-semibold text-sagedeep hover:bg-canvas transition-colors"
                          >
                            <Mail className="size-3.5" aria-hidden="true" />
                            <span>
                              {b.status === 'confirmed'
                                ? 'Dërgo konfirmimin me Gmail'
                                : 'Shkruaj me Gmail'}
                            </span>
                          </a>
                        )}
                        {mailClientHref && (
                          <a
                            href={mailClientHref}
                            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-ink/15 bg-white px-3 py-1.5 text-xs font-medium text-inksoft hover:text-ink transition-colors"
                          >
                            <Mail className="size-3.5" aria-hidden="true" />
                            <span>Aplikacioni Email</span>
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => handleCopyConfirmation(b)}
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-ink/12 bg-white px-3 py-1.5 text-xs font-medium text-inksoft hover:text-ink transition-colors cursor-pointer"
                        >
                          <Copy className="size-3.5" aria-hidden="true" />
                          <span>{isCopied ? 'U kopjua!' : 'Kopjo tekstin'}</span>
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 space-y-2">
            {conversations.length === 0 ? (
              <div className="rounded-2xl border border-ink/10 bg-white/75 p-6 text-center text-sm text-inksoft">
                Ende nuk ka biseda me klientë.
              </div>
            ) : (
              conversations.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedConvId(c.id)}
                  className={`w-full rounded-2xl border p-4 text-left transition-colors cursor-pointer ${
                    selectedConvId === c.id
                      ? 'border-sagedeep bg-white'
                      : 'border-ink/10 bg-white/70 hover:bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-ink">
                      {c.clientName}
                    </span>
                    {c.unreadForAdmin && (
                      <span className="text-[11px] font-semibold text-sagedeep">
                        E re
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-inksoft truncate">
                    {c.clientEmail}
                  </p>
                  <p className="mt-2 text-xs text-inksoft line-clamp-2">
                    {c.lastMessagePreview}
                  </p>
                </button>
              ))
            )}
          </div>

          <div className="lg:col-span-8 rounded-3xl border border-ink/10 bg-white/85 p-5 sm:p-6 space-y-4">
            {!selectedConvId ? (
              <p className="py-12 text-center text-sm text-inksoft">
                Zgjidhni një bisedë në të majtë për ta lexuar dhe kthyer
                përgjigje.
              </p>
            ) : (
              <>
                <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1">
                  {threadMessages.map((m) => (
                    <div
                      key={m.id}
                      className={`flex flex-col ${
                        m.fromAdmin ? 'items-end' : 'items-start'
                      }`}
                    >
                      <div
                        className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                          m.fromAdmin
                            ? 'bg-sagedeep text-canvas'
                            : 'bg-canvas text-ink border border-ink/10'
                        }`}
                      >
                        <p className="whitespace-pre-wrap">{m.body}</p>
                      </div>
                      <span className="mt-1 text-[11px] text-inksoft">
                        {m.fromAdmin ? 'Ju (Dr. Ermira)' : 'Klienti'} ·{' '}
                        {m.createdAtLabel}
                      </span>
                    </div>
                  ))}
                </div>

                <form
                  onSubmit={handleSendReply}
                  className="space-y-3 border-t border-ink/10 pt-4"
                >
                  <div className="flex flex-col sm:flex-row gap-3">
                    <textarea
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      rows={2}
                      maxLength={2000}
                      placeholder="Shkruani përgjigjen tuaj për klientin..."
                      className="flex-1 rounded-2xl border border-ink/15 bg-canvas/50 p-3 text-sm text-ink focus:border-sagedeep focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={!replyText.trim() || sendingReply}
                      className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-sagedeep px-5 py-3 text-sm font-semibold text-canvas hover:bg-sagedeep/90 disabled:opacity-45 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Send className="size-4" aria-hidden="true" />
                      <span>{sendingReply ? 'Duke dërguar...' : 'Përgjigju'}</span>
                    </button>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    {replyFeedback ? (
                      <span className="font-medium text-sagedeep">
                        {replyFeedback}
                      </span>
                    ) : (
                      <span className="text-inksoft">
                        Përgjigjja ruhet menjëherë në hapësirën private të
                        klientit.
                      </span>
                    )}
                    {selectedConv &&
                      buildClientReplyGmailHref({
                        clientName: selectedConv.clientName,
                        clientEmail: selectedConv.clientEmail,
                        replyPreview: threadMessages[threadMessages.length - 1]?.fromAdmin
                          ? threadMessages[threadMessages.length - 1]?.body
                          : undefined,
                      }) && (
                        <div className="flex flex-wrap items-center gap-3">
                          <a
                            href={
                              buildClientReplyGmailHref({
                                clientName: selectedConv.clientName,
                                clientEmail: selectedConv.clientEmail,
                                replyPreview: threadMessages[threadMessages.length - 1]?.fromAdmin
                                  ? threadMessages[threadMessages.length - 1]?.body
                                  : undefined,
                              }) ?? '#'
                            }
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 font-semibold text-sagedeep underline underline-offset-4 hover:text-ink"
                          >
                            <Mail className="size-3.5" aria-hidden="true" />
                            <span>Njofto me Gmail ({selectedConv.clientEmail})</span>
                          </a>
                          <a
                            href={
                              buildClientReplyMailtoHref({
                                clientName: selectedConv.clientName,
                                clientEmail: selectedConv.clientEmail,
                                replyPreview: threadMessages[threadMessages.length - 1]?.fromAdmin
                                  ? threadMessages[threadMessages.length - 1]?.body
                                  : undefined,
                              }) ?? '#'
                            }
                            className="text-xs text-inksoft underline underline-offset-4 hover:text-ink"
                          >
                            (ose Aplikacioni Email)
                          </a>
                        </div>
                      )}
                  </div>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
