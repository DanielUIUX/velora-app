export type ExtraSectionType="countdown"|"dresscode"|"accommodation"|"transport"|"faq"|"video"|"quote"|"contacts";
export type ExtraSection={id:string;type:ExtraSectionType;tier:"FREE"|"PREMIUM"|"PRO";title:string;body:string;enabled:boolean;settings:Record<string,unknown>};
export const extraDefinitions=[
 {type:"countdown",name:"Numărătoare inversă",tier:"FREE",fields:[]},
 {type:"dresscode",name:"Dress code",tier:"FREE",fields:[]},
 {type:"accommodation",name:"Cazare",tier:"PREMIUM",fields:[["hotel","Hotel / pensiune"],["note","Detalii cazare"]]},
 {type:"transport",name:"Transport",tier:"PREMIUM",fields:[["outbound","Plecare"],["outboundNote","Punct de plecare"],["return","Retur"],["returnNote","Detalii retur"]]},
 {type:"faq",name:"Întrebări și răspunsuri",tier:"PREMIUM",fields:[["q1","Întrebarea 1"],["a1","Răspunsul 1"],["q2","Întrebarea 2"],["a2","Răspunsul 2"]]},
 {type:"video",name:"Video",tier:"PRO",fields:[["url","Link video (YouTube, Vimeo sau MP4)"]]},
 {type:"quote",name:"Citat / verset",tier:"PRO",fields:[["quote","Citatul"],["author","Autorul"]]},
 {type:"contacts",name:"Persoane de contact",tier:"PRO",fields:[["name1","Persoana 1"],["phone1","Telefon 1"],["name2","Persoana 2"],["phone2","Telefon 2"]]},
] as const;
export function newExtraSection(type:ExtraSectionType,id:string):ExtraSection{const d=extraDefinitions.find(x=>x.type===type)!;return{id,type,tier:d.tier,title:d.name,body:"",enabled:true,settings:{}};}
// Earlier collection previews rendered countdown and dress code without storing
// them. Convert those defaults once; removing them afterwards stays respected.
export function upgradeCollectionSections<T extends {template:{style:{story_collection?:string}};extra_sections?:ExtraSection[];section_manager_version?:1}>(document:T):T{
 if(!document.template.style.story_collection||document.section_manager_version===1)return document;
 const extras=[...(document.extra_sections||[])];
 for(const type of ["countdown","dresscode"] as const){if(!extras.some(x=>x.type===type)){const x=newExtraSection(type,`${type}-default`);if(type==="dresscode")x.body="Ținută elegantă, în care să vă simțiți voi.";extras.push(x);}}
 return {...document,extra_sections:extras,section_manager_version:1};
}
export function videoSource(value:unknown):{kind:"embed"|"video";url:string}|null{
 if(typeof value!=="string")return null;
 try{const u=new URL(value.trim());if(u.protocol!=="https:"&&u.protocol!=="http:")return null;
 if(["youtube.com","www.youtube.com","m.youtube.com","youtube-nocookie.com","www.youtube-nocookie.com"].includes(u.hostname)){const id=u.searchParams.get("v")||(/\/(?:embed|shorts)\/([^/]+)/.exec(u.pathname)?.[1]);return id&&/^[\w-]{6,20}$/.test(id)?{kind:"embed",url:`https://www.youtube-nocookie.com/embed/${id}`}:null;}
 if(u.hostname==="youtu.be"){const id=u.pathname.slice(1);return /^[\w-]{6,20}$/.test(id)?{kind:"embed",url:`https://www.youtube-nocookie.com/embed/${id}`}:null;}
 if(["vimeo.com","www.vimeo.com","player.vimeo.com"].includes(u.hostname)){const id=u.pathname.split("/").filter(Boolean).pop();return id&&/^\d+$/.test(id)?{kind:"embed",url:`https://player.vimeo.com/video/${id}`}:null;}
 return /\.(mp4|webm)$/i.test(u.pathname)?{kind:"video",url:u.href}:null;
 }catch{return null;}
}
