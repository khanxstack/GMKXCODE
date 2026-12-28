import React, { useEffect, useRef, useState } from 'react';
import { useForm, ValidationError } from '@formspree/react';
import { AlertCircle, ArrowUpRight, CheckCircle2, Mail } from 'lucide-react';
import { TechText } from './TechText';
import { VariableProximity } from './VariableProximity';
import { FoldSend } from './FoldSend';
import { DitherVeil } from './DitherVeil';

const FORMSPREE_FORM_ID = 'xoewdpba';

const FIELD_LIMITS = {
  nameMax: 100,
  emailMax: 254,
  subjectMax: 150,
  messageMin: 10,
  messageMax: 5000,
} as const;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const SUCCESS_MESSAGE =
  "Your message has been received. Thank you for reaching out. I'll get back to you soon.";

type FieldName = 'name' | 'email' | 'subject' | 'message';
type FieldErrors = Partial<Record<FieldName, string>>;

type ContactFields = {
  name: string;
  email: string;
  subject: string;
  message: string;
  _gotcha?: string;
};

function validateFields(values: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): FieldErrors {
  const errors: FieldErrors = {};

  if (!values.name) {
    errors.name = 'Please enter your name.';
  } else if (values.name.length > FIELD_LIMITS.nameMax) {
    errors.name = `Name must be ${FIELD_LIMITS.nameMax} characters or fewer.`;
  }

  if (!values.email) {
    errors.email = 'Please enter your email address.';
  } else if (values.email.length > FIELD_LIMITS.emailMax) {
    errors.email = `Email must be ${FIELD_LIMITS.emailMax} characters or fewer.`;
  } else if (!EMAIL_PATTERN.test(values.email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!values.subject) {
    errors.subject = 'Please enter a subject.';
  } else if (values.subject.length > FIELD_LIMITS.subjectMax) {
    errors.subject = `Subject must be ${FIELD_LIMITS.subjectMax} characters or fewer.`;
  }

  if (!values.message) {
    errors.message = 'Please enter a message.';
  } else if (values.message.length < FIELD_LIMITS.messageMin) {
    errors.message = `Message must be at least ${FIELD_LIMITS.messageMin} characters.`;
  } else if (values.message.length > FIELD_LIMITS.messageMax) {
    errors.message = `Message must be ${FIELD_LIMITS.messageMax.toLocaleString()} characters or fewer.`;
  }

  return errors;
}

export function ContactSection() {
  const [formState, submitToFormspree, resetFormspree] =
    useForm<ContactFields>(FORMSPREE_FORM_ID);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [gotcha, setGotcha] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formBannerError, setFormBannerError] = useState('');
  const [hasServerError, setHasServerError] = useState(false);

  const introRef = useRef<HTMLParagraphElement>(null);
  const submittingLockRef = useRef(false);
  const lastSubmittedSignatureRef = useRef<string>('');
  const lastAttemptedSignatureRef = useRef<string>('');

  // Clear form fields only after Formspree confirms successful submission
  useEffect(() => {
    if (!formState.succeeded) return;
    lastSubmittedSignatureRef.current = lastAttemptedSignatureRef.current;
    setName('');
    setEmail('');
    setSubject('');
    setMessage('');
    setGotcha('');
    setFieldErrors({});
    setFormBannerError('');
    setHasServerError(false);
  }, [formState.succeeded]);

  // Surface a friendly, non-sensitive message on server/network errors while preserving inputs
  useEffect(() => {
    if (!formState.errors) return;
    const hasFormErrors = formState.errors.getFormErrors().length > 0;
    const hasFieldLevelErrors = formState.errors.getAllFieldErrors().length > 0;
    if (hasFormErrors) {
      setHasServerError(true);
      setFormBannerError(
        'We could not send your message right now. Please check your connection and try again, or email gmkasim.official@gmail.com directly.'
      );
    } else if (hasFieldLevelErrors) {
      setHasServerError(true);
      setFormBannerError('Please review the highlighted fields and try again.');
    }
  }, [formState.errors]);

  const clearErrorState = (field?: FieldName) => {
    if (field && fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (formBannerError) setFormBannerError('');
    if (hasServerError) setHasServerError(false);
    if (formState.succeeded) resetFormspree();
  };

  const handleFormSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (formState.submitting || submittingLockRef.current) return;

    const trimmed = {
      name: name.trim(),
      email: email.trim(),
      subject: subject.trim(),
      message: message.trim(),
    };

    const validation = validateFields(trimmed);
    if (Object.keys(validation).length > 0) {
      setFieldErrors(validation);
      setFormBannerError('Please fix the highlighted fields before sending.');
      setHasServerError(false);
      return;
    }

    const signature = `${trimmed.name}\u0000${trimmed.email.toLowerCase()}\u0000${trimmed.subject}\u0000${trimmed.message}`;
    if (
      lastSubmittedSignatureRef.current &&
      signature === lastSubmittedSignatureRef.current
    ) {
      setFormBannerError(
        'This exact message has already been sent. Please update your message if you would like to send another note.'
      );
      return;
    }

    setFieldErrors({});
    setFormBannerError('');
    setHasServerError(false);
    lastAttemptedSignatureRef.current = signature;
    submittingLockRef.current = true;

    try {
      const payload = new FormData();
      payload.append('name', trimmed.name);
      payload.append('email', trimmed.email);
      payload.append('subject', trimmed.subject);
      payload.append('message', trimmed.message);
      payload.append('_gotcha', gotcha);

      await submitToFormspree(payload);
    } catch {
      setHasServerError(true);
      setFormBannerError(
        'A network issue interrupted your submission. Your message is still here—please try again shortly.'
      );
    } finally {
      submittingLockRef.current = false;
    }
  };

  const hasClientError = Object.keys(fieldErrors).length > 0;
  const serverFieldHasError = (field: FieldName) =>
    Boolean(formState.errors?.getFieldErrors(field).length);
  const describedBy = (field: FieldName) => {
    const ids: string[] = [];
    if (fieldErrors[field]) ids.push(`contact-${field}-error`);
    if (serverFieldHasError(field)) ids.push(`contact-${field}-server-error`);
    return ids.length > 0 ? ids.join(' ') : undefined;
  };
  const showErrorState = hasClientError || hasServerError;

  const inputBaseClass =
    'w-full rounded-xl bg-transparent border px-4 py-3 text-base sm:text-sm text-[#E5E4E2] placeholder:text-[#77797D] focus:border-[#E5E4E2] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5E4E2]/70 transition-colors';

  return (
    <section
      id="contact"
      className="relative w-full max-w-6xl mx-auto px-6 md:px-10 py-20 md:py-28 grid grid-cols-12 gap-10 items-stretch scroll-mt-24"
    >
      {/* Left Completely Transparent Contact Form Container */}
      <div className="col-span-12 lg:col-span-6 bg-transparent border-0 shadow-none p-1 sm:p-4 flex flex-col justify-between gap-8">
        <div className="text-center flex flex-col items-center gap-3">
          <span className="text-xs font-mono uppercase tracking-[0.22em] text-[#92949A]">
            Get in Touch
          </span>

          <h2 className="sr-only">Let&apos;s Build Something.</h2>
          <div className="w-full">
            <TechText
              text="Let's Build Something."
              fontSize={94}
              fontWeight={600}
              align="center"
              color="#E5E4E2"
              accentColor="#C0C0C0"
              reach={130}
              selection
            />
          </div>

          <p
            ref={introRef}
            className="text-sm sm:text-base text-[#92949A] max-w-sm leading-relaxed text-pretty pt-1"
          >
            <VariableProximity
              label="Interested in collaborating or discussing software, networking, or security? Send a note below."
              fromFontVariationSettings="'wght' 380, 'opsz' 9"
              toFontVariationSettings="'wght' 740, 'opsz' 26"
              containerRef={introRef}
              radius={110}
              falloff="exponential"
              scale={1.01}
              lift={0.01}
            />
          </p>
        </div>

        <form onSubmit={handleFormSubmit} className="relative flex flex-col gap-5" noValidate>
          {/* Visually hidden Formspree honeypot (skipped by keyboard and screen readers) */}
          <div
            aria-hidden="true"
            className="absolute -left-[9999px] top-auto w-px h-px overflow-hidden opacity-0 pointer-events-none"
          >
            <label htmlFor="contact-gotcha">Leave this field blank</label>
            <input
              id="contact-gotcha"
              type="text"
              name="_gotcha"
              value={gotcha}
              onChange={(e) => setGotcha(e.target.value)}
              tabIndex={-1}
              autoComplete="off"
            />
          </div>

          {/* Name */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="contact-name"
              className="text-xs font-mono uppercase tracking-[0.12em] text-[#92949A]"
            >
              Name
            </label>
            <input
              id="contact-name"
              name="name"
              type="text"
              required
              autoComplete="name"
              maxLength={FIELD_LIMITS.nameMax}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                clearErrorState('name');
              }}
              placeholder="Your name"
              aria-invalid={Boolean(fieldErrors.name) || serverFieldHasError('name')}
              aria-describedby={describedBy('name')}
              className={`${inputBaseClass} ${
                fieldErrors.name || serverFieldHasError('name')
                  ? 'border-[#E58B8B]/80'
                  : 'border-[#55585E]/70'
              }`}
            />
            {fieldErrors.name && (
              <p
                id="contact-name-error"
                role="alert"
                className="text-xs text-[#F2B8B8] font-mono"
              >
                {fieldErrors.name}
              </p>
            )}
            <div id="contact-name-server-error" role={serverFieldHasError('name') ? 'alert' : undefined}>
              <ValidationError
                prefix="Name"
                field="name"
                errors={formState.errors}
                className="text-xs text-[#F2B8B8] font-mono"
              />
            </div>
          </div>

          {/* Email */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="contact-email"
              className="text-xs font-mono uppercase tracking-[0.12em] text-[#92949A]"
            >
              Email
            </label>
            <input
              id="contact-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              maxLength={FIELD_LIMITS.emailMax}
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                clearErrorState('email');
              }}
              placeholder="Your email"
              aria-invalid={Boolean(fieldErrors.email) || serverFieldHasError('email')}
              aria-describedby={describedBy('email')}
              className={`${inputBaseClass} ${
                fieldErrors.email || serverFieldHasError('email')
                  ? 'border-[#E58B8B]/80'
                  : 'border-[#55585E]/70'
              }`}
            />
            {fieldErrors.email && (
              <p
                id="contact-email-error"
                role="alert"
                className="text-xs text-[#F2B8B8] font-mono"
              >
                {fieldErrors.email}
              </p>
            )}
            <div id="contact-email-server-error" role={serverFieldHasError('email') ? 'alert' : undefined}>
              <ValidationError
                prefix="Email"
                field="email"
                errors={formState.errors}
                className="text-xs text-[#F2B8B8] font-mono"
              />
            </div>
          </div>

          {/* Subject */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="contact-subject"
              className="text-xs font-mono uppercase tracking-[0.12em] text-[#92949A]"
            >
              Subject
            </label>
            <input
              id="contact-subject"
              name="subject"
              type="text"
              required
              maxLength={FIELD_LIMITS.subjectMax}
              value={subject}
              onChange={(e) => {
                setSubject(e.target.value);
                clearErrorState('subject');
              }}
              placeholder="What is this regarding?"
              aria-invalid={
                Boolean(fieldErrors.subject) || serverFieldHasError('subject')
              }
              aria-describedby={describedBy('subject')}
              className={`${inputBaseClass} ${
                fieldErrors.subject || serverFieldHasError('subject')
                  ? 'border-[#E58B8B]/80'
                  : 'border-[#55585E]/70'
              }`}
            />
            {fieldErrors.subject && (
              <p
                id="contact-subject-error"
                role="alert"
                className="text-xs text-[#F2B8B8] font-mono"
              >
                {fieldErrors.subject}
              </p>
            )}
            <div id="contact-subject-server-error" role={serverFieldHasError('subject') ? 'alert' : undefined}>
              <ValidationError
                prefix="Subject"
                field="subject"
                errors={formState.errors}
                className="text-xs text-[#F2B8B8] font-mono"
              />
            </div>
          </div>

          {/* Message */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="contact-message"
                className="text-xs font-mono uppercase tracking-[0.12em] text-[#92949A]"
              >
                Message
              </label>
              <span
                aria-hidden="true"
                className="text-[10px] font-mono text-[#77797D] tabular-nums"
              >
                {message.length} / {FIELD_LIMITS.messageMax}
              </span>
            </div>
            <textarea
              id="contact-message"
              name="message"
              rows={4}
              required
              minLength={FIELD_LIMITS.messageMin}
              maxLength={FIELD_LIMITS.messageMax}
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                clearErrorState('message');
              }}
              placeholder="Tell me about your idea or inquiry..."
              aria-invalid={
                Boolean(fieldErrors.message) || serverFieldHasError('message')
              }
              aria-describedby={describedBy('message')}
              className={`${inputBaseClass} resize-none ${
                fieldErrors.message || serverFieldHasError('message')
                  ? 'border-[#E58B8B]/80'
                  : 'border-[#55585E]/70'
              }`}
            />
            {fieldErrors.message && (
              <p
                id="contact-message-error"
                role="alert"
                className="text-xs text-[#F2B8B8] font-mono"
              >
                {fieldErrors.message}
              </p>
            )}
            <div id="contact-message-server-error" role={serverFieldHasError('message') ? 'alert' : undefined}>
              <ValidationError
                prefix="Message"
                field="message"
                errors={formState.errors}
                className="text-xs text-[#F2B8B8] font-mono"
              />
            </div>
          </div>

          <div className="pt-1 flex flex-col items-center sm:items-start gap-3">
            <FoldSend
              type="submit"
              disabled={formState.submitting}
              isSubmitting={formState.submitting}
              isSucceeded={formState.succeeded}
              isError={showErrorState && !formState.submitting}
              label="Send Message"
              pendingLabel="Sending"
              successLabel="Message Sent"
              retryLabel="Try Again"
              background="#C0C0C0"
              color="#090A0D"
              successColor="#E5E4E2"
              errorColor="#E5E4E2"
              width={190}
              height={52}
              radius={15}
              foldDuration={480}
              flightDuration={570}
              resetDelay={1700}
            />

            <p className="text-[11px] leading-relaxed text-[#92949A] text-center sm:text-left max-w-md">
              Your submitted details are used solely to respond to your enquiry and delivered
              via Formspree over HTTPS. Please avoid sharing passwords, payment details, or
              sensitive personal information.
            </p>
          </div>

          {formState.succeeded && (
            <div
              role="status"
              aria-live="polite"
              className="rounded-xl px-4 py-3 text-xs flex items-start gap-2.5 border border-[#C0C0C0]/45 text-[#E5E4E2]"
            >
              <CheckCircle2
                className="w-4 h-4 shrink-0 mt-0.5 text-[#E5E4E2]"
                aria-hidden="true"
              />
              <div className="flex flex-col gap-1">
                <span>{SUCCESS_MESSAGE}</span>
                <a
                  href="mailto:gmkasim.official@gmail.com"
                  className="inline-flex items-center gap-1 text-[#E5E4E2] underline underline-offset-2"
                >
                  <Mail className="w-3 h-3" aria-hidden="true" />
                  <span>Open mail client</span>
                </a>
              </div>
            </div>
          )}

          {!formState.succeeded && formBannerError && (
            <div
              role="alert"
              className="rounded-xl px-4 py-3 text-xs flex items-start gap-2.5 border border-[#92949A]/55 text-[#E5E4E2]"
            >
              <AlertCircle
                className="w-4 h-4 shrink-0 mt-0.5 text-[#E5E4E2]"
                aria-hidden="true"
              />
              <div className="flex flex-col gap-1">
                <span>{formBannerError}</span>
                {hasServerError && (
                  <a
                    href="mailto:gmkasim.official@gmail.com"
                    className="inline-flex items-center gap-1 text-[#E5E4E2] underline underline-offset-2"
                  >
                    <Mail className="w-3 h-3" aria-hidden="true" />
                    <span>Email gmkasim.official@gmail.com directly</span>
                  </a>
                )}
              </div>
            </div>
          )}
        </form>
      </div>

      {/* Right Interactive OGL DitherVeil Portrait */}
      <div className="col-span-12 lg:col-span-6 relative rounded-3xl overflow-hidden bg-transparent border-0 shadow-none min-h-[360px] sm:min-h-[460px]">
        <DitherVeil
          src="/assets/aistudio/ilr_change_background_color_to_black_f8e8289d_2K_c4ba9d7e.jpg"
          alt="Ghulam Mohammed Khan Asim portrait"
          fit="cover"
          pattern="floyd"
          palette="duotone"
          pixelSize={2}
          levels={2}
          inkColor="#050507"
          paperColor="#E5E5E7"
          contrast={1.15}
          brightness={0}
          revealRadius={190}
          softness={0.65}
          linger={1}
          rimColor="#BFC0C2"
          rim={0}
          reverse={false}
          wander={false}
          clickBurst={true}
          transparentBg={true}
          style={{ position: 'absolute', inset: 0 }}
        />

        <div className="absolute inset-x-0 bottom-6 flex justify-center pointer-events-none">
          <a
            href="https://github.com/khanxstack"
            target="_blank"
            rel="noopener noreferrer"
            className="pointer-events-auto inline-flex items-center gap-2 rounded-full bg-[#090A0D]/88 text-[#E5E4E2] border border-[#55585E] px-5 py-2.5 text-xs font-semibold hover:bg-[#E5E4E2] hover:text-[#090A0D] transition-colors shadow-xl"
          >
            <ArrowUpRight className="w-3.5 h-3.5" />
            <span>Connect on GitHub</span>
          </a>
        </div>
      </div>
    </section>
  );
}
