import React, {useCallback, useEffect, useRef, useState} from 'react';
import {Pause, Play, RotateCcw, Volume2, VolumeX} from 'lucide-react';

type ExerciseMode = '478' | 'box' | 'meditation' | 'bodyscan';
type BreathPhase = 'inhale' | 'hold1' | 'exhale' | 'hold2';

interface PhaseStep {
  label: string;
  duration: number;
  hint: string;
  scaleClass: string;
  toneHz: number;
}

const BREATH_MODES: Record<
  '478' | 'box',
  {
    title: string;
    subtitle: string;
    summary: string;
    totalCycles: number;
    sequence: BreathPhase[];
    steps: Partial<Record<BreathPhase, PhaseStep>>;
  }
> = {
  '478': {
    title: 'Frymëmarrja 4-7-8',
    subtitle: 'Qetësim i thellë kundër ankthit',
    summary: '4s merr frymë · 7s mbaje butësisht · 8s nxirre ngadalë.',
    totalCycles: 4,
    sequence: ['inhale', 'hold1', 'exhale'],
    steps: {
      inhale: {
        label: 'Merr frymë nga hunda',
        duration: 4,
        hint: 'Ngadalë, sikur nuhat një lule të freskët',
        scaleClass: 'scale-115',
        toneHz: 396,
      },
      hold1: {
        label: 'Mbaje frymën butësisht',
        duration: 7,
        hint: 'Lësho supet dhe nofullën të çlodhen',
        scaleClass: 'scale-115',
        toneHz: 432,
      },
      exhale: {
        label: 'Nxirre ngadalë nga goja',
        duration: 8,
        hint: 'Lëre çdo tension të ikë bashkë me ajrin',
        scaleClass: 'scale-90',
        toneHz: 320,
      },
    },
  },
  box: {
    title: 'Frymëmarrja në kuti',
    subtitle: 'Ekuilibër dhe përqendrim (4-4-4-4)',
    summary: '4s merr frymë · 4s mbaje · 4s nxirre · 4s pusho.',
    totalCycles: 4,
    sequence: ['inhale', 'hold1', 'exhale', 'hold2'],
    steps: {
      inhale: {
        label: 'Merr frymë qetësisht',
        duration: 4,
        hint: 'Mbush gjoksin dhe barkun me ritëm të shtruar',
        scaleClass: 'scale-115',
        toneHz: 396,
      },
      hold1: {
        label: 'Mbaje për pak çaste',
        duration: 4,
        hint: 'Qëndro i pranishëm në këtë sekondë të qetë',
        scaleClass: 'scale-115',
        toneHz: 432,
      },
      exhale: {
        label: 'Nxirre ajrin ngadalë',
        duration: 4,
        hint: 'Zbraze frymën pa nxitim',
        scaleClass: 'scale-90',
        toneHz: 342,
      },
      hold2: {
        label: 'Pusho në qetësi',
        duration: 4,
        hint: 'Ndiej peshën e trupit dhe tokën poshtë teje',
        scaleClass: 'scale-90',
        toneHz: 285,
      },
    },
  },
};

const GUIDED_SEQUENCES: Record<
  'meditation' | 'bodyscan',
  {
    title: string;
    idleTitle: string;
    idleSummary: string;
    steps: ReadonlyArray<{
      duration: number;
      title: string;
      prompt: string;
      toneHz: number;
    }>;
  }
> = {
  meditation: {
    title: 'Meditim i qetë vizual (2.5 min)',
    idleTitle: 'Meditim i qetë në shqip (pa zë)',
    idleSummary:
      '7 hapa reflektimi me tekst në shqip të pastër dhe ritëm vizual çlodhës.',
    steps: [
      {
        duration: 18,
        title: 'Gjej një pozicion të rehatshëm',
        prompt:
          'Ulu me shpinë të mbështetur dhe lëri duart të pushojnë lirshëm. Nuk ke asgjë për të rregulluar tani.',
        toneHz: 396,
      },
      {
        duration: 20,
        title: 'Lësho tensionin e trupit',
        prompt:
          'Vëre ballin, nofullën dhe supet. Me çdo nxjerrje fryme, lejoji të zbuten pak më shumë.',
        toneHz: 342,
      },
      {
        duration: 22,
        title: 'Ankorohu në të tashmen',
        prompt:
          'Ndiej kontaktin e këmbëve me dyshemenë ose të trupit me karrigen. Ti je këtu, në një hapësirë të sigurt.',
        toneHz: 432,
      },
      {
        duration: 22,
        title: 'Vëre ritmin e frymës',
        prompt:
          'Mos u përpiq ta kontrollosh frymëmarrjen. Thjesht ndiqe si vjen dhe si shkon, si një dallgë e qetë.',
        toneHz: 396,
      },
      {
        duration: 24,
        title: 'Prano mendimet pa gjykim',
        prompt:
          'Nëse mendja endet te detyrat apo shqetësimet, vëreje me mirësi dhe lëri të kalojnë si re të lehta në qiell.',
        toneHz: 342,
      },
      {
        duration: 22,
        title: 'Një fjalë e butë për veten',
        prompt:
          'Thuaji vetes me qetësi: “Po bëj aq sa mundem sot, dhe kjo mjafton për këtë moment.”',
        toneHz: 432,
      },
      {
        duration: 20,
        title: 'Rikthimi i qetë',
        prompt:
          'Merr një frymë pak më të thellë, lëviz butësisht gishtat dhe sill këtë qetësi me vete në ditën tënde.',
        toneHz: 528,
      },
    ],
  },
  bodyscan: {
    title: 'Skanimi i trupit · Çlirim stresi (2 min)',
    idleTitle: 'Relaksim nga koka te këmbët (pa zë)',
    idleSummary:
      '6 hapa të udhëhequr për të zbutur ngurtësimin e muskujve pas një dite të lodhshme.',
    steps: [
      {
        duration: 18,
        title: 'Balli dhe sytë',
        prompt:
          'Zbut hapësirën mes vetullave dhe mbylli sytë butësisht ose mbaji të ulur poshtë, pa fokus të fortë.',
        toneHz: 396,
      },
      {
        duration: 20,
        title: 'Nofulla dhe qafa',
        prompt:
          'Ndaj pak dhëmbët nga njëri-tjetri, lëre gjuhën të bjerë lirshëm dhe çliro tensionin e qafës.',
        toneHz: 342,
      },
      {
        duration: 20,
        title: 'Supet dhe krahët',
        prompt:
          'Lëri supet të bien poshtë larg veshëve. Ndiej peshën e ngrohtë të duarve mbi prehër.',
        toneHz: 432,
      },
      {
        duration: 20,
        title: 'Gjoksi dhe barku',
        prompt:
          'Lejoje barkun të zgjerohet lirisht me çdo frymëmarrje, sikur gjoksi po hapet dhe po merr hapësirë.',
        toneHz: 396,
      },
      {
        duration: 20,
        title: 'Këmbët dhe shputat',
        prompt:
          'Vëre rëndesën e kofshëve, gjunjëve dhe kontaktin e shputave me dyshemenë që të mban të sigurt.',
        toneHz: 342,
      },
      {
        duration: 18,
        title: 'Gjithë trupi së bashku',
        prompt:
          'Ndiej gjithë trupin si një tërësi të qetë, më të lehtë dhe gati për të pushuar.',
        toneHz: 528,
      },
    ],
  },
};

export const BreathingExercise: React.FC = () => {
  const [mode, setMode] = useState<ExerciseMode>('478');
  const [running, setRunning] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [cycle, setCycle] = useState(1);
  const [guidedStepIdx, setGuidedStepIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(4);
  const [completedNotice, setCompletedNotice] = useState(false);

  const audioCtxRef = useRef<AudioContext | null>(null);

  const playSoftChime = useCallback(
    (freq: number) => {
      if (!soundEnabled || typeof window === 'undefined') return;
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as {webkitAudioContext?: typeof AudioContext})
            .webkitAudioContext;
        if (!AudioCtx) return;
        if (!audioCtxRef.current) {
          audioCtxRef.current = new AudioCtx();
        }
        const ctx = audioCtxRef.current;
        if (ctx.state === 'suspended') {
          void ctx.resume();
        }

        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.045, now + 0.12);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.35);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 1.4);
      } catch {
        // Ignore Web Audio restrictions cleanly
      }
    },
    [soundEnabled],
  );

  const resetForMode = (nextMode: ExerciseMode) => {
    setMode(nextMode);
    setRunning(false);
    setCompletedNotice(false);
    setPhaseIdx(0);
    setCycle(1);
    setGuidedStepIdx(0);
    if (nextMode === 'meditation' || nextMode === 'bodyscan') {
      setSecondsLeft(GUIDED_SEQUENCES[nextMode].steps[0].duration);
    } else {
      const firstPhase = BREATH_MODES[nextMode].sequence[0];
      setSecondsLeft(BREATH_MODES[nextMode].steps[firstPhase]?.duration ?? 4);
    }
  };

  useEffect(() => {
    if (!running) return;

    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev > 1) return prev - 1;

        if (mode === 'meditation' || mode === 'bodyscan') {
          const seq = GUIDED_SEQUENCES[mode].steps;
          const nextStep = guidedStepIdx + 1;
          if (nextStep >= seq.length) {
            setRunning(false);
            setCompletedNotice(true);
            setGuidedStepIdx(0);
            playSoftChime(528);
            return seq[0].duration;
          }
          setGuidedStepIdx(nextStep);
          playSoftChime(seq[nextStep].toneHz);
          return seq[nextStep].duration;
        }

        const cfg = BREATH_MODES[mode];
        const nextPhaseIdx = (phaseIdx + 1) % cfg.sequence.length;
        if (nextPhaseIdx === 0) {
          if (cycle >= cfg.totalCycles) {
            setRunning(false);
            setCompletedNotice(true);
            setPhaseIdx(0);
            setCycle(1);
            playSoftChime(528);
            return cfg.steps[cfg.sequence[0]]?.duration ?? 4;
          }
          setCycle((c) => c + 1);
        }
        const nextPhaseKey = cfg.sequence[nextPhaseIdx];
        const nextDuration = cfg.steps[nextPhaseKey]?.duration ?? 4;
        setPhaseIdx(nextPhaseIdx);
        playSoftChime(cfg.steps[nextPhaseKey]?.toneHz ?? 396);
        return nextDuration;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [running, mode, phaseIdx, cycle, guidedStepIdx, playSoftChime]);

  const handleToggleRun = () => {
    if (!running) {
      setCompletedNotice(false);
      const initialHz =
        mode === 'meditation' || mode === 'bodyscan'
          ? GUIDED_SEQUENCES[mode].steps[guidedStepIdx].toneHz
          : (BREATH_MODES[mode].steps[BREATH_MODES[mode].sequence[phaseIdx]]
              ?.toneHz ?? 396);
      playSoftChime(initialHz);
    }
    setRunning((r) => !r);
  };

  const isGuided = mode === 'meditation' || mode === 'bodyscan';
  const activeBreathStep = !isGuided
    ? BREATH_MODES[mode].steps[BREATH_MODES[mode].sequence[phaseIdx]]
    : undefined;
  const activeGuided = isGuided ? GUIDED_SEQUENCES[mode] : undefined;
  const activeGuidedStep = activeGuided
    ? activeGuided.steps[guidedStepIdx]
    : undefined;

  const orbScaleClass = !running
    ? 'scale-100'
    : isGuided
      ? secondsLeft % 8 < 4
        ? 'scale-110'
        : 'scale-95'
      : (activeBreathStep?.scaleClass ?? 'scale-100');

  return (
    <div className="rounded-3xl border border-ink/10 bg-white/80 p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-medium text-sagedeep">
            Qetësim i udhëhequr · Pa narracion · Offline
          </p>
          <h3 className="mt-1 font-display text-xl font-medium tracking-tight text-ink">
            {activeGuided ? activeGuided.title : BREATH_MODES[mode as '478' | 'box'].title}
          </h3>
        </div>

        <button
          type="button"
          onClick={() => setSoundEnabled((s) => !s)}
          aria-pressed={soundEnabled}
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-ink/12 bg-canvas/70 px-3 py-1.5 text-xs font-medium text-inksoft hover:bg-white hover:text-ink transition-colors cursor-pointer whitespace-nowrap"
        >
          {soundEnabled ? (
            <>
              <Volume2 className="size-3.5 text-sagedeep" aria-hidden="true" />
              <span>Tingull i butë</span>
            </>
          ) : (
            <>
              <VolumeX className="size-3.5" aria-hidden="true" />
              <span>Pa tingull</span>
            </>
          )}
        </button>
      </div>

      {/* Mode Switcher */}
      <div
        role="tablist"
        aria-label="Zgjidhni ushtrimin e qetësimit"
        className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-1.5 rounded-xl bg-canvas/80 p-1"
      >
        {(
          [
            {key: '478', label: '4-7-8'},
            {key: 'box', label: 'Në kuti'},
            {key: 'meditation', label: 'Meditim'},
            {key: 'bodyscan', label: 'Skanim trupi'},
          ] as const
        ).map((item) => {
          const active = mode === item.key;
          return (
            <button
              key={item.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => resetForMode(item.key)}
              className={`min-h-[38px] rounded-lg px-2 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-sagedeep text-canvas'
                  : 'text-inksoft hover:text-ink'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Visual Orb + Guided Albanian Prompts */}
      <div className="mt-6 flex flex-col sm:flex-row items-center gap-6">
        <div className="relative flex size-32 shrink-0 items-center justify-center">
          <div
            className={`absolute inset-0 rounded-full bg-sage/25 transition-transform duration-1000 ease-in-out ${orbScaleClass}`}
            aria-hidden="true"
          />
          <div
            className={`absolute inset-2 rounded-full bg-sage/25 transition-transform duration-1000 ease-in-out ${orbScaleClass}`}
            aria-hidden="true"
          />
          <div className="relative flex size-22 flex-col items-center justify-center rounded-full border border-sagedeep/25 bg-canvas">
            <span className="font-display text-2xl font-semibold text-sagedeep tabular-nums">
              {secondsLeft}s
            </span>
            <span className="text-[11px] font-medium text-inksoft tabular-nums">
              {activeGuided
                ? `${guidedStepIdx + 1}/${activeGuided.steps.length}`
                : `${cycle}/${BREATH_MODES[mode as '478' | 'box'].totalCycles}`}
            </span>
          </div>
        </div>

        <div className="flex-1 text-center sm:text-left">
          <p className="font-display text-lg font-medium text-ink leading-snug">
            {completedNotice
              ? 'Sesioni përfundoi me qetësi'
              : running
                ? activeGuidedStep
                  ? activeGuidedStep.title
                  : activeBreathStep?.label
                : activeGuided
                  ? activeGuided.idleTitle
                  : BREATH_MODES[mode as '478' | 'box'].subtitle}
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-inksoft">
            {completedNotice
              ? 'Merrni një çast për të ndjerë ndryshimin në trup dhe frymëmarrje.'
              : running
                ? activeGuidedStep
                  ? activeGuidedStep.prompt
                  : activeBreathStep?.hint
                : activeGuided
                  ? activeGuided.idleSummary
                  : BREATH_MODES[mode as '478' | 'box'].summary}
          </p>

          <div className="mt-4 flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
            <button
              type="button"
              onClick={handleToggleRun}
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
                  <span>
                    {completedNotice
                      ? 'Fillo përsëri'
                      : isGuided
                        ? 'Fillo sesionin'
                        : 'Fillo ushtrimin'}
                  </span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => resetForMode(mode)}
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
