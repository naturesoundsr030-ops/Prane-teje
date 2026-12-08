import React, {useEffect, useMemo, useState} from 'react';
import {BarChart3, BookHeart, Check, RefreshCw, Trash2} from 'lucide-react';
import {MONTHS_SQ} from '../data/content';

const JOURNAL_STORAGE_KEY = 'prane_teje_gratitude_journal_v1';

type MoodOption = 'Qetë' | 'Mirë' | 'I lodhur' | 'Nën tension';

const MOOD_OPTIONS: MoodOption[] = ['Qetë', 'Mirë', 'I lodhur', 'Nën tension'];

const MOOD_META: Record<
  MoodOption,
  {score: number; color: string; shortLabel: string}
> = {
  Qetë: {score: 4, color: '#4A6151', shortLabel: 'Qetë'},
  Mirë: {score: 3, color: '#78927E', shortLabel: 'Mirë'},
  'I lodhur': {score: 2, color: '#8A7E74', shortLabel: 'I lodhur'},
  'Nën tension': {score: 1, color: '#B06A5E', shortLabel: 'Nën tension'},
};

const DAILY_PROMPTS = [
  'Shkruaj 1–3 gjëra të vogla për të cilat ndihesh mirënjohës sot (opsionale):',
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
  const [selectedChartId, setSelectedChartId] = useState<string | null>(null);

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

  const chartEntries = useMemo(() => {
    return [...entries.slice(0, 10)].reverse();
  }, [entries]);

  const moodCounts = useMemo(() => {
    const counts: Record<MoodOption, number> = {
      Qetë: 0,
      Mirë: 0,
      'I lodhur': 0,
      'Nën tension': 0,
    };
    for (const item of entries) {
      if (counts[item.mood] !== undefined) {
        counts[item.mood] += 1;
      }
    }
    return counts;
  }, [entries]);

  const selectedChartEntry = useMemo(() => {
    if (chartEntries.length === 0) return null;
    return (
      chartEntries.find((e) => e.id === selectedChartId) ??
      chartEntries[chartEntries.length - 1]
    );
  }, [chartEntries, selectedChartId]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = text.trim();

    const newEntry: GratitudeEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      dateLabel: formatShortAlbanianDate(new Date()),
      mood,
      text: trimmed.slice(0, 500),
      createdAt: Date.now(),
    };
    setEntries((prev) => [newEntry, ...prev]);
    setSelectedChartId(newEntry.id);
    setText('');
    setJustSaved(true);
    window.setTimeout(() => setJustSaved(false), 3000);
  };

  const handleDelete = (id: string) => {
    setEntries((prev) => prev.filter((item) => item.id !== id));
    if (selectedChartId === id) {
      setSelectedChartId(null);
    }
  };

  // Chart geometry constants
  const svgW = 540;
  const svgH = 148;
  const padLeft = 84;
  const padRight = 22;
  const padTop = 18;
  const padBottom = 26;
  const plotW = svgW - padLeft - padRight;
  const plotH = svgH - padTop - padBottom;

  const scoreToY = (score: number) => {
    // score 4 -> top, score 1 -> bottom
    return padTop + ((4 - score) / 3) * plotH;
  };

  const chartPoints = chartEntries.map((entry, idx) => {
    const x =
      chartEntries.length === 1
        ? padLeft + plotW / 2
        : padLeft + (idx / (chartEntries.length - 1)) * plotW;
    const score = MOOD_META[entry.mood]?.score ?? 3;
    const y = scoreToY(score);
    const color = MOOD_META[entry.mood]?.color ?? '#4A6151';
    return {entry, x, y, color};
  });

  const polylinePoints = chartPoints
    .map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(' ');

  const areaPoints =
    chartPoints.length > 1
      ? `${chartPoints[0].x.toFixed(1)},${(padTop + plotH).toFixed(1)} ${polylinePoints} ${chartPoints[
          chartPoints.length - 1
        ].x.toFixed(1)},${(padTop + plotH).toFixed(1)}`
      : '';

  return (
    <div className="rounded-3xl border border-ink/10 bg-white/85 p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-sagedeep">
            Ritual i përditshëm · Plotësisht privat
          </p>
          <h3 className="mt-1 font-display text-xl sm:text-2xl font-medium tracking-tight text-ink flex items-center gap-2">
            <BookHeart className="size-5 text-sagedeep shrink-0" aria-hidden="true" />
            <span>Ditari i mirënjohjes &amp; grafiku i humorit</span>
          </h3>
        </div>
        <span className="text-xs font-medium text-inksoft tabular-nums">
          {entries.length}{' '}
          {entries.length === 1 ? 'regjistrim' : 'regjistrime të ruajtura'}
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
            placeholder="Shkruaj një reflektim të shkurtër ose lëre bosh nëse do të regjistrosh vetëm humorin..."
            rows={2}
            maxLength={500}
            className="mt-2 w-full rounded-2xl border border-ink/15 bg-canvas/50 px-3.5 py-2.5 text-sm text-ink placeholder:text-inksoft/70 focus:border-sagedeep focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="submit"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-sagedeep px-5 py-2.5 text-xs font-semibold text-canvas hover:bg-sagedeep/90 transition-colors cursor-pointer"
          >
            {justSaved ? (
              <>
                <Check className="size-4" aria-hidden="true" />
                <span>U regjistrua me sukses</span>
              </>
            ) : (
              <span>
                {text.trim().length > 0
                  ? 'Ruaj shënimin & humorin'
                  : 'Regjistro gjendjen e sotme'}
              </span>
            )}
          </button>

          {savedTodayCount > 0 && (
            <span className="text-xs font-medium text-sagedeep tabular-nums">
              Ke shtuar {savedTodayCount}{' '}
              {savedTodayCount === 1 ? 'regjistrim' : 'regjistrime'} sot
            </span>
          )}
        </div>
      </form>

      {/* Mood Trend Chart */}
      <div className="mt-6 border-t border-ink/10 pt-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold text-ink flex items-center gap-1.5">
            <BarChart3 className="size-4 text-sagedeep" aria-hidden="true" />
            <span>Grafiku i humorit (10 regjistrimet e fundit)</span>
          </p>
          {entries.length > 0 && (
            <p className="text-xs text-inksoft tabular-nums">
              Qetë: {moodCounts['Qetë']} · Mirë: {moodCounts['Mirë']} · I lodhur:{' '}
              {moodCounts['I lodhur']} · Tension: {moodCounts['Nën tension']}
            </p>
          )}
        </div>

        {chartEntries.length === 0 ? (
          <p className="mt-2.5 text-xs leading-relaxed text-inksoft">
            Pasi të regjistroni gjendjen tuaj të parë më sipër, këtu do të shfaqet grafiku i ecurisë së humorit ndër ditë (ruhet vetëm në pajisjen tuaj).
          </p>
        ) : (
          <div className="mt-3">
            <div className="w-full overflow-x-auto">
              <svg
                viewBox={`0 0 ${svgW} ${svgH}`}
                role="img"
                aria-label="Grafiku i ecurisë së humorit"
                className="w-full min-w-[340px] h-auto"
              >
                {/* Y-axis mood levels & horizontal hairlines */}
                {MOOD_OPTIONS.map((opt) => {
                  const meta = MOOD_META[opt];
                  const y = scoreToY(meta.score);
                  return (
                    <g key={opt}>
                      <line
                        x1={padLeft}
                        y1={y}
                        x2={svgW - padRight}
                        y2={y}
                        stroke="rgba(36, 46, 40, 0.08)"
                        strokeWidth="1"
                      />
                      <text
                        x={padLeft - 10}
                        y={y + 4}
                        textAnchor="end"
                        fontSize="11"
                        fill="#5A6960"
                        fontFamily="Plus Jakarta Sans, sans-serif"
                      >
                        {meta.shortLabel}
                      </text>
                    </g>
                  );
                })}

                {/* Area gradient fill */}
                {areaPoints && (
                  <polygon
                    points={areaPoints}
                    fill="rgba(74, 97, 81, 0.09)"
                  />
                )}

                {/* Trend line */}
                {chartPoints.length > 1 && (
                  <polyline
                    fill="none"
                    stroke="#4A6151"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={polylinePoints}
                  />
                )}

                {/* Interactive data points */}
                {chartPoints.map(({entry, x, y, color}, idx) => {
                  const isSelected = selectedChartEntry?.id === entry.id;
                  const showDateTick =
                    idx === 0 ||
                    idx === chartPoints.length - 1 ||
                    chartPoints.length <= 5 ||
                    idx % 2 === 0;
                  return (
                    <g key={entry.id}>
                      {showDateTick && (
                        <text
                          x={x}
                          y={svgH - 6}
                          textAnchor="middle"
                          fontSize="10"
                          fill="#5A6960"
                          fontFamily="Plus Jakarta Sans, sans-serif"
                        >
                          {entry.dateLabel}
                        </text>
                      )}
                      <circle
                        cx={x}
                        cy={y}
                        r={isSelected ? 7 : 5}
                        fill={color}
                        stroke="#F8F6F2"
                        strokeWidth="2"
                        className="cursor-pointer transition-all"
                        onClick={() => setSelectedChartId(entry.id)}
                      >
                        <title>{`${entry.dateLabel}: ${entry.mood}`}</title>
                      </circle>
                    </g>
                  );
                })}
              </svg>
            </div>

            {selectedChartEntry && (
              <p className="mt-2 text-xs text-inksoft">
                <strong className="font-semibold text-ink tabular-nums">
                  {selectedChartEntry.dateLabel}
                </strong>{' '}
                · Gjendja:{' '}
                <strong className="font-semibold text-sagedeep">
                  {selectedChartEntry.mood}
                </strong>
                {selectedChartEntry.text
                  ? ` — “${selectedChartEntry.text}”`
                  : ''}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Saved Entries List */}
      {entries.length > 0 && (
        <div className="mt-5 border-t border-ink/10 pt-4">
          <p className="text-xs font-semibold text-inksoft">
            Regjistrimet e tua të fundit
          </p>
          <div className="mt-3 divide-y divide-ink/10 max-h-56 overflow-y-auto pr-1">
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
                  {entry.text ? (
                    <p className="mt-1 text-sm leading-relaxed text-ink whitespace-pre-line">
                      {entry.text}
                    </p>
                  ) : (
                    <p className="mt-0.5 text-xs italic text-inksoft">
                      Regjistrim i gjendjes ditore
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => handleDelete(entry.id)}
                  aria-label={`Fshi regjistrimin e datës ${entry.dateLabel}`}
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
