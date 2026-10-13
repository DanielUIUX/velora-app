"use client";
import {useState} from "react";
import type {PublicInvitationRendererProps} from "./ClassicInvitationRenderer";
import PublicRsvpFlow from "./PublicRsvpFlow";
import TrilogyExperience from "./TrilogyExperience";
import StoryCollectionExperience from "./StoryCollectionExperience";
import {isStoryCollection,storyCollections} from "@/lib/velora/story-collections";
import {isTrilogy} from "@/lib/velora/trilogy";
import {createPublicInvitationMediaResolver} from "@/lib/velora/public-invitation-media";

export default function CollectionInvitationRenderer(props:PublicInvitationRendererProps){
 const [rsvpOpen,setRsvpOpen]=useState(false);
 const key=props.document.template.style.story_collection||"";
 if(!isStoryCollection(key))return null;
 const c=storyCollections[key];
 const resolve=createPublicInvitationMediaResolver(props.mediaAssets,{legacyPrefixes:true});
 const document={...props.document,sections:{...props.document.sections,story:{...props.document.sections.story,image:resolve(props.document.sections.story.image)},gallery:{...props.document.sections.gallery,images:props.document.sections.gallery.images?.map(resolve).filter(Boolean)}}};
 const live=Boolean(props.slug)&&!props.previewMode;
 const rsvpContent=live?<><button type="button" onClick={()=>setRsvpOpen(true)}>{document.sections.rsvp.button_text}</button><PublicRsvpFlow open={rsvpOpen} onClose={()=>setRsvpOpen(false)} slug={props.slug!} accent={c.accent} accentText="#fff" displayFont="Georgia,serif" bodyFont="Arial,sans-serif" cardRadius="24px" buttonRadius="999px"/></>:<p>Previzualizare · confirmările nu se trimit.</p>;
 const guestbookContent=live?<a href={`/e/${encodeURIComponent(props.slug!)}/guestbook`}>Lasă un gând pentru noi →</a>:<p>Previzualizare · mesajele nu se trimit.</p>;
 const shared={document,eventDate:document.hero.event_date||props.eventDate||"",previewMode:false,live,rsvpContent,guestbookContent,plan:"signature" as const};
 return isTrilogy(key)?<TrilogyExperience collection={key} {...shared}/>:<StoryCollectionExperience collection={key} {...shared}/>;
}
