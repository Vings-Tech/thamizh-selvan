import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  ExternalLink,
  Instagram,
  Mail,
  MessageCircle,
  Phone,
} from 'lucide-react';
import { ARTIST_INFO, ARTWORK_SLOTS, getArtworkDisplayLabel } from '../data/artworks';
import { PaperWrinkles } from './PaperWrinkles';

interface ContactSectionProps {
  selectedArtworkLabel: string | null;
}

interface FormErrors {
  name?: string;
  contact?: string;
}

export function ContactSection({ selectedArtworkLabel }: ContactSectionProps) {
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [artworkChoice, setArtworkChoice] = useState('Custom Commission');
  const [details, setDetails] = useState('');
  const [budget, setBudget] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [whatsappLink, setWhatsappLink] = useState<string | null>(null);
  const [preparedMessage, setPreparedMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (selectedArtworkLabel) {
      setArtworkChoice(selectedArtworkLabel);
    }
  }, [selectedArtworkLabel]);

  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {};
    if (name.trim().length === 0) {
      nextErrors.name = 'Please enter your name.';
    }
    if (contact.trim().length === 0) {
      nextErrors.contact = 'Please provide an email address or phone number.';
    }
    return nextErrors;
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      setWhatsappLink(null);
      setPreparedMessage(null);
      return;
    }

    const lines = [
      'Hello thamizh Selvan,',
      '',
      'I would like to inquire about an artwork or custom drawing.',
      '',
      `Name: ${name.trim()}`,
      `Email / Phone: ${contact.trim()}`,
      `Artwork / Type: ${artworkChoice}`,
    ];

    if (details.trim().length > 0) {
      lines.push(`Details: ${details.trim()}`);
    }
    if (budget.trim().length > 0) {
      lines.push(`Optional Budget: ${budget.trim()}`);
    }

    const message = lines.join('\n');
    const url = `https://wa.me/${ARTIST_INFO.whatsappNumber}?text=${encodeURIComponent(message)}`;

    setPreparedMessage(message);
    setWhatsappLink(url);
    setCopied(false);

    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
  };

  const handleCopyMessage = async () => {
    if (!preparedMessage) return;
    try {
      await navigator.clipboard.writeText(preparedMessage);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="section-paper-wrinkles-alt relative overflow-hidden py-20 sm:py-28"
    >
      <PaperWrinkles variant="contact" />

      <div className="relative z-10 mx-auto w-full max-w-6xl px-5 sm:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left column: Handwritten heading & direct contact links */}
          <div className="lg:col-span-5">
            <h2
              id="contact-heading"
              className="ink-text font-display text-5xl font-bold leading-[1.02] tracking-tight text-[#111318] sm:text-6xl"
            >
              Contact for Customized Drawing
            </h2>

            <svg
              aria-hidden="true"
              viewBox="0 0 140 10"
              fill="none"
              className="mt-2.5 h-2.5 w-28 text-[#2563EB]"
            >
              <path
                d="M2 6C42 2.4 92 2.8 138 6.5"
                stroke="currentColor"
                strokeWidth="2.6"
                strokeLinecap="round"
              />
            </svg>

            <p className="mt-4 max-w-md font-sans text-lg leading-relaxed text-[#272D38] sm:text-xl">
              Ask about the price of an original piece or share details for a custom commission.
              Submitting the form prepares a prefilled WhatsApp message for you to review and
              send.
            </p>

            <ul className="mt-8 space-y-3 border-t border-[#111318]/18 pt-7">
              <li>
                <a
                  href={ARTIST_INFO.phoneHref}
                  className="paper-sheet group flex items-center gap-3.5 rounded-2xl border border-[#111318]/14 px-4 py-3.5 text-[#111318] transition-colors hover:border-[#2563EB]/65 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-[#2563EB] shrink-0 transition-colors group-hover:bg-[#2563EB] group-hover:text-white">
                    <Phone className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <span className="block font-sans text-sm text-[#4B5563]">
                      Phone / WhatsApp
                    </span>
                    <span className="block font-sans text-lg tabular-nums truncate">
                      {ARTIST_INFO.phoneDisplay}
                    </span>
                  </div>
                </a>
              </li>

              <li>
                <a
                  href={ARTIST_INFO.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="paper-sheet group flex items-center gap-3.5 rounded-2xl border border-[#111318]/14 px-4 py-3.5 text-[#111318] transition-colors hover:border-[#2563EB]/65 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-[#2563EB] shrink-0 transition-colors group-hover:bg-[#2563EB] group-hover:text-white">
                    <Instagram className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <span className="block font-sans text-sm text-[#4B5563]">Instagram</span>
                    <span className="block font-sans text-lg truncate">
                      {ARTIST_INFO.instagramHandle}
                    </span>
                  </div>
                  <ExternalLink className="h-4 w-4 text-[#6B7280] shrink-0" aria-hidden="true" />
                </a>
              </li>

              <li>
                <a
                  href={ARTIST_INFO.emailHref}
                  className="paper-sheet group flex items-center gap-3.5 rounded-2xl border border-[#111318]/14 px-4 py-3.5 text-[#111318] transition-colors hover:border-[#2563EB]/65 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-[#2563EB] shrink-0 transition-colors group-hover:bg-[#2563EB] group-hover:text-white">
                    <Mail className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <span className="block font-sans text-sm text-[#4B5563]">Email</span>
                    <span className="block font-sans text-lg truncate">{ARTIST_INFO.email}</span>
                  </div>
                </a>
              </li>
            </ul>
          </div>

          {/* Right column: Inquiry form styled as a crisp stationery sheet */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="paper-sheet rounded-3xl border border-[#111318]/16 p-6 sm:p-8"
            >
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                {/* Visitor's name (required) */}
                <div>
                  <label
                    htmlFor="inquiry-name"
                    className="block font-display text-2xl font-semibold text-[#111318]"
                  >
                    Your name <span className="text-[#2563EB]">*</span>
                  </label>
                  <input
                    id="inquiry-name"
                    name="name"
                    type="text"
                    required
                    autoComplete="name"
                    value={name}
                    onChange={(event) => {
                      setName(event.target.value);
                      if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                    }}
                    placeholder="Enter your name"
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? 'inquiry-name-error' : undefined}
                    className={`mt-1.5 h-12 w-full rounded-xl border bg-[#FCFBF8] px-4 font-sans text-lg text-[#111318] placeholder:text-[#6B7280] transition-colors focus:outline-none focus-visible:border-[#2563EB] focus-visible:ring-1 focus-visible:ring-[#2563EB] ${
                      errors.name
                        ? 'border-red-600'
                        : 'border-[#111318]/20 hover:border-[#111318]/38'
                    }`}
                  />
                  {errors.name && (
                    <p
                      id="inquiry-name-error"
                      role="alert"
                      className="mt-2 flex items-center gap-1.5 font-sans text-sm text-red-700"
                    >
                      <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{errors.name}</span>
                    </p>
                  )}
                </div>

                {/* Visitor's email or phone (required) */}
                <div>
                  <label
                    htmlFor="inquiry-contact"
                    className="block font-display text-2xl font-semibold text-[#111318]"
                  >
                    Email or phone <span className="text-[#2563EB]">*</span>
                  </label>
                  <input
                    id="inquiry-contact"
                    name="contact"
                    type="text"
                    required
                    autoComplete="email"
                    value={contact}
                    onChange={(event) => {
                      setContact(event.target.value);
                      if (errors.contact) setErrors((prev) => ({ ...prev, contact: undefined }));
                    }}
                    placeholder="Email address or phone number"
                    aria-invalid={Boolean(errors.contact)}
                    aria-describedby={errors.contact ? 'inquiry-contact-error' : undefined}
                    className={`mt-1.5 h-12 w-full rounded-xl border bg-[#FCFBF8] px-4 font-sans text-lg text-[#111318] placeholder:text-[#6B7280] transition-colors focus:outline-none focus-visible:border-[#2563EB] focus-visible:ring-1 focus-visible:ring-[#2563EB] ${
                      errors.contact
                        ? 'border-red-600'
                        : 'border-[#111318]/20 hover:border-[#111318]/38'
                    }`}
                  />
                  {errors.contact && (
                    <p
                      id="inquiry-contact-error"
                      role="alert"
                      className="mt-2 flex items-center gap-1.5 font-sans text-sm text-red-700"
                    >
                      <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{errors.contact}</span>
                    </p>
                  )}
                </div>
              </div>

              {/* Artwork selection */}
              <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="inquiry-artwork"
                    className="block font-display text-2xl font-semibold text-[#111318]"
                  >
                    Artwork selection
                  </label>
                  <select
                    id="inquiry-artwork"
                    name="artwork"
                    value={artworkChoice}
                    onChange={(event) => setArtworkChoice(event.target.value)}
                    className="mt-1.5 h-12 w-full rounded-xl border border-[#111318]/20 bg-[#FCFBF8] px-4 font-sans text-lg text-[#111318] transition-colors hover:border-[#111318]/38 focus:outline-none focus-visible:border-[#2563EB] focus-visible:ring-1 focus-visible:ring-[#2563EB]"
                  >
                    <option value="Custom Commission">Custom Commission</option>
                    {ARTWORK_SLOTS.map((slot) => {
                      const label = getArtworkDisplayLabel(slot);
                      return (
                        <option key={slot.id} value={label}>
                          {label}
                        </option>
                      );
                    })}
                  </select>
                </div>

                {/* Optional budget */}
                <div>
                  <label
                    htmlFor="inquiry-budget"
                    className="block font-display text-2xl font-semibold text-[#111318]"
                  >
                    Budget <span className="font-sans text-base font-normal text-[#525A66]">(optional)</span>
                  </label>
                  <input
                    id="inquiry-budget"
                    name="budget"
                    type="text"
                    value={budget}
                    onChange={(event) => setBudget(event.target.value)}
                    placeholder="Optional budget range"
                    className="mt-1.5 h-12 w-full rounded-xl border border-[#111318]/20 bg-[#FCFBF8] px-4 font-sans text-lg text-[#111318] placeholder:text-[#6B7280] transition-colors hover:border-[#111318]/38 focus:outline-none focus-visible:border-[#2563EB] focus-visible:ring-1 focus-visible:ring-[#2563EB]"
                  />
                </div>
              </div>

              {/* Commission or inquiry details */}
              <div className="mt-5">
                <label
                  htmlFor="inquiry-details"
                  className="block font-display text-2xl font-semibold text-[#111318]"
                >
                  Commission details or message
                </label>
                <textarea
                  id="inquiry-details"
                  name="details"
                  rows={4}
                  value={details}
                  onChange={(event) => setDetails(event.target.value)}
                  placeholder="Share preferred medium (graphite, charcoal, watercolor, etc.), size idea, or questions about the selected artwork."
                  className="mt-1.5 w-full resize-y rounded-xl border border-[#111318]/20 bg-[#FCFBF8] px-4 py-3 font-sans text-lg leading-relaxed text-[#111318] placeholder:text-[#6B7280] transition-colors hover:border-[#111318]/38 focus:outline-none focus-visible:border-[#2563EB] focus-visible:ring-1 focus-visible:ring-[#2563EB]"
                />
              </div>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="submit"
                  className="inline-flex h-12 w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-[#2563EB] px-7 font-sans text-lg text-white whitespace-nowrap shrink-0 shadow-[0_6px_18px_rgba(37,99,235,0.28)] transition-colors hover:bg-[#1D4ED8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Ask the Price of the Picture</span>
                </button>

                <p className="font-sans text-base text-[#3F4652]">
                  Opens WhatsApp with your draft message ready.
                </p>
              </div>

              {/* Accessible confirmation banner with direct WhatsApp fallback link */}
              {whatsappLink && preparedMessage && (
                <div
                  role="status"
                  aria-live="polite"
                  className="mt-6 rounded-2xl border border-[#2563EB]/38 bg-blue-50/80 p-4"
                >
                  <p className="font-display text-2xl font-bold text-[#111318]">
                    WhatsApp message ready — nothing is sent automatically.
                  </p>
                  <p className="mt-1 font-sans text-base text-[#272D38]">
                    If WhatsApp did not open in a new tab, use the link below to open your
                    prefilled message.
                  </p>

                  <pre className="mt-3 max-h-40 overflow-y-auto whitespace-pre-wrap rounded-xl border border-[#111318]/14 bg-white p-3 font-sans text-base leading-relaxed text-[#1F242E]">
                    {preparedMessage}
                  </pre>

                  <div className="mt-3.5 flex flex-wrap items-center gap-2.5">
                    <a
                      href={whatsappLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-[#2563EB] px-5 font-sans text-base text-white whitespace-nowrap transition-colors hover:bg-[#1D4ED8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
                    >
                      <span>Open WhatsApp</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>

                    <button
                      type="button"
                      onClick={handleCopyMessage}
                      className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full border border-[#111318]/20 bg-white px-4 font-sans text-base text-[#111318] whitespace-nowrap transition-colors hover:border-[#2563EB] hover:text-[#1D4ED8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
                    >
                      {copied ? (
                        <>
                          <Check className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4" aria-hidden="true" />
                          <span>Copy message</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
