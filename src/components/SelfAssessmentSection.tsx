import React, {useEffect, useMemo, useRef, useState} from 'react';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  BatteryLow,
  CheckCircle2,
  CloudRain,
  Compass,
  Gauge,
  HeartHandshake,
  Moon,
  RotateCcw,
  ShieldAlert,
} from 'lucide-react';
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

const DOMAIN_ICONS: Record<DomainKey, React.ComponentType<{className?: string}>> = {
  ankthi: Activity,
  depresioni: CloudRain,
  trauma: ShieldAlert,
  stresi: Gauge,
  vetevleresimi: Compass,
  cifti: HeartHandshake,
  gjumi: Moon,
  burnout: BatteryLow,
};

export const SelfAssessmentSection: React.FC<SelfAssessmentSectionProps> = ({
  onSelectBookingTopic,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const [answers, setAnswers] = useState<Record<string, number>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? (JSON.parse(saved) as Record<string, number>) : {};
    } catch {
      return {};
    }
  });
  const [selectedDomain, setSelectedDomain] = useState<DomainKey | null>(null);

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

  const domainSummaries = useMemo(() => {
    return DOMAIN_ORDER.map((key) => {
      const domainQuestions = QUESTIONS.filter((q) => q.domain === key);
      const answeredInDomain = domainQuestions.filter(
        (q) => answers[q.id] !== undefined,
      ).length;
      const complete = answeredInDomain === domainQuestions.length;
      const score = domainQuestions.reduce(
        (sum, q) => sum + (answers[q.id] ?? 0),
        0,
      );
      const maxScore = domainQuestions.length * 3;
      return {
        info: DOMAINS[key],
        questions: domainQuestions,
        answeredInDomain,
        totalInDomain: domainQuestions.length,
        complete,
        score,
        maxScore,
        evaluation: evaluateDomainScore(score, maxScore),
      };
    });
  }, [answers]);

  const completedDomains = useMemo(
    () => domainSummaries.filter((d) => d.complete),
    [domainSummaries],
  );

  const activeSummary = useMemo(
    () =>
      selectedDomain
        ? domainSummaries.find((d) => d.info.key === selectedDomain) ?? null
        : null,
    [selectedDomain, domainSummaries],
  );

  const nextSuggestedDomain = useMemo(() => {
    if (!selectedDomain) return null;
    const currentIndex = DOMAIN_ORDER.indexOf(selectedDomain);
    const orderedAfter = [
      ...DOMAIN_ORDER.slice(currentIndex + 1),
      ...DOMAIN_ORDER.slice(0, currentIndex),
    ];
    const nextIncomplete = orderedAfter.find(
      (key) => !domainSummaries.find((d) => d.info.key === key)?.complete,
    );
    return nextIncomplete ?? orderedAfter[0] ?? null;
  }, [selectedDomain, domainSummaries]);

  const handleSelectDomain = (key: DomainKey) => {
    setSelectedDomain(key);
    sectionRef.current?.scrollIntoView({behavior: 'smooth', block: 'start'});
  };

  const handleAnswer = (questionId: string, value: number) => {
    setAnswers((prev) => ({...prev, [questionId]: value}));
  };

  const handleResetAll = () => {
    setAnswers({});
  };

  const handleResetDomain = (key: DomainKey) => {
    const domainQuestionIds = new Set(
      QUESTIONS.filter((q) => q.domain === key).map((q) => q.id),
    );
    setAnswers((prev) => {
      const next: Record<string, number> = {};
      for (const [id, val] of Object.entries(prev)) {
        if (!domainQuestionIds.has(id)) {
          next[id] = val;
        }
      }
      return next;
    });
  };

  return (
    <section
      ref={sectionRef}
      id="vleresim"
      className="scroll-mt-24 py-12 sm:py-16"
    >
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-sagedeep">
            Vetëvlerësim anonim · Pa regjistrim
          </p>
          <h2 className="mt-1 font-display text-3xl font-medium tracking-tight text-ink text-balance">
            {activeSummary
              ? `Vetëvlerësim: ${activeSummary.info.title}`
              : 'Zgjidhni temën që dëshironi të vlerësoni'}
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-inksoft">
            {activeSummary
              ? 'Përgjigjuni 4 pyetjeve të shkurtra për gjendjen tuaj gjatë dy javëve të fundit. Përgjigjet mbeten plotësisht private dhe nuk dërgohen askund.'
              : 'Klikoni mbi fushën që ju shqetëson më shumë (p.sh. Ankthi, Depresioni, Trauma ose Marrëdhënia në çift) për t’iu përgjigjur 4 pyetjeve të shkurtra dhe për të marrë një vlerësim orientues me rekomandime.'}
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs text-inksoft tabular-nums">
          <span>
            Plotësuar{' '}
            <strong className="font-semibold text-ink">
              {completedDomains.length}
            </strong>{' '}
            / {DOMAIN_ORDER.length} fusha
          </span>
          {answeredCount > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={handleResetAll}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-ink/15 bg-white/75 px-3 py-2 text-xs font-medium text-ink hover:bg-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <RotateCcw className="size-3.5" aria-hidden="true" />
                <span>Pastro të gjitha</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Mode 1: Topic Selection Cards Overview */}
      {!activeSummary && (
        <>
          <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {domainSummaries.map((item) => {
              const Icon = DOMAIN_ICONS[item.info.key];
              return (
                <button
                  key={item.info.key}
                  type="button"
                  onClick={() => handleSelectDomain(item.info.key)}
                  className={`group flex flex-col justify-between rounded-2xl border p-5 text-left transition-colors cursor-pointer min-h-[168px] ${
                    item.complete
                      ? 'border-sagedeep/35 bg-white/90 hover:border-sagedeep'
                      : 'border-ink/10 bg-white/75 hover:border-sagedeep/50 hover:bg-white'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <span className="inline-flex size-9 items-center justify-center rounded-xl bg-sagedeep/10 text-sagedeep">
                        <Icon className="size-4.5" aria-hidden="true" />
                      </span>
                      {item.complete ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-sagedeep tabular-nums">
                          <CheckCircle2
                            className="size-3.5 shrink-0"
                            aria-hidden="true"
                          />
                          <span>{item.evaluation.label}</span>
                        </span>
                      ) : item.answeredInDomain > 0 ? (
                        <span className="text-xs font-medium text-inksoft tabular-nums">
                          {item.answeredInDomain}/{item.totalInDomain} pyetje
                        </span>
                      ) : (
                        <span className="text-xs text-inksoft tabular-nums">
                          4 pyetje · ~1 min
                        </span>
                      )}
                    </div>

                    <h3 className="mt-3.5 font-display text-lg font-medium text-ink group-hover:text-sagedeep transition-colors">
                      {item.info.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-inksoft">
                      {item.info.note}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-ink/8 pt-3 text-xs font-semibold text-sagedeep">
                    <span>
                      {item.complete
                        ? 'Shiko rezultatin'
                        : item.answeredInDomain > 0
                          ? 'Vazhdo pyetësorin'
                          : 'Fillo vlerësimin'}
                    </span>
                    <ArrowRight
                      className="size-3.5 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </div>
                </button>
              );
            })}
          </div>

          <p className="mt-4 text-xs text-inksoft">
            Rezultatet janë vetëm orientuese për vetë-reflektim dhe nuk
            zëvendësojnë vlerësimin klinik me psikologun.
          </p>

          {/* Completed Summary & Visual Profile Strip (when at least 1 topic is completed) */}
          {completedDomains.length > 0 && (
            <div className="mt-8 rounded-3xl border border-ink/10 bg-white/80 p-6 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <h3 className="font-display text-xl font-medium tracking-tight text-ink">
                    Pasqyra dhe profili vizual i vetëvlerësimit
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-inksoft">
                    Pamje krahasuese e fushave të plotësuara për të parë menjëherë
                    ku keni më shumë ngarkesë emocionale.
                  </p>
                </div>
                <span className="text-xs font-medium text-inksoft tabular-nums">
                  {completedDomains.length} nga {DOMAIN_ORDER.length} fusha
                </span>
              </div>

              {/* Visual Bar Chart across all 8 domains */}
              <div className="border-y border-ink/10 py-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs font-semibold text-ink">
                    Profili vizual sipas fushave
                  </p>
                  <div className="flex flex-wrap items-center gap-4 text-[11px] text-inksoft">
                    <span className="inline-flex items-center gap-1.5">
                      <span
                        className="size-2 rounded-full bg-sagedeep"
                        aria-hidden="true"
                      />
                      <span>E ulët / e lehtë</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span
                        className="size-2 rounded-full bg-clay"
                        aria-hidden="true"
                      />
                      <span>Mesatare / e lartë (kërkon kujdes)</span>
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3.5">
                  {domainSummaries.map((item) => {
                    const percent = item.complete
                      ? Math.round((item.score / item.maxScore) * 100)
                      : 0;
                    const needsCare =
                      item.complete &&
                      (item.evaluation.level === 'high' ||
                        item.evaluation.level === 'moderate');

                    return (
                      <button
                        key={item.info.key}
                        type="button"
                        onClick={() => handleSelectDomain(item.info.key)}
                        className="group w-full text-left py-1 cursor-pointer focus:outline-none"
                      >
                        <div className="flex items-baseline justify-between gap-2 text-xs">
                          <span className="font-medium text-ink group-hover:text-sagedeep transition-colors truncate">
                            {item.info.title}
                          </span>
                          {item.complete ? (
                            <span
                              className={`font-semibold tabular-nums whitespace-nowrap shrink-0 ${
                                needsCare ? 'text-clay' : 'text-sagedeep'
                              }`}
                            >
                              {item.evaluation.label} · {percent}%
                            </span>
                          ) : (
                            <span className="text-[11px] text-inksoft/70 whitespace-nowrap shrink-0">
                              Ende e paplotësuar
                            </span>
                          )}
                        </div>
                        <div
                          className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-ink/10"
                          aria-hidden="true"
                        >
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${
                              !item.complete
                                ? 'bg-transparent'
                                : needsCare
                                  ? 'bg-clay'
                                  : 'bg-sagedeep'
                            }`}
                            style={{
                              width: item.complete
                                ? `${Math.max(8, percent)}%`
                                : '0%',
                            }}
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="divide-y divide-ink/10">
                {completedDomains.map((item) => (
                  <div
                    key={item.info.key}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3.5 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-baseline gap-2">
                        <span className="text-sm font-semibold text-ink">
                          {item.info.title}
                        </span>
                        <span aria-hidden="true" className="text-inksoft/50">
                          ·
                        </span>
                        <span className="text-xs font-semibold text-sagedeep tabular-nums">
                          {item.evaluation.label} ({item.score}/{item.maxScore})
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-inksoft">
                        {item.evaluation.tone}
                      </p>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleSelectDomain(item.info.key)}
                        className="min-h-[44px] rounded-xl border border-ink/12 bg-canvas/60 px-3 py-2 text-xs font-medium text-ink hover:bg-white transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Këshillat & pyetjet
                      </button>
                      {onSelectBookingTopic && (
                        <button
                          type="button"
                          onClick={() =>
                            onSelectBookingTopic(
                              `Konsultë pas vetëvlerësimit: ${item.info.title} (${item.evaluation.label})`,
                            )
                          }
                          className="min-h-[44px] rounded-xl bg-sagedeep px-3.5 py-2 text-xs font-semibold text-canvas hover:opacity-95 transition-opacity cursor-pointer whitespace-nowrap"
                        >
                          Rezervo takim →
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {/* Mode 2: Focused Single-Topic Questionnaire + Immediate Results & Tips */}
      {activeSummary && (
        <div className="mt-6 space-y-6">
          {/* Top Navigation Strip: Back to Topics + Quick Switcher */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setSelectedDomain(null)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-ink/15 bg-white/80 px-4 py-2 text-xs font-semibold text-ink hover:bg-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="size-3.5" aria-hidden="true" />
              <span>Të gjitha temat (8)</span>
            </button>

            <div
              role="tablist"
              aria-label="Zgjidh fushën e vetëvlerësimit"
              className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar max-w-full"
            >
              {domainSummaries.map((item) => {
                const isSelected = item.info.key === activeSummary.info.key;
                return (
                  <button
                    key={item.info.key}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setSelectedDomain(item.info.key)}
                    className={`min-h-[40px] rounded-xl px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5 ${
                      isSelected
                        ? 'bg-sagedeep text-canvas'
                        : 'border border-ink/10 bg-white/70 text-inksoft hover:bg-white hover:text-ink'
                    }`}
                  >
                    <span>{item.info.title}</span>
                    {item.complete && !isSelected && (
                      <CheckCircle2
                        className="size-3.5 text-sagedeep shrink-0"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Two-Column Focused Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: The 3 Focused Questions */}
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-ink/10 bg-white/60 px-4 py-3 text-xs text-inksoft">
                <span>{activeSummary.info.note}</span>
                <span className="font-semibold text-ink tabular-nums whitespace-nowrap shrink-0">
                  {activeSummary.answeredInDomain} /{' '}
                  {activeSummary.totalInDomain} pyetje
                </span>
              </div>

              {activeSummary.questions.map((q, index) => {
                const selectedVal = answers[q.id];
                return (
                  <div
                    key={q.id}
                    className="rounded-2xl border border-ink/10 bg-white/80 p-5"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs text-inksoft">
                      <span>Gjatë 2 javëve të fundit</span>
                      <span className="tabular-nums">
                        Pyetja {index + 1} / {activeSummary.totalInDomain}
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
                            className={`flex min-h-[48px] flex-col items-center justify-center rounded-xl border px-2.5 py-2 text-center transition-colors cursor-pointer ${
                              isSelected
                                ? 'border-sagedeep bg-sagedeep text-canvas'
                                : 'border-ink/12 bg-canvas/70 text-inksoft hover:bg-white hover:text-ink'
                            }`}
                          >
                            <span className="text-xs font-semibold leading-tight">
                              {opt.label}
                            </span>
                            <span
                              className={`mt-0.5 text-[11px] leading-tight ${
                                isSelected ? 'text-canvas/80' : 'text-inksoft/80'
                              }`}
                            >
                              {opt.hint}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}

              {/* Footer Actions under questions */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                {activeSummary.answeredInDomain > 0 ? (
                  <button
                    type="button"
                    onClick={() => handleResetDomain(activeSummary.info.key)}
                    className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-medium text-inksoft hover:text-ink cursor-pointer"
                  >
                    <RotateCcw className="size-3.5" aria-hidden="true" />
                    <span>Pastro përgjigjet për {activeSummary.info.title}</span>
                  </button>
                ) : (
                  <span className="text-xs text-inksoft">
                    Zgjidhni një përgjigje për secilën prej{' '}
                    {activeSummary.totalInDomain} pyetjeve.
                  </span>
                )}

                {nextSuggestedDomain && (
                  <button
                    type="button"
                    onClick={() => handleSelectDomain(nextSuggestedDomain)}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-ink/15 bg-white/80 px-4 py-2 text-xs font-semibold text-ink hover:bg-white transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span>
                      Vlerëso edhe: {DOMAINS[nextSuggestedDomain].title}
                    </span>
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>

            {/* Right Column: Instant Result + Practical Tips for this Topic */}
            <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
              {/* Domain Result Card */}
              <div className="rounded-3xl border border-ink/10 bg-white/85 p-6">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-xl font-medium tracking-tight text-ink">
                    Rezultati: {activeSummary.info.title}
                  </h3>
                  {activeSummary.complete && (
                    <span className="text-xs font-semibold text-sagedeep tabular-nums whitespace-nowrap">
                      {activeSummary.score} / {activeSummary.maxScore}
                    </span>
                  )}
                </div>

                {activeSummary.complete ? (
                  <div className="mt-3 space-y-4">
                    <div>
                      <div className="flex items-baseline justify-between gap-2">
                        <p className="text-sm font-semibold text-sagedeep">
                          Shkalla orientuese: {activeSummary.evaluation.label}
                        </p>
                        <span className="text-xs text-inksoft tabular-nums">
                          {Math.round(
                            (activeSummary.score / activeSummary.maxScore) * 100,
                          )}
                          %
                        </span>
                      </div>
                      <div
                        className="mt-2 h-2 w-full overflow-hidden rounded-full bg-ink/10"
                        aria-hidden="true"
                      >
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            activeSummary.evaluation.level === 'high' ||
                            activeSummary.evaluation.level === 'moderate'
                              ? 'bg-clay'
                              : 'bg-sagedeep'
                          }`}
                          style={{
                            width: `${Math.max(
                              6,
                              Math.round(
                                (activeSummary.score / activeSummary.maxScore) *
                                  100,
                              ),
                            )}%`,
                          }}
                        />
                      </div>
                      <p className="mt-2.5 text-sm leading-relaxed text-ink">
                        {activeSummary.evaluation.tone}
                      </p>
                      <p className="mt-1.5 text-xs leading-relaxed text-inksoft">
                        {activeSummary.evaluation.recommendation}
                      </p>
                    </div>

                    {activeSummary.evaluation.level === 'high' &&
                      (activeSummary.info.key === 'depresioni' ||
                        activeSummary.info.key === 'trauma') && (
                        <p className="rounded-xl border border-clay/35 bg-blush/35 px-3.5 py-2.5 text-xs leading-relaxed text-ink">
                          Nëse ndiheni të rënduar ose në krizë emocionale, mos
                          e kaloni vetëm: kontaktoni menjëherë me Dr. Ermirën,
                          ose në raste urgjence telefononi <strong>112</strong>.
                        </p>
                      )}

                    {onSelectBookingTopic && (
                      <button
                        type="button"
                        onClick={() =>
                          onSelectBookingTopic(
                            `Konsultë pas vetëvlerësimit: ${activeSummary.info.title} (${activeSummary.evaluation.label})`,
                          )
                        }
                        className="inline-flex w-full min-h-[44px] items-center justify-center gap-2 rounded-xl bg-sagedeep px-4 py-2.5 text-xs font-semibold text-canvas hover:opacity-95 transition-opacity cursor-pointer"
                      >
                        <span>
                          Rezervo takim për {activeSummary.info.title}
                        </span>
                        <ArrowRight className="size-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                ) : (
                  <p className="mt-3 text-sm leading-relaxed text-inksoft">
                    Përgjigjuni të {activeSummary.totalInDomain} pyetjeve në të
                    majtë ({activeSummary.answeredInDomain}/
                    {activeSummary.totalInDomain} të plotësuara) për të parë
                    vlerësimin orientues dhe mundësinë e rezervimit të
                    drejtpërdrejtë.
                  </p>
                )}
              </div>

              {/* Domain-Specific Psychoeducation & Tips */}
              <div className="rounded-3xl border border-ink/10 bg-white/75 p-6">
                <h3 className="font-display text-lg font-medium tracking-tight text-ink">
                  Çfarë duhet të dini &amp; hapa praktikë
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-inksoft">
                  {activeSummary.info.about}
                </p>
                <ul className="mt-3.5 list-disc space-y-2 pl-4 text-sm leading-relaxed text-inksoft">
                  {activeSummary.info.tips.map((tip) => (
                    <li key={tip}>{tip}</li>
                  ))}
                </ul>
                <p className="mt-4 border-t border-ink/10 pt-3 text-xs leading-relaxed text-inksoft">
                  Ky vetëvlerësim është orientues dhe nuk zëvendëson diagnozën
                  klinike. Nëse vështirësitë zgjasin, konsultohuni me një
                  profesionist.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
