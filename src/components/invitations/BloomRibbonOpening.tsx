"use client";
import {useEffect,useState} from "react";
import Image from "next/image";
import s from "./StoryCollectionExperience.module.css";
const paper="/velora/collections/bloom-opening-paper.png";
const ribbon="/velora/collections/bloom-opening-ribbon.png";
const sizes="(max-width:700px) 100vw, 620px";
/** Supplied raster silk is separated into moving parts; no drawn substitutes. */
export default function BloomRibbonOpening({onReady}:{onReady?:()=>void}){
 const [loaded,setLoaded]=useState({paper:false,ribbon:false,cover:false});
 useEffect(()=>{if(loaded.paper&&loaded.ribbon&&loaded.cover)onReady?.();},[loaded,onReady]);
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
 </div>;
}
