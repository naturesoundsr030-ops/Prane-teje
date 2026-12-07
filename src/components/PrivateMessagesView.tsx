import React, {useEffect, useState} from 'react';
import {
  addDoc,
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';
import {
  ArrowLeft,
  LogIn,
  LogOut,
  MessageCircle,
  Send,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import {useAuth} from '../context/AuthContext';
import {CLINIC_INFO} from '../data/content';
import {useOnlineStatus} from '../hooks/useOnlineStatus';
import {db, handleFirestoreError, OperationType} from '../lib/firebase';
import {sendNewChatMessageEmailToAdmin} from '../lib/notifications';

interface JournalEntry {
  id: string;
  situation: string;
  thought: string;
  balanced: string;
  createdAt: string;
}

interface ChatMessage {
  id: string;
  senderUid: string;
  fromAdmin: boolean;
  body: string;
  createdAtLabel: string;
}

const JOURNAL_KEY = 'prane_teje_journal_v1';

interface PrivateMessagesViewProps {
  onBackHome: () => void;
  onOpenAdmin?: () => void;
}

export const PrivateMessagesView: React.FC<PrivateMessagesViewProps> = ({
  onBackHome,
  onOpenAdmin,
}) => {
  const {user, authReady, isAdmin, signingIn, signInWithGoogle, signOutUser, authError} =
    useAuth();
  const isOnline = useOnlineStatus();

  const [activeTab, setActiveTab] = useState<'messages' | 'journal'>('messages');
  const [messageText, setMessageText] = useState('');
  const [sending, setSending] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [sendError, setSendError] = useState<string | null>(null);

  const [situation, setSituation] = useState('');
  const [thought, setThought] = useState('');
  const [balanced, setBalanced] = useState('');
  const [entries, setEntries] = useState<JournalEntry[]>(() => {
    try {
      const raw = localStorage.getItem(JOURNAL_KEY);
      return raw ? (JSON.parse(raw) as JournalEntry[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(JOURNAL_KEY, JSON.stringify(entries));
    } catch {
      // Ignore storage errors
    }
  }, [entries]);

  // Real-time 2-way messages listener when signed in
  useEffect(() => {
    if (!authReady || !user?.uid || !user.emailVerified) {
      setMessages([]);
      return;
    }

    const msgPath = `conversations/${user.uid}/messages`;
    const q = query(
      collection(db, 'conversations', user.uid, 'messages'),
      orderBy('createdAt', 'asc'),
      limit(100),
    );

    const unsub = onSnapshot(
      q,
      (snap) => {
        const list: ChatMessage[] = snap.docs.map((d) => {
          const data = d.data();
          const ts = data.createdAt as Timestamp | undefined;
          const date = ts ? ts.toDate() : new Date();
          return {
            id: d.id,
            senderUid: String(data.senderUid ?? ''),
            fromAdmin: Boolean(data.fromAdmin),
            body: String(data.body ?? ''),
            createdAtLabel: date.toLocaleString('sq-AL', {
              day: 'numeric',
              month: 'short',
              hour: '2-digit',
              minute: '2-digit',
            }),
          };
        });
        setMessages(list);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, msgPath);
      },
    );

    return unsub;
  }, [authReady, user?.uid, user?.emailVerified]);

  // Mark client unread indicator cleared when opening Messages tab
  useEffect(() => {
    if (
      activeTab !== 'messages' ||
      !authReady ||
      !user?.uid ||
      !user.emailVerified
    ) {
      return;
    }
    const convRef = doc(db, 'conversations', user.uid);
    void getDoc(convRef)
      .then((snap) => {
        if (snap.exists() && snap.data().unreadForClient === true) {
          return updateDoc(convRef, {
            unreadForClient: false,
            updatedAt: serverTimestamp(),
          });
        }
        return undefined;
      })
      .catch(() => {
        // Ignore non-critical read marker update
      });
  }, [activeTab, authReady, user?.uid, user?.emailVerified, messages.length]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = messageText.trim().slice(0, 2000);
    if (!clean || !user?.uid || !user.emailVerified) return;

    if (!isOnline) {
      setSendError(
        'Jeni offline. Përdorni Ditarin e tri kolonave offline ose shkruani kur të keni internet.',
      );
      return;
    }

    setSending(true);
    setSendError(null);
    const convRef = doc(db, 'conversations', user.uid);
    const preview = clean.slice(0, 240);

    try {
      const convSnap = await getDoc(convRef);
      if (!convSnap.exists()) {
        await setDoc(convRef, {
          clientUid: user.uid,
          clientName: (user.displayName || user.email || 'Klient').slice(0, 120),
          clientEmail: (user.email || 'unknown@client.local').slice(0, 160),
          lastMessagePreview: preview,
          unreadForAdmin: true,
          unreadForClient: false,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } else {
        await updateDoc(convRef, {
          lastMessagePreview: preview,
          unreadForAdmin: true,
          unreadForClient: false,
          updatedAt: serverTimestamp(),
        });
      }

      await addDoc(collection(db, 'conversations', user.uid, 'messages'), {
        senderUid: user.uid,
        fromAdmin: false,
        body: clean,
        createdAt: serverTimestamp(),
      });

      setMessageText('');

      void sendNewChatMessageEmailToAdmin({
        clientName: (user.displayName || user.email || 'Klient').slice(0, 120),
        clientEmail: (user.email || 'unknown@client.local').slice(0, 160),
        body: clean,
      });
    } catch (err) {
      handleFirestoreError(
        err,
        OperationType.WRITE,
        `conversations/${user.uid}/messages`,
      );
    } finally {
      setSending(false);
    }
  };

  const handleSaveJournal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!situation.trim() || !thought.trim()) return;
    setEntries((prev) => [
      {
        id: `${Date.now()}`,
        situation: situation.trim(),
        thought: thought.trim(),
        balanced: balanced.trim(),
        createdAt: new Date().toLocaleDateString('sq-AL', {
          day: 'numeric',
          month: 'short',
          hour: '2-digit',
          minute: '2-digit',
        }),
      },
      ...prev,
    ]);
    setSituation('');
    setThought('');
    setBalanced('');
  };

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-8 sm:py-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-inksoft hover:text-ink transition-colors cursor-pointer"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          <span>Kthehu te faqja kryesore</span>
        </button>

        <div className="flex items-center gap-3">
          {isAdmin && onOpenAdmin && (
            <button
              type="button"
              onClick={onOpenAdmin}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-sagedeep px-3.5 py-2 text-xs font-semibold text-canvas hover:bg-sagedeep/90 cursor-pointer"
            >
              <ShieldCheck className="size-4" aria-hidden="true" />
              <span>Paneli i Dr. Ermirës</span>
            </button>
          )}
          {user && (
            <button
              type="button"
              onClick={signOutUser}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-ink/15 bg-white/70 px-3 py-2 text-xs font-medium text-inksoft hover:text-ink cursor-pointer"
            >
              <LogOut className="size-3.5" aria-hidden="true" />
              <span>Dil</span>
            </button>
          )}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-medium tracking-tight text-ink">
            Pranë Teje · Mesazhe private
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-inksoft">
            Shkruani lirisht — mesazhet i lexon vetëm Dr. Ermira Hoxha. Për
            urgjenca, telefononi {CLINIC_INFO.emergencyNumber}.
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-xl bg-ink/5 p-1">
          <button
            type="button"
            onClick={() => setActiveTab('messages')}
            className={`min-h-[40px] rounded-lg px-4 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'messages'
                ? 'bg-white text-ink shadow-sm'
                : 'text-inksoft hover:text-ink'
            }`}
          >
            Biseda private (Chat)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('journal')}
            className={`min-h-[40px] rounded-lg px-4 py-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'journal'
                ? 'bg-white text-ink shadow-sm'
                : 'text-inksoft hover:text-ink'
            }`}
          >
            Ditari i tri kolonave
          </button>
        </div>
      </div>

      {activeTab === 'messages' ? (
        <div className="mt-8">
          {!user ? (
            <div className="rounded-3xl border border-ink/10 bg-white/80 p-8 text-center max-w-xl mx-auto space-y-5">
              <img
                src="/assets/aistudio/Screenshot_2026_1204_161527_8598400d.jpg"
                alt="Dr. Ermira Hoxha"
                referrerPolicy="no-referrer"
                className="mx-auto size-16 rounded-full border border-ink/10 object-cover object-top"
              />
              <div>
                <h2 className="font-display text-2xl font-medium text-ink">
                  Bisedë e mbrojtur me Dr. Ermira Hoxha
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-inksoft">
                  Hyni me llogarinë tuaj Google për të dërguar mesazhe private
                  dhe për të marrë përgjigjet e Dr. Ermirës në kohë reale.
                </p>
              </div>
              {authError && (
                <p className="text-xs font-medium text-red-700" role="alert">
                  {authError}
                </p>
              )}
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={signInWithGoogle}
                  disabled={signingIn}
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-sagedeep px-6 py-3 text-sm font-semibold text-canvas hover:bg-sagedeep/90 disabled:opacity-50 cursor-pointer"
                >
                  <LogIn className="size-4" aria-hidden="true" />
                  <span>
                    {signingIn ? 'Duke u lidhur...' : 'Hyr me Google'}
                  </span>
                </button>
                <a
                  href={CLINIC_INFO.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-sagedeep/25 bg-canvas px-5 py-3 text-sm font-semibold text-sagedeep hover:bg-white transition-colors"
                >
                  <MessageCircle className="size-4" aria-hidden="true" />
                  <span>Shkruaj në WhatsApp</span>
                </a>
              </div>
            </div>
          ) : (
            <div className="rounded-3xl border border-ink/10 bg-white/80 p-5 sm:p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/10 pb-4">
                <div className="flex items-center gap-3">
                  <img
                    src="/assets/aistudio/Screenshot_2026_1204_161527_8598400d.jpg"
                    alt="Dr. Ermira Hoxha"
                    referrerPolicy="no-referrer"
                    className="size-11 rounded-full border border-ink/10 object-cover object-top"
                  />
                  <div>
                    <p className="text-sm font-semibold text-ink">
                      Dr. Ermira Hoxha
                    </p>
                    <p className="text-xs text-inksoft">
                      Bisedë konfidenciale · {user.email}
                    </p>
                  </div>
                </div>
                <span className="text-xs text-inksoft">
                  Tarifa e seancës me chat: 1 000 Lekë
                </span>
              </div>

              <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
                {messages.length === 0 ? (
                  <div className="rounded-2xl bg-canvas/70 p-6 text-center text-sm text-inksoft">
                    Shkruani mesazhin tuaj të parë më poshtë. Vetëm ju dhe Dr.
                    Ermira Hoxha keni qasje në këtë bisedë.
                  </div>
                ) : (
                  messages.map((m) => (
                    <div
                      key={m.id}
                      className={`flex flex-col ${
                        m.fromAdmin ? 'items-start' : 'items-end'
                      }`}
                    >
                      <div
                        className={`max-w-[85%] sm:max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                          m.fromAdmin
                            ? 'bg-canvas text-ink border border-ink/10'
                            : 'bg-sagedeep text-canvas'
                        }`}
                      >
                        <p className="whitespace-pre-wrap">{m.body}</p>
                      </div>
                      <span className="mt-1 text-[11px] text-inksoft">
                        {m.fromAdmin ? 'Dr. Ermira Hoxha' : 'Ju'} ·{' '}
                        {m.createdAtLabel}
                      </span>
                    </div>
                  ))
                )}
              </div>

              {sendError && (
                <p className="text-xs font-medium text-red-700" role="alert">
                  {sendError}
                </p>
              )}

              <form
                onSubmit={handleSendMessage}
                className="flex flex-col sm:flex-row gap-3 border-t border-ink/10 pt-4"
              >
                <textarea
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  rows={2}
                  maxLength={2000}
                  placeholder="Shkruani mesazhin tuaj..."
                  className="flex-1 rounded-2xl border border-ink/15 bg-canvas/50 p-3 text-sm text-ink placeholder:text-inksoft/60 focus:border-sagedeep focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!messageText.trim() || sending}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-sagedeep px-5 py-3 text-sm font-semibold text-canvas hover:bg-sagedeep/90 disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed whitespace-nowrap shrink-0"
                >
                  <Send className="size-4" aria-hidden="true" />
                  <span>{sending ? 'Duke dërguar...' : 'Dërgo'}</span>
                </button>
              </form>
            </div>
          )}
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form
            onSubmit={handleSaveJournal}
            className="lg:col-span-5 rounded-3xl border border-ink/10 bg-white/80 p-6 space-y-4"
          >
            <h2 className="font-display text-xl font-medium text-ink">
              Shënim i ri në ditar (Offline)
            </h2>
            <div>
              <label className="text-xs font-medium text-inksoft">
                1. Situata (çfarë ndodhi)
              </label>
              <input
                type="text"
                value={situation}
                onChange={(e) => setSituation(e.target.value)}
                placeholder="P.sh. Nuk mora përgjigje në mesazh..."
                className="mt-1.5 w-full min-h-[44px] rounded-xl border border-ink/15 bg-canvas/50 px-3.5 py-2 text-sm text-ink focus:border-sagedeep focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-inksoft">
                2. Mendimi automatik dhe emocioni (0–100)
              </label>
              <input
                type="text"
                value={thought}
                onChange={(e) => setThought(e.target.value)}
                placeholder="P.sh. Ndiej ankth 75 · Mendova se..."
                className="mt-1.5 w-full min-h-[44px] rounded-xl border border-ink/15 bg-canvas/50 px-3.5 py-2 text-sm text-ink focus:border-sagedeep focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-inksoft">
                3. Mendimi më i balancuar (bazuar në fakte)
              </label>
              <textarea
                value={balanced}
                onChange={(e) => setBalanced(e.target.value)}
                rows={3}
                placeholder="P.sh. Mund të jetë i/e zënë; kam fakte që tregojnë..."
                className="mt-1.5 w-full rounded-xl border border-ink/15 bg-canvas/50 p-3 text-sm text-ink focus:border-sagedeep focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={!situation.trim() || !thought.trim()}
              className="w-full min-h-[44px] rounded-xl bg-sagedeep px-4 py-2.5 text-sm font-semibold text-canvas hover:bg-sagedeep/90 disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
            >
              Ruaj shënimin në pajisje
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {entries.length === 0 ? (
              <div className="rounded-3xl border border-ink/10 bg-white/60 p-8 text-center">
                <p className="text-sm text-inksoft">
                  Ditari është ende bosh. Shënimet ruhen vetëm në pajisjen tuaj
                  dhe janë të qasshme edhe kur jeni offline.
                </p>
              </div>
            ) : (
              entries.map((entry) => (
                <div
                  key={entry.id}
                  className="rounded-2xl border border-ink/10 bg-white/80 p-5 space-y-2.5"
                >
                  <div className="flex items-center justify-between text-xs text-inksoft">
                    <span>{entry.createdAt}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setEntries((prev) =>
                          prev.filter((item) => item.id !== entry.id),
                        )
                      }
                      aria-label="Fshi shënimin"
                      className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg text-inksoft hover:bg-ink/5 hover:text-ink cursor-pointer"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div className="rounded-xl bg-canvas/70 p-3">
                      <p className="font-semibold text-sagedeep">Situata</p>
                      <p className="mt-1 text-ink leading-relaxed">
                        {entry.situation}
                      </p>
                    </div>
                    <div className="rounded-xl bg-canvas/70 p-3">
                      <p className="font-semibold text-sagedeep">
                        Mendimi &amp; Emocioni
                      </p>
                      <p className="mt-1 text-ink leading-relaxed">
                        {entry.thought}
                      </p>
                    </div>
                    <div className="rounded-xl bg-sage/20 p-3">
                      <p className="font-semibold text-sagedeep">
                        Mendimi i balancuar
                      </p>
                      <p className="mt-1 text-ink leading-relaxed">
                        {entry.balanced || '—'}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
