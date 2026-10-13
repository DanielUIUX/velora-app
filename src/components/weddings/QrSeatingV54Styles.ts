// VELORA QR Seating — adapted from the final V14 QR prototype.
// Scoped under .v54-qr-root so it can live inside the real dashboard shell
// without creating a second sidebar or leaking styles into other modules.
export const V54_QR_CSS = String.raw`
@import url("https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=Inter:wght@400;500;600;700;800&display=swap");

.v54-qr-root{
  --ink:#171717;
  --gold:#b99b67;
  --gold-deep:#8c6d41;
  --page:#f2efea;
  --ivory:#fffdf9;
  --white:#fff;
  --line:#e4ddd4;
  --muted:#756e66;
  --green:#3f866a;
  --green-bg:#eaf5ef;
  --amber:#a97727;
  --amber-bg:#fff2dd;
  --red:#b85f5f;
  --red-bg:#faebeb;
  --shadow:0 18px 46px rgba(25,22,18,.065);
  min-height:100vh;
  background:var(--page);
  color:var(--ink);
  font-family:Inter,Arial,sans-serif;
  font-size:15px;
  line-height:1.5;
  -webkit-tap-highlight-color:transparent;
}
.v54-qr-root *{box-sizing:border-box}
.v54-qr-root button,.v54-qr-root input,.v54-qr-root select{font:inherit}
.v54-qr-root button{cursor:pointer}
.v54-qr-root button:disabled{cursor:not-allowed}
.v54-qr-root button:focus-visible,.v54-qr-root input:focus-visible,.v54-qr-root select:focus-visible{
  outline:3px solid rgba(185,155,103,.23);outline-offset:2px
}
.v54-qr-root .qr-page{max-width:1540px;margin:0 auto;padding:28px 30px 60px}
.v54-qr-root .eyebrow{color:var(--gold-deep);font-size:11px;font-weight:900;letter-spacing:.13em;text-transform:uppercase}
.v54-qr-root .hero{display:flex;align-items:flex-end;justify-content:space-between;gap:24px;margin-bottom:18px}
.v54-qr-root .hero h1{margin:4px 0 0;font:600 clamp(44px,4vw,58px)/.96 "Cormorant Garamond",serif;letter-spacing:-.025em}
.v54-qr-root .hero .lead{max-width:760px;margin:12px 0 0;color:var(--muted);font-size:14px;line-height:1.7}
.v54-qr-root .hero-actions{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:8px}
.v54-qr-root .btn{min-height:42px;display:inline-flex;align-items:center;justify-content:center;gap:7px;padding:8px 13px;border:1px solid #ded5ca;border-radius:11px;background:#fff;color:#28231f;font-size:12px;font-weight:800;transition:.18s ease}
.v54-qr-root .btn:hover:not(:disabled){transform:translateY(-1px);border-color:#c8b694;background:#fffaf2}
.v54-qr-root .btn.primary{border-color:#171717;background:#171717;color:#fff}
.v54-qr-root .btn.primary:hover:not(:disabled){background:#000}
.v54-qr-root .btn:disabled{opacity:.44}
.v54-qr-root .btn.icon-only{width:42px;padding:0}
.v54-qr-root .plan-pill{display:inline-flex;min-height:28px;align-items:center;padding:5px 9px;border:1px solid #d6c8af;border-radius:999px;background:#f7efe1;color:#765c32;font-size:10px;font-weight:900;letter-spacing:.08em}

.v54-qr-root .pro-gate{display:grid;grid-template-columns:42px minmax(0,1fr) auto;align-items:center;gap:12px;margin-bottom:14px;padding:13px 15px;border:1px solid #dec89d;border-radius:15px;background:#fff8ea;box-shadow:0 8px 22px rgba(102,74,34,.05)}
.v54-qr-root .pro-gate .gate-icon{width:42px;height:42px;display:grid;place-items:center;border-radius:12px;background:#171717;color:#fff;font-weight:900}
.v54-qr-root .pro-gate b{display:block;font-size:14px}.v54-qr-root .pro-gate p{margin:2px 0 0;color:#7e6d57;font-size:12px}

.v54-qr-root .stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin-bottom:14px}
.v54-qr-root .stat{min-height:132px;padding:16px;border:1px solid var(--line);border-radius:17px;background:#fff;box-shadow:var(--shadow)}
.v54-qr-root .stat .mini{display:inline-flex;min-height:24px;align-items:center;padding:4px 7px;border-radius:999px;background:#f0ece6;color:#766f67;font-size:9px;font-weight:900;letter-spacing:.08em}
.v54-qr-root .stat .mini.live{background:var(--green-bg);color:var(--green)}
.v54-qr-root .stat .mini.critical{background:var(--amber-bg);color:var(--amber)}
.v54-qr-root .stat>b{display:block;margin-top:10px;font-size:32px;line-height:1}
.v54-qr-root .stat>span:not(.mini){display:block;margin-top:8px;font-size:13px;font-weight:800}
.v54-qr-root .stat small{display:block;margin-top:4px;color:#918980;font-size:11px}
.v54-qr-root .critical-stat{background:linear-gradient(180deg,#fff,#fffbf4)}

.v54-qr-root .critical-alert{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:18px;margin-bottom:14px;padding:15px 17px;border:1px solid #e8ca96;border-radius:17px;background:#fff8e9}
.v54-qr-root .critical-main{display:flex;align-items:center;gap:13px}.v54-qr-root .critical-icon{width:40px;height:40px;flex:0 0 40px;display:grid;place-items:center;border-radius:12px;background:#f6dfb5;color:#8f611d;font-size:19px;font-weight:900}
.v54-qr-root .critical-copy span{display:block;color:#9a6c27;font-size:9px;font-weight:900;letter-spacing:.1em}.v54-qr-root .critical-copy b{display:block;margin-top:3px;font-size:14px}.v54-qr-root .critical-copy p{margin:3px 0 0;color:#806e55;font-size:11px}
.v54-qr-root .critical-side{display:flex;align-items:center;gap:10px}.v54-qr-root .critical-count{min-width:68px;text-align:center}.v54-qr-root .critical-count strong{display:block;font-size:24px}.v54-qr-root .critical-count span{font-size:9px;color:#8c7e6e}

.v54-qr-root .content-grid{display:grid;grid-template-columns:minmax(0,1fr) 350px;align-items:start;gap:14px}
.v54-qr-root .panel{border:1px solid var(--line);border-radius:18px;background:#fff;box-shadow:var(--shadow);overflow:hidden}
.v54-qr-root .panel+.panel{margin-top:14px}
.v54-qr-root .panel-head{display:flex;align-items:flex-start;justify-content:space-between;gap:14px;padding:16px 17px;border-bottom:1px solid #eee8df}
.v54-qr-root .panel-head h2{margin:0;font:600 25px/1.05 "Cormorant Garamond",serif}
.v54-qr-root .panel-head .sub{margin-top:5px;color:#837b72;font-size:11px;line-height:1.45}
.v54-qr-root .qr-state-control{min-width:158px;display:grid;gap:5px;padding:8px 9px;border:1px solid var(--line);border-radius:12px;background:#faf8f4}
.v54-qr-root .qr-state-control>span{color:#8b8175;font-size:9px;font-weight:900;letter-spacing:.09em}
.v54-qr-root .qr-state-control select{width:100%;min-height:34px;padding:5px 26px 5px 8px;border:0;outline:0;border-radius:8px;background:#fff;color:#332c26;font-size:12px;font-weight:850}

.v54-qr-root .qr-empty{min-height:270px;display:grid;grid-template-columns:70px minmax(0,1fr) auto;align-items:center;gap:18px;padding:24px}
.v54-qr-root .qr-empty-icon{width:70px;height:70px;display:grid;place-items:center;border:1px solid #ddcfb8;border-radius:20px;background:#fff;color:#84683f;font-size:30px;box-shadow:0 12px 28px rgba(73,52,28,.07)}
.v54-qr-root .qr-empty-copy span{display:block;color:#98764a;font-size:10px;font-weight:900;letter-spacing:.1em}.v54-qr-root .qr-empty-copy h3{margin:5px 0 0;font:600 29px/1 "Cormorant Garamond",serif}.v54-qr-root .qr-empty-copy p{max-width:620px;margin:7px 0 0;color:#766d63;font-size:12px;line-height:1.55}

.v54-qr-root .qr-layout{display:grid;grid-template-columns:210px minmax(0,1fr);gap:22px;padding:20px}
.v54-qr-root .qr-frame{width:210px;aspect-ratio:1;padding:12px;border:1px solid #d7c7ae;border-radius:20px;background:#fff;box-shadow:0 20px 40px rgba(69,48,22,.09)}
.v54-qr-root .qr-code{width:100%;height:100%;display:grid;place-items:center;overflow:hidden}.v54-qr-root .qr-code img{width:100%;height:100%;display:block}
.v54-qr-root .qr-meta h3{margin:1px 0 0;font:600 31px/1 "Cormorant Garamond",serif}.v54-qr-root .qr-meta>p{margin:8px 0 0;color:#7b736a;font-size:12px;line-height:1.55}
.v54-qr-root .public-url{display:grid;grid-template-columns:minmax(0,1fr) 42px;gap:7px;margin-top:14px}.v54-qr-root .url-box{min-height:42px;display:flex;align-items:center;padding:8px 11px;border:1px solid #e1d8cd;border-radius:10px;background:#faf8f5;color:#64594c;font-size:11px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.v54-qr-root .icon-button{width:42px;height:42px;display:grid;place-items:center;border:1px solid #ded5ca;border-radius:10px;background:#fff;font-size:16px}
.v54-qr-root .qr-action-row{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin-top:10px}.v54-qr-root .qr-action-row .btn{width:100%}
.v54-qr-root .qr-foot{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:11px}.v54-qr-root .mini-info{padding:10px;border:1px solid #eee7de;border-radius:10px;background:#fbfaf8}.v54-qr-root .mini-info span,.v54-qr-root .mini-info b{display:block}.v54-qr-root .mini-info span{color:#8b837a;font-size:9px}.v54-qr-root .mini-info b{margin-top:3px;font-size:11px}
.v54-qr-root .sync-strip{display:grid;grid-template-columns:10px minmax(0,1fr);gap:9px;margin-top:10px;padding:10px;border-radius:11px;background:#f3f8f4}.v54-qr-root .sync-dot{width:9px;height:9px;margin-top:3px;border-radius:50%;background:#5a9a72;box-shadow:0 0 0 4px rgba(90,154,114,.10)}.v54-qr-root .sync-strip b,.v54-qr-root .sync-strip span{display:block}.v54-qr-root .sync-strip b{font-size:10px}.v54-qr-root .sync-strip span{margin-top:2px;color:#748078;font-size:9px}

.v54-qr-root .settings-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;padding:15px}
.v54-qr-root .setting-group{padding:14px;border:1px solid #e7e0d7;border-radius:14px;background:#fcfbf9}.v54-qr-root .setting-group>span{color:#947448;font-size:9px;font-weight:900;letter-spacing:.1em}.v54-qr-root .setting-group h3{margin:4px 0 0;font-size:14px}.v54-qr-root .setting-group>p{margin:5px 0 0;color:#7d756c;font-size:10px;line-height:1.5}
.v54-qr-root .fixed-search{min-height:66px;display:grid;grid-template-columns:40px minmax(0,1fr) auto;align-items:center;gap:9px;margin-top:11px;padding:10px;border:1px solid #e3dbd1;border-radius:12px;background:#faf8f5}.v54-qr-root .fixed-icon{width:38px;height:38px;display:grid;place-items:center;border-radius:10px;background:#f0e9df;color:#715a3a;font-size:18px}.v54-qr-root .fixed-search b,.v54-qr-root .fixed-search span{display:block}.v54-qr-root .fixed-search b{font-size:12px}.v54-qr-root .fixed-search span{margin-top:2px;color:#7f776e;font-size:9px}.v54-qr-root .fixed-badge{min-height:25px!important;display:inline-flex!important;align-items:center;padding:4px 7px;border-radius:999px;background:#eee7dd;color:#725d40!important;font-size:8px!important;font-weight:900}
.v54-qr-root .toggle-row{min-height:58px;display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:9px;padding:9px 0;border-top:1px solid #eee8e0}.v54-qr-root .toggle-copy b,.v54-qr-root .toggle-copy span{display:block}.v54-qr-root .toggle-copy b{font-size:11px}.v54-qr-root .toggle-copy span{margin-top:2px;color:#817970;font-size:9px}.v54-qr-root .switch{width:44px;height:25px;flex:0 0 44px;position:relative;border:0;border-radius:999px;background:#d9d3cb;transition:.18s}.v54-qr-root .switch::after{content:"";position:absolute;left:3px;top:3px;width:19px;height:19px;border-radius:50%;background:#fff;box-shadow:0 2px 6px rgba(0,0,0,.14);transition:.18s}.v54-qr-root .switch.on{background:#3f866a}.v54-qr-root .switch.on::after{transform:translateX(19px)}.v54-qr-root .switch.locked{opacity:.72}
.v54-qr-root .setting-state-row{min-height:61px;display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:10px;padding:10px 11px;border:1px solid #e5ddd3;border-radius:11px;background:#faf8f5}.v54-qr-root .setting-state-row span,.v54-qr-root .setting-state-row b{display:block}.v54-qr-root .setting-state-row>div>span{color:#7d756c;font-size:10px}.v54-qr-root .setting-state-row>div>b{margin-top:2px;font-size:13px}.v54-qr-root .state-dot{width:11px;height:11px;border-radius:50%;background:#aaa29a;box-shadow:0 0 0 5px rgba(120,112,102,.08)}.v54-qr-root .state-dot.active{background:#377d60}.v54-qr-root .state-dot.draft{background:#b28743}.v54-qr-root .state-dot.private{background:#65616d}

.v54-qr-root .materials{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;padding:15px}.v54-qr-root .material{min-height:138px;display:flex;flex-direction:column;justify-content:space-between;gap:12px;padding:14px;border:1px solid #e5ddd2;border-radius:14px;background:linear-gradient(180deg,#fff,#fcfaf6)}.v54-qr-root .material-icon{width:38px;height:38px;display:grid;place-items:center;margin-bottom:9px;border-radius:10px;background:#f2ebdf;color:#795f37;font-size:18px}.v54-qr-root .material b{font-size:13px}.v54-qr-root .material p{margin:4px 0 0;color:#7d746b;font-size:10px;line-height:1.5}.v54-qr-root .material .btn{width:100%;background:#fbf4e6;color:#765c32;border-color:#d8c39a}

.v54-qr-root .activity{padding:5px 15px 12px}.v54-qr-root .activity-row{display:grid;grid-template-columns:36px minmax(0,1fr) auto;align-items:center;gap:10px;min-height:62px;border-bottom:1px solid #eee8e0}.v54-qr-root .activity-row:last-child{border-bottom:0}.v54-qr-root .activity-icon{width:34px;height:34px;display:grid;place-items:center;border-radius:10px;background:#f2eee8;color:#786343}.v54-qr-root .activity-copy b,.v54-qr-root .activity-copy span{display:block}.v54-qr-root .activity-copy b{font-size:11px}.v54-qr-root .activity-copy span{margin-top:2px;color:#8b837b;font-size:9px}.v54-qr-root .activity-time{color:#968d83;font-size:9px;white-space:nowrap}.v54-qr-root .empty-activity{padding:22px;color:#8b837b;font-size:11px;text-align:center}

.v54-qr-root .preview-shell{position:sticky;top:18px}.v54-qr-root .phone{width:286px;max-width:calc(100% - 28px);margin:18px auto 22px;padding:9px;border-radius:34px;background:#171717;box-shadow:0 24px 52px rgba(0,0,0,.17)}.v54-qr-root .phone-screen{min-height:540px;overflow:hidden;border-radius:27px;background:#f8f5ef}.v54-qr-root .phone-notch{width:88px;height:20px;margin:0 auto;border-radius:0 0 14px 14px;background:#171717}.v54-qr-root .phone-event{padding:18px 18px 13px;border-bottom:1px solid #e5ddd3}.v54-qr-root .phone-event .tiny{color:#96764b;font-size:8px;font-weight:900;letter-spacing:.1em}.v54-qr-root .phone-event b{display:block;margin-top:3px;font:600 23px/1 "Cormorant Garamond",serif}.v54-qr-root .phone-event span{display:block;margin-top:4px;color:#857c72;font-size:9px}.v54-qr-root .phone-body{padding:20px 17px}.v54-qr-root .phone-body h3{margin:0;font:600 29px/1 "Cormorant Garamond",serif}.v54-qr-root .phone-body p{margin:6px 0 0;color:#817970;font-size:10px}.v54-qr-root .phone-search{min-height:46px;display:flex;align-items:center;gap:8px;margin-top:15px;padding:0 11px;border:1px solid #ded5ca;border-radius:12px;background:#fff;color:#8b8175}.v54-qr-root .phone-search span{font-size:17px}.v54-qr-root .phone-search div{font-size:10px}.v54-qr-root .phone-result-demo{margin-top:11px;padding:11px;border:1px solid #e4dcd2;border-radius:12px;background:#fff}.v54-qr-root .phone-result-demo b,.v54-qr-root .phone-result-demo span{display:block}.v54-qr-root .phone-result-demo b{font-size:10px}.v54-qr-root .phone-result-demo span{margin-top:3px;color:#8a8279;font-size:8px}.v54-qr-root .phone-note{margin-top:14px;padding:10px;border-radius:11px;background:#f0ebe4;color:#80776d;font-size:8px;line-height:1.5}

.v54-qr-root .toast{position:fixed;left:50%;bottom:24px;z-index:7000;transform:translate(-50%,18px);opacity:0;pointer-events:none;max-width:min(520px,calc(100vw - 28px));padding:11px 15px;border-radius:999px;background:#171717;color:#fff;font-size:11px;font-weight:800;box-shadow:0 18px 50px rgba(0,0,0,.22);transition:.2s}.v54-qr-root .toast.show{opacity:1;transform:translate(-50%,0)}

@media(max-width:1180px){
  .v54-qr-root .content-grid{grid-template-columns:1fr}
  .v54-qr-root .preview-shell{position:relative;top:auto}
  .v54-qr-root .phone{width:310px}
}
@media(max-width:900px){
  .v54-qr-root .qr-page{padding:22px 18px 48px}
  .v54-qr-root .hero{align-items:flex-start;flex-direction:column}
  .v54-qr-root .hero-actions{width:100%;justify-content:flex-start}
  .v54-qr-root .stats{grid-template-columns:repeat(2,minmax(0,1fr))}
  .v54-qr-root .settings-grid{grid-template-columns:1fr}
  .v54-qr-root .pro-gate{grid-template-columns:42px minmax(0,1fr)}
  .v54-qr-root .pro-gate .btn{grid-column:1/-1;width:100%}
}
@media(max-width:680px){
  .v54-qr-root .qr-page{padding:18px 12px 42px}
  .v54-qr-root .hero h1{font-size:44px}
  .v54-qr-root .hero-actions{display:grid;grid-template-columns:1fr 1fr}
  .v54-qr-root .hero-actions .btn:last-child{grid-column:1/-1}
  .v54-qr-root .stats{gap:8px}.v54-qr-root .stat{min-height:122px;padding:14px}.v54-qr-root .stat>b{font-size:29px}
  .v54-qr-root .critical-alert{grid-template-columns:1fr}.v54-qr-root .critical-side{justify-content:space-between}.v54-qr-root .critical-side .btn{flex:1}
  .v54-qr-root .panel-head{display:grid;grid-template-columns:1fr}.v54-qr-root .qr-state-control{width:100%;min-width:0}
  .v54-qr-root .qr-empty{grid-template-columns:1fr;justify-items:start;padding:18px}.v54-qr-root .qr-empty .btn{width:100%}
  .v54-qr-root .qr-layout{grid-template-columns:1fr;padding:16px}.v54-qr-root .qr-frame{width:min(230px,100%);margin:0 auto}
  .v54-qr-root .qr-action-row{grid-template-columns:1fr}.v54-qr-root .materials{grid-template-columns:1fr}
  .v54-qr-root .fixed-search{grid-template-columns:40px minmax(0,1fr)}.v54-qr-root .fixed-badge{grid-column:2;justify-self:start}
  .v54-qr-root .phone{width:min(310px,calc(100% - 20px))}
}
@media(max-width:420px){
  .v54-qr-root .hero-actions{grid-template-columns:1fr}
  .v54-qr-root .hero-actions .btn:last-child{grid-column:auto}
  .v54-qr-root .qr-foot{grid-template-columns:1fr}
}

/* =========================================================
   9D.1C — MOBILE PUBLIC PREVIEW + REAL POSTER GENERATOR
   ========================================================= */
.v54-qr-root .mobile-public-preview{display:none;width:calc(100% - 30px);margin:0 auto 18px}

.v54-poster-overlay{
  position:fixed;inset:0;z-index:120000;display:flex;align-items:center;justify-content:center;
  padding:18px;background:rgba(17,15,13,.58);backdrop-filter:blur(7px);
  color:#171717;font-family:Inter,Arial,sans-serif
}
.v54-poster-overlay *{box-sizing:border-box}
.v54-poster-overlay .eyebrow{color:#947448;font-size:11px;font-weight:900;letter-spacing:.1em;text-transform:uppercase}
.v54-poster-shell{
  width:min(1260px,100%);height:min(920px,calc(100dvh - 36px));min-height:0;
  display:grid;grid-template-rows:auto minmax(0,1fr);overflow:hidden;
  border:1px solid #ddd3c5;border-radius:28px;background:#fffdf9;box-shadow:0 40px 120px rgba(0,0,0,.30)
}
.v54-poster-topbar{
  display:flex;align-items:flex-start;justify-content:space-between;gap:16px;
  padding:18px 20px 16px;border-bottom:1px solid #e7ded3;background:rgba(255,253,249,.97)
}
.v54-poster-topbar h3{margin:4px 0 0;font:600 34px/1 "Cormorant Garamond",serif}
.v54-poster-topbar p{margin:6px 0 0;color:#7b7269;font-size:14px}
.v54-poster-close{
  width:46px;height:46px;flex:0 0 46px;display:grid;place-items:center;padding:0;
  border:1px solid #dcd3c8;border-radius:15px;background:#171717;color:#fff;font-size:26px;line-height:1;cursor:pointer
}
.v54-poster-layout{min-height:0;display:grid;grid-template-columns:360px minmax(0,1fr)}
.v54-poster-controls{min-height:0;overflow:auto;padding:16px;border-right:1px solid #e7ded3;background:#f8f5ef}
.v54-poster-control-card{padding:15px;border:1px solid #e1d8ce;border-radius:16px;background:#fff}
.v54-poster-control-card + .v54-poster-control-card{margin-top:10px}
.v54-poster-control-label{display:block;color:#947448;font-size:11px;font-weight:900;letter-spacing:.1em}
.v54-poster-control-card h4{margin:5px 0 0;font-size:17px}
.v54-poster-control-card>p{margin:6px 0 0;color:#7a7168;font-size:13px;line-height:1.45}
.v54-poster-data-row{
  min-height:47px;display:grid;grid-template-columns:84px minmax(0,1fr);align-items:center;gap:10px;
  border-top:1px solid #eee7df
}
.v54-poster-data-row:first-of-type{margin-top:9px}
.v54-poster-data-row span{color:#877e74;font-size:12px}
.v54-poster-data-row b{min-width:0;font-size:13px;line-height:1.35;text-align:left;max-width:none}
.v54-poster-format-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;margin-top:12px}
.v54-poster-format{
  position:relative;min-height:82px;display:flex;flex-direction:column;align-items:flex-start;justify-content:center;
  padding:10px;border:1px solid #ded5ca;border-radius:12px;background:#fff;text-align:left;cursor:pointer
}
.v54-poster-format b{font-size:18px}.v54-poster-format span{margin-top:3px;color:#847b72;font-size:10px;white-space:nowrap}
.v54-poster-format small{
  position:absolute;right:6px;top:6px;padding:3px 5px;border-radius:999px;background:#f4ead9;
  color:#81643a;font-size:8px;font-weight:900
}
.v54-poster-format.active{border-color:#b99b67;background:#fbf5e9;box-shadow:0 0 0 3px rgba(185,155,103,.10)}
.v54-poster-custom-card{
  position:relative;overflow:hidden;
  border-color:#d8c5a5!important;
  background:
    radial-gradient(circle at 100% 0%,rgba(199,168,101,.18),transparent 36%),
    linear-gradient(145deg,#fffdf9,#f8f1e5)!important;
  box-shadow:0 12px 28px rgba(67,48,25,.07)
}
.v54-poster-custom-card::after{
  content:"";position:absolute;right:-34px;bottom:-48px;width:120px;height:120px;
  border:1px solid rgba(183,145,82,.16);border-radius:50%;pointer-events:none
}
.v54-poster-custom-kicker{
  position:relative;z-index:1;display:block;color:#947448;font-size:10px;font-weight:900;
  letter-spacing:.13em;text-transform:uppercase
}
.v54-poster-custom-head{position:relative;z-index:1;margin-top:7px}
.v54-poster-custom-head h4{
  margin:0;font:600 20px/1.08 "Cormorant Garamond",serif;color:#241f1a
}
.v54-poster-custom-head p{
  margin:7px 0 0;color:#756b60;font-size:12px;line-height:1.48
}
.v54-poster-custom-price{
  display:inline-flex;align-items:center;min-height:25px;margin-top:10px;padding:5px 9px;
  border:1px solid #dfceb0;border-radius:999px;background:#fff9ee;color:#76592f;
  font-size:11px;font-weight:900;white-space:nowrap
}
.v54-poster-custom-whatsapp{
  position:relative;z-index:1;display:grid;grid-template-columns:28px minmax(0,1fr) 18px;
  align-items:center;gap:8px;min-height:46px;margin-top:11px;padding:8px 10px;
  border:1px solid #24211d;border-radius:12px;background:#171714;color:#fff!important;
  text-decoration:none!important;font-size:12px;font-weight:850;transition:.18s ease
}
.v54-poster-custom-whatsapp:hover{transform:translateY(-1px);background:#26231f}
.v54-poster-whatsapp-mark{
  width:28px;height:28px;display:grid;place-items:center;border-radius:50%;
  background:#fff;color:#25D366;font-size:15px;font-weight:900
}
.v54-poster-whatsapp-mark svg{width:17px;height:17px;display:block}
.v54-poster-custom-arrow{font-size:16px;text-align:right}
.v54-poster-custom-note{
  position:relative;z-index:1;display:block;margin-top:8px;color:#8a8074;
  font-size:10px;line-height:1.4
}

.v54-poster-export-card{background:linear-gradient(180deg,#fff,#fcf8f1)}
.v54-poster-export-line{
  min-height:42px;display:flex;align-items:center;justify-content:space-between;gap:10px;border-bottom:1px solid #eee7df
}
.v54-poster-export-line span{color:#81786f;font-size:12px}.v54-poster-export-line b{font-size:12px;text-align:right}
.v54-poster-download{
  width:100%;min-height:50px;margin-top:13px;display:inline-flex;align-items:center;justify-content:center;
  padding:10px 14px;border:1px solid #171717;border-radius:11px;background:#171717;color:#fff;
  font-size:14px;font-weight:850;cursor:pointer
}
.v54-poster-download:disabled,.v54-poster-mobile-download:disabled{opacity:.48;cursor:wait}
.v54-poster-preview-stage{
  min-width:0;min-height:0;overflow:auto;display:flex;flex-direction:column;align-items:center;
  padding:18px 24px 28px;background:linear-gradient(135deg,rgba(185,155,103,.08) 25%,transparent 25%) 0 0/24px 24px,#eee8df
}
.v54-poster-preview-label{
  width:min(540px,100%);display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px
}
.v54-poster-preview-label span{color:#8a7d6c;font-size:11px;font-weight:900;letter-spacing:.1em}
.v54-poster-preview-label b{
  min-height:29px;display:inline-flex;align-items:center;padding:5px 9px;border:1px solid #d7c9b6;
  border-radius:999px;background:#fffdf9;color:#735b37;font-size:11px
}
.v54-entrance-poster{
  position:relative;width:min(540px,100%);aspect-ratio:210/297;flex:0 0 auto;overflow:hidden;
  display:flex;flex-direction:column;align-items:center;padding:8% 8% 5%;border-radius:4px;
  background:radial-gradient(circle at 90% 7%,rgba(213,184,126,.21),transparent 24%),
    radial-gradient(circle at 6% 88%,rgba(223,198,153,.22),transparent 26%),
    linear-gradient(155deg,#fffdfa 0%,#faf4e9 46%,#fffdf9 100%);
  box-shadow:0 28px 64px rgba(55,42,25,.20);color:#2d261f
}
.v54-entrance-poster,.v54-entrance-poster *{-webkit-font-smoothing:antialiased;text-rendering:geometricPrecision}
.v54-poster-border{position:absolute;pointer-events:none}
.v54-poster-border-outer{inset:2.1%;border:1px solid rgba(176,128,56,.78)}
.v54-poster-border-inner{inset:3.1%;border:1px solid rgba(201,168,108,.45)}
.v54-poster-glow{
  position:absolute;width:42%;aspect-ratio:1;border-radius:50%;filter:blur(16px);opacity:.26;
  background:radial-gradient(circle,#e6c98d,transparent 70%)
}
.v54-glow-one{right:-14%;top:8%}.v54-glow-two{left:-16%;bottom:5%}
.v54-poster-floral{position:absolute;width:30%;height:24%;color:#c7a15f;opacity:.65;pointer-events:none}
.v54-poster-floral span{position:absolute;font-family:Georgia,serif;font-size:clamp(44px,7vw,82px);line-height:1}
.v54-poster-floral i{position:absolute;width:42%;height:1px;background:#c7a15f;transform-origin:left center}
.v54-floral-top-right{right:-1%;top:1%}
.v54-floral-top-right span{right:5%;top:4%;transform:rotate(-22deg)}
.v54-floral-top-right i:nth-of-type(1){right:8%;top:34%;transform:rotate(135deg)}
.v54-floral-top-right i:nth-of-type(2){right:1%;top:53%;transform:rotate(156deg)}
.v54-floral-top-right i:nth-of-type(3){right:14%;top:17%;transform:rotate(115deg)}
.v54-floral-bottom-left{left:-1%;bottom:1%;transform:rotate(180deg)}
.v54-floral-bottom-left span{right:5%;top:4%;transform:rotate(-22deg)}
.v54-floral-bottom-left i:nth-of-type(1){right:8%;top:34%;transform:rotate(135deg)}
.v54-floral-bottom-left i:nth-of-type(2){right:1%;top:53%;transform:rotate(156deg)}
.v54-floral-bottom-left i:nth-of-type(3){right:14%;top:17%;transform:rotate(115deg)}
.v54-poster-ornament{
  position:relative;z-index:2;color:#bd9656;font-family:Georgia,serif;font-size:clamp(10px,1.5vw,15px);letter-spacing:.08em
}
.v54-poster-ornament-top{margin-top:2%}.v54-poster-ornament-bottom{margin-top:auto}
.v54-poster-names{
  position:relative;z-index:2;width:100%;display:flex;flex-direction:column;align-items:center;
  margin-top:7%;color:#9b7334;text-align:center;text-shadow:0 1px 0 rgba(255,255,255,.8)
}
.v54-poster-first-name{font:600 clamp(46px,8vw,78px)/.86 "Cormorant Garamond",serif;text-transform:uppercase;letter-spacing:.055em}
.v54-poster-amp{margin:1% 0 -2%;font:600 clamp(25px,4vw,42px)/1 "Cormorant Garamond",serif;color:#ba8b43}
.v54-poster-second-name{font:600 italic clamp(50px,9vw,88px)/.92 "Cormorant Garamond",serif;letter-spacing:.01em}
.v54-poster-date-location{
  position:relative;z-index:2;display:flex;align-items:center;justify-content:center;gap:10px;margin-top:5%;
  color:#795b33;font-family:Georgia,serif;font-size:clamp(9px,1.6vw,15px);letter-spacing:.14em;text-align:center
}
.v54-poster-date-location i{width:4px;height:4px;border-radius:50%;background:#b99b67}
.v54-poster-qr-frame{
  position:relative;z-index:2;width:39%;aspect-ratio:1;margin-top:5%;padding:2.1%;border:1px solid #caa66a;
  background:#fff;box-shadow:0 14px 28px rgba(86,61,29,.10)
}
.v54-poster-qr-frame img{width:100%;height:100%;display:block;object-fit:contain}
.v54-poster-instruction{position:relative;z-index:2;margin-top:4%;text-align:center}
.v54-poster-instruction b{display:block;font:600 clamp(18px,3vw,30px)/1 "Cormorant Garamond",serif}
.v54-poster-instruction p{max-width:280px;margin:5px auto 0;color:#655b50;font-family:Georgia,serif;font-size:clamp(9px,1.6vw,14px);line-height:1.4}
.v54-poster-venue{position:relative;z-index:2;margin-top:3%;color:#866638;font-size:clamp(8px,1.3vw,12px);font-weight:800;letter-spacing:.12em;text-transform:uppercase}
.v54-poster-brand-mark{position:relative;z-index:2;display:flex;flex-direction:column;align-items:center;margin-top:4%;color:#af8240}
.v54-poster-v{font:600 clamp(24px,4vw,38px)/.8 "Cormorant Garamond",serif}
.v54-poster-brand-mark b{margin-top:5px;font-family:Georgia,serif;font-size:clamp(9px,1.5vw,13px);letter-spacing:.32em}
.v54-entrance-poster.poster-rendering{border-radius:0!important;box-shadow:none!important}
.v54-entrance-poster.poster-rendering .v54-poster-border-outer,.v54-entrance-poster.poster-rendering .v54-poster-border-inner{opacity:1!important}
.v54-poster-mobile-export,.v54-poster-mobile-format-sheet{display:none}

@media(max-width:900px){
  .v54-poster-overlay{padding:0;align-items:stretch}
  .v54-poster-shell{width:100vw;height:100dvh;max-height:none;border-radius:0;grid-template-rows:auto minmax(0,1fr) auto!important}
  .v54-poster-layout{display:block!important;min-height:0!important;overflow-y:auto!important;overscroll-behavior:contain!important;padding-bottom:96px!important}
  .v54-poster-controls{overflow:visible;border-right:0;border-bottom:1px solid #e7ded3;padding-bottom:12px!important}
  .v54-poster-export-card{display:none!important}
  .v54-poster-custom-card{margin-top:10px!important}
  .v54-poster-custom-head h4{font-size:21px}
  .v54-poster-custom-whatsapp{min-height:50px;font-size:13px}
  .v54-poster-preview-stage{overflow:visible;padding:18px 14px 30px}
  .v54-poster-mobile-export{
    position:relative;z-index:8;display:grid;grid-template-columns:106px minmax(0,1fr);gap:8px;
    padding:9px 12px max(10px,env(safe-area-inset-bottom));border-top:1px solid #ded5ca;background:rgba(255,253,249,.98);
    box-shadow:0 -16px 34px rgba(31,23,15,.10);backdrop-filter:blur(14px)
  }
  .v54-poster-mobile-format,.v54-poster-mobile-download{min-height:58px;border-radius:15px}
  .v54-poster-mobile-format{
    display:flex;flex-direction:column;align-items:flex-start;justify-content:center;padding:8px 12px;
    border:1px solid #d9cdbd;background:#fff;color:#332d27
  }
  .v54-poster-mobile-format span{color:#897c6d;font-size:10px;font-weight:800;text-transform:uppercase;letter-spacing:.08em}
  .v54-poster-mobile-format b{margin-top:2px;color:#6e5735;font-size:18px}
  .v54-poster-mobile-download{
    display:flex;align-items:center;justify-content:center;gap:10px;padding:8px 14px;border:1px solid #171717;background:#171717;color:#fff
  }
  .v54-poster-mobile-download>span{font-size:22px;line-height:1}.v54-poster-mobile-download div{min-width:0;text-align:left}
  .v54-poster-mobile-download b,.v54-poster-mobile-download small{display:block}.v54-poster-mobile-download b{font-size:15px}
  .v54-poster-mobile-download small{margin-top:2px;color:#d5cec5;font-size:10px}
  .v54-poster-mobile-format-sheet{
    position:fixed;inset:0;z-index:7800;align-items:flex-end;justify-content:center;background:rgba(15,13,11,.48);backdrop-filter:blur(5px)
  }
  .v54-poster-mobile-format-sheet.show{display:flex}
  .v54-poster-mobile-format-card{
    width:100%;max-height:72dvh;padding:12px 12px max(14px,env(safe-area-inset-bottom));border-radius:24px 24px 0 0;
    background:#fffdf9;box-shadow:0 -30px 80px rgba(0,0,0,.22)
  }
  .v54-poster-mobile-format-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;padding:4px 2px 11px}
  .v54-poster-mobile-format-head span{display:block;color:#947448;font-size:10px;font-weight:900;letter-spacing:.10em}
  .v54-poster-mobile-format-head h4{margin:3px 0 0;font:600 25px/1 "Cormorant Garamond",serif}
  .v54-poster-mobile-format-head button{width:42px;height:42px;flex:0 0 42px;border:1px solid #ded4c7;border-radius:13px;background:#fff;font-size:23px}
  .v54-poster-mobile-format-card>button{
    width:100%;min-height:66px;display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:7px;
    padding:10px 13px;border:1px solid #e0d7cc;border-radius:14px;background:#fff;text-align:left
  }
  .v54-poster-mobile-format-card>button div b,.v54-poster-mobile-format-card>button div span{display:block}
  .v54-poster-mobile-format-card>button div b{font-size:17px}.v54-poster-mobile-format-card>button div span{margin-top:3px;color:#7d746b;font-size:12px}
  .v54-poster-mobile-format-card>button i{width:22px;height:22px;border:2px solid #d2c7b8;border-radius:50%}
  .v54-poster-mobile-format-card>button.selected{border-color:#b99b67;background:#fbf5e9}
  .v54-poster-mobile-format-card>button.selected i{border:6px solid #b99b67}
  .v54-poster-mobile-format-card>button em{padding:5px 8px;border-radius:999px;background:#f3e8d4;color:#765b34;font-size:10px;font-style:normal;font-weight:900}
}
@media(max-width:520px){
  .v54-poster-topbar{padding:max(12px,env(safe-area-inset-top)) 12px 11px}.v54-poster-topbar h3{font-size:27px}.v54-poster-topbar p{font-size:13px}
  .v54-poster-close{width:46px;height:46px;flex-basis:46px}
  .v54-poster-layout{padding-bottom:90px!important}
  .v54-poster-control-card:first-child{margin-bottom:0}.v54-poster-control-card:nth-child(2){padding:13px}
  .v54-poster-format-grid{gap:5px}.v54-poster-format{min-height:68px;padding:9px 7px}.v54-poster-format span{font-size:9px}
  .v54-poster-preview-stage{padding-left:10px;padding-right:10px}.v54-poster-preview-label{margin-top:4px}
}


/* =========================================================
   9D.2A — POSTER NAME FIDELITY + QR PREVIEW SCAN EFFECT
   ========================================================= */
.v54-poster-names-unified{
  width:100%;max-width:88%;margin:8% auto 0;min-height:14%;display:flex;align-items:center;justify-content:center;
  padding:0 2%;text-align:center
}
.v54-poster-couple-name{
  width:100%;max-width:100%;display:block;margin:0 auto;white-space:normal;overflow:visible;
  overflow-wrap:anywhere;word-break:normal;text-wrap:balance;
  color:#9b7334;text-align:center;text-transform:none;font-style:normal;
  font-family:"Cormorant Garamond",Georgia,serif;font-weight:600;line-height:.92;
  font-size:clamp(
    calc(36px * var(--poster-name-scale,1)),
    calc(7.6vw * var(--poster-name-scale,1)),
    calc(78px * var(--poster-name-scale,1))
  );
  letter-spacing:-.018em;text-shadow:0 1px 0 rgba(255,255,255,.82)
}

.v54-poster-qr-frame{overflow:visible}
.v54-poster-qr-inner{position:relative;width:100%;height:100%;overflow:hidden;background:#fff}
.v54-poster-qr-inner img{position:relative;z-index:1;width:100%;height:100%;display:block;object-fit:contain}
.v54-poster-qr-animated::before{
  content:"";position:absolute;inset:-8%;z-index:-1;border-radius:18%;
  background:radial-gradient(circle,rgba(197,157,88,.20),rgba(197,157,88,0) 66%);
  opacity:.72;animation:v54QrAura 2.8s ease-in-out infinite
}
.v54-poster-qr-scan{
  position:absolute;z-index:4;left:-8%;right:-8%;top:-12%;height:13%;pointer-events:none;
  background:linear-gradient(180deg,rgba(255,255,255,0),rgba(199,159,88,.10) 25%,rgba(185,139,63,.62) 50%,rgba(199,159,88,.10) 75%,rgba(255,255,255,0));
  filter:drop-shadow(0 0 6px rgba(185,139,63,.24));
  animation:v54QrScan 2.65s cubic-bezier(.45,.05,.55,.95) infinite
}
.v54-poster-qr-corner{position:absolute;z-index:5;width:18%;height:18%;pointer-events:none;opacity:.9}
.v54-poster-qr-corner.tl{left:2%;top:2%;border-left:2px solid #b88d46;border-top:2px solid #b88d46}
.v54-poster-qr-corner.tr{right:2%;top:2%;border-right:2px solid #b88d46;border-top:2px solid #b88d46}
.v54-poster-qr-corner.bl{left:2%;bottom:2%;border-left:2px solid #b88d46;border-bottom:2px solid #b88d46}
.v54-poster-qr-corner.br{right:2%;bottom:2%;border-right:2px solid #b88d46;border-bottom:2px solid #b88d46}

@keyframes v54QrScan{
  0%{transform:translateY(0);opacity:0}
  10%{opacity:1}
  48%{opacity:1}
  62%{transform:translateY(830%);opacity:.85}
  72%,100%{transform:translateY(830%);opacity:0}
}
@keyframes v54QrAura{
  0%,100%{transform:scale(.96);opacity:.42}
  50%{transform:scale(1.08);opacity:.82}
}

/* A printed PDF is static by definition: keep only the premium frame, not the screen animation. */
.v54-entrance-poster.poster-rendering .v54-poster-qr-scan,
.v54-entrance-poster.poster-rendering .v54-poster-qr-corner{display:none!important}
.v54-entrance-poster.poster-rendering .v54-poster-qr-animated::before{display:none!important}

@media(prefers-reduced-motion:reduce){
  .v54-poster-qr-scan,.v54-poster-qr-animated::before{animation:none!important}
  .v54-poster-qr-scan{display:none}
}

@media(max-width:520px){
  .v54-poster-names-unified{max-width:90%;margin-top:7.5%;min-height:13%;padding:0 1.5%}
  .v54-poster-couple-name{
    font-size:clamp(
      calc(31px * var(--poster-name-scale,1)),
      calc(12vw * var(--poster-name-scale,1)),
      calc(64px * var(--poster-name-scale,1))
    )
  }
}

/* =========================================================
   9D.2B — PREMIUM GENERATION MOTION
   9D.3  — LIVE ORGANIZER FEEDBACK
   ========================================================= */
.qr-generation-host{position:relative;overflow:hidden}
.v54-generation-overlay{
  position:absolute;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;
  padding:18px;background:rgba(255,253,249,.92);backdrop-filter:blur(10px)
}
.v54-generation-card,.v54-prep-card{
  width:min(430px,calc(100% - 24px));display:flex;flex-direction:column;align-items:center;
  padding:28px 26px 24px;border:1px solid #ded4c6;border-radius:24px;
  background:linear-gradient(180deg,#fffefc,#faf5ed);box-shadow:0 28px 70px rgba(45,34,22,.15);text-align:center
}
.v54-generation-eyebrow{
  margin-top:18px;color:#9a7b4b;font-size:10px;font-weight:900;letter-spacing:.16em;text-transform:uppercase
}
.v54-generation-card>b,.v54-prep-card>b{
  margin-top:7px;font:600 31px/1 "Cormorant Garamond",Georgia,serif;color:#211d19
}
.v54-generation-card>p,.v54-prep-card>p{
  max-width:340px;margin:8px auto 0;color:#766d64;font-size:12px;line-height:1.55
}
.v54-generation-progress{
  width:min(280px,84%);height:4px;overflow:hidden;margin-top:19px;border-radius:999px;background:#e9e1d6
}
.v54-generation-progress>span{
  display:block;width:100%;height:100%;border-radius:inherit;
  background:linear-gradient(90deg,#8e6d3d,#c7a15f,#8e6d3d);transform-origin:left center;
  animation:v54GenerateProgress 2.4s cubic-bezier(.22,.72,.25,1) both
}
.v54-generation-visual{
  position:relative;width:86px;height:86px;flex:0 0 86px;border:1px solid #d7c7ad;border-radius:22px;
  background:linear-gradient(145deg,#fff,#f4eadb);box-shadow:0 12px 30px rgba(105,75,34,.12)
}
.v54-generation-visual.qr{display:grid;grid-template-columns:repeat(3,13px);grid-template-rows:repeat(3,13px);place-content:center;gap:5px}
.v54-generation-visual.qr .cell{display:block;border-radius:3px;background:#211e1a;animation:v54QrBuild 1.15s ease-in-out infinite alternate}
.v54-generation-visual.qr .c2,.v54-generation-visual.qr .c6{animation-delay:.12s}
.v54-generation-visual.qr .c4,.v54-generation-visual.qr .c8{animation-delay:.24s}
.v54-generation-visual.qr .c5{background:#bd9555;animation-delay:.36s}
.v54-generation-visual.qr>i{
  position:absolute;left:9px;right:9px;top:8px;height:2px;border-radius:999px;background:#c49b59;
  box-shadow:0 0 10px rgba(196,155,89,.55);animation:v54GeneratorScan 1.7s ease-in-out infinite
}
.v54-prep-overlay{
  position:fixed;inset:0;z-index:8800;display:flex;align-items:center;justify-content:center;padding:18px;
  background:rgba(18,16,14,.58);backdrop-filter:blur(8px)
}
.v54-prep-card{background:linear-gradient(180deg,#fffdf9,#f8f1e6)}
.v54-generation-visual.poster{overflow:hidden}
.v54-generation-visual.poster .poster-sheet{
  position:absolute;inset:11px 15px;display:flex;flex-direction:column;align-items:center;justify-content:center;
  border:1px solid #c8a467;background:#fffaf1;color:#9f793f
}
.v54-generation-visual.poster .poster-sheet::before{
  content:"";position:absolute;inset:4px;border:1px solid rgba(200,164,103,.55)
}
.v54-generation-visual.poster .poster-sheet i{width:28px;height:2px;margin-bottom:5px;background:#c6a066}
.v54-generation-visual.poster .poster-sheet b{font:600 25px/1 "Cormorant Garamond",serif}
.v54-generation-visual.poster .poster-sheet em{width:24px;height:24px;margin-top:6px;border:3px solid #201d19;background:repeating-linear-gradient(45deg,#201d19 0 2px,#fff 2px 4px);font-style:normal}
.v54-generation-visual.poster .poster-qr-mini{
  position:absolute;right:10px;bottom:8px;width:24px;height:24px;border:2px solid #fff;background:#171717;
  box-shadow:0 4px 12px rgba(0,0,0,.18);animation:v54PosterQrPop 1.2s ease-in-out infinite alternate
}
.v54-live-activity-head{
  display:flex;align-items:center;gap:9px;padding:10px 15px 5px;color:#887f75
}
.v54-live-activity-head small{font-size:9px}
.v54-live-chip{
  min-height:22px;display:inline-flex;align-items:center;gap:6px;padding:4px 8px;border:1px solid #dce9df;border-radius:999px;
  background:#f1f8f3;color:#4b7b58;font-size:9px;font-weight:900;letter-spacing:.08em
}
.v54-live-chip i{width:6px;height:6px;border-radius:50%;background:#69a77a;box-shadow:0 0 0 0 rgba(105,167,122,.34);animation:v54LivePulse 1.8s ease-out infinite}
.v54-live-chip.refreshing i{animation-duration:.72s}

@keyframes v54GenerateProgress{from{transform:scaleX(0)}to{transform:scaleX(1)}}
@keyframes v54QrBuild{from{transform:scale(.55);opacity:.35}to{transform:scale(1);opacity:1}}
@keyframes v54GeneratorScan{0%{transform:translateY(3px);opacity:0}15%{opacity:1}70%{opacity:1}85%,100%{transform:translateY(66px);opacity:0}}
@keyframes v54PosterQrPop{from{transform:scale(.82) rotate(-4deg);opacity:.55}to{transform:scale(1.05) rotate(2deg);opacity:1}}
@keyframes v54LivePulse{0%{box-shadow:0 0 0 0 rgba(105,167,122,.36)}70%{box-shadow:0 0 0 7px rgba(105,167,122,0)}100%{box-shadow:0 0 0 0 rgba(105,167,122,0)}}

@media(max-width:760px){
  .v54-generation-overlay{padding:12px}.v54-generation-card,.v54-prep-card{padding:24px 18px 21px;border-radius:21px}
  .v54-generation-card>b,.v54-prep-card>b{font-size:28px}.v54-prep-overlay{padding:12px}
  .v54-live-activity-head{align-items:flex-start;flex-direction:column;gap:5px}
}
@media(prefers-reduced-motion:reduce){
  .v54-generation-progress>span,.v54-generation-visual.qr .cell,.v54-generation-visual.qr>i,
  .v54-generation-visual.poster .poster-qr-mini,.v54-live-chip i{animation:none!important}
}


@font-face{font-family:"Velora Bodoni";src:url("/velora/fonts/bodoni-1.ttf") format("truetype");font-weight:400;font-display:swap}
.v54-entrance-poster[data-collection] .v54-poster-couple-name,.v54-entrance-poster[data-collection] .v54-poster-instruction b{font-family:var(--poster-font);color:var(--poster-ink);text-shadow:none}
.v54-entrance-poster[data-collection] .v54-poster-date-location,.v54-entrance-poster[data-collection] .v54-poster-instruction p{color:var(--poster-ink)}
.v54-entrance-poster[data-collection] .v54-poster-border,.v54-entrance-poster[data-collection] .v54-poster-qr-frame{border-color:var(--poster-accent)}
.v54-entrance-poster[data-collection] .v54-poster-floral,.v54-entrance-poster[data-collection] .v54-poster-ornament{color:var(--poster-accent)}
`;
