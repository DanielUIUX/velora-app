"use client";

import {forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState} from "react";
import type {CollectionSoundtrack} from "@/lib/velora/collection-soundtracks";
import {createInvitationAudioTransport} from "@/lib/velora/invitation-audio";
import s from "./InvitationSoundtrack.module.css";

export type InvitationSoundtrackHandle = {start: () => void; stop: () => void};

const InvitationSoundtrack = forwardRef<InvitationSoundtrackHandle, {track: CollectionSoundtrack; entered: boolean}>(function InvitationSoundtrack({track, entered}, ref) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const transport = useRef<ReturnType<typeof createInvitationAudioTransport> | null>(null);
  const preference = useRef(true);
  const started = useRef(false);
  const resumeAfterVideo = useRef(false);
  const activeVideos = useRef(new Set<HTMLVideoElement>());
  const [enabled, setEnabled] = useState(true);
  const [initialized, setInitialized] = useState(false);
  const [status, setStatus] = useState<"idle" | "loading" | "playing" | "paused" | "blocked">("idle");

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    try {preference.current = localStorage.getItem(`velora:music:${track.key}`) !== "off";} catch {preference.current = true;}
    setEnabled(preference.current);
    const controller = createInvitationAudioTransport(audio, track.volume, () => setStatus("blocked"));
    transport.current = controller;
    started.current = false;
    setInitialized(true);
    const videos = activeVideos.current;
    return () => {controller.dispose(); transport.current = null; videos.clear();};
  }, [track.key, track.volume]);

  const play = useCallback(() => {
    if (!preference.current || activeVideos.current.size) return;
    setStatus("loading");
    transport.current?.play();
  }, []);
  useImperativeHandle(ref, () => ({
    // Run inside the opening click, before any timer, await or animation completion.
    start: () => {started.current = true; play();},
    stop: () => {started.current = false; resumeAfterVideo.current = false; transport.current?.stop(true); setStatus("idle");},
  }), [play]);

  useEffect(() => {
    const onVideoPlay = (event: Event) => {
      const video = event.target;
      // Muted opening films are scenery; they must not silence the invitation.
      if (!(video instanceof HTMLVideoElement) || video.muted || video.dataset.invitationOpening !== undefined) return;
      if (!activeVideos.current.size) resumeAfterVideo.current = started.current && preference.current;
      activeVideos.current.add(video);
      transport.current?.stop();
    };
    const onVideoStop = (event: Event) => {
      if (!(event.target instanceof HTMLVideoElement)) return;
      activeVideos.current.delete(event.target);
      if (activeVideos.current.size || !resumeAfterVideo.current) return;
      resumeAfterVideo.current = false;
      if (started.current && preference.current) play();
    };
    document.addEventListener("play", onVideoPlay, true);
    document.addEventListener("pause", onVideoStop, true);
    document.addEventListener("ended", onVideoStop, true);
    return () => {
      document.removeEventListener("play", onVideoPlay, true);
      document.removeEventListener("pause", onVideoStop, true);
      document.removeEventListener("ended", onVideoStop, true);
    };
  }, [play]);

  const toggle = () => {
    const next = status === "blocked" || !preference.current;
    preference.current = next;
    setEnabled(next);
    try {localStorage.setItem(`velora:music:${track.key}`, next ? "on" : "off");} catch {}
    if (next && started.current) play();
    else if (!next) {resumeAfterVideo.current = false; transport.current?.stop(); setStatus("paused");}
  };
  const label = status === "blocked" ? "Pornește muzica" : enabled ? "Oprește muzica" : "Pornește muzica";
  const detail = status === "blocked" ? "Atinge pentru redare" : !enabled ? "Sunet oprit" : status === "loading" ? "Se încarcă…" : !started.current ? "La deschidere" : track.title;
  return <>
    <audio ref={audioRef} src={track.src} preload="auto" loop data-invitation-soundtrack={track.key}
      onPlaying={() => setStatus("playing")} onWaiting={() => setStatus("loading")}
      onPause={() => setStatus("paused")} onError={() => setStatus("blocked")}/>
    <button type="button" className={`${s.player} ${!entered ? s.onCover : ""} ${status === "playing" ? s.playing : ""}`}
      onClick={toggle} disabled={!initialized} aria-pressed={enabled} aria-label={`${label} · ${track.title}`}>
      <span className={s.icon} aria-hidden="true"><i/><i/><i/></span>
      <span className={s.copy}><small>{enabled ? "MUZICĂ" : "FĂRĂ SUNET"}</small><strong>{detail}</strong></span>
    </button>
  </>;
});
export default InvitationSoundtrack;
