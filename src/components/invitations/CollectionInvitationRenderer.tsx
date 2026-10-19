"use client";
import NewRomanceExperience from "./NewRomanceExperience";
import {isNewRomance} from "@/lib/velora/new-romance";
import {invitationArtDirections} from "@/lib/velora/invitation-art-direction";
import {useState} from "react";
import type {PublicInvitationRendererProps} from "./ClassicInvitationRenderer";
import PublicRsvpFlow from "./PublicRsvpFlow";
import InvitationGuestbookCard from "./InvitationGuestbookCard";
import ExtraSectionsRenderer from "./ExtraSectionsRenderer";
import TrilogyExperience from "./TrilogyExperience";
import StoryCollectionExperience from "./StoryCollectionExperience";
import {isStoryCollection,storyCollections} from "@/lib/velora/story-collections";
import {isTrilogy} from "@/lib/velora/trilogy";
import {createPublicInvitationMediaResolver} from "@/lib/velora/public-invitation-media";

export default function CollectionInvitationRenderer(props:PublicInvitationRendererProps & {demoArtwork?:boolean}){
 const [rsvpOpen,setRsvpOpen]=useState(false);
 const key=props.document.template.style.story_collection||"";
 if(!isStoryCollection(key))return null;
 const c=storyCollections[key],direction=invitationArtDirections[key];
 const resolve=createPublicInvitationMediaResolver(props.mediaAssets,{legacyPrefixes:true});
 const document={...props.document,sections:{...props.document.sections,story:{...props.document.sections.story,image:resolve(props.document.sections.story.image)},gallery:{...props.document.sections.gallery,images:props.document.sections.gallery.images?.map(resolve).filter(Boolean)}}};
 const live=Boolean(props.slug)&&!props.previewMode;
 const rsvpContent=<><button type="button" aria-haspopup="dialog" onClick={()=>setRsvpOpen(true)}>{document.sections.rsvp.button_text||"Completează RSVP"}</button>{!live&&<p>Previzualizare · poți completa formularul fără să trimiți un răspuns.</p>}</>;
 const guestbookContent=<InvitationGuestbookCard document={document} slug={props.slug} previewMode={!live}/>;
 const eventDate=document.hero.event_date||props.eventDate||"";
 const shared={document,eventDate,previewMode:Boolean(props.demoArtwork),live,rsvpContent,guestbookContent,plan:"signature" as const,managedSections:true,onRsvp:document.sections.rsvp.enabled?()=>setRsvpOpen(true):undefined,extraSectionsContent:<ExtraSectionsRenderer document={document} eventDate={eventDate} collection={key}/>};
 return <>{isNewRomance(key)?<NewRomanceExperience key={key} collection={key} {...shared}/>:isTrilogy(key)?<TrilogyExperience key={key} collection={key} {...shared}/>:<StoryCollectionExperience key={key} collection={key} {...shared}/>}<PublicRsvpFlow open={rsvpOpen} onClose={()=>setRsvpOpen(false)} slug={props.slug||""} previewMode={!live} accent={c.accent} accentText={key==="sylva"||key==="alba"||key==="solenne"?"#17212b":"#fff"} displayFont={isNewRomance(key)||isTrilogy(key)?"Velora Bodoni":"Cormorant Garamond"} bodyFont="Arial,sans-serif" paper={key==="sylva"?"#f7eedc":c.paper} cardRadius={direction.cardRadius} buttonRadius={direction.buttonRadius}/></>;
}
