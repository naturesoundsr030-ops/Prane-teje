import React, {useState} from 'react';
import {Download, Share, Smartphone, X} from 'lucide-react';
import {usePWAInstall} from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'header' | 'card';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'header',
}) => {
  const {isInstallable, isInstalled, isIOS, isAndroid, install} =
    usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (!accepted) return;
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={
          variant === 'header'
            ? 'inline-flex items-center gap-2 rounded-xl bg-sagedeep px-4 py-2.5 text-sm font-medium text-canvas transition-colors hover:bg-sagedeep/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sagedeep whitespace-nowrap shrink-0 cursor-pointer'
            : 'inline-flex items-center justify-center gap-2 rounded-xl border border-sagedeep/25 bg-white/80 px-4 py-2.5 text-sm font-semibold text-sagedeep transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sagedeep whitespace-nowrap shrink-0 cursor-pointer'
        }
      >
        <Download className="size-4 shrink-0" aria-hidden="true" />
        <span>Instalo aplikacionin</span>
      </button>

      {showGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="install-guide-title"
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-ink/45 backdrop-blur-sm p-4"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-md rounded-3xl border border-ink/10 bg-canvas p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-sagedeep">
                  Aplikacioni në pajisjen tuaj
                </p>
                <h3
                  id="install-guide-title"
                  className="mt-1 font-display text-2xl font-semibold tracking-tight text-ink"
                >
                  Instalo Pranë Teje
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Mbyll dritaren"
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-inksoft hover:bg-ink/5 hover:text-ink transition-colors cursor-pointer"
              >
                <X className="size-5" />
              </button>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-inksoft">
              Ruajeni “Pranë Teje” në ekranin kryesor për qasje të shpejtë,
              ekran të plotë dhe ushtrime të disponueshme edhe pa internet.
            </p>

            {isIOS ? (
              <ol className="mt-5 space-y-3 rounded-2xl border border-ink/10 bg-white/60 p-4 text-sm text-ink">
                <li className="flex items-start gap-3">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-lg bg-sagedeep/15 text-xs font-semibold text-sagedeep tabular-nums">
                    1
                  </span>
                  <span>
                    Prekni butonin{' '}
                    <strong className="inline-flex items-center gap-1 font-semibold">
                      Share <Share className="size-3.5 inline" />
                    </strong>{' '}
                    në shiritin e poshtëm ose të sipërm të Safari-t.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-lg bg-sagedeep/15 text-xs font-semibold text-sagedeep tabular-nums">
                    2
                  </span>
                  <span>
                    Rrëshqitni poshtë dhe zgjidhni{' '}
                    <strong className="font-semibold">
                      Add to Home Screen (Shto në ekranin kryesor)
                    </strong>
                    .
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-lg bg-sagedeep/15 text-xs font-semibold text-sagedeep tabular-nums">
                    3
                  </span>
                  <span>
                    Konfirmoni me <strong className="font-semibold">Add</strong>{' '}
                    për ta hapur si aplikacion të pavarur.
                  </span>
                </li>
              </ol>
            ) : isAndroid ? (
              <ol className="mt-5 space-y-3 rounded-2xl border border-ink/10 bg-white/60 p-4 text-sm text-ink">
                <li className="flex items-start gap-3">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-lg bg-sagedeep/15 text-xs font-semibold text-sagedeep tabular-nums">
                    1
                  </span>
                  <span>
                    Hapni menynë e shfletuesit Chrome (tre pikat{' '}
                    <strong className="font-semibold">⋮</strong> lart djathtas).
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-lg bg-sagedeep/15 text-xs font-semibold text-sagedeep tabular-nums">
                    2
                  </span>
                  <span>
                    Zgjidhni{' '}
                    <strong className="font-semibold">
                      Install app / Add to Home screen
                    </strong>
                    .
                  </span>
                </li>
              </ol>
            ) : (
              <div className="mt-5 space-y-3 rounded-2xl border border-ink/10 bg-white/60 p-4 text-sm text-ink">
                <div className="flex items-start gap-3">
                  <Smartphone
                    className="mt-0.5 size-5 shrink-0 text-sagedeep"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-semibold">
                      Në kompjuter (Chrome / Edge)
                    </p>
                    <p className="mt-1 text-inksoft">
                      Klikoni ikonën e instalimit në anën e djathtë të shiritit
                      të adresës ose hapni menynë e shfletuesit dhe zgjidhni{' '}
                      <strong className="text-ink">
                        Install “Pranë Teje”
                      </strong>
                      .
                    </p>
                  </div>
                </div>
                <div className="border-t border-ink/10 pt-3 text-xs text-inksoft">
                  Në telefon (iOS Safari): prekni <strong>Share</strong> →{' '}
                  <strong>Add to Home Screen</strong>.
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 w-full min-h-[44px] rounded-xl bg-sagedeep px-4 py-2.5 text-sm font-semibold text-canvas hover:bg-sagedeep/90 transition-colors cursor-pointer"
            >
              E kuptova
            </button>
          </div>
        </div>
      )}
    </>
  );
};
