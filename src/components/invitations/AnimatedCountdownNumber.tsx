"use client";
import {useEffect,useRef,useState} from "react";

/** Count up once when visible; subsequent clock ticks remain live. */
export default function AnimatedCountdownNumber({value}:{value:string|number}) {
 const element=useRef<HTMLSpanElement>(null);
 const completed=useRef(false);
 const [display,setDisplay]=useState<string|number|null>(null);
 useEffect(()=>{
  const target=Number(value);
  if(!Number.isFinite(target)||target<0)return;
  if(completed.current){setDisplay(value);return;}
  const node=element.current;
  if(!node)return;
  let frame=0;
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  const format=(n:number)=>typeof value==="string"?String(n).padStart(String(value).length,"0"):n;
  const observer=new IntersectionObserver(entries=>{
   if(!entries.some(entry=>entry.isIntersecting))return;
   observer.disconnect();
   if(motion.matches){completed.current=true;setDisplay(value);return;}
   const start=performance.now();
   setDisplay(format(0));
   const tick=(now:number)=>{
    const progress=Math.min(1,(now-start)/1400);
    setDisplay(format(Math.floor(target*(1-Math.pow(1-progress,3)))));
    if(progress<1)frame=requestAnimationFrame(tick);
    else{completed.current=true;setDisplay(value);}
   };
   frame=requestAnimationFrame(tick);
  },{threshold:.35});
  observer.observe(node);
  return()=>{observer.disconnect();cancelAnimationFrame(frame);};
 },[value]);
 return <span ref={element} aria-label={String(value)} style={{fontVariantNumeric:"tabular-nums",display:"inline-block",minWidth:`${String(value).length}ch`}}><span aria-hidden="true">{display??value}</span></span>;
}
