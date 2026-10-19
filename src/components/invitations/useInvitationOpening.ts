"use client";

import {useCallback, useEffect, useRef, useState} from "react";
import type {InvitationSoundtrackHandle} from "./InvitationSoundtrack";

/** Shared lifecycle; each collection keeps its own artwork and choreography. */
export function useInvitationOpening(duration: number) {
  const [phase, setPhase] = useState<"closed" | "opening" | "open">("closed");
  const phaseRef = useRef(phase);
  const soundtrackRef = useRef<InvitationSoundtrackHandle>(null);
  const entered = phase === "open";
  const finish = useCallback(() => {phaseRef.current = "open"; setPhase("open");}, []);
  const start = useCallback((skipMotion = false) => {
    if (phaseRef.current !== "closed") return;
    soundtrackRef.current?.start();
    if (skipMotion || matchMedia("(prefers-reduced-motion: reduce)").matches) {finish(); return;}
    phaseRef.current = "opening";
    setPhase("opening");
  }, [finish]);
  const skip = useCallback(() => {
    if (phaseRef.current === "closed") soundtrackRef.current?.start();
    finish();
  }, [finish]);
  const replay = useCallback(() => {
    soundtrackRef.current?.stop();
    phaseRef.current = "closed";
    setPhase("closed");
    window.scrollTo({top: 0, behavior: "instant"});
  }, []);
  useEffect(() => {
    if (phase !== "opening") return;
    const timer = setTimeout(finish, duration);
    return () => clearTimeout(timer);
  }, [phase, duration, finish]);
  useEffect(() => {
    if (entered) return;
    const body = document.body;
    const before = body.style.overflow;
    body.style.overflow = "hidden";
    return () => {body.style.overflow = before;};
  }, [entered]);
  return {phase, playing: phase !== "closed", entered, start, skip, finish, replay, soundtrackRef};
}
