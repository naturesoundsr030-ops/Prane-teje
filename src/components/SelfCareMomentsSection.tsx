import React, {useState} from 'react';
import {ArrowUpRight, ChevronDown, Leaf} from 'lucide-react';
import {SELF_CARE_MOMENTS} from '../data/content';

interface SelfCareMomentsSectionProps {
  onJumpToSection: (id: string) => void;
}

export function SelfCareMomentsSection({
  onJumpToSection,
}: SelfCareMomentsSectionProps) {
  const [expandedId, setExpandedId] = useState<string | null>(
    SELF_CARE_MOMENTS[0].id,
  );
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  return (
    <section
      id="kujdesi-ditor"
      className="scroll-mt-24 border-t border-ink/10 py-12 sm:py-16 space-y-8"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-3xl space-y-2">
          <p className="text-xs font-medium text-sagedeep">
            Kujdesi i përditshëm · Zakone shëruese
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-medium tracking-tight text-ink text-balance">
            Forma të thjeshta të kujdesit për shëndetin mendor
          </h2>
          <p className="text-sm sm:text-base leading-relaxed text-inksoft">
            Shëndeti emocional ushqehet çdo ditë edhe jashtë dhomës së terapisë
            — përmes frymëmarrjes, lëvizjes në natyrë, krijimtarisë, reflektimit
            dhe lidhjes së sinqertë me njerëzit e dashur.
          </p>
        </div>
        <span className="text-xs font-medium text-inksoft tabular-nums">
          01 — 05
        </span>
      </div>

      {/* 6-column editorial Bento grid: 2 featured cards on top, 3 balanced cards below */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-5">
        {SELF_CARE_MOMENTS.map((item, idx) => {
          const isTopRow = idx < 2;
          const isOpen = expandedId === item.id;
          const hasFailed = Boolean(failedImages[item.id]);

          return (
            <article
              key={item.id}
              className={`group flex flex-col justify-between overflow-hidden rounded-3xl border border-ink/10 bg-white/80 ${
                isTopRow
                  ? 'lg:col-span-3'
                  : 'lg:col-span-2 md:last:col-span-2 lg:last:col-span-2'
              }`}
            >
              <div>
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-blush/35">
                  {!hasFailed ? (
                    <img
                      src={item.imageSrc}
                      alt={item.imageAlt}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({
                          ...prev,
                          [item.id]: true,
                        }))
                      }
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-sage/30 via-canvas to-blush/40 p-6 text-center">
                      <Leaf
                        className="size-7 text-sagedeep/75"
                        aria-hidden="true"
                      />
                      <span className="mt-2 font-display text-lg font-medium text-sagedeep">
                        {item.title}
                      </span>
                    </div>
                  )}
                </div>

                <div className="p-5 sm:p-6 space-y-2.5">
                  <div className="flex flex-wrap items-center gap-1.5 text-xs text-inksoft">
                    <span className="font-semibold text-sagedeep tabular-nums">
                      {item.number}. {item.category}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{item.duration}</span>
                  </div>

                  <h3 className="font-display text-xl sm:text-2xl font-medium tracking-tight text-ink">
                    {item.title}
                  </h3>

                  <p className="text-sm leading-relaxed text-inksoft">
                    {item.summary}
                  </p>
                </div>
              </div>

              <div className="px-5 sm:px-6 pb-5 sm:pb-6 pt-1 space-y-3">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setExpandedId(isOpen ? null : item.id)}
                  className="inline-flex min-h-[44px] w-full items-center justify-between gap-2 rounded-xl border border-ink/10 bg-canvas/70 px-4 py-2 text-left text-xs font-semibold text-ink hover:bg-canvas transition-colors cursor-pointer"
                >
                  <span>Si ta nis sot në 5 minuta</span>
                  <ChevronDown
                    className={`size-4 shrink-0 text-sagedeep transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {isOpen && (
                  <div className="border-t border-ink/10 pt-3 space-y-2">
                    <p className="text-xs sm:text-sm leading-relaxed text-inksoft">
                      {item.microStep}
                    </p>
                    {item.targetSectionId && item.targetLabel && (
                      <button
                        type="button"
                        onClick={() => onJumpToSection(item.targetSectionId!)}
                        className="inline-flex min-h-[36px] items-center gap-1 text-xs font-semibold text-sagedeep underline underline-offset-4 hover:text-ink transition-colors cursor-pointer"
                      >
                        <span>{item.targetLabel}</span>
                        <ArrowUpRight className="size-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
