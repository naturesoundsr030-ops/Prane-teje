import React, {useState} from 'react';
import {
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  MessageCircle,
  Send,
  Sparkles,
} from 'lucide-react';
import {
  CLINIC_INFO,
  DIGITAL_BUNDLE,
  DIGITAL_PRODUCTS,
  DigitalProduct,
} from '../data/content';
import {sendDigitalProductRequestEmail} from '../lib/notifications';

function BookCoverPreview({product}: {product: DigitalProduct}) {
  if (product.coverTheme === 'slate') {
    return (
      <div className="relative mx-auto w-full max-w-[310px] lg:max-w-none aspect-[3/4] rounded-2xl border border-[#23353D] bg-[#23353D] p-6 sm:p-7 flex flex-col justify-between overflow-hidden shadow-sm text-[#F5F1EB]">
        {/* Concentric gold ripple rings matching cover artwork */}
        <svg
          aria-hidden="true"
          viewBox="0 0 260 260"
          className="pointer-events-none absolute inset-0 m-auto size-72 text-[#C7A667]/20"
          fill="none"
        >
          <circle cx="130" cy="130" r="36" stroke="currentColor" strokeWidth="1.2" />
          <circle cx="130" cy="130" r="62" stroke="currentColor" strokeWidth="1.2" />
          <circle cx="130" cy="130" r="88" stroke="currentColor" strokeWidth="1.2" />
          <circle cx="130" cy="130" r="114" stroke="currentColor" strokeWidth="1.2" />
        </svg>

        {/* Top subtle subtitle */}
        <p className="relative text-center text-[10px] font-medium tracking-[0.14em] uppercase text-[#C7A667]/90 leading-snug">
          {product.ribbon}
        </p>

        {/* Centered title + gold divider + italic subtitle */}
        <div className="relative my-auto py-4 text-center space-y-3">
          <h3 className="font-display text-2xl sm:text-[26px] font-semibold uppercase leading-[1.15] tracking-tight text-white">
            {product.title}
          </h3>
          <div className="mx-auto h-px w-16 bg-[#C7A667]/75" />
          <p className="text-xs sm:text-[13px] italic leading-relaxed text-[#F5F1EB]/85">
            {product.subtitle}
          </p>
        </div>

        {/* Bottom author & PDF badge */}
        <div className="relative border-t border-[#C7A667]/25 pt-3.5 flex items-center justify-between gap-2 text-[11px] font-medium text-[#C7A667]">
          <span className="tracking-wider uppercase">Dr. Ermira Hoxha</span>
          <span className="text-[#F5F1EB]/75">
            {product.coverFooterLabel ?? 'Libër digjital PDF'}
          </span>
        </div>
      </div>
    );
  }

  if (product.coverTheme === 'sage') {
    return (
      <div className="relative mx-auto w-full max-w-[310px] lg:max-w-none aspect-[3/4] rounded-2xl border border-[#3E5D4E]/20 bg-[#F3EFE6] p-5 sm:p-6 flex flex-col justify-between overflow-hidden shadow-sm">
        {/* Soft vertical watercolor rays matching cover artwork */}
        <svg
          aria-hidden="true"
          viewBox="0 0 240 320"
          className="pointer-events-none absolute inset-0 size-full text-[#3E5D4E]/10"
          fill="none"
          preserveAspectRatio="none"
        >
          <polygon points="85,0 155,0 185,175 55,175" fill="currentColor" />
          <ellipse cx="120" cy="272" rx="75" ry="22" fill="currentColor" />
        </svg>

        {/* Centered floating white parchment card matching cover */}
        <div className="relative my-auto rounded-xl bg-white/90 px-5 py-7 text-center space-y-3">
          <h3 className="font-display text-2xl sm:text-[26px] font-semibold italic uppercase leading-[1.12] tracking-tight text-ink">
            {product.title}
          </h3>
          <div className="mx-auto h-px w-14 bg-[#C47C4E]/60" />
          <p className="text-xs sm:text-[13px] font-medium leading-relaxed text-[#3E5D4E]">
            {product.subtitle}
          </p>
          <div className="pt-1 space-y-1">
            <p className="text-[10px] font-semibold tracking-[0.12em] uppercase text-[#B55E41]">
              {product.ribbon}
            </p>
            <p className="text-[11px] text-inksoft">{product.slogan}</p>
          </div>
          <div className="pt-2 border-t border-ink/10">
            <p className="font-display text-sm font-medium text-ink">
              Ermira Hoxha
            </p>
            <p className="text-[9px] font-semibold tracking-[0.18em] uppercase text-[#3E5D4E]/80">
              Psikologe Klinike
            </p>
          </div>
        </div>

        <div className="relative flex items-center justify-between gap-2 pt-2 text-[11px] font-medium text-inksoft">
          <span>Dr. Ermira Hoxha</span>
          <span>{product.coverFooterLabel ?? 'Manual PDF'}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="relative mx-auto w-full max-w-[310px] lg:max-w-none aspect-[3/4] rounded-2xl border border-ink/15 bg-[#F8F5EE] p-6 sm:p-7 flex flex-col justify-between overflow-hidden shadow-sm">
      {/* Subtle decorative breathing rings */}
      <svg
        aria-hidden="true"
        viewBox="0 0 240 240"
        className="pointer-events-none absolute -right-14 -bottom-14 size-64 text-[#A34935]/10"
        fill="none"
      >
        <circle cx="120" cy="120" r="48" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="120" cy="120" r="78" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="120" cy="120" r="108" stroke="currentColor" strokeWidth="1.5" />
      </svg>

      {/* Top accent bar & ribbon */}
      <div className="relative space-y-3">
        <div className="h-1 w-14 rounded-full bg-[#A34935]" />
        <p className="text-[10px] sm:text-[11px] font-semibold tracking-[0.12em] uppercase text-[#A34935] leading-snug">
          {product.ribbon}
        </p>
      </div>

      {/* Main title block */}
      <div className="relative my-auto py-4 space-y-3">
        <h3 className="font-display text-2xl sm:text-[26px] font-semibold leading-[1.14] tracking-tight text-ink">
          {product.title}
        </h3>
        <p className="text-xs sm:text-sm leading-relaxed text-inksoft">
          {product.subtitle}
        </p>
      </div>

      {/* Bottom author & slogan */}
      <div className="relative border-t border-ink/15 pt-4 space-y-1.5">
        <p className="text-xs italic font-medium text-[#A34935]">
          “{product.slogan}”
        </p>
        <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-inksoft">
          <span>Dr. Ermira Hoxha</span>
          <span>
            {product.coverFooterLabel ??
              `PDF · ${product.worksheetsCount} fletë pune`}
          </span>
        </div>
      </div>
    </div>
  );
}

export function DigitalProductsSection() {
  const [openTocId, setOpenTocId] = useState<string | null>(null);
  const [orderingProductId, setOrderingProductId] = useState<string | null>(
    null,
  );
  const [clientName, setClientName] = useState('');
  const [contact, setContact] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [sentResult, setSentResult] = useState<{
    productTitle: string;
    emailSent: boolean;
    whatsappHref: string;
  } | null>(null);

  const openOrderForm = (productId: string) => {
    setErrorMsg('');
    setSentResult(null);
    setOrderingProductId((prev) => (prev === productId ? null : productId));
  };

  const handleOrderSubmit = async (
    e: React.FormEvent,
    item: {id: string; title: string},
  ) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanName = clientName.trim();
    const cleanContact = contact.trim();
    if (cleanName.length < 2) {
      setErrorMsg('Ju lutem shkruani emrin ose një emër kontakti.');
      return;
    }
    if (cleanContact.length < 5) {
      setErrorMsg(
        'Ju lutem vendosni email-in ose numrin tuaj WhatsApp ku t’ju dërgohet libri.',
      );
      return;
    }

    setSubmitting(true);
    try {
      const emailSent = await sendDigitalProductRequestEmail({
        productTitle: item.title,
        clientName: cleanName,
        contact: cleanContact,
        note,
      });

      const waText = `Përshëndetje Dr. Ermira, jam ${cleanName}. Dëshiroj të porosis "${item.title}" (PDF). Kontakti im: ${cleanContact}${
        note.trim() ? `. Shënim: ${note.trim()}` : ''
      }`;
      const whatsappHref = `${CLINIC_INFO.whatsappUrl}?text=${encodeURIComponent(waText)}`;

      setSentResult({
        productTitle: item.title,
        emailSent,
        whatsappHref,
      });
      setClientName('');
      setContact('');
      setNote('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="produkte-digjitale"
      className="scroll-mt-24 border-t border-ink/10 py-12 sm:py-16 space-y-8"
    >
      <div className="max-w-3xl space-y-2">
        <p className="text-xs font-medium text-sagedeep">
          Biblioteka digjitale · Vetë-ndihmë
        </p>
        <h2 className="font-display text-3xl sm:text-4xl font-medium tracking-tight text-ink text-balance">
          Libra dhe fletë pune digjitale
        </h2>
        <p className="text-sm sm:text-base leading-relaxed text-inksoft">
          Materiale praktike me çmim simbolik për t’u punuar në ritmin tuaj,
          edhe kur nuk dëshironi ose nuk jeni ende gati për një seancë terapie.
          Ky seksion pasurohet herë pas here me përmbajtje të reja digjitale,
          fletë pune dhe udhëzues praktikë.
        </p>
      </div>

      <div className="space-y-8">
        {DIGITAL_PRODUCTS.map((product) => {
          const isTocOpen = openTocId === product.id;
          const isOrdering = orderingProductId === product.id;
          const directWhatsappHref = `${CLINIC_INFO.whatsappUrl}?text=${encodeURIComponent(
            `Përshëndetje Dr. Ermira, dëshiroj të porosis librin digjital "${product.title}" (PDF).`,
          )}`;

          return (
            <article
              key={product.id}
              className="rounded-3xl border border-ink/10 bg-white/80 p-6 sm:p-10"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
                {/* Book cover visual */}
                <div className="lg:col-span-4">
                  <BookCoverPreview product={product} />
                </div>

                {/* Book details & order controls */}
                <div className="lg:col-span-8 space-y-5">
                  <div className="space-y-2">
                    <p className="text-xs text-inksoft">{product.specs}</p>
                    <h3 className="font-display text-2xl sm:text-3xl font-medium tracking-tight text-ink">
                      {product.title}
                    </h3>
                    <p className="text-sm font-semibold text-sagedeep">
                      {product.priceNote}
                    </p>
                  </div>

                  <p className="text-sm sm:text-base leading-relaxed text-inksoft">
                    {product.description}
                  </p>

                  <div className="space-y-2.5">
                    <p className="text-xs font-semibold text-sagedeep">
                      Çfarë gjeni brenda librit:
                    </p>
                    <ul className="space-y-2 text-sm text-inksoft">
                      {product.highlights.map((item) => (
                        <li key={item} className="flex items-start gap-2.5">
                          <Check
                            className="mt-0.5 size-4 shrink-0 text-sagedeep"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Expandable full 18-chapter TOC */}
                  <div className="border-t border-ink/10 pt-4">
                    <button
                      type="button"
                      aria-expanded={isTocOpen}
                      onClick={() =>
                        setOpenTocId(isTocOpen ? null : product.id)
                      }
                      className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-sagedeep hover:text-ink transition-colors cursor-pointer"
                    >
                      <BookOpen className="size-4" aria-hidden="true" />
                      <span>
                        {isTocOpen
                          ? 'Mbyll përmbajtjen e kapitujve'
                          : (product.tocButtonLabel ??
                            'Shiko përmbajtjen e plotë')}
                      </span>
                      <ChevronDown
                        className={`size-4 transition-transform duration-200 ${
                          isTocOpen ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>

                    {isTocOpen && (
                      <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-2xl border border-ink/10 bg-canvas/70 p-4 sm:p-5">
                        {product.parts.map((part) => (
                          <div key={part.partTitle} className="space-y-1.5">
                            <h4 className="text-xs font-semibold text-sagedeep">
                              {part.partTitle}
                            </h4>
                            <ul className="space-y-1 text-xs leading-relaxed text-inksoft">
                              {part.chapters.map((chapter) => (
                                <li key={chapter}>{chapter}</li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Primary Order Actions */}
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => openOrderForm(product.id)}
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-sagedeep px-5 py-2.5 text-sm font-semibold text-canvas hover:bg-sagedeep/90 transition-colors cursor-pointer"
                    >
                      <Send className="size-4" aria-hidden="true" />
                      <span>
                        {isOrdering
                          ? 'Mbyll formularin'
                          : 'Porosit librin digjital (PDF)'}
                      </span>
                    </button>

                    <a
                      href={directWhatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-ink/15 bg-white px-4 py-2.5 text-sm font-medium text-ink hover:bg-canvas transition-colors"
                    >
                      <MessageCircle className="size-4" aria-hidden="true" />
                      <span>Pyet / porosit në WhatsApp</span>
                    </a>
                  </div>

                  {/* Inline Order Form */}
                  {isOrdering && !sentResult && (
                    <form
                      onSubmit={(e) => handleOrderSubmit(e, product)}
                      className="rounded-2xl border border-sagedeep/25 bg-canvas/85 p-5 space-y-4"
                    >
                      <div>
                        <p className="text-sm font-semibold text-ink">
                          Kërkesë për “{product.title}”
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-inksoft">
                          Kërkesa juaj dërgohet automatikisht në email-in e
                          klinikës ({CLINIC_INFO.email}), dhe Dr. Ermira do
                          t’ju dërgojë udhëzimin e pagesës simbolike dhe
                          skedarin PDF direkt në email-in ose WhatsApp-in tuaj.
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label
                            htmlFor={`order-name-${product.id}`}
                            className="block text-xs font-medium text-ink"
                          >
                            Emri ose nofka
                          </label>
                          <input
                            id={`order-name-${product.id}`}
                            type="text"
                            value={clientName}
                            onChange={(e) => setClientName(e.target.value)}
                            placeholder="p.sh. Ardit K."
                            className="w-full min-h-[44px] rounded-xl border border-ink/15 bg-white px-3.5 text-sm text-ink placeholder:text-inksoft/60 focus:border-sagedeep focus:outline-none"
                            required
                          />
                        </div>

                        <div className="space-y-1">
                          <label
                            htmlFor={`order-contact-${product.id}`}
                            className="block text-xs font-medium text-ink"
                          >
                            Email ose WhatsApp (ku t’ju vijë PDF-ja)
                          </label>
                          <input
                            id={`order-contact-${product.id}`}
                            type="text"
                            value={contact}
                            onChange={(e) => setContact(e.target.value)}
                            placeholder="p.sh. emri@gmail.com ose 069..."
                            className="w-full min-h-[44px] rounded-xl border border-ink/15 bg-white px-3.5 text-sm text-ink placeholder:text-inksoft/60 focus:border-sagedeep focus:outline-none"
                            required
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label
                          htmlFor={`order-note-${product.id}`}
                          className="block text-xs font-medium text-ink"
                        >
                          Shënim ose mënyra e preferuar e dorëzimit (opsional)
                        </label>
                        <input
                          id={`order-note-${product.id}`}
                          type="text"
                          value={note}
                          onChange={(e) => setNote(e.target.value)}
                          placeholder="p.sh. Preferoj ta marr me email / WhatsApp"
                          className="w-full min-h-[44px] rounded-xl border border-ink/15 bg-white px-3.5 text-sm text-ink placeholder:text-inksoft/60 focus:border-sagedeep focus:outline-none"
                        />
                      </div>

                      {errorMsg && (
                        <p role="alert" className="text-xs font-medium text-red-700">
                          {errorMsg}
                        </p>
                      )}

                      <div className="flex flex-wrap items-center gap-3">
                        <button
                          type="submit"
                          disabled={submitting}
                          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-sagedeep px-5 py-2.5 text-sm font-semibold text-canvas hover:bg-sagedeep/90 disabled:opacity-60 transition-colors cursor-pointer"
                        >
                          <Send className="size-4" aria-hidden="true" />
                          <span>
                            {submitting
                              ? 'Po dërgohet...'
                              : 'Dërgo porosinë automatikisht'}
                          </span>
                        </button>
                      </div>
                    </form>
                  )}

                  {/* Order Confirmation */}
                  {isOrdering && sentResult && (
                    <div className="rounded-2xl border border-sagedeep/30 bg-sage/15 p-5 space-y-3">
                      <div className="flex items-start gap-2.5">
                        <CheckCircle2
                          className="mt-0.5 size-5 shrink-0 text-sagedeep"
                          aria-hidden="true"
                        />
                        <div className="space-y-1">
                          <p className="text-sm font-semibold text-ink">
                            Porosia për “{sentResult.productTitle}” u regjistrua!
                          </p>
                          <p className="text-xs leading-relaxed text-inksoft">
                            {sentResult.emailSent
                              ? `Njoftimi u dërgua automatikisht te ${CLINIC_INFO.email}. Do të merrni hapat e pagesës simbolike dhe skedarin PDF direkt në kontaktin tuaj.`
                              : `Për ta konfirmuar menjëherë porosinë, na dërgoni mesazhin e gatshëm në WhatsApp më poshtë.`}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <a
                          href={sentResult.whatsappHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-sagedeep px-4 py-2 text-xs font-semibold text-canvas hover:bg-sagedeep/90 transition-colors"
                        >
                          <MessageCircle className="size-4" aria-hidden="true" />
                          <span>Konfirmo edhe në WhatsApp</span>
                        </a>

                        <button
                          type="button"
                          onClick={() => {
                            setSentResult(null);
                            setOrderingProductId(null);
                          }}
                          className="min-h-[44px] px-3 text-xs font-medium text-inksoft hover:text-ink underline underline-offset-4 cursor-pointer"
                        >
                          Mbyll
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Complete 3-Book Bundle Card */}
      {(() => {
        const isBundleOrdering = orderingProductId === DIGITAL_BUNDLE.id;
        const bundleWhatsappHref = `${CLINIC_INFO.whatsappUrl}?text=${encodeURIComponent(
          `Përshëndetje Dr. Ermira, dëshiroj të porosis "${DIGITAL_BUNDLE.title}" (${DIGITAL_BUNDLE.priceLabel}).`,
        )}`;

        return (
          <article className="rounded-3xl border border-sagedeep/25 bg-sage/12 p-6 sm:p-8 space-y-5">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="space-y-2.5 max-w-3xl">
                <p className="text-xs font-semibold text-sagedeep">
                  Ofertë e kombinuar · {DIGITAL_BUNDLE.savingsLabel}
                </p>
                <div className="flex flex-wrap items-baseline gap-3">
                  <h3 className="font-display text-2xl sm:text-3xl font-medium tracking-tight text-ink">
                    {DIGITAL_BUNDLE.title}
                  </h3>
                  <div className="flex items-baseline gap-2 tabular-nums">
                    <span className="text-lg sm:text-xl font-semibold text-sagedeep">
                      {DIGITAL_BUNDLE.priceLabel}
                    </span>
                    <span className="text-sm text-inksoft line-through">
                      {DIGITAL_BUNDLE.regularPriceLabel}
                    </span>
                  </div>
                </div>
                <p className="text-sm leading-relaxed text-inksoft">
                  {DIGITAL_BUNDLE.description}
                </p>
                <ul className="pt-1 space-y-1.5 text-sm text-ink">
                  {DIGITAL_BUNDLE.includes.map((book) => (
                    <li key={book} className="flex items-start gap-2">
                      <Check
                        className="mt-0.5 size-4 shrink-0 text-sagedeep"
                        aria-hidden="true"
                      />
                      <span>{book}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => openOrderForm(DIGITAL_BUNDLE.id)}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-sagedeep px-5 py-2.5 text-sm font-semibold text-canvas hover:bg-sagedeep/90 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Send className="size-4" aria-hidden="true" />
                  <span>
                    {isBundleOrdering
                      ? 'Mbyll formularin'
                      : `Porosit paketën (${DIGITAL_BUNDLE.priceLabel})`}
                  </span>
                </button>
                <a
                  href={bundleWhatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-ink/15 bg-white px-4 py-2.5 text-sm font-medium text-ink hover:bg-canvas transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="size-4" aria-hidden="true" />
                  <span>Porosit në WhatsApp</span>
                </a>
              </div>
            </div>

            {isBundleOrdering && !sentResult && (
              <form
                onSubmit={(e) => handleOrderSubmit(e, DIGITAL_BUNDLE)}
                className="rounded-2xl border border-sagedeep/25 bg-white/90 p-5 space-y-4"
              >
                <div>
                  <p className="text-sm font-semibold text-ink">
                    Kërkesë për “{DIGITAL_BUNDLE.title}” —{' '}
                    {DIGITAL_BUNDLE.priceLabel}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-inksoft">
                    Kërkesa juaj dërgohet automatikisht te {CLINIC_INFO.email},
                    dhe Dr. Ermira do t’ju dërgojë udhëzimin e pagesës dhe të
                    tre skedarët PDF në email-in ose WhatsApp-in tuaj.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label
                      htmlFor={`order-name-${DIGITAL_BUNDLE.id}`}
                      className="block text-xs font-medium text-ink"
                    >
                      Emri ose nofka
                    </label>
                    <input
                      id={`order-name-${DIGITAL_BUNDLE.id}`}
                      type="text"
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      placeholder="p.sh. Ardit K."
                      className="w-full min-h-[44px] rounded-xl border border-ink/15 bg-white px-3.5 text-sm text-ink placeholder:text-inksoft/60 focus:border-sagedeep focus:outline-none"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label
                      htmlFor={`order-contact-${DIGITAL_BUNDLE.id}`}
                      className="block text-xs font-medium text-ink"
                    >
                      Email ose WhatsApp (ku t’ju vijnë PDF-të)
                    </label>
                    <input
                      id={`order-contact-${DIGITAL_BUNDLE.id}`}
                      type="text"
                      value={contact}
                      onChange={(e) => setContact(e.target.value)}
                      placeholder="p.sh. emri@gmail.com ose 069..."
                      className="w-full min-h-[44px] rounded-xl border border-ink/15 bg-white px-3.5 text-sm text-ink placeholder:text-inksoft/60 focus:border-sagedeep focus:outline-none"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor={`order-note-${DIGITAL_BUNDLE.id}`}
                    className="block text-xs font-medium text-ink"
                  >
                    Shënim ose mënyra e preferuar e dorëzimit (opsional)
                  </label>
                  <input
                    id={`order-note-${DIGITAL_BUNDLE.id}`}
                    type="text"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="p.sh. Preferoj t’i marr me email / WhatsApp"
                    className="w-full min-h-[44px] rounded-xl border border-ink/15 bg-white px-3.5 text-sm text-ink placeholder:text-inksoft/60 focus:border-sagedeep focus:outline-none"
                  />
                </div>

                {errorMsg && (
                  <p role="alert" className="text-xs font-medium text-red-700">
                    {errorMsg}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-sagedeep px-5 py-2.5 text-sm font-semibold text-canvas hover:bg-sagedeep/90 disabled:opacity-60 transition-colors cursor-pointer"
                >
                  <Send className="size-4" aria-hidden="true" />
                  <span>
                    {submitting
                      ? 'Po dërgohet...'
                      : 'Dërgo porosinë e paketës'}
                  </span>
                </button>
              </form>
            )}

            {isBundleOrdering && sentResult && (
              <div className="rounded-2xl border border-sagedeep/30 bg-white/90 p-5 space-y-3">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2
                    className="mt-0.5 size-5 shrink-0 text-sagedeep"
                    aria-hidden="true"
                  />
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-ink">
                      Porosia për “{sentResult.productTitle}” u regjistrua!
                    </p>
                    <p className="text-xs leading-relaxed text-inksoft">
                      {sentResult.emailSent
                        ? `Njoftimi u dërgua automatikisht te ${CLINIC_INFO.email}. Do të merrni hapat e pagesës dhe të tre skedarët PDF direkt në kontaktin tuaj.`
                        : `Për ta konfirmuar menjëherë porosinë, na dërgoni mesazhin e gatshëm në WhatsApp më poshtë.`}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href={sentResult.whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-sagedeep px-4 py-2 text-xs font-semibold text-canvas hover:bg-sagedeep/90 transition-colors"
                  >
                    <MessageCircle className="size-4" aria-hidden="true" />
                    <span>Konfirmo edhe në WhatsApp</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => {
                      setSentResult(null);
                      setOrderingProductId(null);
                    }}
                    className="min-h-[44px] px-3 text-xs font-medium text-inksoft hover:text-ink underline underline-offset-4 cursor-pointer"
                  >
                    Mbyll
                  </button>
                </div>
              </div>
            )}
          </article>
        );
      })()}

      {/* Ongoing Library Enrichment Note */}
      <div className="flex items-start gap-3 rounded-2xl border border-ink/10 bg-white/60 px-5 py-4">
        <Sparkles
          className="mt-0.5 size-4 shrink-0 text-sagedeep"
          aria-hidden="true"
        />
        <p className="text-xs sm:text-sm leading-relaxed text-inksoft">
          <span className="font-semibold text-ink">Së shpejti më shumë: </span>
          Ky seksion pasurohet herë pas here me përmbajtje të reja digjitale —
          fletë pune tematike, ditare reflektimi dhe udhëzues praktikë për
          gjumin, stresin dhe vetëvlerësimin.
        </p>
      </div>
    </section>
  );
}
