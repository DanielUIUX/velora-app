"use client";

import {useEffect, useRef, useState, type CSSProperties} from "react";
import Image from "next/image";
import localFont from "next/font/local";
import {trilogy, type TrilogyKey} from "@/lib/velora/trilogy";
import type {StoryPlan} from "@/lib/velora/story-collections";
import type {VeloraInvitationDocumentV1} from "@/lib/velora/invitation";
import {sectionOrderVars} from "./ExtraSectionsRenderer";
import AnimatedCountdownNumber from "./AnimatedCountdownNumber";
import s from "./TrilogyExperience.module.css";
import artDirection from "./InvitationArtDirection.module.css";

const display = localFont({src:[{path:"../../../public/velora/fonts/bodoni-1.ttf",weight:"400",style:"normal"},{path:"../../../public/velora/fonts/bodoni-0.ttf",weight:"400",style:"italic"}],variable:"--trilogy-display",display:"swap"});
const reading = localFont({src:[{path:"../../../public/velora/fonts/cormorant-1.ttf",weight:"400",style:"normal"},{path:"../../../public/velora/fonts/cormorant-0.ttf",weight:"400",style:"italic"}],variable:"--trilogy-reading",display:"swap"});

function Arrow(){return <Image src="/velora/icons/arrow-right.svg" alt="" width={24} height={24} className={s.arrow}/>;}

export default function TrilogyExperience({collection,document,plan="exclusive",eventDate,previewMode=false,rsvpContent,guestbookContent,live=false,managedSections=false,extraSectionsContent,onRsvp}:{collection:TrilogyKey;document:VeloraInvitationDocumentV1;plan?:StoryPlan;eventDate:string;previewMode?:boolean;rsvpContent?:import("react").ReactNode;guestbookContent?:import("react").ReactNode;live?:boolean;managedSections?:boolean;extraSectionsContent?:import("react").ReactNode;onRsvp?:()=>void}){
 const c=trilogy[collection];
 const [sceneReady,setSceneReady]=useState(false);
 const [coverReady,setCoverReady]=useState(false);
 const [referenceReady,setReferenceReady]=useState(false);
 const [paperReady,setPaperReady]=useState(false);
 const [fontsReady,setFontsReady]=useState(false);
 const [opening,setOpening]=useState(false);
 const [entered,setEntered]=useState(false);
 const [days,setDays]=useState<number|null>(null);
 const [sent,setSent]=useState(false);
 const [messages,setMessages]=useState<string[]>([]);
 const [photo,setPhoto]=useState<string|null>(null);
 const main=useRef<HTMLElement>(null);
 const lightbox=useRef<HTMLDialogElement>(null);
 const extras=plan!=="essential"&&document.sections.story.enabled;
 const names=document.hero.names.split(/\s*&\s*/);
 const asset=`/velora/collections/${collection}`;
 const storyPhoto=document.sections.story.image;
 const galleryImages=document.sections.gallery.images?.length?document.sections.gallery.images:previewMode?[`${asset}-reference.png`,`${asset}-cover.png`]:[];
 const personalizable=collection==="serata"&&(!previewMode||Boolean(storyPhoto));
 const customStory=document.sections.story.text!==c.story;
 const dateText=document.hero.date_text;
 const nameScale=Math.min(1,9/Math.max(...names.map(name=>name.length),1));
 const preservedArt=collection==="serata"?[[0,0,38,11],[62,0,100,11],[0,0,18,70.5],[82,0,100,70.5],[18,11.5,82,18.6],[0,58.4,100,76],[55,76,100,100]]:collection==="limona"?[[0,0,100,6],[0,6,20,68.5],[80,6,100,100],[0,40,100,68.5],[42,68.5,100,100]]:[[0,0,100,4],[38,4,100,13],[0,4,12,13],[0,13,18,74],[82,13,100,74],[0,50,100,74],[0,74,17,100],[84,74,100,100]];
 useEffect(()=>{let mounted=true;window.document.fonts.ready.then(()=>{if(mounted)setFontsReady(true);});return()=>{mounted=false;};},[]);
 useEffect(()=>{if(entered)return;const before=window.document.body.style.overflow;window.document.body.style.overflow="hidden";return()=>{window.document.body.style.overflow=before;};},[entered]);
 useEffect(()=>{if(!opening)return;const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;const id=setTimeout(()=>setEntered(true),reduced?100:c.duration);return()=>clearTimeout(id);},[opening,c.duration]);
 useEffect(()=>{if(entered)main.current?.focus({preventScroll:true});},[entered]);
 useEffect(()=>{const update=()=>setDays(Math.max(0,Math.ceil((new Date(`${eventDate}T15:00:00+03:00`).getTime()-Date.now())/86400000)));update();const id=setInterval(update,60000);return()=>clearInterval(id);},[eventDate]);
 useEffect(()=>{if(photo)lightbox.current?.showModal();},[photo]);
 const coverImage=(className:string,style?:CSSProperties)=><Image key={`${className}-${String(style?.["--strip" as keyof CSSProperties]??"")}`} src={`${asset}${collection==="perla"&&className!==s.pearlClasp&&className!==s.coverOriginal&&className!==s.pearlCordLeft&&className!==s.pearlCordRight?"-cover-paper":"-cover"}.png`} alt="" width={collection==="limona"?1031:collection==="serata"?1016:853} height={collection==="limona"?1526:collection==="serata"?1547:1844} sizes="(max-width:620px) 100vw, 620px" className={className} style={style} preload onLoad={()=>{if(collection==="perla"&&className===s.coverBase)setPaperReady(true);else setCoverReady(true);}}/>;

 return <div data-theme={collection} style={{...sectionOrderVars(document),"--name-scale":nameScale} as CSSProperties} className={`${s.root} ${artDirection.theme} ${s[collection]} ${display.variable} ${reading.variable} ${opening?s.play:""} ${entered?s.entered:""}`}>
  {!entered&&<div className={s.opening} aria-label={`Deschiderea invitației ${c.name}`}>
   <div className={s.coverStage}>
    {coverImage(s.coverBase)}
    {collection==="perla"&&coverImage(s.coverOriginal)}
    {collection==="serata"?Array.from({length:16},(_,i)=>{const right=i>=8;const n=right?15-i:i;return coverImage(`${s.curtainSlice} ${right?s.curtainRight:s.curtainLeft}`,{"--strip":n,clipPath:`inset(0 ${100-(i+1)*6.25}% 0 ${i*6.25}%)`,animationDelay:"0ms"} as CSSProperties);}):<>{coverImage(s.leafLeft)}{coverImage(s.leafRight)}{collection==="perla"&&<>{coverImage(s.pearlCordLeft)}{coverImage(s.pearlCordRight)}{coverImage(s.pearlClasp)}</>}</>}
   </div>
   <div className={s.openingControl}><span>VELORA · {c.name.toUpperCase()}</span><button disabled={!sceneReady||!referenceReady||!coverReady||(collection==="perla"&&!paperReady)||!fontsReady||opening} onClick={()=>setOpening(true)}>{c.opening}<Arrow/></button><small>{sceneReady&&referenceReady&&coverReady&&(collection!=="perla"||paperReady)&&fontsReady?"O atingere. Începutul poveștii.":"Pregătim invitația…"}</small></div>
  </div>}
  <main ref={main} tabIndex={-1} inert={!entered} className={`${s.main} ${managedSections?s.managed:""}`}>
   <div className={!extras||customStory?s.sceneCrop:undefined}><section className={s.scene} aria-label={`Invitație ${c.name}`}>
    <Image src={personalizable?`${asset}-personalizable.png`:`${asset}-scene.png`} alt="" width={853} height={1844} sizes="(max-width:620px) 100vw, 620px" preload quality={100} className={s.art} onLoad={()=>setSceneReady(true)}/>
    {preservedArt.map(([left,top,right,bottom],i)=><Image key={i} src={personalizable&&top>=76?`${asset}-personalizable.png`:`${asset}-reference.png`} alt="" width={853} height={1844} sizes="(max-width:620px) 100vw, 620px" className={s.preservedArt} quality={100} onLoad={()=>setReferenceReady(true)} style={{clipPath:`inset(${top}% ${100-right}% ${100-bottom}% ${left}%)`}}/>)}
    <div className={s.brand}>VELORA<span>{c.name.toUpperCase()}</span></div>
    <p className={s.weddingLabel}>VĂ INVITĂM{collection==="serata"&&<br/>}{collection!=="serata"&&" "}LA NUNTA NOASTRĂ</p>
    <h1 className={s.names} aria-label={document.hero.names}><span>{names[0]}</span><i aria-hidden="true">&amp;</i><span>{names.slice(1).join(" & ")}</span></h1>
    <Image src={`${asset}-reference.png`} alt="" width={853} height={1844} sizes="(max-width:620px) 100vw, 620px" className={s.originalAmpersand} quality={100}/>
    <time className={s.date} dateTime={eventDate}>{dateText}</time>
    <p className={s.tagline}>{collection==="limona"?<>Ne întâlnim acolo unde începe<br/>pentru totdeauna.</>:collection==="perla"?<>O promisiune pentru<br/>toate zilele.</>:c.tagline}</p>
    <a className={s.heroCta} href="#rsvp" onClick={onRsvp?e=>{e.preventDefault();onRsvp();}:undefined}>{document.hero.button_text}<Arrow/></a>
    {collection==="serata"&&<div className={s.paperSignature}>VELORA<small>WEDDINGS FOR<br/>A MORE BEAUTIFUL TOMORROW</small></div>}
    {extras&&!customStory&&<section data-invitation-section="story" id="story" className={s.story}>
     <h2>{collection==="serata"?<>Primul act:<br/><em>noi doi</em></>:collection==="limona"?<>Drumul nostru<br/>spre DA</>:c.storyTitle}</h2>
     <p>{(collection==="serata"?["Ne-am întâlnit într-o lume grăbită","și am ales, în fiecare zi, să rămânem.","Acum scriem împreună cel mai frumos","capitol: căsătoria noastră.","Vă invităm să ne fiți alături","la începutul unei vieți în duet."]:collection==="limona"?["Uneori, viața ne poartă pe drumuri","diferite, ca mai apoi să ne aducă","exact acolo unde trebuie.","Printre orașe, planuri, visuri","și mii de momente, am construit","o poveste simplă și frumoasă:","noi. Iar acum, alegem să o","sărbătorim împreună, acolo","unde marea întâlnește cerul."]:["Nu este doar o zi, ci începutul unei povești","pe care o vom trăi mereu împreună.","Promitem să ne alegem în fiecare zi,","să ne fim sprijin, inspirație și acasă,","indiferent de drumurile pe care viața","ni le va așeza în față."]).map((line,i)=><span className={s.storyLine} key={i}>{line}{" "}</span>)}</p>
     {collection==="limona"&&<em className={s.storySignature}>Același drum,<br/>mai departe, împreună.</em>}
     {collection==="perla"&&<small className={s.storySignature}>DRAGOSTEA RĂMÂNE.</small>}
    </section>}
    {extras&&!customStory&&collection==="serata"&&storyPhoto&&<figure className={s.customerPortrait}><Image src={storyPhoto} alt={`Fotografie ${document.hero.names}`} fill sizes="(max-width:620px) 32vw, 200px" unoptimized/><figcaption>{document.hero.names}</figcaption></figure>}
   </section></div>
   {extras&&customStory&&<section data-invitation-section="story" id="story" className={s.editableStory}><h2>{document.sections.story.title}</h2><p>{document.sections.story.text}</p>{storyPhoto&&<Image src={storyPhoto} alt={`Fotografie ${document.hero.names}`} width={1200} height={800} sizes="(max-width:620px) 90vw, 520px" unoptimized/>}</section>}
   {extras&&!customStory&&collection!=="serata"&&storyPhoto&&<section className={s.customerPhotoSection}><Image src={storyPhoto} alt={`Fotografie ${document.hero.names}`} width={1200} height={800} sizes="(max-width:620px) 90vw, 520px" unoptimized/><p>{document.hero.names}</p></section>}
   {!managedSections&&extras&&<section className={s.countdown}><span>PÂNĂ LA NUNTA NOASTRĂ</span><strong><AnimatedCountdownNumber value={days??"—"}/></strong><p>zile până la începutul nostru</p></section>}
   {document.sections.schedule.enabled&&<section data-invitation-section="schedule" id="schedule" className={s.schedule}><header><small>{collection==="serata"?"ÎN TREI ACTE":collection==="limona"?"RITMUL UNEI ZILE LA MARE":"FIECARE CLIPĂ, O AMINTIRE"}</small><h2>{document.sections.schedule.title||c.scheduleTitle}</h2></header><ol>{document.sections.schedule.items.map((item,i)=><li key={i}><span>{collection==="serata"?(["ACTUL I","ACTUL II","FINALE"][i]||`ACTUL ${i+1}`):`0${i+1}`}</span><time>{item.time}</time><div><h3>{item.title}</h3><p>{item.note}</p></div></li>)}</ol></section>}
   {document.sections.gallery.enabled&&galleryImages.length>0&&<section data-invitation-section="gallery" id="gallery" className={s.gallery}><header><small>DE PĂSTRAT PESTE ANI</small><h2>{document.sections.gallery.title||c.galleryTitle}</h2></header><div>{galleryImages.map((src,i)=><button key={src} onClick={()=>setPhoto(src)} aria-label={`Mărește imaginea ${i+1}`}><Image src={src} alt={`Fotografie ${i+1} din invitația ${document.hero.names}`} unoptimized={Boolean(document.sections.gallery.images?.length)} width={853} height={1844} sizes="(max-width:620px) 42vw, 260px"/><span>{i===0?"POVESTEA NOASTRĂ":"ÎNCEPUTUL"}</span></button>)}</div></section>}
   {document.sections.location.enabled&&<section data-invitation-section="location" id="location" className={s.location}><small>UN LOC PENTRU NOI TOȚI</small><h2>{document.sections.location.title||c.locationTitle}</h2><p>{document.sections.location.venue_name}</p><p>{document.sections.location.venue_address}</p>{document.sections.location.map_visible&&<a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([document.sections.location.venue_name,document.sections.location.venue_address].join(" "))}`} target="_blank" rel="noreferrer">Vezi zona în Google Maps<Arrow/></a>}</section>}
   {!managedSections&&extras&&<section className={s.dresscode}><small>DETALII CU DRAG</small><h2>{collection==="serata"?"Eleganță de gală.":collection==="limona"?"Lejeritate mediteraneană.":"Eleganță care rămâne."}</h2><p>{collection==="serata"?"Ținută de seară. Catifea, mătase și bucuria de a fi împreună.":collection==="limona"?"Ținută elegantă, materiale ușoare și pantofi comozi pentru grădină. Pregătiți ceva călduros pentru briza serii.":"Ținută elegantă în care să vă simțiți voi. Păstrați aproape ceva călduros pentru seară."}</p><blockquote>{c.tagline}</blockquote></section>}
   {!managedSections&&!live&&plan==="exclusive"&&<section className={s.practical}><small>NE GÂNDIM LA VOI</small><h2>Tot ce e bine de știut.</h2><details><summary>Cazare și transport</summary><p>Mirii pot adăuga aici recomandări de cazare, transferul și locul de întâlnire. Informațiile din această invitație sunt demonstrative.</p></details><details><summary>Până când confirmăm?</summary><p>{document.sections.rsvp.deadline_text}</p></details><details><summary>Pe cine putem contacta?</summary><p>Numele și telefoanele persoanelor care vă ajută vor fi personalizate de miri.</p></details></section>}
   {document.sections.rsvp.enabled&&<section data-invitation-section="rsvp" id="rsvp" className={s.rsvp}><small>UN RĂSPUNS, ATÂTA BUCURIE</small><h2>{document.sections.rsvp.title||c.rsvpTitle}</h2><p>Ne-ar bucura să ne fiți alături. {document.sections.rsvp.deadline_text}</p>{rsvpContent||(<form onSubmit={e=>{e.preventDefault();setSent(true);}}><label>Numele vostru<input name="guest" autoComplete="name" required placeholder="Nume și prenume"/></label><label>Veți participa?<select name="attendance"><option>Da, cu drag</option><option>Nu putem participa</option></select></label><label>Număr de persoane<input name="people" type="number" min="1" max="10" defaultValue="2" required/></label><button type="submit">Încearcă confirmarea<Arrow/></button><small>Demo · răspunsurile nu se trimit și nu se salvează.</small>{sent&&<p role="status">Ai văzut cum funcționează confirmarea. Acesta este un demo; răspunsul nu a fost trimis.</p>}</form>)}</section>}
   {document.sections.guestbook.enabled&&<section data-invitation-section="guestbook" id="guestbook" className={s.guestbook}><small>O AMINTIRE PENTRU NOI</small><h2>{document.sections.guestbook.title||c.guestbookTitle}</h2>{guestbookContent||(<form onSubmit={e=>{e.preventDefault();const data=new FormData(e.currentTarget);const message=String(data.get("message")||"").trim();if(message)setMessages(old=>[...old,message]);e.currentTarget.reset();}}><label>Gândul vostru<textarea name="message" required maxLength={500} placeholder="Un gând de păstrat…"/></label><button type="submit">Previzualizează mesajul</button><small>Mesajele rămân doar în acest demo, până închizi pagina.</small></form>)}<div aria-live="polite">{messages.map((message,i)=><blockquote key={i}>{message}</blockquote>)}</div></section>}
   {extraSectionsContent}<footer className={s.footer}><small>CREAT CU</small><strong>VELORA.</strong><p>{c.name} · fiecare invitație, o poveste.</p>{!live&&<small>{rsvpContent?"Previzualizare · răspunsurile nu se trimit":"Demo · nume și informații demonstrative"}</small>}<button onClick={()=>{setOpening(false);setEntered(false);window.scrollTo({top:0});setTimeout(()=>window.document.querySelector<HTMLButtonElement>(`.${s.openingControl} button`)?.focus(),0);}}>Reia deschiderea</button></footer>
  </main>
  <dialog ref={lightbox} className={s.lightbox} aria-label="Imagine mărită" onClose={()=>setPhoto(null)}><button autoFocus onClick={()=>lightbox.current?.close()}>Închide</button>{photo&&<Image src={photo} alt="Fotografie mărită" unoptimized width={853} height={1844} sizes="90vw"/>}</dialog>
 </div>;
}
