"use client";
import {useEffect,useRef,useState,type CSSProperties,type ReactNode} from "react";
import Image from "next/image";
import localFont from "next/font/local";
import {newRomance,type NewRomanceKey} from "@/lib/velora/new-romance";
import type {VeloraInvitationDocumentV1} from "@/lib/velora/invitation";
import {sectionOrderVars} from "./ExtraSectionsRenderer";
import s from "./NewRomanceExperience.module.css";
const display=localFont({src:[{path:"../../../public/velora/fonts/bodoni-1.ttf",weight:"400",style:"normal"},{path:"../../../public/velora/fonts/bodoni-0.ttf",weight:"400",style:"italic"}],variable:"--romance-display",display:"swap"});
const reading=localFont({src:[{path:"../../../public/velora/fonts/cormorant-1.ttf",weight:"400",style:"normal"},{path:"../../../public/velora/fonts/cormorant-0.ttf",weight:"400",style:"italic"}],variable:"--romance-reading",display:"swap"});
export default function NewRomanceExperience({collection,document,previewMode=false,rsvpContent,guestbookContent,extraSectionsContent,onRsvp}:{collection:NewRomanceKey;document:VeloraInvitationDocumentV1;previewMode?:boolean;rsvpContent?:ReactNode;guestbookContent?:ReactNode;extraSectionsContent?:ReactNode;onRsvp?:()=>void}){
 const c=newRomance[collection],base=`/velora/collections/${collection}`,names=document.hero.names.split(/\s*&\s*/);
 const [playing,setPlaying]=useState(false),[entered,setEntered]=useState(false),[ready,setReady]=useState(false);
 const main=useRef<HTMLElement>(null),photoDialog=useRef<HTMLDialogElement>(null);
 const [photo,setPhoto]=useState<string|null>(null);
 useEffect(()=>{let active=true;const paths=[`${base}-hero.png`,`${base}-cover.png`,`${base}-story.png`];Promise.all([window.document.fonts.ready,...paths.map(src=>new Promise<void>(resolve=>{const img=new window.Image();img.onload=()=>resolve();img.onerror=()=>resolve();img.src=src;}))]).then(()=>{if(active)setReady(true);});return()=>{active=false;};},[base]);
 useEffect(()=>{if(entered)return;const old=window.document.body.style.overflow;window.document.body.style.overflow="hidden";return()=>{window.document.body.style.overflow=old;};},[entered]);
 useEffect(()=>{if(!playing)return;const timer=setTimeout(()=>setEntered(true),matchMedia("(prefers-reduced-motion: reduce)").matches?80:2400);return()=>clearTimeout(timer);},[playing]);
 useEffect(()=>{if(entered)main.current?.focus({preventScroll:true});},[entered]);
 useEffect(()=>{if(photo)photoDialog.current?.showModal();},[photo]);
 const customPhoto=document.sections.story.image;
 const gallery=document.sections.gallery.images||[];
 const style={...sectionOrderVars(document),"--accent":c.accent,"--ink":c.text,"--paper":c.paper,"--name-scale":Math.min(1,10/Math.max(...names.map(n=>n.length),1))} as CSSProperties;
 const art=(part:string,className:string)=><Image src={`${base}-${part}.png`} alt="" fill sizes="(max-width:620px) 100vw, 620px" className={className} loading={part==="story"?"lazy":"eager"} unoptimized/>;
 const arrow=<Image src="/velora/icons/arrow-right.svg" alt="" width={22} height={22}/>;
 return <div className={`${s.root} ${s[collection]} ${display.variable} ${reading.variable} ${playing?s.play:""} ${entered?s.entered:""}`} style={style}>
 {!entered&&<div className={s.entrance} aria-label={`Deschiderea invitației ${c.name}`}><div className={s.coverStage}>{art("cover",s.coverBase)}{art("cover",s.left)}{art("cover",s.right)}{collection==="aria"&&art("cover",s.bow)}</div><div className={s.controls}><span>VELORA · {c.name.toUpperCase()}</span><button disabled={!ready||playing} onClick={()=>setPlaying(true)}>{c.opening}{arrow}</button><small>{ready?"O atingere. Începutul poveștii.":"Pregătim invitația…"}</small></div></div>}
 <main ref={main} tabIndex={-1} inert={!entered} className={s.main}>
 <section id="hero" className={s.hero} aria-label={`Invitație ${c.name}`}>{art("hero",s.heroArt)}<div className={s.brand}>VELORA<small>{c.name.toUpperCase()}</small></div><p className={s.eyebrow}>VĂ INVITĂM LA NUNTA NOASTRĂ</p><h1 aria-label={document.hero.names}>{names.map((name,i)=><span key={i}>{i>0&&<i>&amp;</i>}{name}</span>)}</h1><time className={s.date}>{document.hero.date_text.split(" · ")[0]}</time><p className={s.tagline}>{c.tagline}</p>{document.sections.rsvp.enabled&&<button className={s.heroButton} onClick={onRsvp}>{document.hero.button_text||"Confirmă prezența"}{arrow}</button>}</section>
 {document.sections.story.enabled&&<section id="story" className={`${s.story} ${customPhoto?s.customPhoto:""}`} style={{order:"var(--section-story)"}}>{previewMode&&!customPhoto&&art("story",s.storyArt)}{customPhoto&&<Image src={customPhoto} alt={`Fotografia ${document.hero.names}`} fill sizes="50vw" className={s.personalPhoto} unoptimized/>}<div className={s.storyWords}>{collection!=="alba"&&<small>POVESTEA NOASTRĂ</small>}<h2>{(document.sections.story.title||c.storyTitle)===c.storyTitle?(collection==="alba"?<>Căldura<br/>unui început</>:collection==="solenne"?<>Două vieți.<br/>Aceeași lumină.</>:<>Primul pas.<br/>Toate zilele.</>):document.sections.story.title}</h2><p>{document.sections.story.text}</p>{collection==="alba"&&<em>Împreună,<br/>mereu acasă.</em>}</div></section>}
 {document.sections.schedule.enabled&&<section id="schedule" className={s.schedule} style={{order:"var(--section-schedule)"}}>{art("program",s.programArt)}<h2>{document.sections.schedule.title||c.scheduleTitle}</h2><ol>{document.sections.schedule.items.map((item,i)=><li key={i}>{collection==="aria"&&<Image className={s.timelinePoint} src="/velora/icons/timeline-point.svg" alt="" width={8} height={8}/>}<time>{item.time}</time>{collection!=="aria"&&<Image className={s.programIcon} src={`/velora/icons/${[collection==="solenne"?"building-church":"wedding-rings","glass-champagne","music"][i%3]}.svg`} alt="" width={48} height={48}/>}<div><h3>{item.title}</h3>{item.note&&<p>{item.note}</p>}</div></li>)}</ol></section>}
 {document.sections.gallery.enabled&&gallery.length>0&&<section id="gallery" className={s.details} style={{order:"var(--section-gallery)"}}><h2>{document.sections.gallery.title||c.galleryTitle}</h2><div className={s.gallery}>{gallery.map((src,i)=><button key={i} aria-label={`Mărește fotografia ${i+1}`} onClick={()=>setPhoto(src)}><Image src={src} alt={`Fotografia ${i+1}`} width={800} height={1000} unoptimized/></button>)}</div></section>}
 {document.sections.location.enabled&&<section id="location" className={s.details} style={{order:"var(--section-location)"}}><h2>{document.sections.location.title||c.locationTitle}</h2><p>{document.sections.location.venue_name}</p><p>{document.sections.location.venue_address}</p>{document.sections.location.map_visible&&<a target="_blank" rel="noreferrer" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(document.sections.location.venue_name+" "+document.sections.location.venue_address)}`}>Vezi locația pe hartă</a>}</section>}
 {extraSectionsContent}
 {document.sections.rsvp.enabled&&<section id="rsvp" className={s.details} style={{order:"var(--section-rsvp)"}}><h2>{document.sections.rsvp.title||c.rsvpTitle}</h2><p>{document.sections.rsvp.deadline_text}</p>{rsvpContent}</section>}
 {document.sections.guestbook.enabled&&<section id="guestbook" className={s.details} style={{order:"var(--section-guestbook)"}}><h2>{document.sections.guestbook.title||c.guestbookTitle}</h2>{guestbookContent}</section>}
 <footer className={s.footer}>CREAT CU <strong>VELORA</strong><button onClick={()=>{setEntered(false);setPlaying(false);window.scrollTo({top:0,behavior:"instant"});}}>Reia deschiderea</button></footer>
 </main><dialog className={s.photoDialog} ref={photoDialog} aria-label="Fotografie mărită" onClose={()=>setPhoto(null)}><button onClick={()=>photoDialog.current?.close()}>Închide fotografia</button>{photo&&<Image src={photo} alt="Fotografia mărită" width={1400} height={1000} unoptimized/>}</dialog>
 </div>;
}
