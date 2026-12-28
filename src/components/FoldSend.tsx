import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Loader2, RotateCcw, Send } from 'lucide-react';
import './FoldSend.css';

export interface FoldSendProps {
  onSend?: () => Promise<void> | void;
  type?: 'button' | 'submit';
  disabled?: boolean;
  isSubmitting?: boolean;
  isSucceeded?: boolean;
  isError?: boolean;
  label?: string;
  pendingLabel?: string;
  successLabel?: string;
  retryLabel?: string;
  background?: string;
  color?: string;
  successColor?: string;
  errorColor?: string;
  width?: number;
  height?: number;
  radius?: number;
  foldDuration?: number;
  flightDuration?: number;
  resetDelay?: number;
  className?: string;
}

type SendPhase = 'idle' | 'folding' | 'flying' | 'success' | 'error';

export function FoldSend({
  onSend,
  type = 'button',
  disabled = false,
  isSubmitting,
  isSucceeded,
  isError,
  label = 'Send Message',
  pendingLabel = 'Sending',
  successLabel = 'Message Sent',
  retryLabel = 'Try Again',
  background = '#C0C0C0',
  color = '#090A0D',
  successColor = '#C0C0C0',
  errorColor = '#E5E4E2',
  width = 190,
  height = 52,
  radius = 15,
  foldDuration = 480,
  flightDuration = 570,
  resetDelay = 1700,
  className = '',
}: FoldSendProps) {
  const [innerPhase, setInnerPhase] = useState<SendPhase>('idle');
  const timersRef = useRef<number[]>([]);
  const controlled =
    typeof isSubmitting === 'boolean' ||
    typeof isSucceeded === 'boolean' ||
    typeof isError === 'boolean';

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const schedule = (fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
  };

  const handleClick = async () => {
    if (type === 'submit' || controlled || !onSend) return;
    if (innerPhase === 'folding' || innerPhase === 'flying' || innerPhase === 'success') {
      return;
    }
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];

    try {
      await onSend();
    } catch {
      setInnerPhase('error');
      schedule(() => setInnerPhase('idle'), Math.max(900, resetDelay));
      return;
    }

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setInnerPhase('success');
      schedule(() => setInnerPhase('idle'), resetDelay);
      return;
    }

    setInnerPhase('folding');
    schedule(() => {
      setInnerPhase('flying');
      schedule(() => {
        setInnerPhase('success');
        schedule(() => setInnerPhase('idle'), resetDelay);
      }, flightDuration);
    }, foldDuration);
  };

  const phase: SendPhase = controlled
    ? isSubmitting
      ? 'folding'
      : isSucceeded
        ? 'success'
        : isError
          ? 'error'
          : 'idle'
    : innerPhase;

  const isLocked = disabled || phase === 'folding' || phase === 'flying';
  const currentBg =
    phase === 'success' ? successColor : phase === 'error' ? errorColor : background;
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  return (
    <motion.button
      type={type}
      onClick={type === 'button' ? handleClick : undefined}
      disabled={isLocked}
      aria-busy={phase === 'folding' || phase === 'flying'}
      animate={{
        width:
          !prefersReduced && (phase === 'folding' || phase === 'flying')
            ? Math.max(64, height * 1.15)
            : width,
        borderRadius:
          !prefersReduced && (phase === 'folding' || phase === 'flying')
            ? height * 0.5
            : radius,
        backgroundColor: currentBg,
        color,
      }}
      transition={{
        duration: prefersReduced ? 0 : Math.max(0.22, (foldDuration / 1000) * 0.72),
        ease: [0.22, 1, 0.36, 1],
      }}
      style={{
        height: `${height}px`,
      }}
      className={`gmkx-fold-send ${className}`.trim()}
      aria-live="polite"
    >
      <AnimatePresence mode="wait" initial={false}>
        {phase === 'idle' && (
          <motion.span
            key="idle"
            initial={prefersReduced ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: prefersReduced ? 0 : 0.18 }}
            className="gmkx-fold-inner"
          >
            <span>{label}</span>
            <Send className="w-3.5 h-3.5" aria-hidden="true" />
          </motion.span>
        )}

        {phase === 'folding' && (
          <motion.span
            key="folding"
            initial={prefersReduced ? false : { opacity: 0, scale: 0.75 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={prefersReduced ? undefined : { opacity: 0 }}
            transition={{ duration: prefersReduced ? 0 : 0.22 }}
            className="gmkx-fold-inner"
            aria-label={pendingLabel}
          >
            <Loader2
              className={`w-4 h-4 ${prefersReduced ? '' : 'animate-spin'}`}
              aria-hidden="true"
            />
            {prefersReduced && <span>{pendingLabel}</span>}
          </motion.span>
        )}

        {phase === 'flying' && (
          <motion.span
            key="flying"
            initial={{ opacity: 1, x: 0, y: 0, scale: 1, rotate: 0 }}
            animate={{ opacity: 0, x: 46, y: -38, scale: 0.65, rotate: 18 }}
            transition={{
              duration: Math.max(0.28, flightDuration / 1000),
              ease: [0.32, 0, 0.67, 0],
            }}
            className="gmkx-fold-inner"
            aria-label={pendingLabel}
          >
            <Send className="w-4 h-4" aria-hidden="true" />
          </motion.span>
        )}

        {phase === 'success' && (
          <motion.span
            key="success"
            initial={prefersReduced ? false : { opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={prefersReduced ? undefined : { opacity: 0, scale: 0.9 }}
            transition={{ duration: prefersReduced ? 0 : 0.22 }}
            className="gmkx-fold-inner"
          >
            <Check className="w-4 h-4" aria-hidden="true" />
            <span>{successLabel}</span>
          </motion.span>
        )}

        {phase === 'error' && (
          <motion.span
            key="error"
            initial={prefersReduced ? false : { opacity: 0, x: -4 }}
            animate={prefersReduced ? { opacity: 1 } : { opacity: 1, x: [0, -4, 4, -2, 2, 0] }}
            exit={prefersReduced ? undefined : { opacity: 0 }}
            transition={{ duration: prefersReduced ? 0 : 0.35 }}
            className="gmkx-fold-inner"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{retryLabel}</span>
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}
