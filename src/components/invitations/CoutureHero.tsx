"use client";
import type {CSSProperties} from "react";
import Image from "next/image";
import type {VeloraInvitationDocumentV1} from "@/lib/velora/invitation";
import {storyCollections} from "@/lib/velora/story-collections";
import s from "./StoryCollectionExperience.module.css";
export default function CoutureHero({collection,document,extras,onRsvp}:{collection:"maison"|"bloom"|"sage";document:VeloraInvitationDocumentV1;extras:boolean;onRsvp?:()=>void}){
 const c=storyCollections[collection];const names=document.hero.names.split(/\s*&\s*/);
 return <section id="hero" className={s.coutureHero} style={{"--couture-name-scale":Math.min(1,14/Math.max(document.hero.names.length,1))} as CSSProperties}>
  <Image className={s.coutureArt} src={c.hero} alt="" width={1024} height={1536} sizes="(max-width:700px) 100vw, 620px" priority/>
  <div className={s.coutureWords}>
   <span className={s.coutureBrand}>VELORA{collection==="maison"?<small>· MAISON ·</small>:collection==="bloom"?<> · BLOOM</>:<small>INVITAȚII CARE CĂLĂTORESC CU EMOȚIE</small>}</span>
   {collection==="bloom"&&<p className={s.weddingLabel}>VĂ INVITĂM LA NUNTA NOASTRĂ</p>}
   <h1 aria-label={document.hero.names}>{collection==="bloom"?names.map((name,i)=><span key={i}>{i>0&&<i>&amp;</i>}{name}</span>):<>{names[0]} <i>&amp;</i> {names.slice(1).join(" & ")}</>}</h1>
   {collection==="sage"?<p className={s.weddingLabel}>VĂ INVITĂM LA NUNTA NOASTRĂ</p>:<time>{document.hero.date_text}</time>}
   <p className={s.coutureTagline}>{c.tagline}</p>
   {collection!=="sage"&&<a className={s.coutureCta} href={collection==="bloom"?"#rsvp":extras?"#story":"#schedule"} onClick={collection==="bloom"&&onRsvp?e=>{e.preventDefault();onRsvp();}:undefined}>{collection==="bloom"?"Confirmă prezența":"Descoperă povestea"} →</a>}
  </div>
  {collection==="maison"&&<p className={s.lakeNote}>Locuri frumoase<br/>fac povești și<br/>mai frumoase.</p>}
  {collection==="bloom"&&<span className={s.sealInitials} aria-hidden="true">{names.map(name=>name.trim()[0]).join(" ")}</span>}
  {collection==="sage"&&<><p className={s.travelNote}>Unele povești<br/>nu cunosc granițe,<br/>ci doar destinații<br/>mai frumoase.</p><span className={s.passportInitials} aria-hidden="true">{names.map(name=>name.trim()[0]).join(" & ")}</span><div className={s.boardingPass}><span className={s.passBrand}>VELORA <small>WEDDING AIRLINES</small></span><dl><div><dt>PASAGERI</dt><dd>CEI DRAGI</dd></div><div><dt>DATA</dt><dd>{document.hero.date_text.split("·")[0]}</dd></div><div><dt>ÎMBARCARE</dt><dd>15:00</dd></div><div><dt>DESTINAȚIE</dt><dd>BUCUREȘTI</dd></div><div><dt>CLASA</dt><dd>ÎMPREUNĂ</dd></div></dl><p>Un singur drum. O viață întreagă.</p></div><div className={s.ticketStub}><b>A &amp; A</b><span>DRAGOSTE<br/>AVENTURĂ<br/>FAMILIE<br/>PENTRU TOTDEAUNA</span></div><a className={`${s.coutureCta} ${s.boardingCta}`} href="#rsvp" onClick={onRsvp?e=>{e.preventDefault();onRsvp();}:undefined}>Confirmă îmbarcarea →</a></>}
 </section>;
}
