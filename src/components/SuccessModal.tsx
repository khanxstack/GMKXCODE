import { useEffect, useRef } from 'react';

interface SuccessModalProps {
  open: boolean;
  onClose: () => void;
}

export function SuccessModal({ open, onClose }: SuccessModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      id="success-modal"
      ref={dialogRef}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      aria-labelledby="success-modal-heading"
      aria-describedby="success-modal-desc"
      className="bg-surface-container border electric-lime-border electric-lime-glow rounded-xl p-gutter-lg md:p-gutter-xl text-on-surface max-w-md w-[calc(100%-2rem)] sm:w-full"
    >
      <div className="py-4 flex flex-col items-center text-center gap-6">
        <div className="relative w-24 h-24 rounded-full bg-surface-container-lowest border electric-lime-border flex items-center justify-center">
          {open && (
            <svg className="w-16 h-16" viewBox="0 0 64 64" fill="none" aria-hidden="true">
              <circle
                id="confirm-success-ring"
                className="animate-draw-circle"
                cx="32"
                cy="32"
                r="26"
                stroke="#A3E635"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <path
                id="confirm-success-check"
                className="animate-draw-check"
                d="M20 33.5L28 41.5L44 24.5"
                stroke="#A3E635"
                strokeWidth="3.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          )}
        </div>

        <div className="flex flex-col gap-2.5">
          <span className="font-label text-label-sm electric-lime-text tracking-widest">GMKXCODE // CONFIRMED</span>
          <h2 id="success-modal-heading" className="font-headline text-headline-lg-mobile md:text-headline-md text-on-surface">
            MESSAGE SENT SUCCESSFULLY!
          </h2>
          <p id="success-modal-desc" className="font-body text-body-md text-on-surface-variant max-w-prose">
            Thank you for reaching out. I&apos;ve received your message and will get back to you soon.
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="electric-lime-btn inline-flex items-center justify-center gap-2 px-7 py-3 rounded-full font-body text-label-lg transition-transform duration-200 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
            arrow_back
          </span>
          <span>Back to Portfolio</span>
        </button>
      </div>
    </dialog>
  );
}
