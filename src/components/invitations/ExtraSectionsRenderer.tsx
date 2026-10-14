"use client";
import {useEffect,useState} from "react";
import type {CSSProperties} from "react";
import type {VeloraInvitationDocumentV1} from "@/lib/velora/invitation";
import {videoSource} from "@/lib/velora/invitation-sections";
import AnimatedCountdownNumber from "./AnimatedCountdownNumber";
import Image from "next/image";
import {storyCollections,type StoryCollectionKey} from "@/lib/velora/story-collections";
import s from "./ExtraSectionsRenderer.module.css";
export function sectionOrder(document:VeloraInvitationDocumentV1){const ids=[...document.sections.order,...(document.extra_sections||[]).map(x=>x.id)];return [...new Set([...(document.section_order||[]).filter(id=>ids.includes(id)),...ids])];}
export function sectionOrderVars(document:VeloraInvitationDocumentV1){return Object.fromEntries(sectionOrder(document).filter(x=>/^[\w-]+$/.test(x)).map((id,i)=>[`--section-${id}`,i+1])) as CSSProperties;}
export default function ExtraSectionsRenderer({document,eventDate,collection}:{document:VeloraInvitationDocumentV1;eventDate:string;collection?:StoryCollectionKey}){
 const [days,setDays]=useState<number|null>(null);
 useEffect(()=>{const update=()=>{const target=Date.parse(`${eventDate}T12:00:00`);setDays(Number.isFinite(target)?Math.max(0,Math.ceil((target-Date.now())/86400000)):null);};update();const timer=setInterval(update,60000);return()=>clearInterval(timer);},[eventDate]);
 const order=sectionOrder(document);
 return <>{(document.extra_sections||[]).filter(x=>x.enabled).map(x=>{const settings=x.settings||{};const field=(key:string)=>typeof settings[key]==="string"?settings[key] as string:"";const video=videoSource(settings.url);return <section id={x.id} key={x.id} className={s.section} style={{order:order.indexOf(x.id)+1}} data-extra-section={x.type}>
  {x.title&&<h2>{x.title}</h2>}{x.body&&<p>{x.body}</p>}
  {x.type==="countdown"&&<strong className={s.countdownNumber}><AnimatedCountdownNumber value={days??"—"}/><small>zile până la nuntă</small></strong>}
  {x.type==="dresscode"&&Array.isArray(settings.colors)&&<div className={s.swatches}>{settings.colors.filter((color):color is string=>typeof color==="string"&&/^#[\da-f]{3,8}$/i.test(color)).map((color,i)=><span key={i} style={{background:color}} aria-label={`Culoare recomandată ${color}`}/>)}</div>}
  {x.type==="accommodation"&&<article><h3>{field("hotel")}</h3><p>{field("note")}</p></article>}
  {x.type==="transport"&&<div className={s.cards}>{[["outbound","outboundNote"],["return","returnNote"]].map(([a,b])=>(field(a)||field(b))&&<article key={a}><h3>{field(a)}</h3><p>{field(b)}</p></article>)}</div>}
  {x.type==="faq"&&[1,2].map(i=>field(`q${i}`)&&<details key={i}><summary>{field(`q${i}`)}</summary><p>{field(`a${i}`)}</p></details>)}
  {x.type==="video"&&<div className={s.videoFrame}>{video?video.kind==="video"?<video controls preload="metadata" src={video.url}/>:<iframe loading="lazy" src={video.url} title={x.title||"Filmul nunții"} allowFullScreen/>:<div className={s.videoEmpty}>{collection&&<Image src={storyCollections[collection].storyArt} alt="" width={900} height={600} sizes="(max-width:620px) 80vw, 500px" loading="eager" unoptimized/>}<p>Filmul vostru va apărea aici după adăugarea unui link video.</p><small>Previzualizare de design · niciun film adăugat</small></div>}</div>}
  {x.type==="quote"&&<blockquote>{field("quote")}<cite>{field("author")}</cite></blockquote>}
  {x.type==="contacts"&&<div className={s.cards}>{[1,2].map(i=>(field(`name${i}`)||field(`phone${i}`))&&<article key={i}><h3>{field(`name${i}`)}</h3><a href={/^[+\d\s()-]+$/.test(field(`phone${i}`))?`tel:${field(`phone${i}`).replace(/[^+\d]/g,"")}`:undefined}>{field(`phone${i}`)}</a></article>)}</div>}
 </section>;})}</>;
}
