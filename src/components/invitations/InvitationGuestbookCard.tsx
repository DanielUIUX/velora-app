"use client";
import {useRef,useState} from "react";
import type {VeloraInvitationDocumentV1} from "@/lib/velora/invitation";
import {createGuestbookTheme,GuestbookCoverContent,GuestbookThemeSurface} from "@/components/weddings/GuestbookThemeV54";
import s from "./InvitationGuestbookCard.module.css";
export default function InvitationGuestbookCard({document,slug,previewMode}:{document:VeloraInvitationDocumentV1;slug?:string|null;previewMode:boolean}){
 const theme=createGuestbookTheme(document.template.key,"",document.template.style);
 const dialog=useRef<HTMLDialogElement>(null);const [message,setMessage]=useState("");
 const cover=<GuestbookThemeSurface theme={theme} className={s.cover} style={{background:theme.coverBackground,backgroundSize:"cover",backgroundPosition:"center"}}><GuestbookCoverContent coupleName={document.hero.names} dateCity={document.hero.date_text} compact/></GuestbookThemeSurface>;
 return <div className={s.card}>{cover}{previewMode?<><button type="button" onClick={()=>dialog.current?.showModal()}>Deschide Guestbook-ul</button><p>Previzualizare · mesajele nu se trimit.</p></>:<a href={`/e/${encodeURIComponent(slug||"")}/guestbook`}>Deschide Guestbook-ul →</a>}
 <dialog ref={dialog} className={s.dialog} aria-label="Previzualizare Guestbook"><button type="button" className={s.close} onClick={()=>dialog.current?.close()}>Închide Guestbook</button>{cover}<form onSubmit={e=>{e.preventDefault();const data=new FormData(e.currentTarget);setMessage(String(data.get("message")||""));}}><label>Numele vostru<input name="name" required autoComplete="name"/></label><label>Mesajul vostru<textarea name="message" required maxLength={500}/></label><button type="submit">Testează mesajul</button><p>Acesta este un preview; nimic nu se trimite în Guestbook-ul nunții.</p>{message&&<blockquote role="status">{message}</blockquote>}</form></dialog>
 </div>;
}
