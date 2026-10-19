"use client";
import {useEffect,useRef,useState} from "react";
import Image from "next/image";
import s from "./StoryCollectionExperience.module.css";
const paper="/velora/collections/bloom-opening-paper.png";
const ribbon="/velora/collections/bloom-opening-ribbon.png";
const sizes="(max-width:700px) 100vw, 620px";
/** Supplied raster silk is separated into moving parts; no drawn substitutes. */
export default function BloomRibbonOpening({playing,onReady,onComplete}:{playing:boolean;onReady?:()=>void;onComplete?:()=>void}){
 const [loaded,setLoaded]=useState({paper:false,ribbon:false,cover:false});
 const [videoReady,setVideoReady]=useState(false);
 const [videoFailed,setVideoFailed]=useState(false);
 const videoRef=useRef<HTMLVideoElement>(null);
 useEffect(()=>{if(videoReady||(videoFailed&&loaded.paper&&loaded.ribbon&&loaded.cover))onReady?.();},[videoReady,videoFailed,loaded,onReady]);
 useEffect(()=>{
  const video=videoRef.current;
  if(!video||videoFailed)return;
  let active=true;
  if(playing)void video.play().catch(()=>{if(active)setVideoFailed(true);});
  else{video.pause();video.currentTime=0;}
  return()=>{active=false;video.pause();};
 },[playing,videoFailed]);
 return <div className={`${s.openingScene} ${s.ribbonScene}`}>
  <Image onLoad={()=>setLoaded(p=>({...p,paper:true}))} className={s.ribbonPaperBase} src={paper} alt="" fill sizes={sizes} priority/>
  <Image className={s.ribbonPaperLeft} src={paper} alt="" fill sizes={sizes} priority/>
  <Image className={s.ribbonPaperRight} src={paper} alt="" fill sizes={sizes} priority/>
  <Image onLoad={()=>setLoaded(p=>({...p,ribbon:true}))} className={s.ribbonBeltLeft} src={ribbon} alt="" fill sizes={sizes} priority/>
  <Image className={s.ribbonBeltRight} src={ribbon} alt="" fill sizes={sizes} priority/>
  <Image className={s.ribbonTailLeft} src={ribbon} alt="" fill sizes={sizes} priority/>
  <Image className={s.ribbonTailRight} src={ribbon} alt="" fill sizes={sizes} priority/>
  <Image className={s.ribbonLoopLeft} src={ribbon} alt="" fill sizes={sizes} priority/>
  <Image className={s.ribbonLoopRight} src={ribbon} alt="" fill sizes={sizes} priority/>
  <Image className={s.ribbonWaxSeal} src={ribbon} alt="" fill sizes={sizes} priority/>
  <Image onLoad={()=>setLoaded(p=>({...p,cover:true}))} className={s.ribbonOriginal} src="/velora/collections/bloom-v2-cover.png" alt="" fill sizes={sizes} priority/>
  {!videoFailed&&<video ref={videoRef} className={s.bloomOpeningVideo} poster="/velora/collections/bloom-v2-cover.png" muted playsInline preload="auto" data-invitation-opening aria-hidden="true" onCanPlay={()=>setVideoReady(true)} onEnded={onComplete} onError={()=>setVideoFailed(true)}>
   <source src="/velora/video/bloom-opening-free.webm" type="video/webm"/>
   <source src="/velora/video/bloom-opening-free.mp4" type="video/mp4" onError={()=>setVideoFailed(true)}/>
  </video>}
 </div>;
}
