import { useEffect, useRef, useState } from 'react';
import { CertificateItem, RESUME_CONFIG } from '../data/portfolioData';
import { LocalCertificateUpload } from './CertificationsSection';
import {
  generateCertificatePdfBytes,
  generateResumePdfBytes,
  renderPdfBytesToCanvasList,
} from '../utils/pdfEngine';

export type PreviewTarget =
  | { kind: 'resume' }
  | { kind: 'certificate'; cert: CertificateItem }
  | { kind: 'local'; upload: LocalCertificateUpload };

interface CertificateModalProps {
  target: PreviewTarget | null;
  onClose: () => void;
}

export function CertificateModal({ target, onClose }: CertificateModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const pdfPagesRef = useRef<HTMLDivElement>(null);

  const [zoom, setZoom] = useState(1);
  const [loading, setLoading] = useState(false);
  const [renderFailed, setRenderFailed] = useState(false);
  const [pdfBlobUrl, setPdfBlobUrl] = useState<string | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (target) {
      setZoom(1);
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [target]);

  useEffect(() => {
    if (!target) {
      setPdfBlobUrl(null);
      return;
    }

    let cancelled = false;
    let createdBlobUrl: string | null = null;
    setRenderFailed(false);

    const run = async () => {
      if (target.kind === 'local' && target.upload.fileType === 'image') {
        setPdfBlobUrl(target.upload.fileUrl);
        setLoading(false);
        return;
      }

      setLoading(true);
      let bytes: Uint8Array;
      if (target.kind === 'resume') {
        bytes = generateResumePdfBytes();
      } else if (target.kind === 'certificate') {
        bytes = generateCertificatePdfBytes(target.cert);
      } else if (target.upload.fileBytes) {
        bytes = target.upload.fileBytes;
      } else {
        setLoading(false);
        setRenderFailed(true);
        return;
      }

      const blob = new Blob([bytes.slice().buffer], { type: 'application/pdf' });
      createdBlobUrl = URL.createObjectURL(blob);
      if (!cancelled) {
        setPdfBlobUrl(createdBlobUrl);
      }

      try {
        if (pdfPagesRef.current) {
          await renderPdfBytesToCanvasList(bytes, pdfPagesRef.current, () => cancelled);
        }
        if (!cancelled) {
          setLoading(false);
        }
      } catch {
        if (!cancelled) {
          setLoading(false);
          setRenderFailed(true);
        }
      }
    };

    run();

    return () => {
      cancelled = true;
      if (createdBlobUrl) {
        URL.revokeObjectURL(createdBlobUrl);
      }
    };
  }, [target]);

  const meta = (() => {
    if (!target) {
      return {
        type: 'CERTIFICATE',
        category: 'CATEGORY',
        title: 'Certificate Preview',
        metaLine: '',
        summary: '',
        isImage: false,
        downloadName: 'document.pdf',
      };
    }
    if (target.kind === 'resume') {
      return {
        type: 'CURRICULUM VITAE',
        category: 'RESUME & CV',
        title: RESUME_CONFIG.title,
        metaLine: `${RESUME_CONFIG.issuer} • ${RESUME_CONFIG.updatedDate} • Awarded to Ghulam Mohammed Khan Asim`,
        summary:
          'Official Resume PDF. Use the zoom controls (+ / - / Reset) or Open Full Document to inspect or save.',
        isImage: false,
        downloadName: RESUME_CONFIG.downloadFilename,
      };
    }
    if (target.kind === 'certificate') {
      const c = target.cert;
      const parts = [c.issuer];
      if (c.date) parts.push(c.date);
      if (c.recipient) parts.push(`Awarded to ${c.recipient}`);
      if (c.credentialId) parts.push(`ID: ${c.credentialId}`);
      return {
        type: c.type.toUpperCase(),
        category: c.category.toUpperCase(),
        title: c.title,
        metaLine: parts.join(' • '),
        summary: c.summary,
        isImage: false,
        downloadName: `${c.id}.pdf`,
      };
    }
    const u = target.upload;
    return {
      type: u.type.toUpperCase(),
      category: u.category.toUpperCase(),
      title: u.title,
      metaLine: `${u.issuer} • ${u.date}`,
      summary: u.summary,
      isImage: u.fileType === 'image',
      downloadName: `${u.title}.pdf`,
    };
  })();

  return (
    <dialog
      id="certificate-modal"
      ref={dialogRef}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      aria-labelledby="cert-modal-title"
      aria-describedby="cert-modal-meta"
      className="bg-surface-container border border-outline-variant rounded-xl p-gutter-lg md:p-gutter-xl text-on-surface max-w-4xl w-[calc(100%-2rem)] sm:w-full"
    >
      <header className="flex items-start justify-between gap-4 pb-4 border-b border-outline-variant">
        <div className="flex flex-col gap-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span
              id="cert-modal-type"
              className="font-label text-label-sm px-2.5 py-0.5 rounded-full border electric-lime-border electric-lime-text"
            >
              {meta.type}
            </span>
            <span id="cert-modal-category" className="font-label text-label-sm text-primary">
              {meta.category}
            </span>
          </div>
          <h2 id="cert-modal-title" className="font-headline text-headline-md text-on-surface">
            {meta.title}
          </h2>
          <p id="cert-modal-meta" className="font-body text-body-md text-on-surface-variant">
            {meta.metaLine}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close certificate preview"
          className="shrink-0 inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface-container-high text-on-surface border border-outline-variant hover:border-primary hover:text-primary transition-colors"
        >
          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
            close
          </span>
        </button>
      </header>

      {/* Zoom & Preview Controls */}
      <div className="py-3 flex flex-wrap items-center justify-between gap-3 border-b border-outline-variant/60">
        <span id="cert-modal-summary" className="font-body text-body-md text-on-surface-variant max-w-xl">
          {meta.summary}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            id="cert-zoom-out"
            onClick={() => setZoom((z) => Math.max(0.75, z - 0.25))}
            aria-label="Zoom out"
            className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-surface-container-high text-on-surface border border-outline-variant hover:border-primary hover:text-primary transition-colors"
          >
            <span className="material-symbols-outlined text-body-md" aria-hidden="true">
              zoom_out
            </span>
          </button>
          <span id="cert-zoom-level" className="font-label text-label-sm text-on-surface min-w-[3.25rem] text-center tabular-nums">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            id="cert-zoom-in"
            onClick={() => setZoom((z) => Math.min(2.5, z + 0.25))}
            aria-label="Zoom in"
            className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-surface-container-high text-on-surface border border-outline-variant hover:border-primary hover:text-primary transition-colors"
          >
            <span className="material-symbols-outlined text-body-md" aria-hidden="true">
              zoom_in
            </span>
          </button>
          <button
            type="button"
            id="cert-zoom-reset"
            onClick={() => setZoom(1)}
            className="px-3 py-1.5 rounded-full bg-surface-container-high text-on-surface-variant border border-outline-variant hover:border-primary hover:text-primary font-label text-label-sm transition-colors"
          >
            Reset
          </button>
        </div>
      </div>

      {/* Viewport Stage */}
      <div
        id="cert-preview-stage"
        className={`my-4 rounded-lg bg-surface-container-lowest border border-outline-variant overflow-auto max-h-[58vh] min-h-[280px] flex ${
          !loading && !renderFailed && !meta.isImage ? 'items-start' : 'items-center'
        } justify-center p-4`}
      >
        {meta.isImage && pdfBlobUrl && (
          <img
            id="cert-preview-img"
            src={pdfBlobUrl}
            alt={meta.title}
            onClick={() => setZoom((z) => (z > 1 ? 1 : 1.75))}
            style={{ transform: `scale(${zoom})` }}
            className={`max-w-full max-h-[52vh] object-contain rounded transition-transform duration-300 ease-out origin-center ${
              zoom > 1 ? 'cursor-zoom-out' : 'cursor-zoom-in'
            }`}
          />
        )}

        {loading && (
          <div id="cert-preview-loading" className="flex flex-col items-center justify-center gap-3 py-12 text-on-surface-variant">
            <span className="material-symbols-outlined text-display-md text-primary animate-spin" aria-hidden="true">
              progress_activity
            </span>
            <span className="font-label text-label-md text-on-surface-variant">Rendering PDF preview...</span>
          </div>
        )}

        <div
          id="cert-preview-pdf-pages"
          ref={pdfPagesRef}
          style={{ transform: `scale(${zoom})`, transformOrigin: 'top center' }}
          className={`w-full flex-col items-center gap-4 transition-transform duration-300 ease-out origin-top ${
            !meta.isImage && !loading && !renderFailed ? 'flex' : 'hidden'
          }`}
        />

        {renderFailed && pdfBlobUrl && (
          <div id="cert-preview-fallback" className="flex flex-col items-center text-center gap-4 py-10 px-4 max-w-md">
            <span className="material-symbols-outlined text-display-md text-primary" aria-hidden="true">
              picture_as_pdf
            </span>
            <h3 className="font-headline text-title-lg text-on-surface">Open PDF Directly</h3>
            <p className="font-body text-body-md text-on-surface-variant">
              Inline canvas preview is unavailable for this document. Open the PDF in a new tab or download it directly
              below.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <a
                href={pdfBlobUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary text-on-primary font-body text-label-lg hover:scale-105 transition-transform"
              >
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                  open_in_new
                </span>
                <span>Open in New Tab</span>
              </a>
              <a
                href={pdfBlobUrl}
                download={meta.downloadName}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-surface-container-high text-on-surface border border-primary font-body text-label-lg hover:bg-primary/10 transition-colors"
              >
                <span className="material-symbols-outlined text-body-md text-primary" aria-hidden="true">
                  download
                </span>
                <span>Download PDF</span>
              </a>
            </div>
          </div>
        )}
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-outline-variant">
        {pdfBlobUrl && (
          <div className="flex flex-wrap items-center gap-2">
            <a
              id="cert-open-tab-link"
              href={pdfBlobUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-surface-container-high text-on-surface border border-outline-variant hover:border-primary hover:text-primary font-label text-label-md transition-colors"
            >
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                open_in_new
              </span>
              <span>Open Full Document</span>
            </a>
            {!meta.isImage && (
              <a
                href={pdfBlobUrl}
                download={meta.downloadName}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-surface-container-high text-on-surface border electric-lime-border electric-lime-text font-label text-label-md hover:opacity-90 transition-opacity"
              >
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                  download
                </span>
                <span>Download PDF</span>
              </a>
            )}
          </div>
        )}
        <button
          type="button"
          onClick={onClose}
          className="ml-auto px-5 py-2.5 rounded-full bg-primary text-on-primary font-body text-label-lg hover:scale-105 transition-transform"
        >
          Close Preview
        </button>
      </footer>
    </dialog>
  );
}
