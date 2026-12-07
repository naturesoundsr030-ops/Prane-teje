import React, {useState} from 'react';
import {ChevronDown, MapPin, MessageCircle} from 'lucide-react';
import {CLINIC_INFO, FAQ_ITEMS} from '../data/content';

export const FAQSection: React.FC = () => {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0].id);

  return (
    <section
      id="faq"
      className="scroll-mt-24 border-t border-ink/10 py-12 sm:py-16"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        <div className="lg:col-span-5 space-y-5">
          <div>
            <p className="text-xs font-medium text-sagedeep">
              Informacion praktik &amp; tarifat
            </p>
            <h2 className="mt-1 font-display text-3xl font-medium tracking-tight text-ink text-balance">
              Pyetjet e shpeshta
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-inksoft">
              Gjithçka që duhet të dini për seancat në zyrë në Tiranë,
              takimet online, pagesat dhe konfidencialitetin.
            </p>
          </div>

          <div className="rounded-3xl border border-ink/10 bg-white/75 p-6 space-y-4">
            <div className="flex items-start gap-3">
              <MapPin
                className="mt-0.5 size-5 shrink-0 text-sagedeep"
                aria-hidden="true"
              />
              <div>
                <p className="text-sm font-semibold text-ink">
                  Zyra në {CLINIC_INFO.officeCity}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-inksoft">
                  {CLINIC_INFO.officeArea}
                </p>
                <a
                  href={CLINIC_INFO.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-block text-xs font-semibold text-sagedeep underline underline-offset-4 hover:text-ink"
                >
                  Shiko zonën në Google Maps →
                </a>
              </div>
            </div>

            <div className="border-t border-ink/10 pt-4">
              <p className="text-xs font-medium text-inksoft">
                Preferoni të pyesni shpejt në telefon?
              </p>
              <a
                href={CLINIC_INFO.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2.5 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-sagedeep px-4 py-2.5 text-sm font-semibold text-canvas hover:bg-sagedeep/90 transition-colors"
              >
                <MessageCircle className="size-4" aria-hidden="true" />
                <span>Shkruaj në WhatsApp</span>
              </a>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-3">
          {FAQ_ITEMS.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div
                key={item.id}
                className="rounded-3xl border border-ink/10 bg-white/75 overflow-hidden"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                  className="flex w-full min-h-[60px] items-center justify-between gap-4 p-5 sm:p-6 text-left cursor-pointer hover:bg-white/60 transition-colors"
                >
                  <span className="font-display text-lg sm:text-xl font-medium tracking-tight text-ink">
                    {item.question}
                  </span>
                  <ChevronDown
                    className={`size-5 shrink-0 text-sagedeep transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-ink/10 px-5 sm:px-6 pb-5 pt-4">
                    <p className="text-sm leading-relaxed text-inksoft">
                      {item.answer}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
