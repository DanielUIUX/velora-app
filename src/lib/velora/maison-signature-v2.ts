export const MAISON_SIGNATURE_V2_CSS = String.raw`
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500;1,600&family=DM+Sans:wght@400;500;600;700&display=swap');

/* ==========================================================
   VELORA MAISON V2 — CINEMATIC OPENING REBUILD
   Macro envelope -> paper field -> invitation world.
   No visible invitation card inside the envelope.
   ========================================================== */

.maison2-root{
  --m2-paper:#f8f5ee;
  --m2-paper-soft:#efece5;
  --m2-blue:#a7b8c6;
  --m2-blue-dark:#667d8c;
  --m2-ink:#33434d;
  --m2-muted:#77756f;
  --m2-gold:#b39a69;
  --m2-gold-dark:#7f6a44;
  --m2-line:rgba(142,119,78,.24);
  position:relative;
  width:100%;
  min-width:0;
  overflow:hidden;
  background:var(--m2-paper);
  color:var(--m2-ink);
  font-family:"DM Sans",Inter,Arial,sans-serif;
  isolation:isolate;
}
.maison2-root *{box-sizing:border-box}
.maison2-root button{font:inherit}

/* ----------------------------- INTRO ----------------------------- */

.maison2-intro{
  position:fixed;
  inset:0;
  z-index:99990;
  overflow:hidden;
  background:#dfe8ee;
  isolation:isolate;
  transition:opacity .7s ease,visibility .7s ease;
}
.maison2-intro.is-done{
  opacity:0;
  visibility:hidden;
  pointer-events:none;
}
.maison2-envelope-macro{
  position:absolute;
  inset:-3%;
  z-index:1;
  background:
    url("/velora/maison/maison-envelope-macro.svg")
    center/cover no-repeat;
  transform:scale(1.015);
  filter:saturate(.94) contrast(1.01);
  will-change:transform,filter,opacity;
}
.maison2-paper-light{
  position:absolute;
  inset:0;
  z-index:2;
  opacity:.08;
  pointer-events:none;
  background:
    radial-gradient(circle at 52% 45%,rgba(255,255,255,.95),transparent 17%),
    radial-gradient(circle at 50% 50%,transparent 47%,rgba(74,90,99,.10) 100%);
  mix-blend-mode:screen;
}
.maison2-seal-aura{
  position:absolute;
  z-index:4;
  left:50%;
  top:50%;
  width:min(39vw,440px);
  aspect-ratio:1;
  transform:translate(-50%,-46%);
  border-radius:50%;
  background:
    radial-gradient(circle,rgba(255,252,245,.16),rgba(255,252,245,.055) 45%,transparent 70%);
  filter:blur(5px);
  pointer-events:none;
}
.maison2-seal{
  position:absolute;
  z-index:8;
  left:50%;
  top:50%;
  width:clamp(142px,18vw,234px);
  aspect-ratio:1;
  display:grid;
  place-items:center;
  transform:translate(-50%,-48%);
  border:0;
  border-radius:50%;
  background:
    url("/velora/maison/maison-seal-base.svg")
    center/contain no-repeat;
  box-shadow:none;
  filter:
    drop-shadow(0 16px 18px rgba(63,75,82,.18))
    drop-shadow(0 3px 3px rgba(255,255,255,.32));
  color:#8b7049;
  cursor:pointer;
  will-change:transform,opacity,filter;
  -webkit-tap-highlight-color:transparent;
}
.maison2-seal::before{
  content:"";
  position:absolute;
  inset:22%;
  border:1px solid rgba(130,99,61,.18);
  border-radius:50%;
  box-shadow:
    inset 0 1px 3px rgba(111,81,47,.10),
    0 1px 1px rgba(255,255,255,.34);
}
.maison2-seal::after{
  content:"";
  position:absolute;
  inset:31%;
  border-radius:50%;
  background:
    radial-gradient(circle at 36% 27%,rgba(255,255,255,.22),transparent 42%);
  pointer-events:none;
}
.maison2-seal-outer,
.maison2-seal-inner,
.maison2-seal-grain{
  position:absolute;
  inset:0;
  border-radius:inherit;
  pointer-events:none;
}
.maison2-seal-outer{
  box-shadow:inset 0 0 25px rgba(106,85,59,.10);
}
.maison2-seal-inner{
  inset:28%;
  border:1px solid rgba(130,101,64,.18);
  border-radius:50%;
}
.maison2-seal-grain{
  opacity:.33;
  background:
    radial-gradient(circle at 20% 33%,rgba(255,255,255,.82) 0 1px,transparent 1.3px),
    radial-gradient(circle at 67% 61%,rgba(117,91,57,.30) 0 1px,transparent 1.5px);
  background-size:17px 17px,19px 19px;
}
.maison2-seal strong{
  position:relative;
  z-index:4;
  transform:translateY(-4px);
  font-family:"Cormorant Garamond",Georgia,serif;
  font-size:clamp(37px,5vw,62px);
  font-weight:600;
  font-style:italic;
  letter-spacing:-.12em;
  color:#886d47;
  text-shadow:
    0 1px 0 rgba(255,255,255,.52),
    0 -1px 0 rgba(118,87,52,.16);
}
.maison2-seal small{
  position:absolute;
  z-index:4;
  left:50%;
  bottom:19%;
  transform:translateX(-50%);
  font-size:7px;
  font-weight:700;
  letter-spacing:.22em;
  color:rgba(111,86,54,.64);
  text-shadow:0 1px 0 rgba(255,255,255,.30);
}
.maison2-open-hint{
  position:absolute;
  z-index:10;
  left:50%;
  bottom:max(24px,4.6vh);
  transform:translateX(-50%);
  display:flex;
  flex-direction:column;
  align-items:center;
  gap:3px;
  min-width:210px;
  border:0;
  background:transparent;
  color:#526873;
  text-align:center;
  cursor:pointer;
}
.maison2-open-hint span{
  font-size:7px;
  font-weight:700;
  letter-spacing:.22em;
  opacity:.72;
}
.maison2-open-hint b{
  font-family:"Cormorant Garamond",Georgia,serif;
  font-size:18px;
  font-weight:500;
  font-style:italic;
}

/*
 * Reveal choreography:
 * seal floats away;
 * macro envelope zooms and softens;
 * the entire intro fades through the same pale paper tone.
 */
.maison2-intro.is-revealing .maison2-seal{
  animation:m2SealLift 1.46s cubic-bezier(.16,.74,.14,1) forwards;
}
.maison2-intro.is-revealing .maison2-seal-aura{
  animation:m2AuraOut 1.62s cubic-bezier(.18,.7,.2,1) forwards;
}
.maison2-intro.is-revealing .maison2-envelope-macro{
  animation:m2EnvelopeWorld 3.04s cubic-bezier(.16,.72,.16,1) forwards;
}
.maison2-intro.is-revealing .maison2-paper-light{
  animation:m2PaperBloom 2.82s cubic-bezier(.2,.68,.18,1) forwards;
}
.maison2-intro.is-revealing .maison2-open-hint{
  animation:m2HintOut .30s ease forwards;
}
.maison2-intro.is-revealing{
  animation:m2IntroReveal 1.30s cubic-bezier(.22,.66,.2,1) 1.85s forwards;
}

@keyframes m2SealLift{
  0%{
    transform:translate(-50%,-48%) scale(1) rotate(0deg);
    opacity:1;
    filter:
      drop-shadow(0 16px 18px rgba(63,75,82,.18))
      drop-shadow(0 3px 3px rgba(255,255,255,.32))
      blur(0);
  }
  12%{
    transform:translate(-50%,-46.5%) scale(.975) rotate(-.6deg);
    opacity:1;
  }
  28%{
    transform:translate(-50%,-51%) scale(1.025) rotate(.9deg);
    opacity:1;
  }
  58%{
    transform:translate(-50%,-68%) scale(.97) rotate(1.7deg);
    opacity:.94;
  }
  82%{
    transform:translate(-50%,-97%) scale(.84) rotate(2.6deg);
    opacity:.50;
  }
  100%{
    transform:translate(-50%,-126%) scale(.72) rotate(3.2deg);
    opacity:0;
    filter:
      drop-shadow(0 6px 10px rgba(63,75,82,.08))
      blur(4px);
  }
}
@keyframes m2AuraOut{
  0%{opacity:1;transform:translate(-50%,-46%) scale(1)}
  38%{opacity:.58;transform:translate(-50%,-48%) scale(1.08)}
  100%{opacity:0;transform:translate(-50%,-54%) scale(1.26)}
}
@keyframes m2EnvelopeWorld{
  0%{
    transform:translate3d(0,0,0) scale(1.015);
    opacity:1;
    filter:saturate(.92) contrast(1.015) brightness(1.005) blur(0);
  }
  24%{
    transform:translate3d(0,-.15%,0) scale(1.024);
    opacity:1;
    filter:saturate(.92) contrast(1.012) brightness(1.008) blur(0);
  }
  56%{
    transform:translate3d(0,-.45%,0) scale(1.062);
    opacity:.98;
    filter:saturate(.89) contrast(1.006) brightness(1.018) blur(.18px);
  }
  78%{
    transform:translate3d(0,-.7%,0) scale(1.095);
    opacity:.60;
    filter:saturate(.82) contrast(.995) brightness(1.035) blur(.55px);
  }
  100%{
    transform:translate3d(0,-1%,0) scale(1.135);
    opacity:.035;
    filter:saturate(.72) contrast(.96) brightness(1.055) blur(1.65px);
  }
}
@keyframes m2PaperBloom{
  0%{opacity:.08;transform:scale(1)}
  28%{opacity:.16;transform:scale(1.006)}
  60%{opacity:.48;transform:scale(1.014)}
  100%{opacity:.94;transform:scale(1.026)}
}
@keyframes m2HintOut{
  to{opacity:0;transform:translate(-50%,7px)}
}
@keyframes m2IntroReveal{
  0%{opacity:1;visibility:visible}
  34%{opacity:.92}
  68%{opacity:.42}
  100%{opacity:0;visibility:hidden}
}

/* ----------------------------- HERO WORLD ----------------------------- */

.maison2-hero{
  position:relative;
  min-height:100svh;
  display:grid;
  place-items:center;
  overflow:hidden;
  padding:66px 30px 56px;
  background:
    radial-gradient(circle at 50% 8%,rgba(255,255,255,.95),transparent 30%),
    linear-gradient(180deg,#fbf8f2 0%,#f7f3eb 64%,#efeae1 100%);
}
.maison2-world-art{
  position:absolute;
  inset:-2%;
  z-index:1;
  background:
    url("/velora/maison/maison-world.svg")
    center/cover no-repeat;
  opacity:0;
  transform:scale(1.045);
  will-change:opacity,transform,filter;
}
.maison2-world-glow{
  position:absolute;
  inset:0;
  z-index:2;
  pointer-events:none;
  opacity:0;
  background:
    radial-gradient(circle at 50% 40%,rgba(255,252,245,.82),rgba(255,252,245,.44) 30%,transparent 58%);
}
.maison2-hero-content{
  position:relative;
  z-index:4;
  width:min(100%,650px);
  display:flex;
  flex-direction:column;
  align-items:center;
  text-align:center;
  opacity:0;
  transform:translateY(10px);
}
.maison2-hero.is-awake .maison2-world-art{
  animation:m2WorldWake 2.1s cubic-bezier(.18,.72,.18,1) forwards;
}
.maison2-hero.is-awake .maison2-world-glow{
  animation:m2GlowWake 1.5s ease .28s forwards;
}
.maison2-hero.is-awake .maison2-hero-content{
  animation:m2HeroCopyWake 1.45s cubic-bezier(.2,.72,.18,1) .58s forwards;
}
.maison2-hero.is-awake .maison2-bottom-mark{
  animation:m2MarkWake 1.4s ease 1.08s forwards;
}
@keyframes m2WorldWake{
  from{opacity:0;transform:scale(1.045);filter:blur(1px)}
  to{opacity:1;transform:scale(1);filter:blur(0)}
}
@keyframes m2GlowWake{
  from{opacity:0}
  to{opacity:1}
}
@keyframes m2HeroCopyWake{
  from{opacity:0;transform:translateY(10px)}
  to{opacity:1;transform:none}
}
@keyframes m2MarkWake{
  from{opacity:0;transform:translate(-50%,8px)}
  to{opacity:.76;transform:translate(-50%,0)}
}

.maison2-kicker{
  font-size:8px;
  font-weight:700;
  letter-spacing:.28em;
  color:#8b7c65;
}
.maison2-hero h1{
  display:flex;
  flex-direction:column;
  align-items:center;
  margin:19px 0 0;
  font-family:"Cormorant Garamond",Georgia,serif;
  font-size:clamp(66px,8.7vw,114px);
  font-weight:500;
  line-height:.73;
  letter-spacing:-.055em;
  color:#6b8392;
  text-shadow:0 1px 0 rgba(255,255,255,.72);
}
.maison2-hero h1 i{
  margin:11px 0 8px;
  font-size:.38em;
  font-weight:500;
  line-height:1;
  color:#9f8459;
}
.maison2-rule{
  width:min(100%,300px);
  display:grid;
  grid-template-columns:1fr auto 1fr;
  align-items:center;
  gap:13px;
  margin-top:28px;
}
.maison2-rule span{
  height:1px;
  background:rgba(179,154,105,.46);
}
.maison2-rule b{
  font-size:12px;
  color:#aa8d5f;
}
.maison2-hero time{
  margin-top:18px;
  font-size:10px;
  font-weight:700;
  letter-spacing:.19em;
  color:#6e7475;
}
.maison2-venue{
  display:flex;
  flex-direction:column;
  align-items:center;
  gap:3px;
  margin-top:18px;
}
.maison2-venue b{
  font-family:"Cormorant Garamond",Georgia,serif;
  font-size:21px;
  font-weight:600;
  color:#3f515a;
}
.maison2-venue span{
  max-width:380px;
  font-size:8px;
  line-height:1.5;
  letter-spacing:.09em;
  color:#817e77;
}
.maison2-hero-content>p{
  width:min(100%,390px);
  margin:22px 0 0;
  font-family:"Cormorant Garamond",Georgia,serif;
  font-size:17px;
  font-style:italic;
  line-height:1.48;
  color:#736f68;
}
.maison2-enter{
  display:flex;
  align-items:center;
  gap:11px;
  margin-top:26px;
  padding:9px 2px 7px;
  border:0;
  border-bottom:1px solid rgba(127,106,68,.42);
  background:transparent;
  font-size:8px;
  font-weight:700;
  letter-spacing:.19em;
  color:#635944;
  cursor:pointer;
}
.maison2-enter span{
  font-size:12px;
}
.maison2-bottom-mark{
  position:absolute;
  z-index:4;
  left:50%;
  bottom:22px;
  display:grid;
  place-items:center;
  width:38px;
  height:44px;
  transform:translate(-50%,8px);
  border:1px solid rgba(179,154,105,.33);
  border-radius:50% 50% 45% 45%;
  opacity:0;
}
.maison2-bottom-mark span{
  font-family:"Cormorant Garamond",Georgia,serif;
  font-size:13px;
  font-weight:600;
  color:#798c96;
}

.maison2-section-bridge{
  height:76px;
  display:grid;
  grid-template-columns:1fr auto 1fr;
  align-items:center;
  gap:16px;
  padding:0 8vw;
  background:#f4f0e8;
  color:#8b795c;
}
.maison2-section-bridge span{
  height:1px;
  background:linear-gradient(90deg,transparent,rgba(179,154,105,.38));
}
.maison2-section-bridge span:last-child{
  background:linear-gradient(90deg,rgba(179,154,105,.38),transparent);
}
.maison2-section-bridge b{
  font-family:"Cormorant Garamond",Georgia,serif;
  font-size:12px;
  font-weight:600;
  letter-spacing:.18em;
}

/* Existing sections remain functional during this opening checkpoint. */
.maison2-classic-handoff{position:relative;background:var(--m2-paper)}
.maison2-classic-handoff .hero{display:none!important}
.maison2-classic-handoff #velora-invitation-canvas{
  margin:0!important;
  border-radius:0!important;
}

/* ----------------------------- MUSIC ----------------------------- */

.maison2-music-player{
  position:fixed;
  right:max(14px,env(safe-area-inset-right));
  bottom:max(14px,env(safe-area-inset-bottom));
  z-index:80;
  display:flex;
  align-items:center;
  gap:9px;
  max-width:min(290px,calc(100vw - 28px));
  padding:7px 11px 7px 7px;
  border:1px solid rgba(179,154,105,.26);
  border-radius:999px;
  background:rgba(255,253,248,.90);
  box-shadow:0 16px 40px rgba(58,68,72,.12);
  backdrop-filter:blur(14px);
  -webkit-backdrop-filter:blur(14px);
}
.maison2-music-player>button{
  width:37px;
  height:37px;
  flex:0 0 37px;
  display:grid;
  place-items:center;
  border:0;
  border-radius:50%;
  background:#6c8390;
  color:white;
  cursor:pointer;
}
.maison2-music-player>button:disabled{
  opacity:.4;
  cursor:not-allowed;
}
.maison2-music-player>div{
  min-width:0;
  display:grid;
  gap:1px;
}
.maison2-music-player span{
  font-size:6px;
  font-weight:700;
  letter-spacing:.16em;
  color:#9a835d;
}
.maison2-music-player b{
  overflow:hidden;
  text-overflow:ellipsis;
  white-space:nowrap;
  font-family:"Cormorant Garamond",Georgia,serif;
  font-size:14px;
  font-weight:600;
  color:#3e5059;
}
.maison2-music-player small{
  font-size:7px;
  color:#7e7a72;
}

/* ----------------------------- PRESETS ----------------------------- */

.maison2-root.maison2-atmosphere-airy{
  --m2-paper:#fbfaf6;
  --m2-blue:#b5c4cc;
  --m2-blue-dark:#728895;
  --m2-ink:#374951;
  --m2-gold:#b4a176;
}
.maison2-root.maison2-atmosphere-romantic{
  --m2-paper:#fbf5f2;
  --m2-blue:#bfaaae;
  --m2-blue-dark:#8c7075;
  --m2-ink:#4a393c;
  --m2-gold:#b39270;
}
.maison2-root.maison2-atmosphere-editorial{
  --m2-paper:#f7f5ef;
  --m2-blue:#aeb6ba;
  --m2-blue-dark:#606a6f;
  --m2-ink:#292f32;
  --m2-gold:#978264;
}
.maison2-root.maison2-atmosphere-nocturne{
  --m2-paper:#20272b;
  --m2-blue:#899da7;
  --m2-blue-dark:#bed0d8;
  --m2-ink:#f3eee4;
  --m2-gold:#c4aa76;
}
.maison2-root.maison2-atmosphere-nocturne .maison2-hero{
  background:
    radial-gradient(circle at 50% 8%,rgba(111,132,141,.22),transparent 30%),
    linear-gradient(180deg,#20272b,#171c1f);
}
.maison2-root.maison2-atmosphere-nocturne .maison2-world-art{
  filter:brightness(.58) saturate(.68);
}
.maison2-root.maison2-atmosphere-nocturne .maison2-hero h1,
.maison2-root.maison2-atmosphere-nocturne .maison2-venue b{
  color:#eee8de;
}
.maison2-root.maison2-atmosphere-nocturne .maison2-hero time,
.maison2-root.maison2-atmosphere-nocturne .maison2-hero-content>p,
.maison2-root.maison2-atmosphere-nocturne .maison2-venue span{
  color:#c9c2b6;
}

/* ----------------------------- RESPONSIVE ----------------------------- */

@media(max-width:720px){
  .maison2-envelope-macro{
    inset:-1%;
    background-size:cover;
    background-position:center;
  }
  .maison2-seal{
    width:clamp(116px,31vw,150px);
  }
  .maison2-seal strong{
    font-size:clamp(34px,10vw,44px);
  }
  .maison2-seal small{
    bottom:17%;
    font-size:6px;
  }
  .maison2-open-hint{
    bottom:max(20px,3.6vh);
  }
  .maison2-hero{
    padding:56px 18px 50px;
  }
  .maison2-world-art{
    inset:-1%;
    background-position:center;
  }
  .maison2-hero-content{
    width:100%;
    padding:0 12px;
  }
  .maison2-hero h1{
    font-size:clamp(54px,17vw,78px);
    line-height:.76;
  }
  .maison2-kicker{
    font-size:7px;
  }
  .maison2-hero time{
    font-size:9px;
    letter-spacing:.14em;
  }
  .maison2-hero-content>p{
    max-width:310px;
    font-size:15px;
  }
  .maison2-venue b{
    font-size:19px;
  }
  .maison2-music-player{
    right:max(10px,env(safe-area-inset-right));
    bottom:max(10px,env(safe-area-inset-bottom));
  }
}

.maison2-root.device-mobile .maison2-hero{
  min-height:100svh;
  padding-left:18px;
  padding-right:18px;
}
.maison2-root.device-mobile .maison2-hero h1{
  font-size:clamp(54px,17vw,78px);
}

@media(prefers-reduced-motion:reduce){
  .maison2-intro.is-revealing,
  .maison2-intro.is-revealing .maison2-seal,
  .maison2-intro.is-revealing .maison2-seal-aura,
  .maison2-intro.is-revealing .maison2-envelope-macro,
  .maison2-intro.is-revealing .maison2-paper-light,
  .maison2-intro.is-revealing .maison2-open-hint,
  .maison2-hero.is-awake .maison2-world-art,
  .maison2-hero.is-awake .maison2-world-glow,
  .maison2-hero.is-awake .maison2-hero-content,
  .maison2-hero.is-awake .maison2-bottom-mark{
    animation:none!important;
    transition:none!important;
  }
  .maison2-intro.is-revealing{
    opacity:0!important;
    visibility:hidden!important;
  }
  .maison2-world-art,
  .maison2-world-glow,
  .maison2-hero-content,
  .maison2-bottom-mark{
    opacity:1!important;
    transform:none!important;
  }
}

/* ==========================================================
   VELORA STEP 5.2C — PREMIUM ENVELOPE MATERIALS
   Physical material pass only. Opening mechanics remain V2.
   ========================================================== */

.maison2-intro::before{
  content:"";
  position:absolute;
  inset:0;
  z-index:3;
  pointer-events:none;
  background:
    radial-gradient(circle at 50% 46%,transparent 0 28%,rgba(73,91,101,.035) 63%,rgba(73,91,101,.09) 100%),
    linear-gradient(180deg,rgba(255,255,255,.035),transparent 24% 78%,rgba(77,93,102,.025));
  mix-blend-mode:multiply;
}
.maison2-intro::after{
  content:"";
  position:absolute;
  inset:0;
  z-index:3;
  pointer-events:none;
  opacity:.28;
  background:repeating-linear-gradient(90deg,rgba(255,255,255,.08) 0 1px,transparent 1px 5px);
  mask-image:linear-gradient(180deg,transparent 0 15%,#000 38% 72%,transparent 92%);
}
.maison2-envelope-macro{
  filter:saturate(.92) contrast(1.015) brightness(1.005);
}
.maison2-seal{
  transition:transform .26s cubic-bezier(.2,.72,.2,1),filter .26s ease;
}
.maison2-seal:hover{
  transform:translate(-50%,-50%) scale(1.018);
  filter:drop-shadow(0 18px 21px rgba(63,75,82,.20)) drop-shadow(0 3px 3px rgba(255,255,255,.36));
}
.maison2-seal:active{
  transform:translate(-50%,-47%) scale(.982);
}
.maison2-open-hint{
  text-shadow:0 1px 0 rgba(255,255,255,.46);
}
@media(max-width:720px){
  .maison2-seal{width:clamp(124px,33vw,158px)}
  .maison2-seal:hover{transform:translate(-50%,-48%)}
}


/* ==========================================================
   VELORA STEP 5.2D — PREMIUM OPENING CHOREOGRAPHY
   Seal press -> wax peel -> camera push -> paper dissolve.
   No visible card, no flap/card overlay, no page-load autoplay.
   ========================================================== */

.maison2-intro,
.maison2-envelope-macro,
.maison2-paper-light,
.maison2-seal,
.maison2-seal-aura{
  backface-visibility:hidden;
  -webkit-backface-visibility:hidden;
}

.maison2-intro.is-revealing::before{
  animation:m2VignetteRelease 2.72s cubic-bezier(.18,.7,.18,1) forwards;
}
.maison2-intro.is-revealing::after{
  animation:m2FiberDissolve 2.68s ease forwards;
}

.maison2-intro.is-revealing .maison2-seal::before{
  animation:m2SealReliefPress .72s cubic-bezier(.2,.75,.2,1) forwards;
}
.maison2-intro.is-revealing .maison2-seal::after{
  animation:m2SealHighlightRelease .78s ease forwards;
}
.maison2-intro.is-revealing .maison2-seal strong,
.maison2-intro.is-revealing .maison2-seal small{
  animation:m2SealImprintLift 1.02s cubic-bezier(.18,.7,.18,1) forwards;
}

@keyframes m2VignetteRelease{
  0%{opacity:1}
  38%{opacity:.76}
  72%{opacity:.28}
  100%{opacity:0}
}
@keyframes m2FiberDissolve{
  0%{opacity:.28}
  52%{opacity:.20}
  100%{opacity:0}
}
@keyframes m2SealReliefPress{
  0%{transform:scale(1);opacity:1}
  18%{transform:scale(.96);opacity:.92}
  46%{transform:scale(1.015);opacity:.72}
  100%{transform:scale(1.04);opacity:.10}
}
@keyframes m2SealHighlightRelease{
  0%{opacity:1;transform:scale(1)}
  45%{opacity:.72;transform:scale(1.04)}
  100%{opacity:.08;transform:scale(1.12)}
}
@keyframes m2SealImprintLift{
  0%{opacity:1;filter:blur(0)}
  62%{opacity:.96;filter:blur(0)}
  100%{opacity:.20;filter:blur(.35px)}
}

/* SOFT: gentler and shorter. */
.maison2-intro.maison2-motion-soft.is-revealing .maison2-seal{
  animation-duration:1.06s;
}
.maison2-intro.maison2-motion-soft.is-revealing .maison2-seal-aura{
  animation-duration:1.15s;
}
.maison2-intro.maison2-motion-soft.is-revealing .maison2-envelope-macro{
  animation:m2EnvelopeWorldSoft 2.42s cubic-bezier(.2,.7,.2,1) forwards;
}
.maison2-intro.maison2-motion-soft.is-revealing .maison2-paper-light{
  animation-duration:2.25s;
}
.maison2-intro.maison2-motion-soft.is-revealing{
  animation-duration:.92s;
  animation-delay:1.63s;
}
@keyframes m2EnvelopeWorldSoft{
  0%{transform:scale(1.015);opacity:1;filter:saturate(.92) contrast(1.015) blur(0)}
  60%{transform:scale(1.035);opacity:.86;filter:saturate(.89) contrast(1.005) blur(.12px)}
  100%{transform:scale(1.065);opacity:.04;filter:saturate(.80) contrast(.98) blur(.8px)}
}

/* CINEMATIC: slower lens push and later dissolve. */
.maison2-intro.maison2-motion-cinematic.is-revealing .maison2-seal{
  animation-duration:1.66s;
}
.maison2-intro.maison2-motion-cinematic.is-revealing .maison2-seal-aura{
  animation-duration:1.82s;
}
.maison2-intro.maison2-motion-cinematic.is-revealing .maison2-envelope-macro{
  animation:m2EnvelopeWorldCinematic 3.42s cubic-bezier(.14,.72,.14,1) forwards;
}
.maison2-intro.maison2-motion-cinematic.is-revealing .maison2-paper-light{
  animation-duration:3.18s;
}
.maison2-intro.maison2-motion-cinematic.is-revealing{
  animation-duration:1.37s;
  animation-delay:2.15s;
}
@keyframes m2EnvelopeWorldCinematic{
  0%{transform:translate3d(0,0,0) scale(1.015);opacity:1;filter:saturate(.92) contrast(1.015) blur(0)}
  22%{transform:translate3d(0,-.1%,0) scale(1.024);opacity:1}
  54%{transform:translate3d(0,-.35%,0) scale(1.058);opacity:.99;filter:saturate(.90) contrast(1.006) blur(.1px)}
  78%{transform:translate3d(0,-.7%,0) scale(1.105);opacity:.66;filter:saturate(.84) contrast(.995) blur(.5px)}
  100%{transform:translate3d(0,-1.1%,0) scale(1.155);opacity:.03;filter:saturate(.72) contrast(.96) brightness(1.06) blur(1.7px)}
}

/* Hero reveal is more editorial and deliberate. */
.maison2-hero.is-awake .maison2-world-art{
  animation:m2WorldWakePremium 2.24s cubic-bezier(.16,.72,.16,1) forwards;
}
.maison2-hero.is-awake .maison2-world-glow{
  animation:m2GlowWakePremium 1.72s ease .22s forwards;
}
.maison2-hero.is-awake .maison2-hero-content{
  animation:m2HeroCopyWakePremium 1.52s cubic-bezier(.18,.72,.18,1) .62s forwards;
}

@keyframes m2WorldWakePremium{
  0%{opacity:0;transform:scale(1.055);filter:blur(1.4px)}
  38%{opacity:.28;transform:scale(1.036);filter:blur(.75px)}
  72%{opacity:.74;transform:scale(1.014);filter:blur(.2px)}
  100%{opacity:1;transform:scale(1);filter:blur(0)}
}
@keyframes m2GlowWakePremium{
  0%{opacity:0}
  56%{opacity:.68}
  100%{opacity:1}
}
@keyframes m2HeroCopyWakePremium{
  0%{opacity:0;transform:translateY(12px)}
  34%{opacity:.15;transform:translateY(8px)}
  100%{opacity:1;transform:none}
}

/* Reduced motion still wins. */
.maison2-intro.maison2-motion-reduced.is-revealing,
.maison2-intro.maison2-motion-reduced.is-revealing .maison2-seal,
.maison2-intro.maison2-motion-reduced.is-revealing .maison2-seal-aura,
.maison2-intro.maison2-motion-reduced.is-revealing .maison2-envelope-macro,
.maison2-intro.maison2-motion-reduced.is-revealing .maison2-paper-light,
.maison2-intro.maison2-motion-reduced.is-revealing .maison2-open-hint,
.maison2-intro.maison2-motion-reduced.is-revealing::before,
.maison2-intro.maison2-motion-reduced.is-revealing::after{
  animation:none!important;
}
.maison2-intro.maison2-motion-reduced.is-revealing{
  opacity:0!important;
  visibility:hidden!important;
}

@media(max-width:720px){
  .maison2-intro.is-revealing .maison2-seal{
    animation-name:m2SealLiftMobile;
  }
  @keyframes m2SealLiftMobile{
    0%{transform:translate(-50%,-48%) scale(1) rotate(0deg);opacity:1}
    14%{transform:translate(-50%,-46.5%) scale(.975) rotate(-.5deg);opacity:1}
    32%{transform:translate(-50%,-51%) scale(1.018) rotate(.8deg);opacity:1}
    68%{transform:translate(-50%,-78%) scale(.91) rotate(1.7deg);opacity:.84}
    100%{transform:translate(-50%,-112%) scale(.73) rotate(2.5deg);opacity:0;filter:blur(3px)}
  }
}


/* ==========================================================
   VELORA STEP 5.2E1 — MAISON BUILDER CANVAS
   Same Maison Hero art direction, bounded to Builder canvas.
   No envelope, soundtrack or Classic handoff in builderMode.
   ========================================================== */
.maison2-root.is-builder-preview{
  min-height:0;
  height:auto;
  overflow:visible;
  isolation:isolate;
}
.maison2-root.is-builder-preview .maison2-hero{
  min-height:690px;
  height:690px;
  overflow:hidden;
}
.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-tablet .maison2-hero{
  min-height:650px;
  height:650px;
}
.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-hero{
  min-height:610px;
  height:610px;
}
.maison2-root.is-builder-preview .maison2-section-bridge{
  display:grid;
}
.maison2-root.is-builder-preview .maison2-enter{
  cursor:pointer;
}
.maison2-root.is-builder-preview .maison2-world-art,
.maison2-root.is-builder-preview .maison2-world-glow,
.maison2-root.is-builder-preview .maison2-hero-content,
.maison2-root.is-builder-preview .maison2-bottom-mark{
  opacity:1;
  transform:none;
  filter:none;
  animation:none!important;
}


/* ==========================================================
   VELORA STEP 5.2E2 — MAISON BUILDER FULL CONTENT EDITING
   Full current LIVE flow in Builder, with safe section editing.
   ========================================================== */

.maison2-root.is-builder-preview .maison2-classic-handoff{
  display:block;
  position:relative;
  overflow:visible;
}

.maison2-root.is-builder-preview .maison2-classic-handoff #velora-invitation-canvas{
  min-height:0!important;
  height:auto!important;
  overflow:visible!important;
}

.maison2-root.is-builder-preview [data-builder-section="hero"],
.maison2-root.is-builder-preview .maison2-classic-handoff section[id]{
  cursor:pointer;
  outline:1px solid transparent;
  outline-offset:-1px;
  transition:outline-color 160ms ease, box-shadow 160ms ease;
}

.maison2-root.is-builder-preview [data-builder-section="hero"]:hover,
.maison2-root.is-builder-preview .maison2-classic-handoff section[id]:hover{
  outline-color:rgba(168,141,95,.48);
  box-shadow:inset 0 0 0 1px rgba(255,255,255,.22);
}

#velora-maison-builder-preview[data-selected-section="hero"] [data-builder-section="hero"],
#velora-maison-builder-preview[data-selected-section="story"] #story,
#velora-maison-builder-preview[data-selected-section="schedule"] #schedule,
#velora-maison-builder-preview[data-selected-section="gallery"] #gallery,
#velora-maison-builder-preview[data-selected-section="location"] #location,
#velora-maison-builder-preview[data-selected-section="rsvp"] #rsvp,
#velora-maison-builder-preview[data-selected-section="guestbook"] #guestbook{
  outline:2px solid rgba(168,141,95,.82)!important;
  outline-offset:-2px!important;
}

.maison2-root.is-builder-preview .maison2-classic-handoff a,
.maison2-root.is-builder-preview .maison2-classic-handoff button,
.maison2-root.is-builder-preview .maison2-enter{
  cursor:pointer;
}

.maison2-root.is-builder-preview .maison2-classic-handoff [class*="reveal"],
.maison2-root.is-builder-preview .maison2-classic-handoff [data-reveal]{
  opacity:1!important;
  visibility:visible!important;
  transform:none!important;
  filter:none!important;
  clip-path:none!important;
  animation:none!important;
  transition:none!important;
}


/* ==========================================================
   VELORA STEP 5.2F1 — MAISON ANNOUNCEMENT + STORY
   Native editorial Story experience. No Classic card styling.
   ========================================================== */

.maison2-story{
  position:relative;
  isolation:isolate;
  overflow:hidden;
  background:
    radial-gradient(circle at 14% 16%,rgba(176,145,93,.08),transparent 30%),
    radial-gradient(circle at 86% 82%,rgba(176,145,93,.06),transparent 28%),
    linear-gradient(180deg,#f7f1e7 0%,#f3ebde 54%,#eee4d4 100%);
  color:#2f2922;
  padding:clamp(84px,9vw,138px) clamp(24px,7vw,112px) clamp(100px,11vw,156px);
  border-top:1px solid rgba(139,111,72,.18);
  border-bottom:1px solid rgba(139,111,72,.18);
}

.maison2-story::before{
  content:"";
  position:absolute;
  inset:18px;
  z-index:-1;
  pointer-events:none;
  border:1px solid rgba(145,117,76,.20);
}

.maison2-story::after{
  content:"";
  position:absolute;
  inset:0;
  z-index:-2;
  pointer-events:none;
  opacity:.42;
  background-image:
    linear-gradient(rgba(92,72,48,.022) 1px,transparent 1px),
    linear-gradient(90deg,rgba(92,72,48,.018) 1px,transparent 1px);
  background-size:5px 5px;
  mix-blend-mode:multiply;
}

.maison2-story-ornament{
  position:absolute;
  width:clamp(150px,18vw,270px);
  aspect-ratio:1;
  pointer-events:none;
  opacity:.26;
  border:1px solid rgba(147,117,74,.42);
  border-radius:50%;
}

.maison2-story-ornament::before,
.maison2-story-ornament::after{
  content:"";
  position:absolute;
  inset:15%;
  border:1px solid rgba(147,117,74,.34);
  transform:rotate(45deg);
}

.maison2-story-ornament::after{
  inset:30%;
  border-radius:50%;
  transform:none;
}

.maison2-story-ornament-left{
  left:clamp(-115px,-6vw,-54px);
  top:clamp(120px,16vw,220px);
}

.maison2-story-ornament-right{
  right:clamp(-120px,-7vw,-60px);
  bottom:clamp(70px,10vw,150px);
}

.maison2-announcement{
  width:min(820px,100%);
  margin:0 auto clamp(92px,10vw,138px);
  text-align:center;
  position:relative;
}

.maison2-story-kicker,
.maison2-story-overline{
  display:block;
  color:#9b7f55;
  font-family:Inter,system-ui,sans-serif;
  font-size:10px;
  font-weight:700;
  letter-spacing:.34em;
  text-transform:uppercase;
}

.maison2-announcement-rule{
  display:flex;
  align-items:center;
  justify-content:center;
  gap:13px;
  width:min(220px,70%);
  margin:25px auto 28px;
  color:#9b7f55;
}

.maison2-announcement-rule span{
  height:1px;
  flex:1;
  background:linear-gradient(90deg,transparent,rgba(155,127,85,.72));
}

.maison2-announcement-rule span:last-child{
  background:linear-gradient(90deg,rgba(155,127,85,.72),transparent);
}

.maison2-announcement-rule b{
  font-size:13px;
  font-weight:400;
}

.maison2-announcement>p:not(.maison2-announcement-copy){
  margin:0;
  color:#746958;
  font-family:Inter,system-ui,sans-serif;
  font-size:10px;
  font-weight:700;
  letter-spacing:.22em;
}

.maison2-announcement h2{
  display:flex;
  align-items:baseline;
  justify-content:center;
  flex-wrap:wrap;
  gap:.12em .22em;
  margin:24px auto 22px;
  color:#342c23;
  font-family:"Cormorant Garamond",Georgia,serif;
  font-size:clamp(48px,7vw,92px);
  font-weight:500;
  line-height:.88;
  letter-spacing:-.035em;
}

.maison2-announcement h2 i{
  color:#a88959;
  font-size:.56em;
  font-weight:400;
}

.maison2-announcement-meta{
  display:flex;
  align-items:center;
  justify-content:center;
  flex-wrap:wrap;
  gap:10px;
  color:#625748;
  font-family:Inter,system-ui,sans-serif;
  font-size:10px;
  letter-spacing:.16em;
  text-transform:uppercase;
}

.maison2-announcement-meta time,
.maison2-announcement-meta b{
  font:inherit;
  font-weight:650;
}

.maison2-announcement-meta>span{
  color:#aa8b5e;
}

.maison2-announcement-copy{
  width:min(540px,100%);
  margin:27px auto 0;
  color:#6e6252;
  font-family:"Cormorant Garamond",Georgia,serif;
  font-size:clamp(18px,2vw,23px);
  font-style:italic;
  line-height:1.55;
}

.maison2-story-layout{
  display:grid;
  grid-template-columns:minmax(0,.92fr) minmax(330px,1.08fr);
  align-items:center;
  gap:clamp(54px,8vw,124px);
  width:min(1180px,100%);
  margin:0 auto;
}

.maison2-story-copy{
  position:relative;
  max-width:510px;
  padding-left:clamp(0px,2vw,26px);
}

.maison2-story-index{
  position:absolute;
  top:-52px;
  left:-12px;
  color:rgba(151,120,76,.11);
  font-family:"Cormorant Garamond",Georgia,serif;
  font-size:140px;
  font-weight:500;
  line-height:1;
  pointer-events:none;
}

.maison2-story-overline{
  position:relative;
  z-index:1;
  margin-bottom:21px;
}

.maison2-story-copy h3{
  position:relative;
  z-index:1;
  margin:0;
  color:#352e26;
  font-family:"Cormorant Garamond",Georgia,serif;
  font-size:clamp(46px,5vw,76px);
  font-weight:500;
  line-height:.98;
  letter-spacing:-.03em;
}

.maison2-story-divider{
  display:flex;
  align-items:center;
  gap:10px;
  width:150px;
  margin:27px 0 28px;
  color:#aa8b5e;
}

.maison2-story-divider span{
  width:80px;
  height:1px;
  background:rgba(151,120,76,.46);
}

.maison2-story-divider b{
  font-size:10px;
  font-weight:400;
}

.maison2-story-copy>p{
  margin:0;
  color:#62584b;
  font-family:"Cormorant Garamond",Georgia,serif;
  font-size:clamp(19px,2vw,24px);
  line-height:1.72;
  white-space:pre-line;
}

.maison2-story-signature{
  display:flex;
  align-items:center;
  gap:13px;
  margin-top:35px;
}

.maison2-story-signature>span{
  display:grid;
  place-items:center;
  width:42px;
  height:42px;
  border:1px solid rgba(154,125,83,.42);
  border-radius:50%;
  color:#8d7048;
  font-family:"Cormorant Garamond",Georgia,serif;
  font-size:16px;
  font-weight:600;
}

.maison2-story-signature small{
  color:#8d806d;
  font-family:Inter,system-ui,sans-serif;
  font-size:9px;
  font-weight:700;
  letter-spacing:.22em;
}

.maison2-story-portrait{
  position:relative;
  width:min(100%,540px);
  aspect-ratio:4/5;
  margin:0 0 0 auto;
  padding:clamp(15px,1.6vw,22px);
  background:#f8f2e7;
  box-shadow:
    0 32px 70px rgba(67,50,30,.14),
    0 4px 15px rgba(67,50,30,.07);
  transform:rotate(1.2deg);
}

.maison2-story-frame{
  position:absolute;
  inset:9px;
  z-index:3;
  pointer-events:none;
  border:1px solid rgba(157,127,83,.42);
}

.maison2-story-portrait::before{
  content:"";
  position:absolute;
  z-index:-1;
  width:42%;
  height:28px;
  left:29%;
  top:-12px;
  background:rgba(184,160,121,.22);
  transform:rotate(-2deg);
}

.maison2-story-portrait img,
.maison2-story-placeholder{
  width:100%;
  height:calc(100% - 56px);
  object-fit:cover;
  display:block;
}

.maison2-story-portrait img{
  filter:saturate(.86) contrast(.96) sepia(.05);
}

.maison2-story-placeholder{
  display:grid;
  place-items:center;
  align-content:center;
  gap:12px;
  background:
    radial-gradient(circle at 50% 40%,rgba(188,162,121,.16),transparent 38%),
    linear-gradient(145deg,#ddd0bc,#c7b49a 48%,#e7ddcd);
  color:#6f5a3e;
}

.maison2-story-placeholder span{
  display:grid;
  place-items:center;
  width:96px;
  height:96px;
  border:1px solid rgba(110,83,50,.35);
  border-radius:50%;
  font-family:"Cormorant Garamond",Georgia,serif;
  font-size:36px;
  font-weight:500;
}

.maison2-story-placeholder small{
  font-family:Inter,system-ui,sans-serif;
  font-size:9px;
  font-weight:700;
  letter-spacing:.28em;
}

.maison2-story-portrait figcaption{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:14px;
  min-height:56px;
  padding:14px 4px 0;
  color:#655947;
  border-top:1px solid rgba(151,120,76,.18);
}

.maison2-story-portrait figcaption span{
  font-family:"Cormorant Garamond",Georgia,serif;
  font-size:17px;
  font-style:italic;
}

.maison2-story-portrait figcaption small{
  font-family:Inter,system-ui,sans-serif;
  font-size:8px;
  font-weight:700;
  letter-spacing:.12em;
  text-align:right;
}

.maison2-root.is-builder-preview .maison2-story{
  cursor:pointer;
}

.maison2-root.is-builder-preview .maison2-story:hover{
  outline:1px solid rgba(168,141,95,.48);
  outline-offset:-1px;
}

#velora-maison-builder-preview[data-selected-section="story"] .maison2-story{
  outline:2px solid rgba(168,141,95,.82)!important;
  outline-offset:-2px!important;
}

.maison2-root.maison2-atmosphere-nocturne .maison2-story{
  background:
    radial-gradient(circle at 16% 14%,rgba(167,138,91,.08),transparent 30%),
    linear-gradient(180deg,#e8dfd1,#ded2c1);
}

@media(max-width:900px){
  .maison2-story{
    padding-left:clamp(22px,5vw,52px);
    padding-right:clamp(22px,5vw,52px);
  }

  .maison2-story-layout{
    grid-template-columns:1fr;
    gap:58px;
  }

  .maison2-story-copy{
    max-width:680px;
    margin:0 auto;
    padding-left:0;
    text-align:center;
  }

  .maison2-story-index{
    left:50%;
    transform:translateX(-50%);
  }

  .maison2-story-divider{
    margin-left:auto;
    margin-right:auto;
  }

  .maison2-story-signature{
    justify-content:center;
  }

  .maison2-story-portrait{
    width:min(100%,520px);
    margin:0 auto;
    transform:rotate(.55deg);
  }
}

@media(max-width:720px){
  .maison2-story{
    padding:
      clamp(70px,18vw,92px)
      22px
      clamp(82px,20vw,108px);
  }

  .maison2-story::before{
    inset:10px;
  }

  .maison2-announcement{
    margin-bottom:78px;
  }

  .maison2-announcement h2{
    flex-direction:column;
    align-items:center;
    gap:0;
    font-size:clamp(48px,16vw,72px);
  }

  .maison2-announcement h2 i{
    margin:.03em 0;
  }

  .maison2-announcement-meta{
    flex-direction:column;
    gap:7px;
  }

  .maison2-announcement-meta>span{
    display:none;
  }

  .maison2-story-layout{
    gap:48px;
  }

  .maison2-story-copy h3{
    font-size:clamp(44px,14vw,62px);
  }

  .maison2-story-copy>p{
    font-size:20px;
    line-height:1.62;
  }

  .maison2-story-index{
    top:-38px;
    font-size:112px;
  }

  .maison2-story-portrait{
    padding:14px;
    box-shadow:
      0 22px 46px rgba(67,50,30,.13),
      0 4px 12px rgba(67,50,30,.06);
  }

  .maison2-story-portrait img,
  .maison2-story-placeholder{
    height:calc(100% - 52px);
  }

  .maison2-story-portrait figcaption{
    min-height:52px;
  }

  .maison2-story-ornament{
    opacity:.17;
  }
}


/* ==========================================================
   VELORA MAISON STORY REBUILD — CHAPTER II SCHEDULE V1.2
   Native Maison "L'Ordre du Jour".
   ========================================================== */

.maison2-schedule{
  position:relative;
  isolation:isolate;
  overflow:hidden;
  color:#302921;
  background:
    radial-gradient(circle at 86% 14%,rgba(168,136,87,.075),transparent 26%),
    radial-gradient(circle at 10% 88%,rgba(168,136,87,.055),transparent 25%),
    linear-gradient(180deg,#eee4d4 0%,#f7f1e8 38%,#f4ede2 100%);
  padding:clamp(108px,11vw,172px) clamp(24px,7vw,112px) clamp(118px,12vw,184px);
  border-bottom:1px solid rgba(139,111,72,.18);
}

.maison2-schedule::before{
  content:"";
  position:absolute;
  inset:18px;
  z-index:-1;
  pointer-events:none;
  border:1px solid rgba(145,117,76,.18);
}

.maison2-schedule::after{
  content:"";
  position:absolute;
  inset:0;
  z-index:-2;
  pointer-events:none;
  opacity:.32;
  background-image:
    linear-gradient(rgba(92,72,48,.018) 1px,transparent 1px),
    linear-gradient(90deg,rgba(92,72,48,.014) 1px,transparent 1px);
  background-size:6px 6px;
  mix-blend-mode:multiply;
}

.maison2-schedule-ornament{
  position:absolute;
  right:clamp(-140px,-7vw,-72px);
  top:clamp(74px,8vw,128px);
  width:clamp(210px,22vw,340px);
  aspect-ratio:1;
  pointer-events:none;
  border:1px solid rgba(147,117,74,.22);
  border-radius:50%;
}

.maison2-schedule-ornament::before,
.maison2-schedule-ornament::after{
  content:"";
  position:absolute;
  inset:17%;
  border:1px solid rgba(147,117,74,.20);
  transform:rotate(45deg);
}

.maison2-schedule-ornament::after{
  inset:34%;
  border-radius:50%;
  transform:none;
}

.maison2-schedule-layout{
  display:grid;
  grid-template-columns:minmax(260px,.76fr) minmax(420px,1.24fr);
  gap:clamp(64px,9vw,148px);
  align-items:start;
  width:min(1180px,100%);
  margin:0 auto;
}

.maison2-schedule-intro{
  position:relative;
  max-width:410px;
  padding-top:24px;
}

.maison2-schedule-index{
  position:absolute;
  top:-88px;
  left:-18px;
  color:rgba(151,120,76,.10);
  font-family:"Cormorant Garamond",Georgia,serif;
  font-size:clamp(122px,12vw,184px);
  font-weight:500;
  line-height:1;
  pointer-events:none;
}

.maison2-schedule-overline{
  position:relative;
  z-index:1;
  display:block;
  color:#9b7f55;
  font-family:Inter,system-ui,sans-serif;
  font-size:10px;
  font-weight:700;
  letter-spacing:.34em;
  text-transform:uppercase;
}

.maison2-schedule-intro h2{
  position:relative;
  z-index:1;
  max-width:390px;
  margin:22px 0 0;
  color:#352e26;
  font-family:"Cormorant Garamond",Georgia,serif;
  font-size:clamp(50px,5.8vw,82px);
  font-weight:500;
  line-height:.92;
  letter-spacing:-.035em;
}

.maison2-schedule-divider{
  display:flex;
  align-items:center;
  gap:10px;
  width:160px;
  margin:31px 0 29px;
  color:#aa8b5e;
}

.maison2-schedule-divider span{
  width:92px;
  height:1px;
  background:rgba(151,120,76,.46);
}

.maison2-schedule-divider b{
  font-size:11px;
  font-weight:400;
}

.maison2-schedule-intro>p{
  max-width:360px;
  margin:0;
  color:#6d6254;
  font-family:"Cormorant Garamond",Georgia,serif;
  font-size:clamp(18px,1.8vw,22px);
  font-style:italic;
  line-height:1.62;
}

.maison2-schedule-signature{
  display:flex;
  align-items:center;
  gap:13px;
  margin-top:40px;
}

.maison2-schedule-signature>span{
  display:grid;
  place-items:center;
  width:42px;
  height:42px;
  border:1px solid rgba(154,125,83,.40);
  border-radius:50%;
  color:#8d7048;
  font-family:"Cormorant Garamond",Georgia,serif;
  font-size:16px;
  font-weight:600;
}

.maison2-schedule-signature small{
  color:#8d806d;
  font-family:Inter,system-ui,sans-serif;
  font-size:8px;
  font-weight:700;
  letter-spacing:.18em;
}

.maison2-schedule-program{
  position:relative;
  width:100%;
  padding-top:3px;
}

.maison2-schedule-item{
  display:grid;
  grid-template-columns:92px 28px minmax(0,1fr);
  align-items:start;
  min-height:116px;
  padding:22px 0 25px;
  border-bottom:1px solid rgba(145,117,76,.18);
}

.maison2-schedule-item:first-child{
  padding-top:0;
}

.maison2-schedule-item time{
  padding-top:4px;
  color:#8f714b;
  font-family:"Cormorant Garamond",Georgia,serif;
  font-size:28px;
  font-weight:600;
  line-height:1;
  letter-spacing:-.02em;
}

.maison2-schedule-rail{
  position:relative;
  align-self:stretch;
  min-height:68px;
}

.maison2-schedule-rail::before{
  content:"";
  position:absolute;
  top:14px;
  bottom:-40px;
  left:50%;
  width:1px;
  background:linear-gradient(180deg,rgba(154,125,83,.42),rgba(154,125,83,.08));
}

.maison2-schedule-item:last-of-type .maison2-schedule-rail::before{
  bottom:50%;
}

.maison2-schedule-rail span{
  position:absolute;
  top:7px;
  left:50%;
  width:8px;
  height:8px;
  border:1px solid rgba(142,108,66,.62);
  background:#f5eee3;
  transform:translateX(-50%) rotate(45deg);
}

.maison2-schedule-event{
  padding-left:20px;
}

.maison2-schedule-event>span{
  display:block;
  margin-bottom:7px;
  color:#ab9069;
  font-family:Inter,system-ui,sans-serif;
  font-size:8px;
  font-weight:700;
  letter-spacing:.24em;
}

.maison2-schedule-event h3{
  margin:0;
  color:#332c24;
  font-family:"Cormorant Garamond",Georgia,serif;
  font-size:clamp(25px,2.5vw,34px);
  font-weight:500;
  line-height:1.06;
  letter-spacing:-.02em;
}

.maison2-schedule-event p{
  max-width:520px;
  margin:9px 0 0;
  color:#796d5e;
  font-family:Inter,system-ui,sans-serif;
  font-size:11px;
  line-height:1.65;
}

.maison2-schedule-closing{
  display:grid;
  grid-template-columns:1fr auto 1fr;
  align-items:center;
  gap:14px;
  margin-top:36px;
  color:#9b8058;
}

.maison2-schedule-closing span{
  height:1px;
  background:linear-gradient(90deg,transparent,rgba(155,128,88,.35));
}

.maison2-schedule-closing span:last-child{
  background:linear-gradient(90deg,rgba(155,128,88,.35),transparent);
}

.maison2-schedule-closing b{
  font-family:Inter,system-ui,sans-serif;
  font-size:8px;
  font-weight:700;
  letter-spacing:.22em;
}

.maison2-root.is-builder-preview .maison2-schedule{
  cursor:pointer;
}

.maison2-root.is-builder-preview .maison2-schedule:hover{
  outline:1px solid rgba(168,141,95,.48);
  outline-offset:-1px;
}

#velora-maison-builder-preview[data-selected-section="schedule"] .maison2-schedule{
  outline:2px solid rgba(168,141,95,.82)!important;
  outline-offset:-2px!important;
}

.maison2-root.maison2-atmosphere-nocturne .maison2-schedule{
  background:
    radial-gradient(circle at 86% 14%,rgba(167,138,91,.07),transparent 28%),
    linear-gradient(180deg,#e2d8c9,#eee6da 55%,#e6dccd);
}

@media(max-width:900px){
  .maison2-schedule{
    padding-left:clamp(22px,5vw,52px);
    padding-right:clamp(22px,5vw,52px);
  }

  .maison2-schedule-layout{
    grid-template-columns:1fr;
    gap:68px;
  }

  .maison2-schedule-intro{
    max-width:680px;
    margin:0 auto;
    text-align:center;
  }

  .maison2-schedule-index{
    left:50%;
    transform:translateX(-50%);
  }

  .maison2-schedule-intro h2,
  .maison2-schedule-intro>p{
    margin-left:auto;
    margin-right:auto;
  }

  .maison2-schedule-divider{
    margin-left:auto;
    margin-right:auto;
  }

  .maison2-schedule-signature{
    justify-content:center;
  }

  .maison2-schedule-program{
    width:min(720px,100%);
    margin:0 auto;
  }
}

@media(max-width:720px){
  .maison2-schedule{
    padding:clamp(82px,19vw,108px) 22px clamp(96px,22vw,124px);
  }

  .maison2-schedule::before{
    inset:10px;
  }

  .maison2-schedule-ornament{
    width:190px;
    right:-108px;
    top:52px;
    opacity:.72;
  }

  .maison2-schedule-index{
    top:-62px;
    font-size:118px;
  }

  .maison2-schedule-overline{
    font-size:8px;
    letter-spacing:.30em;
  }

  .maison2-schedule-intro h2{
    margin-top:18px;
    font-size:clamp(48px,14vw,68px);
  }

  .maison2-schedule-intro>p{
    font-size:18px;
    line-height:1.58;
  }

  .maison2-schedule-signature{
    margin-top:32px;
  }

  .maison2-schedule-layout{
    gap:58px;
  }

  .maison2-schedule-item{
    grid-template-columns:70px 20px minmax(0,1fr);
    min-height:102px;
    padding:19px 0 22px;
  }

  .maison2-schedule-item time{
    padding-top:3px;
    font-size:21px;
  }

  .maison2-schedule-event{
    padding-left:12px;
  }

  .maison2-schedule-event>span{
    margin-bottom:6px;
    font-size:7px;
  }

  .maison2-schedule-event h3{
    font-size:24px;
  }

  .maison2-schedule-event p{
    margin-top:7px;
    font-size:10px;
    line-height:1.55;
  }

  .maison2-schedule-rail span{
    top:6px;
    width:7px;
    height:7px;
  }

  .maison2-schedule-rail::before{
    top:13px;
  }

  .maison2-schedule-closing{
    margin-top:30px;
  }

  .maison2-schedule-closing b{
    font-size:7px;
    letter-spacing:.16em;
  }
}



/* ==========================================================
   VELORA MAISON RESPONSIVE PARITY — STORY + SCHEDULE V1

   LIVE/public responsiveness continues to use the existing media queries.
   Builder device previews run inside a desktop browser, so viewport-based
   media queries do not represent the emulated device width. These explicit
   device classes mirror the tablet/mobile layouts when forcedDevice is used.
   ========================================================== */

.maison2-story,
.maison2-schedule,
.maison2-story *,
.maison2-schedule *{
  min-width:0;
}

.maison2-story img,
.maison2-schedule img{
  max-width:100%;
}

.maison2-story-copy,
.maison2-story-portrait,
.maison2-schedule-intro,
.maison2-schedule-program,
.maison2-schedule-event{
  overflow-wrap:anywhere;
}

/* ---------- TABLET PREVIEW PARITY ---------- */

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-tablet .maison2-story{
  padding-left:clamp(28px,5vw,52px);
  padding-right:clamp(28px,5vw,52px);
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-tablet .maison2-story-layout{
  grid-template-columns:1fr;
  gap:58px;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-tablet .maison2-story-copy{
  max-width:680px;
  margin:0 auto;
  padding-left:0;
  text-align:center;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-tablet .maison2-story-index{
  left:50%;
  transform:translateX(-50%);
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-tablet .maison2-story-divider{
  margin-left:auto;
  margin-right:auto;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-tablet .maison2-story-signature{
  justify-content:center;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-tablet .maison2-story-portrait{
  width:min(100%,520px);
  margin:0 auto;
  transform:rotate(.55deg);
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-tablet .maison2-schedule{
  padding-left:clamp(28px,5vw,52px);
  padding-right:clamp(28px,5vw,52px);
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-tablet .maison2-schedule-layout{
  grid-template-columns:1fr;
  gap:68px;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-tablet .maison2-schedule-intro{
  max-width:680px;
  margin:0 auto;
  text-align:center;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-tablet .maison2-schedule-index{
  left:50%;
  transform:translateX(-50%);
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-tablet .maison2-schedule-intro h2,
.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-tablet .maison2-schedule-intro>p{
  margin-left:auto;
  margin-right:auto;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-tablet .maison2-schedule-divider{
  margin-left:auto;
  margin-right:auto;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-tablet .maison2-schedule-signature{
  justify-content:center;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-tablet .maison2-schedule-program{
  width:min(720px,100%);
  margin:0 auto;
}

/* ---------- MOBILE PREVIEW PARITY ---------- */

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-story{
  padding:clamp(70px,18vw,92px) 22px clamp(82px,20vw,108px);
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-story::before{
  inset:10px;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-story-ornament{
  width:170px;
  opacity:.20;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-story-ornament-left{
  left:-112px;
  top:116px;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-story-ornament-right{
  right:-118px;
  bottom:92px;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-announcement{
  width:100%;
  margin-bottom:72px;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-announcement h2{
  flex-direction:column;
  align-items:center;
  gap:0;
  font-size:clamp(48px,16vw,68px);
  line-height:.88;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-announcement h2 i{
  margin:.03em 0;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-announcement-meta{
  flex-direction:column;
  gap:7px;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-announcement-copy{
  width:min(100%,420px);
  font-size:18px;
  line-height:1.55;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-story-layout{
  grid-template-columns:1fr;
  gap:52px;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-story-copy{
  max-width:100%;
  margin:0 auto;
  padding-left:0;
  text-align:center;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-story-index{
  top:-44px;
  left:50%;
  font-size:112px;
  transform:translateX(-50%);
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-story-overline{
  margin-bottom:17px;
  font-size:8px;
  letter-spacing:.28em;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-story-copy h3{
  font-size:clamp(46px,14vw,64px);
  line-height:.94;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-story-divider{
  margin:24px auto 25px;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-story-copy>p{
  font-size:18px;
  line-height:1.62;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-story-signature{
  justify-content:center;
  margin-top:30px;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-story-portrait{
  width:100%;
  max-width:430px;
  margin:0 auto;
  padding:14px;
  transform:rotate(.35deg);
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-story-portrait img,
.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-story-placeholder{
  height:calc(100% - 52px);
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-story-portrait figcaption{
  min-height:52px;
  padding-top:12px;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-story-portrait figcaption span{
  font-size:15px;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-story-portrait figcaption small{
  font-size:7px;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-schedule{
  padding:clamp(82px,19vw,108px) 22px clamp(96px,22vw,124px);
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-schedule::before{
  inset:10px;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-schedule-ornament{
  width:190px;
  right:-108px;
  top:52px;
  opacity:.72;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-schedule-layout{
  grid-template-columns:1fr;
  gap:58px;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-schedule-intro{
  max-width:100%;
  margin:0 auto;
  padding-top:18px;
  text-align:center;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-schedule-index{
  top:-62px;
  left:50%;
  font-size:118px;
  transform:translateX(-50%);
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-schedule-overline{
  font-size:8px;
  letter-spacing:.30em;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-schedule-intro h2{
  max-width:100%;
  margin:18px auto 0;
  font-size:clamp(46px,14vw,66px);
  line-height:.92;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-schedule-divider{
  margin-left:auto;
  margin-right:auto;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-schedule-intro>p{
  max-width:380px;
  margin-left:auto;
  margin-right:auto;
  font-size:18px;
  line-height:1.58;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-schedule-signature{
  justify-content:center;
  margin-top:32px;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-schedule-program{
  width:100%;
  margin:0 auto;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-schedule-item{
  grid-template-columns:66px 18px minmax(0,1fr);
  min-height:102px;
  padding:19px 0 22px;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-schedule-item time{
  padding-top:3px;
  font-size:20px;
  white-space:nowrap;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-schedule-event{
  padding-left:11px;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-schedule-event>span{
  margin-bottom:6px;
  font-size:7px;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-schedule-event h3{
  font-size:23px;
  line-height:1.06;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-schedule-event p{
  margin-top:7px;
  font-size:10px;
  line-height:1.55;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-schedule-rail span{
  top:6px;
  width:7px;
  height:7px;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-schedule-rail::before{
  top:13px;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-schedule-closing{
  margin-top:30px;
  gap:10px;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-schedule-closing b{
  font-size:7px;
  letter-spacing:.14em;
  white-space:nowrap;
}

@media(max-width:390px){
  .maison2-story,
  .maison2-schedule{
    padding-left:18px;
    padding-right:18px;
  }

  .maison2-schedule-item{
    grid-template-columns:58px 16px minmax(0,1fr);
  }

  .maison2-schedule-item time{
    font-size:18px;
  }

  .maison2-schedule-event{
    padding-left:9px;
  }

  .maison2-schedule-event h3{
    font-size:21px;
  }
}



/* ==========================================================
   VELORA MAISON BUILDER FIT + LABEL CLEANUP V1.1

   The public invitation already has the correct wide composition.
   Builder desktop/tablet use a narrower working canvas, so their
   internal layout must adapt explicitly instead of squeezing
   desktop typography until words break.
   ========================================================== */

.maison2-root.is-builder-preview{
  width:100%;
  max-width:100%;
  overflow-x:hidden;
}

.maison2-root.is-builder-preview .maison2-story,
.maison2-root.is-builder-preview .maison2-schedule{
  box-sizing:border-box;
}

.maison2-root.is-builder-preview .maison2-story *,
.maison2-root.is-builder-preview .maison2-schedule *{
  box-sizing:border-box;
  min-width:0;
}

/* Theme identity is visual, not a visible product label. */
.maison2-root .maison2-section-bridge{
  grid-template-columns:1fr auto 1fr;
}

.maison2-root .maison2-section-bridge b{
  font-size:11px;
  line-height:1;
  letter-spacing:0;
}

/* ==========================================================
   DESKTOP BUILDER
   ========================================================== */

.maison2-root.is-builder-preview.device-desktop .maison2-story{
  padding:
    clamp(72px,7vw,98px)
    clamp(24px,4vw,48px)
    clamp(86px,8vw,116px);
}

.maison2-root.is-builder-preview.device-desktop .maison2-announcement{
  width:min(680px,100%);
  margin-bottom:72px;
}

.maison2-root.is-builder-preview.device-desktop .maison2-announcement h2{
  font-size:clamp(44px,5.2vw,66px);
}

.maison2-root.is-builder-preview.device-desktop .maison2-announcement-copy{
  width:min(500px,100%);
  font-size:18px;
}

.maison2-root.is-builder-preview.device-desktop .maison2-story-layout{
  grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr);
  gap:clamp(26px,4vw,46px);
  width:100%;
  max-width:100%;
}

.maison2-root.is-builder-preview.device-desktop .maison2-story-copy{
  max-width:none;
  padding-left:0;
}

.maison2-root.is-builder-preview.device-desktop .maison2-story-index{
  top:-38px;
  left:-4px;
  font-size:92px;
}

.maison2-root.is-builder-preview.device-desktop .maison2-story-copy h3{
  font-size:clamp(38px,4.1vw,54px);
  line-height:.98;
  overflow-wrap:normal;
  word-break:normal;
  hyphens:none;
}

.maison2-root.is-builder-preview.device-desktop .maison2-story-copy>p{
  font-size:17px;
  line-height:1.6;
  overflow-wrap:normal;
  word-break:normal;
  hyphens:none;
}

.maison2-root.is-builder-preview.device-desktop .maison2-story-portrait{
  width:min(100%,360px);
  max-width:360px;
  margin-left:auto;
  padding:14px;
}

.maison2-root.is-builder-preview.device-desktop .maison2-schedule{
  padding:
    clamp(76px,7vw,104px)
    clamp(24px,4vw,48px)
    clamp(88px,8vw,118px);
}

.maison2-root.is-builder-preview.device-desktop .maison2-schedule-layout{
  grid-template-columns:minmax(0,.76fr) minmax(0,1.24fr);
  gap:clamp(28px,4vw,50px);
  width:100%;
  max-width:100%;
}

.maison2-root.is-builder-preview.device-desktop .maison2-schedule-intro{
  max-width:none;
  padding-top:12px;
}

.maison2-root.is-builder-preview.device-desktop .maison2-schedule-index{
  top:-50px;
  left:-6px;
  font-size:100px;
}

.maison2-root.is-builder-preview.device-desktop .maison2-schedule-intro h2{
  max-width:100%;
  font-size:clamp(38px,4.3vw,56px);
  line-height:.94;
  overflow-wrap:normal;
  word-break:normal;
  hyphens:none;
}

.maison2-root.is-builder-preview.device-desktop .maison2-schedule-intro>p{
  font-size:17px;
  line-height:1.55;
}

.maison2-root.is-builder-preview.device-desktop .maison2-schedule-signature{
  margin-top:28px;
}

.maison2-root.is-builder-preview.device-desktop .maison2-schedule-item{
  grid-template-columns:58px 18px minmax(0,1fr);
  min-height:90px;
  padding:15px 0 18px;
}

.maison2-root.is-builder-preview.device-desktop .maison2-schedule-item time{
  padding-top:2px;
  font-size:20px;
  white-space:nowrap;
}

.maison2-root.is-builder-preview.device-desktop .maison2-schedule-event{
  padding-left:10px;
}

.maison2-root.is-builder-preview.device-desktop .maison2-schedule-event h3{
  font-size:clamp(20px,2.4vw,27px);
  overflow-wrap:normal;
  word-break:normal;
  hyphens:none;
}

.maison2-root.is-builder-preview.device-desktop .maison2-schedule-event p{
  font-size:10px;
  line-height:1.5;
  overflow-wrap:normal;
  word-break:normal;
}

/* ==========================================================
   TABLET BUILDER
   ========================================================== */

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-tablet .maison2-story,
.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-tablet .maison2-schedule{
  overflow:hidden;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-tablet .maison2-story{
  padding-top:82px;
  padding-bottom:96px;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-tablet .maison2-story-layout{
  grid-template-columns:minmax(0,1fr)!important;
  gap:48px;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-tablet .maison2-story-copy{
  width:100%;
  max-width:620px;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-tablet .maison2-story-copy h3{
  font-size:clamp(42px,7vw,60px);
  overflow-wrap:normal;
  word-break:normal;
  hyphens:none;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-tablet .maison2-story-copy>p{
  overflow-wrap:normal;
  word-break:normal;
  hyphens:none;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-tablet .maison2-story-portrait{
  width:min(100%,440px);
  max-width:440px;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-tablet .maison2-schedule{
  padding-top:88px;
  padding-bottom:104px;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-tablet .maison2-schedule-layout{
  grid-template-columns:minmax(0,1fr)!important;
  gap:52px;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-tablet .maison2-schedule-intro{
  width:100%;
  max-width:620px;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-tablet .maison2-schedule-intro h2{
  font-size:clamp(44px,7vw,62px);
  overflow-wrap:normal;
  word-break:normal;
  hyphens:none;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-tablet .maison2-schedule-intro>p{
  overflow-wrap:normal;
  word-break:normal;
  hyphens:none;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-tablet .maison2-schedule-program{
  width:min(100%,660px);
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-tablet .maison2-schedule-item{
  grid-template-columns:76px 22px minmax(0,1fr);
}

/* ==========================================================
   MOBILE BUILDER
   ========================================================== */

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-story,
.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-schedule{
  display:block!important;
  width:100%!important;
  max-width:100%!important;
  overflow:hidden!important;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-story-layout,
.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-schedule-layout{
  display:grid!important;
  grid-template-columns:minmax(0,1fr)!important;
  width:100%!important;
  max-width:100%!important;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-story-copy,
.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-schedule-intro,
.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-schedule-program{
  width:100%!important;
  max-width:100%!important;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-story-copy h3,
.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-story-copy>p,
.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-schedule-intro h2,
.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-schedule-intro>p,
.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-schedule-event h3,
.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-schedule-event p{
  overflow-wrap:normal!important;
  word-break:normal!important;
  hyphens:none!important;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-schedule-item{
  display:grid!important;
  grid-template-columns:62px 18px minmax(0,1fr)!important;
  width:100%!important;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-schedule-item time{
  white-space:nowrap;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-schedule-event{
  min-width:0!important;
}

/* Real public invitation narrow-phone safeguard. */
@media(max-width:480px){
  .maison2-story-copy h3,
  .maison2-story-copy>p,
  .maison2-schedule-intro h2,
  .maison2-schedule-intro>p,
  .maison2-schedule-event h3,
  .maison2-schedule-event p{
    overflow-wrap:normal;
    word-break:normal;
    hyphens:none;
  }

  .maison2-schedule-item{
    grid-template-columns:62px 18px minmax(0,1fr);
  }
}



/* ==========================================================
   VELORA MAISON STORY REBUILD — CHAPTER III GALLERY V1
   "Les Images" — editorial couture photo spread.
   PC + tablet + mobile from the first implementation.
   ========================================================== */

.maison2-gallery{
  position:relative;
  isolation:isolate;
  overflow:hidden;
  padding:
    clamp(112px,11vw,172px)
    clamp(24px,6.5vw,104px)
    clamp(120px,12vw,188px);
  color:#302921;
  background:
    radial-gradient(circle at 12% 14%,rgba(158,127,83,.07),transparent 25%),
    radial-gradient(circle at 88% 82%,rgba(158,127,83,.06),transparent 28%),
    linear-gradient(180deg,#f5eee4 0%,#ece2d3 48%,#f7f1e8 100%);
  border-bottom:1px solid rgba(139,111,72,.17);
}

.maison2-gallery::before{
  content:"";
  position:absolute;
  inset:18px;
  z-index:-1;
  pointer-events:none;
  border:1px solid rgba(145,117,76,.17);
}

.maison2-gallery::after{
  content:"";
  position:absolute;
  inset:0;
  z-index:-2;
  pointer-events:none;
  opacity:.25;
  background-image:
    linear-gradient(rgba(90,68,42,.018) 1px,transparent 1px),
    linear-gradient(90deg,rgba(90,68,42,.013) 1px,transparent 1px);
  background-size:7px 7px;
  mix-blend-mode:multiply;
}

.maison2-gallery-orbit{
  position:absolute;
  left:clamp(-150px,-8vw,-76px);
  top:clamp(112px,11vw,172px);
  width:clamp(220px,23vw,360px);
  aspect-ratio:1;
  pointer-events:none;
  opacity:.65;
  border:1px solid rgba(151,119,75,.16);
  border-radius:50%;
}

.maison2-gallery-orbit span:first-child{
  position:absolute;
  inset:17%;
  border:1px solid rgba(151,119,75,.18);
  transform:rotate(45deg);
}

.maison2-gallery-orbit span:last-child{
  position:absolute;
  inset:35%;
  border:1px solid rgba(151,119,75,.20);
  border-radius:50%;
}

.maison2-gallery-heading{
  position:relative;
  width:min(760px,100%);
  margin:0 auto clamp(64px,7vw,108px);
  text-align:center;
}

.maison2-gallery-index{
  position:absolute;
  top:-86px;
  left:50%;
  z-index:-1;
  color:rgba(151,120,76,.09);
  font-family:"Cormorant Garamond",Georgia,serif;
  font-size:clamp(126px,13vw,196px);
  font-weight:500;
  line-height:1;
  transform:translateX(-50%);
  pointer-events:none;
}

.maison2-gallery-overline{
  display:block;
  color:#9b7f55;
  font-family:Inter,system-ui,sans-serif;
  font-size:9px;
  font-weight:700;
  letter-spacing:.34em;
  text-transform:uppercase;
}

.maison2-gallery-heading h2{
  max-width:720px;
  margin:20px auto 0;
  color:#352e26;
  font-family:"Cormorant Garamond",Georgia,serif;
  font-size:clamp(54px,6.5vw,88px);
  font-weight:500;
  line-height:.91;
  letter-spacing:-.04em;
}

.maison2-gallery-heading>p{
  max-width:530px;
  margin:25px auto 0;
  color:#75695a;
  font-family:"Cormorant Garamond",Georgia,serif;
  font-size:clamp(18px,1.7vw,22px);
  font-style:italic;
  line-height:1.58;
}

.maison2-gallery-heading-rule{
  display:grid;
  grid-template-columns:1fr auto 1fr;
  align-items:center;
  gap:12px;
  width:min(220px,60%);
  margin:30px auto 0;
  color:#a98a5e;
}

.maison2-gallery-heading-rule span{
  height:1px;
  background:linear-gradient(90deg,transparent,rgba(157,126,83,.42));
}

.maison2-gallery-heading-rule span:last-child{
  background:linear-gradient(90deg,rgba(157,126,83,.42),transparent);
}

.maison2-gallery-heading-rule b{
  font-size:10px;
  font-weight:400;
}

.maison2-gallery-stage{
  width:min(1160px,100%);
  margin:0 auto;
}

.maison2-gallery-controls{
  display:flex;
  justify-content:flex-end;
  gap:8px;
  margin:0 0 18px;
}

.maison2-gallery-controls button{
  display:grid;
  place-items:center;
  width:42px;
  height:42px;
  border:1px solid rgba(138,109,70,.28);
  border-radius:50%;
  color:#6e5840;
  background:rgba(249,245,238,.72);
  font-size:17px;
  cursor:pointer;
  transition:
    transform .25s ease,
    background .25s ease;
}

.maison2-gallery-controls button:hover{
  transform:translateY(-2px);
  background:#fbf7f0;
}

/* Default editorial spread */
.maison2-gallery-spread{
  display:grid;
  grid-template-columns:
    minmax(0,.86fr)
    minmax(0,1.14fr)
    minmax(0,.78fr);
  grid-auto-flow:dense;
  gap:clamp(14px,1.7vw,24px);
  align-items:start;
}

.maison2-gallery[data-gallery-gap="small"] .maison2-gallery-spread{
  gap:9px;
}

.maison2-gallery[data-gallery-gap="large"] .maison2-gallery-spread{
  gap:clamp(22px,2.4vw,34px);
}

.maison2-gallery-photo{
  position:relative;
  display:block;
  width:100%;
  min-width:0;
  padding:0;
  overflow:hidden;
  border:0;
  color:#77644c;
  background:#ddd1c0;
  box-shadow:
    0 18px 44px rgba(80,59,35,.08),
    0 2px 8px rgba(80,59,35,.06);
  cursor:zoom-in;
}

.maison2-gallery-photo::after{
  content:"";
  position:absolute;
  inset:0;
  pointer-events:none;
  box-shadow:inset 0 0 0 1px rgba(255,255,255,.30);
}

.maison2-gallery-photo img{
  display:block;
  width:100%;
  height:100%;
  object-fit:cover;
  filter:saturate(.9) contrast(.98);
  transition:
    transform 1s cubic-bezier(.2,.75,.2,1),
    filter .6s ease;
}

.maison2-gallery-photo:hover img{
  transform:scale(1.025);
  filter:saturate(.98) contrast(1);
}

.maison2-gallery[data-gallery-ratio="square"] .maison2-gallery-photo{
  aspect-ratio:1;
}

.maison2-gallery[data-gallery-ratio="portrait"] .maison2-gallery-photo{
  aspect-ratio:4/5;
}

.maison2-gallery[data-gallery-ratio="landscape"] .maison2-gallery-photo{
  aspect-ratio:16/10;
}

/* Original mode keeps a premium frame while avoiding uncontrolled heights. */
.maison2-gallery[data-gallery-ratio="original"] .maison2-gallery-photo{
  min-height:260px;
  aspect-ratio:4/5;
}

.maison2-gallery-photo-1{
  grid-column:1;
  grid-row:1 / span 2;
  margin-top:clamp(34px,5vw,74px);
  transform:rotate(-.7deg);
}

.maison2-gallery-photo-2{
  grid-column:2;
  grid-row:1;
  aspect-ratio:5/4!important;
  transform:rotate(.25deg);
}

.maison2-gallery-photo-3{
  grid-column:3;
  grid-row:1 / span 2;
  margin-top:clamp(78px,8vw,126px);
  transform:rotate(.8deg);
}

.maison2-gallery-photo-4{
  grid-column:2;
  grid-row:2;
  width:82%;
  margin:-2px auto 0;
  aspect-ratio:4/5!important;
  transform:rotate(-.4deg);
}

.maison2-gallery-photo-5{
  grid-column:1 / span 2;
  grid-row:3;
  width:72%;
  margin:clamp(12px,2vw,28px) 0 0 auto;
  aspect-ratio:16/10!important;
  transform:rotate(.3deg);
}

.maison2-gallery-photo-6{
  grid-column:3;
  grid-row:3;
  margin-top:clamp(42px,5vw,72px);
  transform:rotate(-.45deg);
}

/* Additional images continue in a restrained editorial grid. */
.maison2-gallery-photo:nth-child(n+7){
  grid-column:auto;
  grid-row:auto;
  margin-top:0;
  transform:none;
}

/* Masonry keeps Maison framing but respects the saved mode. */
.maison2-gallery[data-gallery-mode="masonry"] .maison2-gallery-spread{
  display:block;
  columns:3;
  column-gap:clamp(14px,1.7vw,24px);
}

.maison2-gallery[data-gallery-mode="masonry"][data-gallery-layout="2"] .maison2-gallery-spread{
  columns:2;
}

.maison2-gallery[data-gallery-mode="masonry"][data-gallery-layout="4"] .maison2-gallery-spread{
  columns:4;
}

.maison2-gallery[data-gallery-mode="masonry"] .maison2-gallery-photo{
  display:inline-block;
  margin:0 0 clamp(14px,1.7vw,24px);
  break-inside:avoid;
  transform:none;
}

.maison2-gallery[data-gallery-mode="masonry"] .maison2-gallery-photo:nth-child(3n+1){
  aspect-ratio:4/5!important;
}

.maison2-gallery[data-gallery-mode="masonry"] .maison2-gallery-photo:nth-child(3n+2){
  aspect-ratio:1!important;
}

.maison2-gallery[data-gallery-mode="masonry"] .maison2-gallery-photo:nth-child(3n){
  aspect-ratio:5/4!important;
}

/* Slider becomes a cinematic photo ribbon. */
.maison2-gallery[data-gallery-mode="slider"] .maison2-gallery-spread{
  display:flex;
  gap:clamp(14px,1.7vw,24px);
  overflow-x:auto;
  padding:18px 7% 22px;
  margin:0 -7%;
  scroll-snap-type:x mandatory;
  scrollbar-width:thin;
  scrollbar-color:rgba(139,111,72,.32) transparent;
}

.maison2-gallery[data-gallery-mode="slider"] .maison2-gallery-photo{
  flex:0 0 min(68%,680px);
  aspect-ratio:4/5!important;
  margin:0;
  transform:none;
  scroll-snap-align:center;
}

.maison2-gallery-placeholder{
  position:absolute;
  inset:0;
  display:grid;
  place-items:center;
  align-content:center;
  gap:8px;
  background:
    radial-gradient(circle at 74% 24%,rgba(255,255,255,.32),transparent 28%),
    linear-gradient(135deg,#ded2c1,#bba98f 55%,#8e775c);
}

.maison2-gallery-placeholder b{
  color:rgba(255,255,255,.80);
  font-family:"Cormorant Garamond",Georgia,serif;
  font-size:42px;
  font-weight:400;
}

.maison2-gallery-placeholder small{
  color:rgba(255,255,255,.72);
  font-family:Inter,system-ui,sans-serif;
  font-size:7px;
  font-weight:700;
  letter-spacing:.24em;
}

.maison2-gallery-photo-number{
  position:absolute;
  right:12px;
  bottom:10px;
  z-index:2;
  display:grid;
  place-items:center;
  width:30px;
  height:30px;
  border:1px solid rgba(255,255,255,.42);
  border-radius:50%;
  color:#fff;
  background:rgba(40,32,23,.20);
  backdrop-filter:blur(8px);
  font-family:Inter,system-ui,sans-serif;
  font-size:7px;
  font-weight:700;
  letter-spacing:.08em;
}

.maison2-gallery-caption{
  display:grid;
  grid-template-columns:1fr auto 1fr;
  align-items:center;
  gap:18px;
  margin-top:clamp(42px,5vw,72px);
  color:#907753;
  font-family:Inter,system-ui,sans-serif;
  font-size:7px;
  font-weight:700;
  letter-spacing:.18em;
}

.maison2-gallery-caption span:first-child{
  text-align:right;
}

.maison2-gallery-caption span:last-child{
  text-align:left;
}

.maison2-gallery-caption b{
  display:grid;
  place-items:center;
  width:42px;
  height:42px;
  border:1px solid rgba(151,120,76,.35);
  border-radius:50%;
  font-family:"Cormorant Garamond",Georgia,serif;
  font-size:15px;
  font-weight:600;
  letter-spacing:0;
}

/* Builder section behavior */
.maison2-root.is-builder-preview .maison2-gallery{
  cursor:pointer;
}

.maison2-root.is-builder-preview .maison2-gallery:hover{
  outline:1px solid rgba(168,141,95,.48);
  outline-offset:-1px;
}

#velora-maison-builder-preview[data-selected-section="gallery"] .maison2-gallery{
  outline:2px solid rgba(168,141,95,.82)!important;
  outline-offset:-2px!important;
}

.maison2-root.is-builder-preview .maison2-gallery-photo{
  cursor:pointer;
}

/* Atmosphere compatibility */
.maison2-root.maison2-atmosphere-nocturne .maison2-gallery{
  background:
    radial-gradient(circle at 12% 14%,rgba(150,119,78,.06),transparent 28%),
    linear-gradient(180deg,#e6dccd,#f0e8dc 48%,#e7ddce);
}

/* ==========================================================
   TABLET
   ========================================================== */

@media(max-width:900px){
  .maison2-gallery{
    padding-left:clamp(24px,5vw,50px);
    padding-right:clamp(24px,5vw,50px);
  }

  .maison2-gallery-spread{
    grid-template-columns:minmax(0,1fr) minmax(0,1fr);
  }

  .maison2-gallery-photo-1{
    grid-column:1;
    grid-row:1 / span 2;
    margin-top:36px;
  }

  .maison2-gallery-photo-2{
    grid-column:2;
    grid-row:1;
  }

  .maison2-gallery-photo-3{
    grid-column:2;
    grid-row:2;
    margin-top:0;
  }

  .maison2-gallery-photo-4{
    grid-column:1;
    grid-row:3;
    width:86%;
    margin:20px auto 0;
  }

  .maison2-gallery-photo-5{
    grid-column:2;
    grid-row:3;
    width:100%;
    margin:58px 0 0;
  }

  .maison2-gallery-photo-6{
    grid-column:1 / span 2;
    grid-row:4;
    width:60%;
    margin:24px auto 0;
  }

  .maison2-gallery[data-gallery-mode="masonry"] .maison2-gallery-spread{
    columns:2!important;
  }

  .maison2-gallery[data-gallery-mode="slider"] .maison2-gallery-photo{
    flex-basis:min(76%,560px);
  }
}

/* Builder tablet parity even when browser viewport is desktop. */
.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-tablet .maison2-gallery{
  padding:
    94px
    clamp(28px,5vw,50px)
    108px;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-tablet .maison2-gallery-heading{
  margin-bottom:62px;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-tablet .maison2-gallery-heading h2{
  font-size:clamp(48px,7vw,66px);
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-tablet .maison2-gallery-spread{
  grid-template-columns:minmax(0,1fr) minmax(0,1fr);
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-tablet .maison2-gallery-photo-1{
  grid-column:1;
  grid-row:1 / span 2;
  margin-top:30px;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-tablet .maison2-gallery-photo-2{
  grid-column:2;
  grid-row:1;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-tablet .maison2-gallery-photo-3{
  grid-column:2;
  grid-row:2;
  margin-top:0;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-tablet .maison2-gallery-photo-4{
  grid-column:1;
  grid-row:3;
  width:88%;
  margin:18px auto 0;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-tablet .maison2-gallery-photo-5{
  grid-column:2;
  grid-row:3;
  width:100%;
  margin:52px 0 0;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-tablet .maison2-gallery-photo-6{
  grid-column:1 / span 2;
  grid-row:4;
  width:62%;
  margin:22px auto 0;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-tablet
  .maison2-gallery[data-gallery-mode="masonry"]
  .maison2-gallery-spread{
  columns:2!important;
}

/* ==========================================================
   MOBILE
   ========================================================== */

@media(max-width:720px){
  .maison2-gallery{
    padding:88px 18px 108px;
  }

  .maison2-gallery::before{
    inset:10px;
  }

  .maison2-gallery-orbit{
    left:-118px;
    top:86px;
    width:190px;
    opacity:.5;
  }

  .maison2-gallery-heading{
    margin-bottom:52px;
  }

  .maison2-gallery-index{
    top:-58px;
    font-size:118px;
  }

  .maison2-gallery-overline{
    font-size:8px;
    letter-spacing:.30em;
  }

  .maison2-gallery-heading h2{
    margin-top:17px;
    font-size:clamp(46px,14vw,64px);
  }

  .maison2-gallery-heading>p{
    margin-top:20px;
    font-size:18px;
    line-height:1.55;
  }

  .maison2-gallery-spread{
    grid-template-columns:minmax(0,1fr) minmax(0,.72fr);
    gap:11px;
  }

  .maison2-gallery-photo-1{
    grid-column:1;
    grid-row:1 / span 2;
    margin-top:30px;
    transform:rotate(-.5deg);
  }

  .maison2-gallery-photo-2{
    grid-column:2;
    grid-row:1;
    aspect-ratio:4/5!important;
  }

  .maison2-gallery-photo-3{
    grid-column:2;
    grid-row:2;
    margin-top:0;
    aspect-ratio:1!important;
  }

  .maison2-gallery-photo-4{
    grid-column:1 / span 2;
    grid-row:3;
    width:74%;
    margin:18px auto 0;
    aspect-ratio:5/4!important;
  }

  .maison2-gallery-photo-5{
    grid-column:1;
    grid-row:4;
    width:100%;
    margin:20px 0 0;
    aspect-ratio:4/5!important;
  }

  .maison2-gallery-photo-6{
    grid-column:2;
    grid-row:4;
    width:100%;
    margin:52px 0 0;
    aspect-ratio:4/5!important;
  }

  .maison2-gallery-photo-number{
    right:8px;
    bottom:8px;
    width:26px;
    height:26px;
    font-size:6px;
  }

  .maison2-gallery-caption{
    gap:10px;
    margin-top:42px;
    font-size:6px;
    letter-spacing:.11em;
  }

  .maison2-gallery-caption b{
    width:36px;
    height:36px;
    font-size:13px;
  }

  .maison2-gallery[data-gallery-mode="masonry"] .maison2-gallery-spread{
    columns:2!important;
    column-gap:10px;
  }

  .maison2-gallery[data-gallery-mode="masonry"] .maison2-gallery-photo{
    margin-bottom:10px;
  }

  .maison2-gallery[data-gallery-mode="slider"] .maison2-gallery-spread{
    display:flex;
    gap:12px;
    margin:0 -18px;
    padding:12px 18px 18px;
  }

  .maison2-gallery[data-gallery-mode="slider"] .maison2-gallery-photo{
    flex:0 0 84%;
    aspect-ratio:4/5!important;
  }

  .maison2-gallery-controls{
    margin-bottom:12px;
  }

  .maison2-gallery-controls button{
    width:38px;
    height:38px;
  }
}

/* Builder mobile parity even inside desktop browser. */
.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-gallery{
  display:block!important;
  width:100%!important;
  max-width:100%!important;
  padding:88px 18px 108px!important;
  overflow:hidden!important;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-gallery::before{
  inset:10px;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-gallery-orbit{
  left:-118px;
  top:86px;
  width:190px;
  opacity:.5;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-gallery-heading{
  width:100%;
  margin-bottom:52px;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-gallery-index{
  top:-58px;
  font-size:118px;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-gallery-overline{
  font-size:8px;
  letter-spacing:.30em;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-gallery-heading h2{
  margin-top:17px;
  font-size:clamp(46px,14vw,64px);
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-gallery-heading>p{
  margin-top:20px;
  font-size:18px;
  line-height:1.55;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-gallery-spread{
  display:grid!important;
  grid-template-columns:minmax(0,1fr) minmax(0,.72fr)!important;
  gap:11px!important;
  width:100%!important;
  max-width:100%!important;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-gallery-photo-1{
  grid-column:1!important;
  grid-row:1 / span 2!important;
  margin-top:30px!important;
  transform:rotate(-.5deg)!important;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-gallery-photo-2{
  grid-column:2!important;
  grid-row:1!important;
  aspect-ratio:4/5!important;
  margin-top:0!important;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-gallery-photo-3{
  grid-column:2!important;
  grid-row:2!important;
  aspect-ratio:1!important;
  margin-top:0!important;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-gallery-photo-4{
  grid-column:1 / span 2!important;
  grid-row:3!important;
  width:74%!important;
  margin:18px auto 0!important;
  aspect-ratio:5/4!important;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-gallery-photo-5{
  grid-column:1!important;
  grid-row:4!important;
  width:100%!important;
  margin:20px 0 0!important;
  aspect-ratio:4/5!important;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-gallery-photo-6{
  grid-column:2!important;
  grid-row:4!important;
  width:100%!important;
  margin:52px 0 0!important;
  aspect-ratio:4/5!important;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile
  .maison2-gallery[data-gallery-mode="masonry"]
  .maison2-gallery-spread{
  display:block!important;
  columns:2!important;
  column-gap:10px!important;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile
  .maison2-gallery[data-gallery-mode="masonry"]
  .maison2-gallery-photo{
  display:inline-block!important;
  width:100%!important;
  margin:0 0 10px!important;
  transform:none!important;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile
  .maison2-gallery[data-gallery-mode="slider"]
  .maison2-gallery-spread{
  display:flex!important;
  gap:12px!important;
  margin:0 -18px!important;
  padding:12px 18px 18px!important;
  overflow-x:auto!important;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile
  .maison2-gallery[data-gallery-mode="slider"]
  .maison2-gallery-photo{
  flex:0 0 84%!important;
  width:auto!important;
  margin:0!important;
  transform:none!important;
  aspect-ratio:4/5!important;
}

/* ==========================================================
   LIGHTBOX
   ========================================================== */

.maison2-gallery-lightbox{
  position:fixed;
  inset:0;
  z-index:9999;
  display:grid;
  place-items:center;
  padding:clamp(18px,4vw,54px);
  background:rgba(24,19,14,.91);
  backdrop-filter:blur(16px);
}

.maison2-gallery-lightbox figure{
  display:grid;
  gap:12px;
  max-width:min(92vw,1100px);
  max-height:92dvh;
  margin:0;
}

.maison2-gallery-lightbox figure img{
  display:block;
  max-width:100%;
  max-height:82dvh;
  margin:auto;
  object-fit:contain;
  box-shadow:0 28px 80px rgba(0,0,0,.28);
}

.maison2-gallery-lightbox figcaption{
  display:flex;
  align-items:center;
  justify-content:center;
  gap:13px;
  color:rgba(255,255,255,.74);
}

.maison2-gallery-lightbox figcaption span{
  font-family:Inter,system-ui,sans-serif;
  font-size:8px;
  font-weight:700;
  letter-spacing:.16em;
}

.maison2-gallery-lightbox figcaption b{
  font-family:"Cormorant Garamond",Georgia,serif;
  font-size:18px;
  font-weight:500;
}

.maison2-gallery-lightbox-close,
.maison2-gallery-lightbox-prev,
.maison2-gallery-lightbox-next{
  position:absolute;
  z-index:2;
  display:grid;
  place-items:center;
  width:46px;
  height:46px;
  border:1px solid rgba(255,255,255,.25);
  border-radius:50%;
  color:#fff;
  background:rgba(20,17,13,.28);
  font-size:19px;
  cursor:pointer;
  backdrop-filter:blur(10px);
}

.maison2-gallery-lightbox-close{
  top:22px;
  right:22px;
  font-size:25px;
}

.maison2-gallery-lightbox-prev{
  left:22px;
  top:50%;
  transform:translateY(-50%);
}

.maison2-gallery-lightbox-next{
  right:22px;
  top:50%;
  transform:translateY(-50%);
}

@media(max-width:720px){
  .maison2-gallery-lightbox{
    padding:58px 14px 20px;
  }

  .maison2-gallery-lightbox-close{
    top:12px;
    right:12px;
  }

  .maison2-gallery-lightbox-prev,
  .maison2-gallery-lightbox-next{
    top:auto;
    bottom:18px;
    transform:none;
  }

  .maison2-gallery-lightbox-prev{
    left:18px;
  }

  .maison2-gallery-lightbox-next{
    right:18px;
  }

  .maison2-gallery-lightbox figure img{
    max-height:76dvh;
  }
}



/* ==========================================================
   VELORA MAISON STORY REBUILD — CHAPTER IV LOCATION V1
   "Le Lieu" — editorial destination scene.
   PC + tablet + mobile from first implementation.
   ========================================================== */

.maison2-location{
  position:relative;
  isolation:isolate;
  overflow:hidden;
  padding:
    clamp(116px,11vw,176px)
    clamp(24px,6.5vw,104px)
    clamp(124px,12vw,190px);
  color:#302921;
  background:
    radial-gradient(circle at 85% 14%,rgba(144,111,69,.07),transparent 25%),
    radial-gradient(circle at 11% 88%,rgba(144,111,69,.055),transparent 28%),
    linear-gradient(180deg,#ebe1d3 0%,#f6efe5 48%,#eee4d6 100%);
  border-bottom:1px solid rgba(139,111,72,.17);
}

.maison2-location::before{
  content:"";
  position:absolute;
  inset:18px;
  z-index:-1;
  pointer-events:none;
  border:1px solid rgba(145,117,76,.17);
}

.maison2-location::after{
  content:"";
  position:absolute;
  inset:0;
  z-index:-2;
  pointer-events:none;
  opacity:.28;
  background-image:
    linear-gradient(rgba(90,68,42,.017) 1px,transparent 1px),
    linear-gradient(90deg,rgba(90,68,42,.012) 1px,transparent 1px);
  background-size:7px 7px;
  mix-blend-mode:multiply;
}

.maison2-location-compass{
  position:absolute;
  right:clamp(-122px,-5vw,-48px);
  top:clamp(84px,9vw,134px);
  width:clamp(200px,20vw,300px);
  aspect-ratio:1;
  pointer-events:none;
  opacity:.48;
  border:1px solid rgba(150,118,75,.23);
  border-radius:50%;
}

.maison2-location-compass::before,
.maison2-location-compass::after{
  content:"";
  position:absolute;
  left:50%;
  top:7%;
  bottom:7%;
  width:1px;
  background:rgba(150,118,75,.20);
}

.maison2-location-compass::after{
  top:50%;
  left:7%;
  right:7%;
  width:auto;
  height:1px;
}

.maison2-location-compass>span:first-child{
  position:absolute;
  inset:20%;
  border:1px solid rgba(150,118,75,.22);
  transform:rotate(45deg);
}

.maison2-location-compass>span:nth-child(2){
  position:absolute;
  inset:38%;
  border:1px solid rgba(150,118,75,.24);
  border-radius:50%;
}

.maison2-location-compass>b{
  position:absolute;
  top:-24px;
  left:50%;
  color:#9c8057;
  font-family:Inter,system-ui,sans-serif;
  font-size:8px;
  letter-spacing:.18em;
  transform:translateX(-50%);
}

.maison2-location-layout{
  display:grid;
  grid-template-columns:minmax(280px,.76fr) minmax(460px,1.24fr);
  gap:clamp(60px,8vw,132px);
  align-items:center;
  width:min(1180px,100%);
  margin:0 auto;
}

.maison2-location-copy{
  position:relative;
  max-width:430px;
}

.maison2-location-index{
  position:absolute;
  top:-86px;
  left:-18px;
  z-index:-1;
  color:rgba(151,120,76,.09);
  font-family:"Cormorant Garamond",Georgia,serif;
  font-size:clamp(126px,12vw,184px);
  font-weight:500;
  line-height:1;
  pointer-events:none;
}

.maison2-location-overline{
  display:block;
  color:#9b7f55;
  font-family:Inter,system-ui,sans-serif;
  font-size:9px;
  font-weight:700;
  letter-spacing:.34em;
  text-transform:uppercase;
}

.maison2-location-copy>h2{
  max-width:430px;
  margin:21px 0 0;
  color:#352e26;
  font-family:"Cormorant Garamond",Georgia,serif;
  font-size:clamp(52px,5.8vw,82px);
  font-weight:500;
  line-height:.92;
  letter-spacing:-.035em;
}

.maison2-location-description{
  max-width:390px;
  margin:26px 0 0;
  color:#75695a;
  font-family:"Cormorant Garamond",Georgia,serif;
  font-size:clamp(18px,1.7vw,22px);
  font-style:italic;
  line-height:1.6;
}

.maison2-location-rule{
  display:flex;
  align-items:center;
  gap:10px;
  width:158px;
  margin:31px 0 34px;
  color:#a98a5e;
}

.maison2-location-rule span{
  width:94px;
  height:1px;
  background:rgba(157,126,83,.42);
}

.maison2-location-rule b{
  font-size:10px;
  font-weight:400;
}

.maison2-location-venue{
  position:relative;
  padding-left:24px;
  border-left:1px solid rgba(149,118,77,.30);
}

.maison2-location-venue>small{
  display:block;
  margin-bottom:9px;
  color:#aa8d64;
  font-family:Inter,system-ui,sans-serif;
  font-size:7px;
  font-weight:700;
  letter-spacing:.24em;
}

.maison2-location-venue>h3{
  margin:0;
  color:#332c24;
  font-family:"Cormorant Garamond",Georgia,serif;
  font-size:clamp(27px,2.6vw,37px);
  font-weight:500;
  line-height:1.02;
}

.maison2-location-venue>address{
  display:block;
  margin-top:12px;
  color:#766958;
  font-family:Inter,system-ui,sans-serif;
  font-size:11px;
  font-style:normal;
  line-height:1.65;
}

.maison2-location-venue>p{
  max-width:350px;
  margin:12px 0 0;
  color:#827462;
  font-family:Inter,system-ui,sans-serif;
  font-size:10px;
  line-height:1.65;
}

.maison2-location-link{
  display:inline-flex;
  align-items:center;
  gap:14px;
  min-height:44px;
  margin-top:23px;
  padding:0 19px;
  border:1px solid rgba(128,99,62,.38);
  border-radius:999px;
  color:#5d4934;
  background:rgba(250,246,239,.46);
  text-decoration:none;
  font-family:Inter,system-ui,sans-serif;
  font-size:9px;
  font-weight:700;
  letter-spacing:.08em;
  transition:
    transform .25s ease,
    background .25s ease,
    border-color .25s ease;
}

.maison2-location-link:hover{
  transform:translateY(-2px);
  background:#faf5ed;
  border-color:rgba(128,99,62,.56);
}

.maison2-location-link>b{
  font-size:13px;
  font-weight:500;
}

.maison2-location-signature{
  display:flex;
  align-items:center;
  gap:13px;
  margin-top:37px;
}

.maison2-location-signature>span{
  display:grid;
  place-items:center;
  width:42px;
  height:42px;
  border:1px solid rgba(154,125,83,.40);
  border-radius:50%;
  color:#8d7048;
  font-family:"Cormorant Garamond",Georgia,serif;
  font-size:16px;
  font-weight:600;
}

.maison2-location-signature>small{
  color:#8d806d;
  font-family:Inter,system-ui,sans-serif;
  font-size:7px;
  font-weight:700;
  letter-spacing:.17em;
}

.maison2-location-visual{
  position:relative;
  min-width:0;
}

.maison2-location-map{
  position:relative;
  width:100%;
  min-height:clamp(460px,50vw,640px);
  overflow:hidden;
  background:
    radial-gradient(circle at 30% 25%,rgba(255,255,255,.36),transparent 28%),
    linear-gradient(135deg,#dcd1c1,#b6a28a);
  box-shadow:
    0 28px 70px rgba(82,61,38,.13),
    0 2px 8px rgba(82,61,38,.06);
  transform:rotate(.45deg);
}

.maison2-location-map::before{
  content:"";
  position:absolute;
  inset:14px;
  z-index:2;
  pointer-events:none;
  border:1px solid rgba(255,255,255,.48);
}

.maison2-location-map iframe{
  position:absolute;
  inset:0;
  width:100%;
  height:100%;
  border:0;
  filter:
    grayscale(.42)
    sepia(.16)
    saturate(.72)
    contrast(.92)
    brightness(1.04);
}

.maison2-location-map-empty{
  position:absolute;
  inset:0;
  display:grid;
  place-items:center;
  align-content:center;
  gap:14px;
  padding:42px;
  text-align:center;
}

.maison2-location-map-empty>span{
  display:grid;
  place-items:center;
  width:74px;
  height:74px;
  border:1px solid rgba(255,255,255,.54);
  border-radius:50%;
  color:rgba(255,255,255,.86);
  font-family:"Cormorant Garamond",Georgia,serif;
  font-size:24px;
}

.maison2-location-map-empty>p{
  max-width:250px;
  margin:0;
  color:rgba(255,255,255,.86);
  font-family:"Cormorant Garamond",Georgia,serif;
  font-size:20px;
  font-style:italic;
  line-height:1.4;
}

.maison2-location-map-frame{
  position:absolute;
  left:22px;
  right:22px;
  bottom:20px;
  z-index:3;
  display:flex;
  align-items:center;
  justify-content:space-between;
  pointer-events:none;
  color:#fff;
  text-shadow:0 1px 8px rgba(0,0,0,.24);
}

.maison2-location-map-frame>span{
  display:grid;
  place-items:center;
  width:36px;
  height:36px;
  border:1px solid rgba(255,255,255,.54);
  border-radius:50%;
  background:rgba(48,38,28,.18);
  backdrop-filter:blur(7px);
  font-family:Inter,system-ui,sans-serif;
  font-size:7px;
  font-weight:700;
  letter-spacing:.10em;
}

.maison2-location-map-frame>b{
  font-family:Inter,system-ui,sans-serif;
  font-size:7px;
  font-weight:700;
  letter-spacing:.23em;
}

.maison2-location-note{
  display:flex;
  align-items:center;
  justify-content:flex-end;
  gap:13px;
  margin:18px 16px 0 0;
  color:#9a825f;
}

.maison2-location-note>span{
  width:72px;
  height:1px;
  background:rgba(151,120,76,.38);
}

.maison2-location-note>p{
  margin:0;
  font-family:"Cormorant Garamond",Georgia,serif;
  font-size:13px;
  font-style:italic;
}

/* Builder selection */
.maison2-root.is-builder-preview .maison2-location{
  cursor:pointer;
}

.maison2-root.is-builder-preview .maison2-location:hover{
  outline:1px solid rgba(168,141,95,.48);
  outline-offset:-1px;
}

#velora-maison-builder-preview[data-selected-section="location"] .maison2-location{
  outline:2px solid rgba(168,141,95,.82)!important;
  outline-offset:-2px!important;
}

/* Atmosphere compatibility */
.maison2-root.maison2-atmosphere-nocturne .maison2-location{
  background:
    radial-gradient(circle at 85% 14%,rgba(145,112,70,.06),transparent 28%),
    linear-gradient(180deg,#e4dacb,#efe7dc 48%,#e5dbcd);
}

/* ==========================================================
   TABLET — LIVE / PREVIEW
   ========================================================== */

@media(max-width:900px){
  .maison2-location{
    padding-left:clamp(26px,5vw,52px);
    padding-right:clamp(26px,5vw,52px);
  }

  .maison2-location-layout{
    grid-template-columns:minmax(0,1fr);
    gap:66px;
  }

  .maison2-location-copy{
    max-width:680px;
    margin:0 auto;
    text-align:center;
  }

  .maison2-location-index{
    left:50%;
    transform:translateX(-50%);
  }

  .maison2-location-copy>h2,
  .maison2-location-description{
    margin-left:auto;
    margin-right:auto;
  }

  .maison2-location-rule{
    margin-left:auto;
    margin-right:auto;
  }

  .maison2-location-venue{
    width:min(520px,100%);
    margin:0 auto;
    padding:0;
    border-left:0;
  }

  .maison2-location-venue::before{
    content:"";
    display:block;
    width:56px;
    height:1px;
    margin:0 auto 22px;
    background:rgba(149,118,77,.30);
  }

  .maison2-location-signature{
    justify-content:center;
  }

  .maison2-location-visual{
    width:min(720px,100%);
    margin:0 auto;
  }

  .maison2-location-map{
    min-height:480px;
    transform:rotate(.25deg);
  }

  .maison2-location-note{
    justify-content:center;
    margin-right:0;
  }
}

/* Builder tablet parity */
.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-tablet .maison2-location{
  padding:
    94px
    clamp(28px,5vw,50px)
    110px;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-tablet .maison2-location-layout{
  grid-template-columns:minmax(0,1fr)!important;
  gap:58px;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-tablet .maison2-location-copy{
  max-width:620px;
  margin:0 auto;
  text-align:center;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-tablet .maison2-location-index{
  left:50%;
  transform:translateX(-50%);
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-tablet .maison2-location-copy>h2{
  margin-left:auto;
  margin-right:auto;
  font-size:clamp(44px,7vw,62px);
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-tablet .maison2-location-description,
.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-tablet .maison2-location-rule{
  margin-left:auto;
  margin-right:auto;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-tablet .maison2-location-venue{
  width:min(500px,100%);
  margin:0 auto;
  padding:0;
  border-left:0;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-tablet .maison2-location-venue::before{
  content:"";
  display:block;
  width:56px;
  height:1px;
  margin:0 auto 22px;
  background:rgba(149,118,77,.30);
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-tablet .maison2-location-signature{
  justify-content:center;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-tablet .maison2-location-visual{
  width:min(660px,100%);
  margin:0 auto;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-tablet .maison2-location-map{
  min-height:430px;
  transform:rotate(.2deg);
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-tablet .maison2-location-note{
  justify-content:center;
  margin-right:0;
}

/* ==========================================================
   MOBILE — LIVE / PREVIEW
   ========================================================== */

@media(max-width:720px){
  .maison2-location{
    padding:88px 18px 108px;
  }

  .maison2-location::before{
    inset:10px;
  }

  .maison2-location-compass{
    right:-112px;
    top:72px;
    width:184px;
    opacity:.38;
  }

  .maison2-location-layout{
    gap:50px;
  }

  .maison2-location-index{
    top:-56px;
    font-size:116px;
  }

  .maison2-location-overline{
    font-size:8px;
    letter-spacing:.30em;
  }

  .maison2-location-copy>h2{
    margin-top:18px;
    font-size:clamp(46px,14vw,64px);
  }

  .maison2-location-description{
    margin-top:20px;
    font-size:18px;
    line-height:1.55;
  }

  .maison2-location-rule{
    margin-top:25px;
    margin-bottom:29px;
  }

  .maison2-location-venue>h3{
    font-size:29px;
  }

  .maison2-location-venue>address{
    font-size:10px;
    line-height:1.6;
  }

  .maison2-location-venue>p{
    margin-left:auto;
    margin-right:auto;
    font-size:10px;
  }

  .maison2-location-link{
    min-height:42px;
    margin-top:20px;
    padding:0 17px;
    font-size:8px;
  }

  .maison2-location-signature{
    margin-top:30px;
  }

  .maison2-location-map{
    min-height:360px;
    transform:rotate(.2deg);
  }

  .maison2-location-map::before{
    inset:10px;
  }

  .maison2-location-map-frame{
    left:14px;
    right:14px;
    bottom:13px;
  }

  .maison2-location-map-frame>b{
    font-size:6px;
  }

  .maison2-location-note{
    gap:10px;
    margin-top:14px;
  }

  .maison2-location-note>span{
    width:44px;
  }

  .maison2-location-note>p{
    font-size:11px;
  }
}

/* Builder mobile parity */
.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-location{
  display:block!important;
  width:100%!important;
  max-width:100%!important;
  padding:88px 18px 108px!important;
  overflow:hidden!important;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-location::before{
  inset:10px;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-location-compass{
  right:-112px;
  top:72px;
  width:184px;
  opacity:.38;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-location-layout{
  display:grid!important;
  grid-template-columns:minmax(0,1fr)!important;
  gap:50px!important;
  width:100%!important;
  max-width:100%!important;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-location-copy{
  width:100%!important;
  max-width:100%!important;
  margin:0 auto!important;
  text-align:center!important;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-location-index{
  top:-56px;
  left:50%!important;
  font-size:116px;
  transform:translateX(-50%)!important;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-location-overline{
  font-size:8px;
  letter-spacing:.30em;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-location-copy>h2{
  max-width:100%!important;
  margin:18px auto 0!important;
  font-size:clamp(46px,14vw,64px)!important;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-location-description{
  max-width:100%!important;
  margin:20px auto 0!important;
  font-size:18px;
  line-height:1.55;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-location-rule{
  margin:25px auto 29px!important;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-location-venue{
  width:100%!important;
  max-width:100%!important;
  margin:0 auto!important;
  padding:0!important;
  border-left:0!important;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-location-venue::before{
  content:"";
  display:block;
  width:50px;
  height:1px;
  margin:0 auto 21px;
  background:rgba(149,118,77,.30);
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-location-venue>h3{
  font-size:29px;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-location-venue>p{
  margin-left:auto;
  margin-right:auto;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-location-signature{
  justify-content:center!important;
  margin-top:30px;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-location-visual{
  width:100%!important;
  max-width:100%!important;
  margin:0 auto!important;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-location-map{
  width:100%!important;
  min-height:360px!important;
  transform:rotate(.2deg)!important;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-location-map::before{
  inset:10px;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-location-note{
  justify-content:center!important;
  margin:14px 0 0!important;
}

/* Narrow-phone safeguard */
@media(max-width:390px){
  .maison2-location{
    padding-left:16px;
    padding-right:16px;
  }

  .maison2-location-map{
    min-height:330px;
  }

  .maison2-location-note>p{
    max-width:190px;
    text-align:left;
  }
}



/* ==========================================================
   VELORA MAISON RESPONSIVE PARITY V2 — FINAL PREVIEW FORCED DEVICE
   Forced device classes are shared by Builder and Final Preview.
   Real LIVE remains governed by its actual viewport media queries.
   ========================================================== */


/* ==========================================================
   VELORA MAISON STORY REBUILD — CHAPTER V RSVP V1
   "Répondez, s’il vous plaît" — formal response card.
   PC + tablet + mobile + forced-device parity.
   ========================================================== */

.maison2-rsvp{
  position:relative;
  isolation:isolate;
  overflow:hidden;
  padding:
    clamp(118px,12vw,190px)
    clamp(24px,6.5vw,104px)
    clamp(126px,13vw,204px);
  color:#302921;
  background:
    radial-gradient(circle at 50% 0%,rgba(161,130,87,.09),transparent 34%),
    linear-gradient(180deg,#f7f1e8 0%,#ede3d5 52%,#f6efe5 100%);
  border-bottom:1px solid rgba(139,111,72,.17);
}

.maison2-rsvp::before{
  content:"";
  position:absolute;
  inset:18px;
  z-index:-1;
  pointer-events:none;
  border:1px solid rgba(145,117,76,.18);
}

.maison2-rsvp::after{
  content:"";
  position:absolute;
  inset:0;
  z-index:-2;
  pointer-events:none;
  opacity:.25;
  background-image:
    linear-gradient(rgba(90,68,42,.017) 1px,transparent 1px),
    linear-gradient(90deg,rgba(90,68,42,.012) 1px,transparent 1px);
  background-size:7px 7px;
}

.maison2-rsvp-watermark{
  position:absolute;
  left:50%;
  top:50%;
  z-index:-1;
  color:rgba(144,111,69,.045);
  font-family:"Cormorant Garamond",Georgia,serif;
  font-size:clamp(160px,27vw,410px);
  font-weight:500;
  letter-spacing:-.08em;
  line-height:.75;
  white-space:nowrap;
  transform:translate(-50%,-50%);
  pointer-events:none;
  user-select:none;
}

.maison2-rsvp-frame{
  position:relative;
  width:min(820px,100%);
  margin:0 auto;
  padding:
    clamp(66px,7vw,96px)
    clamp(28px,7vw,88px)
    clamp(54px,6vw,78px);
  text-align:center;
  background:
    linear-gradient(
      180deg,
      rgba(255,252,247,.69),
      rgba(250,245,237,.43)
    );
  border:1px solid rgba(144,112,70,.25);
  box-shadow:
    0 28px 70px rgba(80,58,34,.075),
    inset 0 0 0 8px rgba(255,255,255,.13);
}

.maison2-rsvp-frame::before{
  content:"";
  position:absolute;
  inset:12px;
  pointer-events:none;
  border:1px solid rgba(144,112,70,.12);
}

.maison2-rsvp-index{
  position:absolute;
  top:-74px;
  left:50%;
  z-index:-1;
  color:rgba(151,120,76,.10);
  font-family:"Cormorant Garamond",Georgia,serif;
  font-size:clamp(126px,13vw,190px);
  font-weight:500;
  line-height:1;
  transform:translateX(-50%);
}

.maison2-rsvp-overline{
  display:block;
  color:#9b7f55;
  font-family:Inter,system-ui,sans-serif;
  font-size:9px;
  font-weight:700;
  letter-spacing:.33em;
  text-transform:uppercase;
}

.maison2-rsvp-heading h2{
  max-width:650px;
  margin:22px auto 0;
  color:#332c24;
  font-family:"Cormorant Garamond",Georgia,serif;
  font-size:clamp(54px,6.5vw,84px);
  font-weight:500;
  line-height:.92;
  letter-spacing:-.04em;
}

.maison2-rsvp-divider{
  display:grid;
  grid-template-columns:1fr auto 1fr;
  align-items:center;
  gap:14px;
  width:min(260px,68%);
  margin:32px auto 0;
  color:#96784f;
}

.maison2-rsvp-divider>span{
  height:1px;
  background:linear-gradient(
    90deg,
    transparent,
    rgba(151,120,76,.38)
  );
}

.maison2-rsvp-divider>span:last-child{
  background:linear-gradient(
    90deg,
    rgba(151,120,76,.38),
    transparent
  );
}

.maison2-rsvp-divider>b{
  display:grid;
  place-items:center;
  width:42px;
  height:42px;
  border:1px solid rgba(151,120,76,.35);
  border-radius:50%;
  font-family:"Cormorant Garamond",Georgia,serif;
  font-size:14px;
  font-weight:600;
}

.maison2-rsvp-deadline{
  max-width:500px;
  margin:28px auto 0;
  color:#75695a;
  font-family:"Cormorant Garamond",Georgia,serif;
  font-size:clamp(19px,1.7vw,23px);
  font-style:italic;
  line-height:1.58;
}

.maison2-rsvp-response{
  width:min(520px,100%);
  margin:44px auto 0;
}

.maison2-rsvp-response-meta{
  display:flex;
  align-items:center;
  justify-content:center;
  gap:12px;
  color:#9b825e;
  font-family:Inter,system-ui,sans-serif;
}

.maison2-rsvp-response-meta>span{
  display:grid;
  place-items:center;
  width:32px;
  height:32px;
  border:1px solid rgba(151,120,76,.30);
  border-radius:50%;
  font-size:7px;
  font-weight:700;
  letter-spacing:.09em;
}

.maison2-rsvp-response-meta>small{
  font-size:7px;
  font-weight:700;
  letter-spacing:.23em;
}

.maison2-rsvp-response>p{
  max-width:390px;
  margin:18px auto 0;
  color:#847665;
  font-family:Inter,system-ui,sans-serif;
  font-size:11px;
  line-height:1.75;
}

.maison2-rsvp-button{
  display:inline-flex;
  align-items:center;
  justify-content:center;
  gap:18px;
  min-height:52px;
  margin-top:28px;
  padding:0 25px;
  border:1px solid #7f6342;
  border-radius:999px;
  color:#fff;
  background:#7f6342;
  box-shadow:0 11px 26px rgba(93,68,42,.13);
  font-family:Inter,system-ui,sans-serif;
  font-size:10px;
  font-weight:700;
  letter-spacing:.08em;
  cursor:pointer;
  transition:
    transform .25s ease,
    background .25s ease,
    box-shadow .25s ease;
}

.maison2-rsvp-button:hover:not(:disabled){
  transform:translateY(-2px);
  background:#715638;
  box-shadow:0 14px 30px rgba(93,68,42,.17);
}

.maison2-rsvp-button:disabled{
  cursor:not-allowed;
  opacity:.50;
}

.maison2-rsvp-button>b{
  font-size:15px;
  font-weight:500;
}

.maison2-rsvp-unavailable{
  display:block;
  margin-top:12px;
  color:#9a8d7b;
  font-family:Inter,system-ui,sans-serif;
  font-size:8px;
  line-height:1.5;
}

.maison2-rsvp-footer{
  display:grid;
  grid-template-columns:1fr auto 1fr;
  align-items:center;
  gap:17px;
  margin-top:52px;
  padding-top:20px;
  border-top:1px solid rgba(151,120,76,.17);
  color:#9b825e;
  font-family:Inter,system-ui,sans-serif;
  font-size:7px;
  font-weight:700;
  letter-spacing:.17em;
  text-transform:uppercase;
}

.maison2-rsvp-footer>span:first-child{
  text-align:right;
}

.maison2-rsvp-footer>span:last-child{
  text-align:left;
}

.maison2-rsvp-footer>b{
  color:#a98a5e;
  font-size:9px;
  font-weight:400;
}

.maison2-root.is-builder-preview .maison2-rsvp{
  cursor:pointer;
}

.maison2-root.is-builder-preview .maison2-rsvp:hover{
  outline:1px solid rgba(168,141,95,.48);
  outline-offset:-1px;
}

#velora-maison-builder-preview[data-selected-section="rsvp"] .maison2-rsvp{
  outline:2px solid rgba(168,141,95,.82)!important;
  outline-offset:-2px!important;
}

.maison2-root.is-builder-preview .maison2-rsvp-button{
  pointer-events:none;
}

.maison2-root.maison2-atmosphere-nocturne .maison2-rsvp{
  background:
    radial-gradient(circle at 50% 0%,rgba(145,112,70,.065),transparent 36%),
    linear-gradient(180deg,#e5dbcc,#efe7dc 52%,#e5dbcd);
}

@media(max-width:900px){
  .maison2-rsvp{
    padding-left:clamp(26px,5vw,52px);
    padding-right:clamp(26px,5vw,52px);
  }

  .maison2-rsvp-frame{
    width:min(690px,100%);
  }

  .maison2-rsvp-heading h2{
    font-size:clamp(50px,8vw,70px);
  }
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-tablet .maison2-rsvp{
  padding:
    96px
    clamp(28px,5vw,50px)
    112px;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-tablet .maison2-rsvp-frame{
  width:min(640px,100%);
  padding:
    70px
    clamp(34px,6vw,60px)
    60px;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-tablet .maison2-rsvp-heading h2{
  font-size:clamp(48px,7vw,64px);
}

@media(max-width:720px){
  .maison2-rsvp{
    padding:88px 18px 108px;
  }

  .maison2-rsvp::before{
    inset:10px;
  }

  .maison2-rsvp-watermark{
    font-size:150px;
    writing-mode:vertical-rl;
    letter-spacing:-.09em;
  }

  .maison2-rsvp-frame{
    width:100%;
    padding:64px 21px 48px;
  }

  .maison2-rsvp-frame::before{
    inset:8px;
  }

  .maison2-rsvp-index{
    top:-55px;
    font-size:116px;
  }

  .maison2-rsvp-overline{
    font-size:7px;
    letter-spacing:.25em;
  }

  .maison2-rsvp-heading h2{
    margin-top:18px;
    font-size:clamp(44px,13vw,61px);
  }

  .maison2-rsvp-divider{
    width:min(220px,76%);
    margin-top:27px;
  }

  .maison2-rsvp-divider>b{
    width:38px;
    height:38px;
    font-size:13px;
  }

  .maison2-rsvp-deadline{
    margin-top:23px;
    font-size:18px;
  }

  .maison2-rsvp-response{
    margin-top:36px;
  }

  .maison2-rsvp-response>p{
    font-size:10px;
  }

  .maison2-rsvp-button{
    width:100%;
    min-height:50px;
    padding:0 20px;
    font-size:9px;
  }

  .maison2-rsvp-footer{
    gap:10px;
    margin-top:42px;
    font-size:6px;
    letter-spacing:.10em;
  }
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-rsvp{
  display:block!important;
  width:100%!important;
  max-width:100%!important;
  padding:88px 18px 108px!important;
  overflow:hidden!important;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-rsvp::before{
  inset:10px;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-rsvp-watermark{
  font-size:150px;
  writing-mode:vertical-rl;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-rsvp-frame{
  width:100%!important;
  max-width:100%!important;
  padding:64px 21px 48px!important;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-rsvp-frame::before{
  inset:8px;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-rsvp-index{
  top:-55px;
  font-size:116px;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-rsvp-overline{
  font-size:7px;
  letter-spacing:.25em;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-rsvp-heading h2{
  max-width:100%!important;
  margin:18px auto 0!important;
  font-size:clamp(44px,13vw,61px)!important;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-rsvp-divider{
  width:min(220px,76%);
  margin-top:27px;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-rsvp-deadline{
  max-width:100%!important;
  margin-top:23px;
  font-size:18px;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-rsvp-response{
  width:100%!important;
  max-width:100%!important;
  margin-top:36px;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-rsvp-button{
  width:100%!important;
  min-height:50px;
  padding:0 20px;
  font-size:9px;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-rsvp-footer{
  gap:10px;
  margin-top:42px;
  font-size:6px;
  letter-spacing:.10em;
}

@media(max-width:390px){
  .maison2-rsvp{
    padding-left:16px;
    padding-right:16px;
  }

  .maison2-rsvp-frame{
    padding-left:17px;
    padding-right:17px;
  }

  .maison2-rsvp-heading h2{
    font-size:43px;
  }
}



/* ==========================================================
   VELORA MAISON STORY REBUILD — CHAPTER VI GUESTBOOK V1
   "Le Livre d’Or" — memory-book editorial chapter.
   PC + tablet + mobile + forced-device parity.
   ========================================================== */

.maison2-guestbook{
  position:relative;
  isolation:isolate;
  overflow:hidden;
  padding:clamp(118px,12vw,186px) clamp(28px,7vw,112px) clamp(112px,12vw,178px);
  color:#eee5d8;
  background:
    radial-gradient(circle at 76% 34%,rgba(173,138,90,.12),transparent 27%),
    linear-gradient(145deg,#26231f 0%,#171614 54%,#211e1a 100%);
  border-top:1px solid rgba(255,255,255,.055);
  border-bottom:1px solid rgba(255,255,255,.055);
}

.maison2-guestbook::before{
  content:"";
  position:absolute;
  inset:0;
  z-index:-2;
  pointer-events:none;
  opacity:.16;
  background-image:
    linear-gradient(rgba(255,255,255,.025) 1px,transparent 1px),
    linear-gradient(90deg,rgba(255,255,255,.018) 1px,transparent 1px);
  background-size:9px 9px;
}

.maison2-guestbook::after{
  content:"";
  position:absolute;
  right:-15%;
  bottom:-38%;
  width:58vw;
  height:58vw;
  z-index:-1;
  pointer-events:none;
  border:1px solid rgba(179,145,98,.11);
  border-radius:50%;
  box-shadow:
    0 0 0 54px rgba(179,145,98,.025),
    0 0 0 108px rgba(179,145,98,.014);
}

.maison2-guestbook-number{
  position:absolute;
  top:clamp(54px,6vw,86px);
  left:clamp(22px,4vw,58px);
  color:rgba(232,215,190,.08);
  font-family:"Cormorant Garamond",Georgia,serif;
  font-size:clamp(110px,15vw,220px);
  font-weight:500;
  line-height:.75;
  pointer-events:none;
  user-select:none;
}

.maison2-guestbook-layout{
  display:grid;
  grid-template-columns:minmax(0,.88fr) minmax(390px,1.12fr);
  align-items:center;
  gap:clamp(56px,7vw,118px);
  width:min(1180px,100%);
  margin:0 auto;
}

.maison2-guestbook-copy{
  position:relative;
  z-index:2;
  max-width:520px;
}

.maison2-guestbook-overline{
  display:block;
  color:#b69a72;
  font-family:Inter,system-ui,sans-serif;
  font-size:9px;
  font-weight:700;
  letter-spacing:.34em;
  text-transform:uppercase;
}

.maison2-guestbook-copy>h2{
  max-width:560px;
  margin:24px 0 0;
  color:#f1e7d9;
  font-family:"Cormorant Garamond",Georgia,serif;
  font-size:clamp(58px,6.8vw,92px);
  font-weight:500;
  line-height:.89;
  letter-spacing:-.045em;
}

.maison2-guestbook-description{
  max-width:465px;
  margin:25px 0 0;
  color:#aaa094;
  font-family:Inter,system-ui,sans-serif;
  font-size:11px;
  line-height:1.9;
}

.maison2-guestbook-rule{
  display:flex;
  align-items:center;
  gap:13px;
  width:min(280px,76%);
  margin-top:30px;
  color:#ae9168;
}

.maison2-guestbook-rule>span{
  flex:1;
  height:1px;
  background:linear-gradient(90deg,rgba(181,150,106,.5),transparent);
}

.maison2-guestbook-rule>b{
  font-size:11px;
  font-weight:400;
}

.maison2-guestbook-state{
  margin-top:39px;
}

.maison2-guestbook-badge{
  display:inline-flex;
  align-items:center;
  min-height:25px;
  padding:0 10px;
  border:1px solid rgba(182,153,112,.32);
  border-radius:999px;
  color:#c6aa82;
  background:rgba(182,153,112,.06);
  font-family:Inter,system-ui,sans-serif;
  font-size:7px;
  font-weight:800;
  letter-spacing:.15em;
}

.maison2-guestbook-state>h3{
  margin:17px 0 0;
  color:#f1e7d9;
  font-family:"Cormorant Garamond",Georgia,serif;
  font-size:clamp(26px,2.7vw,38px);
  font-weight:500;
  line-height:1;
}

.maison2-guestbook-state>p{
  max-width:430px;
  margin:13px 0 0;
  color:#9e958a;
  font-family:Inter,system-ui,sans-serif;
  font-size:10px;
  line-height:1.75;
}

.maison2-guestbook-button{
  display:inline-flex;
  align-items:center;
  justify-content:center;
  gap:17px;
  min-height:48px;
  margin-top:24px;
  padding:0 21px;
  border:1px solid #b39367;
  border-radius:999px;
  color:#191714;
  background:#c2a174;
  box-shadow:0 12px 30px rgba(0,0,0,.16);
  font-family:Inter,system-ui,sans-serif;
  font-size:9px;
  font-weight:800;
  letter-spacing:.07em;
  text-decoration:none;
  transition:transform .24s ease,background .24s ease,box-shadow .24s ease;
}

.maison2-guestbook-button:hover:not(.is-disabled){
  transform:translateY(-2px);
  background:#ccb082;
  box-shadow:0 15px 34px rgba(0,0,0,.21);
}

.maison2-guestbook-button.is-disabled{
  pointer-events:none;
  opacity:.48;
}

.maison2-guestbook-signature{
  display:flex;
  align-items:center;
  gap:14px;
  margin-top:38px;
  color:#81776d;
  font-family:Inter,system-ui,sans-serif;
  font-size:6px;
  font-weight:700;
  letter-spacing:.14em;
  text-transform:uppercase;
}

.maison2-guestbook-signature>b{
  display:grid;
  place-items:center;
  width:31px;
  height:31px;
  border:1px solid rgba(183,153,112,.25);
  border-radius:50%;
  color:#b09369;
  font-family:"Cormorant Garamond",Georgia,serif;
  font-size:10px;
  font-weight:600;
}

.maison2-guestbook-object{
  position:relative;
  min-height:570px;
}

.maison2-guestbook-book{
  position:absolute;
  left:2%;
  top:4%;
  width:min(390px,66%);
  aspect-ratio:.76;
  transform:rotate(-6deg);
  filter:drop-shadow(0 32px 34px rgba(0,0,0,.28));
}

.maison2-guestbook-book-spine{
  position:absolute;
  inset:0 auto 0 0;
  width:14%;
  z-index:2;
  border-radius:8px 0 0 8px;
  background:linear-gradient(90deg,#6e5b43 0%,#927554 35%,#5a4937 100%);
  box-shadow:inset -1px 0 rgba(255,255,255,.11);
}

.maison2-guestbook-book-cover{
  position:absolute;
  inset:0 0 0 11%;
  display:flex;
  flex-direction:column;
  align-items:center;
  justify-content:center;
  padding:42px 30px;
  border:1px solid rgba(218,192,152,.23);
  border-radius:0 9px 9px 0;
  color:#c4aa82;
  background:
    radial-gradient(circle at 55% 25%,rgba(255,255,255,.035),transparent 28%),
    linear-gradient(145deg,#4b4237,#2d2923 68%,#3d362d);
  box-shadow:
    inset 0 0 0 9px rgba(255,255,255,.012),
    inset 0 0 42px rgba(0,0,0,.26);
}

.maison2-guestbook-book-cover::before{
  content:"";
  position:absolute;
  inset:17px;
  border:1px solid rgba(198,169,126,.22);
  pointer-events:none;
}

.maison2-guestbook-book-cover>small{
  font-family:Inter,system-ui,sans-serif;
  font-size:6px;
  font-weight:800;
  letter-spacing:.32em;
}

.maison2-guestbook-book-cover>span{
  margin-top:47px;
  font-family:"Cormorant Garamond",Georgia,serif;
  font-size:27px;
  font-weight:500;
  letter-spacing:.08em;
}

.maison2-guestbook-book-cover>strong{
  margin-top:3px;
  font-family:"Cormorant Garamond",Georgia,serif;
  font-size:54px;
  font-weight:500;
  line-height:.9;
}

.maison2-guestbook-book-cover>b{
  display:grid;
  place-items:center;
  width:62px;
  height:62px;
  margin-top:31px;
  border:1px solid rgba(198,169,126,.35);
  border-radius:50%;
  font-family:"Cormorant Garamond",Georgia,serif;
  font-size:18px;
  font-weight:600;
}

.maison2-guestbook-book-cover>em{
  margin-top:48px;
  font-family:Inter,system-ui,sans-serif;
  font-size:6px;
  font-style:normal;
  font-weight:700;
  letter-spacing:.18em;
}

.maison2-guestbook-qr-card{
  position:absolute;
  right:0;
  bottom:0;
  z-index:3;
  width:min(270px,48%);
  padding:25px 24px 21px;
  border:1px solid rgba(183,153,112,.28);
  color:#2d2923;
  background:#eee6db;
  box-shadow:0 24px 46px rgba(0,0,0,.27);
  transform:rotate(5deg);
}

.maison2-guestbook-qr-index{
  display:block;
  color:#9d815d;
  font-family:Inter,system-ui,sans-serif;
  font-size:7px;
  font-weight:800;
  letter-spacing:.17em;
}

.maison2-guestbook-qr{
  width:100%;
  margin-top:15px;
  padding:10px;
  background:#fff;
  border:1px solid rgba(88,71,51,.10);
}

.maison2-guestbook-qr svg{
  display:block;
  width:100%;
  height:auto;
}

.maison2-guestbook-qr-placeholder{
  width:100%;
  aspect-ratio:1;
  background:linear-gradient(90deg,#e8e2d9 25%,#f5f0e9 37%,#e8e2d9 63%);
  background-size:400% 100%;
  animation:maisonGuestbookQrPulse 1.4s ease infinite;
}

@keyframes maisonGuestbookQrPulse{
  0%{background-position:100% 0}
  100%{background-position:0 0}
}

.maison2-guestbook-qr-label{
  display:block;
  margin-top:15px;
  color:#6e5b43;
  font-family:Inter,system-ui,sans-serif;
  font-size:6px;
  font-weight:900;
  letter-spacing:.14em;
  text-align:center;
}

.maison2-guestbook-qr-card>small{
  display:block;
  margin-top:7px;
  color:#9a8d7c;
  font-family:"Cormorant Garamond",Georgia,serif;
  font-size:11px;
  font-style:italic;
  text-align:center;
}

.maison2-guestbook-footer{
  display:flex;
  align-items:center;
  justify-content:center;
  gap:18px;
  margin-top:72px;
  color:#766d63;
  font-family:Inter,system-ui,sans-serif;
  font-size:6px;
  font-weight:800;
  letter-spacing:.24em;
}

.maison2-guestbook-footer>b{
  color:#a58961;
  font-size:9px;
  font-weight:400;
}

.maison2-guestbook[data-guestbook-state="live"] .maison2-guestbook-badge{
  color:#d0ba91;
  border-color:rgba(211,185,143,.43);
  background:rgba(211,185,143,.095);
}

.maison2-guestbook[data-guestbook-state="after"] .maison2-guestbook-badge{
  color:#9f968b;
  border-color:rgba(170,160,148,.23);
  background:rgba(255,255,255,.025);
}

.maison2-root.is-builder-preview .maison2-guestbook{
  cursor:pointer;
}

.maison2-root.is-builder-preview .maison2-guestbook:hover{
  outline:1px solid rgba(181,149,104,.42);
  outline-offset:-1px;
}

#velora-maison-builder-preview[data-selected-section="guestbook"] .maison2-guestbook{
  outline:2px solid rgba(181,149,104,.78)!important;
  outline-offset:-2px!important;
}

.maison2-root.is-builder-preview .maison2-guestbook-button,
.maison2-root.is-builder-preview .maison2-guestbook-qr{
  pointer-events:none;
}

@media(max-width:980px){
  .maison2-guestbook{
    padding-left:clamp(28px,5vw,54px);
    padding-right:clamp(28px,5vw,54px);
  }

  .maison2-guestbook-layout{
    grid-template-columns:minmax(0,.9fr) minmax(330px,1.1fr);
    gap:44px;
  }

  .maison2-guestbook-object{
    min-height:500px;
  }
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-tablet .maison2-guestbook{
  padding:104px 44px 118px;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-tablet .maison2-guestbook-layout{
  grid-template-columns:1fr;
  gap:58px;
  width:min(680px,100%);
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-tablet .maison2-guestbook-copy{
  max-width:590px;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-tablet .maison2-guestbook-object{
  width:min(590px,100%);
  min-height:510px;
  margin:0 auto;
}

@media(max-width:720px){
  .maison2-guestbook{
    padding:88px 18px 104px;
  }

  .maison2-guestbook::after{
    right:-65%;
    bottom:-10%;
    width:150vw;
    height:150vw;
  }

  .maison2-guestbook-number{
    top:42px;
    left:14px;
    font-size:104px;
  }

  .maison2-guestbook-layout{
    display:block;
    width:100%;
  }

  .maison2-guestbook-copy{
    max-width:100%;
  }

  .maison2-guestbook-overline{
    font-size:7px;
    letter-spacing:.27em;
  }

  .maison2-guestbook-copy>h2{
    max-width:100%;
    margin-top:18px;
    font-size:clamp(47px,14vw,64px);
  }

  .maison2-guestbook-description{
    margin-top:21px;
    font-size:10px;
    line-height:1.8;
  }

  .maison2-guestbook-rule{
    margin-top:25px;
  }

  .maison2-guestbook-state{
    margin-top:32px;
  }

  .maison2-guestbook-state>h3{
    font-size:29px;
  }

  .maison2-guestbook-button{
    width:100%;
    min-height:49px;
  }

  .maison2-guestbook-signature{
    flex-wrap:wrap;
    margin-top:31px;
  }

  .maison2-guestbook-object{
    min-height:500px;
    margin-top:61px;
  }

  .maison2-guestbook-book{
    left:0;
    top:0;
    width:76%;
  }

  .maison2-guestbook-book-cover{
    padding:28px 18px;
  }

  .maison2-guestbook-book-cover>span{
    margin-top:32px;
    font-size:22px;
  }

  .maison2-guestbook-book-cover>strong{
    font-size:43px;
  }

  .maison2-guestbook-book-cover>b{
    width:52px;
    height:52px;
    margin-top:24px;
  }

  .maison2-guestbook-book-cover>em{
    margin-top:34px;
  }

  .maison2-guestbook-qr-card{
    right:1%;
    width:47%;
    padding:17px 15px 15px;
  }

  .maison2-guestbook-qr{
    margin-top:10px;
    padding:7px;
  }

  .maison2-guestbook-qr-label{
    margin-top:10px;
    font-size:5px;
    line-height:1.5;
  }

  .maison2-guestbook-qr-card>small{
    font-size:9px;
  }

  .maison2-guestbook-footer{
    gap:12px;
    margin-top:54px;
    font-size:5px;
    letter-spacing:.15em;
  }
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-guestbook{
  display:block!important;
  width:100%!important;
  max-width:100%!important;
  padding:88px 18px 104px!important;
  overflow:hidden!important;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-guestbook-layout{
  display:block!important;
  width:100%!important;
  max-width:100%!important;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-guestbook-copy{
  width:100%!important;
  max-width:100%!important;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-guestbook-copy>h2{
  max-width:100%!important;
  font-size:clamp(47px,14vw,64px)!important;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-guestbook-description{
  max-width:100%!important;
  font-size:10px;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-guestbook-button{
  width:100%!important;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-guestbook-object{
  width:100%!important;
  max-width:100%!important;
  min-height:500px;
  margin-top:61px;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-guestbook-book{
  left:0;
  top:0;
  width:76%;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-guestbook-qr-card{
  right:1%;
  width:47%;
}

@media(max-width:390px){
  .maison2-guestbook{
    padding-left:16px;
    padding-right:16px;
  }

  .maison2-guestbook-copy>h2{
    font-size:45px;
  }

  .maison2-guestbook-object{
    min-height:465px;
  }

  .maison2-guestbook-book{
    width:79%;
  }

  .maison2-guestbook-qr-card{
    width:49%;
  }
}



/* ==========================================================
   VELORA MAISON STORY REBUILD — FINALE V1
   Native Extras + Epilogue. No Classic visual handoff.
   ========================================================== */

.maison2-extras{position:relative}

.maison2-extra{
  position:relative;
  isolation:isolate;
  overflow:hidden;
  padding:clamp(108px,11vw,170px) clamp(28px,7vw,112px) clamp(104px,11vw,164px);
  color:#342d25;
  background:
    radial-gradient(circle at 12% 12%,rgba(166,130,82,.07),transparent 26%),
    linear-gradient(180deg,#f7f1e8,#eee4d7);
  border-top:1px solid rgba(138,106,66,.14);
}

.maison2-extra:nth-child(even){
  background:
    radial-gradient(circle at 85% 20%,rgba(166,130,82,.065),transparent 26%),
    linear-gradient(180deg,#eee4d7,#f7f1e8);
}

.maison2-extra::before{
  content:"";
  position:absolute;
  inset:18px;
  pointer-events:none;
  border:1px solid rgba(147,115,74,.13);
}

.maison2-extra-index{
  position:absolute;
  top:35px;
  right:clamp(28px,5vw,70px);
  color:rgba(132,99,59,.09);
  font-family:"Cormorant Garamond",Georgia,serif;
  font-size:clamp(100px,14vw,200px);
  font-weight:500;
  line-height:.8;
}

.maison2-extra-heading{
  position:relative;
  z-index:2;
  width:min(760px,100%);
  margin:0 auto;
  text-align:center;
}

.maison2-extra-overline{
  display:block;
  color:#9b7d55;
  font-family:Inter,system-ui,sans-serif;
  font-size:8px;
  font-weight:800;
  letter-spacing:.32em;
}

.maison2-extra-heading>h2{
  margin:20px 0 0;
  color:#342d25;
  font-family:"Cormorant Garamond",Georgia,serif;
  font-size:clamp(50px,6vw,82px);
  font-weight:500;
  line-height:.93;
  letter-spacing:-.04em;
}

.maison2-extra-heading>p{
  width:min(520px,100%);
  margin:21px auto 0;
  color:#7e7061;
  font-family:Inter,system-ui,sans-serif;
  font-size:10px;
  line-height:1.85;
}

.maison2-extra-content{
  position:relative;
  z-index:2;
  width:min(840px,100%);
  margin:48px auto 0;
}

.maison2-extra-countdown{
  display:grid;
  grid-template-columns:repeat(3,1fr);
  gap:14px;
  width:min(640px,100%);
  margin:0 auto;
}

.maison2-extra-time{
  padding:28px 14px 24px;
  text-align:center;
  border:1px solid rgba(141,108,67,.22);
  background:rgba(255,252,247,.48);
}

.maison2-extra-time>b{
  display:block;
  color:#3b3329;
  font-family:"Cormorant Garamond",Georgia,serif;
  font-size:clamp(44px,5vw,66px);
  font-weight:500;
  line-height:.9;
}

.maison2-extra-time>span{
  display:block;
  margin-top:11px;
  color:#9b7c54;
  font-size:7px;
  font-weight:800;
  letter-spacing:.22em;
}

.maison2-extra-dresscode{
  width:min(620px,100%);
  margin:0 auto;
  text-align:center;
}

.maison2-extra-dresscode>span{
  color:#9c805b;
  font-size:7px;
  font-weight:800;
  letter-spacing:.22em;
}

.maison2-extra-dresscode>div{
  display:flex;
  flex-wrap:wrap;
  justify-content:center;
  gap:18px;
  margin-top:26px;
}

.maison2-extra-dresscode i{
  width:62px;
  height:62px;
  border:7px solid rgba(255,255,255,.75);
  border-radius:50%;
  box-shadow:
    0 0 0 1px rgba(81,63,42,.14),
    0 10px 25px rgba(72,53,34,.10);
}

.maison2-extra-card{
  width:min(560px,100%);
  margin:0 auto;
  padding:37px 39px;
  text-align:left;
  border:1px solid rgba(140,108,68,.20);
  background:rgba(255,252,247,.55);
}

.maison2-extra-card>h3{
  margin:12px 0 0;
  color:#382f27;
  font-family:"Cormorant Garamond",Georgia,serif;
  font-size:34px;
  font-weight:500;
}

.maison2-extra-card>p{
  margin:10px 0 0;
  color:#7f7162;
  font-size:10px;
  line-height:1.75;
}

.maison2-extra-routes,
.maison2-extra-faq{
  display:grid;
  gap:12px;
  width:min(680px,100%);
  margin:0 auto;
}

.maison2-extra-route,
.maison2-extra-faq>article{
  display:grid;
  grid-template-columns:48px minmax(0,1fr);
  gap:19px;
  align-items:start;
  padding:23px 25px;
  border:1px solid rgba(141,109,69,.18);
  background:rgba(255,252,247,.45);
}

.maison2-extra-route>span,
.maison2-extra-faq>article>span{
  display:grid;
  place-items:center;
  width:38px;
  height:38px;
  border:1px solid rgba(151,119,77,.25);
  border-radius:50%;
  color:#987a53;
  font-size:7px;
  font-weight:800;
}

.maison2-extra-route h3,
.maison2-extra-faq h3{
  margin:0;
  color:#3b3229;
  font-family:"Cormorant Garamond",Georgia,serif;
  font-size:24px;
  font-weight:500;
}

.maison2-extra-route p,
.maison2-extra-faq p{
  margin:7px 0 0;
  color:#827365;
  font-size:9px;
  line-height:1.7;
}

.maison2-extra-video{
  overflow:hidden;
  width:min(760px,100%);
  aspect-ratio:16/9;
  margin:0 auto;
  border:1px solid rgba(177,144,99,.23);
  background:#171512;
  box-shadow:0 22px 54px rgba(70,50,30,.13);
}

.maison2-extra-video iframe{
  width:100%;
  height:100%;
  border:0;
}

.maison2-extra-video>div{
  display:grid;
  place-items:center;
  align-content:center;
  width:100%;
  height:100%;
  color:#d1b68e;
}

.maison2-extra-video>div>span{
  display:grid;
  place-items:center;
  width:72px;
  height:72px;
  border:1px solid rgba(209,182,142,.38);
  border-radius:50%;
  font-size:8px;
  font-weight:800;
  letter-spacing:.15em;
}

.maison2-extra-video>div>small{
  margin-top:14px;
  color:#82786b;
  font-size:8px;
}

.maison2-extra-quote{
  width:min(720px,100%);
  margin:0 auto;
  text-align:center;
}

.maison2-extra-quote>span{
  display:block;
  height:62px;
  color:rgba(142,108,65,.18);
  font-family:"Cormorant Garamond",Georgia,serif;
  font-size:130px;
  line-height:.65;
}

.maison2-extra-quote>p{
  margin:16px 0 0;
  color:#3a3128;
  font-family:"Cormorant Garamond",Georgia,serif;
  font-size:clamp(30px,4vw,51px);
  font-weight:500;
  font-style:italic;
  line-height:1.08;
}

.maison2-extra-quote>cite{
  display:block;
  margin-top:21px;
  color:#957752;
  font-size:8px;
  font-style:normal;
  font-weight:800;
  letter-spacing:.16em;
  text-transform:uppercase;
}

.maison2-extra-contacts{
  display:grid;
  grid-template-columns:repeat(2,minmax(0,1fr));
  gap:13px;
  width:min(680px,100%);
  margin:0 auto;
}

.maison2-extra-contacts>a{
  display:grid;
  grid-template-columns:42px minmax(0,1fr);
  gap:16px;
  align-items:center;
  padding:22px;
  color:#3c332a;
  text-decoration:none;
  border:1px solid rgba(141,109,69,.19);
  background:rgba(255,252,247,.49);
}

.maison2-extra-contacts h3{
  margin:0;
  font-family:"Cormorant Garamond",Georgia,serif;
  font-size:24px;
  font-weight:500;
}

.maison2-extra-contacts p{
  margin:4px 0 0;
  color:#827365;
  font-size:9px;
}

.maison2-extra-footer{
  display:flex;
  align-items:center;
  justify-content:center;
  gap:16px;
  margin-top:58px;
  color:#9a8977;
  font-size:6px;
  font-weight:800;
  letter-spacing:.16em;
  text-transform:uppercase;
}

.maison2-finale{
  position:relative;
  isolation:isolate;
  overflow:hidden;
  min-height:min(920px,100svh);
  display:flex;
  flex-direction:column;
  align-items:center;
  justify-content:center;
  padding:clamp(120px,13vw,200px) clamp(24px,7vw,100px) 0;
  color:#efe4d4;
  text-align:center;
  background:
    radial-gradient(circle at 50% 35%,rgba(181,145,94,.13),transparent 27%),
    linear-gradient(155deg,#2a2621,#151412 59%,#201c18);
}

.maison2-finale::before{
  content:"";
  position:absolute;
  inset:22px;
  z-index:-1;
  border:1px solid rgba(196,164,117,.14);
  pointer-events:none;
}

.maison2-finale-word{
  position:absolute;
  left:50%;
  top:49%;
  z-index:-1;
  color:rgba(226,203,169,.035);
  font-family:"Cormorant Garamond",Georgia,serif;
  font-size:clamp(150px,27vw,420px);
  font-weight:500;
  letter-spacing:-.08em;
  line-height:.7;
  transform:translate(-50%,-50%);
  white-space:nowrap;
}

.maison2-finale-inner{
  position:relative;
  z-index:2;
  width:min(720px,100%);
  margin:auto 0;
}

.maison2-finale-overline{
  color:#b99a70;
  font-size:8px;
  font-weight:800;
  letter-spacing:.35em;
}

.maison2-finale-seal{
  display:grid;
  place-items:center;
  width:92px;
  height:92px;
  margin:32px auto 0;
  border:1px solid rgba(193,160,115,.34);
  border-radius:50%;
}

.maison2-finale-seal>span{
  display:grid;
  place-items:center;
  width:66px;
  height:66px;
  border:1px solid rgba(193,160,115,.20);
  border-radius:50%;
  color:#c4a579;
  font-family:"Cormorant Garamond",Georgia,serif;
  font-size:24px;
  font-weight:600;
}

.maison2-finale-inner>h2{
  margin:35px 0 0;
  color:#f3e8d8;
  font-family:"Cormorant Garamond",Georgia,serif;
  font-size:clamp(58px,7vw,98px);
  font-weight:500;
  line-height:.88;
  letter-spacing:-.045em;
}

.maison2-finale-date{
  margin:22px 0 0;
  color:#ac9d8a;
  font-size:8px;
  font-weight:800;
  letter-spacing:.21em;
  text-transform:uppercase;
}

.maison2-finale-rule{
  display:grid;
  grid-template-columns:1fr auto 1fr;
  align-items:center;
  gap:15px;
  width:min(280px,70%);
  margin:32px auto 0;
}

.maison2-finale-rule>span{
  height:1px;
  background:linear-gradient(90deg,transparent,rgba(184,151,106,.38));
}

.maison2-finale-rule>span:last-child{
  background:linear-gradient(90deg,rgba(184,151,106,.38),transparent);
}

.maison2-finale-copy{
  width:min(440px,100%);
  margin:31px auto 0;
  color:#9d9285;
  font-family:"Cormorant Garamond",Georgia,serif;
  font-size:clamp(18px,2vw,23px);
  font-style:italic;
  line-height:1.55;
}

.maison2-finale-signature{
  display:block;
  margin-top:33px;
  color:#b59870;
  font-family:"Cormorant Garamond",Georgia,serif;
  font-size:20px;
  font-style:italic;
}

.maison2-branding{
  position:relative;
  z-index:2;
  width:100%;
  margin-top:auto;
  padding:27px 20px 30px;
  border-top:1px solid rgba(255,255,255,.055);
  color:#756d64;
}

.maison2-branding>span{
  font-size:6px;
  font-weight:800;
  letter-spacing:.19em;
}

.maison2-branding>b{
  margin-left:9px;
  color:#d8c5aa;
  font-family:"Cormorant Garamond",Georgia,serif;
  font-size:18px;
  font-weight:600;
}

.maison2-branding i{
  color:#b18c5d;
  font-style:normal;
}

.maison2-root.is-builder-preview .maison2-extra-video iframe,
.maison2-root.is-builder-preview .maison2-extra-contacts a{
  pointer-events:none;
}

@media(max-width:900px){
  .maison2-extra{
    padding-left:40px;
    padding-right:40px;
  }

  .maison2-finale{
    min-height:820px;
  }
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-tablet .maison2-extra{
  padding:96px 42px 106px;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-tablet .maison2-finale{
  min-height:820px;
  padding-left:42px;
  padding-right:42px;
}

@media(max-width:720px){
  .maison2-extra{
    padding:84px 18px 94px;
  }

  .maison2-extra::before{
    inset:10px;
  }

  .maison2-extra-index{
    top:28px;
    right:13px;
    font-size:94px;
  }

  .maison2-extra-heading>h2{
    margin-top:17px;
    font-size:clamp(44px,13vw,59px);
  }

  .maison2-extra-heading>p{
    margin-top:18px;
    font-size:9px;
  }

  .maison2-extra-content{
    margin-top:37px;
  }

  .maison2-extra-countdown{
    gap:7px;
  }

  .maison2-extra-time{
    padding:20px 7px 18px;
  }

  .maison2-extra-time>b{
    font-size:38px;
  }

  .maison2-extra-time>span{
    font-size:5px;
    letter-spacing:.13em;
  }

  .maison2-extra-dresscode i{
    width:49px;
    height:49px;
    border-width:5px;
  }

  .maison2-extra-card{
    padding:27px 23px;
  }

  .maison2-extra-route,
  .maison2-extra-faq>article{
    grid-template-columns:38px minmax(0,1fr);
    gap:13px;
    padding:18px 16px;
  }

  .maison2-extra-contacts{
    grid-template-columns:1fr;
  }

  .maison2-extra-quote>p{
    font-size:32px;
  }

  .maison2-finale{
    min-height:760px;
    padding:94px 18px 0;
  }

  .maison2-finale::before{
    inset:10px;
  }

  .maison2-finale-word{
    font-size:145px;
    writing-mode:vertical-rl;
  }

  .maison2-finale-seal{
    width:80px;
    height:80px;
  }

  .maison2-finale-seal>span{
    width:58px;
    height:58px;
    font-size:21px;
  }

  .maison2-finale-inner>h2{
    font-size:clamp(50px,15vw,68px);
  }

  .maison2-finale-copy{
    font-size:18px;
  }
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-extra{
  display:block!important;
  width:100%!important;
  max-width:100%!important;
  padding:84px 18px 94px!important;
  overflow:hidden!important;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-extra-heading,
.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-extra-content{
  width:100%!important;
  max-width:100%!important;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-extra-contacts{
  grid-template-columns:1fr!important;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-finale{
  width:100%!important;
  max-width:100%!important;
  min-height:760px;
  padding:94px 18px 0!important;
  overflow:hidden!important;
}

@media(max-width:390px){
  .maison2-extra{
    padding-left:16px;
    padding-right:16px;
  }

  .maison2-extra-heading>h2{
    font-size:42px;
  }

  .maison2-extra-time>b{
    font-size:34px;
  }

  .maison2-finale-inner>h2{
    font-size:48px;
  }
}



/* ==========================================================
   VELORA MAISON EXTRAS POLISH V2
   Editorial parity for optional chapters.
   Transport / Dress Code / Accommodation / FAQ / Video
   are integrated into the Maison narrative system.
   ========================================================== */

/* ---------- Shared editorial language ---------- */

.maison2-extra{
  background:
    radial-gradient(circle at 82% 18%,rgba(151,116,72,.055),transparent 24%),
    linear-gradient(180deg,#f4ecdf 0%,#f7f0e6 52%,#f1e7d9 100%);
  border-top:1px solid rgba(120,91,55,.10);
  border-bottom:1px solid rgba(120,91,55,.08);
}

.maison2-extra:nth-child(even){
  background:
    radial-gradient(circle at 16% 78%,rgba(151,116,72,.045),transparent 26%),
    linear-gradient(180deg,#f5eee3 0%,#efe4d5 100%);
}

.maison2-extra::before{
  inset:clamp(18px,2.2vw,30px);
  border-color:rgba(132,99,59,.10);
}

.maison2-extra-heading{
  text-align:left;
}

.maison2-extra-heading>h2{
  max-width:640px;
  font-size:clamp(56px,6.3vw,88px);
  line-height:.9;
}

.maison2-extra-heading>p{
  width:min(470px,100%);
  margin-left:0;
  margin-right:0;
  font-size:10px;
  line-height:1.8;
}

.maison2-extra-overline{
  color:#92734e;
  letter-spacing:.28em;
}

.maison2-extra-content{
  margin-top:34px;
}

.maison2-extra-footer{
  margin-top:52px;
  opacity:.84;
}

/* ---------- Desktop: editorial split chapters ---------- */

@media(min-width:981px){
  .maison2-extra-countdown,
  .maison2-extra-dresscode,
  .maison2-extra-accommodation,
  .maison2-extra-transport,
  .maison2-extra-faq{
    display:grid;
    grid-template-columns:minmax(280px,.78fr) minmax(0,1.22fr);
    grid-template-areas:
      "heading content"
      "footer footer";
    column-gap:clamp(64px,7vw,116px);
    align-items:center;
    min-height:660px;
  }

  .maison2-extra-countdown .maison2-extra-heading,
  .maison2-extra-dresscode .maison2-extra-heading,
  .maison2-extra-accommodation .maison2-extra-heading,
  .maison2-extra-transport .maison2-extra-heading,
  .maison2-extra-faq .maison2-extra-heading{
    grid-area:heading;
    width:100%;
    margin:0;
  }

  .maison2-extra-countdown .maison2-extra-content,
  .maison2-extra-dresscode .maison2-extra-content,
  .maison2-extra-accommodation .maison2-extra-content,
  .maison2-extra-transport .maison2-extra-content,
  .maison2-extra-faq .maison2-extra-content{
    grid-area:content;
    width:100%;
    margin:0;
  }

  .maison2-extra-countdown .maison2-extra-footer,
  .maison2-extra-dresscode .maison2-extra-footer,
  .maison2-extra-accommodation .maison2-extra-footer,
  .maison2-extra-transport .maison2-extra-footer,
  .maison2-extra-faq .maison2-extra-footer{
    grid-area:footer;
    width:100%;
  }
}

/* ---------- Countdown ---------- */

.maison2-extra-countdown .maison2-extra-countdown{
  width:100%;
  gap:0;
  border-top:1px solid rgba(130,98,59,.20);
  border-bottom:1px solid rgba(130,98,59,.20);
}

.maison2-extra-countdown .maison2-extra-time{
  position:relative;
  padding:34px 16px 30px;
  border:0;
  border-right:1px solid rgba(130,98,59,.18);
  background:transparent;
}

.maison2-extra-countdown .maison2-extra-time:last-child{
  border-right:0;
}

.maison2-extra-countdown .maison2-extra-time>b{
  font-size:clamp(52px,5.5vw,76px);
}

.maison2-extra-countdown .maison2-extra-time>span{
  margin-top:14px;
  color:#866844;
}

/* ---------- Dress Code ---------- */

.maison2-extra-dresscode .maison2-extra-dresscode{
  width:100%;
  padding:40px 36px;
  text-align:left;
  border-top:1px solid rgba(130,98,59,.18);
  border-bottom:1px solid rgba(130,98,59,.18);
}

.maison2-extra-dresscode .maison2-extra-dresscode>span{
  display:block;
  margin-bottom:30px;
  color:#8f7049;
  font-size:7px;
  letter-spacing:.28em;
}

.maison2-extra-dresscode .maison2-extra-dresscode>div{
  justify-content:flex-start;
  gap:20px;
  margin-top:0;
}

.maison2-extra-dresscode .maison2-extra-dresscode i{
  width:72px;
  height:72px;
  border:8px solid rgba(255,252,247,.86);
  box-shadow:
    0 0 0 1px rgba(99,74,44,.14),
    0 14px 30px rgba(80,58,34,.09);
}

/* ---------- Accommodation ---------- */

.maison2-extra-accommodation .maison2-extra-card{
  position:relative;
  width:100%;
  margin:0;
  padding:46px 46px 42px;
  border:1px solid rgba(129,96,57,.18);
  background:
    linear-gradient(135deg,rgba(255,253,249,.62),rgba(246,237,225,.62));
  box-shadow:0 24px 54px rgba(88,62,34,.055);
}

.maison2-extra-accommodation .maison2-extra-card::before{
  content:"";
  position:absolute;
  inset:12px;
  border:1px solid rgba(141,108,68,.10);
  pointer-events:none;
}

.maison2-extra-accommodation .maison2-extra-card>small{
  display:block;
  color:#987750;
  font-size:7px;
  letter-spacing:.28em;
}

.maison2-extra-accommodation .maison2-extra-card>h3{
  max-width:440px;
  margin-top:22px;
  font-size:clamp(38px,4.2vw,56px);
  line-height:.95;
}

.maison2-extra-accommodation .maison2-extra-card>p{
  max-width:440px;
  margin-top:18px;
  font-size:10px;
  line-height:1.8;
}

/* ---------- Transport ---------- */

.maison2-extra-transport .maison2-extra-routes{
  width:100%;
  gap:0;
  border-top:1px solid rgba(129,96,57,.22);
}

.maison2-extra-transport .maison2-extra-route{
  grid-template-columns:56px minmax(0,1fr);
  gap:22px;
  padding:30px 0;
  border:0;
  border-bottom:1px solid rgba(129,96,57,.20);
  background:transparent;
}

.maison2-extra-transport .maison2-extra-route>span{
  width:42px;
  height:42px;
  border-color:rgba(137,103,61,.24);
  background:rgba(255,252,247,.24);
}

.maison2-extra-transport .maison2-extra-route h3{
  font-size:clamp(28px,3.2vw,40px);
  line-height:1;
}

.maison2-extra-transport .maison2-extra-route p{
  margin-top:9px;
  font-size:9px;
}

/* ---------- FAQ ---------- */

.maison2-extra-faq .maison2-extra-faq{
  width:100%;
  gap:0;
  border-top:1px solid rgba(129,96,57,.22);
}

.maison2-extra-faq .maison2-extra-faq>article{
  grid-template-columns:50px minmax(0,1fr);
  gap:22px;
  padding:27px 0 28px;
  border:0;
  border-bottom:1px solid rgba(129,96,57,.19);
  background:transparent;
}

.maison2-extra-faq .maison2-extra-faq>article>span{
  width:38px;
  height:38px;
  background:rgba(255,252,247,.22);
}

.maison2-extra-faq .maison2-extra-faq h3{
  font-size:clamp(25px,3vw,36px);
  line-height:1.05;
}

.maison2-extra-faq .maison2-extra-faq p{
  max-width:520px;
  margin-top:10px;
  font-size:9px;
  line-height:1.75;
}

/* ---------- Video: cinematic chapter ---------- */

.maison2-extra-video{
  padding-bottom:clamp(120px,11vw,170px);
  background:
    radial-gradient(circle at 82% 16%,rgba(151,116,72,.055),transparent 24%),
    linear-gradient(180deg,#f3ebdf 0%,#f7f0e7 100%);
}

.maison2-extra-video .maison2-extra-heading{
  width:min(980px,100%);
  margin-left:auto;
  margin-right:auto;
}

.maison2-extra-video .maison2-extra-heading>h2{
  max-width:none;
}

.maison2-extra-video .maison2-extra-content{
  width:min(980px,100%);
  margin:48px auto 0;
}

.maison2-extra-video .maison2-extra-video{
  position:relative;
  width:100%;
  max-width:none;
  aspect-ratio:16 / 9;
  margin:0;
  padding:12px;
  overflow:hidden;
  border:1px solid rgba(126,94,56,.20);
  background:#e9dfd1;
  box-shadow:
    0 28px 70px rgba(70,49,27,.12),
    0 0 0 1px rgba(255,255,255,.35) inset;
}

.maison2-extra-video .maison2-extra-video::before{
  content:"";
  position:absolute;
  inset:12px;
  z-index:0;
  background:#171512;
  pointer-events:none;
}

.maison2-extra-video .maison2-extra-video iframe,
.maison2-extra-video .maison2-extra-video>div{
  position:relative;
  z-index:1;
  display:block;
  width:100%;
  height:100%;
  aspect-ratio:16 / 9;
  border:0;
  background:#171512;
}

.maison2-extra-video .maison2-extra-footer{
  width:min(980px,100%);
  margin:48px auto 0;
}

.maison2-extra-video + .maison2-finale{
  border-top:1px solid rgba(209,184,148,.22);
}

/* ---------- Quote remains an intentional interlude ---------- */

.maison2-extra-quote .maison2-extra-heading{
  text-align:center;
}

.maison2-extra-quote .maison2-extra-heading>p{
  margin-left:auto;
  margin-right:auto;
}

.maison2-extra-quote .maison2-extra-content{
  margin-top:42px;
}

/* ==========================================================
   TABLET — native + Final Preview forced device
   ========================================================== */

@media(min-width:721px) and (max-width:980px){
  .maison2-extra{
    padding:96px 48px 112px;
  }

  .maison2-extra-heading{
    width:min(610px,100%);
    margin:0 auto;
  }

  .maison2-extra-heading>h2{
    font-size:clamp(54px,8vw,72px);
  }

  .maison2-extra-content{
    width:min(610px,100%);
    margin:42px auto 0;
  }

  .maison2-extra-footer{
    width:min(610px,100%);
    margin-left:auto;
    margin-right:auto;
  }

  .maison2-extra-transport .maison2-extra-route,
  .maison2-extra-faq .maison2-extra-faq>article{
    padding-top:26px;
    padding-bottom:26px;
  }

  .maison2-extra-video .maison2-extra-content{
    width:min(680px,100%);
    margin-top:44px;
  }

  .maison2-extra-video .maison2-extra-video{
    padding:10px;
  }
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-tablet .maison2-extra{
  padding:96px 48px 112px!important;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-tablet .maison2-extra-heading{
  width:min(610px,100%)!important;
  margin-left:auto!important;
  margin-right:auto!important;
  text-align:left!important;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-tablet .maison2-extra-content,
.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-tablet .maison2-extra-footer{
  width:min(610px,100%)!important;
  margin-left:auto!important;
  margin-right:auto!important;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-tablet .maison2-extra-content{
  margin-top:42px!important;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-tablet .maison2-extra-video .maison2-extra-content{
  width:min(680px,100%)!important;
  margin-top:44px!important;
}

/* ==========================================================
   MOBILE — compact editorial flow + safe video frame
   ========================================================== */

@media(max-width:720px){
  .maison2-extra{
    padding:82px 20px 92px;
  }

  .maison2-extra::before{
    inset:10px;
  }

  .maison2-extra-heading{
    width:100%;
    margin:0;
    text-align:left;
  }

  .maison2-extra-heading>h2{
    max-width:100%;
    margin-top:16px;
    font-size:clamp(43px,13vw,58px);
    line-height:.92;
  }

  .maison2-extra-heading>p{
    max-width:100%;
    margin-top:17px;
    font-size:9px;
  }

  .maison2-extra-content{
    width:100%;
    margin:34px 0 0;
  }

  .maison2-extra-dresscode .maison2-extra-dresscode{
    padding:28px 0 4px;
    border-left:0;
    border-right:0;
  }

  .maison2-extra-dresscode .maison2-extra-dresscode>div{
    gap:14px;
  }

  .maison2-extra-dresscode .maison2-extra-dresscode i{
    width:54px;
    height:54px;
    border-width:6px;
  }

  .maison2-extra-accommodation .maison2-extra-card{
    padding:32px 26px 30px;
  }

  .maison2-extra-accommodation .maison2-extra-card>h3{
    font-size:38px;
  }

  .maison2-extra-transport .maison2-extra-route,
  .maison2-extra-faq .maison2-extra-faq>article{
    grid-template-columns:42px minmax(0,1fr);
    gap:14px;
    padding:22px 0;
  }

  .maison2-extra-transport .maison2-extra-route>span,
  .maison2-extra-faq .maison2-extra-faq>article>span{
    width:34px;
    height:34px;
  }

  .maison2-extra-transport .maison2-extra-route h3,
  .maison2-extra-faq .maison2-extra-faq h3{
    font-size:25px;
  }

  .maison2-extra-video{
    padding-bottom:96px;
  }

  .maison2-extra-video .maison2-extra-content{
    margin-top:36px;
  }

  .maison2-extra-video .maison2-extra-video{
    width:100%;
    aspect-ratio:16 / 9;
    padding:6px;
    box-shadow:0 18px 44px rgba(70,49,27,.11);
  }

  .maison2-extra-video .maison2-extra-video::before{
    inset:6px;
  }

  .maison2-extra-video .maison2-extra-video iframe,
  .maison2-extra-video .maison2-extra-video>div{
    width:100%!important;
    height:100%!important;
    min-height:0!important;
    aspect-ratio:16 / 9!important;
  }

  .maison2-extra-video .maison2-extra-footer{
    margin-top:34px;
  }

  .maison2-extra-quote .maison2-extra-heading{
    text-align:center;
  }
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-extra{
  padding:82px 20px 92px!important;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-extra-heading{
  width:100%!important;
  max-width:100%!important;
  margin:0!important;
  text-align:left!important;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-extra-content{
  width:100%!important;
  max-width:100%!important;
  margin:34px 0 0!important;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-extra-video{
  padding-bottom:96px!important;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-extra-video .maison2-extra-content{
  margin-top:36px!important;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-extra-video .maison2-extra-video{
  display:block!important;
  width:100%!important;
  max-width:100%!important;
  height:auto!important;
  min-height:0!important;
  aspect-ratio:16 / 9!important;
  padding:6px!important;
  overflow:hidden!important;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-extra-video .maison2-extra-video iframe,
.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-extra-video .maison2-extra-video>div{
  display:block!important;
  width:100%!important;
  max-width:100%!important;
  height:100%!important;
  min-height:0!important;
  aspect-ratio:16 / 9!important;
  margin:0!important;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-extra-quote .maison2-extra-heading{
  text-align:center!important;
}

@media(max-width:390px){
  .maison2-extra{
    padding-left:16px;
    padding-right:16px;
  }

  .maison2-extra-dresscode .maison2-extra-dresscode i{
    width:48px;
    height:48px;
  }

  .maison2-extra-video .maison2-extra-video{
    padding:5px;
  }

  .maison2-extra-video .maison2-extra-video::before{
    inset:5px;
  }
}



/* ==========================================================
   VELORA MAISON EXTRAS STRUCTURAL FIX V3

   IMPORTANT:
   Outer section and inner content no longer share the same
   class names. This removes selector collisions that caused:
   - giant whitespace on desktop/tablet
   - FAQ/Transport layout drift
   - Dress Code palette separation
   - broken Video sizing/merging with Épilogue
   - Quote/Contacts inheriting outer-section geometry
   ========================================================== */

/* ---------- Reset outer optional chapters ---------- */

.maison2-extra.maison2-extra-countdown,
.maison2-extra.maison2-extra-dresscode,
.maison2-extra.maison2-extra-accommodation,
.maison2-extra.maison2-extra-transport,
.maison2-extra.maison2-extra-faq,
.maison2-extra.maison2-extra-video,
.maison2-extra.maison2-extra-quote,
.maison2-extra.maison2-extra-contacts{
  display:block;
  width:100%;
  max-width:none;
  min-height:0;
  height:auto;
  margin:0;
  aspect-ratio:auto;
  text-align:initial;
  overflow:hidden;
}

/* ---------- Countdown inner ---------- */

.maison2-extra-countdown-grid{
  display:grid;
  grid-template-columns:repeat(3,minmax(0,1fr));
  width:100%;
  max-width:680px;
  margin:0;
  border-top:1px solid rgba(130,98,59,.20);
  border-bottom:1px solid rgba(130,98,59,.20);
}

.maison2-extra-countdown-grid .maison2-extra-time{
  padding:34px 14px 30px;
  border:0;
  border-right:1px solid rgba(130,98,59,.18);
  background:transparent;
}

.maison2-extra-countdown-grid .maison2-extra-time:last-child{
  border-right:0;
}

/* ---------- Dress Code inner ---------- */

.maison2-extra-dresscode-palette{
  width:100%;
  max-width:680px;
  margin:0;
  padding:38px 0 10px;
  text-align:left;
  border-top:1px solid rgba(130,98,59,.18);
  border-bottom:1px solid rgba(130,98,59,.18);
}

.maison2-extra-dresscode-palette>span{
  display:block;
  color:#8f7049;
  font-size:7px;
  font-weight:800;
  letter-spacing:.28em;
}

.maison2-extra-dresscode-palette>div{
  display:flex;
  flex-wrap:wrap;
  justify-content:flex-start;
  gap:18px;
  margin-top:28px;
  padding-bottom:28px;
}

.maison2-extra-dresscode-palette i{
  display:block;
  width:70px;
  height:70px;
  flex:0 0 auto;
  border:8px solid rgba(255,252,247,.86);
  border-radius:50%;
  box-shadow:
    0 0 0 1px rgba(99,74,44,.14),
    0 14px 30px rgba(80,58,34,.09);
}

/* ---------- FAQ inner ---------- */

.maison2-extra-faq-list{
  display:grid;
  width:100%;
  max-width:720px;
  margin:0;
  gap:0;
  border-top:1px solid rgba(129,96,57,.22);
}

.maison2-extra-faq-list>article{
  display:grid;
  grid-template-columns:50px minmax(0,1fr);
  gap:22px;
  align-items:start;
  padding:27px 0 28px;
  border:0;
  border-bottom:1px solid rgba(129,96,57,.19);
  background:transparent;
}

.maison2-extra-faq-list>article>span{
  display:grid;
  place-items:center;
  width:38px;
  height:38px;
  border:1px solid rgba(151,119,77,.25);
  border-radius:50%;
  color:#987a53;
  font-size:7px;
  font-weight:800;
  background:rgba(255,252,247,.22);
}

.maison2-extra-faq-list h3{
  margin:0;
  color:#3b3229;
  font-family:"Cormorant Garamond",Georgia,serif;
  font-size:clamp(25px,3vw,36px);
  font-weight:500;
  line-height:1.05;
}

.maison2-extra-faq-list p{
  max-width:520px;
  margin:10px 0 0;
  color:#827365;
  font-size:9px;
  line-height:1.75;
}

/* ---------- Video inner: isolated cinematic frame ---------- */

.maison2-extra.maison2-extra-video{
  padding-top:clamp(108px,11vw,170px);
  padding-bottom:clamp(120px,11vw,176px);
  background:
    radial-gradient(circle at 82% 16%,rgba(151,116,72,.055),transparent 24%),
    linear-gradient(180deg,#f3ebdf 0%,#f7f0e7 100%);
}

.maison2-extra-video-frame{
  position:relative;
  display:block;
  width:100%;
  max-width:980px;
  height:auto;
  aspect-ratio:16 / 9;
  margin:0 auto;
  padding:10px;
  overflow:hidden;
  border:1px solid rgba(126,94,56,.20);
  background:#e9dfd1;
  box-shadow:
    0 28px 70px rgba(70,49,27,.12),
    0 0 0 1px rgba(255,255,255,.35) inset;
}

.maison2-extra-video-frame::before{
  content:"";
  position:absolute;
  inset:10px;
  z-index:0;
  background:#171512;
  pointer-events:none;
}

.maison2-extra-video-frame iframe,
.maison2-extra-video-frame>div{
  position:relative;
  z-index:1;
  display:block;
  width:100%;
  height:100%;
  min-height:0;
  margin:0;
  border:0;
  aspect-ratio:auto;
  background:#171512;
}

.maison2-extra-video-frame>div{
  display:grid;
  place-items:center;
  align-content:center;
  color:#d1b68e;
}

.maison2-extra-video-frame>div>span{
  display:grid;
  place-items:center;
  width:72px;
  height:72px;
  border:1px solid rgba(209,182,142,.38);
  border-radius:50%;
  font-size:8px;
  font-weight:800;
  letter-spacing:.15em;
}

.maison2-extra-video-frame>div>small{
  margin-top:14px;
  color:#82786b;
  font-size:8px;
}

/* ---------- Quote inner ---------- */

.maison2-extra-quote-body{
  position:relative;
  width:min(720px,100%);
  margin:0 auto;
  padding:12px 0;
  text-align:center;
}

.maison2-extra-quote-body>span{
  display:block;
  height:62px;
  color:rgba(142,108,65,.18);
  font-family:"Cormorant Garamond",Georgia,serif;
  font-size:130px;
  line-height:.65;
}

.maison2-extra-quote-body>p{
  margin:16px 0 0;
  color:#3a3128;
  font-family:"Cormorant Garamond",Georgia,serif;
  font-size:clamp(30px,4vw,51px);
  font-weight:500;
  font-style:italic;
  line-height:1.08;
}

.maison2-extra-quote-body>cite{
  display:block;
  margin-top:21px;
  color:#957752;
  font-size:8px;
  font-style:normal;
  font-weight:800;
  letter-spacing:.16em;
  text-transform:uppercase;
}

/* ---------- Contacts inner ---------- */

.maison2-extra-contacts-list{
  display:grid;
  grid-template-columns:repeat(2,minmax(0,1fr));
  gap:13px;
  width:min(720px,100%);
  margin:0;
}

.maison2-extra-contacts-list>a{
  display:grid;
  grid-template-columns:42px minmax(0,1fr);
  gap:16px;
  align-items:center;
  padding:22px;
  color:#3c332a;
  text-decoration:none;
  border:1px solid rgba(141,109,69,.19);
  background:rgba(255,252,247,.49);
}

.maison2-extra-contacts-list h3{
  margin:0;
  font-family:"Cormorant Garamond",Georgia,serif;
  font-size:24px;
  font-weight:500;
}

.maison2-extra-contacts-list p{
  margin:4px 0 0;
  color:#827365;
  font-size:9px;
}

/* ---------- Desktop editorial split ---------- */

@media(min-width:981px){
  .maison2-extra.maison2-extra-countdown,
  .maison2-extra.maison2-extra-dresscode,
  .maison2-extra.maison2-extra-accommodation,
  .maison2-extra.maison2-extra-transport,
  .maison2-extra.maison2-extra-faq,
  .maison2-extra.maison2-extra-contacts{
    display:grid;
    grid-template-columns:minmax(280px,.78fr) minmax(0,1.22fr);
    grid-template-areas:
      "heading content"
      "footer footer";
    column-gap:clamp(64px,7vw,116px);
    align-items:center;
    min-height:620px;
  }

  .maison2-extra.maison2-extra-countdown>.maison2-extra-heading,
  .maison2-extra.maison2-extra-dresscode>.maison2-extra-heading,
  .maison2-extra.maison2-extra-accommodation>.maison2-extra-heading,
  .maison2-extra.maison2-extra-transport>.maison2-extra-heading,
  .maison2-extra.maison2-extra-faq>.maison2-extra-heading,
  .maison2-extra.maison2-extra-contacts>.maison2-extra-heading{
    grid-area:heading;
    width:100%;
    margin:0;
  }

  .maison2-extra.maison2-extra-countdown>.maison2-extra-content,
  .maison2-extra.maison2-extra-dresscode>.maison2-extra-content,
  .maison2-extra.maison2-extra-accommodation>.maison2-extra-content,
  .maison2-extra.maison2-extra-transport>.maison2-extra-content,
  .maison2-extra.maison2-extra-faq>.maison2-extra-content,
  .maison2-extra.maison2-extra-contacts>.maison2-extra-content{
    grid-area:content;
    width:100%;
    margin:0;
  }

  .maison2-extra.maison2-extra-countdown>.maison2-extra-footer,
  .maison2-extra.maison2-extra-dresscode>.maison2-extra-footer,
  .maison2-extra.maison2-extra-accommodation>.maison2-extra-footer,
  .maison2-extra.maison2-extra-transport>.maison2-extra-footer,
  .maison2-extra.maison2-extra-faq>.maison2-extra-footer,
  .maison2-extra.maison2-extra-contacts>.maison2-extra-footer{
    grid-area:footer;
    width:100%;
  }
}

/* ---------- Tablet ---------- */

@media(min-width:721px) and (max-width:980px){
  .maison2-extra.maison2-extra-countdown,
  .maison2-extra.maison2-extra-dresscode,
  .maison2-extra.maison2-extra-accommodation,
  .maison2-extra.maison2-extra-transport,
  .maison2-extra.maison2-extra-faq,
  .maison2-extra.maison2-extra-video,
  .maison2-extra.maison2-extra-quote,
  .maison2-extra.maison2-extra-contacts{
    display:block;
    width:100%;
    min-height:0;
    aspect-ratio:auto;
  }

  .maison2-extra-video-frame{
    width:100%;
    max-width:680px;
    aspect-ratio:16 / 9;
    margin:0 auto;
  }

  .maison2-extra-contacts-list{
    width:100%;
    max-width:610px;
  }
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-tablet .maison2-extra.maison2-extra-countdown,
.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-tablet .maison2-extra.maison2-extra-dresscode,
.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-tablet .maison2-extra.maison2-extra-accommodation,
.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-tablet .maison2-extra.maison2-extra-transport,
.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-tablet .maison2-extra.maison2-extra-faq,
.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-tablet .maison2-extra.maison2-extra-video,
.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-tablet .maison2-extra.maison2-extra-quote,
.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-tablet .maison2-extra.maison2-extra-contacts{
  display:block!important;
  width:100%!important;
  min-height:0!important;
  height:auto!important;
  aspect-ratio:auto!important;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-tablet .maison2-extra-video-frame{
  display:block!important;
  width:100%!important;
  max-width:680px!important;
  height:auto!important;
  aspect-ratio:16 / 9!important;
  margin-left:auto!important;
  margin-right:auto!important;
}

/* ---------- Mobile ---------- */

@media(max-width:720px){
  .maison2-extra.maison2-extra-countdown,
  .maison2-extra.maison2-extra-dresscode,
  .maison2-extra.maison2-extra-accommodation,
  .maison2-extra.maison2-extra-transport,
  .maison2-extra.maison2-extra-faq,
  .maison2-extra.maison2-extra-video,
  .maison2-extra.maison2-extra-quote,
  .maison2-extra.maison2-extra-contacts{
    display:block;
    width:100%;
    max-width:none;
    min-height:0;
    height:auto;
    aspect-ratio:auto;
  }

  .maison2-extra-countdown-grid{
    gap:0;
    width:100%;
  }

  .maison2-extra-countdown-grid .maison2-extra-time{
    padding:22px 7px 19px;
  }

  .maison2-extra-dresscode-palette{
    width:100%;
    padding:27px 0 4px;
  }

  .maison2-extra-dresscode-palette>div{
    gap:12px;
    padding-bottom:24px;
  }

  .maison2-extra-dresscode-palette i{
    width:50px;
    height:50px;
    border-width:5px;
  }

  .maison2-extra-faq-list>article{
    grid-template-columns:40px minmax(0,1fr);
    gap:13px;
    padding:22px 0;
  }

  .maison2-extra-faq-list>article>span{
    width:33px;
    height:33px;
  }

  .maison2-extra-video-frame{
    display:block;
    width:100%;
    max-width:100%;
    height:auto;
    min-height:0;
    aspect-ratio:16 / 9;
    margin:0;
    padding:5px;
    overflow:hidden;
  }

  .maison2-extra-video-frame::before{
    inset:5px;
  }

  .maison2-extra-video-frame iframe,
  .maison2-extra-video-frame>div{
    display:block;
    width:100%;
    height:100%;
    min-height:0;
    margin:0;
  }

  .maison2-extra-video-frame>div{
    display:grid;
  }

  .maison2-extra-quote-body{
    width:100%;
  }

  .maison2-extra-quote-body>p{
    font-size:31px;
  }

  .maison2-extra-contacts-list{
    grid-template-columns:1fr;
    width:100%;
  }
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-extra.maison2-extra-countdown,
.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-extra.maison2-extra-dresscode,
.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-extra.maison2-extra-accommodation,
.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-extra.maison2-extra-transport,
.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-extra.maison2-extra-faq,
.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-extra.maison2-extra-video,
.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-extra.maison2-extra-quote,
.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-extra.maison2-extra-contacts{
  display:block!important;
  width:100%!important;
  max-width:none!important;
  min-height:0!important;
  height:auto!important;
  aspect-ratio:auto!important;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-extra-video-frame{
  display:block!important;
  width:100%!important;
  max-width:100%!important;
  height:auto!important;
  min-height:0!important;
  aspect-ratio:16 / 9!important;
  margin:0!important;
  padding:5px!important;
  overflow:hidden!important;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-extra-video-frame iframe,
.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-extra-video-frame>div{
  width:100%!important;
  height:100%!important;
  min-height:0!important;
  margin:0!important;
}

.maison2-root:is(.is-builder-preview,[data-preview-mode="preview"]).device-mobile .maison2-extra-contacts-list{
  grid-template-columns:1fr!important;
  width:100%!important;
}

/* Builder interaction safety */
.maison2-root.is-builder-preview .maison2-extra-video-frame iframe,
.maison2-root.is-builder-preview .maison2-extra-contacts-list a{
  pointer-events:none;
}


`;
