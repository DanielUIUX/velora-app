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
  animation:m2SealLift 1.28s cubic-bezier(.18,.72,.16,1) forwards;
}
.maison2-intro.is-revealing .maison2-seal-aura{
  animation:m2AuraOut 1.4s ease forwards;
}
.maison2-intro.is-revealing .maison2-envelope-macro{
  animation:m2EnvelopeWorld 2.55s cubic-bezier(.18,.7,.18,1) forwards;
}
.maison2-intro.is-revealing .maison2-paper-light{
  animation:m2PaperBloom 2.4s ease forwards;
}
.maison2-intro.is-revealing .maison2-open-hint{
  animation:m2HintOut .38s ease forwards;
}
.maison2-intro.is-revealing{
  animation:m2IntroReveal 1.1s ease 1.52s forwards;
}

@keyframes m2SealLift{
  0%{
    transform:translate(-50%,-48%) scale(1);
    opacity:1;
    filter:blur(0);
  }
  24%{
    transform:translate(-50%,-51%) scale(1.035);
    opacity:1;
  }
  68%{
    transform:translate(-50%,-78%) scale(.92);
    opacity:.78;
  }
  100%{
    transform:translate(-50%,-118%) scale(.72);
    opacity:0;
    filter:blur(4px);
  }
}
@keyframes m2AuraOut{
  to{opacity:0;transform:translate(-50%,-52%) scale(1.18)}
}
@keyframes m2EnvelopeWorld{
  0%{
    transform:scale(1.015);
    opacity:1;
    filter:saturate(.94) contrast(1.01) blur(0);
  }
  52%{
    transform:scale(1.055);
    opacity:1;
    filter:saturate(.89) contrast(1) blur(.15px);
  }
  100%{
    transform:scale(1.105);
    opacity:.08;
    filter:saturate(.72) contrast(.96) blur(1.4px);
  }
}
@keyframes m2PaperBloom{
  0%{opacity:.08}
  48%{opacity:.34}
  100%{opacity:.88}
}
@keyframes m2HintOut{
  to{opacity:0;transform:translate(-50%,7px)}
}
@keyframes m2IntroReveal{
  from{opacity:1}
  to{opacity:0;visibility:hidden}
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

`;
