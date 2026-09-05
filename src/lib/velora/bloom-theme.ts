/**
 * VELORA BLOOM PREMIUM REDESIGN 3B.2
 * Shared by Builder Preview + Public Invitation.
 */

export const BLOOM_OPENING_CSS = String.raw`
.bloom-opening-screen{
  position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;overflow:hidden;
  padding:28px 18px;
  background:radial-gradient(circle at 50% 35%,rgba(255,255,255,.97) 0%,rgba(252,247,240,.97) 38%,rgba(239,226,214,.98) 100%),#f7efe7;
  color:#3d3732;
}
.bloom-opening-screen::before,.bloom-opening-screen::after{
  content:"";position:absolute;width:min(620px,65vw);aspect-ratio:1/1;
  background:url("/velora/templates/bloom/bloom-botanical.svg") center/contain no-repeat;
  opacity:.75;pointer-events:none;filter:drop-shadow(0 22px 38px rgba(78,62,51,.05));
}
.bloom-opening-screen::before{left:-15vw;top:-20vw;transform:rotate(-13deg)}
.bloom-opening-screen::after{right:-17vw;bottom:-22vw;transform:rotate(169deg)}
.bloom-opening-grain{position:absolute;inset:0;opacity:.11;pointer-events:none;
  background-image:radial-gradient(circle at 20% 15%,rgba(75,60,48,.13) 0 1px,transparent 1.2px),radial-gradient(circle at 73% 61%,rgba(75,60,48,.10) 0 1px,transparent 1.2px);
  background-size:31px 31px,41px 41px;mix-blend-mode:multiply}
.bloom-opening-inner{position:relative;z-index:2;width:min(100%,520px);text-align:center}
.bloom-opening-eyebrow{margin:0 0 12px;font:700 10px/1.5 Inter,Arial,sans-serif;letter-spacing:.28em;text-transform:uppercase;color:#9b7c72}
.bloom-opening-title{margin:0;font-family:"Cormorant Garamond",Georgia,serif;font-size:clamp(54px,10vw,84px);font-weight:600;line-height:.88;letter-spacing:-.055em;color:#403833;text-wrap:balance}
.bloom-opening-date{margin:18px 0 0;font:600 11px/1.6 Inter,Arial,sans-serif;letter-spacing:.18em;text-transform:uppercase;color:#8a766d}
.bloom-envelope-button{position:relative;display:block;width:min(88vw,390px);height:244px;margin:34px auto 0;padding:0;border:0;background:transparent;cursor:pointer;perspective:1200px;-webkit-tap-highlight-color:transparent}
.bloom-envelope{position:absolute;inset:30px 0 0;border-radius:7px 7px 18px 18px;background:linear-gradient(155deg,#fff,#f4e9dd);border:1px solid rgba(157,126,105,.28);box-shadow:0 34px 70px rgba(83,61,47,.16),0 7px 18px rgba(83,61,47,.06);overflow:visible}
.bloom-envelope::before,.bloom-envelope::after{content:"";position:absolute;bottom:0;width:58%;height:78%;background:linear-gradient(145deg,#f7eee4,#ead9c8);border-bottom:1px solid rgba(157,126,105,.18)}
.bloom-envelope::before{left:0;clip-path:polygon(0 0,100% 55%,100% 100%,0 100%);border-radius:0 0 0 17px}
.bloom-envelope::after{right:0;clip-path:polygon(100% 0,0 55%,0 100%,100% 100%);border-radius:0 0 17px 0}
.bloom-envelope-flap{position:absolute;z-index:6;inset:0 0 auto;height:58%;transform-origin:50% 0;transform-style:preserve-3d;clip-path:polygon(0 0,100% 0,50% 100%);background:linear-gradient(180deg,#fbf4ec,#e9d8c7);border-top:1px solid rgba(157,126,105,.22);transition:transform .72s cubic-bezier(.2,.78,.2,1),opacity .72s ease}
.bloom-envelope-card{position:absolute;z-index:3;left:7%;right:7%;bottom:10px;height:186px;display:flex;flex-direction:column;justify-content:center;align-items:center;border:1px solid rgba(157,126,105,.23);border-radius:6px;background:radial-gradient(circle at 50% 34%,#fff,#fbf6f0 62%,#efe0d3);box-shadow:0 13px 28px rgba(91,67,52,.10);transition:transform .86s .18s cubic-bezier(.16,.84,.22,1),box-shadow .86s ease}
.bloom-envelope-card::before,.bloom-envelope-card::after{content:"";position:absolute;width:90px;aspect-ratio:1;background:url("/velora/templates/bloom/bloom-botanical.svg") center/contain no-repeat;opacity:.28}
.bloom-envelope-card::before{left:-25px;top:-24px}
.bloom-envelope-card::after{right:-25px;bottom:-25px;transform:rotate(180deg)}
.bloom-envelope-monogram{position:relative;z-index:1;display:grid;place-items:center;width:62px;height:62px;margin-bottom:10px;border:1px solid rgba(178,132,123,.44);border-radius:50%;font-family:"Cormorant Garamond",Georgia,serif;font-size:25px;font-weight:600;color:#986f69}
.bloom-envelope-names{position:relative;z-index:1;font-family:"Cormorant Garamond",Georgia,serif;font-size:27px;font-weight:600;line-height:1;color:#403833}
.bloom-wax-seal{position:absolute;z-index:10;left:50%;top:76px;display:grid;place-items:center;width:58px;height:58px;transform:translate(-50%,-50%);border-radius:50%;background:radial-gradient(circle at 35% 28%,#ce938b 0%,#ad6e67 42%,#8e5752 100%);color:#f9e8df;font-family:"Cormorant Garamond",Georgia,serif;font-size:21px;font-weight:700;box-shadow:inset 0 0 0 4px rgba(255,255,255,.08),inset 0 0 0 6px rgba(90,44,40,.12),0 8px 15px rgba(76,48,43,.20);transition:transform .48s ease,opacity .48s ease}
.bloom-opening-hint{display:inline-flex;align-items:center;gap:9px;margin-top:22px;font:700 10px/1.4 Inter,Arial,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#7d6f68}
.bloom-opening-hint::before,.bloom-opening-hint::after{content:"";width:25px;height:1px;background:#baa499}
.bloom-opening-screen.is-opening .bloom-envelope-flap{transform:rotateX(178deg);opacity:.84}
.bloom-opening-screen.is-opening .bloom-envelope-card{transform:translateY(-93px) scale(1.025);box-shadow:0 36px 64px rgba(91,67,52,.17)}
.bloom-opening-screen.is-opening .bloom-wax-seal{transform:translate(-50%,-50%) scale(.28);opacity:0}
.bloom-opening-screen.is-opening{animation:bloom-opening-fade .42s 1.02s ease forwards}
@keyframes bloom-opening-fade{to{opacity:0;visibility:hidden;pointer-events:none}}
@media(max-width:640px){
  .bloom-opening-screen{padding:22px 14px 28px}
  .bloom-opening-screen::before{width:94vw;left:-43vw;top:-22vw}
  .bloom-opening-screen::after{width:90vw;right:-42vw;bottom:-25vw}
  .bloom-opening-title{font-size:clamp(50px,17vw,68px)}
  .bloom-envelope-button{width:min(92vw,350px);height:224px;margin-top:28px}
  .bloom-envelope{inset:28px 0 0}
  .bloom-envelope-card{height:168px}
  .bloom-wax-seal{top:71px;width:54px;height:54px}
}
@media(prefers-reduced-motion:reduce){
  .bloom-opening-screen *,.bloom-opening-screen *::before,.bloom-opening-screen *::after{animation:none!important;transition:none!important}
}

/* VELORA BLOOM 3B.3A — OPENING PREMIUM OVERRIDES */
.bloom-opening-screen::before,
.bloom-opening-screen::after{
  width:min(700px,70vw)!important;
  background-image:url("/velora/templates/bloom/bloom-floral-real.jpg")!important;
  background-size:cover!important;
  background-position:center 42%!important;
  border-radius:48% 52% 46% 54% / 44% 48% 52% 56%!important;
  opacity:.58!important;
  filter:saturate(.88) brightness(1.32) contrast(.86)!important;
  mix-blend-mode:soft-light!important;
  -webkit-mask-image:radial-gradient(ellipse at center,#000 0 46%,rgba(0,0,0,.86) 58%,transparent 82%)!important;
  mask-image:radial-gradient(ellipse at center,#000 0 46%,rgba(0,0,0,.86) 58%,transparent 82%)!important;
}
.bloom-opening-screen::before{
  left:-19vw!important;
  top:-22vw!important;
  transform:rotate(-14deg) scale(1.06)!important;
}
.bloom-opening-screen::after{
  right:-20vw!important;
  bottom:-24vw!important;
  transform:rotate(166deg) scale(1.08)!important;
}
.bloom-envelope{
  background:
    radial-gradient(circle at 23% 18%,rgba(255,255,255,.90),transparent 34%),
    repeating-linear-gradient(105deg,rgba(123,94,72,.025) 0 1px,transparent 1px 6px),
    linear-gradient(155deg,#fffdf9 0%,#f2e4d6 58%,#e8d5c3 100%)!important;
  border:1px solid rgba(145,111,87,.31)!important;
  box-shadow:
    0 42px 88px rgba(71,52,40,.18),
    0 12px 26px rgba(71,52,40,.08),
    inset 0 1px 0 rgba(255,255,255,.92)!important;
}
.bloom-envelope-flap{
  background:
    repeating-linear-gradient(105deg,rgba(123,94,72,.022) 0 1px,transparent 1px 6px),
    linear-gradient(180deg,#fffaf4 0%,#ead8c7 100%)!important;
  transition:
    transform .98s cubic-bezier(.18,.82,.16,1),
    opacity .98s ease!important;
}
.bloom-envelope-card{
  background:
    radial-gradient(circle at 50% 28%,rgba(255,255,255,.98),rgba(252,247,241,.98) 58%,rgba(237,222,209,.98)),
    #fffaf4!important;
  box-shadow:0 18px 38px rgba(76,55,42,.12)!important;
  transition:
    transform 1.16s .22s cubic-bezier(.16,.84,.18,1),
    box-shadow 1.16s ease!important;
}
.bloom-envelope-card::before,
.bloom-envelope-card::after{
  background-image:url("/velora/templates/bloom/bloom-floral-real.jpg")!important;
  background-size:cover!important;
  background-position:center!important;
  opacity:.18!important;
  filter:saturate(.8) brightness(1.35)!important;
  mix-blend-mode:soft-light!important;
  border-radius:50%!important;
  -webkit-mask-image:radial-gradient(circle,#000 0 40%,transparent 78%)!important;
  mask-image:radial-gradient(circle,#000 0 40%,transparent 78%)!important;
}
.bloom-wax-seal{
  width:62px!important;
  height:62px!important;
  background:
    radial-gradient(circle at 31% 24%,#d59a90 0%,#b26e66 40%,#8b504b 76%,#74413d 100%)!important;
  box-shadow:
    inset 0 0 0 3px rgba(255,255,255,.09),
    inset 0 0 0 7px rgba(76,37,34,.12),
    0 11px 20px rgba(75,43,39,.24)!important;
}
.bloom-opening-screen.is-opening .bloom-envelope-flap{
  transform:rotateX(179deg)!important;
}
.bloom-opening-screen.is-opening .bloom-envelope-card{
  transform:translateY(-108px) scale(1.035)!important;
}
.bloom-opening-screen.is-opening{
  animation:bloom-opening-fade .56s 1.42s cubic-bezier(.4,0,.2,1) forwards!important;
}

/* VELORA BLOOM 3B.3C — OPENING CINEMATIC PASS */

.bloom-envelope-button{
  transition:
    transform 1.35s cubic-bezier(.16,.84,.18,1),
    filter 1.15s ease!important;
}

.bloom-opening-screen.is-opening .bloom-envelope-button{
  animation:bloom-envelope-camera 2.14s cubic-bezier(.16,.84,.18,1) both!important;
}

.bloom-opening-screen.is-opening .bloom-envelope-flap{
  animation:bloom-envelope-flap-cinematic .98s cubic-bezier(.14,.84,.18,1) both!important;
}

.bloom-opening-screen.is-opening .bloom-envelope-card{
  animation:bloom-envelope-card-cinematic 1.58s .30s cubic-bezier(.14,.84,.18,1) both!important;
}

.bloom-opening-screen.is-opening .bloom-wax-seal{
  animation:bloom-wax-release .66s cubic-bezier(.18,.82,.18,1) both!important;
}

.bloom-opening-screen.is-opening .bloom-opening-eyebrow,
.bloom-opening-screen.is-opening .bloom-opening-title,
.bloom-opening-screen.is-opening .bloom-opening-date,
.bloom-opening-screen.is-opening .bloom-opening-hint{
  animation:bloom-opening-copy-away .72s .82s cubic-bezier(.4,0,.2,1) both!important;
}

.bloom-opening-screen.is-opening{
  animation:bloom-opening-cinematic-exit .72s 1.66s cubic-bezier(.4,0,.2,1) forwards!important;
}

@keyframes bloom-envelope-flap-cinematic{
  0%{transform:rotateX(0deg)}
  100%{transform:rotateX(179deg)}
}

@keyframes bloom-envelope-card-cinematic{
  0%{transform:translateY(0) scale(1);filter:blur(0)}
  58%{transform:translateY(-116px) scale(1.035);filter:blur(0)}
  100%{transform:translateY(-150px) scale(1.065);filter:blur(.35px)}
}

@keyframes bloom-wax-release{
  0%{transform:translate(-50%,-50%) scale(1) rotate(0deg);opacity:1}
  100%{transform:translate(-50%,-50%) scale(.18) rotate(-10deg);opacity:0}
}

@keyframes bloom-envelope-camera{
  0%,52%{transform:translateY(0) scale(1);filter:blur(0)}
  100%{transform:translateY(24px) scale(1.045);filter:blur(1px)}
}

@keyframes bloom-opening-copy-away{
  to{opacity:0;transform:translateY(-8px);filter:blur(2px)}
}

@keyframes bloom-opening-cinematic-exit{
  0%{opacity:1;transform:scale(1);filter:blur(0)}
  100%{opacity:0;visibility:hidden;pointer-events:none;transform:scale(1.018);filter:blur(5px)}
}

/* VELORA BLOOM 3B.3E — SMOOTH OPENING FINAL */

/*
 * Principiu: numai transform + opacity pe layerele care se mișcă.
 * Evităm blur/filter animation pe mobile — acestea produceau stutter.
 */
.bloom-opening-screen.is-opening{
  animation:bloom-e-overlay .70s .66s cubic-bezier(.32,.72,.22,1) forwards!important;
}

.bloom-opening-screen.is-opening .bloom-wax-seal{
  animation:bloom-e-wax .22s ease-out both!important;
}

.bloom-opening-screen.is-opening .bloom-envelope-flap{
  animation:bloom-e-flap .52s .05s cubic-bezier(.18,.76,.16,1) both!important;
}

.bloom-opening-screen.is-opening .bloom-envelope-card{
  animation:bloom-e-card .72s .18s cubic-bezier(.16,.82,.18,1) both!important;
}

.bloom-opening-screen.is-opening .bloom-envelope-button{
  animation:bloom-e-envelope-out .78s .52s cubic-bezier(.20,.72,.20,1) both!important;
}

.bloom-opening-screen.is-opening .bloom-opening-eyebrow,
.bloom-opening-screen.is-opening .bloom-opening-title,
.bloom-opening-screen.is-opening .bloom-opening-date,
.bloom-opening-screen.is-opening .bloom-opening-hint{
  animation:bloom-e-copy-out .42s .24s ease both!important;
}

@keyframes bloom-e-wax{
  from{opacity:1;transform:translate(-50%,-50%) scale(1)}
  to{opacity:0;transform:translate(-50%,-50%) scale(.68)}
}

@keyframes bloom-e-flap{
  from{transform:rotateX(0deg)}
  to{transform:rotateX(176deg)}
}

@keyframes bloom-e-card{
  0%{transform:translateY(0) scale(1)}
  100%{transform:translateY(-64px) scale(1.018)}
}

@keyframes bloom-e-envelope-out{
  from{opacity:1;transform:translateY(0) scale(1)}
  to{opacity:0;transform:translateY(-8px) scale(1.035)}
}

@keyframes bloom-e-copy-out{
  to{opacity:0;transform:translateY(-5px)}
}

@keyframes bloom-e-overlay{
  from{opacity:1}
  to{opacity:0;visibility:hidden;pointer-events:none}
}

/* Fără filter animation pe opening. */
.bloom-opening-screen,
.bloom-envelope-button,
.bloom-envelope,
.bloom-envelope-flap,
.bloom-envelope-card,
.bloom-wax-seal{
  backface-visibility:hidden;
  -webkit-backface-visibility:hidden;
  transform-style:preserve-3d;
  will-change:transform,opacity;
}

`;

export const BLOOM_SIGNATURE_CSS = String.raw`
#velora-invitation-canvas.template-bloom{
  --bloom-paper:#fcf8f3;--bloom-paper-deep:#f4ece4;--bloom-surface:#fffdfa;--bloom-ink:#39342f;
  --bloom-muted:#756b64;--bloom-line:#e5d8cc;--bloom-accent:#ad756f;--bloom-accent-deep:#8e5f5a;
  --bloom-sage:#84927d;--bloom-gold:#a8875e;--bloom-shadow:0 24px 60px rgba(76,58,46,.07);
  background:var(--bloom-paper)!important;color:var(--bloom-ink)!important;
}

/* HERO */
#velora-invitation-canvas.template-bloom .hero{
  position:relative!important;min-height:820px!important;padding:92px 36px!important;isolation:isolate!important;
  background:linear-gradient(180deg,rgba(252,248,243,.70),rgba(252,248,243,.94)),radial-gradient(circle at 50% 34%,#fff 0%,#faf2ea 48%,#ead8ca 100%)!important;
  border:0!important;border-bottom:1px solid rgba(173,117,111,.17)!important;
}
#velora-invitation-canvas.template-bloom .hero::before,#velora-invitation-canvas.template-bloom .hero::after{
  content:"";position:absolute;z-index:1;width:min(540px,53vw);aspect-ratio:1/1;pointer-events:none;
  background:url("/velora/templates/bloom/bloom-botanical.svg") center/contain no-repeat;
  filter:drop-shadow(0 22px 38px rgba(84,65,54,.055));opacity:.86;
}
#velora-invitation-canvas.template-bloom .hero::before{left:-135px;top:-126px;transform:rotate(-10deg);animation:bloom-branch-left 1.15s cubic-bezier(.18,.82,.2,1) both}
#velora-invitation-canvas.template-bloom .hero::after{right:-150px;bottom:-152px;transform:rotate(170deg);animation:bloom-branch-right 1.18s .08s cubic-bezier(.18,.82,.2,1) both}
#velora-invitation-canvas.template-bloom .hero-content{
  position:relative!important;z-index:4!important;width:min(100%,610px)!important;max-width:610px!important;padding:82px 60px 72px!important;
  border:1px solid rgba(168,135,94,.30)!important;border-radius:280px 280px 32px 32px!important;
  background:linear-gradient(180deg,rgba(255,255,255,.80),rgba(255,253,249,.56)),rgba(255,255,255,.46)!important;
  box-shadow:0 42px 84px rgba(88,63,49,.08),inset 0 0 0 10px rgba(255,255,255,.22)!important;
}
#velora-invitation-canvas.template-bloom .hero-content::before{content:"";position:absolute;inset:18px;z-index:-1;border:1px solid rgba(173,117,111,.15);border-radius:250px 250px 24px 24px;pointer-events:none}
#velora-invitation-canvas.template-bloom .hero-content::after{content:"";display:block;width:74px;height:20px;margin:31px auto 0;background:url("/velora/templates/bloom/bloom-flourish.svg") center/contain no-repeat;opacity:.72}
#velora-invitation-canvas.template-bloom .hero-kicker{margin:0!important;font-family:Inter,Arial,sans-serif!important;font-size:10px!important;font-weight:700!important;line-height:1.6!important;letter-spacing:.29em!important;text-transform:uppercase!important;color:#9a7770!important;opacity:1!important}
#velora-invitation-canvas.template-bloom .hero-names{max-width:520px!important;margin:27px auto 20px!important;font-family:"Cormorant Garamond",Georgia,serif!important;font-size:clamp(74px,8vw,112px)!important;font-weight:600!important;line-height:.82!important;letter-spacing:-.06em!important;color:var(--bloom-ink)!important;text-wrap:balance;animation:bloom-copy-enter .9s .12s cubic-bezier(.2,.8,.2,1) both}
#velora-invitation-canvas.template-bloom .hero-date{margin-top:26px!important;font-family:Inter,Arial,sans-serif!important;font-size:11px!important;font-weight:700!important;line-height:1.5!important;letter-spacing:.19em!important;text-transform:uppercase!important;color:#846f67!important;opacity:1!important}
#velora-invitation-canvas.template-bloom .hero .cta{min-height:50px!important;margin-top:31px!important;padding:0 30px!important;border:1px solid var(--bloom-accent)!important;border-radius:999px!important;background:var(--bloom-accent)!important;color:#fff!important;box-shadow:0 16px 32px rgba(120,76,71,.16)!important;transition:transform .24s ease,box-shadow .24s ease,background .24s ease!important}
#velora-invitation-canvas.template-bloom .hero .cta:hover{transform:translateY(-2px);background:var(--bloom-accent-deep)!important;box-shadow:0 20px 38px rgba(120,76,71,.20)!important}
#velora-invitation-canvas.template-bloom .hero-content > .h-px{display:none!important}

/* SECTIONS */
#velora-invitation-canvas.template-bloom .section{
  position:relative!important;margin:0!important;padding:100px 34px!important;border:0!important;border-top:1px solid rgba(173,117,111,.12)!important;border-radius:0!important;box-shadow:none!important;
  background:radial-gradient(circle at 12% 8%,rgba(173,117,111,.035),transparent 26%),var(--bloom-paper)!important;
}
#velora-invitation-canvas.template-bloom .section:nth-of-type(odd){background:radial-gradient(circle at 88% 12%,rgba(132,146,125,.045),transparent 25%),#f8f2ec!important}
#velora-invitation-canvas.template-bloom .section h2{margin-left:auto!important;margin-right:auto!important;font-family:"Cormorant Garamond",Georgia,serif!important;font-size:clamp(50px,5.2vw,68px)!important;font-weight:600!important;line-height:.93!important;letter-spacing:-.045em!important;color:var(--bloom-ink)!important;text-wrap:balance}
#velora-invitation-canvas.template-bloom .section h2::after{content:"";display:block;width:72px;height:18px;margin:19px auto 0;background:url("/velora/templates/bloom/bloom-flourish.svg") center/contain no-repeat;opacity:.62}
#velora-invitation-canvas.template-bloom .section p,#velora-invitation-canvas.template-bloom .section span{color:var(--bloom-muted)!important}
#velora-invitation-canvas.template-bloom .section .cta{border-radius:999px!important;background:var(--bloom-accent)!important;color:#fff!important;box-shadow:0 14px 30px rgba(118,78,73,.13)!important}

/* STORY */
#velora-invitation-canvas.template-bloom #story{overflow:hidden!important}
#velora-invitation-canvas.template-bloom #story::before{content:"";position:absolute;width:360px;aspect-ratio:1;left:-180px;bottom:-170px;background:url("/velora/templates/bloom/bloom-botanical.svg") center/contain no-repeat;opacity:.075;transform:rotate(18deg);pointer-events:none}
#velora-invitation-canvas.template-bloom #story .story-content{width:min(100%,980px)!important;margin:0 auto!important;display:grid!important;grid-template-columns:minmax(0,.92fr) minmax(300px,1.08fr)!important;grid-template-rows:auto auto 1fr!important;column-gap:64px!important;align-items:center!important;text-align:left!important}
#velora-invitation-canvas.template-bloom #story .story-content > h2{grid-column:1!important;grid-row:1!important;margin:0!important;text-align:left!important}
#velora-invitation-canvas.template-bloom #story .story-content > h2::after{margin-left:0!important}
#velora-invitation-canvas.template-bloom #story .story-content > p{grid-column:1!important;grid-row:2!important;max-width:440px!important;margin:20px 0 0!important;font-size:14px!important;line-height:1.9!important;text-align:left!important}
#velora-invitation-canvas.template-bloom #story .story-photo{grid-column:2!important;grid-row:1 / span 3!important;width:100%!important;max-width:none!important;height:540px!important;margin:0!important;border:1px solid var(--bloom-line)!important;border-radius:240px 240px 24px 24px!important;box-shadow:var(--bloom-shadow)!important;overflow:hidden!important}
#velora-invitation-canvas.template-bloom #story .story-photo img{height:100%!important;object-fit:cover!important}

/* PROGRAM TIMELINE */
#velora-invitation-canvas.template-bloom #schedule .schedule-shell{width:min(100%,900px)!important;max-width:900px!important}
#velora-invitation-canvas.template-bloom #schedule .schedule-shell > .text-center{max-width:580px;margin:0 auto}
#velora-invitation-canvas.template-bloom #schedule .schedule{position:relative!important;display:block!important;width:min(100%,820px)!important;max-width:820px!important;margin:58px auto 0!important}
#velora-invitation-canvas.template-bloom #schedule .schedule::before{content:"";position:absolute;left:50%;top:8px;bottom:8px;width:1px;background:linear-gradient(180deg,transparent,var(--bloom-accent) 9%,var(--bloom-line) 90%,transparent)}
#velora-invitation-canvas.template-bloom #schedule .schedule-item{position:relative!important;width:calc(50% - 42px)!important;min-height:112px!important;margin:0 0 18px!important;padding:24px 25px!important;border:1px solid var(--bloom-line)!important;border-radius:22px!important;background:rgba(255,253,250,.88)!important;box-shadow:0 16px 40px rgba(77,57,45,.055)!important;text-align:left!important}
#velora-invitation-canvas.template-bloom #schedule .schedule-item:nth-child(even){margin-left:auto!important}
#velora-invitation-canvas.template-bloom #schedule .schedule-item::before{content:"";position:absolute;top:31px;width:11px;height:11px;border:3px solid #f8f2ec;border-radius:50%;background:var(--bloom-accent);box-shadow:0 0 0 1px rgba(173,117,111,.32)}
#velora-invitation-canvas.template-bloom #schedule .schedule-item:nth-child(odd)::before{right:-48px}
#velora-invitation-canvas.template-bloom #schedule .schedule-item:nth-child(even)::before{left:-48px}
#velora-invitation-canvas.template-bloom #schedule .schedule-item b{font-family:"Cormorant Garamond",Georgia,serif!important;font-size:22px!important;font-weight:600!important;line-height:1.05!important;color:var(--bloom-ink)!important}
#velora-invitation-canvas.template-bloom #schedule .schedule-item span{margin-top:8px!important;font-size:12px!important;line-height:1.65!important}

/* GALLERY COLLAGE */
#velora-invitation-canvas.template-bloom #gallery .gallery{width:min(100%,930px)!important;max-width:930px!important;margin:48px auto 0!important;display:grid!important;grid-template-columns:repeat(12,minmax(0,1fr))!important;grid-auto-rows:58px!important;gap:12px!important}
#velora-invitation-canvas.template-bloom #gallery .gallery-item{border:1px solid rgba(173,117,111,.18)!important;border-radius:18px!important;box-shadow:0 18px 44px rgba(76,58,46,.06)!important;overflow:hidden!important;aspect-ratio:auto!important;min-height:0!important}
#velora-invitation-canvas.template-bloom #gallery .gallery-item:nth-child(6n+1){grid-column:1 / span 7!important;grid-row:span 5!important;border-radius:160px 20px 20px 20px!important}
#velora-invitation-canvas.template-bloom #gallery .gallery-item:nth-child(6n+2){grid-column:8 / span 5!important;grid-row:span 3!important;border-radius:20px 120px 20px 20px!important}
#velora-invitation-canvas.template-bloom #gallery .gallery-item:nth-child(6n+3){grid-column:8 / span 5!important;grid-row:span 2!important}
#velora-invitation-canvas.template-bloom #gallery .gallery-item:nth-child(6n+4){grid-column:1 / span 4!important;grid-row:span 3!important}
#velora-invitation-canvas.template-bloom #gallery .gallery-item:nth-child(6n+5){grid-column:5 / span 4!important;grid-row:span 3!important}
#velora-invitation-canvas.template-bloom #gallery .gallery-item:nth-child(6n+6){grid-column:9 / span 4!important;grid-row:span 3!important}

/* LOCATION */
#velora-invitation-canvas.template-bloom #location .v19-location-layout{width:min(100%,940px)!important;max-width:940px!important;margin:50px auto 0!important;grid-template-columns:minmax(280px,.86fr) minmax(0,1.32fr)!important;gap:18px!important}
#velora-invitation-canvas.template-bloom #location .location-card{position:relative!important;min-height:310px!important;padding:170px 28px 28px!important;overflow:hidden!important;border:1px solid var(--bloom-line)!important;border-radius:26px!important;background:linear-gradient(180deg,rgba(255,255,255,.18),rgba(255,253,249,.98)),#fffdf9!important;box-shadow:var(--bloom-shadow)!important;text-align:center!important}
#velora-invitation-canvas.template-bloom #location .location-card::before{content:"";position:absolute;inset:14px 18px auto;height:140px;background:url("/velora/templates/bloom/bloom-venue.svg") center/contain no-repeat;opacity:.90}
#velora-invitation-canvas.template-bloom #location .location-card b{font-family:"Cormorant Garamond",Georgia,serif!important;font-size:28px!important;font-weight:600!important;color:var(--bloom-ink)!important}
#velora-invitation-canvas.template-bloom #location .location-card span{font-size:12px!important;line-height:1.7!important}
#velora-invitation-canvas.template-bloom #location .location-map-preview{position:relative!important;min-height:310px!important;overflow:hidden!important;border:1px solid var(--bloom-line)!important;border-radius:26px!important;background:radial-gradient(circle at 50% 45%,rgba(255,255,255,.90),rgba(243,233,224,.84)),#efe5db!important;box-shadow:var(--bloom-shadow)!important}
#velora-invitation-canvas.template-bloom #location .location-map-preview::before{content:"";position:absolute;inset:22px;border:1px solid rgba(173,117,111,.14);border-radius:18px;background:linear-gradient(116deg,transparent 0 47%,rgba(173,117,111,.15) 48% 49%,transparent 50%),linear-gradient(26deg,transparent 0 46%,rgba(132,146,125,.15) 47% 48%,transparent 49%)}
#velora-invitation-canvas.template-bloom #location .location-map-preview span{position:relative;z-index:2;display:inline-flex!important;min-height:44px;align-items:center;padding:0 18px;border-radius:999px;background:rgba(255,253,249,.92);border:1px solid var(--bloom-line);color:#715f58!important;box-shadow:0 9px 22px rgba(76,58,46,.06)}

/* RSVP */
#velora-invitation-canvas.template-bloom #rsvp{padding-top:112px!important;padding-bottom:112px!important}
#velora-invitation-canvas.template-bloom #rsvp .rsvp-box{position:relative!important;width:min(100%,680px)!important;max-width:680px!important;margin:38px auto 0!important;padding:54px 48px!important;overflow:hidden!important;border:1px solid rgba(173,117,111,.23)!important;border-radius:34px!important;background:radial-gradient(circle at 50% 10%,rgba(255,255,255,.75),transparent 45%),linear-gradient(145deg,#f1dfd8,#e6d1c8)!important;box-shadow:0 34px 70px rgba(90,62,50,.12)!important}
#velora-invitation-canvas.template-bloom #rsvp .rsvp-box::before,#velora-invitation-canvas.template-bloom #rsvp .rsvp-box::after{content:"";position:absolute;width:230px;aspect-ratio:1;background:url("/velora/templates/bloom/bloom-botanical.svg") center/contain no-repeat;opacity:.13;pointer-events:none}
#velora-invitation-canvas.template-bloom #rsvp .rsvp-box::before{left:-82px;top:-96px}
#velora-invitation-canvas.template-bloom #rsvp .rsvp-box::after{right:-88px;bottom:-100px;transform:rotate(180deg)}
#velora-invitation-canvas.template-bloom #rsvp .rsvp-box p{position:relative;z-index:2;max-width:430px;margin:0 auto;color:#64554f!important}
#velora-invitation-canvas.template-bloom #rsvp .rsvp-box .cta{position:relative;z-index:2;min-height:52px!important;padding:0 30px!important;background:var(--bloom-accent-deep)!important;box-shadow:0 16px 32px rgba(112,68,64,.17)!important}

/* GUESTBOOK + EXTRA */
#velora-invitation-canvas.template-bloom #guestbook .guestbook-card{width:min(100%,660px)!important;max-width:660px!important;padding:50px 46px!important;border:1px solid var(--bloom-line)!important;border-radius:30px!important;background:rgba(255,253,249,.82)!important;box-shadow:var(--bloom-shadow)!important}
#velora-invitation-canvas.template-bloom .new-section{overflow:hidden!important}
#velora-invitation-canvas.template-bloom .new-section::before{content:"";position:absolute;width:210px;aspect-ratio:1;right:-90px;top:-95px;background:url("/velora/templates/bloom/bloom-botanical.svg") center/contain no-repeat;opacity:.055;pointer-events:none}

/* MOTION */
@keyframes bloom-branch-left{from{opacity:0;transform:translate(-35px,-24px) rotate(-17deg) scale(.94)}to{opacity:.86;transform:translate(0,0) rotate(-10deg) scale(1)}}
@keyframes bloom-branch-right{from{opacity:0;transform:translate(34px,26px) rotate(178deg) scale(.94)}to{opacity:.86;transform:translate(0,0) rotate(170deg) scale(1)}}
@keyframes bloom-copy-enter{from{opacity:0;transform:translateY(18px);filter:blur(4px)}to{opacity:1;transform:translateY(0);filter:blur(0)}}
@keyframes bloom-view-enter{from{opacity:.35;transform:translateY(34px) scale(.992)}to{opacity:1;transform:translateY(0) scale(1)}}
@supports(animation-timeline:view()){
  #velora-invitation-canvas.template-bloom .section > *{animation:bloom-view-enter .8s linear both;animation-timeline:view();animation-range:entry 2% cover 23%}
}

/* TABLET */
#velora-invitation-canvas.device-tablet.template-bloom .hero,#velora-invitation-canvas.renderDevice-tablet.template-bloom .hero{min-height:720px!important;padding:76px 28px!important}
#velora-invitation-canvas.device-tablet.template-bloom .hero-content,#velora-invitation-canvas.renderDevice-tablet.template-bloom .hero-content{max-width:560px!important;padding:68px 48px 60px!important}
#velora-invitation-canvas.device-tablet.template-bloom #story .story-content,#velora-invitation-canvas.renderDevice-tablet.template-bloom #story .story-content{grid-template-columns:1fr!important;text-align:center!important}
#velora-invitation-canvas.device-tablet.template-bloom #story .story-content > h2,#velora-invitation-canvas.renderDevice-tablet.template-bloom #story .story-content > h2,#velora-invitation-canvas.device-tablet.template-bloom #story .story-content > p,#velora-invitation-canvas.renderDevice-tablet.template-bloom #story .story-content > p{grid-column:1!important;text-align:center!important;margin-left:auto!important;margin-right:auto!important}
#velora-invitation-canvas.device-tablet.template-bloom #story .story-content > h2::after,#velora-invitation-canvas.renderDevice-tablet.template-bloom #story .story-content > h2::after{margin-left:auto!important}
#velora-invitation-canvas.device-tablet.template-bloom #story .story-photo,#velora-invitation-canvas.renderDevice-tablet.template-bloom #story .story-photo{grid-column:1!important;grid-row:auto!important;height:420px!important;margin-top:38px!important}

/* MOBILE */
#velora-invitation-canvas.device-mobile.template-bloom .hero,#velora-invitation-canvas.renderDevice-mobile.template-bloom .hero{min-height:690px!important;padding:70px 14px!important}
#velora-invitation-canvas.device-mobile.template-bloom .hero::before,#velora-invitation-canvas.renderDevice-mobile.template-bloom .hero::before{width:88vw;left:-49vw;top:-15vw}
#velora-invitation-canvas.device-mobile.template-bloom .hero::after,#velora-invitation-canvas.renderDevice-mobile.template-bloom .hero::after{width:84vw;right:-48vw;bottom:-16vw}
#velora-invitation-canvas.device-mobile.template-bloom .hero-content,#velora-invitation-canvas.renderDevice-mobile.template-bloom .hero-content{width:100%!important;max-width:350px!important;padding:58px 22px 52px!important;border-radius:180px 180px 28px 28px!important}
#velora-invitation-canvas.device-mobile.template-bloom .hero-content::before,#velora-invitation-canvas.renderDevice-mobile.template-bloom .hero-content::before{inset:12px!important;border-radius:166px 166px 21px 21px!important}
#velora-invitation-canvas.device-mobile.template-bloom .hero-names,#velora-invitation-canvas.renderDevice-mobile.template-bloom .hero-names{max-width:300px!important;font-size:clamp(56px,17vw,76px)!important;line-height:.84!important}
#velora-invitation-canvas.device-mobile.template-bloom .section,#velora-invitation-canvas.renderDevice-mobile.template-bloom .section{padding:70px 18px!important}
#velora-invitation-canvas.device-mobile.template-bloom .section h2,#velora-invitation-canvas.renderDevice-mobile.template-bloom .section h2{font-size:47px!important}
#velora-invitation-canvas.device-mobile.template-bloom #story .story-content,#velora-invitation-canvas.renderDevice-mobile.template-bloom #story .story-content{display:block!important;text-align:center!important}
#velora-invitation-canvas.device-mobile.template-bloom #story .story-content > h2,#velora-invitation-canvas.renderDevice-mobile.template-bloom #story .story-content > h2{text-align:center!important}
#velora-invitation-canvas.device-mobile.template-bloom #story .story-content > h2::after,#velora-invitation-canvas.renderDevice-mobile.template-bloom #story .story-content > h2::after{margin-left:auto!important}
#velora-invitation-canvas.device-mobile.template-bloom #story .story-content > p,#velora-invitation-canvas.renderDevice-mobile.template-bloom #story .story-content > p{margin:18px auto 0!important;text-align:center!important}
#velora-invitation-canvas.device-mobile.template-bloom #story .story-photo,#velora-invitation-canvas.renderDevice-mobile.template-bloom #story .story-photo{width:100%!important;height:390px!important;margin-top:34px!important;border-radius:170px 170px 22px 22px!important}
#velora-invitation-canvas.device-mobile.template-bloom #schedule .schedule,#velora-invitation-canvas.renderDevice-mobile.template-bloom #schedule .schedule{margin-top:42px!important;padding-left:26px!important}
#velora-invitation-canvas.device-mobile.template-bloom #schedule .schedule::before,#velora-invitation-canvas.renderDevice-mobile.template-bloom #schedule .schedule::before{left:5px!important}
#velora-invitation-canvas.device-mobile.template-bloom #schedule .schedule-item,#velora-invitation-canvas.renderDevice-mobile.template-bloom #schedule .schedule-item{width:100%!important;min-height:auto!important;margin:0 0 14px!important;padding:21px 20px!important}
#velora-invitation-canvas.device-mobile.template-bloom #schedule .schedule-item::before,#velora-invitation-canvas.renderDevice-mobile.template-bloom #schedule .schedule-item::before{left:-26px!important;right:auto!important;top:27px!important}
#velora-invitation-canvas.device-mobile.template-bloom #gallery .gallery,#velora-invitation-canvas.renderDevice-mobile.template-bloom #gallery .gallery{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;grid-auto-rows:150px!important;gap:9px!important}
#velora-invitation-canvas.device-mobile.template-bloom #gallery .gallery-item,#velora-invitation-canvas.renderDevice-mobile.template-bloom #gallery .gallery-item{grid-column:auto!important;grid-row:auto!important;min-height:0!important;border-radius:15px!important}
#velora-invitation-canvas.device-mobile.template-bloom #gallery .gallery-item:nth-child(3n+1),#velora-invitation-canvas.renderDevice-mobile.template-bloom #gallery .gallery-item:nth-child(3n+1){grid-column:1 / span 2!important;min-height:260px!important;border-radius:120px 120px 18px 18px!important}
#velora-invitation-canvas.device-mobile.template-bloom #location .v19-location-layout,#velora-invitation-canvas.renderDevice-mobile.template-bloom #location .v19-location-layout{grid-template-columns:1fr!important;gap:12px!important;margin-top:38px!important}
#velora-invitation-canvas.device-mobile.template-bloom #location .location-card,#velora-invitation-canvas.renderDevice-mobile.template-bloom #location .location-card{min-height:290px!important;padding:157px 22px 24px!important;border-radius:22px!important}
#velora-invitation-canvas.device-mobile.template-bloom #location .location-map-preview,#velora-invitation-canvas.renderDevice-mobile.template-bloom #location .location-map-preview{min-height:235px!important;border-radius:22px!important}
#velora-invitation-canvas.device-mobile.template-bloom #rsvp,#velora-invitation-canvas.renderDevice-mobile.template-bloom #rsvp{padding-top:76px!important;padding-bottom:76px!important}
#velora-invitation-canvas.device-mobile.template-bloom #rsvp .rsvp-box,#velora-invitation-canvas.renderDevice-mobile.template-bloom #rsvp .rsvp-box{padding:38px 24px!important;border-radius:27px!important}
#velora-invitation-canvas.device-mobile.template-bloom #guestbook .guestbook-card,#velora-invitation-canvas.renderDevice-mobile.template-bloom #guestbook .guestbook-card{padding:36px 24px!important;border-radius:24px!important}

@media(prefers-reduced-motion:reduce){
  #velora-invitation-canvas.template-bloom *,#velora-invitation-canvas.template-bloom *::before,#velora-invitation-canvas.template-bloom *::after{animation:none!important;transition-duration:.01ms!important;scroll-behavior:auto!important}
}

/* VELORA BLOOM 3B.3A — REAL FLORAL + MOTION */

#velora-invitation-canvas.template-bloom .hero::before,
#velora-invitation-canvas.template-bloom .hero::after{
  width:min(610px,57vw)!important;
  background-image:url("/velora/templates/bloom/bloom-floral-real.jpg")!important;
  background-size:cover!important;
  background-position:center 42%!important;
  border-radius:48% 52% 46% 54% / 44% 48% 52% 56%!important;
  opacity:.54!important;
  filter:saturate(.88) brightness(1.28) contrast(.88)!important;
  mix-blend-mode:soft-light!important;
  -webkit-mask-image:radial-gradient(ellipse at center,#000 0 45%,rgba(0,0,0,.88) 58%,transparent 82%)!important;
  mask-image:radial-gradient(ellipse at center,#000 0 45%,rgba(0,0,0,.88) 58%,transparent 82%)!important;
}
#velora-invitation-canvas.template-bloom .hero::before{
  left:-175px!important;
  top:-155px!important;
  transform:rotate(-13deg) scale(1.04)!important;
}
#velora-invitation-canvas.template-bloom .hero::after{
  right:-185px!important;
  bottom:-178px!important;
  transform:rotate(166deg) scale(1.07)!important;
}

#velora-invitation-canvas.template-bloom #story::before,
#velora-invitation-canvas.template-bloom #rsvp .rsvp-box::before,
#velora-invitation-canvas.template-bloom #rsvp .rsvp-box::after,
#velora-invitation-canvas.template-bloom .new-section::before{
  background-image:url("/velora/templates/bloom/bloom-floral-real.jpg")!important;
  background-size:cover!important;
  background-position:center!important;
  border-radius:50%!important;
  filter:saturate(.78) brightness(1.28) contrast(.86)!important;
  mix-blend-mode:soft-light!important;
  -webkit-mask-image:radial-gradient(circle,#000 0 38%,transparent 78%)!important;
  mask-image:radial-gradient(circle,#000 0 38%,transparent 78%)!important;
}

#velora-invitation-canvas.template-bloom .hero-content{
  animation:bloom-hero-frame-enter 1.45s .10s cubic-bezier(.18,.82,.18,1) both!important;
}
#velora-invitation-canvas.template-bloom .hero-kicker{
  animation:bloom-soft-rise 1.05s .36s cubic-bezier(.18,.82,.18,1) both!important;
}
#velora-invitation-canvas.template-bloom .hero-names{
  animation:bloom-soft-rise 1.45s .50s cubic-bezier(.18,.82,.18,1) both!important;
}
#velora-invitation-canvas.template-bloom .hero-date{
  animation:bloom-soft-rise 1.10s .78s cubic-bezier(.18,.82,.18,1) both!important;
}
#velora-invitation-canvas.template-bloom .hero .cta{
  animation:bloom-soft-rise 1.08s .96s cubic-bezier(.18,.82,.18,1) both!important;
}

@keyframes bloom-hero-frame-enter{
  from{opacity:0;transform:translateY(26px) scale(.982);filter:blur(5px)}
  to{opacity:1;transform:translateY(0) scale(1);filter:blur(0)}
}
@keyframes bloom-soft-rise{
  from{opacity:0;transform:translateY(20px)}
  to{opacity:1;transform:translateY(0)}
}
@keyframes bloom-scroll-reveal{
  from{opacity:.08;transform:translateY(38px) scale(.985);filter:blur(2.5px)}
  to{opacity:1;transform:translateY(0) scale(1);filter:blur(0)}
}

@supports(animation-timeline:view()){
  #velora-invitation-canvas.template-bloom .section h2,
  #velora-invitation-canvas.template-bloom .section > p,
  #velora-invitation-canvas.template-bloom #story .story-content > p,
  #velora-invitation-canvas.template-bloom #story .story-photo,
  #velora-invitation-canvas.template-bloom #schedule .schedule-item,
  #velora-invitation-canvas.template-bloom #gallery .gallery-item,
  #velora-invitation-canvas.template-bloom #location .location-card,
  #velora-invitation-canvas.template-bloom #location .location-map-preview,
  #velora-invitation-canvas.template-bloom #rsvp .rsvp-box,
  #velora-invitation-canvas.template-bloom #guestbook .guestbook-card,
  #velora-invitation-canvas.template-bloom .new-section > *{
    animation-name:bloom-scroll-reveal!important;
    animation-duration:1s!important;
    animation-timing-function:linear!important;
    animation-fill-mode:both!important;
    animation-timeline:view()!important;
    animation-range:entry 4% cover 24%!important;
  }
  #velora-invitation-canvas.template-bloom #schedule .schedule-item:nth-child(even),
  #velora-invitation-canvas.template-bloom #gallery .gallery-item:nth-child(even){
    animation-range:entry 8% cover 30%!important;
  }
}

#velora-invitation-canvas.device-mobile.template-bloom .hero::before,
#velora-invitation-canvas.renderDevice-mobile.template-bloom .hero::before{
  width:98vw!important;
  left:-58vw!important;
  top:-22vw!important;
  opacity:.50!important;
}
#velora-invitation-canvas.device-mobile.template-bloom .hero::after,
#velora-invitation-canvas.renderDevice-mobile.template-bloom .hero::after{
  width:96vw!important;
  right:-58vw!important;
  bottom:-24vw!important;
  opacity:.50!important;
}

@media(prefers-reduced-motion:reduce){
  #velora-invitation-canvas.template-bloom .hero-content,
  #velora-invitation-canvas.template-bloom .hero-kicker,
  #velora-invitation-canvas.template-bloom .hero-names,
  #velora-invitation-canvas.template-bloom .hero-date,
  #velora-invitation-canvas.template-bloom .hero .cta{
    animation:none!important;
  }
}

/* VELORA BLOOM 3B.3B — MOTION ENGINE */

/* Builder stability: disable scroll-linked timeline animations. */
@supports(animation-timeline:view()){
  #velora-invitation-canvas.template-bloom .section > *,
  #velora-invitation-canvas.template-bloom .section h2,
  #velora-invitation-canvas.template-bloom .section > p,
  #velora-invitation-canvas.template-bloom #story .story-content > p,
  #velora-invitation-canvas.template-bloom #story .story-photo,
  #velora-invitation-canvas.template-bloom #schedule .schedule-item,
  #velora-invitation-canvas.template-bloom #gallery .gallery-item,
  #velora-invitation-canvas.template-bloom #location .location-card,
  #velora-invitation-canvas.template-bloom #location .location-map-preview,
  #velora-invitation-canvas.template-bloom #rsvp .rsvp-box,
  #velora-invitation-canvas.template-bloom #guestbook .guestbook-card,
  #velora-invitation-canvas.template-bloom .new-section > *{
    animation-timeline:auto!important;
    animation-range:normal!important;
  }
}

/* Real florals: visible, soft, no washed-out soft-light. */
#velora-invitation-canvas.template-bloom .hero::before,
#velora-invitation-canvas.template-bloom .hero::after{
  opacity:.78!important;
  filter:saturate(.92) brightness(1.05) contrast(.92)!important;
  mix-blend-mode:normal!important;
  -webkit-mask-image:
    radial-gradient(ellipse at center,#000 0 50%,rgba(0,0,0,.92) 60%,transparent 84%)!important;
  mask-image:
    radial-gradient(ellipse at center,#000 0 50%,rgba(0,0,0,.92) 60%,transparent 84%)!important;
}

#velora-invitation-canvas.template-bloom .hero::before{
  left:-150px!important;
  top:-132px!important;
}

#velora-invitation-canvas.template-bloom .hero::after{
  right:-160px!important;
  bottom:-150px!important;
}

#velora-invitation-canvas.template-bloom #story::before,
#velora-invitation-canvas.template-bloom #rsvp .rsvp-box::before,
#velora-invitation-canvas.template-bloom #rsvp .rsvp-box::after,
#velora-invitation-canvas.template-bloom .new-section::before{
  opacity:.17!important;
  filter:saturate(.86) brightness(1.08) contrast(.90)!important;
  mix-blend-mode:normal!important;
}

#velora-invitation-canvas.device-mobile.template-bloom .hero::before,
#velora-invitation-canvas.renderDevice-mobile.template-bloom .hero::before{
  opacity:.72!important;
  left:-54vw!important;
  top:-18vw!important;
}

#velora-invitation-canvas.device-mobile.template-bloom .hero::after,
#velora-invitation-canvas.renderDevice-mobile.template-bloom .hero::after{
  opacity:.72!important;
  right:-55vw!important;
  bottom:-20vw!important;
}

/* Public Hero begins only after envelope opens. */
html.velora-bloom-locked #velora-invitation-canvas.template-bloom .hero-content,
html.velora-bloom-locked #velora-invitation-canvas.template-bloom .hero-kicker,
html.velora-bloom-locked #velora-invitation-canvas.template-bloom .hero-names,
html.velora-bloom-locked #velora-invitation-canvas.template-bloom .hero-date,
html.velora-bloom-locked #velora-invitation-canvas.template-bloom .hero .cta{
  animation:none!important;
  opacity:0!important;
}

html.velora-bloom-locked #velora-invitation-canvas.template-bloom .hero-content{
  transform:translateY(34px) scale(.978)!important;
  filter:blur(6px)!important;
}

html.velora-bloom-entering #velora-invitation-canvas.template-bloom .hero-content{
  animation:bloom-public-frame-in 1.65s cubic-bezier(.16,.84,.18,1) both!important;
}

html.velora-bloom-entering #velora-invitation-canvas.template-bloom .hero-kicker{
  animation:bloom-public-copy-in 1.10s .22s cubic-bezier(.16,.84,.18,1) both!important;
}

html.velora-bloom-entering #velora-invitation-canvas.template-bloom .hero-names{
  animation:bloom-public-copy-in 1.55s .34s cubic-bezier(.16,.84,.18,1) both!important;
}

html.velora-bloom-entering #velora-invitation-canvas.template-bloom .hero-date{
  animation:bloom-public-copy-in 1.18s .58s cubic-bezier(.16,.84,.18,1) both!important;
}

html.velora-bloom-entering #velora-invitation-canvas.template-bloom .hero .cta{
  animation:bloom-public-copy-in 1.15s .76s cubic-bezier(.16,.84,.18,1) both!important;
}

@keyframes bloom-public-frame-in{
  from{opacity:0;transform:translateY(34px) scale(.978);filter:blur(6px)}
  to{opacity:1;transform:translateY(0) scale(1);filter:blur(0)}
}

@keyframes bloom-public-copy-in{
  from{opacity:0;transform:translateY(24px);filter:blur(2px)}
  to{opacity:1;transform:translateY(0);filter:blur(0)}
}

/* IntersectionObserver motion engine. */
html.velora-bloom-motion-ready
#velora-invitation-canvas.template-bloom .bloom-motion-item{
  opacity:0!important;
  transform:
    translate3d(0,var(--bloom-motion-distance,28px),0)
    scale(.99)!important;
  filter:blur(2.2px)!important;
  transition:
    opacity 1.22s cubic-bezier(.16,.84,.18,1) var(--bloom-motion-delay,0ms),
    transform 1.34s cubic-bezier(.16,.84,.18,1) var(--bloom-motion-delay,0ms),
    filter 1.12s cubic-bezier(.16,.84,.18,1) var(--bloom-motion-delay,0ms)!important;
  will-change:opacity,transform,filter;
}

html.velora-bloom-motion-ready
#velora-invitation-canvas.template-bloom .bloom-motion-item.is-bloom-visible{
  opacity:1!important;
  transform:translate3d(0,0,0) scale(1)!important;
  filter:blur(0)!important;
}

html.velora-bloom-motion-ready
#velora-invitation-canvas.template-bloom .story-photo.bloom-motion-item,
html.velora-bloom-motion-ready
#velora-invitation-canvas.template-bloom .gallery-item.bloom-motion-item,
html.velora-bloom-motion-ready
#velora-invitation-canvas.template-bloom .location-card.bloom-motion-item,
html.velora-bloom-motion-ready
#velora-invitation-canvas.template-bloom .location-map-preview.bloom-motion-item,
html.velora-bloom-motion-ready
#velora-invitation-canvas.template-bloom .rsvp-box.bloom-motion-item{
  transform:
    translate3d(0,var(--bloom-motion-distance,30px),0)
    scale(.965)!important;
}

html.velora-bloom-motion-ready
#velora-invitation-canvas.template-bloom .story-photo.bloom-motion-item.is-bloom-visible,
html.velora-bloom-motion-ready
#velora-invitation-canvas.template-bloom .gallery-item.bloom-motion-item.is-bloom-visible,
html.velora-bloom-motion-ready
#velora-invitation-canvas.template-bloom .location-card.bloom-motion-item.is-bloom-visible,
html.velora-bloom-motion-ready
#velora-invitation-canvas.template-bloom .location-map-preview.bloom-motion-item.is-bloom-visible,
html.velora-bloom-motion-ready
#velora-invitation-canvas.template-bloom .rsvp-box.bloom-motion-item.is-bloom-visible{
  transform:translate3d(0,0,0) scale(1)!important;
}

@media(prefers-reduced-motion:reduce){
  html.velora-bloom-locked #velora-invitation-canvas.template-bloom .hero-content,
  html.velora-bloom-locked #velora-invitation-canvas.template-bloom .hero-kicker,
  html.velora-bloom-locked #velora-invitation-canvas.template-bloom .hero-names,
  html.velora-bloom-locked #velora-invitation-canvas.template-bloom .hero-date,
  html.velora-bloom-locked #velora-invitation-canvas.template-bloom .hero .cta,
  html.velora-bloom-motion-ready #velora-invitation-canvas.template-bloom .bloom-motion-item{
    opacity:1!important;
    transform:none!important;
    filter:none!important;
    animation:none!important;
    transition:none!important;
  }
}

/* VELORA BLOOM 3B.3C — CINEMATIC MOTION */

html.velora-bloom-locked
#velora-invitation-canvas.template-bloom .hero::before,
html.velora-bloom-locked
#velora-invitation-canvas.template-bloom .hero::after{
  opacity:0!important;
  animation:none!important;
}

html.velora-bloom-locked
#velora-invitation-canvas.template-bloom .hero-content{
  opacity:0!important;
  transform:translateY(42px) scale(.966)!important;
  filter:blur(8px)!important;
  animation:none!important;
}

html.velora-bloom-locked
#velora-invitation-canvas.template-bloom .hero-kicker,
html.velora-bloom-locked
#velora-invitation-canvas.template-bloom .hero-names,
html.velora-bloom-locked
#velora-invitation-canvas.template-bloom .hero-date,
html.velora-bloom-locked
#velora-invitation-canvas.template-bloom .hero .cta{
  opacity:0!important;
  animation:none!important;
}

html.velora-bloom-entering
#velora-invitation-canvas.template-bloom .hero::before{
  animation:bloom-cinematic-floral-left 1.72s .05s cubic-bezier(.16,.84,.18,1) both!important;
}

html.velora-bloom-entering
#velora-invitation-canvas.template-bloom .hero::after{
  animation:bloom-cinematic-floral-right 1.78s .10s cubic-bezier(.16,.84,.18,1) both!important;
}

html.velora-bloom-entering
#velora-invitation-canvas.template-bloom .hero-content{
  animation:bloom-cinematic-frame 1.62s .10s cubic-bezier(.16,.84,.18,1) both!important;
}

html.velora-bloom-entering
#velora-invitation-canvas.template-bloom .hero-kicker{
  animation:bloom-cinematic-copy 1.18s .34s cubic-bezier(.16,.84,.18,1) both!important;
}

html.velora-bloom-entering
#velora-invitation-canvas.template-bloom .hero-names{
  animation:bloom-cinematic-name 1.58s .48s cubic-bezier(.16,.84,.18,1) both!important;
}

html.velora-bloom-entering
#velora-invitation-canvas.template-bloom .hero-date{
  animation:bloom-cinematic-copy 1.20s .76s cubic-bezier(.16,.84,.18,1) both!important;
}

html.velora-bloom-entering
#velora-invitation-canvas.template-bloom .hero .cta{
  animation:bloom-cinematic-copy 1.18s .94s cubic-bezier(.16,.84,.18,1) both!important;
}

@keyframes bloom-cinematic-frame{
  from{opacity:0;transform:translateY(42px) scale(.966);filter:blur(8px)}
  to{opacity:1;transform:translateY(0) scale(1);filter:blur(0)}
}

@keyframes bloom-cinematic-copy{
  from{opacity:0;transform:translateY(28px);filter:blur(3px)}
  to{opacity:1;transform:translateY(0);filter:blur(0)}
}

@keyframes bloom-cinematic-name{
  from{opacity:0;transform:translateY(38px) scale(.975);filter:blur(4px);letter-spacing:-.075em}
  to{opacity:1;transform:translateY(0) scale(1);filter:blur(0);letter-spacing:-.06em}
}

@keyframes bloom-cinematic-floral-left{
  from{opacity:0;transform:translate(-76px,-34px) rotate(-20deg) scale(.90);filter:blur(7px) saturate(.82)}
  to{opacity:.78;transform:rotate(-13deg) scale(1.04);filter:blur(0) saturate(.92)}
}

@keyframes bloom-cinematic-floral-right{
  from{opacity:0;transform:translate(76px,38px) rotate(178deg) scale(.90);filter:blur(7px) saturate(.82)}
  to{opacity:.78;transform:rotate(166deg) scale(1.07);filter:blur(0) saturate(.92)}
}

html.velora-bloom-motion-ready
#velora-invitation-canvas.template-bloom .bloom-motion-item{
  transition:
    opacity 1.38s cubic-bezier(.16,.84,.18,1) var(--bloom-motion-delay,0ms),
    transform 1.56s cubic-bezier(.16,.84,.18,1) var(--bloom-motion-delay,0ms),
    filter 1.34s cubic-bezier(.16,.84,.18,1) var(--bloom-motion-delay,0ms),
    clip-path 1.48s cubic-bezier(.16,.84,.18,1) var(--bloom-motion-delay,0ms)!important;
}

html.velora-bloom-motion-ready
#velora-invitation-canvas.template-bloom
.bloom-motion-item[data-bloom-motion="heading"]{
  opacity:0!important;
  transform:translate3d(0,46px,0)!important;
  filter:blur(3px)!important;
  clip-path:inset(100% 0 0 0)!important;
}

html.velora-bloom-motion-ready
#velora-invitation-canvas.template-bloom
.bloom-motion-item[data-bloom-motion="heading"].is-bloom-visible{
  opacity:1!important;
  transform:translate3d(0,0,0)!important;
  filter:blur(0)!important;
  clip-path:inset(0 0 0 0)!important;
}

html.velora-bloom-motion-ready
#velora-invitation-canvas.template-bloom
.bloom-motion-item[data-bloom-motion="copy"]{
  opacity:0!important;
  transform:translate3d(0,34px,0)!important;
  filter:blur(2px)!important;
}

html.velora-bloom-motion-ready
#velora-invitation-canvas.template-bloom
.bloom-motion-item[data-bloom-motion="copy"].is-bloom-visible{
  opacity:1!important;
  transform:translate3d(0,0,0)!important;
  filter:blur(0)!important;
}

html.velora-bloom-motion-ready
#velora-invitation-canvas.template-bloom
.bloom-motion-item[data-bloom-motion="image"]{
  opacity:0!important;
  transform:translate3d(0,46px,0) scale(.925)!important;
  filter:blur(7px) saturate(.88)!important;
}

html.velora-bloom-motion-ready
#velora-invitation-canvas.template-bloom
.bloom-motion-item[data-bloom-motion="image"].is-bloom-visible{
  opacity:1!important;
  transform:translate3d(0,0,0) scale(1)!important;
  filter:blur(0) saturate(1)!important;
}

html.velora-bloom-motion-ready
#velora-invitation-canvas.template-bloom
.bloom-motion-item[data-bloom-motion="gallery"]{
  opacity:0!important;
  transform:translate3d(0,42px,0) scale(.90)!important;
  filter:blur(6px)!important;
}

html.velora-bloom-motion-ready
#velora-invitation-canvas.template-bloom
.bloom-motion-item[data-bloom-motion="gallery"].is-bloom-visible{
  opacity:1!important;
  transform:translate3d(0,0,0) scale(1)!important;
  filter:blur(0)!important;
}

html.velora-bloom-motion-ready
#velora-invitation-canvas.template-bloom
.bloom-motion-item[data-bloom-motion="timeline"]{
  opacity:0!important;
  transform:translate3d(var(--bloom-motion-x,-54px),34px,0) scale(.975)!important;
  filter:blur(3px)!important;
}

html.velora-bloom-motion-ready
#velora-invitation-canvas.template-bloom
.bloom-motion-item[data-bloom-motion="timeline"].is-bloom-visible{
  opacity:1!important;
  transform:translate3d(0,0,0) scale(1)!important;
  filter:blur(0)!important;
}

html.velora-bloom-motion-ready
#velora-invitation-canvas.template-bloom
.bloom-motion-item[data-bloom-motion="left"]{
  opacity:0!important;
  transform:translate3d(-52px,26px,0) scale(.97)!important;
  filter:blur(4px)!important;
}

html.velora-bloom-motion-ready
#velora-invitation-canvas.template-bloom
.bloom-motion-item[data-bloom-motion="right"]{
  opacity:0!important;
  transform:translate3d(52px,26px,0) scale(.97)!important;
  filter:blur(4px)!important;
}

html.velora-bloom-motion-ready
#velora-invitation-canvas.template-bloom
.bloom-motion-item[data-bloom-motion="left"].is-bloom-visible,
html.velora-bloom-motion-ready
#velora-invitation-canvas.template-bloom
.bloom-motion-item[data-bloom-motion="right"].is-bloom-visible{
  opacity:1!important;
  transform:translate3d(0,0,0) scale(1)!important;
  filter:blur(0)!important;
}

html.velora-bloom-motion-ready
#velora-invitation-canvas.template-bloom
.bloom-motion-item[data-bloom-motion="feature"]{
  opacity:0!important;
  transform:translate3d(0,50px,0) scale(.935)!important;
  filter:blur(6px)!important;
}

html.velora-bloom-motion-ready
#velora-invitation-canvas.template-bloom
.bloom-motion-item[data-bloom-motion="feature"].is-bloom-visible{
  opacity:1!important;
  transform:translate3d(0,0,0) scale(1)!important;
  filter:blur(0)!important;
}

@media(max-width:720px){
  html.velora-bloom-motion-ready
  #velora-invitation-canvas.template-bloom
  .bloom-motion-item[data-bloom-motion="timeline"]{
    transform:translate3d(0,40px,0) scale(.965)!important;
  }

  html.velora-bloom-motion-ready
  #velora-invitation-canvas.template-bloom
  .bloom-motion-item[data-bloom-motion="timeline"].is-bloom-visible{
    transform:translate3d(0,0,0) scale(1)!important;
  }

  html.velora-bloom-motion-ready
  #velora-invitation-canvas.template-bloom
  .bloom-motion-item[data-bloom-motion="left"],
  html.velora-bloom-motion-ready
  #velora-invitation-canvas.template-bloom
  .bloom-motion-item[data-bloom-motion="right"]{
    transform:translate3d(0,42px,0) scale(.96)!important;
  }

  html.velora-bloom-motion-ready
  #velora-invitation-canvas.template-bloom
  .bloom-motion-item[data-bloom-motion="left"].is-bloom-visible,
  html.velora-bloom-motion-ready
  #velora-invitation-canvas.template-bloom
  .bloom-motion-item[data-bloom-motion="right"].is-bloom-visible{
    transform:translate3d(0,0,0) scale(1)!important;
  }
}

@media(prefers-reduced-motion:reduce){
  html.velora-bloom-locked
  #velora-invitation-canvas.template-bloom .hero::before,
  html.velora-bloom-locked
  #velora-invitation-canvas.template-bloom .hero::after,
  html.velora-bloom-locked
  #velora-invitation-canvas.template-bloom .hero-content,
  html.velora-bloom-locked
  #velora-invitation-canvas.template-bloom .hero-kicker,
  html.velora-bloom-locked
  #velora-invitation-canvas.template-bloom .hero-names,
  html.velora-bloom-locked
  #velora-invitation-canvas.template-bloom .hero-date,
  html.velora-bloom-locked
  #velora-invitation-canvas.template-bloom .hero .cta,
  html.velora-bloom-motion-ready
  #velora-invitation-canvas.template-bloom .bloom-motion-item{
    opacity:1!important;
    transform:none!important;
    filter:none!important;
    clip-path:none!important;
    animation:none!important;
    transition:none!important;
  }
}

/* VELORA BLOOM 3B.3E — SMOOTH MOTION FINAL */

/* HERO: locked state */
html.velora-bloom-locked
#velora-invitation-canvas.template-bloom .hero::before,
html.velora-bloom-locked
#velora-invitation-canvas.template-bloom .hero::after,
html.velora-bloom-locked
#velora-invitation-canvas.template-bloom .hero-content,
html.velora-bloom-locked
#velora-invitation-canvas.template-bloom .hero-kicker,
html.velora-bloom-locked
#velora-invitation-canvas.template-bloom .hero-names,
html.velora-bloom-locked
#velora-invitation-canvas.template-bloom .hero-date,
html.velora-bloom-locked
#velora-invitation-canvas.template-bloom .hero .cta{
  opacity:0!important;
  animation:none!important;
}

/* HERO: fluid cross-fade. Transform + opacity only. */
html.velora-bloom-entering
#velora-invitation-canvas.template-bloom .hero::before{
  animation:bloom-e-flower-left 1.00s cubic-bezier(.16,.82,.18,1) both!important;
}

html.velora-bloom-entering
#velora-invitation-canvas.template-bloom .hero::after{
  animation:bloom-e-flower-right 1.04s .03s cubic-bezier(.16,.82,.18,1) both!important;
}

html.velora-bloom-entering
#velora-invitation-canvas.template-bloom .hero-content{
  animation:bloom-e-frame .98s .04s cubic-bezier(.16,.82,.18,1) both!important;
}

html.velora-bloom-entering
#velora-invitation-canvas.template-bloom .hero-kicker{
  animation:bloom-e-copy .78s .14s cubic-bezier(.16,.82,.18,1) both!important;
}

html.velora-bloom-entering
#velora-invitation-canvas.template-bloom .hero-names{
  animation:bloom-e-name .94s .21s cubic-bezier(.16,.82,.18,1) both!important;
}

html.velora-bloom-entering
#velora-invitation-canvas.template-bloom .hero-date{
  animation:bloom-e-copy .80s .32s cubic-bezier(.16,.82,.18,1) both!important;
}

html.velora-bloom-entering
#velora-invitation-canvas.template-bloom .hero .cta{
  animation:bloom-e-copy .78s .42s cubic-bezier(.16,.82,.18,1) both!important;
}

@keyframes bloom-e-flower-left{
  from{opacity:0;transform:translate(-34px,-18px) rotate(-16deg) scale(.97)}
  to{opacity:.78;transform:rotate(-13deg) scale(1.04)}
}

@keyframes bloom-e-flower-right{
  from{opacity:0;transform:translate(34px,20px) rotate(170deg) scale(.97)}
  to{opacity:.78;transform:rotate(166deg) scale(1.07)}
}

@keyframes bloom-e-frame{
  from{opacity:0;transform:translateY(22px) scale(.987)}
  to{opacity:1;transform:translateY(0) scale(1)}
}

@keyframes bloom-e-copy{
  from{opacity:0;transform:translateY(15px)}
  to{opacity:1;transform:translateY(0)}
}

@keyframes bloom-e-name{
  from{opacity:0;transform:translateY(20px) scale(.99)}
  to{opacity:1;transform:translateY(0) scale(1)}
}

html.velora-bloom-opened
#velora-invitation-canvas.template-bloom .hero::before,
html.velora-bloom-opened
#velora-invitation-canvas.template-bloom .hero::after,
html.velora-bloom-opened
#velora-invitation-canvas.template-bloom .hero-content,
html.velora-bloom-opened
#velora-invitation-canvas.template-bloom .hero-kicker,
html.velora-bloom-opened
#velora-invitation-canvas.template-bloom .hero-names,
html.velora-bloom-opened
#velora-invitation-canvas.template-bloom .hero-date,
html.velora-bloom-opened
#velora-invitation-canvas.template-bloom .hero .cta{
  opacity:1!important;
  transform:none!important;
  animation:none!important;
}

/* SCROLL REVEAL
 * Triggerul este controlat de IntersectionObserver aproape de viewport.
 * Fără blur/filter pentru frame-rate mai bun pe telefon.
 */
html.velora-bloom-motion-ready
#velora-invitation-canvas.template-bloom .bloom-motion-item{
  opacity:0!important;
  transition:
    opacity 1.06s cubic-bezier(.16,.82,.18,1) var(--bloom-motion-delay,0ms),
    transform 1.18s cubic-bezier(.16,.82,.18,1) var(--bloom-motion-delay,0ms)!important;
  will-change:transform,opacity;
  clip-path:none!important;
}

html.velora-bloom-motion-ready
#velora-invitation-canvas.template-bloom
.bloom-motion-item[data-bloom-motion="heading"]{
  transform:translate3d(0,42px,0)!important;
}

html.velora-bloom-motion-ready
#velora-invitation-canvas.template-bloom
.bloom-motion-item[data-bloom-motion="copy"]{
  transform:translate3d(0,28px,0)!important;
}

html.velora-bloom-motion-ready
#velora-invitation-canvas.template-bloom
.bloom-motion-item[data-bloom-motion="image"],
html.velora-bloom-motion-ready
#velora-invitation-canvas.template-bloom
.bloom-motion-item[data-bloom-motion="gallery"]{
  transform:translate3d(0,36px,0) scale(.94)!important;
}

html.velora-bloom-motion-ready
#velora-invitation-canvas.template-bloom
.bloom-motion-item[data-bloom-motion="timeline"]{
  transform:translate3d(var(--bloom-motion-x,-38px),26px,0) scale(.985)!important;
}

html.velora-bloom-motion-ready
#velora-invitation-canvas.template-bloom
.bloom-motion-item[data-bloom-motion="left"]{
  transform:translate3d(-34px,26px,0) scale(.98)!important;
}

html.velora-bloom-motion-ready
#velora-invitation-canvas.template-bloom
.bloom-motion-item[data-bloom-motion="right"]{
  transform:translate3d(34px,26px,0) scale(.98)!important;
}

html.velora-bloom-motion-ready
#velora-invitation-canvas.template-bloom
.bloom-motion-item[data-bloom-motion="feature"]{
  transform:translate3d(0,38px,0) scale(.96)!important;
}

html.velora-bloom-motion-ready
#velora-invitation-canvas.template-bloom
.bloom-motion-item.is-bloom-visible{
  opacity:1!important;
  transform:translate3d(0,0,0) scale(1)!important;
  clip-path:none!important;
}

/* Mobile: toate intră vertical pentru un flow natural. */
@media(max-width:720px){
  html.velora-bloom-motion-ready
  #velora-invitation-canvas.template-bloom
  .bloom-motion-item[data-bloom-motion="timeline"],
  html.velora-bloom-motion-ready
  #velora-invitation-canvas.template-bloom
  .bloom-motion-item[data-bloom-motion="left"],
  html.velora-bloom-motion-ready
  #velora-invitation-canvas.template-bloom
  .bloom-motion-item[data-bloom-motion="right"]{
    transform:translate3d(0,34px,0) scale(.98)!important;
  }

  html.velora-bloom-motion-ready
  #velora-invitation-canvas.template-bloom
  .bloom-motion-item.is-bloom-visible{
    transform:translate3d(0,0,0) scale(1)!important;
  }
}

html.velora-bloom-opened,
html.velora-bloom-opened body{
  background:#fcf8f3!important;
}

html.velora-bloom-opened body{
  overscroll-behavior-y:none;
}

@media(prefers-reduced-motion:reduce){
  html.velora-bloom-locked
  #velora-invitation-canvas.template-bloom *,
  html.velora-bloom-entering
  #velora-invitation-canvas.template-bloom *,
  html.velora-bloom-motion-ready
  #velora-invitation-canvas.template-bloom .bloom-motion-item{
    opacity:1!important;
    transform:none!important;
    animation:none!important;
    transition:none!important;
  }
}

`;
