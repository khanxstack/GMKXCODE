import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import './DecryptedText.css';

export interface DecryptedTextProps {
  text: string;
  speed?: number;
  maxIterations?: number;
  sequential?: boolean;
  revealDirection?: 'start' | 'end' | 'center';
  useOriginalCharsOnly?: boolean;
  characters?: string;
  animateOn?: 'hover' | 'inView' | 'inViewHover';
  effect?: 'scramble' | 'fade';
  hoverRadius?: number;
  scrambleColor?: string;
  loop?: boolean;
  className?: string;
  encryptedClassName?: string;
  parentClassName?: string;
  onSettled?: () => void;
}

const DEFAULT_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#*%';

export function DecryptedText({
  text,
  speed = 45,
  maxIterations = 8,
  sequential = true,
  revealDirection = 'start',
  useOriginalCharsOnly = false,
  characters = DEFAULT_CHARS,
  animateOn = 'inViewHover',
  scrambleColor = '#AFAFAF',
  className = 'decrypted-revealed',
  encryptedClassName = 'decrypted-encrypted',
  parentClassName = 'gmkxcode-decrypted-heading',
  onSettled,
}: DecryptedTextProps) {
  const [displayText, setDisplayText] = useState(text);
  const [revealedSet, setRevealedSet] = useState<Set<number>>(() => {
    const s = new Set<number>();
    for (let i = 0; i < text.length; i++) s.add(i);
    return s;
  });
  const [isScrambling, setIsScrambling] = useState(false);

  const rootRef = useRef<HTMLSpanElement>(null);
  const timerRef = useRef<number>(0);
  const hasViewedRef = useRef(false);

  const getCharPool = useCallback(() => {
    if (useOriginalCharsOnly) {
      return Array.from(new Set(text.replace(/\s+/g, '').split('')));
    }
    return characters.split('');
  }, [characters, text, useOriginalCharsOnly]);

  const stopScramble = useCallback(() => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = 0;
    }
    setDisplayText(text);
    const all = new Set<number>();
    for (let i = 0; i < text.length; i++) all.add(i);
    setRevealedSet(all);
    setIsScrambling(false);
    onSettled?.();
  }, [onSettled, text]);

  const startScramble = useCallback(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      stopScramble();
      return;
    }

    if (timerRef.current) window.clearInterval(timerRef.current);
    const pool = getCharPool();
    const revealed = new Set<number>();
    let iteration = 0;
    setIsScrambling(true);

    const pickNextIndex = () => {
      const len = text.length;
      if (revealDirection === 'end') {
        for (let i = len - 1; i >= 0; i--) {
          if (!revealed.has(i)) return i;
        }
      } else if (revealDirection === 'center') {
        const mid = Math.floor(len / 2);
        for (let offset = 0; offset <= mid; offset++) {
          if (mid - offset >= 0 && !revealed.has(mid - offset)) return mid - offset;
          if (mid + offset < len && !revealed.has(mid + offset)) return mid + offset;
        }
      } else {
        for (let i = 0; i < len; i++) {
          if (!revealed.has(i)) return i;
        }
      }
      return -1;
    };

    timerRef.current = window.setInterval(() => {
      if (sequential) {
        if (revealed.size < text.length) {
          const idx = pickNextIndex();
          if (idx >= 0) revealed.add(idx);
          const nextChars = text
            .split('')
            .map((ch, i) => {
              if (ch === ' ') return ' ';
              if (revealed.has(i)) return ch;
              return pool[Math.floor(Math.random() * pool.length)] || ch;
            })
            .join('');
          setRevealedSet(new Set(revealed));
          setDisplayText(nextChars);
        } else {
          stopScramble();
        }
      } else {
        iteration += 1;
        if (iteration >= maxIterations) {
          stopScramble();
        } else {
          const nextChars = text
            .split('')
            .map((ch) => {
              if (ch === ' ') return ' ';
              return pool[Math.floor(Math.random() * pool.length)] || ch;
            })
            .join('');
          setRevealedSet(new Set());
          setDisplayText(nextChars);
        }
      }
    }, Math.max(20, speed));
  }, [getCharPool, maxIterations, revealDirection, sequential, speed, stopScramble, text]);

  useEffect(() => {
    setDisplayText(text);
    const all = new Set<number>();
    for (let i = 0; i < text.length; i++) all.add(i);
    setRevealedSet(all);
  }, [text]);

  useEffect(() => {
    if (animateOn !== 'inView' && animateOn !== 'inViewHover') return;
    const el = rootRef.current;
    if (!el) return;

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting) && !hasViewedRef.current) {
          hasViewedRef.current = true;
          startScramble();
          io.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
    };
  }, [animateOn, startScramble]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, []);

  const canHover = animateOn === 'hover' || animateOn === 'inViewHover';

  return (
    <motion.span
      ref={rootRef}
      className={parentClassName}
      aria-label={text}
      onMouseEnter={canHover ? startScramble : undefined}
      onFocus={canHover ? startScramble : undefined}
    >
      <span aria-hidden="true">
        {displayText.split('').map((ch, i) => {
          const revealed = !isScrambling || revealedSet.has(i) || ch === ' ';
          return (
            <span
              key={i}
              className={revealed ? className : encryptedClassName}
              style={!revealed ? { color: scrambleColor } : undefined}
            >
              {ch}
            </span>
          );
        })}
      </span>
    </motion.span>
  );
}
