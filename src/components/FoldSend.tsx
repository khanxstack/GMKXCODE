import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, RotateCcw, Send } from 'lucide-react';
import './FoldSend.css';

export interface FoldSendProps {
  onSend: () => Promise<void> | void;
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
  const [phase, setPhase] = useState<SendPhase>('idle');
  const timersRef = useRef<number[]>([]);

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
    if (phase === 'folding' || phase === 'flying' || phase === 'success') return;
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];

    try {
      await onSend();
    } catch {
      setPhase('error');
      schedule(() => setPhase('idle'), Math.max(900, resetDelay));
      return;
    }

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setPhase('success');
      schedule(() => setPhase('idle'), resetDelay);
      return;
    }

    setPhase('folding');
    schedule(() => {
      setPhase('flying');
      schedule(() => {
        setPhase('success');
        schedule(() => setPhase('idle'), resetDelay);
      }, flightDuration);
    }, foldDuration);
  };

  const currentBg =
    phase === 'success' ? successColor : phase === 'error' ? errorColor : background;

  return (
    <motion.button
      type="button"
      onClick={handleClick}
      disabled={phase === 'folding' || phase === 'flying'}
      animate={{
        width: phase === 'folding' || phase === 'flying' ? Math.max(64, height * 1.15) : width,
        borderRadius: phase === 'folding' || phase === 'flying' ? height * 0.5 : radius,
        backgroundColor: currentBg,
        color,
      }}
      transition={{ duration: Math.max(0.22, foldDuration / 1000 * 0.72), ease: [0.22, 1, 0.36, 1] }}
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
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
            className="gmkx-fold-inner"
          >
            <span>{label}</span>
            <Send className="w-3.5 h-3.5" aria-hidden="true" />
          </motion.span>
        )}

        {phase === 'folding' && (
          <motion.span
            key="folding"
            initial={{ opacity: 0, scale: 0.75, rotate: -18 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="gmkx-fold-inner"
            aria-label={pendingLabel}
          >
            <Send className="w-4 h-4" aria-hidden="true" />
          </motion.span>
        )}

        {phase === 'flying' && (
          <motion.span
            key="flying"
            initial={{ opacity: 1, x: 0, y: 0, scale: 1, rotate: 0 }}
            animate={{ opacity: 0, x: 46, y: -38, scale: 0.65, rotate: 18 }}
            transition={{ duration: Math.max(0.28, flightDuration / 1000), ease: [0.32, 0, 0.67, 0] }}
            className="gmkx-fold-inner"
            aria-label={pendingLabel}
          >
            <Send className="w-4 h-4" aria-hidden="true" />
          </motion.span>
        )}

        {phase === 'success' && (
          <motion.span
            key="success"
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.22 }}
            className="gmkx-fold-inner"
          >
            <Check className="w-4 h-4" aria-hidden="true" />
            <span>{successLabel}</span>
          </motion.span>
        )}

        {phase === 'error' && (
          <motion.span
            key="error"
            initial={{ opacity: 0, x: -4 }}
            animate={{ opacity: 1, x: [0, -4, 4, -2, 2, 0] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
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
