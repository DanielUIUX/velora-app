"use client";
import {useEffect,useRef,useState,type CSSProperties} from "react";
import Image from "next/image";
import type {NewRomanceKey} from "@/lib/velora/new-romance";
import s from "./NewRomanceOpening.module.css";
export const openingDurations={alba:3400,solenne:3000,aria:4000} as const;
const assets={alba:["base","flap","seal"],solenne:["base","left"],aria:["paper","ribbon"]} as const;
type Props={collection:NewRomanceKey;playing:boolean;onReady:()=>void;onComplete:()=>void;onError:()=>void};
/** The scenery stays fixed; only the supplied physical cutouts move on their own hinges. */
export default function NewRomanceOpening({collection,playing,onReady,onComplete,onError}:Props){
 const [loaded,setLoaded]=useState<string[]>([]);
 const [videoFailed,setVideoFailed]=useState(false);
 const videoRef=useRef<HTMLVideoElement>(null);
 useEffect(()=>{if(assets[collection].every(part=>loaded.includes(part)))onReady();},[collection,loaded,onReady]);
 useEffect(()=>{
  if(collection!=="aria"||videoFailed)return;
  const video=videoRef.current;
  if(!video)return;
  if(!playing){video.pause();video.currentTime=0;return;}
  video.currentTime=0;
  void video.play().catch(()=>setVideoFailed(true));
 },[collection,playing,videoFailed]);
 const image=(part:string,className:string,style?:CSSProperties)=><Image src={`/velora/collections/${collection}-opening-${part}.png`} alt="" fill sizes="(max-width:620px) 100vw, 620px" className={className} style={style} loading="eager" unoptimized onLoad={()=>setLoaded(previous=>previous.includes(part)?previous:[...previous,part])} onError={onError}/>;
 return <div className={`${s.frame} ${s[collection]} ${playing?s.play:""}`} style={{"--opening-ms":`${openingDurations[collection]}ms`,"--fade-delay":`${openingDurations[collection]-450}ms`} as CSSProperties} data-opening-scene={collection}>
 <div className={s.canvas}>
 {collection==="alba"?<>{image("base",s.fixed)}{image("base",s.envelopeFront)}<div className={s.flapHinge}>{image("flap",s.flap)}</div>{image("seal",s.seal)}</>:collection==="solenne"?<>{image("base",s.fixed)}<div className={s.doorPlane}>{image("left",s.doorLeft)}<div className={s.mirror}>{image("left",s.doorRight)}</div></div></>:<>{image("paper",s.fixed)}{image("paper",s.paperLeft)}{image("paper",s.paperRight)}<div className={s.ribbonPlane}>{image("ribbon",s.beltLeft)}{image("ribbon",s.beltRight)}{image("ribbon",s.tailLeft)}{image("ribbon",s.tailRight)}{image("ribbon",s.loopLeft)}{image("ribbon",s.loopRight)}{image("ribbon",s.knot)}</div></>}
 </div>
 {collection==="aria"&&!videoFailed?<video ref={videoRef} className={s.ariaVideo} poster="/velora/collections/aria-cover.png" muted playsInline preload="auto" data-invitation-opening onCanPlay={onReady} onEnded={onComplete} onError={()=>setVideoFailed(true)} aria-hidden="true"><source src="/velora/video/aria-opening-free.webm" type="video/webm"/><source src="/velora/video/aria-opening-free.mp4" type="video/mp4"/></video>:null}
 {playing&&(collection!=="aria"||videoFailed)?<div className={s.finish} onAnimationEnd={event=>{if(event.target===event.currentTarget)onComplete();}} aria-hidden="true"/>:null}
 </div>;
}
