import React, {useEffect, useState} from 'react';
import {Pause, Play, RotateCcw} from 'lucide-react';

type Phase = 'inhale' | 'hold' | 'exhale';

const PHASE_CONFIG: Record<
  Phase,
  {label: string; duration: number; next: Phase; hint: string}
> = {
  inhale: {
    label: 'Merr frymë nga hunda',
    duration: 4,
    next: 'hold',
    hint: 'Ngadalë dhe butësisht',
  },
  hold: {
    label: 'Mbaje frymën',
    duration: 7,
    next: 'exhale',
    hint: 'Lësho supet poshtë',
  },
  exhale: {
    label: 'Nxirre nga goja',
    duration: 8,
    next: 'inhale',
    hint: 'Qetësisht dhe plotësisht',
  },
};

export const BreathingExercise: React.FC = () => {
  const [running, setRunning] = useState(false);
  const [phase, setPhase] = useState<Phase>('inhale');
  const [secondsLeft, setSecondsLeft] = useState(4);
  const [cycle, setCycle] = useState(1);

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev > 1) return prev - 1;
        const currentConfig = PHASE_CONFIG[phase];
        const nextPhase = currentConfig.next;
        if (phase === 'exhale') {
          setCycle((c) => (c >= 4 ? 1 : c + 1));
        }
        setPhase(nextPhase);
        return PHASE_CONFIG[nextPhase].duration;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [running, phase]);

  const handleReset = () => {
    setRunning(false);
    setPhase('inhale');
    setSecondsLeft(4);
    setCycle(1);
  };

  const config = PHASE_CONFIG[phase];
  const scaleClass =
    !running
      ? 'scale-100'
      : phase === 'inhale'
        ? 'scale-110'
        : phase === 'hold'
          ? 'scale-110'
          : 'scale-95';

  return (
    <div className="rounded-3xl border border-ink/10 bg-white/75 p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-medium text-sagedeep">
            Ushtrim i menjëhershëm · Offline
          </p>
          <h3 className="mt-1 font-display text-xl font-medium tracking-tight text-ink">
            Frymëmarrja 4-7-8
          </h3>
        </div>
        <span className="text-xs font-medium text-inksoft tabular-nums">
          Cikli {cycle} / 4
        </span>
      </div>

      <div className="mt-6 flex flex-col sm:flex-row items-center gap-6">
        <div className="relative flex size-32 shrink-0 items-center justify-center">
          <div
            className={`absolute inset-0 rounded-full bg-sage/30 transition-transform duration-1000 ease-out ${scaleClass}`}
            aria-hidden="true"
          />
          <div className="relative flex size-24 flex-col items-center justify-center rounded-full border border-sagedeep/25 bg-canvas">
            <span className="font-display text-3xl font-semibold text-sagedeep tabular-nums">
              {secondsLeft}s
            </span>
          </div>
        </div>

        <div className="flex-1 text-center sm:text-left">
          <p className="font-display text-lg font-medium text-ink">
            {running ? config.label : 'Gati për të filluar'}
          </p>
          <p className="mt-1 text-sm text-inksoft">
            {running
              ? config.hint
              : '4 sekonda frymëmarrje · 7 sekonda mbajtje · 8 sekonda nxjerrje.'}
          </p>

          <div className="mt-4 flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
            <button
              type="button"
              onClick={() => setRunning((r) => !r)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-sagedeep px-4 py-2 text-sm font-medium text-canvas hover:bg-sagedeep/90 transition-colors cursor-pointer"
            >
              {running ? (
                <>
                  <Pause className="size-4" aria-hidden="true" />
                  <span>Ndalo</span>
                </>
              ) : (
                <>
                  <Play className="size-4" aria-hidden="true" />
                  <span>Fillo ushtrimin</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-ink/15 bg-canvas px-3.5 py-2 text-sm font-medium text-inksoft hover:text-ink transition-colors cursor-pointer"
            >
              <RotateCcw className="size-4" aria-hidden="true" />
              <span>Rivendos</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
