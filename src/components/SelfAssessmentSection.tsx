import React, {useEffect, useMemo, useState} from 'react';
import {ChevronDown, RotateCcw} from 'lucide-react';
import {
  ANSWER_OPTIONS,
  DOMAIN_ORDER,
  DOMAINS,
  DomainKey,
  evaluateDomainScore,
  QUESTIONS,
} from '../data/content';

const STORAGE_KEY = 'prane_teje_assessment_v1';

interface SelfAssessmentSectionProps {
  onSelectBookingTopic?: (topic: string) => void;
}

export const SelfAssessmentSection: React.FC<SelfAssessmentSectionProps> = ({
  onSelectBookingTopic,
}) => {
  const [answers, setAnswers] = useState<Record<string, number>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? (JSON.parse(saved) as Record<string, number>) : {};
    } catch {
      return {};
    }
  });
  const [activeFilter, setActiveFilter] = useState<'all' | DomainKey>('all');
  const [openGuide, setOpenGuide] = useState<DomainKey | null>('ankthi');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(answers));
    } catch {
      // Ignore storage quota errors
    }
  }, [answers]);

  const answeredCount = useMemo(
    () => QUESTIONS.filter((q) => answers[q.id] !== undefined).length,
    [answers],
  );

  const progressPct = Math.round((answeredCount / QUESTIONS.length) * 100);

  const visibleQuestions = useMemo(
    () =>
      activeFilter === 'all'
        ? QUESTIONS
        : QUESTIONS.filter((q) => q.domain === activeFilter),
    [activeFilter],
  );

  const domainSummaries = useMemo(() => {
    return DOMAIN_ORDER.map((key) => {
      const domainQuestions = QUESTIONS.filter((q) => q.domain === key);
      const complete = domainQuestions.every(
        (q) => answers[q.id] !== undefined,
      );
      const score = domainQuestions.reduce(
        (sum, q) => sum + (answers[q.id] ?? 0),
        0,
      );
      return {
        info: DOMAINS[key],
        complete,
        score,
        maxScore: domainQuestions.length * 3,
        evaluation: evaluateDomainScore(score),
      };
    });
  }, [answers]);

  const completedDomains = domainSummaries.filter((d) => d.complete);

  const handleAnswer = (questionId: string, value: number) => {
    setAnswers((prev) => ({...prev, [questionId]: value}));
  };

  const handleReset = () => {
    setAnswers({});
  };

  return (
    <section id="vleresim" className="scroll-mt-24 py-12 sm:py-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-sagedeep">
            Vetëvlerësim konfidencial · Ruhet në pajisje
          </p>
          <h2 className="mt-1 font-display text-3xl font-medium tracking-tight text-ink text-balance">
            Vlerëso veten në 8 fusha
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-inksoft">
            Një pasqyrë e shpejtë për gjendjen tuaj emocionale gjatë dy javëve
            të fundit. Rezultatet janë orientuese dhe nuk zëvendësojnë
            diagnozën klinike.
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs text-inksoft tabular-nums">
          <span>
            Përgjigje{' '}
            <strong className="font-semibold text-ink">{answeredCount}</strong>{' '}
            / {QUESTIONS.length}
          </span>
          <span aria-hidden="true">·</span>
          <span>~6 min</span>
          {answeredCount > 0 && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-ink/15 bg-white/70 px-3 py-1.5 text-xs font-medium text-ink hover:bg-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="size-3.5" aria-hidden="true" />
              <span>Fillo nga e para</span>
            </button>
          )}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mt-5 h-2 w-full overflow-hidden rounded-full bg-ink/10">
        <div
          className="h-full rounded-full bg-sagedeep transition-all duration-300"
          style={{width: `${progressPct}%`}}
        />
      </div>

      {/* Domain Filter Controls */}
      <div
        role="tablist"
        aria-label="Filtro pyetjet sipas fushës"
        className="mt-6 flex items-center gap-1.5 overflow-x-auto pb-2 no-scrollbar"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeFilter === 'all'}
          onClick={() => setActiveFilter('all')}
          className={`min-h-[40px] rounded-xl px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            activeFilter === 'all'
              ? 'bg-sagedeep text-canvas'
              : 'border border-ink/10 bg-white/60 text-inksoft hover:bg-white hover:text-ink'
          }`}
        >
          Të gjitha (24)
        </button>
        {DOMAIN_ORDER.map((key) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={activeFilter === key}
            onClick={() => setActiveFilter(key)}
            className={`min-h-[40px] rounded-xl px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeFilter === key
                ? 'bg-sagedeep text-canvas'
                : 'border border-ink/10 bg-white/60 text-inksoft hover:bg-white hover:text-ink'
            }`}
          >
            {DOMAINS[key].title}
          </button>
        ))}
      </div>

      {/* Main Layout: Questions on left, Domain Psychoeducation & Results on right */}
      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-4">
          {visibleQuestions.map((q) => {
            const globalIndex = QUESTIONS.findIndex((item) => item.id === q.id);
            const selectedVal = answers[q.id];
            return (
              <div
                key={q.id}
                className="rounded-2xl border border-ink/10 bg-white/75 p-4 sm:p-5"
              >
                <div className="flex items-center justify-between gap-2 text-xs text-inksoft">
                  <span>{DOMAINS[q.domain].title}</span>
                  <span className="tabular-nums">
                    Pyetja {globalIndex + 1} / {QUESTIONS.length}
                  </span>
                </div>
                <p className="mt-2 text-base font-medium leading-snug text-ink">
                  {q.text}
                </p>

                <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {ANSWER_OPTIONS.map((opt) => {
                    const isSelected = selectedVal === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => handleAnswer(q.id, opt.value)}
                        className={`min-h-[44px] rounded-xl border px-3 py-2 text-center text-xs font-medium transition-colors cursor-pointer ${
                          isSelected
                            ? 'border-sagedeep bg-sagedeep text-canvas'
                            : 'border-ink/12 bg-canvas/70 text-inksoft hover:bg-white hover:text-ink'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Right Column: Live Results & Psychoeducation */}
        <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
          {/* Live Results Panel */}
          <div className="rounded-3xl border border-ink/10 bg-white/80 p-6">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-xl font-medium tracking-tight text-ink">
                Pasqyra e rezultateve
              </h3>
              <span className="text-xs font-medium text-inksoft tabular-nums">
                {completedDomains.length} / {DOMAIN_ORDER.length} fusha
              </span>
            </div>

            {completedDomains.length === 0 ? (
              <p className="mt-3 text-sm leading-relaxed text-inksoft">
                Përgjigjuni të paktën 3 pyetjeve të një fushe (p.sh. Ankthi ose
                Gjumi) për të parë vlerësimin dhe rekomandimet konkrete.
              </p>
            ) : (
              <div className="mt-4 divide-y divide-ink/10">
                {completedDomains.map((item) => (
                  <div key={item.info.key} className="py-3.5 first:pt-0 last:pb-0">
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="font-medium text-sm text-ink">
                        {item.info.title}
                      </span>
                      <span className="text-xs font-semibold text-sagedeep tabular-nums">
                        {item.evaluation.label} · {item.score}/{item.maxScore}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-inksoft">
                      {item.evaluation.tone}
                    </p>
                    {(item.evaluation.level === 'moderate' ||
                      item.evaluation.level === 'high') &&
                      onSelectBookingTopic && (
                        <button
                          type="button"
                          onClick={() =>
                            onSelectBookingTopic(
                              `Konsultë pas vetëvlerësimit: ${item.info.title} (${item.evaluation.label})`,
                            )
                          }
                          className="mt-2 text-xs font-semibold text-sagedeep underline underline-offset-4 hover:text-ink cursor-pointer"
                        >
                          Rezervo takim për këtë fushë →
                        </button>
                      )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Domain Guides Accordion */}
          <div className="rounded-3xl border border-ink/10 bg-white/75 p-6">
            <h3 className="font-display text-xl font-medium tracking-tight text-ink">
              Kupto fushat dhe këshillat praktike
            </h3>
            <div className="mt-4 divide-y divide-ink/10">
              {DOMAIN_ORDER.map((key) => {
                const domain = DOMAINS[key];
                const isOpen = openGuide === key;
                return (
                  <div key={key} className="py-2">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenGuide(isOpen ? null : key)}
                      className="flex w-full min-h-[44px] items-center justify-between gap-3 py-2 text-left cursor-pointer"
                    >
                      <span className="text-sm font-semibold text-sagedeep">
                        {domain.title}
                      </span>
                      <ChevronDown
                        className={`size-4 shrink-0 text-inksoft transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    {isOpen && (
                      <div className="pb-3 pt-1 space-y-2">
                        <p className="text-sm leading-relaxed text-inksoft">
                          {domain.about}
                        </p>
                        <ul className="list-disc space-y-1.5 pl-4 text-sm leading-relaxed text-inksoft">
                          {domain.tips.map((tip) => (
                            <li key={tip}>{tip}</li>
                          ))}
                        </ul>
                        <p className="pt-1 text-xs text-inksoft">
                          Nëse vështirësitë zgjasin ose ndikojnë në
                          përditshmëri, konsultohuni me një profesionist.
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
