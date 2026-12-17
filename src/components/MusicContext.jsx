import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { STORY_DATA } from '../data/storySlides';

const MusicContext = createContext(null);

export function MusicProvider({ children }) {
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(54.7);
  const [error, setError] = useState(false);

  useEffect(() => {
    const audio = new Audio(STORY_DATA.song.src);
    audio.loop = true;
    audio.preload = 'metadata';
    audio.volume = 0.78;

    const onLoaded = () => {
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        setDuration(audio.duration);
      }
    };
    const onTime = () => setCurrentTime(audio.currentTime);
    const onPlay = () => {
      setIsPlaying(true);
      setError(false);
    };
    const onPause = () => setIsPlaying(false);
    const onError = () => {
      setError(true);
      setIsPlaying(false);
    };

    audio.addEventListener('loadedmetadata', onLoaded);
    audio.addEventListener('timeupdate', onTime);
    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('error', onError);
    audioRef.current = audio;

    return () => {
      audio.pause();
      audio.removeEventListener('loadedmetadata', onLoaded);
      audio.removeEventListener('timeupdate', onTime);
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('error', onError);
    };
  }, []);

  const startPlay = async () => {
    const audio = audioRef.current;
    if (!audio) return false;
    try {
      await audio.play();
      return true;
    } catch {
      setError(true);
      return false;
    }
  };

  const togglePlay = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      await startPlay();
    } else {
      audio.pause();
    }
  };

  const seekTo = (sec) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = Math.max(0, Math.min(duration, sec));
    setCurrentTime(audio.currentTime);
  };

  const lyrics = STORY_DATA.song.lyrics;
  let activeLyricIndex = 0;
  for (let i = 0; i < lyrics.length; i += 1) {
    if (currentTime >= lyrics[i].at) activeLyricIndex = i;
  }

  return (
    <MusicContext.Provider
      value={{
        isPlaying,
        currentTime,
        duration,
        error,
        activeLyricIndex,
        activeLyric: lyrics[activeLyricIndex]?.text || '',
        startPlay,
        togglePlay,
        seekTo,
      }}
    >
      {children}
    </MusicContext.Provider>
  );
}

export function useMusic() {
  const ctx = useContext(MusicContext);
  if (!ctx) throw new Error('useMusic must be used inside MusicProvider');
  return ctx;
}
