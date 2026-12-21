/* Draw & Guess · Major update · people: profiles, follow system, edit profile, Suggestions & talk to admin.
   follows/{me}/{uid} = {name,at}   followers/{uid}/{me} = {name,at}   users/{uid}/favs/{pid}   wall/{key} = admin's featured paintings
   suggestions/{id} = {from,fromName,text,type,lang,at,reply,repliedAt}   users/{uid}/sugs/{id} = true */
const X=window.DGX,D=X.D;
const {tx,ar,lvl,fmt,E,S,FR,popup,page,closeMj,eco,wireHelp}=X;
const {esc,r,get,set,update,remove,push,onValue,query,orderByChild,limitToLast,limitToFirst,equalTo,startAt,endAt,serverTimestamp,$}=D;
let FOL={},folOff=null;
X.following=()=>FOL;
const adminUid=()=>X.adminUidVal||null;
get(r('config/adminUid')).then(s=>{X.adminUidVal=s.val()}).catch(()=>{});
const isAdminId=id=>!!id&&id===adminUid();

const css=document.createElement('style');css.textContent=`
#prPg2 .scr{padding-top:0}
.prban{position:relative;margin:0 -16px;aspect-ratio:1/1;max-height:62vh;background:#dfe6ff center/cover no-repeat;overflow:hidden}
.prban .bntop{position:fixed;top:calc(10px + env(safe-area-inset-top));left:10px;right:10px;max-width:620px;margin:0 auto;display:flex;justify-content:space-between;z-index:40}
#prPg2[hidden] .bntop{display:none}
.prban .bntop.solid{top:0;left:0;right:0;max-width:none;padding:calc(8px + env(safe-area-inset-top)) 10px 8px;background:var(--bg,#fff);box-shadow:0 1px 0 var(--line,#e6e7eb);align-items:center}
.prban .bntop .bnname{display:none;font-weight:900;font-size:17px;color:var(--ink,#16171b)}.prban .bntop.solid .bnname{display:block}
.prban .bntop button{background:#000a;color:#fff;border:0;min-height:38px;border-radius:12px;padding:0 12px;font-weight:800}
.prban .bncr{position:absolute;bottom:10px;inset-inline-end:10px;background:#000a;color:#fff;border-radius:10px;padding:2px 8px;font-size:12px;font-weight:700;z-index:2}
.mjptop{display:flex;flex-direction:column;align-items:center;gap:4px;margin-top:-52px;position:relative;z-index:3;text-align:center}
.mjptop .avwrap{position:relative}
.mjptop .av{width:104px!important;height:104px!important;font-size:46px!important;border:4px solid #fff;box-shadow:0 2px 10px #0003}
.mjptop .plus{position:absolute;bottom:4px;inset-inline-end:2px;width:30px;height:30px;border-radius:50%;background:#2f5bff;color:#fff;border:3px solid #fff;font-size:18px;font-weight:900;line-height:20px;padding:0}
.mjpname{font-size:24px;font-weight:900}
.exclb{display:inline-block;background:linear-gradient(90deg,#ff7eb6,#ffd34d);color:#3a1030;border-radius:10px;padding:2px 10px;font-size:12px;font-weight:900;box-shadow:0 0 10px #ff7eb688}
.adminb{background:#7c3aed;color:#fff;border-radius:8px;padding:2px 9px;font-size:12px;font-weight:900}
.mjstats[hidden]{display:none!important}
.mjstats{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;text-align:center}
.mjstats div{background:var(--panel);border-radius:12px;padding:8px 2px}.mjstats b{display:block;font-size:18px}.mjstats small{font-size:11px;opacity:.8}
.prbtns{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:8px}.prbtns.small button{min-height:40px;font-size:15px}
.prbtns button{white-space:nowrap;display:flex;align-items:center;justify-content:center;gap:6px;padding:0 8px}
.prbtns .big{min-height:50px;font-size:17px}
.wsbar{display:flex;justify-content:space-between;align-items:center;border-radius:14px;padding:12px;background:linear-gradient(90deg,#fff3d6,#ffe2b0);font-weight:800;cursor:pointer;color:#3a2600}
.prlight{color:#16171b}.prlight .mjtabs button:not(.on){background:#f1f2f5;color:#16171b;border-color:#e3e5ea}.prlight .mjsub{color:#6b6e76}.prlight .mjstats div{background:#f1f2f5;color:#16171b}.prlight .mjstats small{color:#6b6e76}
.prlight .prbtns button:not(.pri):not(.on):not(.danger),.prlight .mjgrid .mjcard,.prlight .prbody button.qbtn{background:#f1f2f5;color:#16171b;border-color:#e3e5ea}
.prlight .mjcard{background:#fff;color:#16171b;border-color:#e3e5ea}.prlight .mjcard .t,.prlight .mjcard .row2>span:not([class*="tag"]):not([style*="color"]){color:#16171b}.prlight .mjcard small,.prlight .mjcard .sub{color:#6b6e76}
.arrbtn{background:#ffd34d;color:#2a2000;border:0;border-radius:14px;padding:9px 18px;font-weight:900;font-size:14px}
.arrbar{display:flex;align-items:center;justify-content:space-between;gap:8px;background:#2f5bff14;border-radius:14px;padding:8px 12px;margin:0 0 10px;font-size:13px;font-weight:800}.arrbar button{background:#2f5bff;color:#fff;border:0;border-radius:12px;padding:8px 16px;font-weight:900;flex:none}
.arrc{position:relative;touch-action:pan-y;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;transition:transform .15s}.arrc .mjcard{pointer-events:none}
.arrc.arrlift{transform:scale(1.06);z-index:5;box-shadow:0 10px 28px #0005;border-radius:16px;touch-action:none}.arrc.arrhl{outline:3px solid #ffd34d;outline-offset:2px;border-radius:16px}
.arrn{position:absolute;top:-6px;left:-6px;z-index:3;background:#16171b;color:#fff;border-radius:50%;width:26px;height:26px;display:grid;place-items:center;font-weight:900;font-size:13px}
.arrctl{display:flex;gap:5px;margin-top:6px}.arrctl button{flex:1;border:0;background:#f1f2f5;color:#16171b;border-radius:10px;padding:7px 0;font-weight:900;font-size:15px}.arrctl .f{flex:2;font-size:12px;background:#ffd34d;color:#2a2000}.arrctl button:disabled{opacity:.3}
.prdark .prbtns button:not(.pri):not(.on):not(.danger){background:#ffffff26;color:#fff;border-color:#ffffff33}
.prdark .mjcard{background:#ffffff14;color:#fff;border-color:#ffffff33}.prdark .mjcard .t,.prdark .mjcard .row2>span:not([class*="tag"]):not([style*="color"]){color:#fff}.prdark .mjtabs button:not(.on){background:#ffffff26;color:#fff;border-color:#ffffff33}
.prdark,.prdark .mjsub,.prdark .ltag{color:#fff}.prdark .mjstats div{background:#ffffff22}
.featured{position:absolute;top:4px;inset-inline-start:4px;background:#ffd34d;color:#3a2600;border-radius:8px;font-size:10px;font-weight:900;padding:1px 6px;z-index:2}
.bnview{position:fixed;inset:0;background:#000;z-index:400;display:flex;align-items:center;justify-content:center}
.bnview .img{width:100vmin;height:100vmin;background:center/contain no-repeat}
.bnview .x{position:absolute;top:14px;inset-inline-end:14px;background:#fff3;color:#fff;border:0;width:44px;height:44px;border-radius:50%;font-size:22px}
.bnview .cr{position:absolute;bottom:18px;left:0;right:0;text-align:center;color:#fff;font-weight:800}
.fsrow{display:flex;align-items:center;gap:10px;border:1px solid var(--line);border-radius:14px;padding:8px 10px}
.fsrow .grow{flex:1;min-width:0;display:flex;flex-direction:column;cursor:pointer}
.admcard{color:#1b1d24;display:flex;gap:12px;align-items:center;background:linear-gradient(135deg,#f3eaff,#e5d6ff);border-radius:16px;padding:12px;text-align:start}
.sugtypes{display:flex;gap:6px;flex-wrap:wrap}.sugtypes button{min-height:34px;border-radius:18px;padding:0 12px;font-size:13px}.sugtypes button.on{background:#2f5bff;color:#fff}
.edgrid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
.edgrid .mjit .pv{width:56px;height:56px}
.edgrid .mjit.sel{box-shadow:0 0 0 3px #2f5bff;position:relative}.edgrid .mjit.sel::after{content:'✓';position:absolute;top:4px;inset-inline-end:4px;background:#2f5bff;color:#fff;border-radius:50%;width:20px;height:20px;font-size:12px;font-weight:900;display:grid;place-items:center}
`;document.head.appendChild(css);

/* ---------- follows ---------- */
function watchFollows(){if(folOff)folOff();FOL={};if(!D.me)return;folOff=onValue(r('follows/'+D.me),s=>{FOL=s.val()||{};X.refreshOpen();liveFriends();X.followBtns&&X.followBtns()},()=>{})}
// the Friends page redraws itself when your follows or followers change
let lfT=0;function liveFriends(){clearTimeout(lfT);lfT=setTimeout(()=>{const p=$('folPg');if(p&&!p.hidden&&lastFl.own){const q=p.querySelector('[data-fsq]'),v=q?q.value:'';Promise.resolve(openFollows(flTab)).then(()=>{const q2=p.querySelector('[data-fsq]');if(q2&&v){q2.value=v;q2.oninput&&q2.oninput()}})}},200)}
async function follow(id,name){
  if(!D.okId(id)||id===D.me)return;if((D.myBlocks||{})[id]){D.toast(tx('You blocked this player.','إنت حاظر هذا اللاعب.'),true);return}
  const k=push(r('notifs/'+id)).key;
  try{await update(D.ref(D.db),{[`follows/${D.me}/${id}`]:{name:D.n15(name),at:serverTimestamp()},[`followers/${id}/${D.me}`]:{name:D.acct.name,at:serverTimestamp()},
    [`notifs/${id}/${k}`]:{type:'follow',from:D.me,fromName:D.acct.name,at:serverTimestamp()}});FOL[id]={name};D.toast('✓ '+tx('Following','تتابعه'))}catch(e){D.wErr(e)}
}
async function unfollow(id){try{await update(D.ref(D.db),{[`follows/${D.me}/${id}`]:null,[`followers/${id}/${D.me}`]:null});delete FOL[id]}catch(e){D.wErr(e)}}
async function removeFollower(id){try{await update(D.ref(D.db),{[`followers/${D.me}/${id}`]:null,[`follows/${id}/${D.me}`]:null})}catch(e){D.wErr(e)}}
X.follow=follow;X.unfollow=unfollow;

/* ---------- profile ---------- */
// ---- arrange the Showroom: arrows + hold and drag; order saved as drafts/{me}/{pid} = number (bigger = earlier) ----
async function saveOrder(order){const base=D.now(),o={};order.forEach((k,i)=>{if(k.startsWith('w:'))o[`wall/${k.slice(2)}/o`]=base-i;else o[`drafts/${D.me}/${k}`]=base-i});try{await update(r(),o)}catch(e){D.wErr&&D.wErr(e)}}
function wireArrange(grid,show){
  let order=[...grid.querySelectorAll('.arrc')].map(c=>c.dataset.ak);
  const renum=()=>{const cs=[...grid.querySelectorAll('.arrc')];order=cs.map(c=>c.dataset.ak);cs.forEach((c,i)=>{c.querySelector('.arrn').textContent=i+1;const b=c.querySelectorAll('[data-mv]');b[0].disabled=!i;b[1].disabled=!i;b[2].disabled=i===cs.length-1})};
  grid.querySelectorAll('[data-mv]').forEach(b=>b.onclick=e=>{e.stopPropagation();const c=b.closest('.arrc'),v=b.dataset.mv;
    if(v==='first')grid.insertBefore(c,grid.firstElementChild);else if(v==='-1'&&c.previousElementSibling)grid.insertBefore(c,c.previousElementSibling);else if(v==='1'&&c.nextElementSibling)grid.insertBefore(c.nextElementSibling,c);
    renum();c.classList.add('arrhl');setTimeout(()=>c.classList.remove('arrhl'),500);saveOrder(order)});
  // hold and drag
  let hold=null,drag=null,sc=null;
  const at=(x,y,skip)=>[...grid.querySelectorAll('.arrc')].find(k=>{if(k===skip)return false;const b=k.getBoundingClientRect();return x>=b.left&&x<=b.right&&y>=b.top&&y<=b.bottom});
  const scroller=()=>{let n=grid.parentElement;while(n&&n!==document.body){const st=getComputedStyle(n);if(/(auto|scroll)/.test(st.overflowY)&&n.scrollHeight>n.clientHeight)return n;n=n.parentElement}return document.scrollingElement};
  // moving a card in the page drops the finger "capture", so the drag listens on the whole window
  const move=e=>{if(!drag)return;e.preventDefault();const c=drag.c;
    const t=at(e.clientX,e.clientY,c);if(t){const cs=[...grid.children],a=cs.indexOf(c),b=cs.indexOf(t);grid.insertBefore(c,a<b?t.nextElementSibling:t);renum()}
    if(sc){const h=window.innerHeight;if(e.clientY<90)sc.scrollTop-=14;else if(e.clientY>h-90)sc.scrollTop+=14}};
  const end=()=>{if(hold){clearTimeout(hold);hold=null}if(drag){drag.c.classList.remove('arrlift');drag=null;window.removeEventListener('pointermove',move);renum();saveOrder(order)}};
  grid.querySelectorAll('.arrc').forEach(c=>{
    c.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;const x0=e.clientX,y0=e.clientY;
      const early=ev=>{if(hold&&Math.hypot(ev.clientX-x0,ev.clientY-y0)>10){clearTimeout(hold);hold=null}};c.addEventListener('pointermove',early);
      hold=setTimeout(()=>{hold=null;c.removeEventListener('pointermove',early);drag={c};c.classList.add('arrlift');try{navigator.vibrate&&navigator.vibrate(15)}catch(_){}sc=scroller();window.addEventListener('pointermove',move,{passive:false})},280)});
    c.addEventListener('contextmenu',e=>e.preventDefault());
  });
  window.addEventListener('pointerup',end);window.addEventListener('pointercancel',end);
  // stop the page scrolling while a card is lifted (iPhone)
  grid.addEventListener('touchmove',e=>{if(drag)e.preventDefault()},{passive:false});
}
let prId=null,prName='',prTab='show',oldPins=[],prArr=false;
async function openProfile(id,name){
  if(!D.okId(id))return;if(prId!==id){prTab='show';prArr=false}prId=id;prName=name||'';
  const me=id===D.me,adm=isAdminId(id)||(me&&D.isAdmin);
  let u={};try{u=(await get(r('users/'+id))).val()||{}}catch(e){}
  name=u.name||name||'?';prName=name;
  const prof=me?{...(u.prof||{}),...S.prof}:(u.prof||{}),st=u.stats||{},lv=D.levelOf(u.xp|0);
  let exclAv=false;try{const av=(await get(r('avatars/'+id))).val();const aid=av&&typeof av.a==='string'&&av.a.startsWith('d:')?av.a.slice(2):'';exclAv=!!(X.AVATARS2||[]).find(x=>x.id===aid&&x.excl)}catch(e){}
  const [fr,fo]=await Promise.all([get(r('followers/'+id)).then(s=>s.val()||{}).catch(()=>({})),get(r('follows/'+id)).then(s=>s.val()||{}).catch(()=>({}))]);
  const iFollow=!!FOL[id],followsMe=!!fr[D.me]===false&&!!(fo[D.me]);
  const bg=X.BGS.find(b=>b.id===prof.bg)||X.BGS[0],dark=bg.id==='starry'||bg.id==='night';
  const glow=lv>=100&&!adm;
  let h=`<div class="prban" data-ban><div class="bntop"><button data-back2>‹ ${esc(tx('Back','رجوع'))}</button>${me?`<button data-edit>✏️ ${esc(tx('Edit profile','تعديل الملف'))}</button>`:adm?'':`<button data-menu>⋯</button>`}</div><span class="bncr" data-bncr hidden></span></div>
   <div class="mjptop"><span class="avwrap">${D.avTag(id,name,'big')}</span>
   <div class="mjpname ${glow?'glowname':''}">${esc(name)}</div>
   ${exclAv?`<div><span class="exclb">✨ ${esc(tx('One of a kind avatar','أفاتار ما له مثيل'))}</span></div>`:''}
   ${adm?`<div><span class="adminb">ADMIN</span></div><div class="mjsub">${esc(tx("The game's maker 🎨","صانع اللعبة 🎨"))}</div>`:`<div><b>${esc(tx('Level','مستوى'))} ${lv}</b> · ${esc(D.titleOf?D.titleOf(lv):'')}</div>`}
   ${prof.bio?`<div class="mjsub" style="max-width:340px">${esc(D.maskBad(prof.bio))}</div>`:''}</div>
   ${adm&&!me?'<!--no stats on the admin profile-->':''}<div class="mjstats"${adm&&!me?' hidden':''}><div><b>${fmt(st.games|0)}</b><small>${esc(tx('Games','ألعاب'))}</small></div><div><b>${fmt(st.wins|0)}</b><small>${esc(tx('Wins','فوز'))}</small></div>
     <div data-fl="followers" style="cursor:pointer"><b>${fmt(Object.keys(fr).length)}</b><small>${esc(tx('Followers','متابعين'))}</small></div><div data-fl="following" style="cursor:pointer"><b>${fmt(Object.keys(fo).length)}</b><small>${esc(tx('Following','يتابع'))}</small></div></div>`;
  if(me&&!D.isAdmin)h+=X.walletHtml()+`<p class="mjsub" style="text-align:center">🔒 ${esc(tx('Only you can see your coins, supplies and frames','بس إنت تشوف كوينزك وأدواتك وبراويزك'))}</p><div class="wsbar" data-ws><span>🔨 ${esc(tx('Workshop','الورشة'))}</span><span>›</span></div>`;
  else if(me&&D.isAdmin)h+=`<div class="wsbar" data-ws><span>🔨 ${esc(tx('Workshop','الورشة'))} · ∞</span><span>›</span></div>`;
  if(!me){
    const giftOn=lvl()>=20||D.isAdmin;
    const fb=iFollow?`<button class="big" data-unfollow>✓ ${esc(tx('Following','أتابعه'))}</button>`:`<button class="pri big" data-follow>+ ${esc(tx('Follow','تابع'))}</button>`;
    if(adm)h+=`<div class="prbtns small">${fb.replace(/ big"/g,'"').replace('class="big"','class=""')}<button data-msg>💬 ${esc(tx('Message','رسالة'))}</button><button data-rep>🚩 ${esc(tx('Report','بلّغ'))}</button></div>`;
    else h+=`<div class="prbtns">${fb}<button class="big" data-msg>💬 ${esc(tx('Message','رسالة'))}</button>${adm?'':`<button class="big" data-gift style="${giftOn?'':'opacity:.55'}">${giftOn?'🎁':'🔒'} ${esc(tx('Gift','هدية'))}</button>`}</div>`;
  }
  // tabs: Favorites | Showroom
  const favs=Object.keys(me?S.favs||{}:(u.favs||{})).filter(D.okPid).slice(0,6);
  const dv=(await get(r('drafts/'+id)).catch(()=>null))?.val()||{};
  const show=Object.keys(dv).filter(D.okPid).sort((a,b)=>(+dv[b]||0)-(+dv[a]||0)); // the owner's chosen order (newest first by default)
  let wall=[];if(adm){try{const w=(await get(r('wall'))).val()||{};wall=Object.entries(w).filter(([k,v])=>v&&!v.arch&&D.okPid(v.pid)).sort((a,b)=>(+b[1].at||0)-(+a[1].at||0))}catch(e){}}
  const max=me?X.showroomMax():null;
  h+=`<div class="mjtabs" style="justify-content:center"><button data-pt="show" class="${prTab==='show'?'on':''}">🖼️ ${esc(tx('Showroom','المعرض'))} ${show.length+wall.length}${max?'/'+max:''}</button><button data-pt="fav" class="${prTab==='fav'?'on':''}">⭐ ${esc(tx('Favorites','المفضّلة'))} ${favs.length}/6</button></div>
    ${prTab==='show'&&!prArr?`<p class="mjsub" style="text-align:center">${esc(tx('A public gallery of paintings.','معرض عام للوحات.'))} <button class="help" data-help="showroom">?</button></p>`:''}
    ${prTab==='show'&&me&&(show.length+(adm?wall.length:0))>1&&!prArr?`<div style="display:flex;justify-content:center;margin:0 0 10px"><button class="arrbtn" data-arr>↕️ ${esc(tx('Arrange','رتّب'))}</button></div>`:''}
    ${prTab==='show'&&me&&prArr?`<div class="arrbar"><span>↕️ ${esc(tx('Hold and drag, or use the arrows','اضغط مطوّل واسحب، أو استخدم الأسهم'))}</span><button data-arrdone>✓ ${esc(tx('Done','تم'))}</button></div>`:''}
    <div class="mjgrid" data-pgrid>…</div>`;
  const el=page('prPg2',name,h);
  watchProfile(id);
  { // the top bar stays; once the banner scrolls away it gets a solid background and the player's name
    const bt=el.querySelector('.bntop'),bn=el.querySelector('.prban');
    if(bt&&!bt.querySelector('.bnname')){const n=document.createElement('span');n.className='bnname';n.textContent=D.n15(name);bt.firstElementChild.after(n)}
    const onS=()=>{if(!bt||!bn)return;bt.classList.toggle('solid',el.scrollTop>bn.offsetHeight-70)};el.onscroll=onS;onS();}
  el.classList.toggle('prdark',dark);el.classList.toggle('prlight',!dark);el.style.background=bg.css;
  const hd=el.querySelector('.mjhead');if(hd)hd.style.display='none';
  // banner
  const ban=el.querySelector('[data-ban]'),cr=el.querySelector('[data-bncr]');
  try{await D.paintBanner(ban,cr,prof.bn)}catch(e){}
  ban.style.backgroundSize='cover';
  ban.onclick=e=>{if(e.target.closest('button'))return;bannerView(ban.style.backgroundImage,cr&&!cr.hidden?cr.textContent:'')};
  // grid
  const grid=el.querySelector('[data-pgrid]');
  const showList=(adm?wall.map(([k,w])=>({ak:'w:'+k,pid:w.pid,wk:k,v:+w.o||+w.at||0})):[]).concat(show.map(k=>({ak:k,pid:k,v:+dv[k]||0}))).sort((a,b)=>b.v-a.v);
  let ids=prTab==='fav'?favs:show;
  const _lp=await Promise.all([...ids,...wall.map(w=>w[1].pid)].map(k=>X.loadP(k)));
  if(prTab==='fav')ids=ids.filter((k,i)=>{const q=_lp[i];return !q||!q.own||q.own===id}); // sold paintings leave Favorites straight away
  let cards=(await Promise.all(ids.map(k=>X.cardHtml(k)))).join('');
  if(prTab==='show'&&adm&&wall.length)cards=(await Promise.all(showList.map(async it=>{const c=await X.cardHtml(it.pid);if(!c||!it.wk)return c;return c.replace('<div class="pcwrap">',`<div class="pcwrap"><span class="featured">⭐ ${esc(tx('Featured','مميّزة'))}</span>`).replace('data-open=',`data-wk="${esc(it.wk)}" data-open=`)}))).join('');
  if(prTab==='fav'&&!favs.length){ // older pinned paintings (before the update)
    try{const a=(await get(r('art/'+id))).val()||{};const old=Object.values(a).filter(x=>x&&D.IMG_RE.test(x.img||'')).slice(0,6);oldPins=old;
      cards+=old.map((x,i)=>`<div class="mjcard" data-oldpin="${i}"><div class="pcwrap">${X.framed({img:x.img,fr:'wood'})}</div><span class="t">${esc(tx('Untitled','بدون اسم'))}</span><div class="row2"><span class="byn">${esc(D.n15(name||''))}</span></div></div>`).join('')}catch(e){}
  }
  if(prTab==='show'&&me&&prArr){ // arrange mode: numbered cards with arrows, hold-and-drag
    const L=showList;cards=(await Promise.all(L.map(async(it,i)=>{const c=await X.cardHtml(it.pid);if(!c)return '';return `<div class="arrc" data-ak="${esc(it.ak)}">${it.wk?`<span class="featured" style="position:absolute;top:-6px;right:-4px;z-index:3">⭐</span>`:''}<span class="arrn">${i+1}</span>${c.replace('data-open=','data-noopen=')}<div class="arrctl"><button data-mv="-1" ${i?'':'disabled'}>${D.ui==='ar'?'▶':'◀'}</button><button class="f" data-mv="first" ${i?'':'disabled'}>⭐ ${esc(tx('First','الأول'))}</button><button data-mv="1" ${i<L.length-1?'':'disabled'}>${D.ui==='ar'?'◀':'▶'}</button></div></div>`}))).join('');
  }
  grid.innerHTML=cards||`<p class="mjsub" style="grid-column:1/-1;text-align:center">${esc(prTab==='fav'?(me?tx('Open a painting in your Showroom and tap “Add to Favorites”.','افتح لوحة من معرضك واضغط “أضف للمفضّلة”.'):tx('No favorites yet.','ما في مفضّلة للحين.')):(me?D.T('noDrafts'):tx('Nothing here yet.','ما في شي هني للحين.')))}</p>`;
  grid.className=prTab==='fav'?'mjgrid':'grid2';
  X.wireCards(grid);
  if(prTab==='show'&&me&&prArr)wireArrange(grid,show);
  grid.querySelectorAll('[data-oldpin]').forEach(c=>c.onclick=()=>{const x=oldPins[+c.dataset.oldpin];if(x)popup(`<div style="display:flex;justify-content:center">${X.framed({img:x.img,fr:'wood'},260)}</div><p class="mjsub" style="text-align:center">${esc(tx('An older painting, pinned before the update.','لوحة قديمة، مثبّتة قبل التحديث.'))}</p>`,[{t:tx('Close','إغلاق'),pri:1}])});
  if(D.isAdmin&&me)grid.querySelectorAll('[data-wk]').forEach(c=>{c.addEventListener('contextmenu',e=>{e.preventDefault();X.wallMenu&&X.wallMenu(c.dataset.wk)})});
  D.avRefresh(id,true);
  // wiring
  const on=(s,f)=>el.querySelectorAll(s).forEach(b=>b.onclick=e=>{e.stopPropagation();f(b,e)});
  on('[data-back2]',()=>closeMj('prPg2'));
  on('[data-edit]',()=>openEdit());
  on('[data-arr]',()=>{prArr=true;openProfile(id,name)});on('[data-arrdone]',()=>{prArr=false;openProfile(id,name)});
  on('[data-ws]',()=>X.openWorkshop());
  on('[data-follow]',async b=>{b.disabled=true;b.classList.remove('pri');b.textContent='✓ '+tx('Following','أتابعه');FOL[id]={name};await follow(id,name);openProfile(id,name)});
  on('[data-unfollow]',()=>popup(`<h2>${esc(tx('Unfollow','إلغاء المتابعة'))} ${esc(D.n15(name))}?</h2>`,[{t:tx('Unfollow','إلغاء المتابعة'),danger:1,fn:async()=>{const b=el.querySelector('[data-unfollow]');if(b){b.disabled=true;b.classList.add('pri');b.textContent='+ '+tx('Follow','تابع')}delete FOL[id];await unfollow(id);openProfile(id,name)}},{t:tx('Cancel','إلغاء')}]));
  on('[data-rep]',()=>{closeMj('prPg2');D.openReport(id,name)});
  on('[data-msg]',()=>{if(adm)adminMsg();else{closeMj('prPg2');D.openDm(id,name)}});
  on('[data-gift]',()=>{if(lvl()>=20||D.isAdmin)X.openGift(id,name);else popup(`<div class="mjpop-ic">🔒</div><h2>${esc(tx('Gifting unlocks at Sketcher (level 20). Keep playing!','الإهداء ينفتح بلقب رسّام مشهور (مستوى ٢٠). كمّل لعب!'))}</h2>`,[{t:tx('OK','تمام'),pri:1}])});
  on('[data-menu]',()=>profMenu(id,name,iFollow,!!fr&&!!(fo&&fo[D.me])));
  on('[data-pt]',b=>{prTab=b.dataset.pt;openProfile(id,name)});
  on('[data-fl]',b=>openFollows(b.dataset.fl,id,name));
  if(me&&!D.isAdmin)X.paintWallet&&X.paintWallet();
  wireHelp(el);
}
// opening a profile from anywhere closes whatever is on top first, so pages never pile up
X.refreshProfile=()=>{const p=$('prPg2');if(p&&!p.hidden&&prId)openProfile(prId,prName)};
X.openProfile=(id,name)=>{
  if(!D.okId(id))return;
  document.querySelectorAll('.mjwrap').forEach(w=>w.remove());
  document.querySelectorAll('.mjpage').forEach(p=>{if(p.id!=='prPg2'&&!p.hidden)X.closeMj(p.id)});
  try{D.closePages&&D.closePages()}catch(e){}
  const c=$('card');if(c)c.hidden=true;
  return openProfile(id,name);
};
/* live refresh: while a profile is open, re-draw it when its Showroom or Favorites change */
let prWatch=null,prWatchId=null,prT=null;
function watchProfile(id){
  if(prWatchId===id)return;
  if(prWatch)prWatch.forEach(u=>{try{u()}catch(e){}});prWatch=null;prWatchId=id;
  const kick=()=>{clearTimeout(prT);prT=setTimeout(()=>{const el=$('prPg2');if(el&&!el.hidden&&prId===id)openProfile(id,prName);else stop()},250)};
  const stop=()=>{if(prWatch)prWatch.forEach(u=>{try{u()}catch(e){}});prWatch=null;prWatchId=null};
  const first={};const w=path=>onValue(r(path),()=>{if(!first[path]){first[path]=1;return}kick()},()=>{});
  try{prWatch=[w('drafts/'+id),w('users/'+id+'/favs'),w('art/'+id),w('users/'+id+'/prof'),w('avatars/'+id)]}catch(e){prWatch=null;prWatchId=null}
}
function profMenu(id,name,iFollow){
  get(r(`follows/${id}/${D.me}`)).then(s=>{const theyFollow=!!s.val();
    const btns=[];
    if(theyFollow)btns.push({t:tx('Remove follower','شيله من متابعيني'),fn:async()=>{await removeFollower(id);openProfile(id,name)}});
    btns.push({t:'🚩 '+tx('Report','بلّغ'),fn:()=>{closeMj('prPg2');D.openReport(id,name)}});
    const bl=(D.myBlocks||{})[id];
    btns.push({t:bl?tx('Unblock','إلغاء الحظر'):'⛔ '+tx('Block','احظر'),danger:!bl,fn:async()=>{if(bl){await remove(r(`blocks/${D.me}/${id}`)).catch(D.wErr)}else{D.blockUser(id,name);await update(D.ref(D.db),{[`follows/${D.me}/${id}`]:null,[`followers/${id}/${D.me}`]:null,[`followers/${D.me}/${id}`]:null,[`follows/${id}/${D.me}`]:null}).catch(()=>{})}setTimeout(()=>openProfile(id,name),400)}});
    btns.push({t:tx('Cancel','إلغاء')});
    popup(`<h2>${esc(D.n15(name))}</h2>`,btns,{sheet:1});
  });
}
function bannerView(bgi,credit){
  if(!bgi||bgi==='none')return;const w=document.createElement('div');w.className='bnview';
  w.innerHTML=`<div class="img"></div><button class="x">✕</button>${credit?`<div class="cr">${esc(credit)}</div>`:''}`;
  w.querySelector('.img').style.backgroundImage=bgi; // set directly: the picture link has quotes that broke the old way
  const x=w.querySelector('.x');w.onclick=e=>{if(e.target===x){w.remove();return}x.hidden=!x.hidden};document.body.appendChild(w);
}

/* ---------- Following / Followers page ---------- */
let flTab='following';
const lastFl={own:false};
async function openFollows(tab,id,name){
  id=id||D.me;name=name||D.acct.name;if(tab)flTab=tab;
  const own=id===D.me;lastFl.own=own;
  const h=`<div class="mjtabs" style="justify-content:center"><button data-ft="following" class="${flTab==='following'?'on':''}">${esc(tx('Following','أتابعهم'))}</button><button data-ft="followers" class="${flTab==='followers'?'on':''}">${esc(tx('Followers','المتابعين'))}</button></div>
    ${own?`<input class="mjinput" data-fsq placeholder="🔍 ${esc(tx('Find players by name','دوّر لاعبين بالاسم'))}"><div class="grid1" data-fsr></div>`:''}<div class="grid1" data-fl>…</div>`;
  const el=page('folPg',own?'👥 '+tx('Friends','الأصدقاء'):D.n15(name),h);
  el.querySelectorAll('[data-ft]').forEach(b=>b.onclick=()=>openFollows(b.dataset.ft,id,name));
  const row=(u,n,act)=>`<div class="fsrow">${D.avFor(u,n)}<div class="grow" data-op="${esc(u)}" data-n="${esc(n)}"><b>${esc(D.n15(n))}</b></div>${act||''}</div>`;
  const list=(await get(r((flTab==='following'?'follows/':'followers/')+id)).catch(()=>null))?.val()||{};
  const ids=Object.keys(list).filter(D.okId).sort((a,b)=>(+list[b].at||0)-(+list[a].at||0));
  const box=el.querySelector('[data-fl]');
  box.innerHTML=ids.map(u=>row(u,list[u].name||'?',own?(flTab==='following'?`<button class="mini" data-uf="${esc(u)}">${esc(tx('Unfollow','إلغاء'))}</button>`:(FOL[u]?'':`<button class="mini pri" data-fw="${esc(u)}" data-n="${esc(list[u].name||'')}">${esc(tx('Follow back','تابعه'))}</button>`)):'')).join('')
    ||`<p class="mjsub" style="text-align:center">${esc(flTab==='following'?tx('Not following anyone yet. Search for players above!','ما تتابع أحد للحين. دوّر لاعبين فوق!'):tx('No followers yet.','ما في متابعين للحين.'))}</p>`;
  const wire=root=>{root.querySelectorAll('[data-op]').forEach(b=>b.onclick=()=>openProfile(b.dataset.op,b.dataset.n));
    root.querySelectorAll('[data-uf]').forEach(b=>b.onclick=async()=>{await unfollow(b.dataset.uf);openFollows()});
    root.querySelectorAll('[data-fw]').forEach(b=>b.onclick=async()=>{await follow(b.dataset.fw,b.dataset.n);openFollows()});D.avRefresh&&0};
  wire(box);
  const q=el.querySelector('[data-fsq]');
  if(q){let t=0;q.oninput=()=>{clearTimeout(t);t=setTimeout(async()=>{const v=q.value.trim().toLowerCase();const res=el.querySelector('[data-fsr]');if(v.length<2){res.innerHTML='';return}
    try{const s=await get(query(r('users'),orderByChild('lower'),startAt(v),endAt(v+'\uf8ff'),limitToFirst(10)));const out=[];s.forEach(c=>{if(c.key!==D.me&&!(D.myBlocks||{})[c.key])out.push([c.key,c.val().name])});
      res.innerHTML=out.map(([u,n])=>row(u,n,FOL[u]?`<span class="ltag">✓</span>`:`<button class="mini pri" data-fw="${esc(u)}" data-n="${esc(n)}">+ ${esc(tx('Follow','تابع'))}</button>`)).join('')||`<p class="mjsub">${esc(tx('No players found.','ما لقينا لاعبين.'))}</p>`;wire(res)}catch(e){}},300)}}
}
/* red badges: new followers on Friends, admin replies on Suggestions */
let FRS={},frsOff=null;
const seenKey=k=>`dg_${k}_${D.me}`,seen=k=>+localStorage.getItem(seenKey(k))||0,markSeen=k=>{try{localStorage.setItem(seenKey(k),String(Date.now()))}catch(e){}X.redBadges()};
function setDot(id,n){const b=$(id);if(!b)return;let d=b.querySelector('.dotn.rb');if(!d){d=document.createElement('span');d.className='dotn rb';b.appendChild(d)}
  const old=b.querySelector('.dotn:not(.rb)');const other=old&&!old.hidden?(parseInt(old.textContent)||0):0;if(old)old.style.display='none';
  const tot=n+other;d.hidden=!tot;d.textContent=typeof n==='string'?n:tot>9?'9+':tot}
X.redBadges=function(){
  if(!D.me)return;
  const nf=Object.values(FRS).filter(x=>x&&(+x.at||0)>seen('fseen')).length;setDot('friendsBtn',nf);
  const N=D.notifs||{};const ns=Object.entries(N).filter(([k,x])=>k!=='_loaded'&&x&&x.type==='reply'&&(+x.at||0)>seen('sseen')).length;setDot('sugBtn',ns);
  const sb=$('shopBtn');if(sb){const lv=X.lvl?X.lvl():0,sl=+localStorage.getItem(seenKey('shoplv'))||0;
    if(!sl&&lv){try{localStorage.setItem(seenKey('shoplv'),String(lv))}catch(e){}}
    let d=sb.querySelector('.dotn.rb');if(!d){d=document.createElement('span');d.className='dotn rb';sb.appendChild(d)}d.hidden=D.isAdmin||!(sl&&lv>sl);d.textContent=tx('NEW','جديد')}
};
function watchFollowers(){if(frsOff)frsOff();FRS={};if(!D.me)return;frsOff=onValue(r('followers/'+D.me),s=>{FRS=s.val()||{};X.redBadges();liveFriends()},()=>{})}
X.watchFollowers=watchFollowers;
/* friends from before the follow system become follows (both ways), once, with no notifications */
async function migrateFriends(){
  const me=D.me;if(!me)return;const key='dg_migF2_'+me;try{if(localStorage.getItem(key))return}catch(e){}
  try{const fr=(await get(r('friends/'+me))).val()||{};const o={};
    for(const [id,v] of Object.entries(fr)){if(!D.okId(id))continue;const n=D.n15((v&&v.name)||'?');
      o[`follows/${me}/${id}`]={name:n,at:serverTimestamp()};o[`followers/${id}/${me}`]={name:D.acct.name,at:serverTimestamp()}}
    if(Object.keys(o).length)await update(D.ref(D.db),o);
    try{const rq=(await get(r('friendReq/'+me))).val()||{};const q={};for(const id of Object.keys(rq))q[`friendReq/${me}/${id}`]=null;if(Object.keys(q).length)await update(D.ref(D.db),q)}catch(e){} // old friend requests are not used any more
    try{localStorage.setItem(key,'1')}catch(e){}
  }catch(e){}
}
X.openFollows=()=>{const hasNew=Object.values(FRS).some(x=>x&&(+x.at||0)>seen('fseen'));markSeen('fseen');return openFollows(hasNew?'followers':'following')};
X.markSeen=markSeen;
setInterval(()=>{if(D.acct)X.redBadges()},5000);

/* ---------- Edit profile ---------- */
let edTab='av',edAv=null;
// Edit profile = my collection: only what I own or what's free for my level (buying happens in the Shop)
const mine=(kind,it)=>{const st=X.unlockState(it,kind);return st==='own'||st==='free'};
async function openEdit(){
  const tabs=[['av',tx('Avatar','أفاتار')],['fr',tx('Avatar frame','برواز الأفاتار')],['bn',tx('Banner','الغلاف')],['bg',tx('Background','الخلفية')],['cc',tx('Credit colour','لون التوقيع')],['bio',tx('Bio','نبذة')]];
  const av=edAv||(await get(r('avatars/'+D.me)).catch(()=>null))?.val()||{};edAv=null;
  let h=`<div class="mjtabs">${tabs.map(([k,n])=>`<button data-et="${k}" class="${edTab===k?'on':''}">${esc(n)}</button>`).join('')}</div>`;
  const tag=(st,it)=>st==='own'||st==='free'?'':st==='buy'?`<span class="tg buy">🪙 ${fmt(it.price)}</span>`:st==='event'?`<span class="tg tlk">🌙</span>`:`<span class="tg tlk">🔒 ${it.lv}</span>`;
  if(edTab==='av'){
    h+=`<button class="pri" data-draw>✏️ ${esc(tx('Draw your own avatar','ارسم الأفاتار حقك'))}</button><div class="edgrid">`+X.AVATARS2.filter(a=>mine('av2',a)).map(a=>{const st=X.unlockState(a,'av2');
      return `<button class="mjit ${st==='lock'||st==='event'?'mjlk':''}" data-av="${a.id}" class2="${av.a==='d:'+a.id?'sel':''}"><span class="pv" style="background-image:${X.svgUrl(a.svg)}"></span><span class="nm">${esc(X.itemName(a))}</span>${tag(st,a)}</button>`}).join('')+'</div>';
  }else if(edTab==='fr'){
    h+=`<p class="mjsub">${esc(tx('A ring around your avatar.','حلقة حول الأفاتار.'))}</p><div class="edgrid">`+D.FRAMES.filter(f=>f.id==='none'||D.ownedItem('fr',f)||D.isAdmin).map(f=>{const ok=true;
      return `<button class="mjit ${ok?'':'mjlk'}" data-af="${f.id}" class2="${(av.f||'none')===f.id?'sel':''}"><span class="av frprev fr-${f.id}" style="width:52px;height:52px;background:#e8ecf6;color:#5b5f6b;font-weight:900">${esc((D.acct.name||'?')[0].toUpperCase())}</span>${ok?'':f.price?`<span class="tg buy">🪙 ${f.price}</span>`:`<span class="tg tlk">🔒 ${f.lv}</span>`}</button>`}).join('')+'</div>';
  }else if(edTab==='bn'){
    h+=`<p class="mjsub">${esc(tx('Banners are square, like paintings. Any painting you own can be your banner too.','الأغلفة مربعة مثل اللوحات. وأي لوحة تملكها تقدر تحطها غلاف.'))}</p><div class="edgrid">`+X.BANNERS2.filter(b=>mine('bn2',b)).map(b=>{const st=X.unlockState(b,'bn2');
      return `<button class="mjit ${st==='lock'||st==='event'?'mjlk':''}" data-bn="${b.id}"><span class="pv sq" style="background-image:${X.svgUrl(b.svg)};border-radius:6px"></span><span class="nm">${esc(X.itemName(b))}</span>${tag(st,b)}</button>`}).join('')+'</div>';
    const myP=Object.keys((await get(r('drafts/'+D.me)).catch(()=>null))?.val()||{}).filter(D.okPid);await Promise.all(myP.map(k=>X.loadP(k)));
    if(myP.length)h+=`<div class="mjsec">🖼️ ${esc(tx('My paintings','لوحاتي'))}</div><div class="edgrid">${myP.map(k=>`<button class="mjit" data-bnp="${esc(k)}">${X.framed(D.postCache[k]||{},56)}</button>`).join('')}</div>`;
  }else if(edTab==='bg'){
    h+=`<p class="mjsub">${esc(tx('Shows on your profile and the main menu.','تطلع في ملفك وفي القائمة الرئيسية.'))}</p><div class="edgrid">`+X.BGS.filter(b=>mine('bg',b)).map(b=>{const st=X.unlockState(b,'bg');
      return `<button class="mjit ${st==='lock'?'mjlk':''}" data-bg="${b.id}" class2="${(S.prof.bg||'white')===b.id?'sel':''}"><span class="pv" style="background:${b.css};border-radius:8px"></span><span class="nm">${esc(X.itemName(b))}</span>${tag(st,b)}</button>`}).join('')+'</div>';
  }else if(edTab==='cc'){
    h+=`<p class="mjsub">${esc(tx('The colour of the “by” name on paintings you bought.','لون اسم الرسّام على اللوحات اللي شريتها.'))}</p><div class="edgrid">`+X.CCS.filter(c=>mine('cc',c)).map(c=>{const st=X.unlockState(c,'cc');
      return `<button class="mjit ${st==='lock'?'mjlk':''}" data-cc="${c.id}" class2="${(S.prof.cc||'black')===c.id?'sel':''}"><span class="pv dot" style="background:${c.css}"></span><span class="nm">${esc(X.itemName(c))}</span>${tag(st,c)}</button>`}).join('')+'</div>';
  }else{
    h+=`<textarea class="mjinput" data-bio maxlength="80" style="min-height:90px">${esc(S.prof.bio||'')}</textarea><p class="mjsub">${esc(tx('Up to 80 letters. No links.','لين ٨٠ حرف. بدون روابط.'))}</p><button class="pri" data-biosave disabled>${esc(S.prof.bio?tx('✓ Saved','✓ محفوظة'):tx('Save','احفظ'))}</button>`;
  }
  if(edTab!=='bio')h+=`<button data-more style="margin-top:12px;width:100%">🛍️ ${esc(tx('Get more in the Shop','جيب أكثر من المتجر'))}</button>`;
  const el=page('edPg2','✏️ '+tx('Edit profile','تعديل الملف'),h);
  const mb=el.querySelector('[data-more]');if(mb)mb.onclick=()=>X.openShop({av:'avatars',fr:'avatars',bn:'banners',bg:'bgs',cc:'colours'}[edTab]);
  el.querySelectorAll('[class2]').forEach(b=>{if(b.getAttribute('class2'))b.classList.add('sel');b.removeAttribute('class2')});
  el.querySelectorAll('[data-et]').forEach(b=>b.onclick=()=>{edTab=b.dataset.et;openEdit()});
  const saveAv=async patch=>{const nv={...av,...patch};try{await set(r('avatars/'+D.me),nv);edAv=nv;D.avRefresh(D.me);D.toast('✓');openEdit()}catch(e){D.wErr(e)}};
  const pick=(kind,item,ok)=>{const st=X.unlockState(item,kind);if(st==='own'||st==='free'){ok();return}if(st==='buy'){X.openShop({av2:'avatars',bn2:'banners',bg:'bgs',cc:'colours'}[kind]);return}X.needMsg(item)};
  el.querySelectorAll('[data-av]').forEach(b=>b.onclick=()=>{const a=X.AVATARS2.find(x=>x.id===b.dataset.av);pick('av2',a,()=>saveAv({a:'d:'+a.id}))});
  el.querySelectorAll('[data-af]').forEach(b=>b.onclick=()=>{const f=D.FRAMES.find(x=>x.id===b.dataset.af);if(!(D.ownedItem('fr',f)||D.isAdmin)){D.toast(f.price?tx(`Costs 🪙 ${f.price}`,`سعره 🪙 ${f.price}`):tx(`Unlocks at level ${f.lv}`,`ينفتح بمستوى ${f.lv}`),true);return}saveAv({f:f.id==='none'?null:f.id})});
  const saveProf=async patch=>{try{await update(r(`users/${D.me}/prof`),patch);Object.assign(S.prof,patch);X.applyMenuLook();D.toast('✓');openEdit()}catch(e){D.wErr(e)}};
  el.querySelectorAll('[data-bn]').forEach(b=>b.onclick=()=>{const it=X.BANNERS2.find(x=>x.id===b.dataset.bn);pick('bn2',it,()=>saveProf({bn:{t:'d',id:it.id}}))});
  el.querySelectorAll('[data-bnp]').forEach(b=>b.onclick=()=>{const p=D.postCache[b.dataset.bnp]||{};saveProf({bn:p.uid===D.me?{t:'p',pid:b.dataset.bnp}:{t:'b',pid:b.dataset.bnp,by:p.uid,byName:p.name}})});
  el.querySelectorAll('[data-bg]').forEach(b=>b.onclick=()=>{const it=X.BGS.find(x=>x.id===b.dataset.bg);pick('bg',it,()=>saveProf({bg:it.id}))});
  el.querySelectorAll('[data-cc]').forEach(b=>b.onclick=()=>{const it=X.CCS.find(x=>x.id===b.dataset.cc);pick('cc',it,()=>saveProf({cc:it.id}))});
  const dr=el.querySelector('[data-draw]');if(dr)dr.onclick=()=>{closeMj('edPg2');closeMj('prPg2');D.drawAvatar()};
  const bs=el.querySelector('[data-biosave]'),bt=el.querySelector('[data-bio]');
  const clean=v=>v.trim().replace(/\s+/g,' ').slice(0,80);
  if(bs&&bt)bt.oninput=()=>{const ch=clean(bt.value)!==(S.prof.bio||'');bs.disabled=!ch;bs.textContent=ch?tx('Save','احفظ'):(S.prof.bio?tx('✓ Saved','✓ محفوظة'):tx('Save','احفظ'))};
  if(bs)bs.onclick=()=>{const v=el.querySelector('[data-bio]').value.trim().replace(/\s+/g,' ').slice(0,80);
    if(/(https?:|www\.)/i.test(v)){D.toast(tx('No links please.','بدون روابط لو سمحت.'),true);return}if(v&&D.hasBad(v)){D.toast(tx('Please keep it nice.','خلها كلمات حلوة.'),true);return}bs.disabled=true;saveProf({bio:v||null}).then(()=>D.toast(tx('✓ Bio saved','✓ انحفظت النبذة')))};
}
X.openEdit=openEdit;

/* =====================================================================
   SUGGESTIONS & TALK TO ADMIN
   ===================================================================== */
async function openTalk(){
  markSeen('sseen');
  const a=adminUid();
  popup(`<div class="admcard">${a?D.avFor(a,'Admin'):'<span style="font-size:40px">👑</span>'}<div><b>Admin</b> <span class="adminb">ADMIN</span><div class="mjsub">${esc(tx("The game's maker. Talk to me directly!",'صانع اللعبة. كلّمني مباشرة!'))}</div></div></div>
    <div class="pacts" style="margin-top:10px"><button class="pri" data-am>💬 ${esc(tx('Message admin','راسل الأدمن'))}</button><button data-ap>👤 ${esc(tx('View profile','شوف الملف'))}</button></div>
    <div class="mjsec">💡 ${esc(tx('Send a suggestion','أرسل اقتراح'))}</div>
    <div class="pacts"><button data-sug>✍️ ${esc(tx('Write a suggestion','اكتب اقتراح'))}</button><button data-mys>📋 ${esc(tx('My suggestions','اقتراحاتي'))}</button></div>`,[{t:tx('Close','إغلاق')}],{sheet:1});
  const w=document.querySelector('.mjwrap:last-child'),on=(s,f)=>{const b=w.querySelector(s);if(b)b.onclick=()=>{w.remove();f()}};
  on('[data-am]',adminMsg);on('[data-ap]',()=>{if(a)openProfile(a,'Admin')});on('[data-sug]',()=>sugForm());on('[data-mys]',openMySuggestions);
  D.avRefresh&&a&&D.avRefresh(a,true);
}
function adminMsg(){
  const a=adminUid();if(!a){D.toast(tx('The admin is not set up yet.','الأدمن مو جاهز للحين.'),true);return}
  popup(`<div class="mjpop-ic">⚠️</div><h2>${esc(tx('Bug or mistake?','مشكلة أو غلط؟'))}</h2><p>${esc(tx('Please send it as a 🐞 Bug report, not a chat, so it never gets lost.','أرسلها كبلاغ 🐞 مشكلة، مو رسالة، عشان ما تضيع.'))}</p>`,
    [{t:'🐞 '+tx('Report a bug','بلّغ عن مشكلة'),pri:1,fn:()=>sugForm('bug')},{t:tx('Message anyway','راسل على أي حال'),fn:()=>{closeMj('prPg2');D.openDm(a,'Admin')}}]);
}
const SUGT=[['idea','💡',tx('Idea','فكرة')],['cat','🗂️',tx('New category','فئة جديدة')],['bug','🐞',tx('Bug','مشكلة')],['other','💬',tx('Other','شي ثاني')]];
function sugForm(type='idea'){
  let ty=type;
  popup(`<h2>💡 ${esc(tx('Send a suggestion','أرسل اقتراح'))}</h2><div class="sugtypes">${SUGT.map(([k,e,n])=>`<button data-ty="${k}" class="${k===ty?'on':''}">${e} ${esc(n)}</button>`).join('')}</div>
    <textarea class="mjinput" data-st maxlength="2500" style="min-height:130px;margin-top:8px" placeholder="${esc(tx('Tell us anything! Up to 300 words.','قول لنا أي شي! لين ٣٠٠ كلمة.'))}"></textarea><p class="mjsub" data-sc>0 / 300</p>`,
    [{t:tx('Send','أرسل'),pri:1,fn:()=>{}},{t:tx('Cancel','إلغاء')}]);
  const w=document.querySelector('.mjwrap:last-child'),ta=w.querySelector('[data-st]'),wc=v=>(v.trim().match(/\S+/g)||[]).length;
  w.querySelectorAll('[data-ty]').forEach(b=>b.onclick=e=>{e.stopPropagation();ty=b.dataset.ty;w.querySelectorAll('[data-ty]').forEach(x=>x.classList.toggle('on',x===b))});
  ta.oninput=()=>{w.querySelector('[data-sc]').textContent=wc(ta.value)+' / 300'};
  w.querySelector('[data-i="0"]').onclick=async e=>{e.stopPropagation();const v=ta.value.trim();if(!v){ta.focus();return}
    if(wc(v)>300){D.toast(tx('Too long (300 words max).','طويل وايد (٣٠٠ كلمة بالكثير).'),true);return}
    if(Date.now()-(+localStorage.getItem('dg_sug')||0)<60000){D.toast(tx('Wait a minute before sending another.','انطر دقيقة قبل ما ترسل ثاني.'),true);return}
    try{const k=push(r('suggestions')).key;await update(D.ref(D.db),{[`suggestions/${k}`]:{from:D.me,fromName:D.acct.name,text:v,type:ty,lang:D.ui,at:serverTimestamp()},[`users/${D.me}/sugs/${k}`]:true});
      localStorage.setItem('dg_sug',String(Date.now()));w.remove();D.toast('✓ '+tx('Sent! Thank you 💙','انرسل! شكرًا 💙'))}catch(err){D.wErr(err)}};
}
async function openMySuggestions(){
  X.markSeen&&X.markSeen('sseen');
  const ids=Object.keys((await get(r(`users/${D.me}/sugs`)).catch(()=>null))?.val()||{});
  const L0=(await Promise.all(ids.map(k=>get(r('suggestions/'+k)).then(s=>s.val()?{k,...s.val()}:null).catch(()=>null)))).filter(Boolean).sort((a,b)=>(+b.at||0)-(+a.at||0));
  page('mySugPg','📋 '+tx('My suggestions','اقتراحاتي'),L0.map(s=>{const t=SUGT.find(x=>x[0]===s.type)||SUGT[3];return `<div class="hrow" style="align-items:flex-start"><b style="font-size:22px">${t[1]}</b><div class="grow"><span>${esc(s.text)}</span>
    <span class="${s.reply?'st-g':'ltag'}">${s.reply?'✓ '+esc(tx('Replied','انرد عليه')):esc(tx('Sent','انرسل'))} · ${esc(D.fmtTime(s.at))}</span>${s.reply?`<div class="feeline">👑 ${esc(s.reply)}</div>`:''}</div></div>`}).join('')||`<p class="mjsub">${esc(tx('No suggestions yet.','ما في اقتراحات للحين.'))}</p>`);
}
X.openMySuggestions=openMySuggestions;X.sugForm=sugForm;X.openTalk=openTalk;

/* ---------- start ---------- */
let pFor='';
export function init(){
  // the Suggestions tile opens the new pop-up
  // any old "Edit profile" button opens the new editor (new avatars, banners, backgrounds, colours)
  const pe=$('predit');if(pe){const ne=pe.cloneNode(true);pe.replaceWith(ne);ne.onclick=()=>{D.closePages&&D.closePages();openEdit()}}
  const sb=$('sugBtn');if(sb){const nb=sb.cloneNode(true);sb.replaceWith(nb);nb.onclick=()=>{if(!D.acct)return;openTalk()}}
  setInterval(()=>{if(!D.acct){pFor='';return}if(pFor===D.me)return;pFor=D.me;watchFollows();watchFollowers();migrateFriends();
    if(!X.adminUidVal)get(r('config/adminUid')).then(s=>{X.adminUidVal=s.val()}).catch(()=>{})},800);
}

/* ---------- Draw your own avatar: move and size a circle to crop it ---------- */
X.cropAvatar=function(src){return new Promise(res=>{
  const S0=280;let cx=.5,cy=.5,rad=.38;
  popup(`<h2>✂️ ${esc(tx('Pick the part for your avatar','اختر الجزء للأفاتار'))}</h2><p class="mjsub">${esc(tx('Drag the circle. Use the slider to make it bigger or smaller.','اسحب الدائرة. استخدم الشريط عشان تكبّرها أو تصغّرها.'))}</p>
    <canvas data-cc width="${S0}" height="${S0}" style="width:${S0}px;height:${S0}px;margin:auto;display:block;border-radius:12px;touch-action:none;background:#fff"></canvas>
    <input type="range" data-rs min="15" max="50" value="38" style="width:100%">`,[{t:tx('Use it','استخدمه'),pri:1,fn:()=>{}},{t:tx('Cancel','إلغاء'),fn:()=>res(null)}],{modal:1});
  const w=document.querySelector('.mjwrap:last-child'),cv=w.querySelector('[data-cc]'),c=cv.getContext('2d');
  const draw=()=>{c.clearRect(0,0,S0,S0);c.drawImage(src,0,0,S0,S0);c.fillStyle='rgba(0,0,0,.45)';c.beginPath();c.rect(0,0,S0,S0);c.arc(cx*S0,cy*S0,rad*S0,0,6.2832,true);c.fill('evenodd');c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();c.arc(cx*S0,cy*S0,rad*S0,0,6.2832);c.stroke()};
  const clamp=()=>{cx=Math.min(1-rad,Math.max(rad,cx));cy=Math.min(1-rad,Math.max(rad,cy))};draw();
  let drag=null;cv.onpointerdown=e=>{drag=[e.clientX,e.clientY,cx,cy];cv.setPointerCapture(e.pointerId)};
  cv.onpointermove=e=>{if(!drag)return;cx=drag[2]+(e.clientX-drag[0])/S0;cy=drag[3]+(e.clientY-drag[1])/S0;clamp();draw()};
  cv.onpointerup=cv.onpointercancel=()=>{drag=null};
  w.querySelector('[data-rs]').oninput=e=>{rad=+e.target.value/100;clamp();draw()};
  w.querySelector('[data-i="0"]').onclick=e=>{e.stopPropagation();const o=document.createElement('canvas');o.width=o.height=160;const W=src.width;
    o.getContext('2d').drawImage(src,(cx-rad)*W,(cy-rad)*W,rad*2*W,rad*2*W,0,0,160,160);w.remove();res(o.toDataURL('image/jpeg',0.8))};
})};
