import React, {useState} from 'react';
import {Check, Eye, Hand, Ear, Wind, HeartHandshake, RotateCcw} from 'lucide-react';
import {CLINIC_INFO} from '../data/content';

interface GroundingStep {
  count: number;
  sense: string;
  title: string;
  prompt: string;
  examples: string;
  icon: React.ReactNode;
}

const GROUNDING_STEPS: GroundingStep[] = [
  {
    count: 5,
    sense: 'Shikimi',
    title: '5 gjëra që sheh rreth teje',
    prompt:
      'Ktheje kokën ngadalë dhe vëre me sy 5 objekte ose detaje konkrete në dhomë ose jashtë.',
    examples: 'P.sh. drita në mur, një filxhan, ngjyra e derës, dritarja, një pemë.',
    icon: <Eye className="size-5 text-sagedeep" aria-hidden="true" />,
  },
  {
    count: 4,
    sense: 'Prekja',
    title: '4 gjëra që mund t’i prekësh',
    prompt:
      'Ndiej kontaktin fizik të trupit me sipërfaqet rreth teje për të rikthyer ndjesinë e sigurisë.',
    examples: 'P.sh. shputat në dysheme, pëlhura e rrobave, karrigia, ngrohtësia e duarve.',
    icon: <Hand className="size-5 text-sagedeep" aria-hidden="true" />,
  },
  {
    count: 3,
    sense: 'Dëgjimi',
    title: '3 tinguj që dëgjon tani',
    prompt:
      'Mbaje vëmendjen te tingujt e qetë në sfond, pa i gjykuar si të mirë apo të këqij.',
    examples: 'P.sh. frymëmarrja jote, zhurma e largët e rrugës, tik-taku ose flladi.',
    icon: <Ear className="size-5 text-sagedeep" aria-hidden="true" />,
  },
  {
    count: 2,
    sense: 'Nuhatja',
    title: '2 aroma të lehta',
    prompt:
      'Merr frymë qetësisht nga hunda dhe dallo dy aroma, sado të zbehta të jenë.',
    examples: 'P.sh. ajri i pastër, kafeja, çaji, sapuni ose aroma e rrobave.',
    icon: <Wind className="size-5 text-sagedeep" aria-hidden="true" />,
  },
  {
    count: 1,
    sense: 'Prania',
    title: '1 shije ose fjalë qetësuese',
    prompt:
      'Vëre shijen në gojë (ose pi një gllënjkë ujë) dhe thuaj me qetësi një fjali ankoruese.',
    examples: '“Jam këtu, në të tashmen. Trupi im është i sigurt dhe ky çast po kalon.”',
    icon: <HeartHandshake className="size-5 text-sagedeep" aria-hidden="true" />,
  },
];

export const GroundingExercise: React.FC = () => {
  const [stepIdx, setStepIdx] = useState(0);
  const [checkedCount, setCheckedCount] = useState(0);
  const [completed, setCompleted] = useState(false);

  const currentStep = GROUNDING_STEPS[stepIdx];

  const handleTapObservation = () => {
    if (completed) return;
    const nextChecked = checkedCount + 1;
    if (nextChecked >= currentStep.count) {
      if (stepIdx >= GROUNDING_STEPS.length - 1) {
        setCompleted(true);
        setCheckedCount(currentStep.count);
      } else {
        setStepIdx((prev) => prev + 1);
        setCheckedCount(0);
      }
      return;
    }
    setCheckedCount(nextChecked);
  };

  const handleSelectStep = (idx: number) => {
    setCompleted(false);
    setStepIdx(idx);
    setCheckedCount(0);
  };

  const handleReset = () => {
    setCompleted(false);
    setStepIdx(0);
    setCheckedCount(0);
  };

  return (
    <div
      id="ankorimi"
      className="scroll-mt-24 rounded-3xl border border-ink/10 bg-white/80 p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-xs font-medium text-sagedeep">
            Për momente paniku ose mbingarkese · Offline
          </p>
          <h3 className="mt-1 font-display text-xl font-medium tracking-tight text-ink">
            Teknika e ankorimit 5-4-3-2-1
          </h3>
        </div>
        <span className="text-xs font-medium text-inksoft tabular-nums">
          {completed ? '5 / 5 hapa' : `Hapi ${stepIdx + 1} / 5`}
        </span>
      </div>

      {/* Interactive step selector */}
      <div
        role="tablist"
        aria-label="Hapat e teknikës 5-4-3-2-1"
        className="mt-4 grid grid-cols-5 gap-1.5 rounded-xl bg-canvas/80 p-1"
      >
        {GROUNDING_STEPS.map((step, idx) => {
          const isCurrent = !completed && idx === stepIdx;
          const isDone = completed || idx < stepIdx;
          return (
            <button
              key={step.count}
              type="button"
              role="tab"
              aria-selected={isCurrent}
              onClick={() => handleSelectStep(idx)}
              className={`min-h-[40px] rounded-lg px-2 py-1.5 text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                isCurrent
                  ? 'bg-sagedeep text-canvas'
                  : isDone
                    ? 'bg-sage/25 text-sagedeep hover:bg-sage/35'
                    : 'text-inksoft hover:text-ink'
              }`}
            >
              {step.count}
            </button>
          );
        })}
      </div>

      {completed ? (
        <div className="mt-5 space-y-4">
          <div className="flex items-start gap-3">
            <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-2xl bg-sagedeep/12 text-sagedeep">
              <Check className="size-5" aria-hidden="true" />
            </span>
            <div>
              <p className="font-display text-lg font-medium text-ink">
                Tani je më i/e ankoruar në të tashmen
              </p>
              <p className="mt-1 text-sm leading-relaxed text-inksoft">
                Merr një frymë të qetë dhe vëre se trupi po stabilizohet gradualisht. Mund ta përsëritësh sa herë të kesh nevojë.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-ink/15 bg-canvas px-4 py-2 text-xs font-semibold text-ink hover:bg-white transition-colors cursor-pointer"
          >
            <RotateCcw className="size-3.5" aria-hidden="true" />
            <span>Fillo përsëri 5-4-3-2-1</span>
          </button>
        </div>
      ) : (
        <div className="mt-5 space-y-4">
          <div className="flex items-start gap-3">
            <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-2xl bg-sagedeep/10">
              {currentStep.icon}
            </span>
            <div>
              <p className="text-xs font-medium text-sagedeep">
                {currentStep.sense}
              </p>
              <h4 className="font-display text-lg font-medium text-ink leading-snug">
                {currentStep.title}
              </h4>
              <p className="mt-1.5 text-sm leading-relaxed text-inksoft">
                {currentStep.prompt}
              </p>
              <p className="mt-1.5 text-xs text-inksoft/85">
                {currentStep.examples}
              </p>
            </div>
          </div>

          {/* Interactive tactile dots for counting items in current sense */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-1.5" aria-label={`Shënuar ${checkedCount} nga ${currentStep.count}`}>
              {Array.from({length: currentStep.count}).map((_, i) => {
                const filled = i < checkedCount;
                return (
                  <span
                    key={i}
                    className={`inline-flex size-6 items-center justify-center rounded-full border text-[11px] font-semibold tabular-nums transition-colors ${
                      filled
                        ? 'border-sagedeep bg-sagedeep text-canvas'
                        : 'border-ink/20 bg-canvas text-inksoft'
                    }`}
                  >
                    {filled ? <Check className="size-3.5" aria-hidden="true" /> : i + 1}
                  </span>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleTapObservation}
                className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-sagedeep px-4 py-2 text-xs font-semibold text-canvas hover:bg-sagedeep/90 transition-colors cursor-pointer whitespace-nowrap"
              >
                {checkedCount + 1 >= currentStep.count
                  ? stepIdx >= GROUNDING_STEPS.length - 1
                    ? 'Përfundo ankorimin'
                    : 'Shëno & kalo te hapi tjetër →'
                  : `E vura re (${checkedCount + 1}/${currentStep.count})`}
              </button>

              {stepIdx > 0 && (
                <button
                  type="button"
                  onClick={handleReset}
                  aria-label="Rivendos ushtrimin 5-4-3-2-1"
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-ink/15 bg-canvas text-inksoft hover:text-ink transition-colors cursor-pointer"
                >
                  <RotateCcw className="size-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      <p className="mt-5 border-t border-ink/10 pt-3 text-xs text-inksoft">
        Nëse ndjeni rrezik akut për sigurinë tuaj, telefononi menjëherë{' '}
        <a
          href={`tel:${CLINIC_INFO.emergencyNumber}`}
          className="font-semibold text-sagedeep underline underline-offset-4 hover:text-ink"
        >
          {CLINIC_INFO.emergencyNumber}
        </a>
        .
      </p>
    </div>
  );
};
