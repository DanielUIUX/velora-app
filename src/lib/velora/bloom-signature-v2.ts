export const BLOOM_SIGNATURE_V2_CSS = String.raw`
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=DM+Sans:wght@400;500;600;700&display=swap');

/* ==========================================================
   VELORA BLOOM 2.0
   Step 4C.2 — CINEMATIC STORY PASS
   Original VELORA Signature language.
   Motion-critical layers use transform + opacity only.
   ========================================================== */

.bloom2-root{
  --b2-paper:#fbf7f1;
  --b2-paper-warm:#f4e9e0;
  --b2-paper-rose:#f2dedb;
  --b2-paper-sage:#e9ece4;
  --b2-ink:#40332d;
  --b2-muted:#89746b;
  --b2-rose:#a66f70;
  --b2-rose-dark:#7e5356;
  --b2-sage:#6d7868;
  --b2-line:rgba(104,76,66,.16);
  --b2-white:#fffdf9;
  position:relative;
  width:100%;
  overflow:hidden;
  background:var(--b2-paper);
  color:var(--b2-ink);
  font-family:"DM Sans",Inter,Arial,sans-serif;
  isolation:isolate;
}
.bloom2-root *{box-sizing:border-box}
.bloom2-root h1,
.bloom2-root h2,
.bloom2-root h3,
.bloom2-display{font-family:"Cormorant Garamond",Georgia,serif}
.bloom2-root button,.bloom2-root a{font:inherit}
.bloom2-root button{color:inherit}

/* ==========================================================
   1. INTRO — A REAL BLOOM ENVELOPE
   ========================================================== */

.bloom2-intro{
  position:fixed;
  inset:0;
  z-index:99990;
  display:grid;
  place-items:center;
  overflow:hidden;
  background:#efe5dc;
  opacity:1;
  visibility:visible;
  transition:visibility 0s linear .1s;
}
.bloom2-intro.is-done{
  opacity:0;
  visibility:hidden;
  pointer-events:none;
}
.bloom2-intro.is-opening{
  animation:b2IntroExit 2.12s cubic-bezier(.2,.7,.2,1) both;
}
@keyframes b2IntroExit{
  0%,66%{opacity:1}
  100%{opacity:0}
}
.bloom2-intro-paper{
  position:absolute;
  inset:0;
  background:
    radial-gradient(circle at 50% 18%,rgba(255,255,255,.95),transparent 36%),
    radial-gradient(circle at 12% 74%,rgba(203,162,156,.17),transparent 31%),
    radial-gradient(circle at 88% 74%,rgba(203,162,156,.14),transparent 31%),
    linear-gradient(180deg,#f9f3ec 0%,#ead9cf 100%);
}
.bloom2-intro-paper::before,
.bloom2-intro-paper::after{
  content:"";
  position:absolute;
  width:min(42vw,480px);
  height:78%;
  top:10%;
  pointer-events:none;
  background:
    linear-gradient(rgba(246,237,231,.08),rgba(246,237,231,.08)),
    url("/velora/templates/bloom/bloom-floral-real.jpg") center/cover no-repeat;
  opacity:.26;
  -webkit-mask-image:radial-gradient(ellipse at center,#000 28%,rgba(0,0,0,.8) 50%,transparent 73%);
  mask-image:radial-gradient(ellipse at center,#000 28%,rgba(0,0,0,.8) 50%,transparent 73%);
}
.bloom2-intro-paper::before{left:-20%;transform:rotate(-8deg)}
.bloom2-intro-paper::after{right:-20%;transform:scaleX(-1) rotate(-8deg)}
.bloom2-intro-grain{
  position:absolute;
  inset:0;
  opacity:.11;
  pointer-events:none;
  background-image:
    radial-gradient(circle at 20% 30%,rgba(90,66,54,.22) 0 .45px,transparent .7px),
    radial-gradient(circle at 74% 61%,rgba(90,66,54,.16) 0 .4px,transparent .65px);
  background-size:8px 8px,11px 11px;
  mix-blend-mode:multiply;
}
.bloom2-envelope-stage{
  position:relative;
  width:min(82vw,460px);
  height:min(58vw,324px);
  min-height:250px;
  perspective:1500px;
  transform:translateY(-1vh);
  filter:drop-shadow(0 28px 46px rgba(71,46,38,.18));
}
.bloom2-envelope-back{
  position:absolute;
  inset:0;
  z-index:1;
  overflow:hidden;
  border:1px solid rgba(100,73,64,.15);
  border-radius:5px;
  background:
    linear-gradient(rgba(255,253,249,.86),rgba(250,243,236,.88)),
    url("/velora/templates/bloom/bloom-botanical.svg") center 42%/64% auto no-repeat,
    #f8f0e8;
}
.bloom2-envelope-back::after{
  content:"";
  position:absolute;
  inset:10px;
  border:1px solid rgba(161,114,107,.15);
}
.bloom2-envelope-card{
  position:absolute;
  z-index:2;
  left:7.5%;
  right:7.5%;
  top:7%;
  min-height:92%;
  display:flex;
  flex-direction:column;
  align-items:center;
  justify-content:center;
  padding:32px 26px 50px;
  text-align:center;
  background:
    radial-gradient(circle at 50% 16%,rgba(255,255,255,.96),transparent 35%),
    linear-gradient(180deg,#fffdf9,#f8efe7);
  border:1px solid rgba(116,83,72,.16);
  box-shadow:0 10px 30px rgba(71,47,39,.10);
  will-change:transform,opacity;
}
.bloom2-envelope-card::before{
  content:"";
  position:absolute;
  inset:9px;
  border:1px solid rgba(160,111,105,.16);
  pointer-events:none;
}
.bloom2-envelope-card::after{
  content:"";
  position:absolute;
  width:108px;
  height:92px;
  top:-30px;
  right:-24px;
  opacity:.50;
  transform:rotate(18deg);
  background:url("/velora/templates/bloom/bloom-botanical.svg") center/contain no-repeat;
  pointer-events:none;
}
.bloom2-envelope-pocket{
  position:absolute;
  z-index:4;
  inset:0;
  overflow:hidden;
  border-radius:5px;
  pointer-events:none;
}
.bloom2-envelope-pocket::before,
.bloom2-envelope-pocket::after{
  content:"";
  position:absolute;
  bottom:0;
  width:70%;
  height:77%;
  background:#f4e8df;
  border-top:1px solid rgba(116,83,72,.12);
}
.bloom2-envelope-pocket::before{
  left:-8%;
  clip-path:polygon(0 0,100% 62%,100% 100%,0 100%);
}
.bloom2-envelope-pocket::after{
  right:-8%;
  clip-path:polygon(0 62%,100% 0,100% 100%,0 100%);
}
.bloom2-envelope-bottom{
  position:absolute;
  z-index:5;
  left:0;
  right:0;
  bottom:0;
  height:52%;
  pointer-events:none;
  background:linear-gradient(180deg,#f7ede5,#efe0d5);
  clip-path:polygon(0 100%,50% 18%,100% 100%);
  border-bottom:1px solid rgba(116,83,72,.14);
}
.bloom2-envelope-flap{
  position:absolute;
  z-index:6;
  left:0;
  right:0;
  top:0;
  height:61%;
  transform-origin:50% 0%;
  transform-style:preserve-3d;
  will-change:transform,opacity;
  background:
    linear-gradient(rgba(249,240,233,.18),rgba(249,240,233,.18)),
    url("/velora/templates/bloom/bloom-floral-real.jpg") center 46%/cover no-repeat;
  clip-path:polygon(0 0,100% 0,50% 100%);
  filter:saturate(.82) brightness(1.02);
}
.bloom2-envelope-flap::after{
  content:"";
  position:absolute;
  inset:0;
  background:linear-gradient(180deg,rgba(255,255,255,.22),rgba(244,228,217,.32));
}
.bloom2-envelope-seal{
  position:absolute;
  z-index:8;
  left:50%;
  top:54%;
  width:76px;
  height:76px;
  display:grid;
  place-items:center;
  transform:translate(-50%,-50%);
  border:0;
  border-radius:999px;
  cursor:pointer;
  color:#fff8f1;
  font-family:"Cormorant Garamond",serif;
  font-size:23px;
  font-weight:700;
  letter-spacing:.07em;
  background:
    radial-gradient(circle at 35% 30%,#c9918d 0%,#a8686a 48%,#7c494e 100%);
  box-shadow:
    0 12px 26px rgba(89,52,54,.30),
    inset 0 1px 0 rgba(255,255,255,.25),
    inset 0 -6px 10px rgba(77,41,44,.22);
  transition:transform .22s ease,box-shadow .22s ease;
}
.bloom2-envelope-seal::before{
  content:"";
  position:absolute;
  inset:8px;
  border:1px solid rgba(255,247,239,.42);
  border-radius:999px;
}
.bloom2-envelope-seal:hover{
  transform:translate(-50%,-50%) scale(1.045);
  box-shadow:0 16px 32px rgba(89,52,54,.34),inset 0 1px 0 rgba(255,255,255,.25);
}
.bloom2-envelope-kicker{
  margin:0 0 11px;
  max-width:260px;
  font-size:8px;
  font-weight:700;
  letter-spacing:.22em;
  line-height:1.55;
  text-transform:uppercase;
  color:var(--b2-muted);
}
.bloom2-envelope-names{
  margin:0;
  max-width:330px;
  font-size:clamp(39px,8vw,57px);
  line-height:.88;
  font-weight:600;
  letter-spacing:-.045em;
  color:var(--b2-ink);
}
.bloom2-envelope-date{
  margin:14px 0 0;
  max-width:245px;
  font-size:9px;
  line-height:1.6;
  font-weight:600;
  letter-spacing:.12em;
  text-transform:uppercase;
  color:var(--b2-muted);
}
.bloom2-intro-hint{
  position:absolute;
  left:50%;
  bottom:max(30px,5svh);
  z-index:10;
  transform:translateX(-50%);
  margin:0;
  white-space:nowrap;
  font-size:9px;
  font-weight:700;
  letter-spacing:.18em;
  text-transform:uppercase;
  color:#79665e;
}
.bloom2-intro.is-opening .bloom2-envelope-seal{
  animation:b2SealBreak .32s cubic-bezier(.2,.7,.2,1) forwards;
}
.bloom2-intro.is-opening .bloom2-envelope-flap{
  animation:b2FlapOpen .78s .13s cubic-bezier(.18,.75,.2,1) forwards;
}
.bloom2-intro.is-opening .bloom2-envelope-card{
  animation:b2LetterRise 1.35s .48s cubic-bezier(.16,.82,.18,1) forwards;
}
.bloom2-intro.is-opening .bloom2-envelope-stage{
  animation:b2EnvelopeSettle 1.8s .18s cubic-bezier(.16,.82,.18,1) forwards;
}
.bloom2-intro.is-opening .bloom2-intro-hint{
  animation:b2HintOut .28s ease forwards;
}
@keyframes b2SealBreak{
  to{opacity:0;transform:translate(-50%,-50%) scale(.64)}
}
@keyframes b2FlapOpen{
  0%{transform:rotateX(0deg)}
  100%{transform:rotateX(-176deg)}
}
@keyframes b2LetterRise{
  0%{transform:translateY(0) scale(1);opacity:1}
  70%{transform:translateY(-49%) scale(1.035);opacity:1}
  100%{transform:translateY(-56%) scale(1.045);opacity:0}
}
@keyframes b2EnvelopeSettle{
  0%,45%{transform:translateY(-1vh) scale(1);opacity:1}
  100%{transform:translateY(7vh) scale(.90);opacity:0}
}
@keyframes b2HintOut{to{opacity:0;transform:translateX(-50%) translateY(5px)}}

/* ==========================================================
   2. HERO — THE GARDEN OPENS BEHIND THE LETTER
   ========================================================== */

.bloom2-hero{
  position:relative;
  min-height:min(960px,100svh);
  display:grid;
  place-items:center;
  overflow:hidden;
  padding:104px 28px 92px;
  text-align:center;
  background:
    radial-gradient(circle at 50% 36%,rgba(255,253,249,.99) 0%,rgba(250,243,236,.94) 40%,rgba(240,219,214,.84) 100%);
}
.bloom2-hero-garden{
  position:absolute;
  inset:0;
  z-index:0;
  pointer-events:none;
}
.bloom2-hero-flower{
  position:absolute;
  top:7%;
  width:min(55vw,560px);
  height:86%;
  background-image:
    linear-gradient(rgba(247,235,230,.05),rgba(247,235,230,.05)),
    url("/velora/templates/bloom/bloom-floral-real.jpg");
  background-size:cover;
  filter:saturate(.86) contrast(.98);
  opacity:.70;
  -webkit-mask-image:radial-gradient(ellipse at center,#000 22%,rgba(0,0,0,.85) 48%,transparent 75%);
  mask-image:radial-gradient(ellipse at center,#000 22%,rgba(0,0,0,.85) 48%,transparent 75%);
  will-change:transform,opacity;
}
.bloom2-hero-flower-left{left:-19%;background-position:35% center}
.bloom2-hero-flower-right{right:-19%;transform:scaleX(-1);background-position:38% center}
.bloom2-hero-petal{
  position:absolute;
  z-index:1;
  width:10px;
  height:15px;
  border-radius:80% 10% 80% 20%;
  background:rgba(171,111,113,.30);
  opacity:0;
}
.bloom2-hero-petal.p1{left:24%;top:18%}
.bloom2-hero-petal.p2{right:27%;top:27%;width:8px;height:12px}
.bloom2-hero-petal.p3{left:31%;bottom:20%;width:7px;height:11px}
.bloom2-hero.is-awake .bloom2-hero-petal.p1{animation:b2Petal 7s 1.2s ease-in-out infinite}
.bloom2-hero.is-awake .bloom2-hero-petal.p2{animation:b2Petal 8s 2.1s ease-in-out infinite}
.bloom2-hero.is-awake .bloom2-hero-petal.p3{animation:b2Petal 6.8s 3.0s ease-in-out infinite}
@keyframes b2Petal{
  0%,100%{opacity:0;transform:translate3d(0,-8px,0) rotate(0)}
  16%{opacity:.55}
  70%{opacity:.22}
  90%{opacity:0;transform:translate3d(18px,90px,0) rotate(110deg)}
}
.bloom2-hero-frame{
  position:relative;
  z-index:2;
  width:min(100%,650px);
  min-height:620px;
  display:flex;
  flex-direction:column;
  align-items:center;
  justify-content:center;
  padding:78px 54px 66px;
  background:rgba(255,252,247,.77);
  border:1px solid rgba(129,91,79,.20);
  border-radius:320px 320px 30px 30px;
  box-shadow:0 30px 76px rgba(89,59,48,.11),inset 0 1px 0 rgba(255,255,255,.88);
}
.bloom2-hero-frame::before{
  content:"";
  position:absolute;
  inset:13px;
  border:1px solid rgba(156,109,103,.17);
  border-radius:305px 305px 21px 21px;
  pointer-events:none;
}
.bloom2-hero-frame::after{
  content:"";
  position:absolute;
  top:36px;
  width:72px;
  height:58px;
  opacity:.38;
  background:url("/velora/templates/bloom/bloom-flourish.svg") center/contain no-repeat;
}
.bloom2-hero-kicker{
  position:relative;
  z-index:2;
  margin:0;
  max-width:360px;
  font-size:9px;
  font-weight:700;
  letter-spacing:.26em;
  line-height:1.75;
  text-transform:uppercase;
  color:var(--b2-rose-dark);
}
.bloom2-hero-names{
  position:relative;
  z-index:2;
  margin:24px 0 0;
  max-width:570px;
  font-size:clamp(72px,9vw,116px);
  line-height:.82;
  font-weight:600;
  letter-spacing:-.055em;
  color:var(--b2-ink);
}
.bloom2-hero-date{
  position:relative;
  z-index:2;
  margin:28px 0 0;
  font-size:11px;
  font-weight:600;
  letter-spacing:.15em;
  line-height:1.7;
  text-transform:uppercase;
  color:var(--b2-muted);
}
.bloom2-primary{
  position:relative;
  z-index:2;
  display:inline-flex;
  min-height:52px;
  align-items:center;
  justify-content:center;
  margin-top:31px;
  padding:0 25px;
  border:1px solid rgba(126,79,78,.20);
  border-radius:999px;
  cursor:pointer;
  text-decoration:none;
  font-size:10px;
  font-weight:700;
  letter-spacing:.06em;
  color:#fffaf5!important;
  background:var(--b2-rose-dark);
  box-shadow:0 13px 28px rgba(112,72,70,.17);
  transition:transform .25s ease,box-shadow .25s ease;
}
.bloom2-primary:hover{transform:translateY(-2px);box-shadow:0 17px 34px rgba(112,72,70,.21)}
.bloom2-scroll-cue{
  position:absolute;
  z-index:3;
  left:50%;
  bottom:24px;
  transform:translateX(-50%);
  display:grid;
  justify-items:center;
  gap:7px;
  font-size:8px;
  font-weight:700;
  letter-spacing:.18em;
  text-transform:uppercase;
  color:var(--b2-muted);
}
.bloom2-scroll-cue::after{
  content:"";
  width:1px;
  height:27px;
  background:linear-gradient(var(--b2-rose),transparent);
  animation:b2Cue 1.8s ease-in-out infinite;
}
@keyframes b2Cue{
  0%,100%{transform:scaleY(.55);transform-origin:top;opacity:.45}
  50%{transform:scaleY(1);transform-origin:top;opacity:1}
}

/* ==========================================================
   3. STORY SCENES
   ========================================================== */

.bloom2-scene{
  position:relative;
  overflow:hidden;
  padding:112px max(28px,6vw);
  border-top:1px solid var(--b2-line);
}
.bloom2-scene-inner{
  position:relative;
  z-index:2;
  width:min(100%,1080px);
  margin:0 auto;
}
.bloom2-eyebrow{
  margin:0 0 13px;
  font-size:8px;
  font-weight:700;
  letter-spacing:.22em;
  text-transform:uppercase;
  color:var(--b2-rose-dark);
}
.bloom2-title{
  margin:0;
  font-size:clamp(50px,6vw,82px);
  line-height:.92;
  font-weight:600;
  letter-spacing:-.04em;
  color:var(--b2-ink);
}
.bloom2-copy{
  margin:18px 0 0;
  font-size:14px;
  line-height:1.86;
  color:var(--b2-muted);
}

/* STORY */
.bloom2-story{
  background:
    linear-gradient(115deg,var(--b2-white) 0 54%,#f1e5dc 54% 100%);
}
.bloom2-story::before{
  content:"";
  position:absolute;
  left:-70px;
  bottom:-100px;
  width:330px;
  height:330px;
  opacity:.07;
  background:url("/velora/templates/bloom/bloom-botanical.svg") center/contain no-repeat;
}
.bloom2-story-grid{
  display:grid;
  grid-template-columns:minmax(0,.92fr) minmax(310px,1.08fr);
  gap:70px;
  align-items:center;
}
.bloom2-story-copy{max-width:470px}
.bloom2-story-photo{
  position:relative;
  min-height:610px;
  overflow:hidden;
  border-radius:245px 245px 24px 24px;
  background:#eadbd2;
  box-shadow:0 30px 70px rgba(82,57,48,.14);
}
.bloom2-story-photo img{
  position:absolute;
  inset:0;
  width:100%;
  height:100%;
  object-fit:cover;
}
.bloom2-story-photo::after{
  content:"";
  position:absolute;
  inset:14px;
  border:1px solid rgba(255,255,255,.68);
  border-radius:228px 228px 16px 16px;
  pointer-events:none;
}
.bloom2-story-photo.is-fallback{
  display:grid;
  place-items:center;
  background:
    radial-gradient(circle at 50% 28%,rgba(255,255,255,.94),transparent 35%),
    linear-gradient(180deg,#f7eee6,#e8d7cb);
}
.bloom2-story-photo.is-fallback::before{
  content:"";
  position:absolute;
  inset:52px 45px;
  opacity:.43;
  background:url("/velora/templates/bloom/bloom-botanical.svg") center/contain no-repeat;
}
.bloom2-story-emblem{
  position:relative;
  z-index:2;
  display:grid;
  place-items:center;
  width:122px;
  height:122px;
  border:1px solid rgba(133,91,82,.24);
  border-radius:999px;
  background:rgba(255,253,249,.72);
  font-family:"Cormorant Garamond",serif;
  font-size:35px;
  font-weight:600;
  color:var(--b2-rose-dark);
}
.bloom2-story-emblem span{
  display:block;
  margin-top:5px;
  font-family:"DM Sans",sans-serif;
  font-size:7px;
  font-weight:700;
  letter-spacing:.15em;
  text-transform:uppercase;
  color:var(--b2-muted);
}
.bloom2-story-flourish{
  width:100px;
  height:72px;
  margin-top:30px;
  background:url("/velora/templates/bloom/bloom-flourish.svg") center/contain no-repeat;
  opacity:.55;
}

/* THE DAY UNFOLDS */
.bloom2-schedule{background:#f8efe8}
.bloom2-schedule::before{
  content:"";
  position:absolute;
  inset:0;
  opacity:.055;
  background:url("/velora/templates/bloom/bloom-botanical.svg") center 35%/680px auto no-repeat;
}
.bloom2-schedule-head{
  max-width:630px;
  margin:0 auto;
  text-align:center;
}
.bloom2-vine{
  position:relative;
  width:min(100%,760px);
  margin:68px auto 0;
}
.bloom2-vine::before{
  content:"";
  position:absolute;
  left:50%;
  top:8px;
  bottom:8px;
  width:1px;
  transform:translateX(-50%) scaleY(1);
  transform-origin:top;
  background:linear-gradient(transparent,var(--b2-sage) 8%,var(--b2-sage) 92%,transparent);
  opacity:.48;
}
.bloom2-root.bloom2-motion .bloom2-vine.bloom2-reveal:not(.is-in)::before{
  transform:translateX(-50%) scaleY(0);
}
.bloom2-root.bloom2-motion .bloom2-vine.bloom2-reveal.is-in::before{
  transition:transform 1.55s .10s cubic-bezier(.16,.82,.18,1);
}
.bloom2-moment{
  position:relative;
  display:grid;
  grid-template-columns:1fr 52px 1fr;
  align-items:center;
  min-height:145px;
}
.bloom2-moment-dot{
  grid-column:2;
  justify-self:center;
  width:13px;
  height:13px;
  border:3px solid #f8efe8;
  border-radius:999px;
  background:var(--b2-sage);
  box-shadow:0 0 0 1px rgba(85,100,79,.32);
}
.bloom2-moment-dot::after{
  content:"";
  position:absolute;
  width:22px;
  height:10px;
  margin-left:7px;
  margin-top:-4px;
  border-radius:100% 0 100% 0;
  background:rgba(109,120,104,.22);
  transform:rotate(-24deg);
}
.bloom2-moment-card{
  width:min(100%,294px);
  padding:21px 23px;
  background:rgba(255,253,249,.88);
  border:1px solid rgba(103,81,70,.14);
  box-shadow:0 13px 32px rgba(85,57,47,.07);
}
.bloom2-moment:nth-child(odd) .bloom2-moment-card{
  grid-column:1;
  justify-self:end;
  text-align:right;
}
.bloom2-moment:nth-child(even) .bloom2-moment-card{
  grid-column:3;
  justify-self:start;
}
.bloom2-moment-time{
  display:block;
  font-family:"Cormorant Garamond",serif;
  font-size:25px;
  font-weight:600;
  color:var(--b2-rose-dark);
}
.bloom2-moment-title{
  display:block;
  margin-top:5px;
  font-size:11px;
  font-weight:700;
  color:var(--b2-ink);
}
.bloom2-moment-note{
  display:block;
  margin-top:5px;
  font-size:9px;
  line-height:1.55;
  color:var(--b2-muted);
}

/* GALLERY */
.bloom2-gallery{background:var(--b2-white)}
.bloom2-gallery-head{max-width:650px}
.bloom2-collage{
  display:grid;
  gap:13px;
  margin-top:50px;
}
.bloom2-collage.gallery-count-1{
  grid-template-columns:minmax(0,650px);
  justify-content:center;
}
.bloom2-collage.gallery-count-2{grid-template-columns:1.08fr .92fr}
.bloom2-collage.gallery-count-3{grid-template-columns:1.08fr .92fr;grid-template-rows:240px 240px}
.bloom2-collage.gallery-count-4,
.bloom2-collage.gallery-count-5{
  grid-template-columns:1.08fr .78fr 1fr;
  grid-template-rows:240px 300px;
}
.bloom2-photo{
  position:relative;
  overflow:hidden;
  min-height:220px;
  border:0;
  padding:0;
  cursor:zoom-in;
  background:#e8d5ce;
}
.bloom2-photo img{
  width:100%;
  height:100%;
  object-fit:cover;
  transition:transform .7s cubic-bezier(.2,.7,.2,1);
}
.bloom2-photo:hover img{transform:scale(1.035)}
.bloom2-collage.gallery-count-1 .bloom2-photo{
  min-height:520px;
  border-radius:260px 260px 20px 20px;
}
.bloom2-collage.gallery-count-2 .bloom2-photo:first-child{
  min-height:520px;
  border-radius:220px 220px 18px 18px;
}
.bloom2-collage.gallery-count-2 .bloom2-photo:last-child{
  align-self:end;
  min-height:390px;
  border-radius:18px 180px 18px 18px;
}
.bloom2-collage.gallery-count-3 .bloom2-photo:first-child{
  grid-row:1/span 2;
  border-radius:220px 220px 18px 18px;
}
.bloom2-collage.gallery-count-4 .bloom2-photo:first-child,
.bloom2-collage.gallery-count-5 .bloom2-photo:first-child{
  grid-row:1/span 2;
  border-radius:210px 210px 18px 18px;
}
.bloom2-gallery-empty{
  position:relative;
  min-height:420px;
  display:grid;
  grid-template-columns:1fr .76fr .92fr;
  gap:16px;
  align-items:end;
  padding:38px;
  overflow:hidden;
  border:1px solid rgba(112,83,72,.13);
  background:linear-gradient(180deg,#faf4ee,#eee0d6);
}
.bloom2-empty-frame{
  position:relative;
  min-height:280px;
  border:1px solid rgba(116,83,72,.16);
  background:rgba(255,253,249,.72);
  box-shadow:0 16px 34px rgba(75,49,41,.07);
}
.bloom2-empty-frame:nth-child(1){
  min-height:335px;
  border-radius:170px 170px 14px 14px;
}
.bloom2-empty-frame:nth-child(2){min-height:245px;transform:translateY(-25px)}
.bloom2-empty-frame:nth-child(3){min-height:290px;border-radius:14px 120px 14px 14px}
.bloom2-empty-frame::before{
  content:"";
  position:absolute;
  inset:24px;
  opacity:.30;
  background:url("/velora/templates/bloom/bloom-botanical.svg") center/contain no-repeat;
}
.bloom2-gallery-empty-copy{
  position:absolute;
  z-index:3;
  left:50%;
  top:50%;
  width:min(72%,430px);
  transform:translate(-50%,-50%);
  padding:24px 28px;
  text-align:center;
  background:rgba(255,253,249,.90);
  border:1px solid rgba(116,83,72,.13);
  font-family:"Cormorant Garamond",serif;
  font-size:28px;
  line-height:1.02;
  color:var(--b2-ink);
}

/* LOCATION */
.bloom2-location{background:#eee4da}
.bloom2-location::before{
  content:"";
  position:absolute;
  left:50%;
  top:0;
  width:1px;
  height:90px;
  background:linear-gradient(var(--b2-sage),transparent);
  opacity:.30;
}
.bloom2-location-grid{
  display:grid;
  grid-template-columns:.82fr 1.18fr;
  gap:22px;
  align-items:stretch;
}
.bloom2-location-card{
  position:relative;
  display:flex;
  min-height:470px;
  flex-direction:column;
  justify-content:flex-end;
  padding:44px;
  overflow:hidden;
  color:var(--b2-ink);
  background:
    linear-gradient(180deg,rgba(255,249,244,.20),rgba(255,249,244,.96) 67%),
    url("/velora/templates/bloom/bloom-venue.svg") center top/cover no-repeat,
    #f7efe7;
  border:1px solid rgba(108,80,69,.14);
  border-radius:230px 230px 24px 24px;
}
.bloom2-location-card .bloom2-title{font-size:clamp(44px,5vw,68px)}
.bloom2-venue{
  margin-top:25px;
  font-family:"Cormorant Garamond",serif;
  font-size:28px;
  line-height:1.05;
  font-weight:600;
}
.bloom2-address{
  margin-top:8px;
  font-size:10px;
  line-height:1.65;
  color:var(--b2-muted);
}
.bloom2-map{
  position:relative;
  min-height:470px;
  overflow:hidden;
  border:1px solid rgba(108,80,69,.14);
  border-radius:24px;
  background:#dfd3c7;
}
.bloom2-map iframe{position:absolute;inset:0;width:100%;height:100%;border:0}
.bloom2-map-empty{
  position:absolute;
  inset:0;
  display:grid;
  place-items:center;
  padding:30px;
  text-align:center;
  color:var(--b2-muted);
  background:
    radial-gradient(circle at 50% 40%,rgba(255,255,255,.82),transparent 38%),
    linear-gradient(135deg,#e6d9ce,#d4c2b4);
}

/* RSVP */
.bloom2-rsvp{
  background:
    radial-gradient(circle at 12% 25%,rgba(190,140,135,.12),transparent 28%),
    radial-gradient(circle at 88% 80%,rgba(190,140,135,.10),transparent 27%),
    linear-gradient(180deg,#f9f1eb,#efdcd7);
}
.bloom2-response-card{
  position:relative;
  width:min(100%,760px);
  margin:0 auto;
  padding:78px 60px 66px;
  text-align:center;
  background:rgba(255,253,249,.92);
  border:1px solid rgba(111,81,70,.15);
  box-shadow:0 30px 70px rgba(86,57,49,.10);
}
.bloom2-response-card::before{
  content:"";
  position:absolute;
  inset:13px;
  border:1px solid rgba(165,111,109,.20);
  pointer-events:none;
}
.bloom2-response-card::after{
  content:"";
  position:absolute;
  width:155px;
  height:155px;
  right:-46px;
  top:-56px;
  opacity:.55;
  transform:rotate(18deg);
  background:url("/velora/templates/bloom/bloom-botanical.svg") center/contain no-repeat;
  pointer-events:none;
}
.bloom2-response-card .bloom2-copy{
  max-width:510px;
  margin-left:auto;
  margin-right:auto;
}
.bloom2-deadline{
  margin:18px 0 0;
  font-size:9px;
  font-weight:700;
  letter-spacing:.10em;
  text-transform:uppercase;
  color:var(--b2-rose-dark);
}
.bloom2-rsvp-checks{
  display:flex;
  justify-content:center;
  gap:22px;
  margin-top:28px;
  color:var(--b2-muted);
  font-family:"Cormorant Garamond",serif;
  font-size:17px;
}
.bloom2-rsvp-checks span::before{
  content:"";
  display:inline-block;
  width:13px;
  height:13px;
  margin-right:7px;
  vertical-align:-1px;
  border:1px solid rgba(126,83,82,.42);
  border-radius:999px;
}

/* GUESTBOOK */
.bloom2-guestbook{background:#faf5ee}
.bloom2-guestbook-grid{
  display:grid;
  grid-template-columns:1fr 1fr;
  gap:50px;
  align-items:center;
}
.bloom2-guestbook-book{
  position:relative;
  min-height:470px;
  display:grid;
  place-items:center;
  overflow:hidden;
  border-radius:235px 235px 24px 24px;
  background:linear-gradient(160deg,#efe3d9,#d8c0b3);
  box-shadow:0 26px 60px rgba(80,56,48,.11);
}
.bloom2-guestbook-book::before{
  content:"";
  position:absolute;
  inset:36px;
  border:1px solid rgba(112,77,71,.20);
  border-radius:210px 210px 17px 17px;
  background:
    linear-gradient(rgba(255,253,249,.72),rgba(255,249,244,.76)),
    url("/velora/templates/bloom/bloom-botanical.svg") center/75% auto no-repeat;
}
.bloom2-book-monogram{
  position:relative;
  z-index:2;
  display:grid;
  place-items:center;
  width:112px;
  height:112px;
  border:1px solid rgba(125,84,82,.25);
  border-radius:999px;
  background:rgba(255,253,249,.75);
  font-family:"Cormorant Garamond",serif;
  font-size:34px;
  font-weight:600;
  color:var(--b2-rose-dark);
}
.bloom2-book-qr{
  position:relative;
  z-index:2;
  display:flex;
  width:min(58%,210px);
  flex-direction:column;
  align-items:center;
  gap:11px;
  padding:18px 18px 14px;
  border:1px solid rgba(125,84,82,.18);
  border-radius:22px;
  background:rgba(255,253,249,.94);
  box-shadow:0 18px 44px rgba(80,56,48,.12);
}
.bloom2-book-qr-code{
  display:block;
  width:100%;
  height:auto;
  aspect-ratio:1;
}
.bloom2-book-qr span{
  font-size:8px;
  font-weight:700;
  letter-spacing:.14em;
  line-height:1.4;
  text-align:center;
  text-transform:uppercase;
  color:rgba(75,59,51,.60);
}
.bloom2-guestbook-copy{max-width:470px}

/* LINKS */
.bloom2-link{
  display:inline-flex;
  min-height:48px;
  align-items:center;
  justify-content:center;
  margin-top:25px;
  padding:0 22px;
  border:1px solid rgba(113,77,76,.28);
  border-radius:999px;
  text-decoration:none;
  font-size:9px;
  font-weight:700;
  letter-spacing:.06em;
  color:var(--b2-rose-dark);
  background:rgba(255,255,255,.45);
}

/* ==========================================================
   4. EXTRA SECTIONS BECOME STORY INTERLUDES
   ========================================================== */

.bloom2-interlude{
  position:relative;
  overflow:hidden;
  padding:82px max(24px,6vw);
  border-top:1px solid var(--b2-line);
  background:#f5ebe3;
}
.bloom2-interlude-inner{
  position:relative;
  z-index:2;
  width:min(100%,850px);
  margin:0 auto;
}
.bloom2-quote{
  text-align:center;
  background:
    radial-gradient(circle at 50% 50%,rgba(255,255,255,.68),transparent 55%),
    #f4e9e0;
}
.bloom2-quote-mark{
  display:block;
  height:43px;
  font-family:"Cormorant Garamond",serif;
  font-size:70px;
  line-height:.8;
  color:rgba(166,111,112,.36);
}
.bloom2-quote .bloom2-title{
  max-width:700px;
  margin:0 auto;
  font-size:clamp(38px,5vw,62px);
}
.bloom2-quote .bloom2-copy{
  max-width:650px;
  margin-left:auto;
  margin-right:auto;
}
.bloom2-countdown{
  text-align:center;
  background:#f8f2eb;
}
.bloom2-countdown-grid{
  display:grid;
  grid-template-columns:repeat(3,1fr);
  gap:10px;
  width:min(100%,540px);
  margin:32px auto 0;
}
.bloom2-countdown-cell{
  padding:23px 14px;
  border:1px solid rgba(110,80,69,.14);
  background:rgba(255,253,249,.72);
}
.bloom2-countdown-value{
  display:block;
  font-family:"Cormorant Garamond",serif;
  font-size:42px;
  line-height:1;
  color:var(--b2-rose-dark);
}
.bloom2-countdown-label{
  display:block;
  margin-top:7px;
  font-size:7px;
  font-weight:700;
  letter-spacing:.15em;
  text-transform:uppercase;
  color:var(--b2-muted);
}
.bloom2-dresscode{
  text-align:center;
  background:#f1e8df;
}
.bloom2-palette{
  display:flex;
  justify-content:center;
  gap:10px;
  margin-top:28px;
}
.bloom2-palette span{
  width:34px;
  height:34px;
  border:4px solid rgba(255,255,255,.66);
  border-radius:999px;
  box-shadow:0 0 0 1px rgba(93,69,60,.12);
}
.bloom2-palette span:nth-child(1){background:#dfc6bd}
.bloom2-palette span:nth-child(2){background:#b58a85}
.bloom2-palette span:nth-child(3){background:#858d7d}
.bloom2-palette span:nth-child(4){background:#c9b89f}
.bloom2-note-card{
  width:min(100%,720px);
  margin:0 auto;
  padding:54px;
  text-align:center;
  background:rgba(255,253,249,.72);
  border:1px solid rgba(112,82,72,.14);
}
.bloom2-note-card .bloom2-title{font-size:clamp(42px,5vw,64px)}

/* BRANDING */
.bloom2-signature{
  min-height:150px;
  display:flex;
  align-items:center;
  justify-content:center;
  gap:12px;
  padding:34px 24px 38px;
  text-align:center;
  color:#c9c2bc;
  background:#171717;
  border-top:1px solid rgba(255,255,255,.06);
}
.bloom2-signature-prefix{
  font-family:"DM Sans",sans-serif;
  font-size:12px;
  font-weight:500;
  letter-spacing:.14em;
  text-transform:uppercase;
  color:#c9c2bc;
}
.bloom2-signature-brand{
  font-family:"Cormorant Garamond",Georgia,serif;
  font-size:31px;
  font-weight:500;
  line-height:1;
  letter-spacing:-.025em;
  color:#fffdf9;
  text-transform:none;
}
.bloom2-signature-brand span{
  color:#b77d79;
}

/* ==========================================================
   5. MOTION
   ========================================================== */

.bloom2-root.bloom2-motion .bloom2-reveal{
  opacity:0;
  transform:translate3d(0,34px,0);
  transition:
    opacity 1.0s cubic-bezier(.16,.82,.18,1) var(--b2-delay,0ms),
    transform 1.18s cubic-bezier(.16,.82,.18,1) var(--b2-delay,0ms);
  will-change:opacity,transform;
}
.bloom2-root.bloom2-motion .bloom2-reveal[data-b2-kind="image"]{
  transform:translate3d(0,38px,0) scale(.965);
}
.bloom2-root.bloom2-motion .bloom2-reveal[data-b2-kind="left"]{
  transform:translate3d(-28px,22px,0);
}
.bloom2-root.bloom2-motion .bloom2-reveal[data-b2-kind="right"]{
  transform:translate3d(28px,22px,0);
}
.bloom2-root.bloom2-motion .bloom2-reveal.is-in{
  opacity:1;
  transform:none;
}
.bloom2-hero:not(.is-awake) .bloom2-hero-frame{
  opacity:0;
  transform:translateY(24px) scale(.985);
}
.bloom2-hero:not(.is-awake) .bloom2-hero-flower-left{
  opacity:0;
  transform:translateX(-30px);
}
.bloom2-hero:not(.is-awake) .bloom2-hero-flower-right{
  opacity:0;
  transform:translateX(30px) scaleX(-1);
}
.bloom2-hero.is-awake .bloom2-hero-frame{
  animation:b2HeroFrame 1.18s cubic-bezier(.16,.82,.18,1) both;
}
.bloom2-hero.is-awake .bloom2-hero-flower-left{
  animation:b2HeroFlowerLeft 1.35s cubic-bezier(.16,.82,.18,1) both;
}
.bloom2-hero.is-awake .bloom2-hero-flower-right{
  animation:b2HeroFlowerRight 1.35s .04s cubic-bezier(.16,.82,.18,1) both;
}
.bloom2-hero.is-awake .bloom2-hero-kicker{
  animation:b2HeroCopy .82s .28s cubic-bezier(.16,.82,.18,1) both;
}
.bloom2-hero.is-awake .bloom2-hero-names{
  animation:b2HeroCopy 1s .40s cubic-bezier(.16,.82,.18,1) both;
}
.bloom2-hero.is-awake .bloom2-hero-date{
  animation:b2HeroCopy .88s .55s cubic-bezier(.16,.82,.18,1) both;
}
.bloom2-hero.is-awake .bloom2-primary{
  animation:b2HeroCopy .82s .68s cubic-bezier(.16,.82,.18,1) both;
}
@keyframes b2HeroFrame{
  from{opacity:0;transform:translateY(24px) scale(.985)}
  to{opacity:1;transform:none}
}
@keyframes b2HeroFlowerLeft{
  from{opacity:0;transform:translateX(-30px)}
  to{opacity:.70;transform:none}
}
@keyframes b2HeroFlowerRight{
  from{opacity:0;transform:translateX(30px) scaleX(-1)}
  to{opacity:.70;transform:scaleX(-1)}
}
@keyframes b2HeroCopy{
  from{opacity:0;transform:translateY(16px)}
  to{opacity:1;transform:none}
}

/* ==========================================================
   6. FORCED DEVICE + RESPONSIVE
   ========================================================== */

.bloom2-root.device-mobile .bloom2-hero,
.bloom2-root.device-tablet .bloom2-hero{min-height:690px}
.bloom2-root.device-mobile .bloom2-hero{padding:72px 17px 68px}
.bloom2-root.device-mobile .bloom2-hero-flower{width:82vw;opacity:.55}
.bloom2-root.device-mobile .bloom2-hero-flower-left{left:-51%}
.bloom2-root.device-mobile .bloom2-hero-flower-right{right:-51%}
.bloom2-root.device-mobile .bloom2-hero-frame{
  min-height:545px;
  padding:62px 20px 52px;
  border-radius:220px 220px 22px 22px;
}
.bloom2-root.device-mobile .bloom2-hero-names{font-size:57px}
.bloom2-root.device-mobile .bloom2-scene{padding:78px 19px}
.bloom2-root.device-mobile .bloom2-story-grid,
.bloom2-root.device-mobile .bloom2-location-grid,
.bloom2-root.device-mobile .bloom2-guestbook-grid{
  grid-template-columns:1fr;
  gap:36px;
}
.bloom2-root.device-mobile .bloom2-story{
  background:linear-gradient(180deg,var(--b2-white) 0 47%,#f1e5dc 47% 100%);
}
.bloom2-root.device-mobile .bloom2-story-photo{min-height:430px}
.bloom2-root.device-mobile .bloom2-vine::before{
  left:13px;
  transform:translateX(0) scaleY(1);
}
.bloom2-root.device-mobile.bloom2-motion .bloom2-vine.bloom2-reveal:not(.is-in)::before{
  transform:scaleY(0);
}
.bloom2-root.device-mobile .bloom2-moment{
  grid-template-columns:28px 1fr;
  min-height:126px;
}
.bloom2-root.device-mobile .bloom2-moment-dot{grid-column:1;grid-row:1}
.bloom2-root.device-mobile .bloom2-moment-card,
.bloom2-root.device-mobile .bloom2-moment:nth-child(odd) .bloom2-moment-card,
.bloom2-root.device-mobile .bloom2-moment:nth-child(even) .bloom2-moment-card{
  grid-column:2;
  justify-self:stretch;
  width:100%;
  text-align:left;
}
.bloom2-root.device-mobile .bloom2-collage.gallery-count-1,
.bloom2-root.device-mobile .bloom2-collage.gallery-count-2,
.bloom2-root.device-mobile .bloom2-collage.gallery-count-3,
.bloom2-root.device-mobile .bloom2-collage.gallery-count-4,
.bloom2-root.device-mobile .bloom2-collage.gallery-count-5{
  grid-template-columns:1fr;
  grid-template-rows:auto;
}
.bloom2-root.device-mobile .bloom2-collage .bloom2-photo{
  grid-column:auto!important;
  grid-row:auto!important;
  min-height:0!important;
  aspect-ratio:4/5;
  border-radius:18px!important;
}
.bloom2-root.device-mobile .bloom2-collage .bloom2-photo:first-child{
  aspect-ratio:4/5;
  border-radius:150px 150px 18px 18px!important;
}
.bloom2-root.device-mobile .bloom2-gallery-empty{
  min-height:390px;
  grid-template-columns:1fr .78fr;
  padding:22px;
}
.bloom2-root.device-mobile .bloom2-empty-frame:nth-child(3){display:none}
.bloom2-root.device-mobile .bloom2-empty-frame:nth-child(1){min-height:310px}
.bloom2-root.device-mobile .bloom2-empty-frame:nth-child(2){min-height:235px}
.bloom2-root.device-mobile .bloom2-gallery-empty-copy{width:82%;font-size:24px}
.bloom2-root.device-mobile .bloom2-response-card{padding:60px 24px 54px}
.bloom2-root.device-mobile .bloom2-rsvp-checks{gap:12px;font-size:15px}
.bloom2-root.device-mobile .bloom2-location-card,
.bloom2-root.device-mobile .bloom2-map,
.bloom2-root.device-mobile .bloom2-guestbook-book{min-height:370px}
.bloom2-root.device-mobile .bloom2-book-qr{width:min(62%,190px);padding:15px 15px 12px}
.bloom2-root.device-mobile .bloom2-signature{min-height:126px;padding:30px 18px 32px}
.bloom2-root.device-mobile .bloom2-signature-prefix{font-size:10px}
.bloom2-root.device-mobile .bloom2-signature-brand{font-size:27px}
.bloom2-root.device-mobile.bloom2-motion .bloom2-reveal[data-b2-kind="left"],
.bloom2-root.device-mobile.bloom2-motion .bloom2-reveal[data-b2-kind="right"]{
  transform:translate3d(0,30px,0);
}

@media(max-width:720px){
  .bloom2-envelope-stage{width:min(88vw,420px);height:min(64vw,300px);min-height:240px}
  .bloom2-envelope-seal{width:68px;height:68px}
  .bloom2-envelope-names{font-size:39px}
  .bloom2-intro-hint{font-size:8px}
  .bloom2-hero{min-height:700px;padding:72px 17px 68px}
  .bloom2-hero-flower{width:82vw;opacity:.55}
  .bloom2-hero-flower-left{left:-51%}
  .bloom2-hero-flower-right{right:-51%}
  .bloom2-hero-frame{
    min-height:550px;
    padding:62px 20px 52px;
    border-radius:220px 220px 22px 22px;
  }
  .bloom2-hero-names{font-size:57px}
  .bloom2-scene{padding:78px 19px}
  .bloom2-title{font-size:48px}
  .bloom2-story-grid,.bloom2-location-grid,.bloom2-guestbook-grid{
    grid-template-columns:1fr;
    gap:36px;
  }
  .bloom2-story{background:linear-gradient(180deg,var(--b2-white) 0 47%,#f1e5dc 47% 100%)}
  .bloom2-story-photo{min-height:430px}
  .bloom2-vine::before{left:13px;transform:scaleY(1)}
  .bloom2-root.bloom2-motion .bloom2-vine.bloom2-reveal:not(.is-in)::before{transform:scaleY(0)}
  .bloom2-moment{grid-template-columns:28px 1fr;min-height:126px}
  .bloom2-moment-dot{grid-column:1;grid-row:1}
  .bloom2-moment-card,
  .bloom2-moment:nth-child(odd) .bloom2-moment-card,
  .bloom2-moment:nth-child(even) .bloom2-moment-card{
    grid-column:2;
    justify-self:stretch;
    width:100%;
    text-align:left;
  }
  .bloom2-collage.gallery-count-1,
  .bloom2-collage.gallery-count-2,
  .bloom2-collage.gallery-count-3,
  .bloom2-collage.gallery-count-4,
  .bloom2-collage.gallery-count-5{
    grid-template-columns:1fr;
    grid-template-rows:auto;
  }
  .bloom2-collage .bloom2-photo{
    grid-column:auto!important;
    grid-row:auto!important;
    min-height:0!important;
    aspect-ratio:4/5;
    border-radius:18px!important;
  }
  .bloom2-collage .bloom2-photo:first-child{border-radius:150px 150px 18px 18px!important}
  .bloom2-gallery-empty{min-height:390px;grid-template-columns:1fr .78fr;padding:22px}
  .bloom2-empty-frame:nth-child(3){display:none}
  .bloom2-gallery-empty-copy{width:82%;font-size:24px}
  .bloom2-response-card{padding:60px 24px 54px}
  .bloom2-rsvp-checks{gap:12px;font-size:15px}
  .bloom2-location-card,.bloom2-map,.bloom2-guestbook-book{min-height:370px}
  .bloom2-countdown-grid{gap:6px}
  .bloom2-countdown-cell{padding:20px 9px}
  .bloom2-countdown-value{font-size:35px}
}

@media(prefers-reduced-motion:reduce){
  .bloom2-root *,
  .bloom2-intro *{
    animation:none!important;
    transition:none!important;
  }
  .bloom2-root.bloom2-motion .bloom2-reveal{
    opacity:1!important;
    transform:none!important;
  }
}

/* ==========================================================
   VELORA BLOOM 2.0 — FINAL POLISH 4C.3
   ========================================================== */

/* ENVELOPE */
.bloom2-envelope-stage{
  width:min(84vw,470px);
  height:min(59vw,330px);
  min-height:255px;
  transform:translateY(-1.5vh);
}
.bloom2-envelope-back{
  background:
    radial-gradient(circle at 50% 35%,rgba(255,255,255,.75),transparent 42%),
    linear-gradient(180deg,#faf3ec 0%,#f0e2d7 100%);
}
.bloom2-envelope-back::after{
  inset:11px;
  border-color:rgba(145,101,94,.14);
}
.bloom2-envelope-card{
  left:8.5%;
  right:8.5%;
  top:9%;
  min-height:90%;
  padding:34px 27px 54px;
  background:
    radial-gradient(circle at 50% 17%,rgba(255,255,255,.96),transparent 36%),
    linear-gradient(180deg,#fffdf9 0%,#f9f0e8 100%);
  box-shadow:0 12px 30px rgba(71,47,39,.09);
}
.bloom2-envelope-card::after{
  width:92px;
  height:78px;
  top:-24px;
  right:-17px;
  opacity:.38;
}
.bloom2-envelope-pocket::before,
.bloom2-envelope-pocket::after{
  background:linear-gradient(180deg,#f5e9df,#ecdbcf);
}
.bloom2-envelope-bottom{
  height:54%;
  background:linear-gradient(180deg,#f7ede5,#ead8ca);
}
.bloom2-envelope-flap{
  height:62%;
  background:
    linear-gradient(rgba(250,242,236,.30),rgba(247,234,225,.34)),
    url("/velora/templates/bloom/bloom-floral-real.jpg") center 44%/cover no-repeat;
  filter:saturate(.76) brightness(1.035);
}
.bloom2-envelope-front-label{
  position:absolute;
  z-index:7;
  left:50%;
  bottom:16%;
  width:48%;
  min-height:65px;
  display:grid;
  grid-template-columns:1fr auto 1fr;
  align-items:center;
  gap:8px;
  transform:translateX(-50%);
  padding:9px 12px;
  border:1px solid rgba(125,88,80,.13);
  background:rgba(255,250,245,.60);
  color:#8b756b;
  pointer-events:none;
}
.bloom2-envelope-front-label span{
  font-size:6px;
  font-weight:700;
  letter-spacing:.14em;
  line-height:1.35;
  text-transform:uppercase;
}
.bloom2-envelope-front-label span:last-child{text-align:right}
.bloom2-envelope-front-label strong{
  font-family:"Cormorant Garamond",serif;
  font-size:21px;
  line-height:1;
  font-weight:600;
  color:#80595a;
}
.bloom2-intro.is-opening .bloom2-envelope-front-label{
  animation:b2FrontLabelOut .28s ease forwards;
}
@keyframes b2FrontLabelOut{to{opacity:0}}
.bloom2-intro.is-opening .bloom2-envelope-flap{
  animation:b2FlapOpen43 .84s .11s cubic-bezier(.17,.76,.18,1) forwards;
}
.bloom2-intro.is-opening .bloom2-envelope-card{
  animation:b2LetterRise43 1.38s .49s cubic-bezier(.16,.82,.18,1) forwards;
}
.bloom2-intro.is-opening .bloom2-envelope-stage{
  animation:b2EnvelopeSettle43 1.92s .18s cubic-bezier(.16,.82,.18,1) forwards;
}
@keyframes b2FlapOpen43{
  0%{transform:rotateX(0deg)}
  58%{transform:rotateX(-158deg)}
  100%{transform:rotateX(-178deg)}
}
@keyframes b2LetterRise43{
  0%{transform:translateY(0) scale(1);opacity:1}
  64%{transform:translateY(-46%) scale(1.025);opacity:1}
  82%{transform:translateY(-53%) scale(1.035);opacity:.96}
  100%{transform:translateY(-59%) scale(1.04);opacity:0}
}
@keyframes b2EnvelopeSettle43{
  0%,48%{transform:translateY(-1.5vh) scale(1);opacity:1}
  78%{transform:translateY(2vh) scale(.97);opacity:.92}
  100%{transform:translateY(8vh) scale(.91);opacity:0}
}

/* LOCATION — remove venue illustration completely */
.bloom2-location{
  background:
    radial-gradient(circle at 50% 0%,rgba(255,255,255,.35),transparent 38%),
    #eee4da;
}
.bloom2-location-card{
  min-height:430px;
  justify-content:center;
  padding:48px 44px;
  border-radius:28px;
  background:linear-gradient(180deg,rgba(255,253,249,.96),rgba(249,241,234,.96));
  box-shadow:0 18px 48px rgba(82,57,48,.07);
}
.bloom2-location-card::before{
  content:"";
  position:absolute;
  inset:12px;
  border:1px solid rgba(135,96,86,.12);
  border-radius:20px;
  pointer-events:none;
}
.bloom2-location-card::after{
  content:"";
  position:absolute;
  top:0;
  left:50%;
  width:1px;
  height:42px;
  transform:translateX(-50%);
  background:linear-gradient(rgba(126,83,82,.32),transparent);
  pointer-events:none;
}
.bloom2-location-card .bloom2-title{
  font-size:clamp(42px,4.8vw,64px);
}
.bloom2-location-divider{
  display:block;
  width:54px;
  height:1px;
  margin:27px 0 0;
  background:rgba(126,83,82,.30);
}
.bloom2-venue{
  margin-top:23px;
  font-size:27px;
}
.bloom2-map{
  min-height:430px;
  border-radius:28px;
  box-shadow:0 18px 48px rgba(82,57,48,.07);
}

/* RSVP — only real CTA */
.bloom2-rsvp-checks{display:none!important}
.bloom2-response-card{
  padding-top:82px;
  padding-bottom:74px;
}
.bloom2-response-card .bloom2-deadline{
  margin-top:26px;
}
.bloom2-response-card .bloom2-primary{
  margin-top:27px;
}

/* MOBILE */
.bloom2-root.device-mobile .bloom2-location-card,
.bloom2-root.device-mobile .bloom2-map{
  min-height:0;
}
.bloom2-root.device-mobile .bloom2-location-card{
  padding:58px 24px 52px;
  border-radius:24px;
}
.bloom2-root.device-mobile .bloom2-location-card::before{
  inset:10px;
  border-radius:17px;
}
.bloom2-root.device-mobile .bloom2-location-card .bloom2-title{
  font-size:46px;
  line-height:.94;
}
.bloom2-root.device-mobile .bloom2-venue{
  font-size:24px;
}
.bloom2-root.device-mobile .bloom2-map{
  min-height:340px;
  border-radius:24px;
}
.bloom2-root.device-mobile .bloom2-response-card{
  padding:62px 24px 58px;
}
.bloom2-root.device-mobile .bloom2-response-card::after{
  width:118px;
  height:118px;
  right:-38px;
  top:-42px;
  opacity:.42;
}
.bloom2-root.device-tablet .bloom2-location-card,
.bloom2-root.device-tablet .bloom2-map{
  border-radius:26px;
}

@media(max-width:720px){
  .bloom2-envelope-stage{
    width:min(89vw,420px);
    height:min(65vw,302px);
    min-height:242px;
  }
  .bloom2-envelope-front-label{
    width:55%;
    min-height:58px;
    bottom:14%;
    padding:8px 9px;
  }
  .bloom2-envelope-front-label span{font-size:5px}
  .bloom2-envelope-front-label strong{font-size:19px}
  .bloom2-location-card{
    min-height:0;
    padding:58px 24px 52px;
    border-radius:24px;
  }
  .bloom2-location-card::before{
    inset:10px;
    border-radius:17px;
  }
  .bloom2-location-card .bloom2-title{
    font-size:46px;
    line-height:.94;
  }
  .bloom2-venue{font-size:24px}
  .bloom2-map{
    min-height:340px;
    border-radius:24px;
  }
  .bloom2-response-card{
    padding:62px 24px 58px;
  }
}

/* ==========================================================
   VELORA BLOOM 2.0 — REAL ENVELOPE 4C.4
   Original VELORA stationery interaction.
   ========================================================== */

.bloom2-envelope-real-stage{
  position:relative;
  width:min(86vw,500px);
  aspect-ratio:1.52;
  perspective:1700px;
  transform:translateY(-1.5vh);
}
.bloom2-envelope-real-shadow{
  position:absolute;
  z-index:0;
  left:8%;
  right:8%;
  bottom:-12%;
  height:25%;
  border-radius:50%;
  background:rgba(74,48,40,.20);
  filter:blur(24px);
  transform:scaleX(.95);
  opacity:.48;
}
.bloom2-envelope-real-shell{
  position:absolute;
  inset:0;
  z-index:1;
  transform-style:preserve-3d;
  border-radius:7px;
  filter:drop-shadow(0 25px 38px rgba(73,48,40,.16));
}
.bloom2-envelope-real-back{
  position:absolute;
  inset:0;
  z-index:1;
  overflow:hidden;
  border:1px solid rgba(117,86,75,.16);
  border-radius:7px;
  background:
    radial-gradient(circle at 50% 25%,rgba(255,255,255,.82),transparent 42%),
    linear-gradient(180deg,#fbf4ed 0%,#f0dfd2 100%);
}
.bloom2-envelope-real-back::before{
  content:"";
  position:absolute;
  inset:10px;
  border:1px solid rgba(142,101,92,.09);
  border-radius:3px;
}
.bloom2-envelope-real-letter{
  position:absolute;
  z-index:3;
  left:7.5%;
  right:7.5%;
  bottom:7%;
  height:88%;
  display:flex;
  flex-direction:column;
  align-items:center;
  justify-content:center;
  padding:35px 28px 44px;
  text-align:center;
  overflow:hidden;
  opacity:0;
  transform:translate3d(0,20%,0);
  background:
    radial-gradient(circle at 50% 8%,rgba(255,255,255,.98),transparent 32%),
    linear-gradient(180deg,#fffdf9 0%,#f9f0e8 100%);
  border:1px solid rgba(119,87,76,.16);
  box-shadow:0 8px 22px rgba(73,47,39,.08);
  will-change:transform,opacity;
}
.bloom2-envelope-real-letter-border{
  position:absolute;
  inset:10px;
  border:1px solid rgba(164,113,105,.17);
  pointer-events:none;
}
.bloom2-envelope-real-letter::after{
  content:"";
  position:absolute;
  width:100px;
  height:86px;
  right:-20px;
  top:-24px;
  opacity:.30;
  transform:rotate(16deg);
  background:url("/velora/templates/bloom/bloom-botanical.svg") center/contain no-repeat;
}
.bloom2-envelope-real-kicker{
  position:relative;
  z-index:2;
  margin:0 0 11px;
  max-width:300px;
  font-size:8px;
  line-height:1.55;
  font-weight:700;
  letter-spacing:.22em;
  text-transform:uppercase;
  color:#8c756d;
}
.bloom2-envelope-real-names{
  position:relative;
  z-index:2;
  margin:0;
  max-width:380px;
  font-family:"Cormorant Garamond",Georgia,serif;
  font-size:clamp(43px,7.8vw,61px);
  line-height:.88;
  font-weight:600;
  letter-spacing:-.045em;
  color:#40332d;
}
.bloom2-envelope-real-date{
  position:relative;
  z-index:2;
  margin:14px 0 0;
  max-width:270px;
  font-size:8px;
  line-height:1.65;
  font-weight:700;
  letter-spacing:.12em;
  text-transform:uppercase;
  color:#8a746b;
}
.bloom2-envelope-real-flourish{
  position:relative;
  z-index:2;
  width:68px;
  height:38px;
  margin-top:13px;
  opacity:.36;
  background:url("/velora/templates/bloom/bloom-flourish.svg") center/contain no-repeat;
}
.bloom2-envelope-real-front{
  position:absolute;
  z-index:4;
  inset:0;
  overflow:hidden;
  border-radius:7px;
  background:linear-gradient(180deg,#f5e8dd 0%,#ead7c9 100%);
  clip-path:polygon(0 28%,50% 66%,100% 28%,100% 100%,0 100%);
}
.bloom2-envelope-real-front::before{
  content:"";
  position:absolute;
  inset:0;
  background:radial-gradient(circle at 50% 88%,rgba(255,255,255,.23),transparent 44%);
}
.bloom2-envelope-real-front-seam{
  position:absolute;
  top:39%;
  width:56%;
  height:1px;
  background:rgba(119,87,76,.18);
  transform-origin:center;
}
.bloom2-envelope-real-front-seam.seam-left{
  left:-3%;
  transform:rotate(28deg);
}
.bloom2-envelope-real-front-seam.seam-right{
  right:-3%;
  transform:rotate(-28deg);
}
.bloom2-envelope-real-flap{
  position:absolute;
  z-index:6;
  left:0;
  right:0;
  top:0;
  height:62%;
  transform-origin:50% 0%;
  transform-style:preserve-3d;
  will-change:transform;
}
.bloom2-envelope-real-flap-face{
  position:absolute;
  inset:0;
  display:block;
  clip-path:polygon(0 0,100% 0,50% 100%);
  backface-visibility:hidden;
  -webkit-backface-visibility:hidden;
}
.bloom2-envelope-real-flap-face.flap-front{
  z-index:2;
  background:
    radial-gradient(circle at 50% 24%,rgba(255,255,255,.76),transparent 45%),
    linear-gradient(180deg,#faf2ea 0%,#ead7c9 100%);
}
.bloom2-envelope-real-flap-face.flap-liner{
  z-index:1;
  transform:rotateX(180deg);
  background:
    linear-gradient(rgba(249,239,232,.10),rgba(249,239,232,.18)),
    url("/velora/templates/bloom/bloom-floral-real.jpg") center 45%/cover no-repeat;
  filter:saturate(.76) brightness(1.03);
}
.bloom2-envelope-real-seal{
  position:absolute;
  z-index:8;
  left:50%;
  top:57.5%;
  width:62px;
  height:62px;
  display:grid;
  place-items:center;
  transform:translate(-50%,-50%) rotate(-2deg);
  border:0;
  border-radius:48% 52% 46% 54% / 53% 47% 55% 45%;
  cursor:pointer;
  color:#fff8f1;
  background:
    radial-gradient(circle at 34% 28%,#ca9691 0%,#a86b6c 47%,#7d494d 100%);
  box-shadow:
    0 8px 18px rgba(82,46,48,.30),
    0 1px 0 rgba(255,255,255,.28) inset,
    0 -6px 10px rgba(74,38,42,.19) inset;
}
.bloom2-envelope-real-seal-ring{
  position:absolute;
  inset:7px;
  border:1px solid rgba(255,245,237,.40);
  border-radius:50%;
}
.bloom2-envelope-real-seal strong{
  position:relative;
  z-index:2;
  margin-top:-4px;
  font-family:"Cormorant Garamond",Georgia,serif;
  font-size:21px;
  line-height:1;
  font-weight:700;
  letter-spacing:.055em;
}
.bloom2-envelope-real-seal small{
  position:absolute;
  z-index:2;
  bottom:11px;
  font-size:4px;
  font-weight:700;
  letter-spacing:.18em;
  opacity:.78;
}
.bloom2-intro.is-opening{
  animation:b2IntroExit44 2.56s cubic-bezier(.2,.7,.2,1) both;
}
.bloom2-intro.is-opening .bloom2-envelope-real-seal{
  animation:b2SealRelease44 .36s cubic-bezier(.2,.7,.2,1) forwards;
}
.bloom2-intro.is-opening .bloom2-envelope-real-flap{
  animation:b2FlapOpen44 .92s .20s cubic-bezier(.17,.76,.18,1) forwards;
}
.bloom2-intro.is-opening .bloom2-envelope-real-letter{
  animation:b2LetterOut44 1.46s .88s cubic-bezier(.16,.82,.18,1) forwards;
}
.bloom2-intro.is-opening .bloom2-envelope-real-shell{
  animation:b2EnvelopeGround44 2.30s .18s cubic-bezier(.16,.82,.18,1) forwards;
}
.bloom2-intro.is-opening .bloom2-envelope-real-shadow{
  animation:b2EnvelopeShadow44 2.28s .18s ease forwards;
}
@keyframes b2SealRelease44{
  0%{opacity:1;transform:translate(-50%,-50%) rotate(-2deg) scale(1)}
  42%{transform:translate(-50%,-50%) rotate(3deg) scale(1.07)}
  100%{opacity:0;transform:translate(-50%,-50%) rotate(8deg) scale(.64)}
}
@keyframes b2FlapOpen44{
  0%{transform:rotateX(0deg)}
  45%{transform:rotateX(-92deg)}
  100%{transform:rotateX(-178deg)}
}
@keyframes b2LetterOut44{
  0%{opacity:0;transform:translate3d(0,20%,0) scale(.985)}
  12%{opacity:1}
  68%{opacity:1;transform:translate3d(0,-70%,0) scale(1.018)}
  88%{opacity:1;transform:translate3d(0,-82%,0) scale(1.026)}
  100%{opacity:0;transform:translate3d(0,-88%,0) scale(1.03)}
}
@keyframes b2EnvelopeGround44{
  0%,52%{transform:translate3d(0,0,0) scale(1);opacity:1}
  78%{transform:translate3d(0,2vh,0) scale(.985);opacity:.98}
  100%{transform:translate3d(0,7vh,0) scale(.94);opacity:0}
}
@keyframes b2EnvelopeShadow44{
  0%,55%{opacity:.48;transform:scaleX(.95)}
  100%{opacity:0;transform:scaleX(.72)}
}
@keyframes b2IntroExit44{
  0%,62%{opacity:1}
  100%{opacity:0}
}
.bloom2-envelope-stage,
.bloom2-envelope-front-label{
  display:none!important;
}
@media(max-width:720px){
  .bloom2-envelope-real-stage{
    width:min(91vw,430px);
    aspect-ratio:1.48;
  }
  .bloom2-envelope-real-letter{
    left:7%;
    right:7%;
    padding:31px 20px 40px;
  }
  .bloom2-envelope-real-names{font-size:40px}
  .bloom2-envelope-real-kicker{font-size:7px}
  .bloom2-envelope-real-date{font-size:7px}
  .bloom2-envelope-real-seal{
    width:58px;
    height:58px;
    top:57%;
  }
  .bloom2-envelope-real-seal strong{font-size:19px}
  .bloom2-intro-hint{
    bottom:max(26px,4svh);
    font-size:8px;
  }
}

/* ==========================================================
   VELORA BLOOM 2.0 — PREMIUM ENVELOPE MATERIALS 4C.5
   Richer paper texture, more realistic seal, slower motion.
   ========================================================== */

.bloom2-envelope-real-stage{
  width:min(88vw,520px);
  aspect-ratio:1.56;
  perspective:1850px;
  transform:translateY(-1.2vh);
}

.bloom2-envelope-real-shadow{
  left:9%;
  right:9%;
  bottom:-13%;
  height:26%;
  background:
    radial-gradient(circle at 50% 50%,rgba(56,35,29,.22) 0%,rgba(56,35,29,.10) 48%,rgba(56,35,29,0) 72%);
  filter:blur(28px);
  opacity:.56;
}

.bloom2-envelope-real-shell{
  border-radius:9px;
  filter:drop-shadow(0 30px 46px rgba(73,48,40,.15));
}

.bloom2-envelope-real-papergrain{
  position:absolute;
  inset:0;
  pointer-events:none;
  opacity:.18;
  mix-blend-mode:multiply;
  background:
    repeating-linear-gradient(
      0deg,
      rgba(120,98,87,.04) 0,
      rgba(120,98,87,.04) .9px,
      rgba(255,255,255,0) .9px,
      rgba(255,255,255,0) 3px
    ),
    repeating-linear-gradient(
      90deg,
      rgba(255,255,255,.03) 0,
      rgba(255,255,255,.03) 2px,
      rgba(0,0,0,0) 2px,
      rgba(0,0,0,0) 5px
    );
}
.bloom2-envelope-real-papergrain.back-grain{ z-index:2; border-radius:9px; }
.bloom2-envelope-real-papergrain.front-grain{ z-index:2; }

.bloom2-envelope-real-back{
  border:1px solid rgba(117,86,75,.18);
  border-radius:9px;
  background:
    linear-gradient(180deg,rgba(255,255,255,.55) 0%,rgba(255,255,255,0) 24%),
    radial-gradient(circle at 22% 18%,rgba(255,255,255,.55),transparent 26%),
    radial-gradient(circle at 80% 70%,rgba(202,176,162,.10),transparent 34%),
    linear-gradient(180deg,#fbf5ef 0%,#f0dfd2 52%,#ead8ca 100%);
}
.bloom2-envelope-real-back::before{
  inset:11px;
  border:1px solid rgba(142,101,92,.10);
  border-radius:4px;
}

.bloom2-envelope-real-letter{
  left:7.4%;
  right:7.4%;
  bottom:7.3%;
  height:88.2%;
  background:
    linear-gradient(180deg,rgba(255,255,255,.70) 0%,rgba(255,255,255,0) 18%),
    radial-gradient(circle at 50% 8%,rgba(255,255,255,.98),transparent 32%),
    linear-gradient(180deg,#fffdfa 0%,#f7eee7 100%);
  box-shadow:
    0 9px 24px rgba(73,47,39,.09),
    0 1px 0 rgba(255,255,255,.75) inset;
}

.bloom2-envelope-real-front{
  border-bottom-left-radius:9px;
  border-bottom-right-radius:9px;
  background:
    linear-gradient(180deg,rgba(255,255,255,.33) 0%,rgba(255,255,255,0) 26%),
    linear-gradient(180deg,#f6eade 0%,#ebd8ca 58%,#e2ccbd 100%);
  clip-path:polygon(0 28%,50% 66.5%,100% 28%,100% 100%,0 100%);
}
.bloom2-envelope-real-front::before{
  background:
    radial-gradient(circle at 50% 92%,rgba(255,255,255,.20),transparent 42%),
    linear-gradient(180deg,rgba(255,255,255,.05),rgba(0,0,0,0));
}
.bloom2-envelope-real-front-edge{
  position:absolute;
  left:3.8%;
  right:3.8%;
  bottom:3.2%;
  height:1px;
  background:rgba(126,92,80,.18);
  opacity:.9;
}
.bloom2-envelope-real-front-seam{
  top:39.2%;
  height:1.15px;
  background:rgba(119,87,76,.24);
}

.bloom2-envelope-real-flap{
  height:62.5%;
}
.bloom2-envelope-real-flap-face.flap-front{
  background:
    linear-gradient(180deg,rgba(255,255,255,.52) 0%,rgba(255,255,255,0) 26%),
    radial-gradient(circle at 50% 26%,rgba(255,255,255,.54),transparent 42%),
    linear-gradient(180deg,#fbf3eb 0%,#ecdacc 100%);
}
.bloom2-envelope-real-flap-face.flap-liner{
  background:
    linear-gradient(rgba(248,240,235,.18),rgba(248,240,235,.20)),
    radial-gradient(circle at 50% 20%,rgba(255,255,255,.26),transparent 30%),
    url("/velora/templates/bloom/bloom-floral-real.jpg") center 44%/cover no-repeat;
  filter:saturate(.80) brightness(1.02) contrast(1.01);
}
.bloom2-envelope-real-flap-edge{
  position:absolute;
  left:10.5%;
  right:10.5%;
  top:9%;
  height:1px;
  background:rgba(116,83,72,.12);
  z-index:3;
  pointer-events:none;
}

.bloom2-envelope-real-seal{
  top:57.1%;
  width:68px;
  height:68px;
  border-radius:50% 46% 52% 48% / 49% 54% 46% 51%;
  background:
    radial-gradient(circle at 32% 28%,#d8a49f 0%,#c38883 20%,#a65f63 46%,#854a51 73%,#733b42 100%);
  box-shadow:
    0 12px 22px rgba(82,46,48,.30),
    0 1px 0 rgba(255,255,255,.25) inset,
    0 -8px 13px rgba(69,34,40,.24) inset;
  overflow:hidden;
  isolation:isolate;
}
.bloom2-envelope-real-seal:hover{
  transform:translate(-50%,-50%) rotate(-2deg) scale(1.03);
}
.bloom2-envelope-real-seal-shadow{
  position:absolute;
  inset:0;
  z-index:1;
  background:
    radial-gradient(circle at 35% 28%,rgba(255,255,255,.18),transparent 18%),
    radial-gradient(circle at 68% 76%,rgba(78,28,34,.26),transparent 28%);
}
.bloom2-envelope-real-seal-ring{
  inset:8px;
  border:1px solid rgba(255,245,237,.30);
}
.bloom2-envelope-real-seal-grain{
  position:absolute;
  inset:9px;
  z-index:1;
  border-radius:50%;
  opacity:.16;
  background:
    repeating-radial-gradient(circle at 50% 50%, rgba(255,255,255,.12) 0 1px, rgba(0,0,0,0) 1px 4px);
}
.bloom2-envelope-real-seal strong{
  z-index:2;
  margin-top:-5px;
  font-size:22px;
  text-shadow:0 1px 0 rgba(72,31,35,.20);
}
.bloom2-envelope-real-seal small{
  z-index:2;
  bottom:11px;
  letter-spacing:.20em;
  opacity:.72;
}

.bloom2-intro.is-opening{
  animation:b2IntroExit45 3.06s cubic-bezier(.2,.7,.2,1) both;
}
.bloom2-intro.is-opening .bloom2-envelope-real-seal{
  animation:
    b2SealPress45 .18s ease-out forwards,
    b2SealBreak45 .58s .16s cubic-bezier(.19,.82,.18,1) forwards;
}
.bloom2-intro.is-opening .bloom2-envelope-real-flap{
  animation:b2FlapOpen45 1.14s .34s cubic-bezier(.16,.76,.16,1) forwards;
}
.bloom2-intro.is-opening .bloom2-envelope-real-letter{
  animation:b2LetterOut45 1.76s 1.06s cubic-bezier(.15,.80,.17,1) forwards;
}
.bloom2-intro.is-opening .bloom2-envelope-real-shell{
  animation:b2EnvelopeGround45 2.64s .26s cubic-bezier(.16,.82,.18,1) forwards;
}
.bloom2-intro.is-opening .bloom2-envelope-real-shadow{
  animation:b2EnvelopeShadow45 2.60s .24s ease forwards;
}
.bloom2-intro.is-opening .bloom2-intro-hint{
  animation:b2HintOut45 .32s ease forwards;
}

@keyframes b2SealPress45{
  0%{transform:translate(-50%,-50%) rotate(-2deg) scale(1)}
  100%{transform:translate(-50%,-50%) rotate(-1deg) scale(.95)}
}
@keyframes b2SealBreak45{
  0%{opacity:1;transform:translate(-50%,-50%) rotate(-1deg) scale(.95)}
  42%{opacity:1;transform:translate(-50%,-50%) rotate(4deg) scale(1.08)}
  100%{opacity:0;transform:translate(-50%,-49%) rotate(10deg) scale(.64)}
}
@keyframes b2FlapOpen45{
  0%{transform:rotateX(0deg)}
  32%{transform:rotateX(-56deg)}
  68%{transform:rotateX(-132deg)}
  100%{transform:rotateX(-178deg)}
}
@keyframes b2LetterOut45{
  0%{opacity:0;transform:translate3d(0,21%,0) scale(.988)}
  8%{opacity:.86}
  20%{opacity:1}
  62%{opacity:1;transform:translate3d(0,-58%,0) scale(1.012)}
  86%{opacity:1;transform:translate3d(0,-80%,0) scale(1.020)}
  100%{opacity:0;transform:translate3d(0,-92%,0) scale(1.026)}
}
@keyframes b2EnvelopeGround45{
  0%,48%{transform:translate3d(0,0,0) scale(1);opacity:1}
  72%{transform:translate3d(0,1.2vh,0) scale(.991);opacity:1}
  100%{transform:translate3d(0,7.2vh,0) scale(.944);opacity:0}
}
@keyframes b2EnvelopeShadow45{
  0%,50%{opacity:.56;transform:scaleX(1)}
  100%{opacity:0;transform:scaleX(.72)}
}
@keyframes b2HintOut45{
  to{opacity:0;transform:translateX(-50%) translateY(5px)}
}
@keyframes b2IntroExit45{
  0%,64%{opacity:1}
  100%{opacity:0}
}

@media(max-width:720px){
  .bloom2-envelope-real-stage{
    width:min(92vw,430px);
    aspect-ratio:1.50;
  }
  .bloom2-envelope-real-letter{
    left:7%;
    right:7%;
    padding:30px 21px 40px;
  }
  .bloom2-envelope-real-seal{
    width:62px;
    height:62px;
    top:57%;
  }
  .bloom2-envelope-real-seal strong{
    font-size:20px;
  }
}

@media(prefers-reduced-motion:reduce){
  .bloom2-intro.is-opening .bloom2-envelope-real-seal,
  .bloom2-intro.is-opening .bloom2-envelope-real-flap,
  .bloom2-intro.is-opening .bloom2-envelope-real-letter,
  .bloom2-intro.is-opening .bloom2-envelope-real-shell,
  .bloom2-intro.is-opening .bloom2-envelope-real-shadow,
  .bloom2-intro.is-opening .bloom2-intro-hint{
    animation:none!important;
  }
}

/* ==========================================================
   VELORA BLOOM 2.0 — ENVELOPE REALISM REFINEMENT 4C.6
   More realistic materiality + flap disappears behind.
   ========================================================== */

.bloom2-envelope-real-stage{
  width:min(88vw,530px);
  aspect-ratio:1.58;
  perspective:2200px;
  transform:translateY(-1.1vh);
}

.bloom2-envelope-real-shadow{
  left:8%;
  right:8%;
  bottom:-14%;
  height:27%;
  background:
    radial-gradient(circle at 50% 55%, rgba(56,35,29,.24) 0%, rgba(56,35,29,.12) 42%, rgba(56,35,29,0) 72%);
  filter:blur(32px);
  opacity:.58;
}

.bloom2-envelope-real-shell{
  overflow:visible;
  border-radius:10px;
  transform-style:preserve-3d;
  filter:drop-shadow(0 34px 54px rgba(69,45,38,.18));
}

.bloom2-envelope-real-back,
.bloom2-envelope-real-front,
.bloom2-envelope-real-letter,
.bloom2-envelope-real-flap,
.bloom2-envelope-real-seal{
  backface-visibility:hidden;
  -webkit-backface-visibility:hidden;
}

.bloom2-envelope-real-back{
  border:1px solid rgba(119,88,77,.20);
  border-radius:10px;
  background:
    linear-gradient(180deg, rgba(255,255,255,.58) 0%, rgba(255,255,255,0) 22%),
    radial-gradient(circle at 18% 14%, rgba(255,255,255,.52), transparent 28%),
    radial-gradient(circle at 85% 72%, rgba(204,179,165,.10), transparent 35%),
    linear-gradient(180deg, #fbf4ed 0%, #f1e2d5 52%, #e8d6c8 100%);
  box-shadow:
    0 1px 0 rgba(255,255,255,.72) inset,
    0 -1px 0 rgba(167,136,121,.12) inset;
}
.bloom2-envelope-real-back::after{
  content:"";
  position:absolute;
  inset:0;
  border-radius:10px;
  pointer-events:none;
  background:
    repeating-linear-gradient(
      0deg,
      rgba(118,99,89,.020) 0,
      rgba(118,99,89,.020) 1px,
      rgba(0,0,0,0) 1px,
      rgba(0,0,0,0) 4px
    );
  mix-blend-mode:multiply;
  opacity:.72;
}

.bloom2-envelope-real-letter{
  left:7.2%;
  right:7.2%;
  bottom:7.3%;
  height:88.6%;
  background:
    linear-gradient(180deg, rgba(255,255,255,.74) 0%, rgba(255,255,255,.08) 16%, rgba(255,255,255,0) 32%),
    radial-gradient(circle at 50% 9%, rgba(255,255,255,.98), transparent 34%),
    linear-gradient(180deg,#fffdfa 0%,#f7eee7 100%);
  box-shadow:
    0 14px 30px rgba(73,47,39,.10),
    0 1px 0 rgba(255,255,255,.78) inset,
    0 0 0 1px rgba(191,165,151,.10) inset;
}

.bloom2-envelope-real-front{
  border-bottom-left-radius:10px;
  border-bottom-right-radius:10px;
  background:
    linear-gradient(180deg, rgba(255,255,255,.34) 0%, rgba(255,255,255,0) 22%),
    linear-gradient(180deg, #f8ecdf 0%, #eddccd 58%, #e3d0c1 100%);
  clip-path:polygon(0 28%, 50% 67%, 100% 28%, 100% 100%, 0 100%);
  box-shadow:
    0 1px 0 rgba(255,255,255,.58) inset,
    0 -1px 0 rgba(154,118,104,.08) inset;
}
.bloom2-envelope-real-front::after{
  content:"";
  position:absolute;
  inset:0;
  pointer-events:none;
  clip-path:inherit;
  background:
    linear-gradient(180deg, rgba(255,255,255,.14), rgba(0,0,0,0)),
    repeating-linear-gradient(
      90deg,
      rgba(118,99,89,.020) 0,
      rgba(118,99,89,.020) 2px,
      rgba(0,0,0,0) 2px,
      rgba(0,0,0,0) 6px
    );
  opacity:.66;
  mix-blend-mode:multiply;
}
.bloom2-envelope-real-front-edge{
  left:4%;
  right:4%;
  bottom:3%;
  height:1px;
  background:rgba(128,95,82,.22);
}
.bloom2-envelope-real-front-seam{
  top:39.1%;
  height:1.25px;
  background:rgba(120,87,75,.25);
}

.bloom2-envelope-real-flap{
  height:62.8%;
  z-index:7;
  transform-origin:50% 0%;
  transform-style:preserve-3d;
  will-change:transform, opacity;
}
.bloom2-envelope-real-flap::after{
  content:"";
  position:absolute;
  left:9%;
  right:9%;
  top:10%;
  height:32%;
  pointer-events:none;
  background:radial-gradient(circle at 50% 0%, rgba(64,38,34,.10), rgba(64,38,34,0) 72%);
  filter:blur(14px);
  opacity:.7;
  z-index:0;
}
.bloom2-envelope-real-flap-face.flap-front{
  background:
    linear-gradient(180deg, rgba(255,255,255,.55) 0%, rgba(255,255,255,0) 24%),
    radial-gradient(circle at 50% 26%, rgba(255,255,255,.52), transparent 42%),
    linear-gradient(180deg, #fbf3eb 0%, #ecdacc 100%);
  box-shadow:
    0 1px 0 rgba(255,255,255,.70) inset,
    0 -1px 0 rgba(153,119,104,.10) inset;
}
.bloom2-envelope-real-flap-face.flap-front::after,
.bloom2-envelope-real-flap-face.flap-liner::after{
  content:"";
  position:absolute;
  inset:0;
  clip-path:inherit;
  pointer-events:none;
  background:
    repeating-linear-gradient(
      0deg,
      rgba(118,99,89,.018) 0,
      rgba(118,99,89,.018) 1px,
      rgba(0,0,0,0) 1px,
      rgba(0,0,0,0) 4px
    );
  mix-blend-mode:multiply;
  opacity:.8;
}
.bloom2-envelope-real-flap-face.flap-liner{
  background:
    linear-gradient(rgba(248,240,235,.22),rgba(248,240,235,.24)),
    radial-gradient(circle at 50% 20%, rgba(255,255,255,.24), transparent 28%),
    url("/velora/templates/bloom/bloom-floral-real.jpg") center 44%/cover no-repeat;
  filter:saturate(.74) brightness(.99) contrast(1.02);
}
.bloom2-envelope-real-flap-edge{
  left:10.5%;
  right:10.5%;
  top:9%;
  height:1px;
  background:rgba(120,87,75,.14);
}

.bloom2-envelope-real-seal{
  top:57%;
  width:70px;
  height:70px;
  border-radius:53% 47% 50% 50% / 49% 55% 45% 51%;
  background:
    radial-gradient(circle at 30% 24%, #dcb0aa 0%, #cd8c87 20%, #af676c 44%, #8d4f57 72%, #733c43 100%);
  box-shadow:
    0 16px 26px rgba(82,46,48,.34),
    0 2px 0 rgba(255,255,255,.24) inset,
    0 -10px 16px rgba(71,34,39,.28) inset,
    0 0 0 1px rgba(117,54,61,.28);
}
.bloom2-envelope-real-seal::before{
  content:"";
  position:absolute;
  inset:0;
  border-radius:inherit;
  background:
    radial-gradient(circle at 34% 26%, rgba(255,255,255,.20), transparent 18%),
    radial-gradient(circle at 68% 78%, rgba(74,26,33,.22), transparent 30%);
  z-index:1;
}
.bloom2-envelope-real-seal-ring{
  inset:8px;
  border:1px solid rgba(255,244,236,.28);
}
.bloom2-envelope-real-seal-grain{
  inset:10px;
  opacity:.18;
}
.bloom2-envelope-real-seal strong,
.bloom2-envelope-real-seal small{
  position:relative;
  z-index:2;
}

.bloom2-intro.is-opening .bloom2-envelope-real-seal{
  animation:
    b2SealPress46 .20s ease-out forwards,
    b2SealBreak46 .66s .18s cubic-bezier(.18,.82,.18,1) forwards;
}
.bloom2-intro.is-opening .bloom2-envelope-real-flap{
  animation:b2FlapOpen46 1.36s .36s cubic-bezier(.16,.76,.16,1) forwards;
}
.bloom2-intro.is-opening .bloom2-envelope-real-letter{
  animation:b2LetterOut46 1.92s 1.16s cubic-bezier(.15,.80,.17,1) forwards;
}
.bloom2-intro.is-opening .bloom2-envelope-real-shell{
  animation:b2EnvelopeGround46 2.92s .28s cubic-bezier(.16,.82,.18,1) forwards;
}
.bloom2-intro.is-opening .bloom2-envelope-real-shadow{
  animation:b2EnvelopeShadow46 2.88s .24s ease forwards;
}
.bloom2-intro.is-opening .bloom2-intro-hint{
  animation:b2HintOut46 .34s ease forwards;
}
.bloom2-intro.is-opening .bloom2-envelope-real-seal-shadow{
  animation:b2SealSpark46 .44s .14s ease-out forwards;
}

@keyframes b2SealPress46{
  0%{transform:translate(-50%,-50%) rotate(-2deg) scale(1)}
  100%{transform:translate(-50%,-50%) rotate(-1deg) scale(.95)}
}
@keyframes b2SealBreak46{
  0%{opacity:1;transform:translate(-50%,-50%) rotate(-1deg) scale(.95)}
  40%{opacity:1;transform:translate(-50%,-50%) rotate(4deg) scale(1.08)}
  100%{opacity:0;transform:translate(-50%,-49%) rotate(10deg) scale(.62)}
}
@keyframes b2SealSpark46{
  0%{opacity:1}
  100%{opacity:0}
}
@keyframes b2FlapOpen46{
  0%{opacity:1;transform:rotateX(0deg) translateY(0) translateZ(0)}
  34%{opacity:1;transform:rotateX(-64deg) translateY(-1px) translateZ(8px)}
  66%{opacity:1;transform:rotateX(-142deg) translateY(-7px) translateZ(-10px)}
  88%{opacity:.28;transform:rotateX(-192deg) translateY(-18px) translateZ(-30px)}
  100%{opacity:0;transform:rotateX(-206deg) translateY(-26px) translateZ(-44px)}
}
@keyframes b2LetterOut46{
  0%{opacity:0;transform:translate3d(0,20%,0) scale(.988)}
  8%{opacity:.86}
  20%{opacity:1}
  64%{opacity:1;transform:translate3d(0,-56%,0) scale(1.012)}
  88%{opacity:1;transform:translate3d(0,-80%,0) scale(1.020)}
  100%{opacity:0;transform:translate3d(0,-92%,0) scale(1.026)}
}
@keyframes b2EnvelopeGround46{
  0%,48%{transform:translate3d(0,0,0) scale(1);opacity:1}
  72%{transform:translate3d(0,1.2vh,0) scale(.991);opacity:1}
  100%{transform:translate3d(0,7.3vh,0) scale(.944);opacity:0}
}
@keyframes b2EnvelopeShadow46{
  0%,50%{opacity:.58;transform:scaleX(1)}
  100%{opacity:0;transform:scaleX(.70)}
}
@keyframes b2HintOut46{
  to{opacity:0;transform:translateX(-50%) translateY(5px)}
}

@media(max-width:720px){
  .bloom2-envelope-real-stage{
    width:min(92vw,440px);
    aspect-ratio:1.50;
  }
  .bloom2-envelope-real-seal{
    width:64px;
    height:64px;
  }
}

@media(prefers-reduced-motion:reduce){
  .bloom2-intro.is-opening .bloom2-envelope-real-seal,
  .bloom2-intro.is-opening .bloom2-envelope-real-flap,
  .bloom2-intro.is-opening .bloom2-envelope-real-letter,
  .bloom2-intro.is-opening .bloom2-envelope-real-shell,
  .bloom2-intro.is-opening .bloom2-envelope-real-shadow,
  .bloom2-intro.is-opening .bloom2-intro-hint,
  .bloom2-intro.is-opening .bloom2-envelope-real-seal-shadow{
    animation:none!important;
  }
}

/* ==========================================================
   VELORA BLOOM 2.0 — SEAL MONOGRAM CENTERING 4C.7
   Place couple initials exactly in the center of the wax seal.
   ========================================================== */

.bloom2-envelope-real-seal{
  display:flex;
  align-items:center;
  justify-content:center;
  text-align:center;
}

.bloom2-envelope-real-seal strong{
  position:absolute;
  left:50%;
  top:50%;
  z-index:3;
  width:100%;
  margin-top:0;
  text-align:center;
  line-height:1;
  transform:translate(-50%,-54%);
  text-shadow:0 1px 0 rgba(72,31,35,.20);
}

.bloom2-envelope-real-seal small{
  position:absolute;
  left:50%;
  bottom:10px;
  z-index:3;
  width:100%;
  text-align:center;
  transform:translateX(-50%);
  letter-spacing:.20em;
  opacity:.72;
}

@media(max-width:720px){
  .bloom2-envelope-real-seal strong{
    transform:translate(-50%,-53%);
  }
  .bloom2-envelope-real-seal small{
    bottom:9px;
  }
}

/* ==========================================================
   VELORA STEP 5.1D.3B — BLOOM MOTION PRESETS
   Template adds no modifier class, preserving Bloom baseline.
   ========================================================== */

/* SOFT — almost fade-only, calm and refined */
.bloom2-root.bloom2-motion.bloom2-motion-soft .bloom2-reveal{
  transform:translate3d(0,6px,0);
  transition:
    opacity .48s ease-out var(--b2-delay,0ms),
    transform .58s cubic-bezier(.22,.72,.25,1) var(--b2-delay,0ms);
}
.bloom2-root.bloom2-motion.bloom2-motion-soft .bloom2-reveal[data-b2-kind="image"]{
  transform:translate3d(0,8px,0) scale(.995);
}
.bloom2-root.bloom2-motion.bloom2-motion-soft .bloom2-reveal[data-b2-kind="left"]{
  transform:translate3d(-5px,5px,0);
}
.bloom2-root.bloom2-motion.bloom2-motion-soft .bloom2-reveal[data-b2-kind="right"]{
  transform:translate3d(5px,5px,0);
}
.bloom2-root.bloom2-motion.bloom2-motion-soft .bloom2-reveal.is-in{
  opacity:1;
  transform:none;
}

/* CINEMATIC — visibly slower, wider and more theatrical */
.bloom2-root.bloom2-motion.bloom2-motion-cinematic .bloom2-reveal{
  transform:translate3d(0,78px,0);
  transition:
    opacity 1.42s cubic-bezier(.12,.76,.14,1) var(--b2-delay,0ms),
    transform 1.95s cubic-bezier(.12,.76,.14,1) var(--b2-delay,0ms);
}
.bloom2-root.bloom2-motion.bloom2-motion-cinematic .bloom2-reveal[data-b2-kind="image"]{
  transform:translate3d(0,92px,0) scale(.905);
}
.bloom2-root.bloom2-motion.bloom2-motion-cinematic .bloom2-reveal[data-b2-kind="left"]{
  transform:translate3d(-72px,42px,0);
}
.bloom2-root.bloom2-motion.bloom2-motion-cinematic .bloom2-reveal[data-b2-kind="right"]{
  transform:translate3d(72px,42px,0);
}
.bloom2-root.bloom2-motion.bloom2-motion-cinematic .bloom2-reveal.is-in{
  opacity:1;
  transform:none;
}

/* Cinematic also gives the Hero a slower entrance cadence. */
.bloom2-root.bloom2-motion-cinematic .bloom2-hero.is-awake .bloom2-hero-frame,
.bloom2-root.bloom2-motion-cinematic .bloom2-hero.is-awake .bloom2-hero-flower{
  animation-duration:1.65s!important;
}
.bloom2-root.bloom2-motion-cinematic .bloom2-hero.is-awake .bloom2-hero-petal{
  animation-duration:10s!important;
}

/* REDUCED */
.bloom2-root.bloom2-motion.bloom2-motion-reduced .bloom2-reveal,
.bloom2-root.bloom2-motion.bloom2-motion-reduced .bloom2-reveal.is-in{
  opacity:1!important;
  transform:none!important;
  transition:none!important;
  will-change:auto;
}
.bloom2-root.bloom2-motion.bloom2-motion-reduced .bloom2-vine.bloom2-reveal::before{
  transform:none!important;
  transition:none!important;
}

/* OS accessibility always wins. */
@media(prefers-reduced-motion:reduce){
  .bloom2-root.bloom2-motion.bloom2-motion-soft .bloom2-reveal,
  .bloom2-root.bloom2-motion.bloom2-motion-cinematic .bloom2-reveal,
  .bloom2-root.bloom2-motion.bloom2-motion-reduced .bloom2-reveal{
    opacity:1!important;
    transform:none!important;
    transition:none!important;
  }
}

/* VELORA STEP 5.1D.3B.1 — MOTION CONTRAST TUNING
   Soft and Cinematic intentionally have stronger visual separation.
*/

/* ==========================================================
   VELORA STEP 5.1D.3C — BLOOM ATMOSPHERE PRESETS
   Template emits no modifier class and remains baseline.
   ========================================================== */

/* AIRY */
.bloom2-root.bloom2-atmosphere-airy{
  --b2-paper:#fffdf9;
  --b2-paper-warm:#faf4ed;
  --b2-paper-rose:#f8ebe7;
  --b2-paper-sage:#eef2ed;
  --b2-ink:#403a36;
  --b2-muted:#827970;
  --b2-rose:#b98d87;
  --b2-rose-dark:#8d6d68;
  --b2-sage:#78867a;
  --b2-line:rgba(92,76,66,.10);
  --b2-white:#fffefa;
  background:
    radial-gradient(circle at 50% 0%,rgba(255,255,255,.98),transparent 38%),
    var(--b2-paper);
}
.bloom2-root.bloom2-atmosphere-airy .bloom2-hero{
  background:radial-gradient(circle at 50% 32%,rgba(255,255,255,.98),rgba(252,245,238,.72) 58%,rgba(246,237,228,.62));
}
.bloom2-root.bloom2-atmosphere-airy .bloom2-hero-frame{
  background:rgba(255,254,251,.88);
  box-shadow:0 30px 90px rgba(95,75,62,.08);
}
.bloom2-root.bloom2-atmosphere-airy .bloom2-story{
  background:linear-gradient(115deg,#fffefa 0 54%,#f7eee7 54% 100%);
}
.bloom2-root.bloom2-atmosphere-airy .bloom2-hero-flower{opacity:.38}

/* ROMANTIC */
.bloom2-root.bloom2-atmosphere-romantic{
  --b2-paper:#fbf3f0;
  --b2-paper-warm:#f5e3df;
  --b2-paper-rose:#efd4d3;
  --b2-paper-sage:#e9e7df;
  --b2-ink:#493431;
  --b2-muted:#8b6d68;
  --b2-rose:#b56f76;
  --b2-rose-dark:#854d56;
  --b2-sage:#737a6d;
  --b2-line:rgba(126,72,76,.17);
  --b2-white:#fff9f6;
  background:
    radial-gradient(circle at 12% 18%,rgba(222,177,177,.20),transparent 28%),
    radial-gradient(circle at 88% 54%,rgba(233,205,193,.24),transparent 34%),
    var(--b2-paper);
}
.bloom2-root.bloom2-atmosphere-romantic .bloom2-hero{
  background:radial-gradient(circle at 50% 36%,#fff9f6 0%,#f7e4e1 58%,#eed7d4 100%);
}
.bloom2-root.bloom2-atmosphere-romantic .bloom2-hero-frame{
  background:rgba(255,248,245,.90);
  border-color:rgba(147,79,83,.19);
  box-shadow:0 38px 110px rgba(128,70,76,.16);
}
.bloom2-root.bloom2-atmosphere-romantic .bloom2-story{
  background:linear-gradient(115deg,#fff9f6 0 54%,#efd9d5 54% 100%);
}
.bloom2-root.bloom2-atmosphere-romantic .bloom2-primary{
  box-shadow:0 14px 38px rgba(126,75,81,.18);
}
.bloom2-root.bloom2-atmosphere-romantic .bloom2-hero-flower{opacity:.66}

/* EDITORIAL */
.bloom2-root.bloom2-atmosphere-editorial{
  --b2-paper:#f4f1eb;
  --b2-paper-warm:#e9e5de;
  --b2-paper-rose:#ece7e1;
  --b2-paper-sage:#e8e8e3;
  --b2-ink:#252321;
  --b2-muted:#6e6964;
  --b2-rose:#8c7770;
  --b2-rose-dark:#514743;
  --b2-sage:#646b64;
  --b2-line:rgba(34,31,29,.18);
  --b2-white:#faf8f3;
  background:#f4f1eb;
}
.bloom2-root.bloom2-atmosphere-editorial .bloom2-hero{
  background:linear-gradient(135deg,#f7f4ee 0 48%,#e8e3dc 48% 100%);
}
.bloom2-root.bloom2-atmosphere-editorial .bloom2-hero-frame{
  background:rgba(250,248,243,.94);
  border-color:rgba(37,35,33,.22);
  box-shadow:18px 22px 0 rgba(37,35,33,.06);
}
.bloom2-root.bloom2-atmosphere-editorial .bloom2-story{
  background:linear-gradient(90deg,#faf8f3 0 58%,#e5e0d8 58% 100%);
}
.bloom2-root.bloom2-atmosphere-editorial .bloom2-hero-flower{
  opacity:.20;
  filter:grayscale(.72) contrast(.90);
}
.bloom2-root.bloom2-atmosphere-editorial .bloom2-eyebrow,
.bloom2-root.bloom2-atmosphere-editorial .bloom2-hero-kicker{
  letter-spacing:.30em;
}

/* NOCTURNE */
.bloom2-root.bloom2-atmosphere-nocturne{
  --b2-paper:#171516;
  --b2-paper-warm:#211b1d;
  --b2-paper-rose:#2b2024;
  --b2-paper-sage:#222522;
  --b2-ink:#f4ece4;
  --b2-muted:#c0ada5;
  --b2-rose:#c99296;
  --b2-rose-dark:#e0adb0;
  --b2-sage:#9daa9b;
  --b2-line:rgba(244,236,228,.14);
  --b2-white:#211d1e;
  background:radial-gradient(circle at 50% 0%,#322326 0%,#1b1718 38%,#151314 100%);
  color:var(--b2-ink);
}
.bloom2-root.bloom2-atmosphere-nocturne .bloom2-hero{
  background:radial-gradient(circle at 50% 30%,#3a292d 0%,#231b1d 52%,#171415 100%);
}
.bloom2-root.bloom2-atmosphere-nocturne .bloom2-hero-frame{
  background:rgba(31,25,27,.86);
  border-color:rgba(236,204,199,.18);
  box-shadow:0 44px 120px rgba(0,0,0,.34);
}
.bloom2-root.bloom2-atmosphere-nocturne .bloom2-story{
  background:linear-gradient(115deg,#211d1e 0 54%,#302327 54% 100%);
}
.bloom2-root.bloom2-atmosphere-nocturne .bloom2-scene{
  border-top-color:rgba(244,236,228,.12);
}
.bloom2-root.bloom2-atmosphere-nocturne .bloom2-hero-flower{
  opacity:.34;
  filter:saturate(.70) brightness(.72);
}
.bloom2-root.bloom2-atmosphere-nocturne .bloom2-primary{
  border-color:rgba(244,236,228,.34);
  box-shadow:0 18px 48px rgba(0,0,0,.24);
}
.bloom2-root.bloom2-atmosphere-nocturne .bloom2-moment-card,
.bloom2-root.bloom2-atmosphere-nocturne .bloom2-location-card,
.bloom2-root.bloom2-atmosphere-nocturne .bloom2-response-card,
.bloom2-root.bloom2-atmosphere-nocturne .bloom2-guestbook-book{
  border-color:rgba(244,236,228,.13);
}

/* ==========================================================
   VELORA STEP 5.1D.4C — BLOOM MUSIC PLAYER
   Fixed, compact and atmosphere-aware.
   ========================================================== */

.bloom2-music-player{
  position:fixed;
  right:max(16px,env(safe-area-inset-right));
  bottom:max(16px,env(safe-area-inset-bottom));
  z-index:48;
  display:flex;
  align-items:center;
  gap:10px;
  max-width:min(310px,calc(100vw - 32px));
  padding:9px 12px 9px 9px;
  border:1px solid var(--b2-line);
  border-radius:999px;
  background:color-mix(in srgb,var(--b2-white) 90%,transparent);
  box-shadow:0 18px 54px rgba(55,40,31,.18);
  backdrop-filter:blur(16px);
  -webkit-backdrop-filter:blur(16px);
  color:var(--b2-ink);
}

.bloom2-music-player-button{
  display:grid;
  place-items:center;
  flex:0 0 38px;
  width:38px;
  height:38px;
  padding:0;
  border:1px solid color-mix(in srgb,var(--b2-ink) 16%,transparent);
  border-radius:999px;
  background:var(--b2-ink);
  color:var(--b2-white);
  cursor:pointer;
  transition:transform .22s ease,opacity .22s ease;
}

.bloom2-music-player-button:hover{
  transform:scale(1.04);
}

.bloom2-music-player-button:focus-visible{
  outline:2px solid var(--b2-rose);
  outline-offset:3px;
}

.bloom2-music-player-button:disabled{
  cursor:not-allowed;
  opacity:.46;
  transform:none;
}

.bloom2-music-player-button span{
  display:block;
  font-size:13px;
  line-height:1;
  transform:translateX(.5px);
}

.bloom2-music-player.is-playing .bloom2-music-player-button span{
  transform:none;
  font-size:12px;
  letter-spacing:-.18em;
  padding-right:2px;
}

.bloom2-music-player-copy{
  min-width:0;
  display:grid;
  gap:1px;
  padding-right:2px;
}

.bloom2-music-player-kicker{
  font-size:7px;
  font-weight:800;
  letter-spacing:.16em;
  line-height:1.2;
  text-transform:uppercase;
  color:var(--b2-rose-dark);
}

.bloom2-music-player-copy strong{
  overflow:hidden;
  max-width:190px;
  text-overflow:ellipsis;
  white-space:nowrap;
  font-family:"Cormorant Garamond",Georgia,serif;
  font-size:15px;
  font-weight:600;
  line-height:1.1;
  color:var(--b2-ink);
}

.bloom2-music-player-copy small{
  overflow:hidden;
  max-width:190px;
  text-overflow:ellipsis;
  white-space:nowrap;
  font-size:8px;
  line-height:1.35;
  color:var(--b2-muted);
}

.bloom2-music-player.is-pending{
  opacity:.78;
}

.bloom2-root.device-mobile .bloom2-music-player{
  right:max(12px,env(safe-area-inset-right));
  bottom:max(12px,env(safe-area-inset-bottom));
  max-width:calc(100vw - 24px);
  padding:8px 11px 8px 8px;
}

.bloom2-root.device-mobile .bloom2-music-player-button{
  flex-basis:36px;
  width:36px;
  height:36px;
}

.bloom2-root.device-mobile .bloom2-music-player-copy strong,
.bloom2-root.device-mobile .bloom2-music-player-copy small{
  max-width:160px;
}

@media(prefers-reduced-motion:reduce){
  .bloom2-music-player-button{
    transition:none!important;
  }
}

`;
