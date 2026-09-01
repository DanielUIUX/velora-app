// Auto-extracted from the exact V54 seating module supplied by the user.
export const V54_SEATING_CSS = String.raw`
@import url("https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=Inter:wght@400;500;600;700;800&display=swap");

.v54-seat-root{
  --ink:#171717;
  --gold:#b99b67;
  --gold-deep:#8c6d41;
  --ivory:#fffdf9;
  --cream:#f7f4ee;
  --page:#f2efea;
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
  --shadow-strong:0 26px 64px rgba(26,22,15,.12);

  --text-xs:13px;
  --text-sm:14px;
  --text-md:15px;
  --text-lg:17px;
  --card-title:clamp(18px,.35vw + 16px,21px);
  --section-title:clamp(30px,.9vw + 24px,36px);
  --page-title:clamp(40px,1.8vw + 28px,54px);
}

.v54-seat-root *{box-sizing:border-box}
.v54-seat-root,
.v54-seat-root{margin:0;padding:0;min-height:100%;background:var(--page);color:var(--ink)}
.v54-seat-root{overflow-x:hidden}
.v54-seat-root{
  font-family:Inter,Arial,sans-serif;
  font-size:16px;
  line-height:1.5;
  overflow-x:hidden;
  -webkit-tap-highlight-color:transparent;
}
.v54-seat-root button,
.v54-seat-root input,
.v54-seat-root select{font:inherit}
.v54-seat-root button{cursor:pointer}
.v54-seat-root button:focus-visible,
.v54-seat-root input:focus-visible,
.v54-seat-root select:focus-visible{
  outline:3px solid rgba(185,155,103,.28);
  outline-offset:2px
}

.v54-seat-root .app{
  min-height:100dvh;
  display:grid;
  grid-template-columns:260px 1fr;
  grid-template-rows:70px 1fr;
}
.v54-seat-root .topbar{
  grid-column:1/-1;
  position:sticky;
  top:0;
  z-index:40;
  min-height:70px;
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:18px;
  padding:0 18px;
  border-bottom:1px solid var(--line);
  background:rgba(255,253,249,.96);
  backdrop-filter:blur(16px)
}
.v54-seat-root .top-left,
.v54-seat-root .top-right{display:flex;align-items:center;gap:10px}
.v54-seat-root .brand{
  font:700 31px/1 "Cormorant Garamond",serif;
  letter-spacing:.025em
}
.v54-seat-root .brand span{color:var(--gold)}
.v54-seat-root .top-context{display:flex;flex-direction:column}
.v54-seat-root .crumb{font-size:14px;color:var(--muted)}
.v54-seat-root .crumb b{color:#36312c}
.v54-seat-root .context-meta{
  display:flex;
  align-items:center;
  gap:7px;
  margin-top:3px;
  color:#918980;
  font-size:13px
}
.v54-seat-root .context-meta i{width:3px;height:3px;border-radius:50%;background:var(--gold)}
.v54-seat-root .test-pill{
  min-height:29px;
  display:inline-flex;
  align-items:center;
  padding:5px 9px;
  border-radius:999px;
  background:#181716;
  color:#fff;
  font-size:12px;
  font-weight:900;
  letter-spacing:.06em
}
.v54-seat-root .btn{
  min-height:44px;
  display:inline-flex;
  align-items:center;
  justify-content:center;
  gap:7px;
  border:1px solid var(--line);
  border-radius:11px;
  background:#fff;
  color:#28241f;
  padding:10px 14px;
  font-size:14px;
  font-weight:800;
  line-height:1.2
}
.v54-seat-root .btn:hover{background:#faf8f4}
.v54-seat-root .btn.primary{background:var(--ink);border-color:var(--ink);color:#fff}
.v54-seat-root .btn.gold{background:var(--gold);border-color:var(--gold);color:#fff}
.v54-seat-root .btn.danger{border-color:#e4c5c5;background:#fff7f7;color:#a65353}
.v54-seat-root .btn.soft{background:#fbf6ed;border-color:#e3d3b8;color:#7c633f}
.v54-seat-root .btn.active-mode{background:#171717;border-color:#171717;color:#fff}
.v54-seat-root .profile-chip{
  width:42px;height:42px;
  display:grid;place-items:center;
  border:1px solid var(--line);
  border-radius:50%;
  background:#f7f2ea;
  color:#6e5839;
  font-size:13px;
  font-weight:900
}

/* sidebar */
.v54-seat-root .sidebar{
  grid-column:1;
  grid-row:2;
  position:relative;
  z-index:20;
  min-height:calc(100dvh - 70px);
  padding:17px 12px 20px;
  border-right:1px solid #292724;
  background:#181716;
  color:#fff
}
.v54-seat-root .sidebar-mobile-head{display:none}
.v54-seat-root .sidebar-event{
  margin:2px 4px 16px;
  padding:13px;
  border:1px solid #302d29;
  border-radius:14px;
  background:#211f1d
}
.v54-seat-root .sidebar-event>span{
  display:block;
  color:#867967;
  font-size:12px;
  font-weight:900;
  letter-spacing:.08em
}
.v54-seat-root .sidebar-event>b{
  display:block;
  margin-top:6px;
  font:600 22px/1.05 "Cormorant Garamond",serif
}
.v54-seat-root .sidebar-event>small{
  display:block;
  margin-top:4px;
  color:#aaa39b;
  font-size:13px;
  line-height:1.4
}
.v54-seat-root .sidebar-event>div{
  display:flex;
  align-items:center;
  gap:7px;
  margin-top:9px;
  padding-top:9px;
  border-top:1px solid #302d29;
  color:#bbb4ac;
  font-size:13px
}
.v54-seat-root .sidebar-event i{width:7px;height:7px;border-radius:50%;background:#5f9a75}
.v54-seat-root .side-title{
  margin:14px 10px 8px;
  color:#77726a;
  font-size:12px;
  font-weight:900;
  letter-spacing:.09em;
  text-transform:uppercase
}
.v54-seat-root .nav{display:grid;gap:5px}
.v54-seat-root .nav button{
  min-height:47px;
  width:100%;
  display:flex;
  align-items:center;
  gap:10px;
  padding:10px 11px;
  border:0;
  border-radius:10px;
  background:transparent;
  color:#c9c4bd;
  font-size:14px;
  font-weight:650;
  text-align:left
}
.v54-seat-root .nav button:hover,
.v54-seat-root .nav button.active{background:#2b2926;color:#fff}
.v54-seat-root .nav button.active{box-shadow:inset 3px 0 0 var(--gold)}
.v54-seat-root .nav button>span:first-child{width:25px;flex:0 0 25px;text-align:center}
.v54-seat-root .nav .txt{flex:1}
.v54-seat-root .nav .lock,
.v54-seat-root .nav em{
  margin-left:auto;
  min-height:23px;
  display:inline-flex;
  align-items:center;
  padding:4px 6px;
  border-radius:999px;
  background:#403a33;
  color:#e3d2b6;
  font-size:10px;
  font-style:normal;
  font-weight:900
}

/* main */
.v54-seat-root .main{
  grid-column:2;
  grid-row:2;
  min-width:0;
  padding:28px
}
.v54-seat-root .hero{
  display:flex;
  align-items:flex-start;
  justify-content:space-between;
  gap:24px;
  margin-bottom:18px
}
.v54-seat-root .eyebrow{
  color:var(--gold-deep);
  font-size:12px;
  font-weight:900;
  letter-spacing:.1em;
  text-transform:uppercase
}
.v54-seat-root h1{
  margin:7px 0 0;
  font:600 var(--page-title)/.98 "Cormorant Garamond",serif;
  letter-spacing:-.015em
}
.v54-seat-root .lead{
  max-width:820px;
  margin:10px 0 0;
  color:var(--muted);
  font-size:17px;
  line-height:1.58
}
.v54-seat-root .hero-actions{
  display:flex;
  flex-wrap:wrap;
  justify-content:flex-end;
  gap:8px
}

.v54-seat-root .stats{
  display:grid;
  grid-template-columns:repeat(4,1fr);
  gap:11px;
  margin-bottom:14px
}
.v54-seat-root .stat{
  min-height:114px;
  padding:16px;
  border:1px solid var(--line);
  border-radius:17px;
  background:#fff;
  box-shadow:var(--shadow)
}
.v54-seat-root .stat .mini{
  min-height:28px;
  display:inline-flex;
  align-items:center;
  padding:5px 9px;
  border-radius:999px;
  background:#f3eee7;
  color:#78654c;
  font-size:12px;
  font-weight:900
}
.v54-seat-root .stat .mini.live{background:var(--green-bg);color:var(--green)}
.v54-seat-root .stat .mini.warn{background:var(--amber-bg);color:var(--amber)}
.v54-seat-root .stat b{
  display:block;
  margin-top:11px;
  font-size:34px;
  line-height:1
}
.v54-seat-root .stat>span{
  display:block;
  margin-top:6px;
  font-size:15px;
  font-weight:800
}
.v54-seat-root .stat small{
  display:block;
  margin-top:4px;
  color:#938b83;
  font-size:14px;
  line-height:1.4
}

.v54-seat-root .notice{
  display:grid;
  grid-template-columns:42px 1fr auto;
  align-items:center;
  gap:12px;
  margin-bottom:14px;
  padding:14px;
  border:1px solid #ddcfb7;
  border-radius:15px;
  background:#fbf6ed
}
.v54-seat-root .notice-icon{
  width:40px;height:40px;
  display:grid;place-items:center;
  border-radius:12px;
  background:#f0dfbf;
  color:#8a642e;
  font-size:18px;
  font-weight:900
}
.v54-seat-root .notice span{
  display:block;
  color:#937346;
  font-size:12px;
  font-weight:900;
  letter-spacing:.07em
}
.v54-seat-root .notice b{
  display:block;
  margin-top:3px;
  font-size:17px;
  line-height:1.3
}
.v54-seat-root .notice p{
  margin:3px 0 0;
  color:#7c7267;
  font-size:14px;
  line-height:1.45
}

.v54-seat-root .workspace{
  display:grid;
  grid-template-columns:340px minmax(0,1fr);
  gap:13px;
  align-items:start
}
.v54-seat-root .panel{
  min-width:0;
  border:1px solid var(--line);
  border-radius:19px;
  background:#fff;
  box-shadow:var(--shadow)
}
.v54-seat-root .guest-panel{
  position:sticky;
  top:88px;
  max-height:calc(100dvh - 110px);
  padding:18px;
  overflow:auto
}
.v54-seat-root .panel-head{
  display:flex;
  align-items:flex-start;
  justify-content:space-between;
  gap:12px
}
.v54-seat-root .panel h2,
.v54-seat-root .room-toolbar h2{
  margin:0;
  font:600 var(--section-title)/1 "Cormorant Garamond",serif;
  letter-spacing:-.01em
}
.v54-seat-root .sub{
  margin-top:7px;
  color:var(--muted);
  font-size:15px;
  line-height:1.5
}
.v54-seat-root .badge{
  min-height:31px;
  display:inline-flex;
  align-items:center;
  padding:6px 9px;
  border-radius:999px;
  background:#f3eee7;
  color:#78654c;
  font-size:12px;
  font-weight:900
}

.v54-seat-root .search-wrap{
  min-height:50px;
  display:flex;
  align-items:center;
  gap:8px;
  margin-top:14px;
  padding:0 11px;
  border:1px solid var(--line);
  border-radius:11px;
  background:#fff
}
.v54-seat-root .search-wrap span{font-size:20px;color:#8c847b}
.v54-seat-root .search{
  width:100%;
  min-width:0;
  height:48px;
  border:0;
  outline:0;
  background:transparent;
  font-size:15px
}
.v54-seat-root .filters{
  display:flex;
  gap:6px;
  margin-top:9px;
  overflow:auto;
  padding-bottom:2px
}
.v54-seat-root .filter{
  min-height:43px;
  white-space:nowrap;
  border:1px solid var(--line);
  border-radius:10px;
  background:#fff;
  padding:8px 10px;
  color:#655e56;
  font-size:13px;
  font-weight:800
}
.v54-seat-root .filter.active{border-color:#171717;background:#171717;color:#fff}
.v54-seat-root .hint{
  margin-top:10px;
  padding:11px;
  border:1px solid #eadcc6;
  border-radius:11px;
  background:#fbf7ef;
  color:#756e65;
  font-size:13px;
  line-height:1.48
}

.v54-seat-root .group-list{display:grid;gap:10px;margin-top:12px}
.v54-seat-root .family-card{
  padding:13px;
  border:1px solid var(--line);
  border-radius:14px;
  background:#fff;
  transition:.18s
}
.v54-seat-root .family-card[draggable="true"]{cursor:grab}
.v54-seat-root .family-card.dragging{opacity:.45}
.v54-seat-root .family-card:hover{border-color:#d4c2a5}
.v54-seat-root .family-top{
  display:flex;
  align-items:flex-start;
  justify-content:space-between;
  gap:10px
}
.v54-seat-root .family-name{min-width:0}
.v54-seat-root .family-name b{
  display:block;
  font-size:17px;
  line-height:1.28;
  overflow-wrap:anywhere
}
.v54-seat-root .family-name span{
  display:block;
  margin-top:3px;
  color:var(--muted);
  font-size:14px;
  line-height:1.42
}
.v54-seat-root .group-status{
  min-height:29px;
  display:inline-flex;
  align-items:center;
  padding:6px 8px;
  border-radius:999px;
  background:#eef4e9;
  color:#607b59;
  font-size:12px;
  font-weight:850;
  white-space:nowrap
}
.v54-seat-root .members{display:grid;gap:6px;margin-top:10px}
.v54-seat-root .member{
  display:flex;
  align-items:flex-start;
  justify-content:space-between;
  gap:8px;
  padding:9px;
  border-radius:9px;
  background:#faf8f5
}
.v54-seat-root .member span{
  min-width:0;
  font-size:14px;
  font-weight:700;
  overflow-wrap:anywhere
}
.v54-seat-root .member small{
  color:var(--muted);
  font-size:13px;
  text-align:right;
  line-height:1.35
}
.v54-seat-root .family-existing-table{
  margin-top:9px;
  padding:9px 10px;
  border:1px solid #dfe8dc;
  border-radius:10px;
  background:#f3f8f4
}
.v54-seat-root .family-existing-table b,
.v54-seat-root .family-existing-table span{display:block}
.v54-seat-root .family-existing-table b{font-size:13px}
.v54-seat-root .family-existing-table span{margin-top:2px;color:#68776b;font-size:12px}
.v54-seat-root .card-actions{
  display:grid;
  grid-template-columns:1fr 1fr;
  gap:7px;
  margin-top:10px
}
.v54-seat-root .mini-btn{
  min-height:43px;
  border:1px solid var(--line);
  border-radius:9px;
  background:#fff;
  padding:8px 9px;
  color:#4e4842;
  font-size:13px;
  font-weight:850
}
.v54-seat-root .mini-btn.primary{border-color:#171717;background:#171717;color:#fff}

/* room */
.v54-seat-root .room-panel{padding:16px;overflow:hidden}
.v54-seat-root .room-toolbar{
  display:flex;
  align-items:flex-start;
  justify-content:space-between;
  gap:12px;
  margin-bottom:12px
}
.v54-seat-root .room-actions{
  display:flex;
  flex-wrap:wrap;
  gap:7px
}
.v54-seat-root .room-actions .btn{min-height:43px;font-size:13px}
.v54-seat-root .room-helper{
  display:flex;
  flex-wrap:wrap;
  gap:8px;
  margin-bottom:12px
}
.v54-seat-root .helper-pill{
  min-height:32px;
  display:inline-flex;
  align-items:center;
  gap:6px;
  padding:7px 10px;
  border-radius:999px;
  background:#f6f1e9;
  color:#796347;
  font-size:12px;
  font-weight:850
}
.v54-seat-root .layout-banner{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:12px;
  margin-bottom:12px;
  padding:12px 14px;
  border:1px solid #e2d4be;
  border-radius:14px;
  background:linear-gradient(135deg,#fdf9f1,#fbf6ed);
  color:#6f5637
}
.v54-seat-root .layout-banner b{display:block;font-size:15px}
.v54-seat-root .layout-banner span{display:block;margin-top:2px;font-size:13px;color:#7b6b57}
.v54-seat-root .layout-banner.hidden{display:none}

.v54-seat-root .room-scroll{
  overflow:auto;
  border:1px solid #ddd5ca;
  border-radius:22px;
  background:#e7e1d7;
  box-shadow:inset 0 1px 0 rgba(255,255,255,.5)
}
.v54-seat-root .room-canvas{
  position:relative;
  min-width:1180px;
  width:1180px;
  min-height:840px;
  height:840px;
  overflow:hidden;
  background:
    linear-gradient(180deg,rgba(255,255,255,.15),rgba(255,255,255,0)),
    radial-gradient(1200px 500px at 50% 50%, rgba(255,255,255,.26), rgba(255,255,255,0) 70%),
    repeating-linear-gradient(45deg,#e1d6c5 0 18px,#ddcfbb 18px 36px);
  border-radius:22px
}
.v54-seat-root .room-canvas::before{
  content:"";
  position:absolute;inset:18px;
  border-radius:24px;
  background:
    linear-gradient(180deg,rgba(255,255,255,.8),rgba(255,255,255,.24)),
    linear-gradient(180deg,#f8f3ea,#f0e8db);
  border:10px solid #d8ccb8;
  box-shadow:
    inset 0 0 0 2px rgba(255,255,255,.5),
    inset 0 0 0 14px rgba(191,171,137,.12),
    0 25px 80px rgba(18,18,18,.12);
}
.v54-seat-root .room-canvas::after{
  content:"";
  position:absolute;left:50%;top:50%;
  width:520px;height:280px;
  transform:translate(-50%,-50%);
  border-radius:30px;
  background:
    radial-gradient(circle at 50% 50%, rgba(255,255,255,.6), rgba(255,255,255,0) 70%);
  opacity:.65;
  pointer-events:none
}
.v54-seat-root .room-chandelier{
  position:absolute;
  top:54px;
  width:88px;height:88px;
  border-radius:50%;
  background:radial-gradient(circle, rgba(255,240,204,.95), rgba(246,229,187,.58) 40%, rgba(255,255,255,0) 72%);
  box-shadow:0 0 65px rgba(255,233,180,.8);
  z-index:2;
  pointer-events:none
}
.v54-seat-root .room-chandelier::before{
  content:"";
  position:absolute;left:50%;top:-38px;
  width:2px;height:46px;transform:translateX(-50%);
  background:#cbb287
}
.v54-seat-root .room-chandelier::after{
  content:"";
  position:absolute;inset:27px;border-radius:50%;
  border:2px solid rgba(185,155,103,.75)
}
.v54-seat-root .ch1{left:260px}
.v54-seat-root .ch2{left:546px}
.v54-seat-root .ch3{left:832px}

.v54-seat-root .window-band{
  position:absolute;
  left:92px;
  top:46px;
  width:996px;
  height:98px;
  border-radius:20px;
  background:linear-gradient(180deg,rgba(255,255,255,.78),rgba(226,235,241,.54));
  border:1px solid rgba(197,187,174,.7);
  z-index:2;
  overflow:hidden;
}
.v54-seat-root .window-band::before,
.v54-seat-root .window-band::after{
  content:"";
  position:absolute;top:10px;bottom:10px;width:2px;background:rgba(185,155,103,.24)
}
.v54-seat-root .window-band::before{left:33.333%}
.v54-seat-root .window-band::after{left:66.666%}
.v54-seat-root .window-label{
  position:absolute;
  top:14px;left:24px;
  color:#b19a74;
  font-size:12px;font-weight:900;letter-spacing:.08em;
  text-transform:uppercase
}
.v54-seat-root .arch{
  position:absolute;
  border-radius:24px;
  background:linear-gradient(180deg,#fffdf9,#f6efe4);
  border:1px solid rgba(197,187,174,.7);
  z-index:2;
  box-shadow:0 10px 28px rgba(46,39,28,.06)
}
.v54-seat-root .arch h4{
  margin:0;
  color:#a1875d;
  font-size:12px;
  font-weight:900;
  letter-spacing:.08em;
  text-transform:uppercase
}
.v54-seat-root .arch b{
  display:block;
  margin-top:6px;
  font:600 22px/1 "Cormorant Garamond",serif;
  color:#3a332d
}
.v54-seat-root .stage{
  position:absolute;
  left:50%;
  top:154px;
  transform:translateX(-50%);
  width:310px;
  height:96px;
  display:grid;
  place-items:center;
  border-radius:28px 28px 18px 18px;
  background:
    linear-gradient(180deg,#22201f,#121110),
    linear-gradient(180deg,rgba(255,255,255,.12),rgba(255,255,255,0));
  color:#fff;
  font:600 29px "Cormorant Garamond",serif;
  z-index:4;
  box-shadow:0 20px 40px rgba(0,0,0,.22), inset 0 0 0 1px rgba(255,255,255,.08)
}
.v54-seat-root .stage::before{
  content:"";
  position:absolute;left:-18px;right:-18px;bottom:-16px;height:26px;
  border-radius:0 0 22px 22px;
  background:linear-gradient(180deg,#c9a96b,#a27c43)
}
.v54-seat-root .stage::after{
  content:"";
  position:absolute;left:26px;right:26px;top:16px;height:3px;
  background:linear-gradient(90deg,transparent,rgba(255,255,255,.42),transparent)
}
.v54-seat-root .bar{
  left:44px;
  top:180px;
  width:176px;
  height:108px;
  padding:18px;
}
.v54-seat-root .photo-zone{
  right:44px;
  top:180px;
  width:176px;
  height:108px;
  padding:18px;
}
.v54-seat-root .lounge{
  left:56px;
  bottom:62px;
  width:210px;
  height:118px;
  padding:18px;
}
.v54-seat-root .candy{
  right:56px;
  bottom:62px;
  width:210px;
  height:118px;
  padding:18px;
}
.v54-seat-root .dance{
  position:absolute;
  left:50%;
  top:332px;
  transform:translateX(-50%);
  width:310px;
  height:188px;
  display:grid;
  place-items:center;
  border:2px dashed rgba(185,155,103,.45);
  border-radius:34px;
  background:
    linear-gradient(180deg,rgba(255,255,255,.68),rgba(255,255,255,.48)),
    radial-gradient(circle at 50% 50%, rgba(245,231,205,.7), rgba(255,255,255,0) 66%);
  color:#8f7856;
  font:600 25px "Cormorant Garamond",serif;
  z-index:3;
  box-shadow:inset 0 0 0 1px rgba(255,255,255,.65)
}
.v54-seat-root .dance small{
  display:block;
  margin-top:5px;
  font:600 12px Inter,Arial,sans-serif;
  letter-spacing:.08em;
  text-transform:uppercase
}
.v54-seat-root .entrance{
  position:absolute;
  left:50%;
  bottom:24px;
  transform:translateX(-50%);
  width:240px;
  height:54px;
  display:grid;
  place-items:center;
  border-radius:18px 18px 6px 6px;
  background:#fcfaf6;
  border:1px solid #d7cbb8;
  color:#8b7857;
  font-size:13px;
  font-weight:900;
  letter-spacing:.08em;
  text-transform:uppercase;
  z-index:2
}

.v54-seat-root .table-node{
  position:absolute;
  width:176px;
  height:176px;
  padding:0;
  border:0;
  background:transparent;
  text-align:center;
  transition:.18s;
  z-index:6
}
.v54-seat-root .table-node .table-core{
  position:absolute;
  inset:20px;
  display:flex;
  flex-direction:column;
  align-items:center;
  justify-content:center;
  padding:14px 12px;
  border:1px solid rgba(216,201,182,.95);
  border-radius:50%;
  background:
    linear-gradient(180deg,rgba(255,255,255,.95),rgba(248,244,237,.95));
  box-shadow:0 18px 36px rgba(0,0,0,.11), inset 0 0 0 4px rgba(255,255,255,.76);
}
.v54-seat-root .table-node .rim{
  position:absolute;
  inset:11px;
  border-radius:50%;
  border:2px dashed rgba(185,155,103,.35);
}
.v54-seat-root .table-node:hover{transform:translateY(-2px)}
.v54-seat-root .table-node.drop-ok .table-core{outline:3px solid rgba(63,134,106,.22);border-color:var(--green)}
.v54-seat-root .table-node.drop-bad .table-core{outline:3px solid rgba(184,95,95,.24);border-color:var(--red)}
.v54-seat-root .table-node.layout-dragging{z-index:30}
.v54-seat-root .table-node.layout-dragging .table-core{
  box-shadow:0 24px 46px rgba(0,0,0,.18), inset 0 0 0 4px rgba(255,255,255,.76)
}
.v54-seat-root .table-node b{font-size:16px}
.v54-seat-root .table-node .capacity{margin-top:4px;color:var(--muted);font-size:13px}
.v54-seat-root .seat-dots{
  max-width:110px;
  display:flex;
  flex-wrap:wrap;
  justify-content:center;
  gap:4px;
  margin-top:8px
}
.v54-seat-root .dot{width:9px;height:9px;border-radius:50%;background:#e6dfd5}
.v54-seat-root .dot.used{background:var(--gold)}
.v54-seat-root .open-table{
  min-height:35px;
  margin-top:8px;
  border:0;
  border-radius:999px;
  background:#f4f0ea;
  padding:6px 10px;
  font-size:12px;
  font-weight:850
}
.v54-seat-root .move-handle{
  position:absolute;
  left:50%;
  top:-2px;
  transform:translateX(-50%);
  min-height:28px;
  display:none;
  align-items:center;
  justify-content:center;
  gap:6px;
  border:1px solid rgba(216,201,182,.95);
  border-radius:999px;
  background:rgba(255,253,249,.97);
  padding:5px 10px;
  color:#6f5b3d;
  font-size:11px;
  font-weight:900;
  letter-spacing:.06em;
  text-transform:uppercase;
  box-shadow:0 8px 22px rgba(26,22,15,.10);
  touch-action:none;
  user-select:none
}
.v54-seat-root .layout-mode .move-handle{display:inline-flex}
.v54-seat-root .table-node .move-handle::before{
  content:"⋮⋮";
  letter-spacing:-1px;
  font-size:12px;
}
.v54-seat-root .table-ghost-seat{
  position:absolute;
  width:16px;height:16px;border-radius:50%;
  background:rgba(255,255,255,.78);
  border:1px solid rgba(209,197,178,.8);
  box-shadow:0 4px 12px rgba(0,0,0,.06);
}
.v54-seat-root .table-ghost-seat.s1{left:78px;top:2px}
.v54-seat-root .table-ghost-seat.s2{right:12px;top:34px}
.v54-seat-root .table-ghost-seat.s3{right:2px;top:80px}
.v54-seat-root .table-ghost-seat.s4{right:14px;bottom:30px}
.v54-seat-root .table-ghost-seat.s5{left:78px;bottom:2px}
.v54-seat-root .table-ghost-seat.s6{left:14px;bottom:30px}
.v54-seat-root .table-ghost-seat.s7{left:2px;top:80px}
.v54-seat-root .table-ghost-seat.s8{left:14px;top:34px}
.v54-seat-root .table-status{
  position:absolute;
  right:8px;
  top:8px;
  min-height:25px;
  display:inline-flex;
  align-items:center;
  padding:4px 8px;
  border-radius:999px;
  background:rgba(255,255,255,.92);
  color:#6e5b40;
  font-size:11px;
  font-weight:900;
  box-shadow:0 6px 16px rgba(0,0,0,.08)
}
.v54-seat-root .room-alert{
  position:absolute;
  left:50%;
  bottom:20px;
  z-index:50;
  max-width:75%;
  transform:translate(-50%,12px);
  padding:10px 12px;
  border-radius:10px;
  background:#171717;
  color:#fff;
  font-size:13px;
  font-weight:750;
  opacity:0;
  pointer-events:none;
  transition:.2s
}
.v54-seat-root .room-alert.show{opacity:1;transform:translate(-50%,0)}

/* drawer */
.v54-seat-root .drawer{
  position:fixed;
  right:-470px;
  top:70px;
  bottom:0;
  z-index:120;
  width:470px;
  max-width:100vw;
  overflow:auto;
  padding:20px 20px 96px;
  border-left:1px solid var(--line);
  background:#fffdf9;
  box-shadow:-22px 0 58px rgba(0,0,0,.13);
  transition:right .24s ease
}
.v54-seat-root .drawer.open{right:0}
.v54-seat-root .drawer-head{
  display:flex;
  align-items:flex-start;
  justify-content:space-between;
  gap:12px
}
.v54-seat-root .drawer-head h3{
  margin:4px 0 0;
  font:600 32px/1 "Cormorant Garamond",serif
}
.v54-seat-root .close{
  width:42px;height:42px;
  flex:0 0 42px;
  border:1px solid var(--line);
  border-radius:50%;
  background:#fff;
  font-size:23px
}
.v54-seat-root .drawer-summary{
  display:grid;
  grid-template-columns:1fr 1fr;
  gap:8px;
  margin-top:14px
}
.v54-seat-root .drawer-summary>div{
  padding:11px;
  border:1px solid var(--line);
  border-radius:11px;
  background:#fbfaf7
}
.v54-seat-root .drawer-summary span,
.v54-seat-root .drawer-summary b{display:block}
.v54-seat-root .drawer-summary span{color:#817970;font-size:12px}
.v54-seat-root .drawer-summary b{margin-top:4px;font-size:17px}
.v54-seat-root .assigned-list{display:grid;gap:8px;margin-top:14px}
.v54-seat-root .assigned-person{
  display:grid;
  grid-template-columns:42px minmax(0,1fr) auto;
  align-items:center;
  gap:10px;
  padding:11px;
  border:1px solid var(--line);
  border-radius:12px;
  background:#fff
}
.v54-seat-root .person-avatar{
  width:40px;height:40px;
  display:grid;place-items:center;
  border-radius:50%;
  background:#f1ebe4;
  color:#665b50;
  font-size:11px;
  font-weight:900
}
.v54-seat-root .assigned-person b,
.v54-seat-root .assigned-person span{display:block}
.v54-seat-root .assigned-person b{font-size:15px;line-height:1.3}
.v54-seat-root .assigned-person span{margin-top:3px;color:#7c746b;font-size:13px;line-height:1.4}
.v54-seat-root .person-table-actions{display:flex;gap:5px}
.v54-seat-root .person-table-actions button{
  min-height:38px;
  border:1px solid var(--line);
  border-radius:9px;
  background:#fff;
  padding:7px 9px;
  font-size:12px;
  font-weight:850
}
.v54-seat-root .drawer-actions{
  position:fixed;
  right:0;
  bottom:0;
  z-index:121;
  width:470px;
  max-width:100vw;
  display:none;
  grid-template-columns:1fr 1fr;
  gap:8px;
  padding:12px 20px max(18px,env(safe-area-inset-bottom));
  border-top:1px solid var(--line);
  background:#fffdf9
}
.v54-seat-root .drawer.open + .drawer-actions{display:grid}
.v54-seat-root .drawer-actions .btn{min-height:48px;font-size:15px}

/* sheets + modal */
.v54-seat-root .sheet{
  position:fixed;
  left:0;right:0;bottom:-100dvh;
  z-index:140;
  max-height:88dvh;
  overflow:auto;
  padding:10px 16px max(20px,env(safe-area-inset-bottom));
  border:1px solid var(--line);
  border-bottom:0;
  border-radius:25px 25px 0 0;
  background:#fffdf9;
  box-shadow:0 -24px 70px rgba(0,0,0,.18);
  transition:bottom .24s ease
}
.v54-seat-root .sheet.open{bottom:0}
.v54-seat-root .sheet-handle{
  width:48px;height:5px;
  margin:0 auto 12px;
  border-radius:999px;
  background:#d7d0c7
}
.v54-seat-root .sheet h3{
  margin:0;
  font:600 31px/1 "Cormorant Garamond",serif
}
.v54-seat-root .sheet p{margin:7px 0 0;color:var(--muted);font-size:14px;line-height:1.48}
.v54-seat-root .table-options{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:14px}
.v54-seat-root .table-option{
  min-height:82px;
  border:1px solid var(--line);
  border-radius:12px;
  background:#fff;
  padding:12px;
  text-align:left
}
.v54-seat-root .table-option.full{opacity:.48}
.v54-seat-root .table-option.recommended{border-color:#c9b083;background:#fbf6ed}
.v54-seat-root .table-option b,
.v54-seat-root .table-option span,
.v54-seat-root .table-option small{display:block}
.v54-seat-root .table-option b{font-size:16px}
.v54-seat-root .table-option span{margin-top:3px;color:var(--muted);font-size:13px}
.v54-seat-root .table-option small{margin-top:5px;color:#8a6c42;font-size:12px;font-weight:800}

.v54-seat-root .modal{
  position:fixed;
  inset:0;
  z-index:150;
  display:none
}
.v54-seat-root .modal.show{display:block}
.v54-seat-root .modal-backdrop{
  position:absolute;
  inset:0;
  background:rgba(18,18,18,.50);
  backdrop-filter:blur(5px)
}
.v54-seat-root .modal-box{
  position:absolute;
  left:50%;
  top:50%;
  width:min(500px,calc(100vw - 30px));
  max-height:90dvh;
  overflow:auto;
  transform:translate(-50%,-50%);
  padding:22px;
  border-radius:22px;
  background:#fffdf9;
  box-shadow:0 34px 100px rgba(0,0,0,.24)
}
.v54-seat-root .modal-close{
  position:absolute;
  right:13px;top:13px;
  width:38px;height:38px;
  border:1px solid var(--line);
  border-radius:50%;
  background:#fff;
  font-size:21px
}
.v54-seat-root .modal-box h3{
  margin:6px 0 0;
  font:600 31px/1 "Cormorant Garamond",serif
}
.v54-seat-root .modal-box>p{
  margin:8px 0 0;
  color:#7d746a;
  font-size:14px;
  line-height:1.5
}
.v54-seat-root .field{display:block;margin-top:14px}
.v54-seat-root .field>span{
  display:block;
  margin-bottom:6px;
  color:#635b53;
  font-size:13px;
  font-weight:850
}
.v54-seat-root .field input,
.v54-seat-root .field select{
  width:100%;
  min-height:48px;
  padding:10px 11px;
  border:1px solid #ddd6cd;
  border-radius:11px;
  background:#fff;
  color:#29251f;
  font-size:15px;
  outline:0
}
.v54-seat-root .inline{display:grid;grid-template-columns:1fr 1fr;gap:9px}
.v54-seat-root .modal-actions{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:15px}
.v54-seat-root .modal-actions .btn{min-height:48px;font-size:15px}

/* mobile shell */
.v54-seat-root .mobile-header{display:none}
.v54-seat-root .overlay{display:none}
.v54-seat-root .toast{
  position:fixed;
  left:50%;
  bottom:22px;
  z-index:200;
  max-width:min(540px,calc(100vw - 30px));
  transform:translate(-50%,20px);
  padding:11px 14px;
  border-radius:12px;
  background:#171717;
  color:#fff;
  font-size:14px;
  font-weight:750;
  opacity:0;
  pointer-events:none;
  transition:.2s
}
.v54-seat-root .toast.show{opacity:1;transform:translate(-50%,0)}

@media (max-width:1120px) and (min-width:761px){.v54-seat-root .app{grid-template-columns:92px 1fr}.v54-seat-root .sidebar{padding-left:10px;padding-right:10px}.v54-seat-root .sidebar-event,
.v54-seat-root .side-title,
.v54-seat-root .sidebar .txt,
.v54-seat-root .sidebar .lock{display:none}.v54-seat-root .nav button{justify-content:center;position:relative;min-height:51px}.v54-seat-root .nav button>span:first-child{width:auto}.v54-seat-root .nav em{position:absolute;right:6px;top:4px;min-width:19px;height:19px;padding:0;font-size:8px}.v54-seat-root .main{padding:22px}.v54-seat-root .workspace{grid-template-columns:300px minmax(0,1fr)}.v54-seat-root .guest-panel{top:86px}}

@media (max-width:760px){.v54-seat-root.menu-open,
.v54-seat-root.sheet-open{overflow:hidden}.v54-seat-root .app{display:block}.v54-seat-root .topbar{display:none}.v54-seat-root .mobile-header{
    position:sticky;
    top:0;
    z-index:80;
    min-height:68px;
    display:flex;
    align-items:center;
    justify-content:space-between;
    gap:8px;
    padding:max(9px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) 9px max(12px,env(safe-area-inset-left));
    border-bottom:1px solid var(--line);
    background:rgba(255,253,249,.97);
    backdrop-filter:blur(16px)
  }.v54-seat-root .mobile-left{display:flex;align-items:center;gap:10px;min-width:0}.v54-seat-root .hamb{
    width:46px;height:46px;
    flex:0 0 46px;
    display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;
    padding:0;border:1px solid #ddd5ca;border-radius:13px;background:#fff
  }.v54-seat-root .hamb span{width:20px;height:2px;border-radius:999px;background:#171717;transition:.18s ease}.v54-seat-root .hamb[aria-expanded="true"] span:nth-child(1){transform:translateY(7px) rotate(45deg)}.v54-seat-root .hamb[aria-expanded="true"] span:nth-child(2){opacity:0}.v54-seat-root .hamb[aria-expanded="true"] span:nth-child(3){transform:translateY(-7px) rotate(-45deg)}.v54-seat-root .mobile-brand .brand{font-size:28px}.v54-seat-root .mobile-brand small{
    display:block;
    margin-top:2px;
    max-width:150px;
    overflow:hidden;
    color:#7e766d;
    font-size:13px;
    font-weight:700;
    text-overflow:ellipsis;
    white-space:nowrap
  }.v54-seat-root .mobile-actions{display:flex;align-items:center;gap:6px}.v54-seat-root .mobile-actions .test-pill{font-size:11px}.v54-seat-root .mobile-actions .btn{min-height:44px;padding:9px 11px;font-size:14px}.v54-seat-root .sidebar{
    position:fixed;left:0;top:0;bottom:0;z-index:100;
    width:min(330px,88vw);max-width:88vw;height:100dvh;min-height:100dvh;
    display:block;padding:max(14px,env(safe-area-inset-top)) 12px max(18px,env(safe-area-inset-bottom));
    overflow-y:auto;overscroll-behavior:contain;
    box-shadow:18px 0 55px rgba(0,0,0,.28);
    transform:translateX(-105%);visibility:hidden;pointer-events:none;
    transition:transform .24s ease,visibility .24s ease
  }.v54-seat-root .sidebar.open{transform:translateX(0);visibility:visible;pointer-events:auto}.v54-seat-root .sidebar-mobile-head{
    min-height:55px;display:flex;align-items:center;justify-content:space-between;gap:12px;
    margin-bottom:13px;padding:0 5px 12px;border-bottom:1px solid #302e2a
  }.v54-seat-root .sidebar-mobile-head .brand{color:#fff;font-size:28px}.v54-seat-root .sidebar-mobile-head small{display:block;margin-top:3px;color:#918a82;font-size:12px}.v54-seat-root .sidebar-close{
    width:44px;height:44px;border:1px solid #393632;border-radius:12px;background:#242220;color:#fff;font-size:26px
  }.v54-seat-root .sidebar-event,
.v54-seat-root .side-title,
.v54-seat-root .sidebar .txt,
.v54-seat-root .sidebar .lock{display:block}.v54-seat-root .nav button{justify-content:flex-start;min-height:50px;font-size:15px}.v54-seat-root .nav button>span:first-child{width:26px;flex:0 0 26px}.v54-seat-root .nav em{position:static;margin-left:auto;min-width:26px;height:24px;padding:0 6px;font-size:10px}.v54-seat-root .overlay{
    position:fixed;inset:0;z-index:90;display:block;background:rgba(12,12,12,.54);backdrop-filter:blur(2px);
    opacity:0;visibility:hidden;pointer-events:none;transition:.22s ease
  }.v54-seat-root .overlay.show{opacity:1;visibility:visible;pointer-events:auto}.v54-seat-root .main{width:100%;padding:20px 14px 32px}.v54-seat-root .hero{display:block;margin-bottom:16px}.v54-seat-root h1{font-size:38px}.v54-seat-root .lead{font-size:16px}.v54-seat-root .hero-actions{display:grid;grid-template-columns:1fr 1fr;margin-top:15px}.v54-seat-root .hero-actions .btn{min-height:50px;font-size:15px}.v54-seat-root .hero-actions .btn.primary{grid-column:1/-1}.v54-seat-root .stats{grid-template-columns:1fr 1fr;gap:8px}.v54-seat-root .stat{min-height:112px;padding:14px}.v54-seat-root .stat b{font-size:31px}.v54-seat-root .stat>span{font-size:15px}.v54-seat-root .stat small{font-size:13px}.v54-seat-root .notice{grid-template-columns:40px 1fr;padding:13px}.v54-seat-root .notice .btn{grid-column:1/-1;width:100%;min-height:48px;font-size:15px}.v54-seat-root .notice b{font-size:17px}.v54-seat-root .notice p{font-size:14px}.v54-seat-root .workspace{display:block}.v54-seat-root .guest-panel{
    position:relative;top:auto;max-height:none;margin-bottom:12px;padding:20px 17px
  }.v54-seat-root .room-panel{padding:20px 17px}.v54-seat-root .panel h2,
.v54-seat-root .room-toolbar h2{font-size:30px}.v54-seat-root .sub{font-size:15px}.v54-seat-root .filters{display:grid;grid-template-columns:1fr 1fr 1fr;gap:7px;overflow:visible}.v54-seat-root .filter{
    min-width:0;min-height:47px;white-space:normal;font-size:14px;text-align:center
  }.v54-seat-root .hint{font-size:14px}.v54-seat-root .family-card{padding:14px}.v54-seat-root .family-name b{font-size:17px}.v54-seat-root .family-name span{font-size:14px}.v54-seat-root .member span{font-size:14px}.v54-seat-root .member small{font-size:13px}.v54-seat-root .card-actions{grid-template-columns:1fr}.v54-seat-root .mini-btn{min-height:48px;font-size:14px}.v54-seat-root .room-toolbar{display:block}.v54-seat-root .room-actions{display:grid;grid-template-columns:1fr 1fr;margin-top:11px}.v54-seat-root .room-actions .btn{min-height:47px;font-size:14px}.v54-seat-root .room-helper{display:grid;grid-template-columns:1fr;gap:7px}.v54-seat-root .helper-pill{font-size:13px;line-height:1.35;justify-content:flex-start}.v54-seat-root .layout-banner{display:block}.v54-seat-root .layout-banner .btn{width:100%;margin-top:10px;min-height:47px}.v54-seat-root .room-scroll{
    overflow:auto;
    -webkit-overflow-scrolling:touch;
  }.v54-seat-root .room-canvas{
    min-width:1060px;
    width:1060px;
    min-height:800px;
    height:800px;
  }.v54-seat-root .window-band{left:80px;width:900px}.v54-seat-root .stage{width:286px}.v54-seat-root .dance{width:280px;height:176px}.v54-seat-root .table-node{width:168px;height:168px}.v54-seat-root .table-node .table-core{inset:18px}.v54-seat-root .move-handle{display:inline-flex}.v54-seat-root .layout-mode .move-handle{display:inline-flex}.v54-seat-root .drawer{
    top:auto;left:0;right:0;bottom:-100dvh;width:100%;height:min(82dvh,760px);
    padding:18px 16px 92px;border-left:0;border-top:1px solid var(--line);border-radius:24px 24px 0 0;
    transition:bottom .24s ease
  }.v54-seat-root .drawer.open{right:0;bottom:0}.v54-seat-root .drawer-actions{
    left:0;right:0;width:100%;padding:10px 16px max(16px,env(safe-area-inset-bottom))
  }.v54-seat-root .drawer-head h3{font-size:31px}.v54-seat-root .drawer-summary span{font-size:13px}.v54-seat-root .drawer-summary b{font-size:17px}.v54-seat-root .assigned-person{grid-template-columns:42px minmax(0,1fr)}.v54-seat-root .person-table-actions{
    grid-column:2;display:grid;grid-template-columns:1fr 1fr
  }.v54-seat-root .person-table-actions button{min-height:43px;font-size:13px}.v54-seat-root .sheet{display:block}.v54-seat-root .table-options{grid-template-columns:1fr}.v54-seat-root .table-option{min-height:82px}.v54-seat-root .table-option b{font-size:17px}.v54-seat-root .table-option span{font-size:14px}.v54-seat-root .modal-box{padding:21px 18px}.v54-seat-root .modal-box h3{font-size:30px}.v54-seat-root .field>span{font-size:14px}.v54-seat-root .field input,
.v54-seat-root .field select{font-size:16px}.v54-seat-root .inline{grid-template-columns:1fr}}

@media (max-width:430px){.v54-seat-root .mobile-actions .test-pill{display:none}.v54-seat-root h1{font-size:36px}.v54-seat-root .stats{grid-template-columns:1fr}.v54-seat-root .hero-actions{grid-template-columns:1fr}.v54-seat-root .hero-actions .btn.primary{grid-column:auto}.v54-seat-root .filters{grid-template-columns:1fr 1fr}.v54-seat-root .filters .filter:first-child{grid-column:1/-1}.v54-seat-root .room-actions{grid-template-columns:1fr}.v54-seat-root .drawer-summary{grid-template-columns:1fr 1fr}.v54-seat-root .modal-actions{grid-template-columns:1fr}}

@media (prefers-reduced-motion:reduce){.v54-seat-root *,
.v54-seat-root *::before,
.v54-seat-root *::after{
    scroll-behavior:auto!important;
    transition-duration:.001ms!important;
    animation-duration:.001ms!important
  }}


/* =========================================================
   VELORA V9 — FULLSCREEN / HOLD-TO-MOVE / ROOM EDITOR
   ========================================================= */

.v54-seat-root .room-fullscreen-head{
  display:none;
  align-items:center;
  justify-content:space-between;
  gap:14px;
  padding:12px 14px;
  border-bottom:1px solid var(--line);
  background:#fffdf9;
}
.v54-seat-root .room-fullscreen-head span,
.v54-seat-root .room-fullscreen-head b{display:block}
.v54-seat-root .room-fullscreen-head span{
  color:#917247;
  font-size:11px;
  font-weight:900;
  letter-spacing:.08em
}
.v54-seat-root .room-fullscreen-head b{
  margin-top:2px;
  font:600 24px/1 "Cormorant Garamond",serif
}
.v54-seat-root .room-fullscreen-head>div:last-child{
  display:flex;
  flex-wrap:wrap;
  gap:7px
}

.v54-seat-root .room-panel.fullscreen{
  position:fixed;
  inset:0;
  z-index:170;
  width:100vw;
  height:100dvh;
  margin:0;
  padding:0;
  border:0;
  border-radius:0;
  background:#f4f0e9;
  overflow:hidden;
}
.v54-seat-root .room-panel.fullscreen .room-fullscreen-head{display:flex}
.v54-seat-root .room-panel.fullscreen .room-toolbar,
.v54-seat-root .room-panel.fullscreen .room-helper,
.v54-seat-root .room-panel.fullscreen .layout-banner{
  margin-left:14px;
  margin-right:14px;
}
.v54-seat-root .room-panel.fullscreen .room-toolbar{margin-top:12px}
.v54-seat-root .room-panel.fullscreen .room-scroll{
  height:calc(100dvh - 182px);
  margin:0 14px 14px;
}
.v54-seat-root .room-panel.fullscreen .room-canvas{
  margin:0 auto;
}

/* table types */
.v54-seat-root .table-node.type-round .table-core{border-radius:50%}
.v54-seat-root .table-node.type-rect{
  width:220px;
  height:150px
}
.v54-seat-root .table-node.type-rect .table-core{
  inset:18px;
  border-radius:26px
}
.v54-seat-root .table-node.type-rect .rim{
  inset:9px;
  border-radius:32px
}
.v54-seat-root .table-node.type-rect .table-ghost-seat.s1{left:46px;top:0}
.v54-seat-root .table-node.type-rect .table-ghost-seat.s2{right:46px;top:0}
.v54-seat-root .table-node.type-rect .table-ghost-seat.s3{right:2px;top:42px}
.v54-seat-root .table-node.type-rect .table-ghost-seat.s4{right:2px;bottom:34px}
.v54-seat-root .table-node.type-rect .table-ghost-seat.s5{left:46px;bottom:0}
.v54-seat-root .table-node.type-rect .table-ghost-seat.s6{left:124px;bottom:0}
.v54-seat-root .table-node.type-rect .table-ghost-seat.s7{left:2px;bottom:34px}
.v54-seat-root .table-node.type-rect .table-ghost-seat.s8{left:2px;top:42px}

.v54-seat-root .table-node.type-special{
  width:250px;
  height:142px
}
.v54-seat-root .table-node.type-special .table-core{
  inset:15px;
  border-radius:70px 70px 28px 28px;
  background:
    linear-gradient(180deg,rgba(255,255,255,.98),rgba(247,241,231,.96));
  border-color:#cdb58b
}
.v54-seat-root .table-node.type-special .rim{
  inset:7px;
  border-radius:78px 78px 34px 34px;
  border-color:rgba(185,155,103,.55)
}
.v54-seat-root .table-node.type-special .table-status{
  background:#171717;color:#fff
}

/* universal long-press positioning */
.v54-seat-root .table-node.hold-ready .table-core{
  outline:4px solid rgba(185,155,103,.24);
  box-shadow:0 28px 56px rgba(0,0,0,.18), inset 0 0 0 4px rgba(255,255,255,.76)
}
.v54-seat-root .table-node.direct-moving{
  z-index:60;
  transform:scale(1.02)
}
.v54-seat-root .table-node.direct-moving .move-handle{
  display:inline-flex !important;
  background:#171717;
  color:#fff;
  border-color:#171717
}

/* room objects editor */
.v54-seat-root .room-object{
  touch-action:none;
  user-select:none
}
.v54-seat-root .room-object-move{
  position:absolute;
  left:50%;
  top:-18px;
  transform:translateX(-50%);
  min-height:28px;
  display:none;
  align-items:center;
  padding:5px 9px;
  border:1px solid #d6c5a7;
  border-radius:999px;
  background:#fffdf9;
  color:#745d3e;
  font:800 11px/1 Inter,Arial,sans-serif;
  white-space:nowrap;
  box-shadow:0 8px 18px rgba(0,0,0,.08)
}
.v54-seat-root .room-elements-mode .room-object-move{display:inline-flex}
.v54-seat-root .room-elements-mode .room-object{
  outline:2px dashed rgba(185,155,103,.55);
  outline-offset:4px
}
.v54-seat-root .room-object.room-object-moving{
  z-index:80 !important;
  outline:4px solid rgba(185,155,103,.24) !important;
  box-shadow:0 22px 42px rgba(0,0,0,.15)
}

/* smart table suggestions */
.v54-seat-root .table-recommendations{
  margin-top:18px;
  padding-top:16px;
  border-top:1px solid var(--line)
}
.v54-seat-root .recommendation-head{
  display:flex;
  align-items:flex-start;
  justify-content:space-between;
  gap:10px
}
.v54-seat-root .recommendation-head span,
.v54-seat-root .recommendation-head b{display:block}
.v54-seat-root .recommendation-head span{
  color:#927247;
  font-size:11px;
  font-weight:900;
  letter-spacing:.08em
}
.v54-seat-root .recommendation-head b{
  margin-top:3px;
  font-size:17px;
  line-height:1.3
}
.v54-seat-root .recommendation-head small{
  color:#817970;
  font-size:12px;
  text-align:right
}
.v54-seat-root .recommendation-list{
  display:grid;
  gap:8px;
  margin-top:10px
}
.v54-seat-root .recommendation-card{
  display:grid;
  grid-template-columns:minmax(0,1fr) auto;
  align-items:center;
  gap:10px;
  padding:11px;
  border:1px solid #e5ddd2;
  border-radius:12px;
  background:#fff
}
.v54-seat-root .recommendation-card.recommended{
  border-color:#d3bd97;
  background:#fbf6ed
}
.v54-seat-root .recommendation-card b,
.v54-seat-root .recommendation-card span,
.v54-seat-root .recommendation-card small{display:block}
.v54-seat-root .recommendation-card b{
  font-size:15px;
  line-height:1.3
}
.v54-seat-root .recommendation-card span{
  margin-top:3px;
  color:#766e65;
  font-size:13px;
  line-height:1.4
}
.v54-seat-root .recommendation-card small{
  margin-top:4px;
  color:#8a6b41;
  font-size:12px;
  font-weight:800
}
.v54-seat-root .recommendation-card .btn{
  min-height:42px;
  font-size:13px;
  white-space:nowrap
}
.v54-seat-root .recommendation-empty{
  padding:13px;
  border:1px dashed #d8cfc3;
  border-radius:11px;
  background:#fbfaf7;
  color:#766e65;
  font-size:13px;
  line-height:1.45
}

/* fullscreen mobile */
@media (max-width:760px){.v54-seat-root .room-panel.fullscreen .room-fullscreen-head{
    display:block;
    padding:max(10px,env(safe-area-inset-top)) 12px 10px
  }.v54-seat-root .room-panel.fullscreen .room-fullscreen-head>div:last-child{
    display:grid;
    grid-template-columns:1fr 1fr;
    margin-top:9px
  }.v54-seat-root .room-panel.fullscreen .room-fullscreen-head .btn{
    min-height:46px;
    font-size:14px
  }.v54-seat-root .room-panel.fullscreen .room-fullscreen-head .btn:last-child{
    grid-column:1/-1
  }.v54-seat-root .room-panel.fullscreen .room-toolbar{
    display:none
  }.v54-seat-root .room-panel.fullscreen .room-helper{
    display:none
  }.v54-seat-root .room-panel.fullscreen .layout-banner{
    margin-top:10px
  }.v54-seat-root .room-panel.fullscreen .room-scroll{
    height:calc(100dvh - 160px);
    margin:10px 8px 8px
  }.v54-seat-root .room-panel.fullscreen .room-canvas{
    min-width:1060px;
    width:1060px;
    height:800px
  }.v54-seat-root .recommendation-head{
    display:block
  }.v54-seat-root .recommendation-head small{
    margin-top:4px;
    text-align:left;
    font-size:13px
  }.v54-seat-root .recommendation-card{
    grid-template-columns:1fr
  }.v54-seat-root .recommendation-card .btn{
    width:100%;
    min-height:47px;
    font-size:14px
  }}



/* =========================================================
   VELORA V10 — RELIABLE FULLSCREEN + TOUCH TABLE MOVEMENT
   ========================================================= */

.v54-seat-root.room-fullscreen-open{
  overflow:hidden !important;
}

/* Fullscreen room is below every transient control. */
.v54-seat-root .room-panel.fullscreen{z-index:170 !important}

/* Critical fix: drawers, sheets and modals must sit ABOVE fullscreen. */
.v54-seat-root .overlay{z-index:220 !important}
.v54-seat-root .sidebar{z-index:230 !important}
.v54-seat-root .drawer{z-index:240 !important}
.v54-seat-root .drawer-actions{z-index:241 !important}
.v54-seat-root .sheet{z-index:250 !important}
.v54-seat-root .modal{z-index:260 !important}
.v54-seat-root .toast{z-index:300 !important}

/* While a modal is open over fullscreen, it must remain fully interactive. */
.v54-seat-root .modal.show{
  pointer-events:auto !important;
}
.v54-seat-root .modal.show .modal-box{
  z-index:262 !important;
}

/* Fullscreen action bar */
.v54-seat-root .fullscreen-actions{
  display:flex;
  flex-wrap:wrap;
  justify-content:flex-end;
  gap:7px;
}
.v54-seat-root .fullscreen-actions .btn{
  min-height:43px;
  font-size:13px;
}

/* Better table movement affordance */
.v54-seat-root .move-handle{
  cursor:grab !important;
  touch-action:none !important;
  -webkit-user-select:none !important;
  user-select:none !important;
}
.v54-seat-root .move-handle:active{
  cursor:grabbing !important;
}
.v54-seat-root .table-node.direct-moving,
.v54-seat-root .table-node.direct-moving *{
  cursor:grabbing !important;
}
.v54-seat-root.table-direct-drag{
  user-select:none !important;
}
.v54-seat-root.table-direct-drag .room-scroll{
  overflow:hidden !important;
}

/* In explicit layout mode, the table itself no longer competes with scroll. */
.v54-seat-root .layout-mode.table-node{
  touch-action:none !important;
}

/* Room objects are moved immediately only when editor is active. */
.v54-seat-root .room-elements-mode .room-object{
  touch-action:none !important;
  cursor:grab !important;
}
.v54-seat-root .room-elements-mode .room-object:active{
  cursor:grabbing !important;
}

/* Fullscreen canvas gets more room and is easier to inspect. */
.v54-seat-root .room-panel.fullscreen .room-scroll{
  background:#dcd2c3;
  box-shadow:inset 0 0 0 1px rgba(255,255,255,.55);
}
.v54-seat-root .room-panel.fullscreen .room-canvas{
  box-shadow:0 28px 80px rgba(0,0,0,.16);
}

/* Add table modal + sheets work visually over fullscreen. */
.v54-seat-root .room-fullscreen-open .modal-backdrop{
  background:rgba(18,18,18,.62);
}
.v54-seat-root .room-fullscreen-open .sheet{
  box-shadow:0 -30px 90px rgba(0,0,0,.30);
}
.v54-seat-root .room-fullscreen-open .drawer{
  box-shadow:-30px 0 90px rgba(0,0,0,.28);
}

@media (max-width:760px){/* Primary mobile movement method: visible grip at all times.
     No need to discover a hidden mode first. */.v54-seat-root .move-handle{
    display:inline-flex !important;
    min-height:38px !important;
    top:-8px !important;
    padding:8px 12px !important;
    background:#171717 !important;
    border-color:#171717 !important;
    color:#fff !important;
    font-size:12px !important;
    box-shadow:0 9px 24px rgba(0,0,0,.16) !important;
  }.v54-seat-root .move-handle::before{
    font-size:14px !important;
  }.v54-seat-root .table-node{
    /* Normal room panning still works when touching the body of a table;
       the dedicated grip is touch-action:none. */
    touch-action:pan-x pan-y !important;
  }.v54-seat-root .layout-mode.table-node{
    touch-action:none !important;
  }.v54-seat-root .table-node.hold-ready .table-core{
    outline-width:3px !important;
  }.v54-seat-root .table-node.direct-moving{
    transform:scale(1.035) !important;
    filter:drop-shadow(0 16px 22px rgba(0,0,0,.16));
  }.v54-seat-root .room-panel.fullscreen .room-fullscreen-head{
    position:sticky !important;
    top:0 !important;
    z-index:12 !important;
  }.v54-seat-root .room-panel.fullscreen .fullscreen-actions{
    display:flex !important;
    flex-wrap:nowrap !important;
    gap:7px !important;
    overflow-x:auto !important;
    overscroll-behavior-x:contain !important;
    padding-bottom:2px !important;
  }.v54-seat-root .room-panel.fullscreen .fullscreen-actions .btn{
    min-width:max-content !important;
    min-height:46px !important;
    flex:0 0 auto !important;
    font-size:14px !important;
  }/* Override V9's grid fullscreen actions. */.v54-seat-root .room-panel.fullscreen .room-fullscreen-head>div:last-child{
    display:flex !important;
    grid-template-columns:none !important;
    margin-top:9px !important;
  }.v54-seat-root .room-panel.fullscreen .room-fullscreen-head .btn:last-child{
    grid-column:auto !important;
  }.v54-seat-root .room-panel.fullscreen .room-scroll{
    height:calc(100dvh - 145px) !important;
    margin:8px !important;
  }/* drawers/sheets need to remain above fullscreen on phone */.v54-seat-root .drawer{z-index:240 !important}.v54-seat-root .drawer-actions{z-index:241 !important}.v54-seat-root .sheet{z-index:250 !important}.v54-seat-root .modal{z-index:260 !important}.v54-seat-root .toast{z-index:300 !important}}

/* Small phone: keep fullscreen toolbar horizontally scrollable */
@media (max-width:430px){.v54-seat-root .room-panel.fullscreen .room-fullscreen-head{
    padding-left:10px !important;
    padding-right:10px !important;
  }.v54-seat-root .room-panel.fullscreen .room-fullscreen-head>div:first-child b{
    font-size:22px !important;
  }.v54-seat-root .room-panel.fullscreen .fullscreen-actions .btn{
    font-size:13px !important;
    padding-left:11px !important;
    padding-right:11px !important;
  }}



/* =========================================================
   VELORA V11 — TRUE FULLSCREEN + UNIVERSAL TABLE MOVE
   ========================================================= */

/* Table movement is always available. */
.v54-seat-root .move-handle,
.v54-seat-root .table-move-grip{
  display:inline-flex !important;
  min-height:32px;
  align-items:center;
  justify-content:center;
  touch-action:none !important;
  -webkit-user-select:none !important;
  user-select:none !important;
  cursor:grab !important;
  background:#fffdf9;
  color:#715a3b;
  border:1px solid #d7c4a5;
  box-shadow:0 8px 20px rgba(0,0,0,.10);
}
.v54-seat-root .move-handle:active,
.v54-seat-root .table-move-grip:active{
  cursor:grabbing !important;
  background:#171717 !important;
  color:#fff !important;
  border-color:#171717 !important;
}

.v54-seat-root .table-move-info{
  display:flex !important;
}
.v54-seat-root .table-move-info strong{color:#4e3b25}

/* Fit wrapper allows a transformed canvas to take real layout space. */
.v54-seat-root .room-fit-wrap{
  position:relative;
  width:1180px;
  height:840px;
  margin:0 auto;
}
.v54-seat-root .room-canvas{
  transform-origin:top left;
  will-change:transform;
}

/* TRUE full screen: above sidebar/topbar, full viewport. */
.v54-seat-root .room-panel.fullscreen{
  position:fixed !important;
  inset:0 !important;
  z-index:1000 !important;
  width:100vw !important;
  max-width:none !important;
  height:100dvh !important;
  max-height:none !important;
  margin:0 !important;
  padding:0 !important;
  border:0 !important;
  border-radius:0 !important;
  background:#f4f0e9 !important;
  overflow:hidden !important;
}

/* Sidebar/header never visually leak over fullscreen. */
.v54-seat-root .room-fullscreen-open .topbar,
.v54-seat-root .room-fullscreen-open .mobile-header,
.v54-seat-root .room-fullscreen-open .sidebar{
  visibility:hidden !important;
  pointer-events:none !important;
}

/* Fullscreen header */
.v54-seat-root .room-fullscreen-head{
  flex-direction:column;
  align-items:stretch;
  gap:10px;
  padding:11px 14px;
  background:rgba(255,253,249,.98);
  backdrop-filter:blur(16px);
}
.v54-seat-root .fullscreen-title-row{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:12px;
}
.v54-seat-root .fullscreen-close{
  width:44px;
  height:44px;
  flex:0 0 44px;
  display:grid;
  place-items:center;
  border:1px solid var(--line);
  border-radius:12px;
  background:#171717;
  color:#fff;
  font-size:25px;
  line-height:1;
}
.v54-seat-root .fullscreen-actions{
  display:grid !important;
  grid-template-columns:repeat(6,minmax(0,1fr));
  gap:7px;
  width:100%;
  overflow:visible !important;
}
.v54-seat-root .fullscreen-actions .btn{
  min-width:0 !important;
  min-height:44px;
  padding:9px 10px;
  font-size:13px;
  white-space:normal;
}

/* In fullscreen the room takes all remaining space. */
.v54-seat-root .room-panel.fullscreen .room-toolbar,
.v54-seat-root .room-panel.fullscreen .room-helper,
.v54-seat-root .room-panel.fullscreen .layout-banner{
  display:none !important;
}
.v54-seat-root .room-panel.fullscreen .room-scroll{
  position:absolute !important;
  left:10px !important;
  right:10px !important;
  top:132px !important;
  bottom:10px !important;
  width:auto !important;
  height:auto !important;
  margin:0 !important;
  display:block !important;
  overflow:auto !important;
  background:#dcd2c3 !important;
}
.v54-seat-root .room-panel.fullscreen .room-fit-wrap{
  margin:auto;
}

/* Zoom controls */
.v54-seat-root .room-zoom-controls{
  position:fixed;
  right:24px;
  bottom:24px;
  z-index:1050;
  display:none;
  grid-template-columns:46px auto 46px;
  gap:6px;
  padding:7px;
  border:1px solid rgba(218,207,191,.95);
  border-radius:14px;
  background:rgba(255,253,249,.96);
  box-shadow:0 16px 40px rgba(0,0,0,.16);
  backdrop-filter:blur(12px)
}
.v54-seat-root .room-zoom-controls.show{display:grid}
.v54-seat-root .room-zoom-controls button{
  min-height:42px;
  border:1px solid #ddd5ca;
  border-radius:10px;
  background:#fff;
  color:#29251f;
  font-size:20px;
  font-weight:850
}
.v54-seat-root .room-zoom-controls .fit{
  padding:8px 12px;
  font-size:13px;
}

/* Every transient interface must stay above fullscreen. */
.v54-seat-root .overlay{z-index:1100 !important}
.v54-seat-root .sidebar{z-index:1110 !important}
.v54-seat-root .drawer{z-index:1200 !important}
.v54-seat-root .drawer-actions{z-index:1201 !important}
.v54-seat-root .sheet{z-index:1250 !important}
.v54-seat-root .modal{z-index:1300 !important}
.v54-seat-root .toast{z-index:1400 !important}

/* But hidden normal sidebar remains hidden while fullscreen. */
.v54-seat-root .room-fullscreen-open .sidebar{z-index:1110 !important}

/* Room objects still require Edit room. Tables do not. */
.v54-seat-root .room-elements-mode .room-object-move{display:inline-flex !important}
.v54-seat-root .room-object-move{touch-action:none}

/* Dragging on transformed/fit canvas remains smooth. */
.v54-seat-root .table-node.direct-moving{
  z-index:90 !important;
}
.v54-seat-root.table-direct-drag .room-scroll{
  overflow:hidden !important;
}

/* Desktop fullscreen: room centered and fully visible by default. */
@media (min-width:761px){.v54-seat-root .room-panel.fullscreen .room-fullscreen-head{
    min-height:122px;
  }}

/* Mobile fullscreen */
@media (max-width:760px){.v54-seat-root .room-panel.fullscreen .room-fullscreen-head{
    display:flex !important;
    min-height:0 !important;
    padding:max(9px,env(safe-area-inset-top)) 10px 9px !important;
  }.v54-seat-root .room-panel.fullscreen .fullscreen-title-row>div>span{
    font-size:11px !important;
  }.v54-seat-root .room-panel.fullscreen .fullscreen-title-row>div>b{
    font-size:25px !important;
  }.v54-seat-root .room-panel.fullscreen .fullscreen-close{
    width:43px;
    height:43px;
    flex-basis:43px;
  }/* All fullscreen actions are visible at once: 3 x 2 grid. */.v54-seat-root .room-panel.fullscreen .fullscreen-actions{
    display:grid !important;
    grid-template-columns:repeat(3,minmax(0,1fr)) !important;
    gap:6px !important;
    overflow:visible !important;
    margin:0 !important;
    padding:0 !important;
  }.v54-seat-root .room-panel.fullscreen .fullscreen-actions .btn{
    min-width:0 !important;
    width:100% !important;
    min-height:43px !important;
    padding:7px 5px !important;
    font-size:12px !important;
    line-height:1.14 !important;
    white-space:normal !important;
  }.v54-seat-root .room-panel.fullscreen .room-scroll{
    top:148px !important;
    left:6px !important;
    right:6px !important;
    bottom:6px !important;
  }.v54-seat-root .room-zoom-controls{
    right:12px;
    bottom:12px;
    grid-template-columns:43px auto 43px;
    padding:6px;
  }/* Bigger reliable move grip on touch devices. */.v54-seat-root .move-handle,
.v54-seat-root .table-move-grip{
    display:inline-flex !important;
    min-width:88px !important;
    min-height:40px !important;
    top:-11px !important;
    padding:8px 11px !important;
    background:#171717 !important;
    border-color:#171717 !important;
    color:#fff !important;
    font-size:12px !important;
  }/* Do not block room pan except on the explicit move grip. */.v54-seat-root .table-node{
    touch-action:pan-x pan-y !important;
  }.v54-seat-root .table-move-grip{
    touch-action:none !important;
  }}

@media (max-width:430px){.v54-seat-root .room-panel.fullscreen .fullscreen-actions .btn{
    font-size:11px !important;
    padding-left:4px !important;
    padding-right:4px !important;
  }.v54-seat-root .room-panel.fullscreen .room-scroll{
    top:148px !important;
  }.v54-seat-root .room-zoom-controls .fit{
    font-size:12px;
    padding-left:9px;
    padding-right:9px;
  }}



/* =========================================================
   V12 polish — upgraded fullscreen + room spaces manager
   ========================================================= */
.v54-seat-root .room-panel.fullscreen{
  display:flex !important;
  flex-direction:column !important;
  background:#f4efe7 !important;
}
.v54-seat-root .room-panel.fullscreen .room-fullscreen-head{
  position:sticky !important;
  top:0 !important;
  z-index:1002 !important;
  display:flex !important;
  flex-direction:column !important;
  gap:10px !important;
  padding:max(12px,env(safe-area-inset-top)) 14px 12px !important;
  background:linear-gradient(180deg,rgba(250,247,241,.98),rgba(247,242,234,.96)) !important;
  border-bottom:1px solid rgba(206,195,178,.78) !important;
  box-shadow:0 8px 26px rgba(74,57,32,.08) !important;
}
.v54-seat-root .room-panel.fullscreen .fullscreen-title-row{
  display:flex !important;
  align-items:flex-start !important;
  justify-content:space-between !important;
  gap:12px !important;
}
.v54-seat-root .room-panel.fullscreen .fullscreen-title-row > div{
  min-width:0;
}
.v54-seat-root .room-panel.fullscreen .fullscreen-title-row span{
  display:block !important;
  font-size:12px !important;
  line-height:1.2 !important;
  letter-spacing:.11em !important;
  text-transform:uppercase !important;
  color:#a38449 !important;
  margin-bottom:4px !important;
}
.v54-seat-root .room-panel.fullscreen .fullscreen-title-row b{
  display:block !important;
  font-size:17px !important;
  line-height:1.08 !important;
  color:#241c14 !important;
}
.v54-seat-root .room-panel.fullscreen .fullscreen-close{
  width:52px !important;
  height:52px !important;
  border-radius:18px !important;
  box-shadow:0 10px 28px rgba(0,0,0,.18) !important;
  flex:0 0 52px !important;
}
.v54-seat-root .room-panel.fullscreen .fullscreen-actions{
  display:grid !important;
  grid-template-columns:repeat(4,minmax(0,1fr)) !important;
  gap:8px !important;
  width:100% !important;
}
.v54-seat-root .room-panel.fullscreen .fullscreen-actions .btn{
  display:flex !important;
  align-items:center !important;
  justify-content:center !important;
  min-width:0 !important;
  width:100% !important;
  min-height:46px !important;
  padding:10px 10px !important;
  white-space:normal !important;
  border-radius:14px !important;
  font-size:13px !important;
  line-height:1.15 !important;
  font-weight:750 !important;
  box-shadow:0 4px 10px rgba(36,28,20,.05) !important;
}
.v54-seat-root .room-panel.fullscreen .fullscreen-actions .btn.primary{
  background:#171717 !important;
  color:#fff !important;
}
.v54-seat-root .room-panel.fullscreen .room-scroll{
  position:relative !important;
  inset:auto !important;
  left:auto !important;
  right:auto !important;
  top:auto !important;
  bottom:auto !important;
  flex:1 1 auto !important;
  min-height:0 !important;
  margin:10px 10px 12px !important;
  border-radius:22px !important;
  overflow:auto !important;
  background:linear-gradient(180deg,#ddd3c3,#d6ccbc) !important;
  box-shadow:inset 0 0 0 1px rgba(194,181,160,.6) !important;
}
.v54-seat-root .room-panel.fullscreen .room-fit-wrap{
  margin:0 auto 60px !important;
}
.v54-seat-root .room-panel.fullscreen .room-zoom-controls,
.v54-seat-root .room-zoom-controls.show{display:grid !important;}
.v54-seat-root .room-panel.fullscreen .room-helper,
.v54-seat-root .room-panel.fullscreen .layout-banner,
.v54-seat-root .room-panel.fullscreen .room-toolbar{display:none !important;}
.v54-seat-root .room-zoom-controls{
  border-radius:18px !important;
  box-shadow:0 16px 34px rgba(33,24,14,.14) !important;
}
.v54-seat-root .room-zoom-controls button{
  min-height:44px !important;
  font-weight:800 !important;
}
.v54-seat-root .room-zoom-controls .fit{
  font-size:14px !important;
  font-weight:800 !important;
}

.v54-seat-root .room-spaces-backdrop{
  position:fixed;
  inset:0;
  background:rgba(12,10,8,.42);
  display:none;
  align-items:flex-end;
  justify-content:center;
  z-index:1350;
  padding:18px;
}
.v54-seat-root .room-spaces-backdrop.show{display:flex;}
.v54-seat-root .room-spaces-sheet{
  width:min(720px,100%);
  max-height:min(82dvh,760px);
  overflow:auto;
  border-radius:28px;
  background:#fcfaf6;
  border:1px solid rgba(211,198,178,.7);
  box-shadow:0 22px 60px rgba(0,0,0,.22);
  padding:14px 14px 16px;
}
.v54-seat-root .room-spaces-handle{
  width:58px;
  height:6px;
  border-radius:99px;
  background:#d9d0c4;
  margin:0 auto 12px;
}
.v54-seat-root .room-spaces-head{
  display:flex;
  align-items:flex-start;
  justify-content:space-between;
  gap:12px;
  margin-bottom:12px;
}
.v54-seat-root .room-spaces-head span{
  display:block;
  font-size:12px;
  letter-spacing:.11em;
  text-transform:uppercase;
  color:#a38449;
  margin-bottom:5px;
  font-weight:700;
}
.v54-seat-root .room-spaces-head h3{
  margin:0;
  font-size:24px;
  line-height:1.06;
}
.v54-seat-root .room-spaces-head p{
  margin:8px 0 0;
  font-size:14px;
  line-height:1.45;
  color:#655b4d;
}
.v54-seat-root .room-spaces-close{
  width:44px;
  height:44px;
  border-radius:14px;
  border:1px solid #ded5c9;
  background:#fff;
  font-size:24px;
  line-height:1;
  color:#272018;
  flex:0 0 44px;
}
.v54-seat-root .room-spaces-grid{
  display:grid;
  grid-template-columns:repeat(2,minmax(0,1fr));
  gap:10px;
}
.v54-seat-root .room-space-card{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:12px;
  width:100%;
  text-align:left;
  border:1px solid #e2d9ce;
  background:#fff;
  border-radius:18px;
  padding:14px;
}
.v54-seat-root .room-space-card.is-hidden{
  background:#f6f1ea;
  border-style:dashed;
}
.v54-seat-root .room-space-copy b{
  display:block;
  font-size:16px;
  line-height:1.18;
  margin-bottom:4px;
}
.v54-seat-root .room-space-copy span{
  display:block;
  font-size:13px;
  line-height:1.35;
  color:#6e6458;
}
.v54-seat-root .room-space-switch{
  flex:0 0 auto;
  display:inline-flex;
  align-items:center;
  justify-content:center;
  min-height:34px;
  padding:0 12px;
  border-radius:999px;
  background:#efe8dd;
  color:#6c5736;
  font-size:13px;
  font-weight:700;
}
.v54-seat-root .room-space-card.is-hidden .room-space-switch{
  background:#171717;
  color:#fff;
}
.v54-seat-root .room-spaces-foot{
  display:flex;
  justify-content:flex-end;
  gap:10px;
  margin-top:14px;
}
.v54-seat-root .room-spaces-foot .btn{
  min-height:44px;
}

@media (max-width: 980px){.v54-seat-root .room-panel.fullscreen .fullscreen-actions{
    grid-template-columns:repeat(3,minmax(0,1fr)) !important;
  }}
@media (max-width: 760px){.v54-seat-root .room-panel.fullscreen .room-fullscreen-head{
    padding:max(12px,env(safe-area-inset-top)) 12px 10px !important;
    gap:10px !important;
  }.v54-seat-root .room-panel.fullscreen .fullscreen-title-row b{
    font-size:19px !important;
  }.v54-seat-root .room-panel.fullscreen .fullscreen-actions{
    grid-template-columns:repeat(2,minmax(0,1fr)) !important;
    gap:8px !important;
  }.v54-seat-root .room-panel.fullscreen .fullscreen-actions .btn{
    min-height:48px !important;
    padding:11px 9px !important;
    font-size:13px !important;
    line-height:1.12 !important;
  }.v54-seat-root .room-panel.fullscreen .fullscreen-actions .btn.primary{
    grid-column:1 / -1 !important;
  }.v54-seat-root .room-panel.fullscreen .room-scroll{
    margin:8px 8px 10px !important;
    border-radius:20px !important;
  }.v54-seat-root .room-zoom-controls{
    right:10px !important;
    bottom:10px !important;
    padding:7px !important;
    grid-template-columns:44px auto 44px !important;
  }.v54-seat-root .room-zoom-controls button{
    min-height:42px !important;
  }.v54-seat-root .room-spaces-backdrop{
    padding:10px;
    align-items:flex-end;
  }.v54-seat-root .room-spaces-sheet{
    width:100%;
    max-height:86dvh;
    border-radius:24px 24px 18px 18px;
    padding:12px 12px 14px;
  }.v54-seat-root .room-spaces-head h3{
    font-size:22px;
  }.v54-seat-root .room-spaces-head p{
    font-size:13px;
  }.v54-seat-root .room-spaces-grid{
    grid-template-columns:1fr;
  }.v54-seat-root .room-space-card{
    padding:13px;
  }.v54-seat-root .room-spaces-foot{
    position:sticky;
    bottom:0;
    padding-top:10px;
    background:linear-gradient(180deg,rgba(252,250,246,0),rgba(252,250,246,.92) 24%,rgba(252,250,246,1) 54%);
    flex-direction:column-reverse;
  }.v54-seat-root .room-spaces-foot .btn,
.v54-seat-root .room-spaces-foot .btn.primary{
    width:100%;
  }}
@media (max-width: 460px){.v54-seat-root .room-panel.fullscreen .fullscreen-title-row span{
    font-size:11px !important;
  }.v54-seat-root .room-panel.fullscreen .fullscreen-title-row b{
    font-size:17px !important;
  }.v54-seat-root .room-panel.fullscreen .fullscreen-close{
    width:48px !important;
    height:48px !important;
    flex-basis:48px !important;
  }.v54-seat-root .room-panel.fullscreen .fullscreen-actions .btn{
    font-size:12px !important;
  }}


/* =========================================================
   V13 user-friendly fullscreen controls + quick remove
   ========================================================= */
.v54-seat-root .fullscreen-actions.mini-note{
  display:none !important;
}
.v54-seat-root .compact-actions{
  flex-wrap:wrap;
  gap:8px;
}
.v54-seat-root .compact-actions .icon-btn{
  display:inline-flex;
  align-items:center;
  gap:8px;
  min-height:42px;
  padding:0 14px;
}
.v54-seat-root .compact-actions .icon{
  display:inline-flex;
  width:20px;
  align-items:center;
  justify-content:center;
  font-size:16px;
}
.v54-seat-root .room-quick-dock{
  position:absolute;
  left:16px;
  bottom:14px;
  z-index:22;
  display:none;
  align-items:center;
  gap:8px;
  padding:8px;
  border:1px solid rgba(215,203,186,.95);
  border-radius:24px;
  background:rgba(255,252,247,.96);
  box-shadow:0 18px 38px rgba(27,19,10,.12);
  backdrop-filter:blur(10px);
  max-width:calc(100% - 180px);
  overflow:auto hidden;
}
.v54-seat-root .room-panel.fullscreen .room-quick-dock{display:flex;}
.v54-seat-root .room-tool-btn{
  appearance:none;
  border:1px solid #ddd3c5;
  background:#fff;
  color:#211a12;
  min-width:64px;
  min-height:60px;
  padding:8px 10px;
  border-radius:18px;
  display:inline-flex;
  flex-direction:column;
  align-items:center;
  justify-content:center;
  gap:4px;
  font:800 12px/1.05 Inter,Arial,sans-serif;
  box-shadow:0 6px 14px rgba(33,24,14,.06);
  white-space:nowrap;
}
.v54-seat-root .room-tool-btn .tool-icon{
  font-size:20px;
  line-height:1;
}
.v54-seat-root .room-tool-btn .tool-label{
  display:block;
  font-size:11px;
  line-height:1.05;
}
.v54-seat-root .room-tool-btn.primary{
  background:#171717;
  color:#fff;
  border-color:#171717;
}
.v54-seat-root .room-tool-btn.accent{
  background:linear-gradient(180deg,#fff5df,#f7ead0);
  border-color:#dbc392;
  color:#7b5e2b;
}
.v54-seat-root .room-tool-btn:active{transform:translateY(1px)}
.v54-seat-root .room-panel.fullscreen .room-fullscreen-head{
  padding:12px 16px 8px !important;
  gap:6px !important;
}
.v54-seat-root .room-panel.fullscreen .room-fullscreen-head .fullscreen-title-row{
  display:flex;
  align-items:flex-start;
  justify-content:space-between;
  gap:12px;
}
.v54-seat-root .room-panel.fullscreen .room-scroll{
  margin:6px 10px 10px !important;
}
.v54-seat-root .room-panel.fullscreen .room-fit-wrap{
  margin:0 auto 92px !important;
}
.v54-seat-root .room-object{
  overflow:visible;
}
.v54-seat-root .room-object-remove,
.v54-seat-root .table-quick-remove{
  position:absolute;
  top:-12px;
  right:-12px;
  width:28px;
  height:28px;
  border:none;
  border-radius:999px;
  background:#171717;
  color:#fff;
  display:inline-flex;
  align-items:center;
  justify-content:center;
  font:800 16px/1 Inter,Arial,sans-serif;
  box-shadow:0 10px 20px rgba(0,0,0,.18);
  z-index:5;
}
.v54-seat-root .room-object-remove{
  background:#ffffff;
  color:#171717;
  border:1px solid #d8ccbd;
}
.v54-seat-root .table-quick-remove{z-index:8;}
.v54-seat-root .table-node{overflow:visible}
.v54-seat-root .table-node.type-long .table-quick-remove{top:-10px; right:-8px}
.v54-seat-root .room-object-move{
  display:inline-flex !important;
  opacity:.96;
}
.v54-seat-root .room-elements-mode .room-object,
.v54-seat-root .room-elements-mode .room-object-move{
  outline:none !important;
}
.v54-seat-root .room-space-card{
  align-items:flex-start;
}
.v54-seat-root .room-space-switch{
  min-width:72px;
}
@media (max-width: 900px){.v54-seat-root .room-quick-dock{
    left:12px;
    bottom:12px;
    max-width:calc(100% - 162px);
  }.v54-seat-root .room-tool-btn{
    min-width:58px;
    min-height:56px;
    padding:8px 8px;
  }}
@media (max-width: 760px){.v54-seat-root .room-panel.fullscreen .room-fullscreen-head{
    padding:12px 12px 6px !important;
  }.v54-seat-root .room-panel.fullscreen .room-scroll{
    margin:6px 8px 8px !important;
  }.v54-seat-root .room-panel.fullscreen .room-fit-wrap{
    margin:0 auto 140px !important;
  }.v54-seat-root .room-quick-dock{
    left:8px;
    right:8px;
    max-width:none;
    justify-content:flex-start;
    padding:8px;
    gap:8px;
    border-radius:22px;
    overflow:auto hidden;
  }.v54-seat-root .room-tool-btn{
    min-width:64px;
    min-height:58px;
    flex:0 0 auto;
  }.v54-seat-root .room-tool-btn.primary{
    min-width:86px;
  }.v54-seat-root .room-object-remove,
.v54-seat-root .table-quick-remove{
    width:26px;
    height:26px;
    top:-10px;
    right:-8px;
    font-size:15px;
  }.v54-seat-root .compact-actions .icon-btn{
    min-height:40px;
    padding:0 12px;
  }}
@media (max-width: 460px){.v54-seat-root .room-tool-btn .tool-label{
    font-size:10px;
  }.v54-seat-root .room-tool-btn .tool-icon{
    font-size:18px;
  }}



/* =========================================================
   VELORA V14 — MOBILE FULLSCREEN WORKSPACE
   ========================================================= */

/* Header: only title + two compact controls. */
.v54-seat-root .room-panel.fullscreen .room-fullscreen-head{
  flex:0 0 auto !important;
  min-height:auto !important;
  padding:max(9px,env(safe-area-inset-top)) 12px 8px !important;
  background:rgba(255,253,249,.97) !important;
  box-shadow:0 7px 22px rgba(43,33,20,.07) !important;
}
.v54-seat-root .room-panel.fullscreen .fullscreen-title-row{
  align-items:center !important;
}
.v54-seat-root .room-panel.fullscreen .fullscreen-title-row span{
  margin:0 0 2px !important;
  font-size:10px !important;
  letter-spacing:.11em !important;
}
.v54-seat-root .room-panel.fullscreen .fullscreen-title-row b{
  font-size:24px !important;
  line-height:1 !important;
}
.v54-seat-root .fullscreen-head-tools{
  display:flex;
  align-items:center;
  gap:7px;
}
.v54-seat-root .fullscreen-more,
.v54-seat-root .fullscreen-close{
  width:44px !important;
  height:44px !important;
  min-width:44px !important;
  flex:0 0 44px !important;
  display:grid !important;
  place-items:center !important;
  border-radius:14px !important;
}
.v54-seat-root .fullscreen-more{
  border:1px solid #ded5c8;
  background:#fff;
  color:#171717;
  font-size:18px;
  font-weight:900;
  letter-spacing:1px;
}
.v54-seat-root .fullscreen-close{
  border:0 !important;
  background:#171717 !important;
  color:#fff !important;
  font-size:24px !important;
  box-shadow:none !important;
}

/* Fullscreen room uses the complete remaining viewport. */
.v54-seat-root .room-panel.fullscreen .room-scroll{
  flex:1 1 auto !important;
  min-height:0 !important;
  margin:6px 6px max(6px,env(safe-area-inset-bottom)) !important;
  padding:8px 68px 86px 8px !important;
  border-radius:18px !important;
  overscroll-behavior:contain !important;
  scrollbar-width:none !important;
}
.v54-seat-root .room-panel.fullscreen .room-scroll::-webkit-scrollbar{
  display:none !important;
}
.v54-seat-root .room-panel.fullscreen .room-fit-wrap{
  margin:0 auto !important;
}

/* Core bottom dock: five actions, fixed and never overlapping zoom. */
.v54-seat-root .room-panel.fullscreen .room-quick-dock{
  position:fixed !important;
  left:50% !important;
  right:auto !important;
  bottom:max(10px,env(safe-area-inset-bottom)) !important;
  transform:translateX(-50%) !important;
  z-index:1070 !important;
  display:flex !important;
  width:auto !important;
  max-width:calc(100vw - 92px) !important;
  gap:5px !important;
  padding:6px !important;
  overflow:visible !important;
  border-radius:21px !important;
  background:rgba(255,253,249,.96) !important;
  border:1px solid rgba(214,201,183,.96) !important;
  box-shadow:0 15px 36px rgba(32,22,12,.16) !important;
}
.v54-seat-root .room-tool-btn{
  min-width:56px !important;
  min-height:54px !important;
  padding:6px 8px !important;
  gap:3px !important;
  border-radius:16px !important;
  box-shadow:none !important;
}
.v54-seat-root .room-tool-btn .tool-icon{
  font-size:19px !important;
}
.v54-seat-root .room-tool-btn .tool-label{
  font-size:10px !important;
}
.v54-seat-root .room-tool-btn.accent{
  background:#f7ebd3 !important;
  border-color:#d7bd8c !important;
}
.v54-seat-root .room-tool-btn.primary{
  min-width:68px !important;
}

/* Zoom is a separate vertical island on the right. */
.v54-seat-root .room-panel.fullscreen .room-zoom-controls{
  position:fixed !important;
  right:10px !important;
  bottom:82px !important;
  z-index:1080 !important;
  display:grid !important;
  grid-template-columns:46px !important;
  grid-auto-rows:46px !important;
  gap:5px !important;
  padding:6px !important;
  border-radius:18px !important;
  background:rgba(255,253,249,.96) !important;
  box-shadow:0 14px 30px rgba(32,22,12,.15) !important;
}
.v54-seat-root .room-panel.fullscreen .room-zoom-controls button{
  width:46px !important;
  min-width:46px !important;
  height:46px !important;
  min-height:46px !important;
  padding:0 !important;
  border-radius:13px !important;
  font-size:21px !important;
}
.v54-seat-root .room-panel.fullscreen .room-zoom-controls .fit{
  font-size:11px !important;
  font-weight:900 !important;
  text-transform:uppercase !important;
  letter-spacing:.04em !important;
}

/* Object controls: no large labels on mobile. */
.v54-seat-root .room-object-move,
.v54-seat-root .table-move-grip{
  z-index:9 !important;
}
.v54-seat-root .room-object-remove,
.v54-seat-root .table-quick-remove{
  z-index:10 !important;
}

/* Secondary More sheet */
.v54-seat-root .room-more-backdrop{
  position:fixed;
  inset:0;
  z-index:1360;
  display:none;
  align-items:flex-end;
  justify-content:center;
  padding:12px;
  background:rgba(12,10,8,.42);
  backdrop-filter:blur(3px);
}
.v54-seat-root .room-more-backdrop.show{display:flex}
.v54-seat-root .room-more-sheet{
  width:min(560px,100%);
  max-height:78dvh;
  overflow:auto;
  padding:12px;
  border:1px solid #ded3c4;
  border-radius:24px;
  background:#fcfaf6;
  box-shadow:0 26px 70px rgba(0,0,0,.24);
}
.v54-seat-root .room-more-head{
  display:flex;
  align-items:flex-start;
  justify-content:space-between;
  gap:12px;
  padding:0 2px 10px;
}
.v54-seat-root .room-more-head span{
  display:block;
  color:#9b7c48;
  font-size:11px;
  font-weight:900;
  letter-spacing:.1em;
}
.v54-seat-root .room-more-head h3{
  margin:4px 0 0;
  font:600 27px/1 "Cormorant Garamond",serif;
}
.v54-seat-root .room-more-list{
  display:grid;
  gap:7px;
}
.v54-seat-root .room-more-list>button{
  min-height:67px;
  width:100%;
  display:grid;
  grid-template-columns:42px minmax(0,1fr);
  align-items:center;
  gap:11px;
  padding:10px 11px;
  border:1px solid #e3dacf;
  border-radius:14px;
  background:#fff;
  text-align:left;
}
.v54-seat-root .room-more-list .more-icon{
  width:40px;
  height:40px;
  display:grid;
  place-items:center;
  border-radius:12px;
  background:#f4eee5;
  color:#765e3d;
  font-size:19px;
  font-weight:900;
}
.v54-seat-root .room-more-list b,
.v54-seat-root .room-more-list small{
  display:block;
}
.v54-seat-root .room-more-list b{
  font-size:15px;
}
.v54-seat-root .room-more-list small{
  margin-top:3px;
  color:#766e65;
  font-size:12px;
  line-height:1.4;
}

/* Desktop keeps slightly richer drag labels. */
@media (min-width:761px){.v54-seat-root .room-object-move{
    display:inline-flex !important;
  }}

/* PHONE */
@media (max-width:760px){.v54-seat-root .room-panel.fullscreen .fullscreen-title-row b{
    font-size:22px !important;
  }.v54-seat-root .room-panel.fullscreen .room-scroll{
    padding:8px 64px 82px 8px !important;
  }/* Replace text move pills with one compact drag icon. */.v54-seat-root .room-object-move{
    top:-8px !important;
    left:-5px !important;
    transform:none !important;
    width:27px !important;
    min-width:27px !important;
    height:27px !important;
    min-height:27px !important;
    padding:0 !important;
    display:grid !important;
    place-items:center !important;
    overflow:hidden !important;
    font-size:0 !important;
    border-radius:9px !important;
    background:#fffdf9 !important;
    color:#171717 !important;
    border:1px solid #d4c6b3 !important;
    box-shadow:0 6px 15px rgba(0,0,0,.12) !important;
  }.v54-seat-root .room-object-move::after{
    content:"⠿";
    font-size:15px;
    line-height:1;
  }.v54-seat-root .table-move-grip{
    top:-10px !important;
    left:-7px !important;
    transform:none !important;
    width:31px !important;
    min-width:31px !important;
    height:31px !important;
    min-height:31px !important;
    padding:0 !important;
    display:grid !important;
    place-items:center !important;
    overflow:hidden !important;
    font-size:0 !important;
    border-radius:10px !important;
    background:#171717 !important;
    color:#fff !important;
    border:0 !important;
    box-shadow:0 7px 17px rgba(0,0,0,.18) !important;
  }.v54-seat-root .table-move-grip::after{
    content:"⠿";
    font-size:16px;
    line-height:1;
  }.v54-seat-root .room-object-remove,
.v54-seat-root .table-quick-remove{
    top:-8px !important;
    right:-7px !important;
    width:25px !important;
    height:25px !important;
    min-width:25px !important;
    min-height:25px !important;
    font-size:14px !important;
    box-shadow:0 6px 14px rgba(0,0,0,.15) !important;
  }.v54-seat-root .room-object-remove{
    background:#fff !important;
  }/* Room itself is intentionally larger/readable; pan horizontally. */.v54-seat-root .room-panel.fullscreen .room-fit-wrap{
    margin:0 !important;
  }.v54-seat-root .room-more-sheet{
    border-radius:22px 22px 16px 16px;
  }}

@media (max-width:430px){.v54-seat-root .room-panel.fullscreen .room-fullscreen-head{
    padding-left:10px !important;
    padding-right:10px !important;
  }.v54-seat-root .room-panel.fullscreen .fullscreen-title-row span{
    font-size:9px !important;
  }.v54-seat-root .room-panel.fullscreen .fullscreen-title-row b{
    font-size:20px !important;
  }.v54-seat-root .fullscreen-more,
.v54-seat-root .fullscreen-close{
    width:42px !important;
    height:42px !important;
    min-width:42px !important;
    flex-basis:42px !important;
  }.v54-seat-root .room-panel.fullscreen .room-quick-dock{
    max-width:calc(100vw - 78px) !important;
    gap:4px !important;
    padding:5px !important;
  }.v54-seat-root .room-tool-btn{
    min-width:50px !important;
    min-height:51px !important;
    padding:5px 6px !important;
  }.v54-seat-root .room-tool-btn.primary{
    min-width:62px !important;
  }.v54-seat-root .room-tool-btn .tool-icon{
    font-size:18px !important;
  }.v54-seat-root .room-tool-btn .tool-label{
    font-size:9px !important;
  }.v54-seat-root .room-panel.fullscreen .room-zoom-controls{
    right:7px !important;
    bottom:76px !important;
    grid-template-columns:42px !important;
    grid-auto-rows:42px !important;
    padding:5px !important;
  }.v54-seat-root .room-panel.fullscreen .room-zoom-controls button{
    width:42px !important;
    min-width:42px !important;
    height:42px !important;
    min-height:42px !important;
  }}



/* =========================================================
   VELORA V15 — BIGGER TOUCH DRAG + FULLSCREEN GUEST TRAY
   ========================================================= */

/* Larger, reliable mobile drag hit area.
   Visual remains compact through the inner pseudo-icon. */
@media (max-width:760px){.v54-seat-root .table-move-grip,
.v54-seat-root .room-object-move{
    width:46px !important;
    min-width:46px !important;
    height:46px !important;
    min-height:46px !important;
    border-radius:14px !important;
    display:grid !important;
    place-items:center !important;
    padding:0 !important;
    touch-action:none !important;
  }.v54-seat-root .table-move-grip{
    top:-18px !important;
    left:-16px !important;
    background:#171717 !important;
    color:#fff !important;
    box-shadow:0 9px 20px rgba(0,0,0,.18) !important;
  }.v54-seat-root .room-object-move{
    top:-18px !important;
    left:-16px !important;
    transform:none !important;
    background:#fffdf9 !important;
    border:1px solid #d4c6b3 !important;
    color:#171717 !important;
    box-shadow:0 8px 18px rgba(0,0,0,.13) !important;
  }.v54-seat-root .table-move-grip::after,
.v54-seat-root .room-object-move::after{
    content:"⠿" !important;
    width:26px !important;
    height:26px !important;
    display:grid !important;
    place-items:center !important;
    border-radius:9px !important;
    font-size:17px !important;
    line-height:1 !important;
  }.v54-seat-root .table-move-grip::after{
    background:#171717 !important;
    color:#fff !important;
  }.v54-seat-root .room-object-move::after{
    background:#f8f4ed !important;
    color:#171717 !important;
  }/* Keep remove control separate enough from the larger drag grip. */.v54-seat-root .room-object-remove,
.v54-seat-root .table-quick-remove{
    top:-12px !important;
    right:-10px !important;
    width:28px !important;
    min-width:28px !important;
    height:28px !important;
    min-height:28px !important;
  }}

/* Fullscreen guests tray */
.v54-seat-root .fullscreen-guests-backdrop{
  position:fixed;
  inset:0;
  z-index:1370;
  display:none;
  align-items:stretch;
  justify-content:flex-end;
  background:rgba(12,10,8,.30);
  backdrop-filter:blur(2px);
}
.v54-seat-root .fullscreen-guests-backdrop.show{
  display:flex;
}

.v54-seat-root .fullscreen-guests-panel{
  width:min(430px,92vw);
  height:100dvh;
  display:flex;
  flex-direction:column;
  overflow:hidden;
  padding:max(14px,env(safe-area-inset-top)) 14px max(14px,env(safe-area-inset-bottom));
  border-left:1px solid #ded3c4;
  background:#fcfaf6;
  box-shadow:-24px 0 64px rgba(0,0,0,.18);
}

.v54-seat-root .fullscreen-guests-handle{
  display:none;
}

.v54-seat-root .fullscreen-guests-head{
  display:flex;
  align-items:flex-start;
  justify-content:space-between;
  gap:12px;
  padding-bottom:12px;
  border-bottom:1px solid #e7ded3;
}
.v54-seat-root .fullscreen-guests-head>div{
  min-width:0;
}
.v54-seat-root .fullscreen-guests-head span{
  display:block;
  color:#9b7c48;
  font-size:11px;
  font-weight:900;
  letter-spacing:.10em;
}
.v54-seat-root .fullscreen-guests-head h3{
  margin:4px 0 0;
  font:600 29px/1 "Cormorant Garamond",serif;
}
.v54-seat-root .fullscreen-guests-head p{
  margin:7px 0 0;
  color:#756b60;
  font-size:13px;
  line-height:1.4;
}

.v54-seat-root .fullscreen-guests-search{
  min-height:49px;
  display:flex;
  align-items:center;
  gap:8px;
  margin-top:12px;
  padding:0 11px;
  border:1px solid #ded5ca;
  border-radius:13px;
  background:#fff;
}
.v54-seat-root .fullscreen-guests-search span{
  color:#8b8175;
  font-size:19px;
}
.v54-seat-root .fullscreen-guests-search input{
  width:100%;
  min-width:0;
  height:47px;
  border:0;
  outline:0;
  background:transparent;
  color:#29231d;
  font-size:15px;
}

.v54-seat-root .fullscreen-guests-list{
  flex:1;
  min-height:0;
  display:grid;
  align-content:start;
  gap:9px;
  margin-top:11px;
  padding-right:2px;
  overflow:auto;
  overscroll-behavior:contain;
}

.v54-seat-root .fullscreen-guest-card{
  padding:13px;
  border:1px solid #e2d9ce;
  border-radius:15px;
  background:#fff;
}
.v54-seat-root .fullscreen-guest-card-top{
  display:flex;
  align-items:flex-start;
  justify-content:space-between;
  gap:10px;
}
.v54-seat-root .fullscreen-guest-card-top>div{
  min-width:0;
}
.v54-seat-root .fullscreen-guest-card-top b{
  display:block;
  font-size:16px;
  line-height:1.25;
}
.v54-seat-root .fullscreen-guest-card-top>div>span{
  display:block;
  margin-top:3px;
  color:#756c62;
  font-size:13px;
}

.v54-seat-root .fullscreen-guest-members{
  display:grid;
  gap:5px;
  margin-top:9px;
}
.v54-seat-root .fullscreen-guest-members>span{
  display:block;
  padding:7px 8px;
  border-radius:9px;
  background:#faf7f2;
  font-size:13px;
  font-weight:750;
}
.v54-seat-root .fullscreen-guest-members small{
  margin-left:4px;
  color:#7d746b;
  font-size:12px;
  font-weight:500;
}

.v54-seat-root .fullscreen-guest-reco{
  margin-top:9px;
  padding:9px 10px;
  border:1px solid #ddcfb6;
  border-radius:10px;
  background:#fbf6ed;
}
.v54-seat-root .fullscreen-guest-reco b,
.v54-seat-root .fullscreen-guest-reco span{
  display:block;
}
.v54-seat-root .fullscreen-guest-reco b{
  color:#745a34;
  font-size:13px;
}
.v54-seat-root .fullscreen-guest-reco span{
  margin-top:2px;
  color:#7f715e;
  font-size:12px;
}

.v54-seat-root .fullscreen-seat-btn{
  width:100%;
  min-height:44px;
  margin-top:10px;
  font-size:14px !important;
}

.v54-seat-root .fullscreen-guests-empty{
  padding:16px;
  border:1px dashed #d8cdc0;
  border-radius:13px;
  background:#faf7f2;
}
.v54-seat-root .fullscreen-guests-empty b,
.v54-seat-root .fullscreen-guests-empty span{
  display:block;
}
.v54-seat-root .fullscreen-guests-empty b{
  font-size:16px;
}
.v54-seat-root .fullscreen-guests-empty span{
  margin-top:5px;
  color:#756c62;
  font-size:13px;
}

/* PHONE: bottom sheet, still inside fullscreen */
@media (max-width:760px){.v54-seat-root .fullscreen-guests-backdrop{
    align-items:flex-end;
    justify-content:stretch;
    padding:0;
  }.v54-seat-root .fullscreen-guests-panel{
    width:100%;
    height:min(72dvh,690px);
    padding:9px 12px max(13px,env(safe-area-inset-bottom));
    border-left:0;
    border-top:1px solid #ded3c4;
    border-radius:24px 24px 0 0;
    box-shadow:0 -26px 66px rgba(0,0,0,.22);
  }.v54-seat-root .fullscreen-guests-handle{
    display:block;
    width:52px;
    height:5px;
    flex:0 0 5px;
    margin:0 auto 10px;
    border-radius:999px;
    background:#d6ccc0;
  }.v54-seat-root .fullscreen-guests-head h3{
    font-size:25px;
  }.v54-seat-root .fullscreen-guests-head p{
    font-size:13px;
  }.v54-seat-root .fullscreen-guests-list{
    gap:8px;
  }.v54-seat-root .fullscreen-guest-card{
    padding:12px;
  }.v54-seat-root .fullscreen-seat-btn{
    min-height:48px;
    font-size:15px !important;
  }}



/* =========================================================
   VELORA V16 — FINAL TOUCH / TABLE STATUS POLISH
   ========================================================= */

/* Status belongs ABOVE the table, never visually under/inside it. */
.v54-seat-root .table-status{
  left:50% !important;
  right:auto !important;
  top:-34px !important;
  transform:translateX(-50%) !important;
  z-index:7 !important;
  min-height:28px !important;
  padding:5px 10px !important;
  border:1px solid rgba(216,205,190,.92) !important;
  border-radius:999px !important;
  background:rgba(255,253,249,.98) !important;
  color:#6e5b40 !important;
  font-size:11px !important;
  font-weight:900 !important;
  line-height:1 !important;
  white-space:nowrap !important;
  box-shadow:0 7px 17px rgba(0,0,0,.10) !important;
  pointer-events:none !important;
}

.v54-seat-root .table-status.is-free{
  border-color:#bcd9ca !important;
  background:#edf7f1 !important;
  color:#327255 !important;
}

.v54-seat-root .table-status.is-used{
  border-color:#dfcda9 !important;
  background:#fbf4e6 !important;
  color:#856630 !important;
}

.v54-seat-root .table-status.is-full{
  border-color:#e4c1c1 !important;
  background:#faecec !important;
  color:#9f4f4f !important;
}

/* PHONE / TABLET touch grip:
   wider pill, roughly 60 x 40 px — easy for a thumb/finger. */
@media (max-width:760px){.v54-seat-root .table-move-grip,
.v54-seat-root .room-object-move{
    width:62px !important;
    min-width:62px !important;
    height:40px !important;
    min-height:40px !important;
    max-height:40px !important;
    border-radius:999px !important;
    padding:0 !important;
    display:grid !important;
    place-items:center !important;
    touch-action:none !important;
    -webkit-tap-highlight-color:transparent !important;
  }.v54-seat-root .table-move-grip{
    top:-16px !important;
    left:-21px !important;
    transform:none !important;
    background:#171717 !important;
    color:#fff !important;
    border:0 !important;
    box-shadow:0 9px 20px rgba(0,0,0,.18) !important;
  }.v54-seat-root .room-object-move{
    top:-16px !important;
    left:-21px !important;
    transform:none !important;
    background:#fffdf9 !important;
    border:1px solid #d4c6b3 !important;
    color:#171717 !important;
    box-shadow:0 8px 18px rgba(0,0,0,.13) !important;
  }/* Keep icon visually light inside the larger touch zone. */.v54-seat-root .table-move-grip::after,
.v54-seat-root .room-object-move::after{
    content:"⠿" !important;
    width:27px !important;
    height:27px !important;
    display:grid !important;
    place-items:center !important;
    border-radius:9px !important;
    font-size:17px !important;
    line-height:1 !important;
  }.v54-seat-root .table-move-grip::after{
    background:transparent !important;
    color:#fff !important;
  }.v54-seat-root .room-object-move::after{
    background:transparent !important;
    color:#171717 !important;
  }/* X stays distinct from drag grip. */.v54-seat-root .room-object-remove,
.v54-seat-root .table-quick-remove{
    top:-11px !important;
    right:-9px !important;
    width:29px !important;
    min-width:29px !important;
    height:29px !important;
    min-height:29px !important;
  }/* Status clearly above the actual table surface. */.v54-seat-root .table-status{
    top:-38px !important;
    min-height:30px !important;
    padding:6px 11px !important;
    font-size:12px !important;
  }/* Rectangular/special tables need the same floating status logic. */.v54-seat-root .table-node.type-rect .table-status,
.v54-seat-root .table-node.type-special .table-status{
    left:50% !important;
    right:auto !important;
    top:-38px !important;
    transform:translateX(-50%) !important;
  }}

/* Very small phones: still comfortably tappable without covering too much. */
@media (max-width:430px){.v54-seat-root .table-move-grip,
.v54-seat-root .room-object-move{
    width:60px !important;
    min-width:60px !important;
    height:40px !important;
    min-height:40px !important;
  }.v54-seat-root .table-status{
    font-size:11px !important;
  }}



/* =========================================================
   VELORA V17 — WIDE MOBILE DRAG BAR
   ========================================================= */

@media (max-width:760px){/* Much wider finger target: ~150 x 32px.
     Centered over the object so the user can grab it almost anywhere. */.v54-seat-root .table-move-grip,
.v54-seat-root .room-object-move{
    width:150px !important;
    min-width:150px !important;
    max-width:150px !important;
    height:32px !important;
    min-height:32px !important;
    max-height:32px !important;
    left:50% !important;
    top:-18px !important;
    transform:translateX(-50%) !important;
    display:flex !important;
    align-items:center !important;
    justify-content:center !important;
    padding:0 14px !important;
    border-radius:999px !important;
    touch-action:none !important;
    -webkit-user-select:none !important;
    user-select:none !important;
  }.v54-seat-root .table-move-grip{
    background:#171717 !important;
    border:1px solid #171717 !important;
    color:#fff !important;
    box-shadow:0 8px 18px rgba(0,0,0,.16) !important;
  }.v54-seat-root .room-object-move{
    background:rgba(255,253,249,.98) !important;
    border:1px solid #d4c6b3 !important;
    color:#171717 !important;
    box-shadow:0 7px 17px rgba(0,0,0,.12) !important;
  }/* Re-introduce a tiny text cue because the hit area is now wide enough. */.v54-seat-root .table-move-grip::after,
.v54-seat-root .room-object-move::after{
    content:"⠿  Mută" !important;
    width:auto !important;
    height:auto !important;
    display:block !important;
    background:transparent !important;
    border-radius:0 !important;
    font-size:12px !important;
    font-weight:900 !important;
    line-height:1 !important;
    letter-spacing:.02em !important;
  }.v54-seat-root .table-move-grip::after{
    color:#fff !important;
  }.v54-seat-root .room-object-move::after{
    color:#4b4034 !important;
  }/* Push X farther outside so it doesn't collide with the long drag bar. */.v54-seat-root .room-object-remove,
.v54-seat-root .table-quick-remove{
    top:-17px !important;
    right:-22px !important;
    width:29px !important;
    min-width:29px !important;
    height:29px !important;
    min-height:29px !important;
    z-index:12 !important;
  }/* Table status stays above, but moves higher than the new drag bar. */.v54-seat-root .table-status{
    top:-52px !important;
    z-index:11 !important;
  }.v54-seat-root .table-node.type-rect .table-status,
.v54-seat-root .table-node.type-special .table-status{
    top:-52px !important;
  }}

@media (max-width:430px){.v54-seat-root .table-move-grip,
.v54-seat-root .room-object-move{
    width:145px !important;
    min-width:145px !important;
    max-width:145px !important;
    height:32px !important;
  }.v54-seat-root .table-move-grip::after,
.v54-seat-root .room-object-move::after{
    font-size:11px !important;
  }}



/* VELORA V18 — final product copy cleanup */
.v54-seat-root .room-product-hint{
  margin-top:5px;
  color:#8a8074;
  font-size:13px;
  line-height:1.4;
}
@media (max-width:760px){.v54-seat-root .room-product-hint{
    font-size:14px;
  }}




.v54-seat-root .velora-unified-sidebar{background:#191817!important;color:#fff!important;padding:18px 13px 24px!important;border-right:1px solid #292724!important}
.v54-seat-root .velora-unified-sidebar>.desktop-brand{display:block;font:700 31px/1 "Cormorant Garamond",serif!important;letter-spacing:.025em;margin:0 3px 18px}
.v54-seat-root .velora-unified-sidebar .brand span{color:#b99b67!important}
.v54-seat-root .velora-unified-sidebar .sidebar-event{margin:0 3px 18px!important;padding:15px!important;border:1px solid #302e2b!important;border-radius:16px!important;background:#211f1d!important}
.v54-seat-root .velora-unified-sidebar .sidebar-event>span{display:block!important;font-size:11px!important;line-height:1.2!important;font-weight:800!important;letter-spacing:.12em!important;color:#aa9983!important}
.v54-seat-root .velora-unified-sidebar .sidebar-event>b{display:block!important;margin-top:7px!important;font:600 25px/1 "Cormorant Garamond",serif!important;color:#fff!important}
.v54-seat-root .velora-unified-sidebar .sidebar-event>small{display:block!important;margin-top:5px!important;color:#b8b0a7!important;font-size:13px!important;line-height:1.45!important}
.v54-seat-root .velora-unified-sidebar .sidebar-event>div{display:flex!important;align-items:center!important;gap:7px!important;margin-top:13px!important;padding-top:12px!important;border-top:1px solid #35312d!important;color:#c9c1b8!important;font-size:13px!important}
.v54-seat-root .velora-unified-sidebar .sidebar-event i{width:7px!important;height:7px!important;border-radius:50%!important;background:#75b890!important;display:inline-block!important}
.v54-seat-root .velora-unified-sidebar .side-title{margin:22px 10px 9px!important;color:#807b75!important;font-size:11px!important;font-weight:800!important;letter-spacing:.13em!important;text-transform:uppercase!important}
.v54-seat-root .velora-unified-sidebar .nav{display:grid!important;gap:4px!important}
.v54-seat-root .velora-unified-sidebar .nav button{width:100%!important;min-height:48px!important;border:0!important;border-radius:12px!important;background:transparent!important;color:#cfc9c3!important;display:flex!important;align-items:center!important;gap:11px!important;padding:0 12px!important;text-align:left!important;font-size:14px!important;font-weight:700!important}
.v54-seat-root .velora-unified-sidebar .nav button:hover{background:#242321!important;color:#fff!important}
.v54-seat-root .velora-unified-sidebar .nav button.active{background:#292725!important;color:#fff!important;box-shadow:inset 3px 0 0 #b99b67!important}
.v54-seat-root .velora-unified-sidebar .nav button>span:first-child{width:22px!important;flex:0 0 22px!important;text-align:center!important}
.v54-seat-root .velora-unified-sidebar .nav .txt{flex:1!important}
.v54-seat-root .velora-unified-sidebar .nav .lock{margin-left:auto!important;min-height:22px!important;display:inline-flex!important;align-items:center!important;padding:4px 6px!important;border-radius:999px!important;background:#554b3e!important;color:#ead8b9!important;font-size:8px!important;font-style:normal!important;font-weight:900!important}
.v54-seat-root .velora-unified-sidebar .sidebar-mobile-head{display:none!important}
@media (max-width:760px){.v54-seat-root .velora-unified-sidebar{width:272px!important;height:100dvh!important;min-height:100dvh!important;overflow:auto!important;padding:14px 13px 24px!important}.v54-seat-root .velora-unified-sidebar>.desktop-brand{display:none!important}.v54-seat-root .velora-unified-sidebar .sidebar-mobile-head{display:flex!important;align-items:center!important;justify-content:space-between!important;margin:0 1px 12px!important}.v54-seat-root .velora-unified-sidebar .sidebar-mobile-head .brand{font:700 27px/1 "Cormorant Garamond",serif!important}.v54-seat-root .velora-unified-sidebar .sidebar-close{width:42px!important;height:42px!important;border:1px solid #3c3935!important;border-radius:12px!important;background:#242220!important;color:#fff!important;font-size:22px!important}}




@media (min-width:761px){.v54-seat-root .app{grid-template-rows:minmax(0,1fr)!important}.v54-seat-root .sidebar{grid-row:1!important;min-height:100dvh!important}.v54-seat-root .main{grid-row:1!important}}



.v54-seat-root .v36-nav-icon,
.v54-seat-root .v36-icon,
.v54-seat-root .v36-button-icon{
  display:inline-grid;place-items:center;flex:0 0 auto
}
.v54-seat-root .v36-nav-icon{width:28px;height:28px}
.v54-seat-root .v36-icon svg,
.v54-seat-root .v36-button-icon svg,
.v54-seat-root .v36-nav-icon svg,
.v54-seat-root .v36-icon .lucide,
.v54-seat-root .v36-button-icon .lucide,
.v54-seat-root .v36-nav-icon .lucide{
  width:18px;height:18px;stroke-width:1.8!important
}
.v54-seat-root .v36-button-icon{width:19px;height:19px}
.v54-seat-root .v36-icon-fallback{display:inline}
.v54-seat-root.v36-lucide-ready .v36-icon-fallback{display:none!important}
.v54-seat-root.v36-lucide-ready [data-lucide]{display:inline-block}
.v54-seat-root .btn.v36-with-icon,
.v54-seat-root .material-generate,
.v54-seat-root .book-viewer-cta{
  display:inline-flex!important;align-items:center!important;justify-content:center!important;gap:8px!important
}
.v54-seat-root .v36-icon-only{
  display:grid!important;place-items:center!important
}
.v54-seat-root .v36-icon-only .lucide{width:19px;height:19px;margin:0!important}
@media (max-width:960px){.v54-seat-root .btn.v36-with-icon{min-height:46px}}


.v54-seat-root .fullscreen-close::before,
.v54-seat-root .fullscreen-close::after{content:none!important;display:none!important}
.v54-seat-root .fullscreen-close .lucide{width:24px!important;height:24px!important;stroke-width:1.9!important}
.v54-seat-root .fullscreen-more .lucide{width:21px!important;height:21px!important}
.v54-seat-root .room-tool-btn .tool-icon .lucide{width:19px!important;height:19px!important;margin:0!important}
.v54-seat-root .room-actions .icon .lucide{width:17px!important;height:17px!important}
@media (max-width:760px){.v54-seat-root .fullscreen-head-tools{gap:8px!important}.v54-seat-root .fullscreen-more,
.v54-seat-root .fullscreen-close{width:46px!important;height:46px!important;border-radius:15px!important}}


/* V36 final consistency layer */
.v54-seat-root .btn,
.v54-seat-root .filter,
.v54-seat-root .icon-button,
.v54-seat-root .material-generate{
  letter-spacing:-.01em;
}
.v54-seat-root .btn .lucide,
.v54-seat-root .material-generate .lucide{width:17px;height:17px;stroke-width:1.8!important}
.v54-seat-root .sidebar .nav button .v36-nav-icon .lucide,
.v54-seat-root .velora-unified-sidebar .nav button .v36-nav-icon .lucide{width:17px;height:17px}
@media (max-width:760px){.v54-seat-root .main,
.v54-seat-root .content,
.v54-seat-root main.content{max-width:100%;overflow-x:hidden}.v54-seat-root .panel,
.v54-seat-root .card,
.v54-seat-root .stat,
.v54-seat-root .metric,
.v54-seat-root .material,
.v54-seat-root .summary-card{box-shadow:0 8px 24px rgba(33,27,21,.045)!important}.v54-seat-root .panel-head{gap:10px!important}.v54-seat-root .panel-head h2{line-height:1.05!important}.v54-seat-root .sub,
.v54-seat-root .lead{line-height:1.55!important}}


@media (max-width:560px){.v54-seat-root .room-toolbar{display:block!important}.v54-seat-root .room-actions.compact-actions{
    display:grid!important;
    grid-template-columns:repeat(2,minmax(0,1fr))!important;
    gap:10px!important;
    margin-top:14px!important;
    align-items:stretch!important;
  }.v54-seat-root .room-actions.compact-actions .icon-btn{
    min-height:74px!important;
    width:100%!important;
    padding:10px 8px!important;
    border-radius:18px!important;
    display:flex!important;
    flex-direction:column!important;
    align-items:center!important;
    justify-content:center!important;
    gap:8px!important;
    text-align:center!important;
    line-height:1.12!important;
    font-size:13px!important;
    font-weight:820!important;
    box-shadow:none!important;
  }.v54-seat-root .room-actions.compact-actions .icon-btn .icon{
    width:22px!important;height:22px!important;
    display:inline-flex!important;align-items:center!important;justify-content:center!important;
  }.v54-seat-root .room-actions.compact-actions .icon-btn .icon .lucide{width:18px!important;height:18px!important}.v54-seat-root .room-actions.compact-actions .icon-btn span:last-child{display:block!important}.v54-seat-root .room-actions.compact-actions #fullscreenRoomBtn{
    grid-column:1/-1!important;
    min-height:56px!important;
    flex-direction:row!important;
    gap:10px!important;
  }.v54-seat-root .room-actions.compact-actions #fullscreenRoomBtn .icon{width:18px!important;height:18px!important}}
@media (max-width:390px){.v54-seat-root .room-actions.compact-actions{gap:8px!important}.v54-seat-root .room-actions.compact-actions .icon-btn{min-height:68px!important;font-size:12.5px!important;padding:9px 6px!important}.v54-seat-root .room-actions.compact-actions #fullscreenRoomBtn{min-height:52px!important}}


@media (max-width:760px){.v54-seat-root .content,
.v54-seat-root main.content{padding-left:14px!important;padding-right:14px!important;padding-bottom:max(26px,env(safe-area-inset-bottom))!important}.v54-seat-root .page-head{gap:10px!important;margin-bottom:14px!important}.v54-seat-root .page-head h1{font-size:clamp(34px,10vw,44px)!important;line-height:.98!important;letter-spacing:-.04em!important}.v54-seat-root .page-head p,
.v54-seat-root .lead{font-size:13px!important;line-height:1.55!important}.v54-seat-root .panel,
.v54-seat-root .card,
.v54-seat-root .stat,
.v54-seat-root .metric,
.v54-seat-root .summary-card,
.v54-seat-root .setting-group,
.v54-seat-root .material{border-radius:18px!important}.v54-seat-root .stats{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:10px!important}.v54-seat-root .stat{min-height:128px!important;padding:16px!important}.v54-seat-root .stat b{font-size:31px!important;line-height:1!important}.v54-seat-root .stat>span{font-size:13px!important}.v54-seat-root .stat small{font-size:11px!important;line-height:1.4!important}.v54-seat-root .hero-actions,
.v54-seat-root .action-row,
.v54-seat-root .event-actions,
.v54-seat-root .modal-actions{gap:9px!important}.v54-seat-root .btn{border-radius:13px!important}}
@media (max-width:390px){.v54-seat-root .stats{grid-template-columns:1fr 1fr!important}.v54-seat-root .stat{min-height:118px!important;padding:14px!important}}


@media (max-width:760px){.v54-seat-root #roomCanvas .table-node,
.v54-seat-root #roomCanvas .room-object{will-change:auto!important}.v54-seat-root #roomCanvas .table-node.direct-moving,
.v54-seat-root #roomCanvas .room-object.v33-dragging,
.v54-seat-root #roomCanvas .room-object.v32-room-dragging{will-change:left,top!important}}


.v54-seat-root{
 --v45-space-1:6px;--v45-space-2:10px;--v45-space-3:14px;--v45-space-4:18px;--v45-space-5:24px;--v45-space-6:32px;
 --v45-radius-btn:12px;--v45-radius-card:19px;--v45-line:#e6ded4;--v45-focus:rgba(185,155,103,.17);
}
.v54-seat-root *{-webkit-tap-highlight-color:transparent}
.v54-seat-root button,
.v54-seat-root a,
.v54-seat-root [role="button"]{touch-action:manipulation}
.v54-seat-root button:focus-visible,
.v54-seat-root a:focus-visible,
.v54-seat-root input:focus-visible,
.v54-seat-root select:focus-visible,
.v54-seat-root textarea:focus-visible,
.v54-seat-root [role="button"]:focus-visible{outline:0!important;box-shadow:0 0 0 3px var(--v45-focus)!important}
.v54-seat-root .btn,
.v54-seat-root .icon-btn,
.v54-seat-root .icon-button,
.v54-seat-root .filter,
.v54-seat-root .mini-action{transition:background-color .14s ease,border-color .14s ease,color .14s ease,transform .12s ease,box-shadow .14s ease!important}
.v54-seat-root .btn:active:not(:disabled),
.v54-seat-root .icon-btn:active:not(:disabled),
.v54-seat-root .icon-button:active:not(:disabled),
.v54-seat-root .filter:active:not(:disabled){transform:scale(.985)}
.v54-seat-root .btn:disabled,
.v54-seat-root button:disabled{cursor:not-allowed!important;opacity:.45!important;filter:saturate(.55);box-shadow:none!important}
.v54-seat-root .panel,
.v54-seat-root .card,
.v54-seat-root .stat,
.v54-seat-root .metric-card,
.v54-seat-root .summary-card,
.v54-seat-root .setting-card,
.v54-seat-root .guide-card,
.v54-seat-root .material,
.v54-seat-root .event-card{border-color:var(--v45-line)!important}
.v54-seat-root .v45-nav-locked{opacity:.55!important}
.v54-seat-root .v45-nav-locked .lock{display:inline-flex!important}
.v54-seat-root .v45-nav-unlocked .lock{display:none!important}
.v54-seat-root .v45-plan-static{display:inline-flex;align-items:center;justify-content:center;min-height:40px;padding:0 12px;border:1px solid #dfd6ca;border-radius:11px;background:#faf7f1;color:#715c3e;font-size:10px;font-weight:900;letter-spacing:.07em}
@media (max-width:760px){.v54-seat-root,
.v54-seat-root{overscroll-behavior-y:auto}.v54-seat-root .content,
.v54-seat-root main.content{padding:18px 16px calc(26px + env(safe-area-inset-bottom))!important}.v54-seat-root .page-head{margin-bottom:18px!important;gap:12px!important}.v54-seat-root .page-head h1{margin-top:5px!important;line-height:.98!important;letter-spacing:-.035em!important}.v54-seat-root .page-head p,
.v54-seat-root .lead{line-height:1.55!important}.v54-seat-root .panel,
.v54-seat-root .card,
.v54-seat-root .stat,
.v54-seat-root .metric-card,
.v54-seat-root .summary-card,
.v54-seat-root .setting-card,
.v54-seat-root .guide-card,
.v54-seat-root .material,
.v54-seat-root .event-card{border-radius:19px!important;box-shadow:0 8px 22px rgba(35,28,21,.045)!important}.v54-seat-root .panel-body{padding-left:16px!important;padding-right:16px!important}.v54-seat-root .btn{min-height:44px;border-radius:12px!important;padding-left:13px!important;padding-right:13px!important}.v54-seat-root .modal,
.v54-seat-root .overlay,
.v54-seat-root .drawer-overlay,
.v54-seat-root .sheet-overlay{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}.v54-seat-root .modal-card,
.v54-seat-root .sheet,
.v54-seat-root .drawer{box-shadow:0 -12px 44px rgba(20,17,14,.16)!important}}
@media (max-width:390px){.v54-seat-root .content,
.v54-seat-root main.content{padding-left:13px!important;padding-right:13px!important}.v54-seat-root .panel,
.v54-seat-root .card,
.v54-seat-root .stat,
.v54-seat-root .metric-card{border-radius:17px!important}}


.v54-seat-root #roomCanvas{contain:layout paint style;transform:translateZ(0)}
.v54-seat-root .table-node,
.v54-seat-root .room-object{backface-visibility:hidden}
.v54-seat-root .table-node.direct-moving,
.v54-seat-root .table-node.layout-dragging,
.v54-seat-root .room-object.v32-room-dragging{will-change:left,top;transition:none!important;box-shadow:none!important}
@media (max-width:760px){.v54-seat-root #roomScroll{overscroll-behavior:contain;-webkit-overflow-scrolling:touch}.v54-seat-root #roomCanvas{box-shadow:none!important}.v54-seat-root .fullscreen-room,
.v54-seat-root .sheet,
.v54-seat-root .overlay,
.v54-seat-root .room-more-overlay{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}.v54-seat-root .table-node,
.v54-seat-root .room-object{transition:none!important}}


/* V46 — Android/WebView scroll safety. Avoid experimental paint containment in srcdoc iframes. */
.v54-seat-root{
  height:auto!important;
  min-height:100%!important;
  overflow-x:hidden!important;
  overflow-y:auto!important;
  overscroll-behavior-y:auto!important;
  touch-action:pan-y pinch-zoom!important;
  -webkit-overflow-scrolling:touch!important;
}
.v54-seat-root{
  height:auto!important;
  min-height:100%!important;
  overflow-x:hidden!important;
  overflow-y:visible!important;
  overscroll-behavior-y:auto!important;
  touch-action:pan-y pinch-zoom!important;
  -webkit-overflow-scrolling:touch!important;
}
/* Explicitly restore normal document flow for sections affected by V45 paint optimization. */
.v54-seat-root main.content>section,
.v54-seat-root main.content>.panel,
.v54-seat-root main.content>.card,
.v54-seat-root .content>section,
.v54-seat-root .content>.panel,
.v54-seat-root .content>.card{
  content-visibility:visible!important;
  contain:none!important;
}
/* Fixed overlays keep their own scrolling when open. */
.v54-seat-root .modal.show .modal-card,
.v54-seat-root .sheet.open,
.v54-seat-root .drawer.open,
.v54-seat-root .public-preview-modal.show,
.v54-seat-root .share-modal.show,
.v54-seat-root .mobile-inspector.open,
.v54-seat-root .mobile-inspector.show{
  overflow-y:auto!important;
  overscroll-behavior:contain!important;
  -webkit-overflow-scrolling:touch!important;
}
@media (max-width:960px){.v54-seat-root,
.v54-seat-root{overscroll-behavior-y:auto!important}}


.v54-seat-root{--v49-focus:rgba(185,155,103,.18)}
.v54-seat-root button,
.v54-seat-root [role="button"],
.v54-seat-root a{touch-action:manipulation}
.v54-seat-root button:focus-visible,
.v54-seat-root a:focus-visible,
.v54-seat-root input:focus-visible,
.v54-seat-root select:focus-visible,
.v54-seat-root textarea:focus-visible{outline:3px solid var(--v49-focus)!important;outline-offset:2px!important}
.v54-seat-root button:disabled,
.v54-seat-root [aria-disabled="true"]{cursor:not-allowed!important;filter:saturate(.35);opacity:.48!important;box-shadow:none!important}
@media (max-width:760px){.v54-seat-root button,
.v54-seat-root .btn{min-height:44px}.v54-seat-root .page-head,
.v54-seat-root .hero,
.v54-seat-root .dashboard-hero{margin-bottom:16px!important}.v54-seat-root .stats,
.v54-seat-root .metric-grid,
.v54-seat-root .grid{row-gap:10px!important}}
@media (prefers-reduced-motion:reduce){.v54-seat-root *,
.v54-seat-root *::before,
.v54-seat-root *::after{scroll-behavior:auto!important;animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important}}


/* =========================================================
   V30 — Seating Designer
   Precise seats, rotation, collision warnings, snap grid,
   room-object controls and persistent seating state.
   ========================================================= */
.v54-seat-root .room-product-hint{display:flex!important;flex-wrap:wrap;align-items:center;gap:7px}
.v54-seat-root .v30-room-health,
.v54-seat-root .v30-save-state{
  min-height:25px;display:inline-flex;align-items:center;gap:5px;padding:4px 8px;border-radius:999px;
  border:1px solid #e1d7ca;background:#fff;color:#746b62;font-size:10px;font-weight:850
}
.v54-seat-root .v30-room-health.ok{background:#eef6f0;border-color:#d6e8db;color:#4f775f}
.v54-seat-root .v30-room-health.warn{background:#fff4e2;border-color:#edd9b8;color:#946b2b}
.v54-seat-root .v30-save-state::before{content:"";width:6px;height:6px;border-radius:50%;background:#7fa080}
.v54-seat-root .v30-save-state.saving::before{background:#c7984f;animation:v30Pulse .9s infinite}
@keyframes v30Pulse{50%{opacity:.35}}

.v54-seat-root .room-canvas.snap-grid::before{
  background:
    linear-gradient(rgba(255,255,255,.78),rgba(255,255,255,.24)),
    linear-gradient(rgba(185,155,103,.08) 1px,transparent 1px),
    linear-gradient(90deg,rgba(185,155,103,.08) 1px,transparent 1px),
    linear-gradient(180deg,#f8f3ea,#f0e8db)!important;
  background-size:auto,20px 20px,20px 20px,auto!important;
}

/* Keep controls upright; rotate only the physical table visual. */
.v54-seat-root .table-visual{
  position:absolute;inset:0;transform:rotate(var(--table-rotation,0deg));transform-origin:50% 50%;
  transition:transform .16s ease
}
.v54-seat-root .table-node.direct-moving .table-visual{transition:none}
.v54-seat-root .table-rotate-btn{
  position:absolute;left:-11px;top:-11px;z-index:11;width:30px;height:30px;border:1px solid #d8ccbd;
  border-radius:999px;background:#fff;color:#614d32;display:grid;place-items:center;font-size:14px;font-weight:900;
  box-shadow:0 9px 18px rgba(0,0,0,.12);touch-action:manipulation
}
.v54-seat-root .table-rotate-btn:hover{background:#171717;color:#fff;border-color:#171717}
.v54-seat-root .table-node.layout-conflict .table-core{outline:4px solid rgba(184,95,95,.23)!important;border-color:#b85f5f!important}
.v54-seat-root .table-node.layout-conflict .table-status{background:#b85f5f!important;color:#fff!important}

.v54-seat-root .seat-marker{
  position:absolute;z-index:9;width:25px;height:25px;transform:translate(-50%,-50%) rotate(var(--seat-counter,0deg));
  border:1px solid #cfc4b5;border-radius:999px;background:#fff;color:#817668;display:grid;place-items:center;
  padding:0;font:800 8px/1 Inter,Arial,sans-serif;box-shadow:0 5px 12px rgba(31,25,18,.10);cursor:pointer
}
.v54-seat-root .seat-marker.occupied{background:#171717;color:#fff;border-color:#171717}
.v54-seat-root .seat-marker.child{background:#dce9df;color:#416a50;border-color:#bdd1c2}
.v54-seat-root .seat-marker:hover{z-index:13;transform:translate(-50%,-50%) rotate(var(--seat-counter,0deg)) scale(1.13)}
.v54-seat-root .seat-marker::after{
  content:attr(data-seat-label);position:absolute;left:50%;top:calc(100% + 4px);transform:translateX(-50%);
  min-width:max-content;padding:3px 5px;border-radius:6px;background:#171717;color:#fff;font-size:7px;font-weight:750;
  opacity:0;pointer-events:none;transition:.15s
}
.v54-seat-root .seat-marker:hover::after{opacity:1}
.v54-seat-root .table-node.type-rect .seat-marker,
.v54-seat-root .table-node.type-special .seat-marker{border-radius:8px}

.v54-seat-root .room-object{transform:rotate(var(--room-rotation,0deg))!important;transform-origin:50% 50%!important}
.v54-seat-root .room-object.room-layout-conflict{outline:4px solid rgba(184,95,95,.25)!important;box-shadow:0 0 0 1px #b85f5f,0 18px 36px rgba(184,95,95,.13)!important}
.v54-seat-root .room-object-rotate{
  position:absolute;left:-12px;top:-12px;z-index:8;width:29px;height:29px;border:1px solid #d8ccbd;border-radius:999px;
  background:#fff;color:#614d32;display:grid;place-items:center;font-size:13px;font-weight:900;box-shadow:0 8px 16px rgba(0,0,0,.10)
}
.v54-seat-root .room-object-rotate:hover{background:#171717;color:#fff;border-color:#171717}
.v54-seat-root .room-object-remove{transform:rotate(var(--room-counter,0deg))!important}
.v54-seat-root .room-object-rotate{transform:rotate(var(--room-counter,0deg))!important}
.v54-seat-root .room-object .room-object-move{transform:translateX(-50%) rotate(var(--room-counter,0deg))!important}

.v54-seat-root .v30-space-card{
  border:1px solid #e5ddd2;border-radius:14px;background:#fff;padding:12px;margin-bottom:9px
}
.v54-seat-root .v30-space-top{display:flex;align-items:flex-start;justify-content:space-between;gap:10px}
.v54-seat-root .v30-space-copy b,
.v54-seat-root .v30-space-copy span{display:block}.v54-seat-root .v30-space-copy b{font-size:12px}.v54-seat-root .v30-space-copy span{margin-top:3px;color:#81786f;font-size:9px}
.v54-seat-root .v30-space-actions{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
.v54-seat-root .v30-space-actions button{min-height:32px;border:1px solid #dfd6ca;border-radius:8px;background:#fff;padding:6px 9px;font-size:9px;font-weight:850}
.v54-seat-root .v30-space-actions button.active{background:#171717;color:#fff;border-color:#171717}

.v54-seat-root .v30-seat-sheet{z-index:151}
.v54-seat-root .v30-seat-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:7px;margin-top:12px}
.v54-seat-root .v30-seat-choice{
  min-height:58px;border:1px solid #e1d8cd;border-radius:11px;background:#fff;padding:8px;text-align:left
}
.v54-seat-root .v30-seat-choice b,
.v54-seat-root .v30-seat-choice span{display:block}.v54-seat-root .v30-seat-choice b{font-size:11px}.v54-seat-root .v30-seat-choice span{margin-top:3px;color:#857b71;font-size:8px}
.v54-seat-root .v30-seat-choice.current{background:#171717;color:#fff;border-color:#171717}
.v54-seat-root .v30-seat-choice.current span{color:#d7d0c7}.v54-seat-root .v30-seat-choice.blocked{opacity:.42;cursor:not-allowed}
.v54-seat-root .v30-seat-pill{
  display:inline-flex;align-items:center;min-height:25px;padding:4px 7px;border-radius:999px;background:#f3eee7;
  color:#765f42;font-size:8px;font-weight:900;white-space:nowrap
}
.v54-seat-root .assigned-person{grid-template-columns:40px minmax(0,1fr) auto!important}
.v54-seat-root .v30-assigned-actions{display:flex;gap:5px;align-items:center;flex-wrap:wrap;justify-content:flex-end}
.v54-seat-root .v30-assigned-actions button{min-height:31px;border:1px solid #ddd4c9;border-radius:8px;background:#fff;padding:6px 8px;font-size:9px;font-weight:850}

.v54-seat-root .v30-rotation-row{display:grid;grid-template-columns:1fr auto;gap:10px;align-items:center}
.v54-seat-root .v30-rotation-value{min-width:54px;text-align:center;font-size:11px;font-weight:900;padding:7px;border-radius:8px;background:#f4f0ea}

@media (max-width:760px){.v54-seat-root .seat-marker{width:28px;height:28px;font-size:8px}.v54-seat-root .table-rotate-btn,
.v54-seat-root .room-object-rotate{width:34px;height:34px}.v54-seat-root .v30-seat-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.v54-seat-root .assigned-person{grid-template-columns:40px minmax(0,1fr)!important}.v54-seat-root .v30-assigned-actions{grid-column:1/-1;justify-content:stretch}.v54-seat-root .v30-assigned-actions button{flex:1;min-height:40px}}


/* V31 — stronger room-object rotation affordance */
.v54-seat-root .room-object-rotate{
  display:grid!important;
  width:34px!important;height:34px!important;
  left:-15px!important;top:-15px!important;
  background:#171717!important;color:#fff!important;border-color:#171717!important;
  box-shadow:0 10px 22px rgba(0,0,0,.18)!important;
  z-index:14!important;
}
.v54-seat-root .room-object-rotate::after{
  content:attr(data-angle);
  position:absolute;left:50%;top:calc(100% + 4px);transform:translateX(-50%);
  min-width:max-content;padding:3px 6px;border-radius:999px;background:#fff;color:#6d6258;
  border:1px solid #e0d7cc;font-size:8px;font-weight:900;box-shadow:0 5px 12px rgba(0,0,0,.08)
}
.v54-seat-root .room-object[data-room-object="bar"] .room-object-rotate,
.v54-seat-root .room-object[data-room-object="stage"] .room-object-rotate,
.v54-seat-root .room-object[data-room-object="entrance"] .room-object-rotate{
  width:38px!important;height:38px!important;font-size:16px!important
}
.v54-seat-root #seatingSidebarPublishState[data-published="false"]{color:#d2b98a}
.v54-seat-root #seatingSidebarPublishState[data-published="true"]{color:#d7eadc}


.v54-seat-root .v32-position-editor{
  margin-top:10px;padding:10px;border:1px solid #e5ddd2;border-radius:12px;background:#faf8f5
}
.v54-seat-root .v32-position-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}
.v54-seat-root .v32-position-grid label{display:block}
.v54-seat-root .v32-position-grid label span{display:block;margin-bottom:4px;color:#81786f;font-size:8px;font-weight:900;letter-spacing:.06em}
.v54-seat-root .v32-position-grid input{
  width:100%;min-height:37px;border:1px solid #ddd3c7;border-radius:8px;background:#fff;padding:7px 8px;font-size:11px;font-weight:800
}
.v54-seat-root .v32-nudge-pad{
  margin-top:8px;display:grid;grid-template-columns:repeat(3,38px);grid-template-rows:repeat(2,34px);gap:5px;justify-content:center
}
.v54-seat-root .v32-nudge-pad button{
  min-height:34px;border:1px solid #ddd3c7;border-radius:8px;background:#fff;font-size:14px;font-weight:900
}
.v54-seat-root .v32-nudge-pad .up{grid-column:2}.v54-seat-root .v32-nudge-pad .left{grid-column:1}.v54-seat-root .v32-nudge-pad .down{grid-column:2}.v54-seat-root .v32-nudge-pad .right{grid-column:3}
.v54-seat-root .v32-room-dragging{z-index:120!important;outline:4px solid rgba(185,155,103,.27)!important}
.v54-seat-root .v32-room-help{
  margin-top:8px;padding:8px 9px;border-radius:9px;background:#f5efe6;color:#74695d;font-size:9px;line-height:1.45
}
@media (max-width:760px){.v54-seat-root .v32-position-grid{grid-template-columns:1fr 1fr}.v54-seat-root .v32-nudge-pad{grid-template-columns:repeat(3,44px);grid-template-rows:repeat(2,40px)}.v54-seat-root .v32-nudge-pad button{min-height:40px}}


/* V33 — explicit controls for every room object */
.v54-seat-root .room-object>.room-object-move,
.v54-seat-root .room-object>.room-object-rotate{display:none!important}
.v54-seat-root .v33-room-toolbar{
  position:absolute;z-index:30;left:50%;top:-43px;display:flex;align-items:center;gap:5px;
  transform:translateX(-50%) rotate(var(--room-counter,0deg))!important;transform-origin:center;
  white-space:nowrap;pointer-events:auto
}
.v54-seat-root .v33-room-toolbar button{
  height:34px;border:1px solid #d8ccbd;background:#fff;color:#171717;box-shadow:0 8px 18px rgba(0,0,0,.10);
  font:900 11px/1 Inter,Arial,sans-serif;touch-action:none
}
.v54-seat-root .v33-room-toolbar .v33-rotate{width:34px;border-radius:999px;font-size:15px}
.v54-seat-root .v33-room-toolbar .v33-drag{min-width:82px;border-radius:999px;padding:0 12px;cursor:grab;color:#6b5537}
.v54-seat-root .v33-room-toolbar .v33-drag:active{cursor:grabbing;background:#171717;color:#fff;border-color:#171717}
.v54-seat-root .v33-room-toolbar .v33-angle{min-width:39px;text-align:center;padding:6px 7px;border-radius:999px;background:#171717;color:#fff;font-size:8px;font-weight:900;box-shadow:0 7px 14px rgba(0,0,0,.12)}
.v54-seat-root .room-object.v33-dragging{z-index:140!important;outline:4px solid rgba(185,155,103,.28)!important;box-shadow:0 22px 48px rgba(0,0,0,.16)!important}
.v54-seat-root .room-object[data-room-object="bar"] .v33-room-toolbar,
.v54-seat-root .room-object[data-room-object="stage"] .v33-room-toolbar,
.v54-seat-root .room-object[data-room-object="entrance"] .v33-room-toolbar{top:-47px}
@media (max-width:760px){.v54-seat-root .v33-room-toolbar{top:-46px;gap:4px}.v54-seat-root .v33-room-toolbar button{height:38px}.v54-seat-root .v33-room-toolbar .v33-rotate{width:38px;font-size:17px}.v54-seat-root .v33-room-toolbar .v33-drag{min-width:90px;font-size:10px}.v54-seat-root .v33-room-toolbar .v33-angle{font-size:8px}}


/* V34 — mobile seating: clean by default, controls on selection */
@media (max-width:760px){.v54-seat-root .room-shell,
.v54-seat-root .room-card{border-radius:22px!important}.v54-seat-root .room-canvas{border-radius:20px!important}.v54-seat-root .room-product-hint{
    font-size:9px!important;
    line-height:1.45!important;
    gap:5px!important;
  }/* Room objects: controls only for the selected item. */.v54-seat-root .room-object .v33-room-toolbar{
    opacity:0!important;
    visibility:hidden!important;
    pointer-events:none!important;
    transition:opacity .15s ease,visibility .15s ease!important;
  }.v54-seat-root .room-object.v34-selected-room .v33-room-toolbar{
    opacity:1!important;
    visibility:visible!important;
    pointer-events:auto!important;
  }.v54-seat-root .room-object .room-object-remove{
    opacity:0!important;
    pointer-events:none!important;
    transition:opacity .15s ease!important;
  }.v54-seat-root .room-object.v34-selected-room .room-object-remove{
    opacity:1!important;
    pointer-events:auto!important;
  }.v54-seat-root .room-object.v34-selected-room{
    outline:3px solid rgba(185,155,103,.20)!important;
    box-shadow:0 13px 26px rgba(42,32,20,.10)!important;
    z-index:80!important;
  }/* Tables: keep the useful seats visible, hide edit chrome until tapped. */.v54-seat-root .table-node .table-move-grip,
.v54-seat-root .table-node .table-rotate-btn,
.v54-seat-root .table-node .table-quick-remove{
    opacity:0!important;
    visibility:hidden!important;
    pointer-events:none!important;
    transition:opacity .15s ease,visibility .15s ease!important;
  }.v54-seat-root .table-node.v34-selected-table .table-move-grip,
.v54-seat-root .table-node.v34-selected-table .table-rotate-btn,
.v54-seat-root .table-node.v34-selected-table .table-quick-remove{
    opacity:1!important;
    visibility:visible!important;
    pointer-events:auto!important;
  }.v54-seat-root .table-node.v34-selected-table{
    z-index:90!important;
  }.v54-seat-root .table-node .table-status{
    transform:scale(.90);
    transform-origin:center;
  }/* Bottom dock becomes calmer and easier to tap. */.v54-seat-root .room-quick-dock{
    left:10px!important;
    right:10px!important;
    bottom:max(10px,env(safe-area-inset-bottom))!important;
    width:auto!important;
    padding:6px!important;
    gap:3px!important;
    border-radius:21px!important;
    box-shadow:0 12px 32px rgba(28,22,16,.18)!important;
  }.v54-seat-root .room-tool-btn{
    min-width:0!important;
    min-height:54px!important;
    padding:7px 5px!important;
    border-radius:15px!important;
  }.v54-seat-root .room-tool-btn .tool-icon{font-size:19px!important}.v54-seat-root .room-tool-btn .tool-label{font-size:8px!important;letter-spacing:0!important}.v54-seat-root .room-zoom-controls{
    right:10px!important;
    bottom:92px!important;
    border-radius:18px!important;
    padding:5px!important;
    gap:4px!important;
  }.v54-seat-root .room-zoom-controls button{
    width:44px!important;
    height:44px!important;
    border-radius:13px!important;
  }.v54-seat-root .fullscreen-room-header{
    padding-left:13px!important;
    padding-right:13px!important;
  }.v54-seat-root .fullscreen-title-row b{font-size:24px!important}.v54-seat-root .fullscreen-title-row span{font-size:9px!important}}


@media (max-width:760px){.v54-seat-root #roomCanvas .table-node,
.v54-seat-root #roomCanvas .room-object{will-change:left,top}.v54-seat-root #roomCanvas .table-node.direct-moving,
.v54-seat-root #roomCanvas .room-object.v33-dragging,
.v54-seat-root #roomCanvas .room-object.v32-room-dragging{
    transition:none!important;box-shadow:none!important;filter:none!important
  }.v54-seat-root #roomCanvas .table-node.direct-moving *,
.v54-seat-root #roomCanvas .room-object.v33-dragging *{transition:none!important;backdrop-filter:none!important}}


@media (min-width:961px){.v54-seat-root.v49-global-desktop-nav .sidebar#sidebar,
.v54-seat-root.v49-global-desktop-nav > .sidebar,
.v54-seat-root.v49-global-desktop-nav .app > .sidebar{display:none!important}.v54-seat-root.v49-global-desktop-nav .app{grid-template-columns:minmax(0,1fr)!important}.v54-seat-root.v49-global-desktop-nav .topbar{grid-column:1!important}.v54-seat-root.v49-global-desktop-nav .main{grid-column:1!important;min-width:0!important}.v54-seat-root.v49-global-desktop-nav .content{min-width:0!important}}

.v54-seat-root{display:block;width:100%;min-width:0;background:var(--page,#f2efea);color:var(--ink,#171717);font-family:Inter,Arial,sans-serif;font-size:16px;line-height:1.5;isolation:isolate}
.v54-seat-root .app{display:block!important;min-height:0!important;height:auto!important;width:100%!important;background:transparent!important}
.v54-seat-root .main{display:block!important;grid-column:auto!important;grid-row:auto!important;width:100%!important;min-width:0!important;padding:28px!important}
.v54-seat-root .sidebar,.v54-seat-root .mobile-header,.v54-seat-root .topbar{display:none!important}
.v54-seat-root .workspace{grid-template-columns:340px minmax(0,1fr)!important}
.v54-seat-root .room-panel.fullscreen{position:fixed!important;inset:0!important;z-index:50000!important;width:100vw!important;height:100dvh!important;margin:0!important;padding:0!important;border:0!important;border-radius:0!important;background:#f4f0e9!important}
.v54-seat-root .room-panel.fullscreen .room-scroll{height:calc(100dvh - 82px)!important;margin:0!important;border-radius:0!important}
.v54-seat-root .room-panel.fullscreen .room-fullscreen-head{display:flex!important}
.v54-seat-root .room-panel.fullscreen .room-quick-dock{display:flex!important}
.v54-seat-root .room-panel.fullscreen .room-zoom-controls{display:flex!important}
.v54-seat-root .room-panel.fullscreen .room-toolbar{display:none!important}
.v54-seat-root .v54-react-backdrop{position:fixed;inset:0;z-index:60000;background:rgba(17,16,14,.48);display:flex;align-items:flex-end;justify-content:center}
.v54-seat-root .v54-react-backdrop.center{align-items:center;padding:18px}
.v54-seat-root .v54-react-sheet{width:min(640px,100%);max-height:88dvh;overflow:auto;background:#fffdf9;border:1px solid #e1d8cd;border-radius:24px 24px 0 0;padding:20px;box-shadow:0 -18px 60px rgba(20,17,14,.2)}
.v54-seat-root .v54-react-backdrop.center .v54-react-sheet{border-radius:24px}
.v54-seat-root .v54-seat-position-sheet{z-index:61000}
.v54-seat-root .v54-react-drawer-backdrop{position:fixed;inset:0;z-index:54500;background:rgba(17,16,14,.32)}
@media(max-width:1180px){.v54-seat-root .workspace{grid-template-columns:310px minmax(0,1fr)!important}.v54-seat-root .main{padding:22px!important}}
@media(max-width:960px){.v54-seat-root .main{padding:18px 16px 32px!important}.v54-seat-root .workspace{display:block!important}.v54-seat-root .guest-panel{position:relative!important;top:auto!important;max-height:none!important;margin-bottom:13px!important}.v54-seat-root .room-panel{display:block!important}.v54-seat-root .hero{display:block!important}.v54-seat-root .hero-actions{justify-content:flex-start!important;margin-top:14px!important}.v54-seat-root .stats{grid-template-columns:repeat(2,minmax(0,1fr))!important}.v54-seat-root .room-scroll{max-width:100%!important}.v54-seat-root .room-panel.fullscreen{z-index:50000!important}}
@media(max-width:520px){.v54-seat-root .main{padding:16px 13px 26px!important}.v54-seat-root .guest-panel{padding:16px!important}.v54-seat-root .room-panel{padding:14px!important}.v54-seat-root .v54-react-sheet{padding:17px 15px}.v54-seat-root .drawer{width:100%!important}}

/* 9C.2C — mobile micro-fidelity: preserve the actual V54 phone layout.
   At <=430px the hero actions are one-column in V54. The earlier React bridge
   accidentally forced them back to two columns. */
@media(max-width:430px){
  .v54-seat-root .hero-actions{grid-template-columns:1fr!important;gap:9px!important}
  .v54-seat-root .hero-actions .btn.primary{grid-column:auto!important}
  .v54-seat-root .hero-actions .btn{width:100%!important;min-height:50px!important;justify-content:center!important}
}

/* React inline icons must obey the same Lucide sizing rules as the V54 HTML. */
.v54-seat-root .btn > svg.lucide{width:17px!important;height:17px!important;min-width:17px!important;flex:0 0 17px!important;margin:0!important}
.v54-seat-root .hero-actions .btn > svg.lucide{width:17px!important;height:17px!important;min-width:17px!important;flex:0 0 17px!important}
.v54-seat-root .search-wrap svg.lucide{width:16px!important;height:16px!important}

/* Small-phone rhythm from V54: cards remain two columns after the later V54
   product-polish override, while actions stay one-column. */
@media(max-width:390px){
  .v54-seat-root .main{padding-left:13px!important;padding-right:13px!important}
  .v54-seat-root .stats{grid-template-columns:1fr 1fr!important;gap:10px!important}
  .v54-seat-root .stat{min-height:118px!important;padding:14px!important}
}


/* =========================================================
   9C.2D — V54 interaction fidelity / desktop shell bridge
   ========================================================= */

/* The original V54 seating module lived inside the dashboard iframe, so its
   fixed sheets started AFTER the global menu. In the real Next.js shell the
   menu is a sibling, therefore fixed sheets must be offset on desktop. */
@media (min-width:961px){
  .v54-seat-root:not(.room-fullscreen-open) .sheet{
    left:252px!important;
    right:0!important;
  }
  .v54-seat-root:not(.room-fullscreen-open) .overlay{
    left:252px!important;
  }
}

/* Fullscreen itself is intentionally above the application shell (50000).
   Every transient seating surface must therefore sit ABOVE fullscreen. */
.v54-seat-root .fullscreen-guests-backdrop{
  z-index:52300!important;
}
.v54-seat-root.room-fullscreen-open .overlay{
  left:0!important;
  z-index:52100!important;
}
.v54-seat-root.room-fullscreen-open .sheet{
  left:0!important;
  right:0!important;
  z-index:52200!important;
  box-shadow:0 -30px 90px rgba(0,0,0,.30)!important;
}
.v54-seat-root.room-fullscreen-open .drawer{
  z-index:52200!important;
}
.v54-seat-root.room-fullscreen-open .drawer-actions{
  z-index:52201!important;
}
.v54-seat-root.room-fullscreen-open .modal{
  z-index:52400!important;
}
.v54-seat-root.room-fullscreen-open .toast{
  z-index:52500!important;
}

/* Keep V54's tray crisp on desktop and make the main action unambiguous. */
.v54-seat-root .fullscreen-guest-card .fullscreen-seat-btn{
  display:flex!important;
  align-items:center!important;
  justify-content:center!important;
}

/* Dragging is frame-throttled in React; remove decorative transitions while
   the pointer is active so the canvas follows the hand instead of easing. */
.v54-seat-root .table-node:has(.table-move-grip:active),
.v54-seat-root .room-object:has(.v33-drag:active){
  transition:none!important;
}


/* =========================================================
   9C.2E — desktop popups / fullscreen overlay bridge / mobile drag zones
   ========================================================= */

/* Assignment gets its own real modal surface. This avoids the V54 iframe-era
   bottom sheet geometry on desktop, while preserving a bottom sheet on phone. */
.v54-seat-root .assignment-backdrop,
.v54-seat-root .rsvp-details-backdrop{
  position:fixed;
  inset:0;
  display:none;
  align-items:center;
  justify-content:center;
  padding:20px;
  background:rgba(16,14,12,.46);
  z-index:53200;
}
.v54-seat-root .assignment-backdrop.show,
.v54-seat-root .rsvp-details-backdrop.show{display:flex}
.v54-seat-root .assignment-popup,
.v54-seat-root .rsvp-details-popup{
  width:min(620px,calc(100vw - 36px));
  max-height:min(84dvh,780px);
  overflow:auto;
  border:1px solid #ded4c7;
  border-radius:24px;
  background:#fffdf9;
  box-shadow:0 30px 90px rgba(27,22,17,.24);
  padding:20px;
}
.v54-seat-root .assignment-handle{display:none}
.v54-seat-root .assignment-head,
.v54-seat-root .rsvp-details-head{
  display:flex;
  align-items:flex-start;
  justify-content:space-between;
  gap:16px;
  padding-bottom:14px;
  border-bottom:1px solid #ebe3d9;
}
.v54-seat-root .assignment-head>div,
.v54-seat-root .rsvp-details-head>div{min-width:0}
.v54-seat-root .assignment-head>div>span,
.v54-seat-root .rsvp-details-head>div>span{
  display:block;
  color:#947344;
  font-size:10px;
  font-weight:900;
  letter-spacing:.12em;
}
.v54-seat-root .assignment-head h3,
.v54-seat-root .rsvp-details-head h3{
  margin:4px 0 0;
  font:600 34px/1.02 "Cormorant Garamond",Georgia,serif;
  color:#1e1a17;
}
.v54-seat-root .assignment-head p,
.v54-seat-root .rsvp-details-head p{
  margin:7px 0 0;
  color:#756d64;
  font-size:13px;
  line-height:1.5;
}
.v54-seat-root .assignment-table-options{
  margin-top:14px;
  grid-template-columns:repeat(2,minmax(0,1fr));
}
.v54-seat-root .assignment-table-options .table-option{min-height:88px}
.v54-seat-root .assignment-empty{
  margin-top:14px;
  padding:14px;
  border:1px solid #e4dacd;
  border-radius:14px;
  background:#faf6f0;
}
.v54-seat-root .assignment-empty b,
.v54-seat-root .assignment-empty span{display:block}
.v54-seat-root .assignment-empty b{font-size:14px}
.v54-seat-root .assignment-empty span{margin-top:3px;color:#7d7369;font-size:12px}
.v54-seat-root .assignment-footer{
  display:flex;
  justify-content:flex-end;
  gap:8px;
  margin-top:14px;
  padding-top:13px;
  border-top:1px solid #eee6dc;
}
.v54-seat-root .assignment-footer .btn{min-width:130px}

/* RSVP details popup */
.v54-seat-root .rsvp-details-popup{width:min(680px,calc(100vw - 36px));z-index:53300}
.v54-seat-root .rsvp-details-summary{
  display:grid;
  grid-template-columns:repeat(3,minmax(0,1fr));
  gap:9px;
  margin-top:14px;
}
.v54-seat-root .rsvp-details-summary>div{
  padding:12px 13px;
  border:1px solid #e4dbd0;
  border-radius:13px;
  background:#faf7f2;
}
.v54-seat-root .rsvp-details-summary span,
.v54-seat-root .rsvp-details-summary b{display:block}
.v54-seat-root .rsvp-details-summary span{color:#81776d;font-size:10px;font-weight:800}
.v54-seat-root .rsvp-details-summary b{margin-top:4px;font-size:24px;line-height:1}
.v54-seat-root .rsvp-details-list{
  display:grid;
  gap:8px;
  margin-top:12px;
}
.v54-seat-root .rsvp-details-list>article{
  padding:12px;
  border:1px solid #e6ddd2;
  border-radius:14px;
  background:#fff;
}
.v54-seat-root .rsvp-person-top{
  display:flex;
  align-items:flex-start;
  justify-content:space-between;
  gap:10px;
}
.v54-seat-root .rsvp-person-top>div b,
.v54-seat-root .rsvp-person-top>div span{display:block}
.v54-seat-root .rsvp-person-top>div b{font-size:14px}
.v54-seat-root .rsvp-person-top>div span{margin-top:2px;color:#81776d;font-size:11px}
.v54-seat-root .rsvp-person-top em{
  flex:none;
  padding:5px 8px;
  border-radius:999px;
  font-style:normal;
  font-size:9px;
  font-weight:900;
}
.v54-seat-root .rsvp-person-top em.seated{background:#edf5ef;color:#557763}
.v54-seat-root .rsvp-person-top em.unseated{background:#fbf0dd;color:#8d672d}
.v54-seat-root .rsvp-person-meta{
  display:grid;
  grid-template-columns:1fr 1fr;
  gap:8px;
  margin-top:9px;
}
.v54-seat-root .rsvp-person-meta>span{
  padding:8px 9px;
  border-radius:10px;
  background:#faf7f2;
}
.v54-seat-root .rsvp-person-meta small,
.v54-seat-root .rsvp-person-meta b{display:block}
.v54-seat-root .rsvp-person-meta small{color:#8a8076;font-size:9px;font-weight:800;text-transform:uppercase;letter-spacing:.05em}
.v54-seat-root .rsvp-person-meta b{margin-top:2px;font-size:11px}
.v54-seat-root .fullscreen-guest-actions{display:grid;grid-template-columns:.92fr 1.25fr;gap:7px;margin-top:10px}
.v54-seat-root .fullscreen-guest-actions .btn{width:100%;min-height:44px}

/* Fullscreen is z=50000. All sheets triggered from its dock/header must render
   above it immediately — not only after fullscreen closes. */
.v54-seat-root .room-spaces-backdrop,
.v54-seat-root .room-more-backdrop,
.v54-seat-root .fullscreen-guests-backdrop{
  z-index:53100!important;
}
.v54-seat-root.room-fullscreen-open .room-spaces-backdrop,
.v54-seat-root.room-fullscreen-open .room-more-backdrop,
.v54-seat-root.room-fullscreen-open .fullscreen-guests-backdrop{
  z-index:53100!important;
}
.v54-seat-root.room-fullscreen-open .assignment-backdrop{z-index:53200!important}
.v54-seat-root.room-fullscreen-open .rsvp-details-backdrop{z-index:53300!important}
.v54-seat-root.room-fullscreen-open .modal{z-index:53400!important}
.v54-seat-root.room-fullscreen-open .toast,
.v54-seat-root .toast{z-index:54000!important}

/* Desktop: legacy V54 sheets used to grow from the bottom of an iframe.
   In the real application, secondary move/seat sheets also behave as compact
   centered popups instead of covering the whole width. */
@media(min-width:961px){
  .v54-seat-root .sheet.open{
    left:50%!important;
    right:auto!important;
    top:50%!important;
    bottom:auto!important;
    width:min(620px,calc(100vw - 48px))!important;
    max-height:82dvh!important;
    overflow:auto!important;
    transform:translate(-50%,-50%)!important;
    border:1px solid #ded4c7!important;
    border-radius:24px!important;
    padding:20px!important;
    box-shadow:0 30px 90px rgba(27,22,17,.24)!important;
  }
  .v54-seat-root .sheet.open .sheet-handle{display:none!important}
  .v54-seat-root .sheet.open .table-options{grid-template-columns:repeat(2,minmax(0,1fr))!important}
  .v54-seat-root .overlay.show{left:0!important;right:0!important;z-index:53000!important;background:rgba(16,14,12,.42)!important}
}

/* Mobile assignment stays a true bottom sheet. */
@media(max-width:960px){
  .v54-seat-root .assignment-backdrop,
  .v54-seat-root .rsvp-details-backdrop{
    align-items:flex-end;
    padding:0;
  }
  .v54-seat-root .assignment-popup,
  .v54-seat-root .rsvp-details-popup{
    width:100%;
    max-width:none;
    max-height:min(88dvh,820px);
    border-left:0;
    border-right:0;
    border-bottom:0;
    border-radius:24px 24px 0 0;
    padding:16px 14px calc(16px + env(safe-area-inset-bottom));
  }
  .v54-seat-root .assignment-handle{
    display:block;
    width:58px;
    height:5px;
    margin:0 auto 11px;
    border-radius:99px;
    background:#d8d0c6;
  }
  .v54-seat-root .assignment-table-options{grid-template-columns:1fr}
  .v54-seat-root .assignment-head h3,
  .v54-seat-root .rsvp-details-head h3{font-size:30px}
  .v54-seat-root .rsvp-details-summary{grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
  .v54-seat-root .rsvp-details-summary>div{padding:10px}
  .v54-seat-root .rsvp-details-summary b{font-size:21px}
  .v54-seat-root .fullscreen-guest-actions{grid-template-columns:1fr 1fr}
}
@media(max-width:430px){
  .v54-seat-root .rsvp-details-summary{grid-template-columns:1fr 1fr}
  .v54-seat-root .rsvp-details-summary>div:last-child{grid-column:1/-1}
  .v54-seat-root .rsvp-person-meta{grid-template-columns:1fr}
}

/* V54 mobile drag affordance: a large thumb-friendly 145–150 px pill. Tables
   expose their existing drag grip; room objects get an equivalent dedicated
   grip while rotation remains in the selected-object toolbar. */
.v54-seat-root .room-object-mobile-drag{display:none}
@media(max-width:760px){
  .v54-seat-root .table-node .table-move-grip{
    opacity:1!important;
    visibility:visible!important;
    pointer-events:auto!important;
    width:150px!important;
    min-width:150px!important;
    max-width:150px!important;
    height:32px!important;
    min-height:32px!important;
    max-height:32px!important;
    left:50%!important;
    top:-18px!important;
    transform:translateX(-50%)!important;
    display:flex!important;
    align-items:center!important;
    justify-content:center!important;
    padding:0 14px!important;
    border-radius:999px!important;
    background:#171717!important;
    color:#fff!important;
    border:1px solid #171717!important;
    box-shadow:0 8px 18px rgba(0,0,0,.16)!important;
    font-size:0!important;
    touch-action:none!important;
    user-select:none!important;
  }
  .v54-seat-root .table-node .table-move-grip::after{
    content:"⠿  Mută"!important;
    display:block!important;
    color:#fff!important;
    font-size:12px!important;
    font-weight:900!important;
    line-height:1!important;
    letter-spacing:.02em!important;
  }
  .v54-seat-root .table-status{
    top:-52px!important;
    z-index:11!important;
  }
  .v54-seat-root .table-node.type-rect .table-status,
  .v54-seat-root .table-node.type-special .table-status{top:-52px!important}
  .v54-seat-root .room-object-mobile-drag{
    position:absolute;
    z-index:29;
    left:50%;
    top:-18px;
    width:150px;
    min-width:150px;
    height:32px;
    display:flex;
    align-items:center;
    justify-content:center;
    gap:7px;
    transform:translateX(-50%) rotate(var(--room-counter,0deg));
    transform-origin:center;
    border:1px solid #d4c6b3;
    border-radius:999px;
    background:rgba(255,253,249,.98);
    color:#4b4034;
    box-shadow:0 7px 17px rgba(0,0,0,.12);
    font:900 11px/1 Inter,Arial,sans-serif;
    touch-action:none;
    user-select:none;
  }
  .v54-seat-root .room-object-mobile-drag svg{width:15px!important;height:15px!important}
  .v54-seat-root .room-object.v34-selected-room .v33-room-toolbar{
    top:-59px!important;
    z-index:31!important;
  }
  .v54-seat-root .room-object-remove,
  .v54-seat-root .table-quick-remove{
    top:-17px!important;
    right:-22px!important;
  }
}
@media(max-width:430px){
  .v54-seat-root .table-node .table-move-grip,
  .v54-seat-root .room-object-mobile-drag{
    width:145px!important;
    min-width:145px!important;
    max-width:145px!important;
  }
}

/* =========================================================
   9C.3 — GLOBAL ICON MICRO-FIDELITY
   Iconurile X / more / icon-only stau geometric în centrul controlului.
   Nu schimbăm dimensiunea butonului; doar alinierea conținutului.
   ========================================================= */
.v54-seat-root .room-spaces-close,
.v54-seat-root .modal-close,
.v54-seat-root .close,
.v54-seat-root .fullscreen-close,
.v54-seat-root .fullscreen-more{
  display:inline-grid!important;
  place-items:center!important;
  align-items:center!important;
  justify-content:center!important;
  padding:0!important;
  line-height:0!important;
  text-align:center!important;
}
.v54-seat-root .room-spaces-close > svg.lucide,
.v54-seat-root .modal-close > svg.lucide,
.v54-seat-root .close > svg.lucide,
.v54-seat-root .fullscreen-close > svg.lucide,
.v54-seat-root .fullscreen-more > svg.lucide{
  display:block!important;
  position:static!important;
  inset:auto!important;
  margin:0!important;
  flex:none!important;
  vertical-align:middle!important;
}
.v54-seat-root .room-spaces-close > svg.lucide,
.v54-seat-root .modal-close > svg.lucide,
.v54-seat-root .close > svg.lucide{
  width:22px!important;
  height:22px!important;
}
@media(max-width:760px){
  .v54-seat-root .room-spaces-close > svg.lucide,
  .v54-seat-root .modal-close > svg.lucide,
  .v54-seat-root .close > svg.lucide{
    width:23px!important;
    height:23px!important;
  }
}

`;
