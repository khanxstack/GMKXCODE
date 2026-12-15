import React, { useState } from 'react';

interface ProjectImageProps {
  src: string;
  alt: string;
  title?: string;
  category?: string;
  className?: string;
}

export const ProjectImage: React.FC<ProjectImageProps> = ({
  src,
  alt,
  title = 'GMKXCODE',
  category = 'SYSTEM',
  className = 'w-full h-full object-cover',
}) => {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div className="w-full h-full bg-gradient-to-br from-surface-container-high via-surface-container-low to-surface-dim flex flex-col items-center justify-center gap-2 p-4 text-center relative overflow-hidden">
        <div className="absolute inset-0 bg-grid-matrix opacity-40 pointer-events-none" />
        <span className="material-symbols-outlined text-3xl text-primary relative z-10" aria-hidden="true">
          deployed_code
        </span>
        <span className="font-label text-label-sm text-primary relative z-10 uppercase tracking-widest">
          {category}
        </span>
        <span className="font-headline text-body-md text-on-surface relative z-10 line-clamp-1">
          {title}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
