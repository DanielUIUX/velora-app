"use client";

import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import type { CollectionSoundtrack } from "@/lib/velora/collection-soundtracks";
import s from "./InvitationSoundtrack.module.css";

export type InvitationSoundtrackHandle = {
  start: () => void;
  stop: () => void;
};

const InvitationSoundtrack = forwardRef<
  InvitationSoundtrackHandle,
  { track: CollectionSoundtrack; visible: boolean }
>(function InvitationSoundtrack({ track, visible }, ref) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const fadeRef = useRef<number | null>(null);
  const resumeAfterVideo = useRef(false);
  const preference = useRef<"on" | "off">("on");
  const [playing, setPlaying] = useState(false);
  const [blocked, setBlocked] = useState(false);

  useEffect(() => {
    try {
      preference.current =
        window.localStorage.getItem(`velora:music:${track.key}`) === "off"
          ? "off"
          : "on";
    } catch {
      preference.current = "on";
    }
    return () => {
      if (fadeRef.current !== null) cancelAnimationFrame(fadeRef.current);
      audioRef.current?.pause();
    };
  }, [track.key]);

  const play = useCallback(
    (fadeIn: boolean) => {
      const audio = audioRef.current;
      if (!audio || preference.current === "off") return;
      if (fadeRef.current !== null) cancelAnimationFrame(fadeRef.current);
      audio.volume = fadeIn ? 0 : track.volume;
      setBlocked(false);
      void audio
        .play()
        .then(() => {
          if (!fadeIn) return;
          const started = performance.now();
          const fade = (now: number) => {
            audio.volume = Math.min(
              track.volume,
              track.volume * ((now - started) / 1400),
            );
            if (audio.volume < track.volume) {
              fadeRef.current = requestAnimationFrame(fade);
            } else {
              fadeRef.current = null;
            }
          };
          fadeRef.current = requestAnimationFrame(fade);
        })
        .catch(() => setBlocked(true));
    },
    [track.volume],
  );

  const stop = useCallback(() => audioRef.current?.pause(), []);
  useImperativeHandle(ref, () => ({ start: () => play(true), stop }), [play, stop]);

  useEffect(() => {
    const onVideoPlay = (event: Event) => {
      if (!(event.target instanceof HTMLVideoElement)) return;
      const audio = audioRef.current;
      if (!audio) return;
      resumeAfterVideo.current = !audio.paused;
      if (resumeAfterVideo.current) audio.pause();
    };
    const onVideoStop = (event: Event) => {
      if (
        !(event.target instanceof HTMLVideoElement) ||
        !resumeAfterVideo.current ||
        preference.current === "off"
      )
        return;
      resumeAfterVideo.current = false;
      play(false);
    };
    window.document.addEventListener("play", onVideoPlay, true);
    window.document.addEventListener("pause", onVideoStop, true);
    window.document.addEventListener("ended", onVideoStop, true);
    return () => {
      window.document.removeEventListener("play", onVideoPlay, true);
      window.document.removeEventListener("pause", onVideoStop, true);
      window.document.removeEventListener("ended", onVideoStop, true);
    };
  }, [play]);

  const toggle = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      preference.current = "on";
      try {
        window.localStorage.setItem(`velora:music:${track.key}`, "on");
      } catch {}
      play(false);
    } else {
      preference.current = "off";
      try {
        window.localStorage.setItem(`velora:music:${track.key}`, "off");
      } catch {}
      audio.pause();
    }
  };

  return (
    <>
      <audio
        ref={audioRef}
        src={track.src}
        preload="metadata"
        loop
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => setBlocked(true)}
      />
      {visible && (
        <button
          type="button"
          className={`${s.player} ${playing ? s.playing : ""}`}
          onClick={toggle}
          aria-pressed={playing}
          aria-label={
            playing
              ? `Oprește muzica ${track.title}`
              : `Pornește muzica ${track.title}`
          }
        >
          <span className={s.icon} aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span className={s.copy}>
            <small>SOUNDTRACK</small>
            <strong>{track.title}</strong>
            {blocked && <em>atinge pentru redare</em>}
          </span>
        </button>
      )}
    </>
  );
});

export default InvitationSoundtrack;
