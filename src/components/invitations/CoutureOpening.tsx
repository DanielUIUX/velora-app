import BloomRibbonOpening from "./BloomRibbonOpening";
import Image from "next/image";
import {storyCollections} from "@/lib/velora/story-collections";
import s from "./StoryCollectionExperience.module.css";
/** Animate masked portions of the supplied artwork, keeping the scene stationary. */
export default function CoutureOpening({collection,playing,onReady,onComplete}:{collection:"maison"|"bloom"|"sage";playing:boolean;onReady?:()=>void;onComplete?:()=>void}){
 if(collection==="bloom")return <BloomRibbonOpening playing={playing} onReady={onReady} onComplete={onComplete}/>;
 const art=storyCollections[collection].openingArt;
 return <div className={s.openingScene}>
  <Image className={s.sceneBase} src={art} alt="" fill sizes="(max-width:700px) 100vw, 620px" priority/>
  {collection==="maison"?<Image className={s.envelopeFlap} src={art} alt="" fill sizes="(max-width:700px) 100vw, 620px" priority/>:<Image className={s.passportPage} src={art} alt="" fill sizes="(max-width:700px) 100vw, 620px" priority/>}
 </div>;
}
