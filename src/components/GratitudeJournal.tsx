import React, {useEffect, useMemo, useState} from 'react';
import {BookHeart, Check, RefreshCw, Trash2} from 'lucide-react';
import {MONTHS_SQ} from '../data/content';

const JOURNAL_STORAGE_KEY = 'prane_teje_gratitude_journal_v1';

type MoodOption = 'Qetë' | 'Mirë' | 'I lodhur' | 'Nën tension';

const MOOD_OPTIONS: MoodOption[] = ['Qetë', 'Mirë', 'I lodhur', 'Nën tension'];

const DAILY_PROMPTS = [
  'Shkruaj 1–3 gjëra të vogla për të cilat ndihesh mirënjohës sot:',
  'Çfarë të solli qoftë edhe një çast të shkurtër qetësie apo buzëqeshjeje sot?',
  'Cilin hap të vogël bëre sot për të mbrojtur energjinë ose mirëqenien tënde?',
  'Për cilin njeri, bisedë apo gjest të thjeshtë ndihesh falënderues këto ditë?',
] as const;

interface GratitudeEntry {
  id: string;
  dateLabel: string;
  mood: MoodOption;
  text: string;
  createdAt: number;
}

function formatShortAlbanianDate(d: Date): string {
  return `${d.getDate()} ${MONTHS_SQ[d.getMonth()]}`;
}

export const GratitudeJournal: React.FC = () => {
  const [entries, setEntries] = useState<GratitudeEntry[]>(() => {
    try {
      const saved = localStorage.getItem(JOURNAL_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as GratitudeEntry[]) : [];
    } catch {
      return [];
    }
  });
  const [mood, setMood] = useState<MoodOption>('Mirë');
  const [text, setText] = useState('');
  const [promptIndex, setPromptIndex] = useState(0);
  const [justSaved, setJustSaved] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(
        JOURNAL_STORAGE_KEY,
        JSON.stringify(entries.slice(0, 30)),
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [entries]);

  const savedTodayCount = useMemo(() => {
    const todayLabel = formatShortAlbanianDate(new Date());
    return entries.filter((e) => e.dateLabel === todayLabel).length;
  }, [entries]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (trimmed.length < 3) return;

    const newEntry: GratitudeEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      dateLabel: formatShortAlbanianDate(new Date()),
      mood,
      text: trimmed.slice(0, 500),
      createdAt: Date.now(),
    };
    setEntries((prev) => [newEntry, ...prev]);
    setText('');
    setJustSaved(true);
    window.setTimeout(() => setJustSaved(false), 3000);
  };

  const handleDelete = (id: string) => {
    setEntries((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div className="rounded-3xl border border-ink/10 bg-white/85 p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-sagedeep">
            Ritual i përditshëm · Plotësisht privat
          </p>
          <h3 className="mt-1 font-display text-xl sm:text-2xl font-medium tracking-tight text-ink flex items-center gap-2">
            <BookHeart className="size-5 text-sagedeep shrink-0" aria-hidden="true" />
            <span>Ditari im i mirënjohjes</span>
          </h3>
        </div>
        <span className="text-xs font-medium text-inksoft tabular-nums">
          {entries.length}{' '}
          {entries.length === 1 ? 'shënim i ruajtur' : 'shënime të ruajtura'}
        </span>
      </div>

      <form onSubmit={handleSave} className="mt-4 space-y-4">
        {/* Mood check-in */}
        <div>
          <p className="text-xs font-medium text-inksoft">
            Si ndihesh në këtë moment?
          </p>
          <div className="mt-2 grid grid-cols-2 sm:grid-cols-4 gap-2">
            {MOOD_OPTIONS.map((option) => {
              const active = mood === option;
              return (
                <button
                  key={option}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setMood(option)}
                  className={`min-h-[44px] rounded-xl border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'border-sagedeep bg-sagedeep text-canvas'
                      : 'border-ink/12 bg-canvas/60 text-inksoft hover:bg-white hover:text-ink'
                  }`}
                >
                  {option}
                </button>
              );
            })}
          </div>
        </div>

        {/* Prompt + Textarea */}
        <div>
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="gratitude-input"
              className="text-xs font-medium text-ink"
            >
              {DAILY_PROMPTS[promptIndex]}
            </label>
            <button
              type="button"
              onClick={() =>
                setPromptIndex((i) => (i + 1) % DAILY_PROMPTS.length)
              }
              className="inline-flex items-center gap-1 text-xs font-medium text-sagedeep hover:text-ink transition-colors cursor-pointer shrink-0"
            >
              <RefreshCw className="size-3" aria-hidden="true" />
              <span>Pyetje tjetër</span>
            </button>
          </div>
          <textarea
            id="gratitude-input"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="P.sh. 1) Biseda e qetë me një mik, 2) Kafeja e mëngjesit pa nxitim, 3) Që gjeta 10 minuta për veten..."
            rows={3}
            maxLength={500}
            className="mt-2 w-full rounded-2xl border border-ink/15 bg-canvas/50 px-3.5 py-2.5 text-sm text-ink placeholder:text-inksoft/70 focus:border-sagedeep focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="submit"
            disabled={text.trim().length < 3}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-sagedeep px-5 py-2.5 text-xs font-semibold text-canvas hover:bg-sagedeep/90 disabled:cursor-not-allowed disabled:opacity-40 transition-colors cursor-pointer"
          >
            {justSaved ? (
              <>
                <Check className="size-4" aria-hidden="true" />
                <span>U ruajt me sukses</span>
              </>
            ) : (
              <span>Ruaj shënimin e sotëm</span>
            )}
          </button>

          {savedTodayCount > 0 && (
            <span className="text-xs font-medium text-sagedeep tabular-nums">
              Ke shtuar {savedTodayCount}{' '}
              {savedTodayCount === 1 ? 'reflektim' : 'reflektime'} sot
            </span>
          )}
        </div>
      </form>

      {/* Saved Entries List */}
      {entries.length > 0 && (
        <div className="mt-6 border-t border-ink/10 pt-4">
          <p className="text-xs font-semibold text-inksoft">
            Shënimet e tua të fundit
          </p>
          <div className="mt-3 divide-y divide-ink/10 max-h-64 overflow-y-auto pr-1">
            {entries.slice(0, 6).map((entry) => (
              <div
                key={entry.id}
                className="flex items-start justify-between gap-3 py-3 first:pt-1 last:pb-0"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-xs text-inksoft">
                    <span className="font-semibold text-sagedeep tabular-nums">
                      {entry.dateLabel}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>Gjendja: {entry.mood}</span>
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-ink whitespace-pre-line">
                    {entry.text}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleDelete(entry.id)}
                  aria-label={`Fshi shënimin e datës ${entry.dateLabel}`}
                  className="inline-flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-xl text-inksoft hover:bg-ink/5 hover:text-ink transition-colors cursor-pointer"
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
