"use client";
import {useEffect,useState,type RefObject} from "react";
import {getCollectionSoundtrack} from "@/lib/velora/collection-soundtracks";
import InvitationSoundtrack, {type InvitationSoundtrackHandle} from "./InvitationSoundtrack";
import s from "./InvitationSoundtrack.module.css";

export default function InvitationPlayback({collection, entered, playing, onSkip, soundtrackRef}: {
  collection: string; entered: boolean; playing: boolean; onSkip: () => void;
  soundtrackRef: RefObject<InvitationSoundtrackHandle | null>;
}) {
  const track = getCollectionSoundtrack(collection);
  const [showFallback,setShowFallback]=useState(false);
  useEffect(()=>{setShowFallback(false);if(entered||playing)return;const timer=setTimeout(()=>setShowFallback(true),8000);return()=>clearTimeout(timer);},[entered,playing,collection]);
  return <>
    {track && <InvitationSoundtrack key={track.key} ref={soundtrackRef} track={track} entered={entered}/>}
    {!entered && (playing||showFallback) && <button type="button" className={s.skip} onClick={onSkip}>{playing?"Omite animația":"Intră fără animație"} <span aria-hidden="true">→</span></button>}
  </>;
}
