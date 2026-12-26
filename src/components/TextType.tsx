import React, { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import './TextType.css';

export interface TextTypeProps {
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span' | 'div';
  text: string;
  typingSpeed?: number;
  initialDelay?: number;
  pauseDuration?: number;
  deletingSpeed?: number;
  loop?: boolean;
  deleteMode?: 'backspace' | 'clear';
  typeEffect?: 'fade' | 'instant' | 'rise';
  mistakes?: number;
  cursorStyle?: 'bar' | 'block' | 'underscore';
  cursorGlide?: boolean;
  showCursor?: boolean;
  startOnVisible?: boolean;
  className?: string;
}

export function TextType({
  as = 'h1',
  text,
  typingSpeed = 85,
  initialDelay = 500,
  pauseDuration: _pauseDuration = 2000,
  deletingSpeed: _deletingSpeed = 0,
  loop: _loop = false,
  typeEffect = 'fade',
  mistakes: _mistakes = 0,
  cursorStyle = 'bar',
  cursorGlide = false,
  showCursor = false,
  startOnVisible = true,
  className = '',
}: TextTypeProps) {
  const containerRef = useRef<HTMLElement | null>(null);
  const [hasStarted, setHasStarted] = useState(!startOnVisible);
  const [reducedMotion, setReducedMotion] = useState(false);

  const words = useMemo(() => text.split(' ').filter(Boolean), [text]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  useEffect(() => {
    if (!startOnVisible || hasStarted) return;
    const node = containerRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setHasStarted(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [startOnVisible, hasStarted]);

  useEffect(() => {
    const node = containerRef.current;
    if (!node || reducedMotion || !hasStarted) return;

    const chars = Array.from(node.querySelectorAll<HTMLElement>('.gmkx-text-type-char'));
    if (chars.length === 0) return;

    const stepSec = Math.max(0.018, typingSpeed / 1000);
    const delaySec = Math.max(0, initialDelay / 1000);

    const tl = gsap.timeline({ delay: delaySec });

    if (typeEffect === 'instant') {
      tl.set(chars, { opacity: 0, y: 0 });
      chars.forEach((char, i) => {
        tl.set(char, { opacity: 1 }, i * stepSec);
      });
    } else if (typeEffect === 'rise') {
      tl.fromTo(
        chars,
        { opacity: 0, y: 12 },
        {
          opacity: 1,
          y: 0,
          duration: Math.max(0.28, stepSec * 3.8),
          ease: 'power3.out',
          stagger: stepSec,
        }
      );
    } else {
      // Smooth editorial fade reveal
      tl.fromTo(
        chars,
        { opacity: 0, y: 6, filter: 'blur(3px)' },
        {
          opacity: 1,
          y: 0,
          filter: 'blur(0px)',
          duration: Math.max(0.32, stepSec * 4.4),
          ease: 'power2.out',
          stagger: stepSec,
          clearProps: 'filter',
        }
      );
    }

    return () => {
      tl.kill();
    };
  }, [hasStarted, reducedMotion, typingSpeed, initialDelay, typeEffect, text]);

  const Tag = as;

  return (
    <Tag
      ref={containerRef as React.RefObject<never>}
      aria-label={text}
      className={`gmkx-text-type ${className}`.trim()}
    >
      {words.map((word, wIdx) => (
        <span key={`${word}-${wIdx}`} className="gmkx-text-type-word" aria-hidden="true">
          {word.split('').map((ch, cIdx) => (
            <span
              key={`${wIdx}-${cIdx}`}
              className={`gmkx-text-type-char ${reducedMotion ? 'is-revealed' : ''}`.trim()}
            >
              {ch}
            </span>
          ))}
        </span>
      ))}
      {showCursor && (
        <span
          aria-hidden="true"
          data-style={cursorStyle}
          data-glide={cursorGlide ? 'true' : 'false'}
          className="gmkx-text-type-cursor"
        />
      )}
    </Tag>
  );
}
