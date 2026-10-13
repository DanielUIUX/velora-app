export const FIND_YOUR_SEAT_CSS = String.raw`
@import url("https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=Inter:wght@400;500;600;700;800&display=swap");

.velora-seat-public{
  --ink:#171717;
  --gold:#b99b67;
  --gold-deep:#86683d;
  --page:#f3f0ea;
  --line:#e4ddd4;
  --muted:#776f67;
  --green:#3f866a;
  min-height:100dvh;
  background:var(--page);
  color:var(--ink);
  font-family:Inter,Arial,sans-serif;
}
.velora-seat-public *{box-sizing:border-box}
.velora-seat-public button,.velora-seat-public input{font:inherit}
.velora-seat-public button{cursor:pointer}
.velora-seat-public .public-shell{min-height:100dvh;display:grid;grid-template-columns:minmax(330px,38%) minmax(0,1fr)}
.velora-seat-public .event-side{position:relative;min-height:100dvh;display:flex;flex-direction:column;justify-content:space-between;padding:42px;background:linear-gradient(145deg,#171717,#2d2923 65%,#4b3d2c);color:#fff;overflow:hidden}
.velora-seat-public .event-side::before,.velora-seat-public .event-side::after{content:"";position:absolute;border:1px solid rgba(205,176,119,.3);border-radius:50%;pointer-events:none}
.velora-seat-public .event-side::before{width:420px;height:420px;right:-250px;top:-120px}.velora-seat-public .event-side::after{width:300px;height:300px;left:-180px;bottom:-120px}
.velora-seat-public .brand{position:relative;z-index:1;font:600 30px/1 "Cormorant Garamond",serif;letter-spacing:.04em}.velora-seat-public .brand span{color:#c7a865}
.velora-seat-public .event-copy{position:relative;z-index:1;max-width:460px}.velora-seat-public .tiny{color:#c6aa73;font-size:10px;font-weight:900;letter-spacing:.15em;text-transform:uppercase}.velora-seat-public .event-copy h1{margin:10px 0 0;font:600 clamp(54px,5vw,78px)/.86 "Cormorant Garamond",serif;letter-spacing:-.03em}.velora-seat-public .event-copy p{max-width:390px;margin:22px 0 0;color:rgba(255,255,255,.65);font-size:14px;line-height:1.7}.velora-seat-public .event-meta{position:relative;z-index:1;display:grid;gap:5px;color:rgba(255,255,255,.58);font-size:12px}
.velora-seat-public .main-side{min-width:0;display:flex;align-items:center;justify-content:center;padding:36px}
.velora-seat-public .main-card{width:min(760px,100%);border:1px solid var(--line);border-radius:28px;background:#fff;box-shadow:0 28px 80px rgba(37,30,22,.09);overflow:hidden}
.velora-seat-public .main-inner{padding:34px}
.velora-seat-public .eyebrow{color:var(--gold-deep);font-size:10px;font-weight:900;letter-spacing:.13em;text-transform:uppercase}
.velora-seat-public h2{margin:6px 0 0;font:600 clamp(38px,4vw,52px)/.98 "Cormorant Garamond",serif;letter-spacing:-.02em}.velora-seat-public .intro{max-width:590px;margin:11px 0 0;color:var(--muted);font-size:13px;line-height:1.65}
.velora-seat-public .search-row{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;margin-top:22px}.velora-seat-public .search-box{min-height:54px;display:flex;align-items:center;gap:10px;padding:0 15px;border:1px solid #dcd3c8;border-radius:14px;background:#fff}.velora-seat-public .search-box:focus-within{border-color:#b99b67;box-shadow:0 0 0 3px rgba(185,155,103,.11)}.velora-seat-public .search-box svg{flex:0 0 18px;color:#8f8376}.velora-seat-public .search-box input{width:100%;border:0;outline:0;background:transparent;color:#171717;font-size:14px}.velora-seat-public .search-button{min-width:116px;border:0;border-radius:14px;background:#171717;color:#fff;font-size:13px;font-weight:800}
.velora-seat-public .hint{margin-top:8px;color:#989087;font-size:10px}.velora-seat-public .results{display:grid;gap:7px;margin-top:15px}.velora-seat-public .result{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:12px;min-height:68px;padding:11px 12px;border:1px solid #e4ddd4;border-radius:13px;background:#fbfaf8}.velora-seat-public .result b,.velora-seat-public .result span{display:block}.velora-seat-public .result b{font-size:13px}.velora-seat-public .result span{margin-top:3px;color:#857d74;font-size:10px}.velora-seat-public .result button{min-height:38px;padding:7px 10px;border:1px solid #d5c5a8;border-radius:10px;background:#fff8e9;color:#73562e;font-size:10px;font-weight:900}.velora-seat-public .empty-result{padding:16px;border:1px dashed #d9cdbb;border-radius:13px;background:#fbf7ef;color:#776b5d}.velora-seat-public .empty-result b{display:block;font-size:12px}.velora-seat-public .empty-result span{display:block;margin-top:4px;font-size:10px}
.velora-seat-public .privacy-note{margin-top:20px;padding:11px 12px;border-radius:12px;background:#f2eee8;color:#7d756c;font-size:10px;line-height:1.55}
.velora-seat-public .loading{min-height:100dvh;display:grid;place-items:center;padding:24px}.velora-seat-public .loading-card{width:min(520px,100%);padding:32px;border:1px solid var(--line);border-radius:24px;background:#fff;text-align:center}.velora-seat-public .loading-card b{display:block;font:600 32px/1 "Cormorant Garamond",serif}.velora-seat-public .loading-card span{display:block;margin-top:8px;color:#7c746c;font-size:12px}
.velora-seat-public .seat-toolbar{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:20px}.velora-seat-public .seat-toolbar button{border:0;background:transparent;color:#735d3c;font-size:11px;font-weight:800}.velora-seat-public .seat-toolbar span{color:#928980;font-size:10px;font-weight:800}
.velora-seat-public .seat-toolbar-status{display:flex;align-items:center;justify-content:flex-end;gap:8px;min-width:0}.velora-seat-public .seat-toolbar .seat-toolbar-table{color:#928980;font-size:10px;font-weight:800;white-space:nowrap}.velora-seat-public .live-sync-pill{min-height:25px;display:inline-flex;align-items:center;gap:6px;padding:5px 8px;border:1px solid #dbe9e0;border-radius:999px;background:#f1f8f4;color:#3c7658!important;font-size:9px!important;font-weight:850!important;white-space:nowrap}.velora-seat-public .live-sync-pill i{width:7px;height:7px;flex:0 0 7px;border-radius:50%;background:#4c9a70;box-shadow:0 0 0 4px rgba(76,154,112,.10)}.velora-seat-public .live-sync-pill.updated{border-color:#d8c9aa;background:#fff8ea;color:#846333!important}.velora-seat-public .live-sync-pill.updated i{background:#b68c49;box-shadow:0 0 0 4px rgba(182,140,73,.12)}.velora-seat-public .live-sync-pill.reconnecting{border-color:#ead7c7;background:#fff7f1;color:#94654a!important}.velora-seat-public .live-sync-pill.reconnecting i{background:#bd7957;animation:veloraLivePulse 1s ease-in-out infinite}.velora-seat-public .live-seat-notice{margin:14px 0 0;padding:12px 13px;border:1px solid #e4d7c3;border-radius:13px;background:#fff8ed}.velora-seat-public .live-seat-notice b,.velora-seat-public .live-seat-notice span{display:block}.velora-seat-public .live-seat-notice b{color:#6f5633;font-size:11px}.velora-seat-public .live-seat-notice span{margin-top:4px;color:#7f7467;font-size:10px;line-height:1.5}@keyframes veloraLivePulse{0%,100%{opacity:.45;transform:scale(.86)}50%{opacity:1;transform:scale(1)}}
.velora-seat-public .seat-banner{display:grid;grid-template-columns:minmax(0,1fr) 190px;align-items:center;gap:18px;margin-top:18px;padding:18px;border:1px solid #e1d6c6;border-radius:17px;background:linear-gradient(135deg,#fffaf1,#f7f0e4)}.velora-seat-public .seat-banner h3{margin:0;font:600 29px/1 "Cormorant Garamond",serif}.velora-seat-public .seat-banner p{margin:6px 0 0;color:#766d63;font-size:11px}.velora-seat-public .big-table{min-height:110px;display:grid;place-items:center;border:1px solid #c8ad7d;border-radius:999px;background:#171717;color:#fff;text-align:center;box-shadow:inset 0 -7px 0 #b28b49}.velora-seat-public .big-table b,.velora-seat-public .big-table span{display:block}.velora-seat-public .big-table b{font:600 21px/1 "Cormorant Garamond",serif}.velora-seat-public .big-table span{margin-top:5px;color:rgba(255,255,255,.65);font-size:9px}
.velora-seat-public .tablemates,.velora-seat-public .map-card{margin-top:13px;padding:15px;border:1px solid #e6ded4;border-radius:15px;background:#fcfbf9}.velora-seat-public .tablemates h3,.velora-seat-public .map-card h3{margin:0;font-size:13px}.velora-seat-public .tablemates>p{margin:4px 0 0;color:#847c73;font-size:10px}.velora-seat-public .tablemate-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin-top:11px}.velora-seat-public .tablemate{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:48px;padding:8px 9px;border:1px solid #ece5dc;border-radius:10px;background:#fff}.velora-seat-public .tablemate b,.velora-seat-public .tablemate span{display:block}.velora-seat-public .tablemate b{font-size:10px}.velora-seat-public .tablemate span{margin-top:2px;color:#8f877e;font-size:8px}.velora-seat-public .tablemate .you{margin:0;padding:3px 6px;border-radius:999px;background:#e8f3eb;color:#447458;font-size:7px;font-weight:900}
.velora-seat-public .map-card{
  margin-top:12px;padding:14px;border:1px solid var(--line);border-radius:14px;background:#fff
}
.velora-seat-public .map-head{
  display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px
}
.velora-seat-public .map-head b,.velora-seat-public .map-head span{display:block}
.velora-seat-public .map-head b{font-size:15px}
.velora-seat-public .map-head span{margin-top:2px;color:#847b72;font-size:12px}
.velora-seat-public .map-head button{
  min-height:32px;padding:7px 11px;border-radius:999px;border:1px solid #d8cec0;
  background:#fff;color:#564d45;font-size:12px;font-weight:800
}
.velora-seat-public .map-head button:hover{border-color:#c7b694;color:#3f372f}

.velora-seat-public .room-map{
  position:relative;width:100%;height:330px;margin-top:10px;overflow:hidden;
  border:1px solid #ded5ca;border-radius:16px;
  background:
    linear-gradient(rgba(255,255,255,.82),rgba(255,255,255,.82)),
    linear-gradient(90deg,rgba(185,155,103,.10) 1px,transparent 1px),
    linear-gradient(rgba(185,155,103,.10) 1px,transparent 1px),
    #f6f1e9;
  background-size:auto,22px 22px,22px 22px
}
.velora-seat-public .map-wall-label{
  position:absolute;z-index:4;left:50%;top:2.8%;transform:translateX(-50%);
  min-width:38%;padding:6px 10px;border:1px solid #eadfce;border-radius:999px;
  background:rgba(255,253,249,.88);color:#9a7b4c;text-align:center;
  font-size:7px;font-weight:900;letter-spacing:.16em;white-space:nowrap
}
.velora-seat-public .map-route-svg{
  position:absolute;inset:0;z-index:1;width:100%;height:100%;overflow:visible;pointer-events:none
}
.velora-seat-public .map-route-svg path{
  fill:none;stroke:#b99b67;stroke-width:4;stroke-linecap:round;stroke-dasharray:11 12;opacity:.82
}
.velora-seat-public .map-route-svg circle{fill:#b99b67;stroke:#fffdf9;stroke-width:4}

.velora-seat-public .map-object,.velora-seat-public .map-table{
  position:absolute;z-index:2;transform-origin:center;display:grid;place-items:center;text-align:center
}
.velora-seat-public .map-object{
  padding:4px;border:1px dashed #c9b899;border-radius:12px;
  background:rgba(255,253,249,.84);color:#826c4e;font-size:7px
}
.velora-seat-public .map-object b,.velora-seat-public .map-object span{display:block}
.velora-seat-public .map-object b{font:600 11px/1.05 "Cormorant Garamond",serif}
.velora-seat-public .map-object span{margin-top:3px;font-size:5px;font-weight:900;letter-spacing:.11em}
.velora-seat-public .map-object-stage{
  border-style:solid;border-color:#171717;border-radius:12px;background:#171717;color:#fff;
  box-shadow:inset 0 -6px 0 #b88d46
}
.velora-seat-public .map-object-stage b{font-size:13px}
.velora-seat-public .map-object-dance{
  border:1px dashed #c8b591;border-radius:20px;color:#947c58;background:#fffaf2
}
.velora-seat-public .map-object-dance b{font-size:13px}
.velora-seat-public .map-object-bar,.velora-seat-public .map-object-photo,
.velora-seat-public .map-object-lounge,.velora-seat-public .map-object-candy{
  border-color:#d7c7ad;background:rgba(255,250,242,.90)
}

.velora-seat-public .map-table{
  min-width:52px;min-height:42px;padding:5px;border:1px solid #d7cdc1;border-radius:50%;
  background:#fff;color:#514941;font-size:9px;font-weight:850;box-shadow:0 5px 14px rgba(0,0,0,.05)
}
.velora-seat-public .map-table.rectangle,.velora-seat-public .map-table.square{border-radius:10px}
.velora-seat-public .map-table.oval{border-radius:999px}
.velora-seat-public .map-table b,.velora-seat-public .map-table span{display:block}
.velora-seat-public .map-table span{margin-top:2px;color:#d8cfc5;font-size:5px;font-weight:900;letter-spacing:.10em}
.velora-seat-public .map-table.target{
  z-index:8;background:#171717;color:#fff;border-color:#171717;
  box-shadow:0 0 0 7px rgba(185,155,103,.18),0 8px 22px rgba(0,0,0,.14)
}
.velora-seat-public .map-table.target b{color:#fff}
.velora-seat-public .map-here{
  position:absolute;z-index:7;transform:translate(-50%,-50%);min-height:30px;display:inline-flex;align-items:center;
  padding:6px 10px;border:1px solid #d7c8b2;border-radius:999px;background:#fff;color:#765d3b;
  font-size:7px;font-weight:900;white-space:nowrap;box-shadow:0 5px 16px rgba(74,54,31,.08)
}

.velora-seat-public .map-overlay{
  position:fixed;inset:0;z-index:9000;display:flex;align-items:center;justify-content:center;
  padding:18px;background:rgba(16,14,12,.58);backdrop-filter:blur(7px);overscroll-behavior:none
}
.velora-seat-public .map-dialog{
  position:relative;width:min(1120px,calc(100vw - 36px));height:min(860px,calc(100dvh - 36px));
  max-height:none;min-height:0;display:grid;grid-template-rows:auto minmax(0,1fr);gap:14px;padding:18px;
  overflow:hidden;border:1px solid #ded3c4;border-radius:26px;background:linear-gradient(180deg,#fffdf9,#f8f3eb);
  box-shadow:0 40px 110px rgba(0,0,0,.28)
}
.velora-seat-public .map-top{display:flex;align-items:flex-start;justify-content:space-between;gap:16px}
.velora-seat-public .map-top h3{margin:4px 0 0;font:600 34px/1 "Cormorant Garamond",serif}
.velora-seat-public .map-top p{margin:6px 0 0;color:#7a7167;font-size:14px}
.velora-seat-public .map-close{
  width:46px;height:46px;min-width:46px;display:grid;place-items:center;padding:0;border:1px solid #d8d0c4;
  border-radius:16px;background:#fff;color:#1f1b17;font-size:28px;line-height:1
}
.velora-seat-public .map-large-wrap{
  position:relative;min-width:0;min-height:0;width:100%;height:100%;overflow:auto;overscroll-behavior:contain;
  touch-action:pan-x pan-y;-webkit-overflow-scrolling:touch;scrollbar-gutter:stable;
  border:1px solid #e2d7c8;border-radius:22px;background:linear-gradient(180deg,#f2eadf,#e9dfd0);
  padding:16px;scrollbar-color:#b1966d #eee6da
}
.velora-seat-public .map-large-wrap::-webkit-scrollbar{width:12px;height:12px}
.velora-seat-public .map-large-wrap::-webkit-scrollbar-track{background:#eee6da}
.velora-seat-public .map-large-wrap::-webkit-scrollbar-thumb{border:3px solid #eee6da;border-radius:999px;background:#b1966d}
.velora-seat-public .room-map-large{
  width:1000px;min-width:1000px;height:680px;margin:0 auto;border-radius:16px
}
.velora-seat-public .room-map-large .map-wall-label{font-size:10px;padding:8px 14px}
.velora-seat-public .room-map-large .map-object b{font-size:17px}
.velora-seat-public .room-map-large .map-object span{font-size:8px}
.velora-seat-public .room-map-large .map-object-stage b{font-size:22px}
.velora-seat-public .room-map-large .map-object-dance b{font-size:21px}
.velora-seat-public .room-map-large .map-table{font-size:13px;min-width:70px;min-height:58px}
.velora-seat-public .room-map-large .map-table span{font-size:8px}
.velora-seat-public .room-map-large .map-table.target{
  box-shadow:0 0 0 10px rgba(185,155,103,.18),0 14px 34px rgba(0,0,0,.16)
}
.velora-seat-public .room-map-large .map-here{min-height:38px;padding:8px 14px;font-size:11px}
.velora-seat-public .room-map-large .map-route-svg path{stroke-width:5;stroke-dasharray:14 14}

@media(max-width:900px){
  .velora-seat-public .public-shell{grid-template-columns:1fr}
  .velora-seat-public .event-side{min-height:330px;padding:26px}.velora-seat-public .event-copy{margin-top:50px}.velora-seat-public .event-copy h1{font-size:58px}.velora-seat-public .event-copy p{margin-top:14px}.velora-seat-public .event-meta{margin-top:28px}
  .velora-seat-public .main-side{padding:18px}.velora-seat-public .main-card{border-radius:22px}.velora-seat-public .main-inner{padding:24px}
}
@media(max-width:560px){
  .velora-seat-public .event-side{min-height:270px;padding:22px}.velora-seat-public .brand{font-size:26px}.velora-seat-public .event-copy{margin-top:38px}.velora-seat-public .event-copy h1{font-size:48px}.velora-seat-public .event-copy p{font-size:12px}.velora-seat-public .event-meta{font-size:10px}
  .velora-seat-public .main-side{padding:10px}.velora-seat-public .main-card{border-radius:19px}.velora-seat-public .main-inner{padding:19px}
  .velora-seat-public .search-row{grid-template-columns:1fr}.velora-seat-public .search-button{min-height:50px}
  .velora-seat-public .result{grid-template-columns:1fr}.velora-seat-public .result button{width:100%}
  .velora-seat-public .seat-toolbar{align-items:flex-start}.velora-seat-public .seat-toolbar-status{flex-direction:column;align-items:flex-end;gap:5px}.velora-seat-public .live-sync-pill{min-height:23px;padding:4px 7px;font-size:8px!important}
  .velora-seat-public .seat-banner{grid-template-columns:1fr}.velora-seat-public .big-table{width:min(190px,100%);margin:0 auto}
  .velora-seat-public .tablemate-list{grid-template-columns:1fr}
  .velora-seat-public .map-card{padding:11px}.velora-seat-public .room-map{height:270px}
  .velora-seat-public .map-head{align-items:flex-start;flex-direction:column}.velora-seat-public .map-head button{width:100%}
  .velora-seat-public .map-overlay{padding:0;align-items:stretch}.velora-seat-public .map-dialog{width:100vw;height:100dvh;max-width:none;max-height:none;border-radius:0;padding:max(12px,env(safe-area-inset-top)) 12px max(12px,env(safe-area-inset-bottom))}.velora-seat-public .map-top{align-items:center}.velora-seat-public .map-top h3{font-size:28px}.velora-seat-public .map-top p{font-size:11px}.velora-seat-public .map-large-wrap{border-radius:18px;padding:12px}.velora-seat-public .room-map-large{width:760px;min-width:760px;height:570px;margin:0}.velora-seat-public .map-close{width:46px;height:46px;min-width:46px;flex:0 0 46px}
}


/* =========================================================
   9D.2A — SAME PREMIUM MAP ON DESKTOP + MOBILE
   The room always uses the same 1180 × 840 virtual coordinate plane.
   Only the scale changes, never the composition.
   ========================================================= */
.velora-seat-public .map-card{
  padding:18px;border-radius:22px;background:linear-gradient(180deg,#fff,#fffdf9);
  box-shadow:0 16px 42px rgba(47,37,25,.055)
}
.velora-seat-public .map-head{margin-bottom:13px}
.velora-seat-public .map-head b{font-size:17px}
.velora-seat-public .map-head span{font-size:12px}
.velora-seat-public .map-actions{display:flex;align-items:center;justify-content:flex-end;gap:9px}
.velora-seat-public .map-legend{display:inline-flex;align-items:center;gap:7px;min-height:32px;padding:6px 10px;border:1px solid #e0d6c9;border-radius:999px;background:#fbf8f3;color:#6f6254;font-size:10px;font-weight:800;white-space:nowrap}
.velora-seat-public .map-legend i{width:9px;height:9px;border-radius:50%;background:#171717;box-shadow:0 0 0 4px rgba(185,155,103,.20)}
.velora-seat-public .map-legend span{margin:0;color:#6f6254;font-size:10px}

.velora-seat-public .room-map{
  container-type:inline-size;
  width:100%;height:auto!important;aspect-ratio:1180/840;margin-top:10px;overflow:hidden;
  border:1px solid #ded3c4;border-radius:20px;
  background:
    linear-gradient(rgba(255,255,255,.86),rgba(255,255,255,.86)),
    linear-gradient(90deg,rgba(185,155,103,.085) 1px,transparent 1px),
    linear-gradient(rgba(185,155,103,.085) 1px,transparent 1px),
    radial-gradient(circle at 50% 0%,rgba(222,196,146,.13),transparent 35%),
    #f8f3eb;
  background-size:auto,22px 22px,22px 22px,auto,auto;
  box-shadow:inset 0 0 0 1px rgba(255,255,255,.72),0 10px 28px rgba(79,59,34,.04)
}
.velora-seat-public .map-wall-label{
  top:2.4%;min-width:38%;padding:.72cqw 1.15cqw;border-color:#e4d7c5;
  background:rgba(255,253,249,.94);font-size:clamp(6px,.78cqw,10px);letter-spacing:.15em;
  box-shadow:0 4px 16px rgba(93,67,35,.035)
}
.velora-seat-public .map-route-svg path{stroke-width:3.2;stroke-dasharray:10 11;opacity:.76}
.velora-seat-public .map-route-svg circle{r:7px}
.velora-seat-public .map-object{
  min-width:4.2cqw;min-height:3.8cqw;padding:.45cqw;border-radius:1.15cqw;
  font-size:clamp(6px,.72cqw,10px);box-shadow:0 5px 16px rgba(79,57,28,.035)
}
.velora-seat-public .map-object b{font-size:clamp(8px,1.18cqw,16px);line-height:1.03}
.velora-seat-public .map-object span{margin-top:.34cqw;font-size:clamp(5px,.52cqw,8px)}
.velora-seat-public .map-object-stage{border-radius:1.2cqw;box-shadow:inset 0 -.72cqw 0 #b88d46,0 8px 24px rgba(0,0,0,.09)}
.velora-seat-public .map-object-stage b{font-size:clamp(10px,1.42cqw,20px)}
.velora-seat-public .map-object-dance{border-radius:2cqw}
.velora-seat-public .map-object-dance b{font-size:clamp(10px,1.36cqw,19px)}
.velora-seat-public .map-table{
  min-width:5.3cqw;min-height:4.7cqw;padding:.48cqw;border-radius:50%;
  font-size:clamp(7px,.94cqw,13px);box-shadow:0 6px 18px rgba(0,0,0,.055)
}
.velora-seat-public .map-table.rectangle,.velora-seat-public .map-table.square{border-radius:1.15cqw}
.velora-seat-public .map-table b{font-family:Inter,Arial,sans-serif;font-weight:850}
.velora-seat-public .map-table span{margin-top:.25cqw;font-size:clamp(5px,.52cqw,8px)}
.velora-seat-public .map-table.target{
  border-color:#171717;background:#171717;color:#fff;
  box-shadow:0 0 0 .72cqw rgba(185,155,103,.18),0 1.05cqw 2.3cqw rgba(0,0,0,.16)
}
.velora-seat-public .map-table.target::after{
  content:"";position:absolute;inset:-1.25cqw;border:1px solid rgba(185,155,103,.22);border-radius:inherit;pointer-events:none
}
.velora-seat-public .map-here{
  min-height:3.25cqw;padding:.62cqw 1.05cqw;border-color:#d7c5aa;
  font-size:clamp(6px,.67cqw,10px);box-shadow:0 7px 19px rgba(74,54,31,.07)
}

/* Fullscreen uses the exact same coordinate plane and visual proportions. */
.velora-seat-public .room-map-large{
  width:1180px!important;min-width:1180px!important;height:840px!important;aspect-ratio:auto!important;margin:0!important
}
.velora-seat-public .room-map-large .map-wall-label{font-size:10px;padding:9px 14px}
.velora-seat-public .room-map-large .map-object b{font-size:16px}
.velora-seat-public .room-map-large .map-object span{font-size:8px}
.velora-seat-public .room-map-large .map-object-stage b{font-size:20px}
.velora-seat-public .room-map-large .map-object-dance b{font-size:19px}
.velora-seat-public .room-map-large .map-table{font-size:12px}
.velora-seat-public .room-map-large .map-table span{font-size:8px}
.velora-seat-public .room-map-large .map-here{font-size:10px}

@media(max-width:560px){
  .velora-seat-public .map-card{padding:14px;border-radius:20px}
  .velora-seat-public .map-head{display:flex;align-items:flex-start;flex-direction:column;gap:10px}
  .velora-seat-public .map-actions{width:100%;display:grid;grid-template-columns:auto minmax(0,1fr);gap:8px}
  .velora-seat-public .map-head button{width:100%;min-height:44px;border-radius:999px}
  .velora-seat-public .map-legend{min-height:44px;justify-content:center;padding:8px 12px}
  .velora-seat-public .room-map{height:auto!important;aspect-ratio:1180/840!important;border-radius:18px}
  .velora-seat-public .map-large-wrap{padding:12px}
  .velora-seat-public .room-map-large{width:1180px!important;min-width:1180px!important;height:840px!important}
}

@font-face{font-family:"Velora Bodoni";src:url("/velora/fonts/bodoni-1.ttf") format("truetype");font-weight:400;font-display:swap}
.velora-seat-public[data-collection] .event-side{background:var(--seat-art) center / cover var(--seat-paper);color:var(--seat-ink)}
.velora-seat-public[data-collection] .event-copy{background:var(--seat-paper);border:1px solid var(--seat-accent);border-radius:18px;padding:28px;color:var(--seat-ink)}
.velora-seat-public[data-collection] .event-copy h1{font-family:var(--seat-font);color:var(--seat-ink)}
.velora-seat-public[data-collection] .event-copy .tiny{color:var(--seat-ink)}
`;
