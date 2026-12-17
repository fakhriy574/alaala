import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { STORY_DATA } from './data/storySlides';
import { MusicProvider, useMusic } from './components/MusicContext';
import StoryLightbox from './components/StoryLightbox';

function StoryStage() {
  const { slides, song, floralAccentSrc, recipient } = STORY_DATA;
  const { isPlaying, activeLyric, startPlay, togglePlay } = useMusic();

  const [slideIdx, setSlideIdx] = useState(0);
  const [entered, setEntered] = useState(false);
  const [audioHint, setAudioHint] = useState('');
  const [smileSent, setSmileSent] = useState(false);
  const [lightboxPhoto, setLightboxPhoto] = useState(null);

  const stageRef = useRef(null);
  const touchStartRef = useRef(null);
  const directionRef = useRef(1);

  const currentSlide = slides[slideIdx];
  const isFirst = slideIdx === 0;
  const isLast = slideIdx === slides.length - 1;

  // Choreographed GSAP entrance whenever slide changes
  useEffect(() => {
    const container = stageRef.current;
    if (!container) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const dir = directionRef.current;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.story-anim',
        { autoAlpha: 0, x: dir * 24 },
        {
          autoAlpha: 1,
          x: 0,
          duration: 0.65,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform',
        }
      );

      const photo = container.querySelector('.story-photo-zoom');
      if (photo) {
        gsap.fromTo(
          photo,
          { scale: 1.045 },
          { scale: 1, duration: 0.9, ease: 'power3.out', clearProps: 'transform' }
        );
      }
    }, stageRef);

    return () => ctx.revert();
  }, [slideIdx]);

  const goTo = useCallback(
    (nextIndex) => {
      if (nextIndex < 0 || nextIndex >= slides.length) return;
      if (nextIndex > 0 && !entered) return;
      directionRef.current = nextIndex >= slideIdx ? 1 : -1;
      setSlideIdx(nextIndex);
    },
    [entered, slideIdx, slides.length]
  );

  // Keyboard navigation (ArrowLeft / ArrowRight) after opening
  useEffect(() => {
    if (!entered || lightboxPhoto) return;
    const onKey = (e) => {
      if (e.key === 'ArrowRight') goTo(slideIdx + 1);
      if (e.key === 'ArrowLeft' && slideIdx > 1) goTo(slideIdx - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [entered, goTo, lightboxPhoto, slideIdx]);

  const handleOpenWithSong = async () => {
    setAudioHint('');
    const ok = await startPlay();
    if (!ok) {
      setAudioHint('Browser meminta izin suara, klik tombolnya sekali lagi ya.');
      return;
    }
    setEntered(true);
    directionRef.current = 1;
    setSlideIdx(1);
  };

  const handleRestart = () => {
    setSmileSent(false);
    directionRef.current = -1;
    setSlideIdx(1);
  };

  return (
    <div
      className="relative flex min-h-[100dvh] flex-col justify-between overflow-hidden bg-[#FCFAF7] text-[#2B2426]"
      onTouchStart={(e) => {
        if (!entered) return;
        touchStartRef.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (!entered || touchStartRef.current === null) return;
        const delta = e.changedTouches[0].clientX - touchStartRef.current;
        if (delta < -50 && !isLast) goTo(slideIdx + 1);
        if (delta > 50 && slideIdx > 1) goTo(slideIdx - 1);
        touchStartRef.current = null;
      }}
    >
      <a href="#story-stage" className="skip-link">
        Lewati ke cerita utama
      </a>

      {/* Delicate Warm Blush Ambient Corner Wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            'radial-gradient(ellipse 52% 48% at 88% 12%, rgba(247, 232, 234, 0.72) 0%, transparent 72%), radial-gradient(ellipse 46% 42% at 10% 90%, rgba(251, 240, 232, 0.78) 0%, transparent 72%)',
        }}
      />

      {/* Natural Watercolor Botanical Floral Accents (true transparent PNG, zero box edge) */}
      <img
        src={floralAccentSrc}
        alt=""
        width={1024}
        height={1024}
        aria-hidden="true"
        className="pointer-events-none fixed -bottom-6 -left-6 z-0 h-52 w-52 object-contain opacity-85 select-none sm:h-72 sm:w-72 lg:h-88 lg:w-88"
      />
      <img
        src={floralAccentSrc}
        alt=""
        width={1024}
        height={1024}
        aria-hidden="true"
        className="pointer-events-none fixed -top-8 -right-8 z-0 h-44 w-44 rotate-180 object-contain opacity-65 select-none sm:h-60 sm:w-60"
      />

      {/* Minimal Top Story Chrome */}
      <header className="relative z-20 mx-auto w-full max-w-5xl px-4 pt-4 pb-2 sm:px-8 sm:pt-6">
        {/* Story Progress Bars (interactive once entered) */}
        <nav aria-label="Progres halaman cerita" className="mb-3.5 flex gap-1.5">
          {slides.map((s, idx) => {
            const active = idx === slideIdx;
            const passed = idx < slideIdx;
            const disabled = !entered && idx > 0;
            return (
              <button
                key={s.id}
                type="button"
                disabled={disabled}
                onClick={() => goTo(idx)}
                aria-label={`Halaman ${idx + 1} dari ${slides.length}`}
                aria-current={active ? 'step' : undefined}
                className="group flex h-6 flex-1 items-center py-2"
              >
                <span
                  className={`block h-[2.5px] w-full rounded-full transition-colors duration-300 ${
                    active
                      ? 'bg-[#A84E5F]'
                      : passed
                        ? 'bg-[#A84E5F]/45'
                        : 'bg-[#2B2426]/12 group-hover:bg-[#2B2426]/28'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        <div className="flex items-center justify-between gap-3">
          <span className="font-display text-2xl italic text-[#2B2426]">
            untuk Carin.
          </span>

          {entered ? (
            <button
              type="button"
              onClick={togglePlay}
              aria-pressed={isPlaying}
              aria-label={
                isPlaying
                  ? 'Jeda lagu 1000x Ghea Indrawari'
                  : 'Putar lagu 1000x Ghea Indrawari'
              }
              className="inline-flex min-h-[44px] items-center gap-2.5 rounded-full border border-[#2B2426]/14 bg-white/85 px-4 py-2 text-xs font-medium text-[#2B2426] transition-colors hover:border-[#A84E5F]/40 hover:bg-[#F7E8EA]"
            >
              <span className="flex h-3 items-end gap-[2px]" aria-hidden="true">
                <span
                  className={`w-[2px] rounded-full bg-[#A84E5F] ${
                    isPlaying ? 'eq-s h-3' : 'h-1.5 opacity-50'
                  }`}
                />
                <span
                  className={`w-[2px] rounded-full bg-[#A84E5F] ${
                    isPlaying ? 'eq-s eq-s2 h-3' : 'h-2.5 opacity-50'
                  }`}
                />
                <span
                  className={`w-[2px] rounded-full bg-[#A84E5F] ${
                    isPlaying ? 'eq-s eq-s3 h-2.5' : 'h-1.5 opacity-50'
                  }`}
                />
              </span>
              <span className="whitespace-nowrap">
                {song.title} · {isPlaying ? 'Jeda' : 'Putar'}
              </span>
            </button>
          ) : (
            <span className="text-xs font-medium text-[#665A5E]">
              {song.title} · {song.artist}
            </span>
          )}
        </div>
      </header>

      {/* Main Single-Screen Story Stage */}
      <main
        id="story-stage"
        ref={stageRef}
        className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 items-center justify-center px-5 py-6 sm:px-8 sm:py-8"
      >
        {/* SLIDE TYPE 1: OPENING (Wajib Putar Lagu 1000x) */}
        {currentSlide.type === 'opening' && (
          <div className="grid w-full items-center gap-8 md:grid-cols-12 md:gap-12">
            <div className="order-2 text-center md:order-1 md:col-span-7 md:text-left">
              <p className="story-anim text-xs font-semibold tracking-[0.16em] uppercase text-[#A84E5F]">
                {currentSlide.eyebrow}
              </p>

              <h1
                className="story-anim mt-3 font-display font-normal text-[#2B2426]"
                style={{ fontSize: 'clamp(3rem, 6.5vw, 5.2rem)', lineHeight: 0.98 }}
              >
                {currentSlide.headline}
              </h1>

              <p className="story-anim mx-auto mt-5 max-w-md text-[15.5px] leading-relaxed text-[#665A5E] md:mx-0 sm:text-base">
                {currentSlide.body}
              </p>

              <div className="story-anim mt-8 flex flex-col items-center gap-3 md:items-start">
                <button
                  type="button"
                  onClick={handleOpenWithSong}
                  className="btn-story-primary"
                >
                  {currentSlide.cta}
                </button>
                <span className="text-xs text-[#665A5E]">
                  Lagu {song.title} ({song.artist}) otomatis diputar saat dibuka.
                </span>
                {audioHint && (
                  <p role="alert" className="text-xs font-medium text-[#A84E5F]">
                    {audioHint}
                  </p>
                )}
              </div>
            </div>

            <div className="story-anim order-1 flex justify-center md:order-2 md:col-span-5">
              <div
                className="w-56 overflow-hidden rounded-[24px] bg-white p-2.5 sm:w-68 md:w-full md:max-w-[320px]"
                style={{ boxShadow: 'var(--shadow-photo)' }}
              >
                <img
                  src={currentSlide.previewPhoto.src}
                  alt={currentSlide.previewPhoto.alt}
                  width={currentSlide.previewPhoto.width}
                  height={currentSlide.previewPhoto.height}
                  fetchPriority="high"
                  decoding="sync"
                  className="story-photo-zoom aspect-square h-auto w-full rounded-[18px] object-cover"
                />
              </div>
            </div>
          </div>
        )}

        {/* SLIDE TYPE 2: PHOTO MOMENT (Clean Asymmetric Editorial, Alternating Left/Right) */}
        {currentSlide.type === 'photo' && (
          <div className="grid w-full items-center gap-7 md:grid-cols-12 md:gap-12">
            <div
              className={`story-anim flex justify-center md:col-span-6 ${
                currentSlide.align === 'right' ? 'md:order-2' : 'md:order-1'
              }`}
            >
              <button
                type="button"
                onClick={() => setLightboxPhoto(currentSlide.photo)}
                aria-label={`Perbesar foto: ${currentSlide.label}`}
                className="group w-full max-w-[310px] overflow-hidden rounded-[22px] bg-white p-2.5 text-left transition-transform duration-300 sm:max-w-[360px]"
                style={{ boxShadow: 'var(--shadow-photo)' }}
              >
                <div className="overflow-hidden rounded-[16px] bg-[#F7E8EA]">
                  <img
                    src={currentSlide.photo.src}
                    alt={currentSlide.photo.alt}
                    width={currentSlide.photo.width}
                    height={currentSlide.photo.height}
                    className="story-photo-zoom max-h-[48dvh] w-full object-cover object-top sm:max-h-[56dvh]"
                  />
                </div>
                <span className="mt-2.5 block px-1 text-right text-[11px] font-medium text-[#665A5E]">
                  Ketuk foto untuk memperbesar
                </span>
              </button>
            </div>

            <div
              className={`text-center md:col-span-6 md:text-left ${
                currentSlide.align === 'right' ? 'md:order-1' : 'md:order-2'
              }`}
            >
              <p className="story-anim text-xs font-semibold tracking-[0.14em] uppercase text-[#A84E5F]">
                {currentSlide.label}
              </p>
              <h1
                className="story-anim mt-3 font-display font-normal text-[#2B2426]"
                style={{ fontSize: 'clamp(2.1rem, 4.3vw, 3.45rem)', lineHeight: 1.08 }}
              >
                {currentSlide.headline}
              </h1>
              <p className="story-anim mx-auto mt-4 max-w-md text-[15px] leading-relaxed text-[#665A5E] md:mx-0 sm:text-base">
                {currentSlide.body}
              </p>
            </div>
          </div>
        )}

        {/* SLIDE TYPE 3: SHORT SINCERE LETTER */}
        {currentSlide.type === 'letter' && (
          <article className="story-anim mx-auto w-full max-w-2xl rounded-[24px] border border-[#A84E5F]/14 bg-white/90 px-6 py-8 sm:px-11 sm:py-11" style={{ boxShadow: 'var(--shadow-photo)' }}>
            <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#A84E5F]">
              {currentSlide.label}
            </p>
            <h1 className="mt-3 font-display text-4xl italic text-[#2B2426] sm:text-5xl">
              {currentSlide.greeting}
            </h1>
            <div className="mt-5 space-y-4 text-[15px] leading-[1.8] text-[#2B2426]/90 sm:text-base">
              {currentSlide.paragraphs.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>
            <p className="mt-7 font-display text-3xl italic text-[#A84E5F]">
              {currentSlide.closing}
            </p>
          </article>
        )}

        {/* SLIDE TYPE 4: WARM SIMPLE OUTRO */}
        {currentSlide.type === 'outro' && (
          <div className="mx-auto max-w-xl text-center">
            <p className="story-anim text-xs font-semibold tracking-[0.16em] uppercase text-[#A84E5F]">
              {currentSlide.label}
            </p>
            <p className="story-anim mt-4 font-display text-2xl italic text-[#665A5E] sm:text-3xl">
              &ldquo;{currentSlide.quote}&rdquo;
            </p>
            <h1
              className="story-anim mt-3 font-display font-normal text-[#2B2426]"
              style={{ fontSize: 'clamp(2.35rem, 5vw, 3.8rem)', lineHeight: 1.06 }}
            >
              {currentSlide.headline}
            </h1>
            <p className="story-anim mx-auto mt-4 max-w-md text-[15px] leading-relaxed text-[#665A5E]">
              {currentSlide.note}
            </p>

            <div className="story-anim mt-8 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setSmileSent(true)}
                aria-pressed={smileSent}
                className="btn-story-primary"
              >
                {smileSent ? 'Senyum Carin Diterima' : 'Kirim Senyum'}
              </button>
              <button
                type="button"
                onClick={handleRestart}
                className="btn-story-secondary"
              >
                Lihat dari Awal
              </button>
            </div>

            {smileSent && (
              <p
                aria-live="polite"
                className="mt-4 text-sm font-medium text-[#A84E5F]"
              >
                Makasih udah senyum hari ini, {recipient}.
              </p>
            )}
          </div>
        )}
      </main>

      {/* Clean Bottom Navigation & Quiet Synced Lyric Line */}
      <footer className="relative z-20 mx-auto w-full max-w-5xl px-4 pt-2 pb-5 sm:px-8 sm:pb-7">
        {entered ? (
          <div className="flex flex-col gap-3 border-t border-[#2B2426]/10 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p
              aria-live="polite"
              className="truncate text-center font-display text-lg italic text-[#665A5E] sm:max-w-sm sm:text-left"
            >
              {isPlaying ? `"${activeLyric}"` : `${song.title} · ${song.artist}`}
            </p>

            <div className="flex items-center justify-between gap-3 sm:justify-end">
              <button
                type="button"
                disabled={slideIdx <= 1}
                onClick={() => goTo(slideIdx - 1)}
                className="btn-story-secondary px-5 py-2 text-xs"
              >
                Sebelumnya
              </button>

              <span className="min-w-[54px] text-center text-xs font-medium text-[#665A5E]">
                0{slideIdx} / 0{slides.length - 1}
              </span>

              {!isLast ? (
                <button
                  type="button"
                  onClick={() => goTo(slideIdx + 1)}
                  className="btn-story-primary px-5 py-2 text-xs"
                >
                  Lanjut
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleRestart}
                  className="btn-story-primary px-5 py-2 text-xs"
                >
                  Ulangi
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center border-t border-[#2B2426]/8 pt-4 text-xs text-[#665A5E]">
            <span>{recipient} · {slides.length - 1} halaman kecil</span>
          </div>
        )}
      </footer>

      <StoryLightbox
        photo={lightboxPhoto}
        onClose={() => setLightboxPhoto(null)}
      />
    </div>
  );
}

export default function App() {
  return (
    <MusicProvider>
      <StoryStage />
    </MusicProvider>
  );
}
