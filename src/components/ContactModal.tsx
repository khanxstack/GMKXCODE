import { useEffect, useRef, useState } from 'react';

interface ContactModalProps {
  open: boolean;
  initialProjectTitle: string | null;
  onClose: () => void;
  onSuccess: () => void;
}

const CONTACT_ENDPOINT = 'https://formspree.io/f/xoewdpba';
const TOPICS = ['Full-Stack Web', 'AI / ML Pipeline', 'Automation', 'General Inquiry'];

export function ContactModal({
  open,
  initialProjectTitle,
  onClose,
  onSuccess,
}: ContactModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const [selectedTopic, setSelectedTopic] = useState('Full-Stack Web');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');

  const [nameError, setNameError] = useState(false);
  const [emailError, setEmailError] = useState(false);
  const [messageError, setMessageError] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      setName('');
      setEmail('');
      setNameError(false);
      setEmailError(false);
      setMessageError(false);
      setSubmitError(null);
      if (initialProjectTitle) {
        setMessage(
          `Hi GMKXCODE, I'd like to discuss "${initialProjectTitle}" and explore working together.`
        );
      } else {
        setMessage('');
      }
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open, initialProjectTitle]);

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
          topic: selectedTopic,
          message: message.trim(),
          source: 'GMKXCODE Contact Modal',
        }),
      });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || 'Submission failed. Please check your connection and try again.');
      }
      onClose();
      onSuccess();
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Unable to transmit message. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <dialog
      id="contact-modal"
      ref={dialogRef}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      aria-labelledby="contact-modal-title"
      aria-describedby="contact-modal-subtitle"
      className="bg-surface-container border border-outline-variant rounded-xl p-gutter-lg md:p-gutter-xl text-on-surface max-w-xl w-[calc(100%-2rem)] sm:w-full"
    >
      <header className="flex items-start justify-between gap-4 pb-4 border-b border-outline-variant">
        <div className="flex flex-col gap-1">
          <span id="contact-modal-badge" className="font-label text-label-sm text-primary">
            {initialProjectTitle ? `INQUIRY // ${initialProjectTitle.toUpperCase()}` : 'DIRECT TRANSMISSION'}
          </span>
          <h2 id="contact-modal-title" className="font-headline text-headline-md text-on-surface">
            Start a Conversation
          </h2>
          <p id="contact-modal-subtitle" className="font-body text-body-md text-on-surface-variant">
            Select a focus area or share your project details directly.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close dialog"
          className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface-container-high text-on-surface border border-outline-variant hover:border-primary hover:text-primary transition-colors shrink-0"
        >
          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
            close
          </span>
        </button>
      </header>

      <form id="modal-contact-form" noValidate onSubmit={handleSubmit} className="pt-5 flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <span className="font-label text-label-sm text-outline">INQUIRY TOPIC</span>
          <div id="modal-topic-chips" className="flex flex-wrap gap-2">
            {TOPICS.map((topic) => {
              const active = selectedTopic === topic;
              return (
                <button
                  key={topic}
                  type="button"
                  onClick={() => setSelectedTopic(topic)}
                  className={`topic-chip px-3.5 py-1.5 rounded-full border font-label text-label-md transition-colors ${
                    active
                      ? 'border-primary bg-primary text-on-primary'
                      : 'border-outline-variant bg-surface-container-low text-on-surface-variant hover:border-primary'
                  }`}
                >
                  {topic}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface-variant">Your Name</span>
            <input
              id="modal-contact-name"
              type="text"
              required
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (nameError) setNameError(false);
              }}
              aria-invalid={nameError || undefined}
              placeholder="Alex Rivera"
              className="w-full px-4 py-2.5 rounded-md bg-surface-container-lowest border border-outline-variant text-on-surface placeholder-outline font-body text-body-md transition-colors focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
            {nameError && (
              <span role="alert" className="font-label text-label-sm text-error">
                Name is required.
              </span>
            )}
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-on-surface-variant">Email Address</span>
            <div className="relative flex items-center">
              <span className="material-symbols-outlined absolute left-3.5 text-outline text-title-lg" aria-hidden="true">
                mail
              </span>
              <input
                id="modal-contact-email"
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
                className="w-full pl-11 pr-4 py-2.5 rounded-md bg-surface-container-lowest border border-outline-variant text-on-surface placeholder-outline font-body text-body-md transition-colors focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </div>
            {emailError && (
              <span role="alert" className="font-label text-label-sm text-error">
                Valid email required.
              </span>
            )}
          </label>
        </div>

        <label className="flex flex-col gap-1.5">
          <span className="font-label text-label-md text-on-surface-variant">Message</span>
          <textarea
            id="modal-contact-message"
            rows={3}
            required
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              if (messageError) setMessageError(false);
            }}
            aria-invalid={messageError || undefined}
            placeholder="Describe your project, role, or timeline..."
            className="w-full px-4 py-2.5 rounded-md bg-surface-container-lowest border border-outline-variant text-on-surface placeholder-outline font-body text-body-md transition-colors focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none resize-none"
          />
          {messageError && (
            <span role="alert" className="font-label text-label-sm text-error">
              Please enter at least 10 characters.
            </span>
          )}
        </label>

        {submitError && (
          <div
            id="modal-submit-error"
            role="alert"
            className="flex items-center gap-2 px-4 py-2.5 rounded-md bg-surface-container-low border border-error text-error"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              error
            </span>
            <span className="font-label text-label-md">{submitError}</span>
          </div>
        )}

        <footer className="flex items-center justify-end gap-3 pt-4 border-t border-outline-variant">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-full bg-surface-container-high text-on-surface border border-outline-variant font-body text-label-lg hover:border-primary transition-colors"
          >
            Cancel
          </button>
          <button
            id="modal-submit-btn"
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-primary text-on-primary font-body text-label-lg hover:scale-105 transition-transform disabled:opacity-50 disabled:pointer-events-none"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              send
            </span>
            <span id="modal-submit-label">{isSubmitting ? 'Transmitting...' : 'Send Transmission'}</span>
          </button>
        </footer>
      </form>
    </dialog>
  );
}
