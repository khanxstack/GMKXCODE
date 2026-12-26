import React, { useRef, useState } from 'react';
import { ArrowUpRight, CheckCircle2, Mail } from 'lucide-react';
import { TechText } from './TechText';
import { VariableProximity } from './VariableProximity';
import { FoldSend } from './FoldSend';
import { DitherVeil } from './DitherVeil';

export function ContactSection() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'error' | 'sent'>('idle');
  const [feedback, setFeedback] = useState('');
  const introRef = useRef<HTMLParagraphElement>(null);

  const validateAndSubmit = async (): Promise<void> => {
    if (!name.trim() || !email.trim() || !message.trim()) {
      setStatus('error');
      setFeedback('Please fill in your name, email, and message before sending.');
      throw new Error('Missing required fields');
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setStatus('error');
      setFeedback('Please enter a valid email address.');
      throw new Error('Invalid email format');
    }

    const senderName = name.trim();
    setStatus('sent');
    setFeedback(
      `Thanks, ${senderName}! Your note has been prepared. You can also email gmkasim.official@gmail.com directly.`
    );
    setName('');
    setEmail('');
    setMessage('');
  };

  const handleFormSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    void validateAndSubmit().catch(() => {});
  };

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

        <form onSubmit={handleFormSubmit} className="flex flex-col gap-5" noValidate>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-mono uppercase tracking-[0.12em] text-[#92949A]">
              Name
            </span>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (status !== 'idle') setStatus('idle');
              }}
              placeholder="Your name"
              className="w-full rounded-xl bg-transparent border border-[#55585E]/70 px-4 py-3 text-sm text-[#E5E4E2] placeholder:text-[#77797D] focus:border-[#E5E4E2] outline-none transition-colors"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-mono uppercase tracking-[0.12em] text-[#92949A]">
              Email
            </span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (status !== 'idle') setStatus('idle');
              }}
              placeholder="Your email"
              className="w-full rounded-xl bg-transparent border border-[#55585E]/70 px-4 py-3 text-sm text-[#E5E4E2] placeholder:text-[#77797D] focus:border-[#E5E4E2] outline-none transition-colors"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-mono uppercase tracking-[0.12em] text-[#92949A]">
              Message
            </span>
            <textarea
              rows={4}
              required
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                if (status !== 'idle') setStatus('idle');
              }}
              placeholder="Tell me about your idea or inquiry..."
              className="w-full rounded-xl bg-transparent border border-[#55585E]/70 px-4 py-3 text-sm text-[#E5E4E2] placeholder:text-[#77797D] focus:border-[#E5E4E2] outline-none transition-colors resize-none"
            />
          </label>

          <div className="pt-1 flex justify-center sm:justify-start">
            <FoldSend
              onSend={validateAndSubmit}
              label="Send Message"
              pendingLabel="Sending"
              successLabel="Message Sent"
              retryLabel="Try Again"
              background="#C0C0C0"
              color="#090A0D"
              successColor="#C0C0C0"
              errorColor="#E5E4E2"
              width={190}
              height={52}
              radius={15}
              foldDuration={480}
              flightDuration={570}
              resetDelay={1700}
            />
          </div>

          {status !== 'idle' && (
            <div
              role="status"
              className={`rounded-xl px-4 py-3 text-xs flex items-start gap-2 border ${
                status === 'sent'
                  ? 'border-[#C0C0C0]/45 text-[#E5E4E2]'
                  : 'border-[#92949A]/50 text-[#D8D8D5]'
              }`}
            >
              {status === 'sent' && <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#E5E4E2]" />}
              <div className="flex flex-col gap-1">
                <span>{feedback}</span>
                {status === 'sent' && (
                  <a
                    href="mailto:gmkasim.official@gmail.com"
                    className="inline-flex items-center gap-1 text-[#E5E4E2] underline underline-offset-2"
                  >
                    <Mail className="w-3 h-3" />
                    <span>Open mail client</span>
                  </a>
                )}
              </div>
            </div>
          )}
        </form>
      </div>

      {/* Right Interactive OGL DitherVeil Portrait */}
      <div className="col-span-12 lg:col-span-6 relative rounded-3xl overflow-hidden bg-transparent border-0 shadow-none min-h-[460px]">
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
