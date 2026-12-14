import { useState } from 'react';

interface ContactSectionProps {
  onSuccess: () => void;
}

const CONTACT_ENDPOINT = 'https://formspree.io/f/xoewdpba';

export function ContactSection({ onSuccess }: ContactSectionProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');

  const [nameError, setNameError] = useState(false);
  const [emailError, setEmailError] = useState(false);
  const [messageError, setMessageError] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setSubmitError(null);
    const isNameOk = Boolean(name.trim());
    const isEmailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
    const isMessageOk = message.trim().length >= 10;

    setNameError(!isNameOk);
    setEmailError(!isEmailOk);
    setMessageError(!isMessageOk);

    if (!isNameOk || !isEmailOk || !isMessageOk) return;

    setIsSubmitting(true);
    try {
      const response = await fetch(CONTACT_ENDPOINT, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          message: message.trim(),
          source: 'GMKXCODE On-Page Contact Form',
        }),
      });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || 'Submission failed. Please check your connection and try again.');
      }
      setName('');
      setEmail('');
      setMessage('');
      onSuccess();
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Transmission failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="contact" className="py-16 md:py-section">
      <div className="gs-reveal bg-surface-container-low border border-outline-variant rounded-xl p-gutter-lg md:p-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-5 flex flex-col gap-4">
          <span className="font-label text-label-md text-primary">INITIATE COLLABORATION</span>
          <h2 className="font-headline text-display-md-mobile md:text-display-md text-on-surface text-balance">
            Let’s Build Something Remarkable
          </h2>
          <p className="font-body text-body-md text-on-surface-variant max-w-prose">
            Whether you need a Python full-stack engineer, an AI automation prototype, or a sharp interactive web
            product, send a note directly.
          </p>

          <div className="flex flex-col gap-1.5 pt-4">
            <a
              id="contact-email-link"
              href="mailto:gmkasim.official@gmail.com"
              aria-label="Send email to gmkasim.official@gmail.com"
              title="Send Email"
              data-cursor-label="EMAIL"
              className="group relative self-start inline-flex items-center gap-2.5 px-3 py-1.5 -ml-3 rounded-full border border-transparent text-on-surface-variant hover:text-primary hover:border-primary/40 hover:-translate-y-0.5 transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <span className="material-symbols-outlined text-primary text-title-lg" aria-hidden="true">
                alternate_email
              </span>
              <span className="font-label text-label-md">gmkasim.official@gmail.com</span>
              <span
                role="tooltip"
                className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap px-2.5 py-1 rounded-md bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-sm opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-200 shadow-lg"
              >
                Send Email
              </span>
            </a>

            <a
              id="contact-github-link"
              href="https://github.com/khanxstack"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub Profile"
              title="GitHub Profile"
              data-cursor-label="GITHUB"
              className="group relative self-start inline-flex items-center gap-2.5 px-3 py-1.5 -ml-3 rounded-full border border-transparent text-on-surface-variant hover:text-primary hover:border-primary/40 hover:-translate-y-0.5 transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <span className="material-symbols-outlined text-primary text-title-lg" aria-hidden="true">
                code_blocks
              </span>
              <span className="font-label text-label-md">github.com/khanxstack</span>
              <span
                role="tooltip"
                className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap px-2.5 py-1 rounded-md bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-sm opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-200 shadow-lg"
              >
                GitHub Profile
              </span>
            </a>

            <a
              id="contact-linkedin-link"
              href="https://www.linkedin.com/in/gmkasim"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn Profile"
              title="LinkedIn Profile"
              data-cursor-label="LINKEDIN"
              className="linkedin-social-link group relative self-start inline-flex items-center gap-2.5 px-3 py-1.5 -ml-3 rounded-full border border-transparent text-on-surface-variant hover:-translate-y-0.5 transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <svg className="w-4 h-4 fill-current shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
              </svg>
              <span className="font-label text-label-md">linkedin.com/in/gmkasim</span>
              <span
                role="tooltip"
                className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap px-2.5 py-1 rounded-md bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-sm opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-200 shadow-lg"
              >
                LinkedIn Profile
              </span>
            </a>
          </div>
        </div>

        <form id="contact-form" noValidate onSubmit={handleSubmit} className="lg:col-span-7 flex flex-col gap-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <label className="flex flex-col gap-2">
              <span className="font-label text-label-md text-on-surface-variant">Your Name</span>
              <input
                id="contact-name"
                name="name"
                type="text"
                required
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (nameError) setNameError(false);
                }}
                aria-invalid={nameError || undefined}
                placeholder="Alex Rivera"
                className="w-full px-4 py-3 rounded-md bg-surface-container-lowest border border-outline-variant text-on-surface placeholder-outline font-body text-body-md transition-colors focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
              {nameError && (
                <span role="alert" className="font-label text-label-sm text-error">
                  Please enter your name.
                </span>
              )}
            </label>

            <label className="flex flex-col gap-2">
              <span className="font-label text-label-md text-on-surface-variant">Email Address</span>
              <div className="relative flex items-center">
                <span className="material-symbols-outlined absolute left-4 text-outline text-title-lg" aria-hidden="true">
                  mail
                </span>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (emailError) setEmailError(false);
                  }}
                  aria-invalid={emailError || undefined}
                  placeholder="you@company.com"
                  inputMode="email"
                  className="w-full pl-11 pr-4 py-3 rounded-md bg-surface-container-lowest border border-outline-variant text-on-surface placeholder-outline font-body text-body-md transition-colors focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                />
              </div>
              {emailError && (
                <span role="alert" className="font-label text-label-sm text-error">
                  Please enter a valid email address.
                </span>
              )}
            </label>
          </div>

          <label className="flex flex-col gap-2">
            <span className="font-label text-label-md text-on-surface-variant">Project or Role Details</span>
            <textarea
              id="contact-message"
              name="message"
              rows={4}
              required
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                if (messageError) setMessageError(false);
              }}
              aria-invalid={messageError || undefined}
              placeholder="Tell me about the system, timeline, or role..."
              className="w-full px-4 py-3 rounded-md bg-surface-container-lowest border border-outline-variant text-on-surface placeholder-outline font-body text-body-md transition-colors focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none resize-none"
            />
            {messageError && (
              <span role="alert" className="font-label text-label-sm text-error">
                Please share a brief message (at least 10 characters).
              </span>
            )}
          </label>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
            <button
              id="contact-submit-btn"
              type="submit"
              disabled={isSubmitting}
              data-magnetic="true"
              data-cursor-label="SEND"
              className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-primary text-on-primary font-body text-label-lg transition-transform duration-200 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-50 disabled:pointer-events-none"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                send
              </span>
              <span id="contact-submit-label">{isSubmitting ? 'Sending...' : 'Send Message'}</span>
            </button>

            {submitError && (
              <div
                id="contact-submit-error"
                role="alert"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-surface-container-high border border-error text-error"
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  error
                </span>
                <span className="font-label text-label-md">{submitError}</span>
              </div>
            )}
          </div>
        </form>
      </div>
    </section>
  );
}
