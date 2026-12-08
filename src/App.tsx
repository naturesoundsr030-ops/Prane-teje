import React, {useEffect, useState} from 'react';
import {doc, onSnapshot} from 'firebase/firestore';
import {
  CalendarCheck,
  Check,
  ChevronDown,
  ClipboardCheck,
  Home,
  MapPin,
  MessageCircle,
  MessageSquareHeart,
  ShieldCheck,
} from 'lucide-react';
import {AdminDashboardView} from './components/AdminDashboardView';
import {BookingSection} from './components/BookingSection';
import {BreathingExercise} from './components/BreathingExercise';
import {DigitalProductsSection} from './components/DigitalProductsSection';
import {FAQSection} from './components/FAQSection';
import {GratitudeJournal} from './components/GratitudeJournal';
import {GroundingExercise} from './components/GroundingExercise';
import {OfflineIndicator} from './components/OfflineIndicator';
import {PWAInstallButton} from './components/PWAInstallButton';
import {PrivateMessagesView} from './components/PrivateMessagesView';
import {SelfAssessmentSection} from './components/SelfAssessmentSection';
import {SelfCareMomentsSection} from './components/SelfCareMomentsSection';
import {useAuth} from './context/AuthContext';
import {
  BookingFormat,
  CLIENT_PILLARS,
  CLINIC_INFO,
  GROWTH_GUIDES,
  PSYCHOLOGICAL_ASSESSMENT_SERVICE,
  SERVICES,
  ServiceType,
  THERAPIST_PROFILE,
} from './data/content';
import {usePWAInstall} from './hooks/usePWAInstall';
import {db} from './lib/firebase';

type AppView = 'home' | 'messages' | 'admin';

export default function App() {
  const [view, setView] = useState<AppView>('home');
  const [openGuideId, setOpenGuideId] = useState<string | null>(
    GROWTH_GUIDES[0].id,
  );
  const [bookingPrefill, setBookingPrefill] = useState('');
  const [bookingFormatPrefill, setBookingFormatPrefill] = useState<
    BookingFormat | undefined
  >(undefined);
  const [bookingServicePrefill, setBookingServicePrefill] = useState<
    ServiceType | undefined
  >(undefined);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [stillnessImgFailed, setStillnessImgFailed] = useState(false);

  const {isInstalled} = usePWAInstall();
  const {user, authReady, isAdmin} = useAuth();
  const [hasUnreadReply, setHasUnreadReply] = useState(false);

  useEffect(() => {
    if (!authReady || !user?.uid || !user.emailVerified || isAdmin) {
      setHasUnreadReply(false);
      return;
    }

    const unsub = onSnapshot(
      doc(db, 'conversations', user.uid),
      (snap) => {
        setHasUnreadReply(snap.exists() && snap.data().unreadForClient === true);
      },
      () => {
        setHasUnreadReply(false);
      },
    );
    return unsub;
  }, [authReady, user?.uid, user?.emailVerified, isAdmin]);

  const scrollToSection = (id: string) => {
    if (view !== 'home') {
      setView('home');
      window.setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({behavior: 'smooth'});
      }, 60);
      return;
    }
    document.getElementById(id)?.scrollIntoView({behavior: 'smooth'});
  };

  const handleSelectBookingTopic = (topic: string) => {
    setBookingPrefill(topic);
    scrollToSection('rezervo');
  };

  const handleSelectServiceFormat = (
    fmt: BookingFormat,
    srvType: ServiceType = 'Seancë terapie',
  ) => {
    setBookingServicePrefill(srvType);
    setBookingFormatPrefill(fmt);
    scrollToSection('rezervo');
  };

  return (
    <div className="min-h-screen bg-canvas font-body text-ink selection:bg-sage/40 pb-20 md:pb-0">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 border-b border-ink/10 bg-canvas/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 sm:h-16 max-w-6xl items-center justify-between gap-4 sm:gap-8 px-4 sm:px-6">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => {
              setView('home');
              window.scrollTo({top: 0, behavior: 'smooth'});
            }}
            className="font-display text-lg sm:text-xl font-semibold tracking-tight text-ink whitespace-nowrap shrink-0 cursor-pointer"
          >
            Pranë Teje
          </button>

          {/* Zone 2: 5 concise single-line navigation links */}
          <nav
            aria-label="Navigimi kryesor"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-inksoft"
          >
            <button
              type="button"
              onClick={() => scrollToSection('sherbime')}
              className="hover:text-ink hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Shërbimet
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('vleresim')}
              className="hover:text-ink hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Vetëvlerësimi
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('produkte-digjitale')}
              className="hover:text-ink hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Libra PDF
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('rezervo')}
              className="hover:text-ink hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Rezervo
            </button>
            <button
              type="button"
              onClick={() => setView('messages')}
              className={`inline-flex items-center gap-1.5 hover:text-ink hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                view === 'messages' ? 'text-sagedeep underline' : ''
              }`}
            >
              <span>Mesazhet</span>
              {hasUnreadReply && (
                <span
                  aria-label="Mesazh i ri"
                  className="size-2 rounded-full bg-sagedeep"
                />
              )}
            </button>
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center shrink-0">
            {isInstalled ? (
              <button
                type="button"
                onClick={() => scrollToSection('rezervo')}
                className="inline-flex items-center rounded-xl bg-sagedeep px-4 py-2 text-sm font-medium text-canvas hover:bg-sagedeep/90 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Rezervo takim
              </button>
            ) : (
              <PWAInstallButton variant="header" />
            )}
          </div>
        </div>
      </header>

      {view === 'admin' ? (
        <main>
          <AdminDashboardView onBackHome={() => setView('home')} />
        </main>
      ) : view === 'messages' ? (
        <main>
          <PrivateMessagesView
            onBackHome={() => setView('home')}
            onOpenAdmin={() => setView('admin')}
          />
        </main>
      ) : (
        <main className="mx-auto max-w-6xl px-4 sm:px-6">
          {/* Hero Section */}
          <section className="py-8 sm:py-14">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-between rounded-3xl border border-ink/10 bg-white/75 p-6 sm:p-10">
                <div>
                  <div className="flex items-center gap-3.5">
                    <img
                      src="/assets/aistudio/Screenshot_2026_1204_161527_8598400d.jpg"
                      alt="Dr. Ermira Hoxha, psikologe klinike e licencuar"
                      referrerPolicy="no-referrer"
                      className="size-14 shrink-0 rounded-full border border-ink/10 object-cover object-top"
                    />
                    <div>
                      <p className="text-sm font-semibold text-ink">
                        Dr. Ermira Hoxha
                      </p>
                      <p className="text-xs font-medium text-sagedeep">
                        Psikologe klinike · Mbi 15 vite përvojë · Terapi eklektike &amp; EMDR
                      </p>
                    </div>
                  </div>
                  <h1 className="mt-5 font-display text-[clamp(2.25rem,4vw,3.5rem)] font-medium leading-[1.06] tracking-tight text-ink text-balance">
                    Hap i sigurt drejt vetes.
                  </h1>
                  <p className="mt-4 max-w-xl text-base leading-relaxed text-inksoft">
                    Vlerësim psikologjik dhe terapi eklektike e përshtatur
                    sipas nevojave tuaja — në zyrë në Tiranë, online me video
                    dhe me chat, përfshirë terapinë EMDR për traumat.
                  </p>
                </div>

                <div className="mt-8 space-y-4">
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => scrollToSection('rezervo')}
                      className="min-h-[48px] rounded-2xl bg-sagedeep px-6 py-3 text-sm font-semibold text-canvas hover:bg-sagedeep/90 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Rezervo një takim
                    </button>
                    <a
                      href={CLINIC_INFO.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl border border-sagedeep/25 bg-canvas/80 px-5 py-3 text-sm font-semibold text-sagedeep hover:bg-white transition-colors whitespace-nowrap shrink-0"
                    >
                      <MessageCircle className="size-4" aria-hidden="true" />
                      <span>WhatsApp</span>
                    </a>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-2 text-xs text-inksoft">
                    <a
                      href={CLINIC_INFO.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 hover:text-ink underline underline-offset-4"
                    >
                      <MapPin className="size-3.5" aria-hidden="true" />
                      <span>Tiranë</span>
                    </a>
                    <span aria-hidden="true">·</span>
                    <button
                      type="button"
                      onClick={() => scrollToSection('vleresim')}
                      className="font-medium text-sagedeep underline underline-offset-4 hover:text-ink cursor-pointer"
                    >
                      Testi i shpejtë
                    </button>
                    <span aria-hidden="true">·</span>
                    <button
                      type="button"
                      onClick={() => scrollToSection('ankorimi')}
                      className="font-medium text-sagedeep underline underline-offset-4 hover:text-ink cursor-pointer"
                    >
                      Qetësim 5-4-3-2-1
                    </button>
                    <span aria-hidden="true">·</span>
                    <button
                      type="button"
                      onClick={() => setView('messages')}
                      className="font-medium text-sagedeep underline underline-offset-4 hover:text-ink cursor-pointer"
                    >
                      Biseda private
                    </button>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6 overflow-hidden rounded-3xl border border-ink/10 bg-blush/40 min-h-[280px] sm:min-h-[380px]">
                {!heroImgFailed ? (
                  <img
                    src="/src/assets/images/hero_therapy_room_1796620618909.jpg"
                    alt="Dhomë konsultimi e ngrohtë me dritë natyrore në klinikën Pranë Teje"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full min-h-[320px] flex-col items-center justify-center bg-gradient-to-br from-sage/30 via-canvas to-blush/50 p-8 text-center">
                    <p className="font-display text-2xl font-medium text-sagedeep">
                      Pranë Teje
                    </p>
                    <p className="mt-2 max-w-xs text-sm text-inksoft">
                      Hapësirë e sigurt terapeutike me Dr. Ermira Hoxha.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Services & Pricing Section */}
          <section
            id="sherbime"
            className="scroll-mt-24 border-t border-ink/10 py-12 sm:py-16 space-y-8"
          >
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-sagedeep">
                  Formatet &amp; tarifat transparente
                </p>
                <h2 className="mt-1 font-display text-3xl font-medium tracking-tight text-ink">
                  Si mund të ndihmoj
                </h2>
              </div>
              <span className="text-xs font-medium text-inksoft tabular-nums">
                01 — 04
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {SERVICES.map((service, idx) => (
                <div
                  key={service.id}
                  className="flex flex-col justify-between rounded-3xl border border-ink/10 bg-white/75 p-6"
                >
                  <div>
                    <div className="flex items-center gap-1.5 text-xs text-inksoft">
                      <span className="font-medium text-sagedeep">
                        0{idx + 1}. {service.mode}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{service.duration}</span>
                    </div>

                    <h3 className="mt-3 font-display text-xl font-medium tracking-tight text-ink">
                      {service.title}
                    </h3>

                    <p className="mt-2 font-display text-2xl font-semibold text-sagedeep tabular-nums">
                      {service.priceLabel}
                      <span className="ml-1.5 font-body text-xs font-normal text-inksoft">
                        / seancë
                      </span>
                    </p>

                    <p className="mt-3 text-sm leading-relaxed text-inksoft">
                      {service.description}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      handleSelectServiceFormat(
                        service.format,
                        service.serviceType,
                      )
                    }
                    className="mt-6 self-start text-sm font-semibold text-sagedeep underline underline-offset-4 hover:text-ink transition-colors cursor-pointer"
                  >
                    Rezervo këtë format →
                  </button>
                </div>
              ))}
            </div>

            {/* Dedicated Vlerësim Psikologjik Featured Card */}
            <div className="rounded-3xl border border-sagedeep/20 bg-white/85 p-6 sm:p-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
                <div className="lg:col-span-7 space-y-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-inksoft">
                    <span className="font-semibold text-sagedeep">
                      Shërbim i veçantë
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{PSYCHOLOGICAL_ASSESSMENT_SERVICE.duration}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-medium text-ink">
                      {PSYCHOLOGICAL_ASSESSMENT_SERVICE.priceNote}
                    </span>
                  </div>

                  <h3 className="font-display text-2xl sm:text-3xl font-medium tracking-tight text-ink">
                    {PSYCHOLOGICAL_ASSESSMENT_SERVICE.title}
                  </h3>

                  <p className="text-sm leading-relaxed text-inksoft">
                    {PSYCHOLOGICAL_ASSESSMENT_SERVICE.description}
                  </p>
                </div>

                <div className="lg:col-span-5 space-y-4">
                  <p className="text-xs font-semibold text-sagedeep">
                    Ku konsiston vlerësimi psikologjik:
                  </p>
                  <ul className="space-y-2.5 text-sm text-inksoft">
                    {PSYCHOLOGICAL_ASSESSMENT_SERVICE.steps.map((step) => (
                      <li key={step} className="flex items-start gap-2.5">
                        <Check
                          className="mt-0.5 size-4 shrink-0 text-sagedeep"
                          aria-hidden="true"
                        />
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    onClick={() =>
                      handleSelectServiceFormat(
                        'Online',
                        'Vlerësim psikologjik',
                      )
                    }
                    className="inline-flex min-h-[44px] items-center rounded-xl bg-sagedeep px-5 py-2.5 text-sm font-semibold text-canvas hover:bg-sagedeep/90 transition-colors cursor-pointer"
                  >
                    Rezervo vlerësim psikologjik
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Self Assessment Section */}
          <div className="border-t border-ink/10">
            <SelfAssessmentSection
              onSelectBookingTopic={handleSelectBookingTopic}
            />
          </div>

          {/* Growth & Mindfulness Tools */}
          <section
            id="rritje"
            className="scroll-mt-24 border-t border-ink/10 py-12 sm:py-16"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-5 space-y-6">
                <div>
                  <p className="text-xs font-medium text-sagedeep">
                    Udhëzues dhe ushtrime praktike
                  </p>
                  <h2 className="mt-1 font-display text-3xl font-medium tracking-tight text-ink text-balance">
                    Rritja dhe qetësia e përditshme
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-inksoft">
                    Materiale të shkurtra psikoedukative dhe ushtrime
                    frymëmarrjeje që mund t’i përdorni në çdo moment, edhe kur
                    aplikacioni është pa internet.
                  </p>
                </div>

                <div className="overflow-hidden rounded-3xl border border-ink/10 bg-blush/40 aspect-video">
                  {!stillnessImgFailed ? (
                    <img
                      src="/src/assets/images/calm_mindfulness_stillness_1796620619952.jpg"
                      alt="Fletore reflektimi, çaj kamomili dhe degë ulliri në dritën e mëngjesit"
                      referrerPolicy="no-referrer"
                      onError={() => setStillnessImgFailed(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center bg-gradient-to-br from-sage/25 to-canvas p-6 text-center">
                      <span className="font-display text-lg text-sagedeep">
                        Momente reflektimi dhe qetësie
                      </span>
                    </div>
                  )}
                </div>

                <BreathingExercise />

                <GroundingExercise />
              </div>

              <div className="lg:col-span-7 space-y-4">
                <GratitudeJournal />

                {GROWTH_GUIDES.map((guide) => {
                  const isOpen = openGuideId === guide.id;
                  return (
                    <div
                      key={guide.id}
                      className="rounded-3xl border border-ink/10 bg-white/75 overflow-hidden"
                    >
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() =>
                          setOpenGuideId(isOpen ? null : guide.id)
                        }
                        className="flex w-full min-h-[64px] items-center justify-between gap-4 p-5 sm:p-6 text-left cursor-pointer hover:bg-white/60 transition-colors"
                      >
                        <div>
                          <div className="flex items-center gap-2 text-xs text-inksoft">
                            <span className="font-medium text-sagedeep">
                              {guide.tag}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{guide.readTime}</span>
                          </div>
                          <h3 className="mt-1 font-display text-xl font-medium tracking-tight text-ink">
                            {guide.title}
                          </h3>
                        </div>
                        <ChevronDown
                          className={`size-5 shrink-0 text-sagedeep transition-transform duration-200 ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>

                      {isOpen && (
                        <div className="border-t border-ink/10 px-5 sm:px-6 pb-6 pt-4 space-y-3">
                          {guide.body.map((paragraph) => (
                            <p
                              key={paragraph.slice(0, 28)}
                              className="text-sm leading-relaxed text-inksoft"
                            >
                              {paragraph}
                            </p>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Daily Visual Mental Health Self-Care Moments */}
          <SelfCareMomentsSection onJumpToSection={scrollToSection} />

          {/* Digital Books & Worksheets Library */}
          <DigitalProductsSection />

          {/* For Clients / Trust & Testimonial */}
          <section
            id="per-klientet"
            className="scroll-mt-24 border-t border-ink/10 py-12 sm:py-16"
          >
            <div className="rounded-3xl border border-ink/10 bg-white/75 p-6 sm:p-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
                <div className="lg:col-span-4">
                  <div className="overflow-hidden rounded-2xl border border-ink/10 bg-canvas aspect-[4/5] max-w-xs mx-auto lg:max-w-none">
                    <img
                      src="/assets/aistudio/Screenshot_2026_1204_161527_8598400d.jpg"
                      alt="Dr. Ermira Hoxha — Psikologe klinike e licencuar"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                  <div className="mt-3 text-center lg:text-left">
                    <p className="font-display text-lg font-medium text-ink">
                      Dr. Ermira Hoxha
                    </p>
                    <p className="text-xs text-inksoft">
                      Psikologe klinike · Urdhri i Psikologut
                    </p>
                    <p className="mt-0.5 text-xs font-medium text-sagedeep">
                      {THERAPIST_PROFILE.yearsBadge}
                    </p>
                  </div>
                </div>

                <div className="lg:col-span-8 space-y-6">
                  <div>
                    <p className="text-xs font-medium text-sagedeep">
                      Përvoja klinike, qasja dhe etika
                    </p>
                    <h2 className="mt-1 font-display text-3xl font-medium tracking-tight text-ink">
                      Për klientët
                    </h2>
                    <p className="mt-3 text-sm sm:text-base leading-relaxed text-inksoft">
                      {THERAPIST_PROFILE.bio}
                    </p>
                    <p className="mt-2.5 text-sm leading-relaxed text-inksoft">
                      {THERAPIST_PROFILE.emdrDetail}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 border-t border-ink/10 pt-5">
                    {CLIENT_PILLARS.map((pillar) => (
                      <div key={pillar.title} className="space-y-1.5">
                        <h3 className="font-semibold text-sm text-ink">
                          {pillar.title}
                        </h3>
                        <p className="text-sm leading-relaxed text-inksoft">
                          {pillar.detail}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Confidentiality & Professional Secrecy */}
                  <div className="border-t border-ink/10 pt-5 space-y-3">
                    <h3 className="font-display text-xl font-medium tracking-tight text-ink flex items-center gap-2">
                      <ShieldCheck
                        className="size-5 shrink-0 text-sagedeep"
                        aria-hidden="true"
                      />
                      <span>{THERAPIST_PROFILE.confidentialityTitle}</span>
                    </h3>
                    <ul className="space-y-2 text-sm text-inksoft">
                      {THERAPIST_PROFILE.confidentialityPoints.map((point) => (
                        <li key={point} className="flex items-start gap-2.5">
                          <Check
                            className="mt-0.5 size-4 shrink-0 text-sagedeep"
                            aria-hidden="true"
                          />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <figure className="rounded-2xl border border-ink/10 bg-canvas/80 p-6">
                    <blockquote className="font-display text-lg italic leading-relaxed text-ink">
                      “Ende nuk e dija se si do filloja nëse nuk do më ndihmonte
                      dikush.”
                    </blockquote>
                    <figcaption className="mt-3 text-xs text-inksoft">
                      Nga një kliente, publikuar me leje
                    </figcaption>
                  </figure>
                </div>
              </div>
            </div>
          </section>

          {/* FAQ & Tirana Location Section */}
          <FAQSection />

          {/* Booking Section */}
          <BookingSection
            prefilledNote={bookingPrefill}
            prefilledFormat={bookingFormatPrefill}
            prefilledServiceType={bookingServicePrefill}
          />
        </main>
      )}

      {/* Footer */}
      <footer className="border-t border-ink/10 py-8 px-4 sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div>
            <p className="text-xs font-medium text-ink">
              © {new Date().getFullYear()} Pranë Teje · Dr. Ermira Hoxha
            </p>
            <p className="mt-1 text-xs text-inksoft">
              Psikologe klinike e licencuar nga Urdhri i Psikologut ·{' '}
              {CLINIC_INFO.officeCity} · Për urgjenca telefononi{' '}
              {CLINIC_INFO.emergencyNumber}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-inksoft">
            <a
              href={CLINIC_INFO.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-ink underline underline-offset-4"
            >
              WhatsApp
            </a>
            <span aria-hidden="true">·</span>
            <a
              href={`mailto:${CLINIC_INFO.email}`}
              className="hover:text-ink underline underline-offset-4"
            >
              {CLINIC_INFO.email}
            </a>
            <span aria-hidden="true">·</span>
            <a
              href={CLINIC_INFO.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-ink underline underline-offset-4"
            >
              Harta (Tiranë)
            </a>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => scrollToSection('produkte-digjitale')}
              className="hover:text-ink underline underline-offset-4 cursor-pointer"
            >
              Libra PDF
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => scrollToSection('faq')}
              className="hover:text-ink underline underline-offset-4 cursor-pointer"
            >
              Pyetje
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => setView('messages')}
              className="hover:text-ink underline underline-offset-4 cursor-pointer"
            >
              Mesazhet private
            </button>
            {isAdmin && (
              <>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => setView('admin')}
                  className="font-semibold text-sagedeep hover:text-ink underline underline-offset-4 cursor-pointer"
                >
                  Paneli Admin
                </button>
              </>
            )}
          </div>
        </div>
      </footer>

      {/* Mobile Thumb-Zone Bottom Tab Bar (hidden on desktop md+) */}
      <nav
        aria-label="Navigimi i shpejtë në telefon"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 border-t border-ink/10 bg-canvas/95 backdrop-blur-md pb-safe"
      >
        <div className="grid grid-cols-4 h-14 items-center">
          <button
            type="button"
            onClick={() => {
              setView('home');
              window.scrollTo({top: 0, behavior: 'smooth'});
            }}
            className={`flex flex-col items-center justify-center gap-0.5 min-h-[44px] text-[11px] font-medium cursor-pointer ${
              view === 'home' ? 'text-sagedeep' : 'text-inksoft'
            }`}
          >
            <Home className="size-5" aria-hidden="true" />
            <span>Kryefaqja</span>
          </button>

          <button
            type="button"
            onClick={() => scrollToSection('vleresim')}
            className="flex flex-col items-center justify-center gap-0.5 min-h-[44px] text-[11px] font-medium text-inksoft hover:text-sagedeep cursor-pointer"
          >
            <ClipboardCheck className="size-5" aria-hidden="true" />
            <span>Testi</span>
          </button>

          <button
            type="button"
            onClick={() => scrollToSection('rezervo')}
            className="flex flex-col items-center justify-center gap-0.5 min-h-[44px] text-[11px] font-medium text-inksoft hover:text-sagedeep cursor-pointer"
          >
            <CalendarCheck className="size-5" aria-hidden="true" />
            <span>Rezervo</span>
          </button>

          <button
            type="button"
            onClick={() => setView('messages')}
            className={`relative flex flex-col items-center justify-center gap-0.5 min-h-[44px] text-[11px] font-medium cursor-pointer ${
              view === 'messages' || view === 'admin'
                ? 'text-sagedeep'
                : 'text-inksoft'
            }`}
          >
            <span className="relative">
              <MessageSquareHeart className="size-5" aria-hidden="true" />
              {hasUnreadReply && (
                <span
                  aria-label="Mesazh i ri"
                  className="absolute -right-1 -top-0.5 size-2 rounded-full bg-sagedeep"
                />
              )}
            </span>
            <span>Mesazhet</span>
          </button>
        </div>
      </nav>

      <OfflineIndicator />
    </div>
  );
}
