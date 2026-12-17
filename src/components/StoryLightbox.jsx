import { useEffect, useRef } from 'react';

export default function StoryLightbox({ photo, onClose }) {
  const closeRef = useRef(null);

  useEffect(() => {
    if (!photo) return;
    const prev = document.activeElement;
    closeRef.current?.focus();

    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      if (prev && typeof prev.focus === 'function') prev.focus();
    };
  }, [photo, onClose]);

  if (!photo) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Pratinjau foto layar penuh"
      className="lb-fade fixed inset-0 z-50 flex items-center justify-center bg-[#2B2426]/75 p-4 sm:p-8"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="lb-panel relative flex max-h-[92dvh] w-full max-w-2xl flex-col items-center rounded-2xl bg-[#FCFAF7] p-4 shadow-2xl sm:p-6">
        <div className="mb-3 flex w-full items-center justify-between">
          <span className="text-xs font-medium text-[#665A5E]">
            Carin Apriliani
          </span>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="btn-story-secondary min-h-[44px] px-4 py-1.5 text-xs"
          >
            Tutup
          </button>
        </div>
        <img
          src={photo.src}
          alt={photo.alt}
          width={photo.width}
          height={photo.height}
          className="max-h-[74dvh] w-auto max-w-full rounded-xl object-contain"
        />
      </div>
    </div>
  );
}
