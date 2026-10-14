import {isNewRomance} from "./new-romance";
import {isStoryCollection,storyCollections} from "./story-collections";
import {isTrilogy} from "./trilogy";
import {getRegisteredTemplate} from "./invitation-themes";
export type CollectionIdentity={key:string;label:string;accent:string;paper:string;ink:string;cover:string;displayFont:string;bodyFont:string};
export function collectionIdentity(value:unknown):CollectionIdentity|null{
 if(!value||typeof value!=="object")return null;
 const doc=value as {template?:{style?:{story_collection?:string}}};
 const key=doc.template?.style?.story_collection;if(!key||!isStoryCollection(key))return null;
 const c=storyCollections[key];return{key,label:c.name,accent:c.accent,paper:c.paper,ink:c.text,cover:c.openingArt,displayFont:isTrilogy(key)||isNewRomance(key)?"Velora Bodoni":"Cormorant Garamond",bodyFont:"Cormorant Garamond"};
}
export function invitationIdentity(value:unknown):CollectionIdentity|null{
 const collection=collectionIdentity(value);if(collection)return collection;
 if(!value||typeof value!=="object")return null;
 const template=(value as {template?:{key?:string;style?:Record<string,unknown>}}).template;
 if(!template?.key)return null;const t=getRegisteredTemplate(template.key);const style=template.style||{};
 const paper=t.key==="noir"?"#101110":t.key==="sage"?"#e4eadf":t.key==="flora"?"#f1dedc":"#fff8ee";
 return {key:t.key,label:t.name,accent:typeof style.accent==="string"?style.accent:t.accent,paper:typeof style.background==="string"?style.background:paper,ink:typeof style.text==="string"?style.text:t.key==="noir"?"#f2e7cf":"#302b24",cover:"",displayFont:t.displayFont,bodyFont:t.bodyFont};
}
export function publishedDocument(value:unknown):unknown{
 if(!value||typeof value!=="object")return null;
 const root=value as Record<string,unknown>;const invitation=root.invitation as Record<string,unknown>|undefined;
 return root.document||root.publishedDocument||root.published_document||invitation?.document||invitation?.published_document||null;
}
