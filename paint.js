/* Draw & Guess · Major update · paintings: Express your art, the painting page, selling, bidding,
   Sell to game / Break, the Museum Collection, Hall of Fame, My bids & sales, and title perks on paintings.

   Data (all paintings live in posts/{pid}):
   uid,name   = the artist (credit "by")        own,ownName = the owner (missing = the artist)
   word       = painting name ('' = Untitled)    fr = frame id    ex = 1 if made in Express your art
   mp         = 1 if it carries the Masterpiece name value          price = for sale (coins, painting part only)
   minBid     = lowest bid the owner accepts     lastSold = last sale total     rd = sale round (bids belong to a round)
   top        = {u,n,a} highest bid              st = 'c' in the Museum Collection, 'x' broken (kept for the admin)
   cp         = Collection price                 spot = spotlight until (time)   listedAt
   real       = the real artist after a forgery (only the admin reads it)       pov = painted over
   drafts/{owner}/{pid}   = the owner's Showroom.   users/{uid}/favs/{pid} = Favorites (max 6).
   bids/{pid}/{uid} = {a,n,at,rd}   users/{uid}/bids/{pid} = coins I am holding for that bid.
   hof/{id} = {pid,a,at,uid,name,own,ownName,word}  (Hall of Fame: every sale)
*/
const X=window.DGX,D=X.D;
const {tx,ar,lvl,fmt,E,S,FR,frameName,popup,page,closeMj,eco,helpTip,wireHelp,perkLeft,perkUsedUpd,hasPerk,adminLog}=X;
const {esc,r,get,set,update,remove,push,onValue,query,orderByChild,limitToLast,equalTo,startAt,serverTimestamp,increment,$}=D;
const PC={};          // painting cache
const ART={};         // artist level cache (Masterpiece glow)
const MPLV=100;

/* ---------- small helpers ---------- */
const own=p=>p&&(p.own||p.uid);
const ownName=p=>p&&(p.own?p.ownName:p.name);
const isMine=p=>!!p&&own(p)===D.me;
const nameOf=p=>p&&p.word?p.word:tx('Untitled','بدون اسم');
const marketOn=()=>!D.isAdmin&&lvl()>=E('marketLevel');
const frameVal=f=>!f?0:f.price?f.price:Math.round((f.wood*E('buyWood')+f.paint*E('buyPaint'))/0.75);
const supVal=f=>!f?0:f.wood*E('sellWood')+f.paint*E('sellPaint');
const supUsed=p=>({canvas:p.ex?(+p.cv||1):0,paint:p.ex&&p.cv===undefined?2:(+p.pt||0)}); // older Express paintings didn't save paint: count 2 // supplies that went into the painting
const supCoins=p=>{const u=supUsed(p);return u.canvas*E('buyCanvas')+u.paint*E('buyPaint')};
const extraOf=p=>{const f=FR(p.fr);return (f?frameVal(f):0)+supCoins(p)+(p.mp?E('mpValue'):0)};
const lowestTotal=p=>extraOf(p)+E('minPrice'); // frame + supplies (+ name value) + the smallest painting price
function costBox(p){const f=FR(p.fr),u=supUsed(p),row=(a,b)=>`<div style="display:flex;justify-content:space-between;gap:10px"><span>${a}</span><b>${b}</b></div>`;
  let h=`<div class="costbox" style="background:#2f5bff14;border-radius:12px;padding:10px 12px;margin:8px 0;font-size:14px;display:grid;gap:4px">`;
  h+=row('🖼️ '+esc(tx('Frame','البرواز'))+(f?' · '+esc(X.frameName?X.frameName(f):(f.en||'')):''),f?'🪙 '+fmt(frameVal(f)):esc(tx('None','بدون')));
  h+=row('🎨 '+esc(tx('Supplies','الأدوات'))+(u.canvas||u.paint?` · ${u.canvas?'canvas '+u.canvas:''}${u.canvas&&u.paint?', ':''}${u.paint?'paint '+u.paint:''}`.replace('canvas',tx('canvas','كانفس')).replace('paint',tx('paint','ألوان')):''),'🪙 '+fmt(supCoins(p)));
  if(p.mp)h+=row('✨ '+esc(tx('Name value','قيمة الاسم')),'🪙 '+fmt(E('mpValue')));
  h+=`<div style="border-top:1px dashed #8886;margin-top:2px;padding-top:4px">`+row(esc(tx('Added on top automatically','تنضاف تلقائيًا فوق سعرك')),'🪙 '+fmt(extraOf(p)))+`</div></div>`;
  return h}
const totalOf=p=>(p.price|0)+extraOf(p);
const gamePrice=p=>{const u=supUsed(p);return E('sellBase')+u.canvas*E('sellCanvas')+u.paint*E('sellPaint')+supVal(FR(p.fr))+(p.mp?E('mpValue'):0)};
const breakGives=p=>{const f=FR(p.fr);return {canvas:1,wood:f?Math.floor(f.wood/2):0}};
const collPrice=p=>{const f=FR(p.fr),b=breakGives(p),bv=b.canvas*E('buyCanvas')+b.wood*E('buyWood');
  return Math.max(Math.ceil(gamePrice(p)*1.5),f?frameVal(f)+10:0,bv+1,E('minPrice'))};
const feeOf=a=>Math.ceil(a*E('museumFee')/100);
const afterFee=a=>a-feeOf(a);
const showroomMax=()=>D.isAdmin?E('showroomMax'):Math.min(E('showroomMax'),E('showroomStart')+Math.floor((lvl()-1)/2));
X.showroomMax=showroomMax;
const feeLine=a=>`<div class="feeline">🏛️ ${esc(tx(`Museum fee ${E('museumFee')}%`,`عمولة المتحف ${E('museumFee')}٪`))} · ${esc(tx("You'll receive",'بيوصلك'))} 🪙 ${fmt(afterFee(a))}</div>`;
const sleep=ms=>new Promise(f=>setTimeout(f,ms));

// read a whole painting. (get() can hand back only part of a painting when another screen is listening to a piece of it,
// e.g. its likes or comments; a one-time listener always waits for the full painting.)
const once=path=>new Promise(res=>{let done=false;try{const off=onValue(r(path),sn=>{if(done)return;done=true;res(sn.val());try{off()}catch(e){}},()=>{if(!done){done=true;res(null)}},{onlyOnce:true})}catch(e){get(r(path)).then(x=>res(x.val())).catch(()=>res(null))}});
X.onceVal=once;
async function loadP(pid,fresh){
  if(!D.okPid(pid))return null;
  if(!fresh&&PC[pid])return PC[pid];
  let v=await once('posts/'+pid);if(v&&!(v.uid&&v.img))v=null; // half-saved / leftover entries are treated as gone
  if(v){PC[pid]=v;D.postCache[pid]=v}else delete PC[pid]; // never removes anything from a Showroom: a failed read is not a missing painting
  return v;
}
async function artistGlow(uid){
  if(ART[uid]!=null)return ART[uid];
  try{const xp=(await get(r(`users/${uid}/xp`))).val()|0;ART[uid]=D.levelOf(xp)>=MPLV}catch(e){ART[uid]=false}
  return ART[uid];
}
/* credit colour: the owner's chosen colour shows on the "by" name of paintings they bought */
const CC={};
/* credit colours are watched live: when a player changes theirs, open pages redraw at once */
const CCW={};let ccT=0;
function ccRedraw(){clearTimeout(ccT);ccT=setTimeout(()=>{try{const pt=$('ptPg');if(pt&&!pt.hidden&&ppPid)openPainting(ppPid);const mu=$('musePg2');if(mu&&!mu.hidden)openMuseum();const pr=$('prPg2');if(pr&&!pr.hidden&&X.refreshProfile)X.refreshProfile()}catch(e){}},250)}
function ccWatch(uid){if(CCW[uid]||!D.okId(uid))return;let first=true;
  try{CCW[uid]=onValue(r(`users/${uid}/prof/cc`),s=>{const v=s.val()||null;const ch=CC[uid]!==undefined&&CC[uid]!==v;CC[uid]=v;if(uid===D.me&&S.prof)S.prof.cc=v;if(!first&&ch)ccRedraw();first=false},()=>{})}catch(e){}}
X.ccWatch=ccWatch;
async function ownerCc(uid){ccWatch(uid);if(CC[uid]!==undefined)return CC[uid];try{CC[uid]=(await get(r(`users/${uid}/prof/cc`))).val()||null}catch(e){CC[uid]=null}return CC[uid]}
let WALL={},wallOff=null;
function watchWall(){if(wallOff){try{wallOff()}catch(e){}}WALL={};if(!D.me)return;let first=true;
  let sig='';wallOff=onValue(r('wall'),sn=>{const w=sn.val()||{},n={};for(const v of Object.values(w))if(v&&!v.arch&&D.okPid(v.pid))n[v.pid]=1;
    const ns=JSON.stringify(w),ch=ns!==sig;sig=ns;WALL=n;if(!first&&ch)ccRedraw();first=false},()=>{})} // new, removed or re-ordered wall paintings show live
X.watchWall=watchWall;
// put back any painting you own that is missing from your Showroom (1.14 could drop some when a read failed)
async function restoreShowroom(){if(!D.me||D.isAdmin)return;
  try{const [a,b,dr]=await Promise.all([get(query(r('posts'),orderByChild('own'),equalTo(D.me))),get(query(r('posts'),orderByChild('uid'),equalTo(D.me))),get(r('drafts/'+D.me))]);
    const have=dr.val()||{},all={...(b.val()||{}),...(a.val()||{})},o={};
    for(const [pid,p] of Object.entries(all)){if(!p||!D.okPid(pid)||have[pid]||p.st==='x')continue;const own=p.own||p.uid;if(own!==D.me)continue;o[`drafts/${D.me}/${pid}`]=+p.at||D.now()}
    if(Object.keys(o).length)await update(r(),o)}catch(e){console.warn('restore',e)}}
// tapping the badge explains it (and doesn't open the card underneath)
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.wallb');if(!b)return;e.stopPropagation();e.preventDefault();
  popup(`<div class="mjpop-ic">⭐</div><h2>${esc(tx('On the Admin\'s wall','على جدار الأدمن'))}</h2><p class="mjsub">${esc(tx('The admin admired this painting so much that he hung it on his own wall. A true honour for the artist! 🎨','الأدمن عجبته هاللوحة جدًا، وعلّقها على جداره الخاص. شرف كبير للرسّام! 🎨'))}</p>`,[{t:tx('Nice!','حلو!'),pri:1}])},true);
const wallBadge=pid=>pid&&WALL[pid]?`<span class="wallb" title="${esc(tx('On the Admin\'s wall','على جدار الأدمن'))}">⭐ ${esc(tx('Admin\'s wall','جدار الأدمن'))}</span>`:'';
async function byHtml(p,big){
  const glow=await artistGlow(p.uid),o=own(p);
  let st='';if(!glow&&o&&o!=='museum'){const cc=o===D.me?(S.prof&&S.prof.cc)||null:await ownerCc(o);if(cc)st=X.ccStyle(cc)}
  return `<span class="byn${glow?' glowname':''}${big?' big':''}" data-prof="${esc(p.uid)}" data-pn="${esc(p.name)}" style="${st}">${esc(tx('by','بريشة'))} ${esc(D.n15(p.name))}</span>`;
}
/* a painting in its frame */
function framed(p,size,cls=''){
  const f=FR(p&&p.fr);const fs=f?f.css:'border:3px solid #e3e6ee';
  return `<span class="pframe ${cls}" style="${fs};${size?`width:${size}px;height:${size}px`:''}"><img alt="" loading="lazy" src="${p&&D.IMG_RE.test(p.img||'')||String(p&&p.img||'').startsWith('data:image')?p.img:''}"></span>`;
}
X.framed=framed;X.loadP=loadP;X.byHtml=byHtml;X.nameOf=nameOf;X.ownOf=own;

async function notify(uid,o){if(!uid||uid===D.me)return;try{const k=push(r('notifs/'+uid)).key;await set(r(`notifs/${uid}/${k}`),{from:D.me,fromName:D.acct.name,at:serverTimestamp(),...o})}catch(e){console.warn('notify',e)}}
X.notify=notify;
function payTo(uid,o){const k=push(r('gifts/'+uid)).key;return {[`gifts/${uid}/${k}`]:{from:D.me,fromName:D.acct.name,at:serverTimestamp(),...o}}}

/* ---------- styles ---------- */
const css=document.createElement('style');css.textContent=`
.mjcard .wallb{margin-inline-start:0}.wallb{cursor:pointer;display:inline-block;background:linear-gradient(90deg,#ffd34d,#ffb03b);color:#3a2a00;border-radius:8px;padding:1px 6px;font-size:10.5px;font-weight:900;white-space:nowrap;margin-inline-start:6px;vertical-align:middle}
.pframe{display:block;position:relative;box-sizing:border-box;background:#fff;aspect-ratio:1;overflow:hidden;border-radius:4px}
.pframe img{display:block;width:100%;height:100%;object-fit:cover;background:#fff}
.byn{font-weight:700;font-size:12px;cursor:pointer}.byn.big{font-size:15px}
.feeline{font-size:12.5px;color:#5b5f6b;background:#f4f5f9;border-radius:10px;padding:6px 10px;margin-top:6px}
.mjcard{display:flex;flex-direction:column;gap:4px;border:1px solid var(--line);border-radius:14px;padding:6px;background:var(--bg,#fff);text-align:start;cursor:pointer}
.mjcard .t{font-weight:800;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mjcard .row2{display:flex;justify-content:space-between;align-items:center;gap:4px;font-size:12px}
.ptag{background:#ffe27a;color:#3a2a00;border-radius:8px;padding:2px 7px;font-weight:800;font-size:12px}
.btag{background:#efe5ff;color:#5b2bbf;border-radius:8px;padding:2px 7px;font-weight:800;font-size:12px}
.ltag{font-size:11px;color:#777}
.spotb{position:absolute;top:4px;inset-inline-start:4px;background:#ffd34d;color:#3a2600;border-radius:8px;font-size:11px;font-weight:800;padding:1px 6px;z-index:2}
.pcwrap{position:relative}
.pbig{width:min(86vw,420px);margin:0 auto}
.ptitle2{display:flex;align-items:center;justify-content:center;gap:10px;font-size:20px;font-weight:800;text-align:center}
.pmeta{text-align:center;font-size:14px;color:#5b5f6b;display:flex;flex-wrap:wrap;gap:6px;justify-content:center}
.pbox{border:1px solid var(--line);border-radius:16px;padding:12px;display:grid;gap:8px;background:var(--panel)}
.pbox .big{font-size:24px;font-weight:900}
.pacts{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.pacts button{min-height:44px;font-size:14px}
.cmt{display:flex;gap:8px;align-items:flex-start;padding:6px 0;border-bottom:1px solid var(--line)}
.cmt b{cursor:pointer}
.hof .mjsub{color:#7a5b00}.hof{color:#3a2600;background:linear-gradient(90deg,#fff4c2,#ffe27a,#fff4c2);border-radius:16px;padding:8px 10px;display:flex;gap:8px;align-items:center;overflow-x:auto}
.hof .m{display:flex;flex-direction:column;align-items:center;gap:2px;min-width:72px;font-size:11px;font-weight:800;cursor:pointer}
.offbox{display:grid;gap:8px;margin-top:8px;padding:10px;border-radius:14px;background:var(--panel);border:1px solid var(--line)}.offrow{display:grid;gap:6px;padding:8px 0;border-top:1px solid var(--line)}.offmsg{font-style:italic;font-size:13px;opacity:.85;margin-top:2px}.offbtns{display:flex;gap:6px;flex-wrap:wrap}.offbtns .mini{min-height:34px;font-size:13px}
.mjbadge{background:#e03131;color:#fff;border-radius:10px;padding:0 7px;font-size:12px;font-weight:800;margin-inline-start:6px}
.mbar{display:flex;align-items:center;justify-content:space-between;border:1px solid var(--line);border-radius:14px;padding:10px 12px;font-weight:800;background:var(--panel);cursor:pointer}
.filt{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none}
.filt button{flex:none;min-height:32px;padding:0 11px;border-radius:20px;font-size:13px}
.filt button.on{background:#1b1d24;color:#fff}
.grid2{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.grid1{display:grid;grid-template-columns:1fr;gap:12px}
.medal1{box-shadow:0 0 0 3px #ffd34d}.medal2{box-shadow:0 0 0 3px #c0c6cf}.medal3{box-shadow:0 0 0 3px #d08b4a}
.hrow{display:flex;gap:10px;align-items:center;border:1px solid var(--line);border-radius:14px;padding:8px}
.hrow .grow{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px;font-size:13px}
.st-g{color:#1f9a4a;font-weight:800}.st-r{color:#e03131;font-weight:800}
#exBar{display:grid;gap:6px;padding:4px 0}
#exBar .exrow{display:flex;gap:8px;align-items:center}
#exBar input{flex:1;min-height:40px;border-radius:12px;border:1px solid var(--line);padding:0 10px;font-size:15px}
#exCost{color:#1b1d24;font-size:13px;font-weight:700;background:#fff8e1;border:1px solid #ffd98a;border-radius:10px;padding:5px 10px;display:flex;gap:10px;flex-wrap:wrap;align-items:center}
#exCost .bad{color:#e03131}
#exFrameBtn{min-height:40px;white-space:nowrap}
.exprev{position:absolute;inset:0;pointer-events:none;box-sizing:border-box}
`;document.head.appendChild(css);

/* =====================================================================
   EXPRESS YOUR ART
   ===================================================================== */
let exOn=false,exFrame=null,exPaintOver=null;
X.expressOn=()=>exOn;
function usedFancy(){const set=new Set();for(const s of D.aStrokes||[])if(s.b)set.add(s.b);return set.size}
function exCostNow(){return {canvas:exPaintOver?0:1,paint:usedFancy()+(exPaintOver?E('perkPaintOverPaint'):0)}}
X.expressCost=function(){
  if(!exOn)return;const el=$('exCost');if(!el)return;const c=exCostNow(),a=D.isAdmin;
  const hc=a?Infinity:S.sup.canvas|0,hp=a?Infinity:S.sup.paint|0;
  el.innerHTML=`<span>${esc(tx('Cost','التكلفة'))}:</span><span class="${hc<c.canvas?'bad':''}">🖼️ ${c.canvas}</span><span class="${hp<c.paint?'bad':''}">🎨 ${c.paint}</span>
    <span style="opacity:.75">${esc(tx('You have','عندك'))} 🖼️ ${a?'∞':hc} · 🎨 ${a?'∞':hp}</span><button class="help" data-help="express" style="margin-inline-start:auto">?</button>`;
  wireHelp(el);
};
function exBarHtml(){
  return `<div class="exrow"><input id="exName" maxlength="30" placeholder="${esc(tx('Name your painting','سمّ لوحتك'))}"><button id="exFrameBtn">🖼️ ${esc(tx('Frame','برواز'))}</button></div><div id="exCost"></div>`;
}
function ensureExBar(){
  const pg=$('artPg');let b=$('exBar');
  if(!b){b=document.createElement('div');b.id='exBar';pg.querySelector('.bar').after(b)}
  b.innerHTML=exBarHtml();b.hidden=false;
  $('exFrameBtn').onclick=pickExFrame;
  let pv=$('abw').querySelector('.exprev');if(!pv){pv=document.createElement('div');pv.className='exprev';$('abw').style.position='relative';$('abw').appendChild(pv)}
  paintExFrame();
}
function paintExFrame(){
  const pv=$('abw')&&$('abw').querySelector('.exprev');if(!pv)return;const f=FR(exFrame),cv=$('acv');
  if(!f||!cv){pv.style.cssText='display:none';return}
  const b=cv.getBoundingClientRect(),w=$('abw').getBoundingClientRect();
  pv.style.cssText=`display:block;position:absolute;left:${b.left-w.left-6}px;top:${b.top-w.top-6}px;width:${b.width+12}px;height:${b.height+12}px;pointer-events:none;box-sizing:border-box;${f.css}`;
  $('exFrameBtn').textContent='🖼️ '+frameName(f);
}
function pickExFrame(){
  const mine=X.FRAMES2.filter(f=>D.isAdmin?true:(S.frames[f.id]|0)>0);
  const body=`<h2>🖼️ ${esc(tx('Pick a frame','اختر برواز'))}</h2><div class="mjgrid">
    <button class="mjit" data-pf=""><span class="pv fr" style="border:2px dashed #ccc"></span><span class="nm">${esc(tx('None','بدون'))}</span></button>
    ${mine.map(f=>`<button class="mjit" data-pf="${f.id}"><span class="pv fr" style="${f.css}"></span><span class="nm">${esc(frameName(f))}</span><small>×${D.isAdmin?'∞':S.frames[f.id]|0}</small></button>`).join('')}</div>
    ${mine.length?'':`<p>${esc(tx("You don't have any frames yet. Craft one in the Workshop or buy one in the Shop.",'ما عندك براويز للحين. اصنع واحد في الورشة أو اشترِ من المتجر.'))}</p>`}`;
  popup(body,[{t:'🔨 '+tx('Workshop','الورشة'),fn:()=>X.openWorkshop()},{t:'🛍️ '+tx('Shop','المتجر'),fn:()=>X.openShop('frames')},{t:tx('Close','إغلاق')}],{sheet:1});
  const w=document.querySelector('.mjwrap:last-child');
  w.querySelectorAll('[data-pf]').forEach(b=>b.onclick=()=>{exFrame=b.dataset.pf||null;w.remove();paintExFrame()});
}
function openExpress(opts={}){
  if(!D.acct)return;
  if(!D.isAdmin&&!opts.paintOver&&(S.sup.canvas|0)<1){
    popup(`<div class="mjpop-ic">🖼️</div><h2>${esc(tx('You need a canvas','تحتاج كانفس'))}</h2><p>${esc(tx('Every painting uses 1 canvas. You get canvas by drawing in games, from the daily reward, or in the Shop.','كل لوحة تاخذ كانفس واحد. تحصّل كانفس لما ترسم في اللعب، ومن الهدية اليومية، أو من المتجر.'))}</p>`,
      [{t:'🛍️ '+tx('Buy more','اشترِ أكثر'),pri:1,fn:()=>X.openShop('supplies')},{t:tx('Close','إغلاق')}]);return;
  }
  exOn=true;exFrame=null;exPaintOver=opts.paintOver||null;
  D.openArtStudio();ensureExBar();
  X.artBg=null;
  if(exPaintOver){const img=new Image();img.onload=()=>{X.artBg=img;D.artRebuild();X.expressCost()};img.src=exPaintOver.img;
    $('exName').value=exPaintOver.word||'';$('exName').disabled=true;exFrame=exPaintOver.fr||null}
  setTimeout(()=>{paintExFrame();X.expressCost();D.renderHome&&0},80);
  X.expressCost();
}
X.openExpress=openExpress;
X.exSaveAny=()=>{exOn=true;exPaintOver=null;ensureExBar();exSave()};
// leaving the studio turns Express off
$('artPg').querySelector('[data-back]').addEventListener('click',()=>{exOn=false;exPaintOver=null;X.artBg=null;const n=$('exName');if(n)n.disabled=false;const b=$('exBar');if(b)b.hidden=true;const pv=$('abw').querySelector('.exprev');if(pv)pv.style.display='none'});
new ResizeObserver(()=>{if(exOn)paintExFrame()}).observe($('abw'));
// our Save runs first while Express is on
$('asave').addEventListener('click',e=>{if(!exOn)return;e.stopImmediatePropagation();exSave()},true);
function exSave(force){
  const strokes=D.aStrokes||[];
  if(!strokes.length&&!exPaintOver){$('anote').textContent=tx('Draw something first!','ارسم شي أول!');return}
  const name=($('exName').value||'').trim().replace(/\s+/g,' ').slice(0,30);
  if(name&&D.hasBad(name)){$('anote').textContent=tx('Please pick a nicer name.','اختر اسم أحلى.');return}
  if(!force&&!exPaintOver){
    const noF=!exFrame,noN=!name;
    if(noF||noN){
      const msg=noF&&noN?tx('Save it without a frame and without a name?','تحفظها بدون برواز وبدون اسم؟'):noF?tx('Are you sure you want to save without a frame?','متأكد تبي تحفظها بدون برواز؟'):tx('Are you sure you want to save it without a name?','متأكد تبيها بدون اسم؟');
      const note=noN?`<p class="mjsub">${esc(tx('Untitled paintings can only be named later by an owner with the right title perk.','اللوحات اللي بدون اسم ما ينحط لها اسم بعدين إلا من مالك عنده ميزة اللقب.'))}</p>`:'';
      popup(`<div class="mjpop-ic">🤔</div><h2>${esc(msg)}</h2>${note}`,[{t:tx('Save anyway','احفظ'),fn:()=>exSave(true)},{t:noF?tx('Add a frame','أضف برواز'):tx('Add a name','أضف اسم'),pri:1,fn:()=>noF?pickExFrame():$('exName').focus()}]);
      return;
    }
  }
  doExSave(name);
}
async function doExSave(name){
  const c=exCostNow();
  if(!D.isAdmin&&((S.sup.canvas|0)<c.canvas||(S.sup.paint|0)<c.paint)){
    popup(`<div class="mjpop-ic">🎨</div><h2>${esc(tx('Not enough supplies','ما عندك أدوات كافية'))}</h2><p>${esc(tx(`This painting needs 🖼️ ${c.canvas} and 🎨 ${c.paint}.`,`هذي اللوحة تحتاج 🖼️ ${c.canvas} و 🎨 ${c.paint}.`))}</p>`,[{t:tx('Buy more','اشترِ أكثر'),pri:1,fn:()=>X.openShop('supplies')},{t:tx('Close','إغلاق')}]);return}
  if(exFrame&&!D.isAdmin&&(S.frames[exFrame]|0)<1){exFrame=null;paintExFrame();D.toast(tx('That frame is used up.','خلص هذا البرواز.'),true);return}
  const t=document.createElement('canvas');t.width=t.height=480;t.getContext('2d').drawImage(D.artBase,0,0,480,480);
  let img=t.toDataURL('image/jpeg',0.75);if(img.length>190000)img=t.toDataURL('image/jpeg',0.5);
  if(img.length>190000){$('anote').textContent=tx('This drawing is too big to save. Try fewer details.','الرسمة كبيرة وايد. جرّب تفاصيل أقل.');return}
  $('asave').disabled=true;
  try{
    if(exPaintOver){ // paint over: same painting, new picture
      const p=exPaintOver,o={[`posts/${p.pid}/img`]:img,[`posts/${p.pid}/pov`]:1,...perkUsedUpd('paint')};
      if(p.uid!==D.me)o[`posts/${p.pid}/mp`]=null; // name value only stays on the artist's own work
      if(await eco(o,{sup:{paint:-c.paint}})){delete PC[p.pid];X.artBg=null;D.toast('✓ '+tx('Painted over!','انرسمت من جديد!'));exOn=false;exPaintOver=null;D.backPage();openPainting(p.pid)}
      return;
    }
    const sr=(await get(r('drafts/'+D.me))).val()||{};
    if(Object.keys(sr).length>=showroomMax()){showroomFull();return}
    const pid=push(r('posts')).key,o={};
    o[`posts/${pid}`]={uid:D.me,name:D.acct.name,word:name,img,at:serverTimestamp(),likes:0,own:D.me,ownName:D.acct.name,ex:1,cv:c.canvas||1,pt:c.paint||null,fr:exFrame||null,mp:lvl()>=MPLV&&!D.isAdmin?1:null,rd:1};
    o[`drafts/${D.me}/${pid}`]=serverTimestamp();
    if(exFrame&&!D.isAdmin)o[`users/${D.me}/frames/${exFrame}`]=(S.frames[exFrame]|0)-1;
    if(await eco(o,{sup:{canvas:-c.canvas,paint:-c.paint}})){
      exOn=false;D.backPage();D.toast('🖼️ '+tx('Saved to your Showroom!','انحفظت في معرضك!'));D.confetti&&D.confetti();
      setTimeout(()=>openPainting(pid),300);
    }
  }catch(e){D.wErr(e)}finally{$('asave').disabled=false}
}
function showroomFull(){
  popup(`<div class="mjpop-ic">🖼️</div><h2>${esc(tx('Your Showroom is full','معرضك مليان'))}</h2><p>${esc(tx(`You have ${showroomMax()} spots. You get 1 more every 2 levels (up to ${E('showroomMax')}). Sell to game, Break or sell a painting to make room.`,`عندك ${showroomMax()} أماكن. يزيد مكان كل مستويين (لين ${E('showroomMax')}). بيع للعبة أو فكّك أو بيع لوحة عشان تفضي مكان.`))}</p>`,[{t:tx('OK','تمام'),pri:1}]);
}
X.showroomFull=showroomFull;

/* =====================================================================
   THE PAINTING PAGE
   ===================================================================== */
let ppPid=null;
async function openPainting(pid){
  setTimeout(()=>watchPainting(pid),0);
  const p=await loadP(pid,true);
  if(!p||p.st==='x'){D.toast(tx('This painting is gone.','هذي اللوحة مو موجودة.'),true);return}
  p.pid=pid;ppPid=pid;
  const mine=isMine(p),f=FR(p.fr),coll=p.st==='c',adminP=own(p)===adminUid();
  const by=(await byHtml(p,true))+wallBadge(pid);
  const oName=coll?tx('the Museum','المتحف'):D.n15(ownName(p));
  const liked=!!(p.likers&&p.likers[D.me]);
  let h=`<div class="pbig">${framed(p)}</div>
   <div class="ptitle2"><span data-pname style="cursor:pointer">${esc(nameOf(p))}</span>
     <button class="mini" data-like ${liked||p.uid===D.me?'disabled':''}>${liked?'❤️':'🤍'} <b>${p.likes|0}</b></button></div>
   <div class="pmeta">${by}<span>·</span><span>${esc(tx('owned by','يملكها'))} <b ${coll?'':`data-prof="${esc(own(p))}" data-pn="${esc(ownName(p))}"`} style="cursor:pointer">${esc(oName)}</b></span></div>
   <div class="pmeta"><span>🖼 ${esc(f?frameName(f):tx('No frame','بدون برواز'))}</span>${p.listedAt?`<span>· ${esc(tx('listed','انعرضت'))} ${esc(D.fmtTime(p.listedAt))}</span>`:''}${p.mp?`<span>· 👑 ${esc(tx('Masterpiece name','اسم التحفة'))}</span>`:''}</div>`;
  h+=await priceBox(p,mine,coll,adminP);
  if(mine&&!coll)h+=ownerTools(p);
  if(D.isAdmin)h+=adminTools(p);
  h+=await commentsHtml(p);
  const el=page('ptPg','🖼️ '+tx('Painting','اللوحة'),h);
  {const h1=el.querySelector('.mjhead h1');if(h1)h1.textContent=nameOf(p)}
  const hd=el.querySelector('.mjhead');if(hd&&!hd.querySelector('[data-share]')){const b=hd.lastElementChild;b.outerHTML=`<button class="mini" data-share>📤 ${esc(tx('Share','شارك'))}</button>`}
  wirePainting(el,p);
}
X.openPainting=openPainting;
/* the open painting page follows the painting live: likes, comments, bids, price and owner change on screen for everyone */
let ptWatch=null,ptWatchPid=null,ptT=0;
function watchPainting(pid){
  if(ptWatchPid===pid)return;if(ptWatch){try{ptWatch()}catch(e){}}ptWatch=null;ptWatchPid=pid;let first=true;
  try{ptWatch=onValue(r('posts/'+pid),sn=>{if(first){first=false;return}const v=sn.val();if(v){PC[pid]=v;D.postCache[pid]=v}
    clearTimeout(ptT);ptT=setTimeout(()=>{const pg=$('ptPg');if(!pg||pg.hidden||ppPid!==pid){if(ptWatch){try{ptWatch()}catch(e){}}ptWatch=null;ptWatchPid=null;return}
      if(document.querySelector('.mjwrap'))return; // don't redraw under an open pop-up
      const inp=pg.querySelector('[data-cinp]'),txt=inp?inp.value:'',foc=document.activeElement===inp;
      Promise.resolve(openPainting(pid)).then(()=>{const i2=pg.querySelector('[data-cinp]');if(i2&&txt){i2.value=txt;if(foc)i2.focus()}})},300)},()=>{})}catch(e){}
}
let ADMIN_UID=null;const adminUid=()=>ADMIN_UID;
get(r('config/adminUid')).then(s=>{ADMIN_UID=s.val()}).catch(()=>{});

async function priceBox(p,mine,coll,adminP){
  const last=p.lastSold?`<div class="ltag">${esc(tx('Last sold for','آخر بيعة بـ'))} 🪙 ${fmt(p.lastSold)}</div>`:'';
  if(coll){
    return `<div class="pbox"><b>🏛️ ${esc(tx('Museum Collection','مقتنيات المتحف'))} <button class="help" data-help="collection">?</button></b><div class="big">🪙 ${fmt(p.cp||collPrice(p))}</div>${last}
      ${D.isAdmin?'':`<button class="pri" data-collbuy>${esc(tx('Buy from the Museum','اشترِ من المتحف'))}</button>`}</div>`;
  }
  if(adminP||(p.uid===adminUid()&&!p.own))return `<div class="pbox"><b>⭐ ${esc(tx('From the admin. Just for looking!','من الأدمن. للمشاهدة بس!'))}</b></div>`;
  let h='<div class="pbox">';
  if(p.price>0){
    const f=FR(p.fr),tot=totalOf(p);
    h+=`<div style="display:flex;justify-content:space-between;align-items:center"><span class="ptag" style="font-size:15px">🪙 ${fmt(tot)}</span><span class="ltag">${esc(tx('For sale','للبيع'))}</span></div>
      <div class="ltag">${esc(tx('Painting','اللوحة'))} ${fmt(p.price)}${f?` + ${esc(tx('frame','برواز'))} ${fmt(frameVal(f))}`:''}${p.mp?` + 👑 ${fmt(E('mpValue'))}`:''} = 🪙 ${fmt(tot)}</div>${last}`;
    if(mine)h+=`<div class="pacts"><button data-setprice>✏️ ${esc(tx('Change price','غيّر السعر'))}</button><button data-stopsell>${esc(tx('Stop selling','وقّف البيع'))}</button></div>`;
    else if(!D.isAdmin)h+=`<button class="pri" data-buy>${esc(tx('Buy','اشترِ'))} 🪙 ${fmt(tot)}</button>`;
    h+=await offersHtml(p,mine,tot);
  }else{
    const t=p.top;
    h+=`<div style="display:flex;justify-content:space-between;align-items:center"><b>🔨 ${esc(tx('Top bid','أعلى مزايدة'))} <button class="help" data-help="bid">?</button></b><span class="btag" style="font-size:15px">${t?'🪙 '+fmt(t.a):esc(tx('No bids yet','ما في مزايدات'))}</span></div>
      ${t?`<div class="ltag">${esc(tx('by','من'))} <b data-prof="${esc(t.u)}" data-pn="${esc(t.n)}" style="cursor:pointer">${esc(D.n15(t.n))}</b></div>`:''}${p.minBid?`<div class="ltag">${esc(tx('Bids start at','المزايدة تبدأ من'))} 🪙 ${fmt(p.minBid)}</div>`:''}${last}`;
    if(mine){
      if(t)h+=feeLine(t.a)+`<div class="pacts"><button class="pri" data-accept>✅ ${esc(tx('Accept','اقبل'))} 🪙 ${fmt(t.a)}</button><button data-bidno="${esc(t.u)}">✕ ${esc(tx('Decline','ارفض'))}</button></div>`;
      h+=`<div class="pacts"><button data-setprice>🪙 ${esc(tx('Sell for a price','بيع بسعر'))}</button><button data-minbid>${esc(tx('Lowest bid','أقل مزايدة'))}</button></div>`;
    }else if(!D.isAdmin){
      const my=(S.mybids||{})[p.pid];
      h+=`<button class="pri" data-bid style="background:#7c3aed;border-color:#7c3aed">🔨 ${esc(my?tx('Raise my bid','زوّد مزايدتي'):tx('Bid','زايد'))}</button>${my?`<div class="ltag">${esc(tx('Your bid','مزايدتك'))}: 🪙 ${fmt(my)} ${t&&t.u===D.me?`<span class="st-g">✓ ${esc(tx('Highest','الأعلى'))}</span>`:`<span class="st-r">${esc(tx('Outbid','أحد زايد عليك'))}</span>`} · <a href="#" data-unbid>${esc(tx('Remove bid','اسحب المزايدة'))}</a></div>`:''}`;
    }
  }
  return h+'</div>';
}
function ownerTools(p){
  const f=FR(p.fr),isFav=!!(S.favs||{})[p.pid];
  const perkBtn=(id,lv,label)=>hasPerk(lv)?`<button data-perk="${id}">${label}</button>`:'';
  return `<div class="mjsec">🛠️ ${esc(tx('Your painting','لوحتك'))}</div><div class="pacts">
    <button data-chframe>🖼️ ${esc(f?tx('Change frame','غيّر البرواز'):tx('Add a frame','أضف برواز'))}</button>
    <button data-fav>${isFav?'⭐ '+esc(tx('In Favorites','في المفضّلة')):'☆ '+esc(tx('Add to Favorites','أضف للمفضّلة'))}</button>
    <button data-tobanner>🏳️ ${esc(tx('Use as banner','حطها غلاف'))}</button>
    <button data-sellgame>💰 ${esc(tx('Sell to game','بيع للعبة'))}</button>
    <button data-break>🔨 ${esc(tx('Break','فكّك'))}</button>
    ${!p.word?perkBtn('name',10,'🏷️ '+esc(tx('Name it','سمّها'))):perkBtn('rename',40,'✏️ '+esc(tx('Rename','غيّر الاسم')))}
    ${perkBtn('spot',30,'🔦 '+esc(tx('Spotlight','الأضواء')))}
    ${p.uid!==D.me?perkBtn('forge',70,'🥷 '+esc(tx('Forge','زوّر'))):''}
    ${perkBtn('paint',80,'🖌️ '+esc(tx('Paint over','ارسم فوقها')))}
  </div><div class="ltag" style="text-align:center">${esc(tx('Sell to game','بيع للعبة'))}: 🪙 ${fmt(gamePrice(p))} · ${esc(tx('Break','فكّك'))}: 🖼️ 1${breakGives(p).wood?` + 🪵 ${breakGives(p).wood}`:''} <button class="help" data-help="breakSell">?</button></div>`;
}
function adminTools(p){
  return `<div class="mjsec">👑 ${esc(tx('Admin','الأدمن'))}</div><div class="pacts">
    ${p.uid!==D.me&&p.st!=='c'?`<button data-hang>🖼️ ${esc(tx('Hang on my wall','علّقها على جداري'))}</button>`:''}
    <button data-admremove class="danger">🗑️ ${esc(tx('Remove painting','احذف اللوحة'))}</button>
    ${p.real?`<button data-unforge>↩️ ${esc(tx('Fix forgery','صلّح التزوير'))}</button>`:''}
    ${p.lastSold&&p.prevOwn?`<button data-undosale>↩️ ${esc(tx('Undo last sale','تراجع عن آخر بيعة'))}</button>`:''}
  </div>${p.real?`<div class="ltag">${esc(tx('Real artist','الرسّام الحقيقي'))}: ${esc(p.real.n||p.real.u)}</div>`:''}`;
}
async function commentsHtml(p){
  const cs=Object.entries(p.comments||{}).filter(([u])=>!(D.myBlocks||{})[u]).sort((a,b)=>(+b[1].at||0)-(+a[1].at||0));
  const mine=p.comments&&p.comments[D.me];
  return `<div class="mjsec">💬 ${esc(tx('Comments','التعليقات'))} (${cs.length})</div>
   ${mine||p.st==='c'?'':`<form data-cform class="exrow" style="display:flex;gap:8px"><input class="mjinput" data-cinp maxlength="60" placeholder="${esc(tx('Say something nice…','قول شي حلو…'))}" style="flex:1"><button class="pri">${esc(tx('Send','أرسل'))}</button></form>`}
   ${cs.map(([u,c])=>`<div class="cmt">${D.avFor(u,c.name)}<div><b data-prof="${esc(u)}" data-pn="${esc(c.name)}">${esc(D.n15(c.name))}</b><div>${esc(D.maskBad(c.text||''))}</div></div></div>`).join('')||`<p class="mjsub">${esc(tx('No comments yet.','ما في تعليقات للحين.'))}</p>`}`;
}
function wirePainting(el,p){
  const q=s=>el.querySelector(s),on=(s,f)=>{const b=q(s);if(b)b.onclick=e=>{e.preventDefault();f(e)}};
  el.querySelectorAll('[data-prof]').forEach(b=>b.onclick=()=>D.openProfile(b.dataset.prof,b.dataset.pn));
  wireHelp(el);D.avRefresh&&0;
  on('[data-like]',()=>likeIt(p));
  on('[data-pname]',()=>{if(!p.word)popup(`<div class="mjpop-ic">🏷️</div><h2>${esc(tx('Untitled','بدون اسم'))}</h2><p>${esc(tx('Only an owner with the Doodler title (level 10) can name an untitled painting. The name is permanent, which makes untitled paintings collectible!','بس المالك اللي عنده لقب رسّام على محوّل (مستوى ١٠) يقدر يسمّي لوحة بدون اسم. والاسم يثبت للأبد، عشان كذا اللوحات بدون اسم لها قيمة!'))}</p>`,[{t:tx('OK','تمام'),pri:1}])});
  on('[data-share]',()=>sharePainting(p));
  on('[data-buy]',()=>buyIt(p));on('[data-collbuy]',()=>buyColl(p));
  on('[data-bid]',()=>bidIt(p));on('[data-unbid]',()=>unbid(p.pid,true));
  on('[data-offer]',()=>makeOffer(p));on('[data-offwd]',()=>unbid(p.pid,true));on('[data-ctracc]',()=>acceptCounter(p));
  el.querySelectorAll('[data-offacc]').forEach(b=>b.onclick=()=>acceptOffer(p,b.dataset.offacc));
  el.querySelectorAll('[data-offctr]').forEach(b=>b.onclick=()=>counterOffer(p,b.dataset.offctr));
  el.querySelectorAll('[data-offdec]').forEach(b=>b.onclick=()=>declineOffer(p,b.dataset.offdec));
  on('[data-accept]',()=>acceptBid(p));on('[data-bidno]',b=>popup(`<h2>${esc(tx('Decline this bid?','ترفض هالمزايدة؟'))}</h2><p class="mjsub">${esc(tx('Their coins go back to them, and the next highest bid (if any) becomes the top bid.','ترجع له كوينزه، وأعلى مزايدة بعدها (إن وجدت) تصير الأعلى.'))}</p>`,[{t:tx('Decline','ارفض'),pri:1,fn:()=>declineBid(p,b.dataset.bidno)},{t:tx('Keep it','خلّها')}]));on('[data-setprice]',()=>setPrice(p));on('[data-stopsell]',()=>stopSell(p));on('[data-minbid]',()=>setMinBid(p));
  on('[data-chframe]',()=>changeFrame(p));on('[data-fav]',()=>toggleFav(p));on('[data-tobanner]',()=>useBanner(p));
  on('[data-sellgame]',()=>sellToGame(p));on('[data-break]',()=>breakIt(p));
  el.querySelectorAll('[data-perk]').forEach(b=>b.onclick=()=>usePerk(b.dataset.perk,p));
  on('[data-hang]',()=>X.hangOnWall&&X.hangOnWall(p));on('[data-admremove]',()=>admRemove(p));on('[data-unforge]',()=>admUnforge(p));on('[data-undosale]',()=>admUndoSale(p));
  const cf=q('[data-cform]');if(cf)cf.onsubmit=e=>{e.preventDefault();commentIt(p,q('[data-cinp]').value)};
}
const reopen=pid=>{delete PC[pid];if(!$('ptPg')||$('ptPg').hidden)return;openPainting(pid)};

async function likeIt(p){
  if(p.uid===D.me||(p.likers&&p.likers[D.me]))return;
  try{const nk=push(r('notifs/'+p.uid)).key;
    await update(D.ref(D.db),{[`posts/${p.pid}/likers/${D.me}`]:true,[`posts/${p.pid}/likes`]:increment(1),[`lbArt/${D.weekId()}/${p.pid}`]:increment(1),[`users/${p.uid}/stats/likes`]:increment(1),
      [`notifs/${p.uid}/${nk}`]:{type:'like',from:D.me,fromName:D.acct.name,pid:p.pid,word:p.word||'',at:serverTimestamp()}});
    reopen(p.pid)}catch(e){D.wErr(e)}
}
async function commentIt(p,v){
  v=String(v||'').trim().replace(/\s+/g,' ').slice(0,60);if(!v)return;
  if(/(https?:|www\.)/i.test(v)){D.toast(tx('No links please.','بدون روابط لو سمحت.'),true);return}
  try{const to=own(p)===D.me?p.uid:own(p),nk=push(r('notifs/'+to)).key,o={[`posts/${p.pid}/comments/${D.me}`]:{name:D.acct.name,text:v,at:serverTimestamp()}};
    if(to!==D.me)o[`notifs/${to}/${nk}`]={type:'comment',from:D.me,fromName:D.acct.name,pid:p.pid,word:p.word||'',text:D.maskBad(v),at:serverTimestamp()};
    await update(D.ref(D.db),o);reopen(p.pid)}catch(e){D.wErr(e)}
}

/* =====================================================================
   SELLING, BUYING, BIDDING
   ===================================================================== */
function numSheet(title,html,init,min,max,cb,extra){
  popup(`<h2>${esc(title)}</h2>${html||''}<div class="exrow" style="display:flex;gap:8px;align-items:center;justify-content:center"><span style="font-size:22px">🪙</span><input class="mjinput" type="number" inputmode="numeric" data-n value="${init}" min="${min}" max="${max}" style="max-width:160px;font-size:20px;text-align:center"></div><div data-live></div>`,
    [{t:tx('OK','تمام'),pri:1,fn:()=>{}},{t:tx('Cancel','إلغاء')}]);
  const w=document.querySelector('.mjwrap:last-child'),inp=w.querySelector('[data-n]'),live=w.querySelector('[data-live]');
  const upd=()=>{live.innerHTML=extra?extra(Math.round(+inp.value||0)):''};inp.oninput=upd;upd();setTimeout(()=>inp.select(),60);
  w.querySelector('[data-i="0"]').onclick=e=>{e.stopPropagation();const n=Math.round(+inp.value);if(!(n>=min&&n<=max)){D.toast(tx(`Pick a number from ${min} to ${max}.`,`اختر رقم من ${min} إلى ${max}.`),true);return}w.remove();cb(n)};
}
function setPrice(p){
  const ex=extraOf(p),clearOk=hasPerk(50)&&perkLeft('clear')>0,minTot=p.lastSold&&!clearOk?p.lastSold+1:0;
  const minP=Math.max(E('minPrice'),minTot-ex);
  numSheet(tx('Sell for a price','بيع بسعر'),`${costBox(p)}<div style="text-align:center;font-size:17px;font-weight:900;margin:10px 0 2px">🎨 ${esc(tx('Place a value for your artwork!','حط قيمة لتحفتك الفنية!'))}</div><p class="mjsub">${esc(tx('Type YOUR value for the art itself. The frame and supplies are always added on top, so nobody gets them for less than they cost.','اكتب قيمتك أنت للرسمة نفسها. البرواز والأدوات دايمًا تنضاف فوقها، عشان محد ياخذهم بأقل من قيمتهم.'))}${p.lastSold?'<br>'+esc(tx(`Last sold for 🪙 ${p.lastSold}, so the total must be higher.`,`آخر بيعة بـ 🪙 ${p.lastSold}، فلازم المجموع يكون أعلى.`)):''}</p><div class="ltag" style="text-align:center;font-weight:800">${esc(tx(`Your value: lowest 🪙 ${fmt(minP)} · highest 🪙 ${fmt(E('maxPrice'))}`,`قيمتك: أقلها 🪙 ${fmt(minP)} · أعلاها 🪙 ${fmt(E('maxPrice'))}`))}</div>`,
    Math.max(p.price||50,minP),minP,E('maxPrice'),async n=>{
      const tot=n+ex,o={[`posts/${p.pid}/price`]:n,[`posts/${p.pid}/listedAt`]:serverTimestamp()};
      if(p.lastSold&&tot<=p.lastSold){if(!clearOk){D.toast(tx('Too low.','أقل من اللازم.'),true);return}Object.assign(o,perkUsedUpd('clear'))}
      try{await update(D.ref(D.db),o);D.toast('✓ '+tx('Listed in the Museum','انعرضت في المتحف'));reopen(p.pid)}catch(e){D.wErr(e)}
    },n=>{const tot=n+ex;return `${n<minP?`<div class="st-r" style="text-align:center;font-weight:800">${esc(tx(`Too low. The lowest price is 🪙 ${fmt(minP)}.`,`أقل من اللازم. أقل سعر 🪙 ${fmt(minP)}.`))}</div>`:''}<div style="margin:8px 0 4px;padding:10px;border-radius:14px;background:#ffd34d;color:#2a2000;text-align:center"><div style="font-size:13px;font-weight:700">${esc(tx(`Your value ${fmt(n)} + frame & supplies ${fmt(ex)}`,`قيمتك ${fmt(n)} + البرواز والأدوات ${fmt(ex)}`))}</div><div style="font-size:24px;font-weight:900;margin-top:2px">${esc(tx('Buyer pays','المشتري يدفع'))} 🪙 ${fmt(tot)}</div><div style="font-size:12px;font-weight:700;opacity:.8">${esc(tx('This is the final price in the Museum','هذا السعر النهائي في المتحف'))}</div></div>${feeLine(tot)}${p.lastSold&&tot<=p.lastSold?`<div class="st-r" style="text-align:center">${esc(clearOk?tx('Below last price: uses your Clearance perk','أقل من آخر سعر: بتستخدم ميزة التصفية'):tx('Must be higher than the last price','لازم أعلى من آخر سعر'))}</div>`:''}`});
}
async function stopSell(p){try{await update(r('posts/'+p.pid),{price:null,listedAt:null});reopen(p.pid)}catch(e){D.wErr(e)}}
function setMinBid(p){numSheet(tx('Lowest bid','أقل مزايدة'),`<p class="mjsub">${esc(tx('Bids must start at this. 0 = any amount.','المزايدات تبدأ من هذا الرقم. ٠ = أي مبلغ.'))}</p>`,p.minBid||0,0,E('maxPrice'),async n=>{try{await update(r('posts/'+p.pid),{minBid:n||null});reopen(p.pid)}catch(e){D.wErr(e)}})}
function needMarket(){
  if(D.isAdmin){D.toast(tx('The admin stays out of the market.','الأدمن برا السوق.'),true);return false}
  if(!marketOn()){popup(`<div class="mjpop-ic">🔒</div><h2>${esc(tx('Buying unlocks at level','الشراء ينفتح بمستوى'))} ${E('marketLevel')}</h2><p>${esc(tx('Play a couple of games to unlock buying and bidding in the Museum.','العب كم لعبة عشان ينفتح لك الشراء والمزايدة في المتحف.'))}</p>`,[{t:tx('OK','تمام'),pri:1}]);return false}
  return true;
}
async function roomForOne(){const sr=(await get(r('drafts/'+D.me))).val()||{};if(Object.keys(sr).length>=showroomMax()){showroomFull();return false}return true}
function hofRec(p,a){const k=push(r('hof')).key;return {[`hof/${k}`]:{pid:p.pid,a,at:serverTimestamp(),uid:p.uid,name:p.name,own:D.me,ownName:D.acct.name,sel:own(p),selName:ownName(p),word:p.word||''}}}
function moveTo(p,uid,name,a,o){ // ownership change, shared by buy, accept and Collection
  Object.assign(o,{[`posts/${p.pid}/own`]:uid,[`posts/${p.pid}/ownName`]:name,[`posts/${p.pid}/rd`]:(p.rd|0)+1,[`posts/${p.pid}/price`]:null,[`posts/${p.pid}/top`]:null,
    [`posts/${p.pid}/minBid`]:null,[`posts/${p.pid}/listedAt`]:null,[`posts/${p.pid}/spot`]:null,[`posts/${p.pid}/st`]:null,[`posts/${p.pid}/cp`]:null,
    [`posts/${p.pid}/prevOwn`]:own(p),[`posts/${p.pid}/prevOwnName`]:ownName(p),[`bids/${p.pid}`]:null,[`drafts/${uid}/${p.pid}`]:serverTimestamp()});
  if(a)o[`posts/${p.pid}/lastSold`]=a;
  const was=own(p);if(was&&was!=='museum'){o[`drafts/${was}/${p.pid}`]=null} // (the seller's Favorites clean themselves on the seller's phone: the buyer may not write there)
  return o;
}
async function buyIt(p){
  if(!needMarket())return;p=await loadP(p.pid,true);if(!p||!(p.price>0)||isMine(p)){reopen(p&&p.pid);return}p.pid=ppPid;
  const tot=totalOf(p);
  popup(`<div class="pbig" style="width:150px">${framed(p)}</div><h2>${esc(tx('Buy','اشترِ'))} “${esc(nameOf(p))}”?</h2><p class="mjbig">🪙 ${fmt(tot)}</p>`,[{t:tx('Buy','اشترِ'),pri:1,fn:async()=>{
    if(!(await roomForOne()))return;
    const o=moveTo(p,D.me,D.acct.name,tot,{});Object.assign(o,hofRec(p,tot),payTo(own(p),{kind:'sale',coins:afterFee(tot),pname:p.word||'',pid:p.pid}));
    const k=push(r('notifs/'+own(p))).key;o[`notifs/${own(p)}/${k}`]={type:'sold',from:D.me,fromName:D.acct.name,pid:p.pid,word:p.word||'',a:tot,at:serverTimestamp()};
    const held=(S.mybids||{})[p.pid]|0;if(held)o[`users/${D.me}/bids/${p.pid}`]=null;
    try{if(await eco(o,{coinsDelta:-tot+held,xp:X.tradeXp('Bought')})){D.toast('🎉 '+tx('It is yours!','صارت لك!'));D.confetti&&D.confetti();reopen(p.pid)}}catch(e){D.wErr(e)}
  }},{t:tx('Cancel','إلغاء')}]);
}
async function buyColl(p){
  if(!needMarket())return;p=await loadP(p.pid,true);if(!p||p.st!=='c'){reopen(ppPid);return}p.pid=ppPid;const cp=p.cp||collPrice(p);
  popup(`<div class="pbig" style="width:150px">${framed(p)}</div><h2>${esc(tx('Buy from the Museum Collection?','تشتريها من مقتنيات المتحف؟'))}</h2><p class="mjbig">🪙 ${fmt(cp)}</p><p class="mjsub">${esc(tx('The artist gets a small tip.','الرسّام ياخذ إكرامية صغيرة.'))}</p>`,[{t:tx('Buy','اشترِ'),pri:1,fn:async()=>{
    if(!(await roomForOne()))return;
    const o=moveTo(p,D.me,D.acct.name,0,{});o[`posts/${p.pid}/brk`]=null;
    if(p.uid!==D.me){Object.assign(o,payTo(p.uid,{kind:'tip',coins:E('artistTip'),pname:p.word||''}));const k=push(r('notifs/'+p.uid)).key;o[`notifs/${p.uid}/${k}`]={type:'coll',from:D.me,fromName:D.acct.name,pid:p.pid,word:p.word||'',at:serverTimestamp()}}
    try{if(await eco(o,{coinsDelta:-cp})){D.toast('🎉 '+tx('It is yours!','صارت لك!'));reopen(p.pid)}}catch(e){D.wErr(e)}
  }},{t:tx('Cancel','إلغاء')}]);
}
/* =====================================================================
   OFFERS on paintings that are for sale: offer less (with a message); the owner
   can Accept, Decline or Counter; the buyer can accept the counter or withdraw.
   An offer is a held bid (bids/{pid}/{uid} with o:1), so coins come back the same way.
   ===================================================================== */
async function offersHtml(p,mine,tot){
  let all={};try{all=(await get(r('bids/'+p.pid))).val()||{}}catch(e){}
  const dec=p.dec||{},ctr=p.ctr||{};
  const live=Object.entries(all).filter(([u,b])=>b&&b.o&&(b.rd|0)===(p.rd|0)&&!((+dec[u]||0)>(+b.at||0)));
  let h='';
  if(mine){
    h+=`<div class="offbox"><b>🤝 ${esc(tx('Offers','العروض'))} (${live.length})</b>`;
    if(!live.length)h+=`<div class="mjsub">${esc(tx('No offers yet. Buyers can offer less than your price.','ما في عروض للحين. المشترين يقدرون يعرضون أقل من سعرك.'))}</div>`;
    for(const [u,b] of live.sort((x,y)=>y[1].a-x[1].a)){const c=ctr[u]&&(+ctr[u].at||0)>(+b.at||0)?ctr[u]:null;
      h+=`<div class="offrow"><div><b data-prof="${esc(u)}" data-pn="${esc(b.n)}" style="cursor:pointer">${esc(D.n15(b.n))}</b> · 🪙 ${fmt(b.a)}${b.m?`<div class="offmsg">“${esc(D.maskBad(b.m))}”</div>`:''}${c?`<div class="ltag">${esc(tx('You countered','رديت بسعر'))} 🪙 ${fmt(c.a)}</div>`:''}</div>
        <div class="offbtns"><button class="pri mini" data-offacc="${esc(u)}">✅ ${esc(tx('Accept','اقبل'))}</button><button class="mini" data-offctr="${esc(u)}">↔️ ${esc(tx('Counter','رد بسعر'))}</button><button class="mini" data-offdec="${esc(u)}">✕ ${esc(tx('Decline','ارفض'))}</button></div></div>`}
    h+='</div>';
  }else if(!D.isAdmin){
    const myO=all[D.me]&&all[D.me].o&&(all[D.me].rd|0)===(p.rd|0)?all[D.me]:null;
    if(myO){const c=ctr[D.me]&&(+ctr[D.me].at||0)>(+myO.at||0)?ctr[D.me]:null;
      h+=`<div class="offbox"><div class="ltag">🤝 ${esc(tx('Your offer','عرضك'))}: 🪙 ${fmt(myO.a)} · ${esc(tx('waiting for the owner','ينتظر رد المالك'))}</div>`;
      if(c)h+=`<div class="offrow"><div><b>↔️ ${esc(tx('The owner countered','المالك رد بسعر'))}: 🪙 ${fmt(c.a)}</b>${c.m?`<div class="offmsg">“${esc(D.maskBad(c.m))}”</div>`:''}</div><div class="offbtns"><button class="pri mini" data-ctracc>✅ ${esc(tx('Buy for','اشترِ بـ'))} 🪙 ${fmt(c.a)}</button></div></div>`;
      h+=`<button class="mini" data-offwd>${esc(tx('Withdraw my offer','اسحب عرضي'))}</button></div>`}
    else h+=`<button data-offer>🤝 ${esc(tx('Make an offer','قدّم عرض'))}</button>`;
  }
  return h;
}
function offerSheet(title,sub,min,max,cb){
  popup(`<h2>${esc(title)}</h2><p class="mjsub">${esc(sub)}</p><input class="mjinput" type="number" inputmode="numeric" data-oa min="${min}" max="${max}" value="${min}"><input class="mjinput" data-om maxlength="100" placeholder="${esc(tx('Add a message (optional)','أضف رسالة (اختياري)'))}"><div class="ltag" style="text-align:center">${esc(tx(`From 🪙 ${fmt(min)} to 🪙 ${fmt(max)}`,`من 🪙 ${fmt(min)} إلى 🪙 ${fmt(max)}`))}</div>`,
    [{t:tx('Send','أرسل'),pri:1,fn:()=>{}},{t:tx('Cancel','إلغاء')}]);
  const w=document.querySelector('.mjwrap:last-child');
  w.querySelector('[data-i="0"]').onclick=e=>{e.stopPropagation();const a=Math.round(+w.querySelector('[data-oa]').value||0),m=w.querySelector('[data-om]').value.trim().replace(/\s+/g,' ').slice(0,100);
    if(!(a>=min&&a<=max)){D.toast(tx(`Pick a number from ${min} to ${max}.`,`اختر رقم من ${min} إلى ${max}.`),true);return}
    if(m&&(D.hasBad(m)||/(https?:|www\.)/i.test(m))){D.toast(tx('Please keep the message nice, with no links.','خل الرسالة حلوة وبدون روابط.'),true);return}
    w.remove();cb(a,m)};
}
async function makeOffer(p){
  if(!needMarket())return;p=await loadP(p.pid,true);if(!p||isMine(p)||!(p.price>0)){reopen(ppPid);return}p.pid=ppPid;
  const tot=totalOf(p),min=Math.max(lowestTotal(p),(p.lastSold|0)+1),max=tot-1;
  if(min>max){D.toast(tx('This price is already as low as it can go.','هذا السعر أقل شي ممكن.'),true);return}
  const held=(S.mybids||{})[p.pid]|0;
  offerSheet(tx('Make an offer','قدّم عرض'),tx('Offer less than the price. Your coins are held until the owner answers or you withdraw.','اعرض أقل من السعر. كوينزك تنحجز لين يرد المالك أو تسحب عرضك.'),min,max,async(a,m)=>{
    if((D.myCoins|0)+held<a){D.toast(tx('Not enough coins.','ما عندك كوينز كافية.'),true);return}
    const o={[`bids/${p.pid}/${D.me}`]:{a,n:D.acct.name,at:serverTimestamp(),rd:p.rd|0,o:1,m:m||null},[`users/${D.me}/bids/${p.pid}`]:a};
    const ow=own(p),k=push(r('notifs/'+ow)).key;o[`notifs/${ow}/${k}`]={type:'offer',from:D.me,fromName:D.acct.name,pid:p.pid,word:p.word||'',a,text:m||null,at:serverTimestamp()};
    try{if(await eco(o,{coinsDelta:-(a-held)})){S.mybids={...(S.mybids||{}),[p.pid]:a};D.toast('🤝 '+tx('Offer sent!','انرسل عرضك!'));reopen(p.pid)}}catch(e){D.wErr(e)}});
}
async function acceptOffer(p,u){
  p=await loadP(p.pid,true);if(!p||!isMine(p)){reopen(ppPid);return}p.pid=ppPid;
  const b=(await get(r(`bids/${p.pid}/${u}`))).val();if(!b||!b.o){D.toast(tx('That offer is gone.','هذا العرض راح.'),true);reopen(p.pid);return}
  const below=p.lastSold&&b.a<=p.lastSold;if(below&&!(hasPerk(50)&&perkLeft('clear')>0)){D.toast(tx(`Too low: it last sold for 🪙 ${p.lastSold}.`,`أقل من اللازم: آخر بيعة بـ 🪙 ${p.lastSold}.`),true);return}
  popup(`<h2>${esc(tx('Sell to','تبيعها على'))} ${esc(D.n15(b.n))}?</h2><p class="mjbig">🪙 ${fmt(b.a)}</p>${feeLine(b.a)}`,[{t:tx('Accept','اقبل'),pri:1,fn:async()=>{
    const o=moveTo(p,u,b.n,b.a,{});Object.assign(o,hofRec(p,b.a));o[`hof/${Object.keys(o).find(k=>k.startsWith('hof/')).slice(4)}`].own=u;
    const nk=push(r('notifs/'+u)).key;o[`notifs/${u}/${nk}`]={type:'won',from:D.me,fromName:D.acct.name,pid:p.pid,word:p.word||'',a:b.a,at:serverTimestamp()};
    if(below)Object.assign(o,perkUsedUpd('clear'));
    try{if(await eco(o,{coinsDelta:afterFee(b.a),xp:X.tradeXp('Sold')})){D.toast('💰 '+tx('Sold!','انباعت!'));closeMj('ptPg');X.refreshOpen()}}catch(e){D.wErr(e)}}},{t:tx('Cancel','إلغاء')}]);
}
async function declineOffer(p,u){
  const b=(await get(r(`bids/${p.pid}/${u}`))).val()||{};const k=push(r('notifs/'+u)).key;
  try{await update(D.ref(D.db),{[`posts/${p.pid}/dec/${u}`]:serverTimestamp(),[`notifs/${u}/${k}`]:{type:'declined',from:D.me,fromName:D.acct.name,pid:p.pid,word:p.word||'',a:b.a||0,at:serverTimestamp()}});D.toast('✓');reopen(p.pid)}catch(e){D.wErr(e)}
}
async function counterOffer(p,u){
  p=await loadP(p.pid,true);if(!p||!isMine(p))return;p.pid=ppPid;const b=(await get(r(`bids/${p.pid}/${u}`))).val();if(!b)return;
  const tot=totalOf(p),min=Math.max(b.a+1,lowestTotal(p),(p.lastSold|0)+1),max=tot;
  if(min>max){D.toast(tx('Their offer is already close to your price. Just accept it!','عرضه قريب من سعرك. اقبله!'),true);return}
  offerSheet(tx('Counter offer','رد بسعر'),tx(`${b.n} offered 🪙 ${b.a}. Send them your price.`,`${b.n} عرض 🪙 ${b.a}. أرسل له سعرك.`),min,max,async(a,m)=>{
    const k=push(r('notifs/'+u)).key;
    try{await update(D.ref(D.db),{[`posts/${p.pid}/ctr/${u}`]:{a,m:m||null,at:serverTimestamp()},[`notifs/${u}/${k}`]:{type:'counter',from:D.me,fromName:D.acct.name,pid:p.pid,word:p.word||'',a,text:m||null,at:serverTimestamp()}});D.toast('↔️ '+tx('Counter sent!','انرسل ردك!'));reopen(p.pid)}catch(e){D.wErr(e)}});
}
async function acceptCounter(p){
  if(!needMarket())return;p=await loadP(p.pid,true);if(!p||isMine(p)||!(p.price>0)){reopen(ppPid);return}p.pid=ppPid;
  const c=(p.ctr||{})[D.me];if(!c){reopen(p.pid);return}const a=c.a,held=(S.mybids||{})[p.pid]|0;
  popup(`<h2>${esc(tx('Buy for','اشترِ بـ'))} 🪙 ${fmt(a)}?</h2>`,[{t:tx('Buy','اشترِ'),pri:1,fn:async()=>{
    if(!(await roomForOne()))return;if((D.myCoins|0)+held<a){D.toast(tx('Not enough coins.','ما عندك كوينز كافية.'),true);return}
    const o=moveTo(p,D.me,D.acct.name,a,{});Object.assign(o,hofRec(p,a),payTo(own(p),{kind:'sale',coins:afterFee(a),pname:p.word||'',pid:p.pid}));
    o[`posts/${p.pid}/ctr`]=null;o[`posts/${p.pid}/dec`]=null;if(held)o[`users/${D.me}/bids/${p.pid}`]=null;
    const k=push(r('notifs/'+own(p))).key;o[`notifs/${own(p)}/${k}`]={type:'sold',from:D.me,fromName:D.acct.name,pid:p.pid,word:p.word||'',a,at:serverTimestamp()};
    try{if(await eco(o,{coinsDelta:-a+held,xp:X.tradeXp('Bought')})){D.toast('🎉 '+tx('It is yours!','صارت لك!'));D.confetti&&D.confetti();reopen(p.pid)}}catch(e){D.wErr(e)}}},{t:tx('Cancel','إلغاء')}]);
}
async function bidIt(p){
  if(!needMarket())return;p=await loadP(p.pid,true);if(!p||isMine(p)||p.price>0||p.st){reopen(ppPid);return}p.pid=ppPid;
  const mine=(S.mybids||{})[p.pid]|0,top=p.top?p.top.a:0,min=Math.max(top+1,p.minBid|0,(p.lastSold|0)+1,mine+1,lowestTotal(p));
  numSheet(tx('Your bid','مزايدتك'),`<p class="mjsub">${esc(tx('Your coins are held until you are outbid or remove your bid. Then they come back.','كوينزك تنحجز لين أحد يزايد عليك أو تسحب مزايدتك، وبعدها ترجع لك.'))}</p>${mine?`<p class="ltag">${esc(tx('Already held','محجوز'))}: 🪙 ${fmt(mine)}</p>`:''}`,
    min,min,E('maxPrice'),async a=>{
      const fresh=await loadP(p.pid,true);if(!fresh||fresh.top&&fresh.top.a>=a&&fresh.top.u!==D.me){D.toast(tx('Someone bid higher. Try again!','أحد زايد أعلى. جرّب مرة ثانية!'),true);reopen(p.pid);return}
      const o={[`bids/${p.pid}/${D.me}`]:{a,n:D.acct.name,at:serverTimestamp(),rd:fresh.rd|0},[`users/${D.me}/bids/${p.pid}`]:a,[`posts/${p.pid}/top`]:{u:D.me,n:D.acct.name,a}};
      const ok=own(fresh),k=push(r('notifs/'+ok)).key;o[`notifs/${ok}/${k}`]={type:'bid',from:D.me,fromName:D.acct.name,pid:p.pid,word:fresh.word||'',a,at:serverTimestamp()};
      if(fresh.top&&fresh.top.u!==D.me){const k2=push(r('notifs/'+fresh.top.u)).key;o[`notifs/${fresh.top.u}/${k2}`]={type:'outbid',from:D.me,fromName:D.acct.name,pid:p.pid,word:fresh.word||'',a,at:serverTimestamp()}}
      try{if(await eco(o,{coinsDelta:-(a-mine)})){S.mybids={...(S.mybids||{}),[p.pid]:a};D.toast('🔨 '+tx('Bid placed!','انحطت مزايدتك!'));reopen(p.pid)}}catch(e){D.wErr(e)}
    },a=>`<div class="ltag" style="text-align:center">${esc(tx('Held from your coins now','ينحجز من كوينزك الحين'))}: 🪙 ${fmt(Math.max(0,a-mine))}</div>`);
}
async function unbid(pid,ask){
  const a=(S.mybids||{})[pid]|0;if(!a)return;
  const go=async()=>{try{
    const o={[`bids/${pid}/${D.me}`]:null,[`users/${D.me}/bids/${pid}`]:null,[`users/${D.me}/refundPid`]:pid};
    const p=await loadP(pid,true);
    if(p&&p.top&&p.top.u===D.me){const all=(await get(r('bids/'+pid))).val()||{};delete all[D.me];
      const best=Object.entries(all).filter(([u,b])=>b&&(b.rd|0)===(p.rd|0)).sort((x,y)=>y[1].a-x[1].a)[0];o[`posts/${pid}/top`]=best?{u:best[0],n:best[1].n,a:best[1].a}:null}
    if(await eco(o,{coinsDelta:a,refund:1})){delete S.mybids[pid];D.toast('↩️ '+tx('Bid removed. Your coins are back.','انسحبت المزايدة ورجعت كوينزك.'));reopen(pid);X.refreshOpen()}
  }catch(e){D.wErr(e)}};
  if(ask)popup(`<h2>${esc(tx('Remove your bid?','تسحب مزايدتك؟'))}</h2><p>🪙 ${fmt(a)} ${esc(tx('comes back to you.','ترجع لك.'))}</p>`,[{t:tx('Remove','اسحب'),danger:1,fn:go},{t:tx('Cancel','إلغاء')}]);else go();
}
async function declineBid(p,u){
  const pid=typeof p==='string'?p:p.pid;p=await loadP(pid,true);if(p)p={...p,pid};if(!p||!isMine(p)){D.toast(tx('This painting isn\'t yours anymore.','هاللوحة مو لك الحين.'),true);return false}
  const all=(await get(r('bids/'+p.pid))).val()||{},b=all[u];if(!b||(b.rd|0)!==(p.rd|0)){D.toast(tx('That bid has already ended.','هالمزايدة خلصت.'),true);return false}
  const dec={...(p.dec||{}),[u]:D.now()};
  let next=null;for(const [k,v] of Object.entries(all)){if(k===u||!v||v.o||(v.rd|0)!==(p.rd|0)||(+dec[k]||0)>(+v.at||0))continue;if(!next||v.a>next.a)next={u:k,n:v.n,a:v.a}}
  const k=push(r('notifs/'+u)).key;
  try{await update(D.ref(D.db),{[`posts/${p.pid}/dec/${u}`]:serverTimestamp(),[`posts/${p.pid}/top`]:next,[`notifs/${u}/${k}`]:{type:'bidno',from:D.me,fromName:D.acct.name,pid:p.pid,word:p.word||'',a:b.a||0,at:serverTimestamp()}});
    D.toast('✓ '+tx('Bid declined. Their coins go back to them.','رفضت المزايدة. ترجع له كوينزه.'));reopen(p.pid);return true}catch(e){D.wErr(e);return false}
}
X.declineBid=declineBid;
async function acceptBid(p){
  p=await loadP(p.pid,true);if(!p||!isMine(p)||!p.top){reopen(ppPid);return}p.pid=ppPid;const t=p.top;
  const b=(await get(r(`bids/${p.pid}/${t.u}`))).val();if(!b||b.a!==t.a){D.toast(tx('That bid changed. Look again.','المزايدة تغيّرت. شوف مرة ثانية.'),true);reopen(p.pid);return}
  const below=p.lastSold&&t.a<=p.lastSold;if(below&&!(hasPerk(50)&&perkLeft('clear')>0)){popup(`<h2>${esc(tx('Too low','أقل من اللازم'))}</h2><p>${esc(tx(`This painting last sold for 🪙 ${p.lastSold}. A new sale must be higher. You can still Sell it to the game or Break it.`,`آخر بيعة لهذي اللوحة بـ 🪙 ${p.lastSold}. البيعة الجاية لازم أعلى. تقدر تبيعها للعبة أو تفكّكها.`))}</p>`,[{t:tx('OK','تمام'),pri:1}]);return}
  popup(`<h2>${esc(tx('Sell to','تبيعها على'))} ${esc(D.n15(t.n))}?</h2><p class="mjbig">🪙 ${fmt(t.a)}</p>${feeLine(t.a)}`,[{t:tx('Accept','اقبل'),pri:1,fn:async()=>{
    const o=moveTo(p,t.u,t.n,t.a,{});
    const k=push(r('hof')).key;o[`hof/${k}`]={pid:p.pid,a:t.a,at:serverTimestamp(),uid:p.uid,name:p.name,own:t.u,ownName:t.n,sel:D.me,selName:D.acct.name,word:p.word||''};
    const nk=push(r('notifs/'+t.u)).key;o[`notifs/${t.u}/${nk}`]={type:'won',from:D.me,fromName:D.acct.name,pid:p.pid,word:p.word||'',a:t.a,at:serverTimestamp()};
    if(below)Object.assign(o,perkUsedUpd('clear'));
    try{if(await eco(o,{coinsDelta:afterFee(t.a),xp:X.tradeXp('Sold')})){D.toast('💰 '+tx('Sold!','انباعت!'));D.closePages&&0;closeMj('ptPg');X.refreshOpen()}}catch(e){D.wErr(e)}
  }},{t:tx('Cancel','إلغاء')}]);
}
/* my held bids: give coins back when a bid round ends without me winning */
let bidsOff=null;
function watchBids(){
  if(bidsOff)bidsOff();S.mybids={};if(!D.me)return;
  bidsOff=onValue(r(`users/${D.me}/bids`),async s=>{
    S.mybids=s.val()||{};badge();
    for(const [pid,a] of Object.entries(S.mybids)){
      try{const [p,b]=await Promise.all([loadP(pid,true),get(r(`bids/${pid}/${D.me}`)).then(x=>x.val())]);
        if(p&&own(p)===D.me){await update(r(`users/${D.me}/bids`),{[pid]:null});continue} // I won: coins were paid
        const declined=b&&p&&(+((p.dec||{})[D.me])||0)>(+b.at||0);
        if(!b||!p||(b.rd|0)!==(p.rd|0)||declined){ // round over, painting gone or offer declined: refund
          await eco({[`users/${D.me}/bids/${pid}`]:null,[`bids/${pid}/${D.me}`]:null,[`users/${D.me}/refundPid`]:pid},{coinsDelta:+a||0,refund:1});
          D.toast('↩️ '+tx(`Your bid on “${p?nameOf(p):'a painting'}” ended. 🪙 ${a} came back.`,`مزايدتك على “${p?nameOf(p):'لوحة'}” خلصت. رجعت لك 🪙 ${a}.`));
        }
      }catch(e){console.warn('bids',e)}
    }
  },()=>{});
}
X.unbid=unbid;

/* =====================================================================
   OWNER TOOLS: frame, Favorites, banner, Sell to game, Break
   ===================================================================== */
function changeFrame(p){
  const mine=X.FRAMES2.filter(f=>D.isAdmin?true:(S.frames[f.id]|0)>0||f.id===p.fr);
  popup(`<h2>🖼️ ${esc(tx('Change frame','غيّر البرواز'))}</h2><p class="mjsub">${esc(tx('The old frame goes back to your storage.','البرواز القديم يرجع لمخزنك.'))}</p><div class="mjgrid">
    <button class="mjit" data-pf=""><span class="pv fr" style="border:2px dashed #ccc"></span><span class="nm">${esc(tx('None','بدون'))}</span></button>
    ${mine.map(f=>`<button class="mjit" data-pf="${f.id}" ${f.id===p.fr?'style="outline:3px solid #2f5bff"':''}><span class="pv fr" style="${f.css}"></span><span class="nm">${esc(frameName(f))}</span><small>×${D.isAdmin?'∞':S.frames[f.id]|0}</small></button>`).join('')}</div>`,
    [{t:'🛍️ '+tx('Get frames','جيب براويز'),fn:()=>X.openShop('frames')},{t:tx('Close','إغلاق')}],{sheet:1});
  const w=document.querySelector('.mjwrap:last-child');
  w.querySelectorAll('[data-pf]').forEach(b=>b.onclick=async()=>{const nf=b.dataset.pf||null;w.remove();if(nf===(p.fr||null))return;
    const o={[`posts/${p.pid}/fr`]:nf};
    if(!D.isAdmin){if(p.fr&&FR(p.fr))o[`users/${D.me}/frames/${p.fr}`]=(S.frames[p.fr]|0)+1;if(nf)o[`users/${D.me}/frames/${nf}`]=(S.frames[nf]|0)-1+(nf===p.fr?1:0)}
    try{await update(D.ref(D.db),o);reopen(p.pid)}catch(e){D.wErr(e)}});
}
async function toggleFav(p){
  const favs=S.favs||{};
  if(favs[p.pid]){await remove(r(`users/${D.me}/favs/${p.pid}`)).catch(D.wErr);reopen(p.pid);return}
  if(Object.keys(favs).length>=6){D.toast(tx('Favorites is full (6). Take one out first.','المفضّلة مليانة (٦). شيل وحدة أول.'),true);return}
  await set(r(`users/${D.me}/favs/${p.pid}`),serverTimestamp()).catch(D.wErr);reopen(p.pid);
}
async function useBanner(p){try{const bn=p.uid===D.me?{t:'p',pid:p.pid}:{t:'b',pid:p.pid,by:p.uid,byName:p.name};await update(r(`users/${D.me}/prof`),{bn});D.toast('✓ '+tx('Banner set','تغيّر الغلاف'));X.applyMenuLook&&X.applyMenuLook()}catch(e){D.wErr(e)}}
function dayLeft(){const d=D.dayId(),e=S.eco||{};return D.isAdmin?99:Math.max(0,E('dayLimitSellBreak')-(e.sbd===d?(e.sbn|0):0))}
function dayUse(){const d=D.dayId(),e=S.eco||{};return {[`users/${D.me}/eco/sbd`]:d,[`users/${D.me}/eco/sbn`]:(e.sbd===d?(e.sbn|0):0)+1}}
function offMarket(p,o){Object.assign(o,{[`posts/${p.pid}/own`]:'museum',[`posts/${p.pid}/ownName`]:'Museum',[`posts/${p.pid}/rd`]:(p.rd|0)+1,[`posts/${p.pid}/price`]:null,[`posts/${p.pid}/top`]:null,[`posts/${p.pid}/minBid`]:null,
  [`posts/${p.pid}/listedAt`]:null,[`posts/${p.pid}/spot`]:null,[`bids/${p.pid}`]:null,[`drafts/${D.me}/${p.pid}`]:null,[`users/${D.me}/favs/${p.pid}`]:null,[`posts/${p.pid}/prevOwn`]:D.me,[`posts/${p.pid}/prevOwnName`]:D.acct.name});return o}
// a painting that's for sale has to come off sale first; offer to do it right here
function forSaleFirst(p,then){popup(`<div class="mjpop-ic">🏷️</div><h2>${esc(tx('This painting is for sale','هذي اللوحة معروضة للبيع'))}</h2><p>${esc(tx('Stop selling it first, then you can continue.','وقّف بيعها أول، بعدين تقدر تكمّل.'))}</p>`,
  [{t:tx('Stop selling & continue','وقّف البيع وكمّل'),pri:1,fn:async()=>{try{await update(r('posts/'+p.pid),{price:null,listedAt:null});p.price=null;p.listedAt=null;delete PC[p.pid];then()}catch(e){D.wErr(e)}}},{t:tx('Cancel','إلغاء')}])}
function sellToGame(p){
  if(dayLeft()<1){D.toast(tx(`You can Sell to game or Break ${E('dayLimitSellBreak')} a day. Come back tomorrow!`,`تقدر تبيع للعبة أو تفكّك ${E('dayLimitSellBreak')} باليوم. ارجع باجر!`),true);return}
  if(p.price>0){D.toast(tx("You can't sell it to the game while it's listed for sale. Stop selling it first.",'ما تقدر تبيعها للعبة وهي معروضة للبيع. وقّف بيعها أول.'),true);return}
  const g=gamePrice(p);
  popup(`<div class="mjpop-ic">💰</div><h2>${esc(tx('Sell to the game?','تبيعها للعبة؟'))}</h2><p class="mjbig">🪙 ${fmt(g)}</p><p class="mjsub">${esc(tx('It goes to the Museum Collection. Bids on it end and come back to the bidders.','تروح لمقتنيات المتحف. المزايدات عليها تنتهي وترجع لأصحابها.'))} · ${esc(tx('Left today','باقي اليوم'))}: ${dayLeft()}</p>`,[{t:tx('Sell','بيع'),pri:1,fn:async()=>{
    const o=offMarket(p,{});o[`posts/${p.pid}/st`]='c';o[`posts/${p.pid}/cp`]=collPrice(p);Object.assign(o,dayUse());
    try{if(await eco(o,{coinsDelta:g})){D.toast('💰 +'+g);closeMj('ptPg');X.refreshOpen()}}catch(e){D.wErr(e)}}},{t:tx('Cancel','إلغاء')}]);
}
function breakIt(p){
  if(dayLeft()<1){D.toast(tx(`You can Sell to game or Break ${E('dayLimitSellBreak')} a day. Come back tomorrow!`,`تقدر تبيع للعبة أو تفكّك ${E('dayLimitSellBreak')} باليوم. ارجع باجر!`),true);return}
  if(p.price>0){D.toast(tx("You can't break it while it's listed for sale. Stop selling it first.",'ما تقدر تفكّكها وهي معروضة للبيع. وقّف بيعها أول.'),true);return}
  const b=breakGives(p);
  popup(`<div class="mjpop-ic">🔨</div><h2>${esc(tx('Break this painting?','تفكّك هذي اللوحة؟'))}</h2><p class="mjbig">🖼️ ${b.canvas}${b.wood?` · 🪵 ${b.wood}`:''}</p><p class="mjsub">${esc(tx('You get 1 canvas back and half the frame\'s wood. Never paint. The painting disappears for good.','ترجع لك كانفس وحدة ونص خشب البرواز. ما يرجع صبغ. واللوحة تختفي للأبد.'))}</p>`,[{t:tx('Break','فكّك'),danger:1,fn:async()=>{
    const o=offMarket(p,{});
    Object.assign(o,{[`posts/${p.pid}/st`]:'x',[`posts/${p.pid}/fr`]:null,[`posts/${p.pid}/mp`]:null,[`posts/${p.pid}/cp`]:null, // gone for good (kept hidden so the admin can restore a mistake)
      [`posts/${p.pid}/brk`]:{by:D.me,byName:D.acct.name,at:serverTimestamp(),fr:p.fr||null,mp:p.mp||null,canvas:b.canvas,wood:b.wood,price:p.price||null,lastSold:p.lastSold||null}},dayUse());
    try{if(await eco(o,{sup:{canvas:b.canvas,wood:b.wood},xp:X.tradeXp('Break')})){D.toast('🔨 +🖼️'+b.canvas+(b.wood?' +🪵'+b.wood:''));closeMj('ptPg');X.refreshOpen()}}catch(e){D.wErr(e)}}},{t:tx('Cancel','إلغاء')}]);
}

/* =====================================================================
   TITLE PERKS ON PAINTINGS
   ===================================================================== */
function perkGone(id){D.toast(tx('No uses left for now. They come back soon!','خلصت مرات الاستخدام. ترجع قريب!'),true)}
const PERK_LV={name:10,spot:30,rename:40,clear:50,forge:70,paint:80};
async function usePerk(id,p){
  const pid0=p&&p.pid;
  // every perk: unlocked by title, only on a painting you own, and limited per day/week (+ a cost for most)
  if(!D.isAdmin){
    if(!hasPerk(PERK_LV[id]||999)){D.toast(tx(`Unlocks at ${D.titleOf(PERK_LV[id])} (level ${PERK_LV[id]}).`,`ينفتح عند ${D.titleOf(PERK_LV[id])} (مستوى ${PERK_LV[id]}).`),true);return}
    p=await loadP(pid0,true);if(p)p={...p,pid:pid0};if(!p||!isMine(p)||p.st==='c'||p.st==='x'){D.toast(tx('You can only use perks on a painting you own.','تقدر تستخدم الميزات بس على لوحة تملكها.'),true);return}
    if(p.price>0&&(id==='forge'||id==='paint')){D.toast(tx('Stop selling it first.','وقّف بيعها أول.'),true);return}
    if(id==='name'&&(p.word||'').trim()){D.toast(tx('This painting already has a name.','هذي اللوحة لها اسم.'),true);return}
    if((id==='name'||id==='rename')&&(D.myCoins|0)<E(id==='name'?'perkNameFee':'perkRenameFee')){D.toast(tx(`You need 🪙 ${E(id==='name'?'perkNameFee':'perkRenameFee')}.`,`تحتاج 🪙 ${E(id==='name'?'perkNameFee':'perkRenameFee')}.`),true);return}
    if(id==='forge'&&(S.sup.paint|0)<E('perkForgePaint')){D.toast(tx(`Forging needs 🎨 ${E('perkForgePaint')}.`,`التزوير يحتاج 🎨 ${E('perkForgePaint')}.`),true);return}
    if(id==='spot'&&(+p.spot||0)>D.now()){D.toast(tx('This painting is already in the spotlight.','هذي اللوحة تحت الأضواء أصلاً.'),true);return}
  }
  p.pid=p.pid||pid0||ppPid;
  if(perkLeft(id)<1){perkGone(id);return}
  if(id==='name'||id==='rename'){
    const fee=E(id==='name'?'perkNameFee':'perkRenameFee');
    popup(`<h2>${esc(id==='name'?tx('Name this painting','سمّ هذي اللوحة'):tx('Rename this painting','غيّر اسم اللوحة'))}</h2><p class="mjsub">${esc(tx(`Costs 🪙 ${fee}. The artist credit stays. Uses left: ${perkLeft(id)===Infinity?'∞':perkLeft(id)}`,`يكلّف 🪙 ${fee}. اسم الرسّام يبقى. باقي: ${perkLeft(id)===Infinity?'∞':perkLeft(id)}`))}</p><input class="mjinput" data-nm maxlength="30" value="${esc(p.word||'')}">`,
      [{t:tx('Save','احفظ'),pri:1,fn:()=>{}},{t:tx('Cancel','إلغاء')}]);
    const w=document.querySelector('.mjwrap:last-child');
    w.querySelector('[data-i="0"]').onclick=async e=>{e.stopPropagation();const v=w.querySelector('[data-nm]').value.trim().replace(/\s+/g,' ').slice(0,30);
      if(!v||D.hasBad(v)){D.toast(tx('Pick a nice name.','اختر اسم حلو.'),true);return}w.remove();
      try{if(await eco({[`posts/${p.pid}/word`]:v,...perkUsedUpd(id)},{coinsDelta:-fee})){D.toast('✓');reopen(p.pid)}}catch(err){D.wErr(err)}};
    return;
  }
  if(id==='spot'){
    popup(`<div class="mjpop-ic">🔦</div><h2>${esc(tx('Spotlight this painting?','تحط هذي اللوحة تحت الأضواء؟'))}</h2><p>${esc(tx('It stays at the top of the Museum for 24 hours.','تبقى أول المتحف ٢٤ ساعة.'))}</p>`,[{t:tx('Spotlight','الأضواء'),pri:1,fn:async()=>{
      try{await update(D.ref(D.db),{[`posts/${p.pid}/spot`]:D.now()+86400000,...perkUsedUpd('spot')});D.toast('🔦 ✓');reopen(p.pid)}catch(e){D.wErr(e)}}},{t:tx('Cancel','إلغاء')}]);return;
  }
  if(id==='forge'){
    if(p.uid===D.me)return;
    let artLv=0;try{artLv=D.levelOf((await get(r(`users/${p.uid}/xp`))).val()|0)}catch(e){}
    if(artLv>=60||p.uid===adminUid()){popup(`<div class="mjpop-ic">🛡️</div><h2>${esc(tx('Unforgeable!','ما ينزوّر!'))}</h2><p>${esc(tx('This artist is a Legend or higher. Their paintings are protected.','هذا الرسّام أسطورة أو أعلى. لوحاته محمية.'))}</p>`,[{t:tx('OK','تمام'),pri:1}]);return}
    const cost=E('perkForgePaint');
    popup(`<div class="mjpop-ic">🥷</div><h2>${esc(tx('Forge this painting?','تزوّر هذي اللوحة؟'))}</h2><p>${esc(tx(`Your name replaces “${p.name}” as the artist. No trace is left. Costs 🎨 ${cost}.`,`اسمك يصير بدال “${p.name}” كرسّام. ما يبقى أي أثر. يكلّف 🎨 ${cost}.`))}</p>`,[{t:tx('Forge','زوّر'),pri:1,fn:async()=>{
      const o={[`posts/${p.pid}/uid`]:D.me,[`posts/${p.pid}/name`]:D.acct.name,[`posts/${p.pid}/mp`]:null,...perkUsedUpd('forge')};
      if(!p.real)o[`posts/${p.pid}/real`]={u:p.uid,n:p.name};
      const k=push(r('notifs/'+p.uid)).key;o[`notifs/${p.uid}/${k}`]={type:'forged',from:D.me,fromName:D.acct.name,pid:p.pid,word:p.word||'',at:serverTimestamp()};
      try{if(await eco(o,{sup:{paint:-cost}})){D.toast('🥷 ✓');delete ART[D.me];reopen(p.pid)}}catch(e){D.wErr(e)}}},{t:tx('Cancel','إلغاء')}]);return;
  }
  if(id==='paint'){
    if(p.uid!==D.me){popup(`<div class="mjpop-ic">🖌️</div><h2>${esc(tx('Forge it first','زوّرها أول'))}</h2><p>${esc(tx("To paint over someone else's painting, you have to Forge it first (Master Thief, level 70).",'عشان ترسم فوق لوحة غيرك، لازم تزوّرها أول (لص محترف، مستوى ٧٠).'))}</p>`,[{t:tx('OK','تمام'),pri:1}]);return}
    if(!D.isAdmin&&(S.sup.paint|0)<E('perkPaintOverPaint')){D.toast(tx(`Paint over needs 🎨 ${E('perkPaintOverPaint')}.`,`الرسم فوقها يحتاج 🎨 ${E('perkPaintOverPaint')}.`),true);return}
    closeMj('ptPg');openExpress({paintOver:{...p}});return;
  }
}

/* =====================================================================
   SHARE A PAINTING (in-game chat with someone you follow)
   ===================================================================== */
async function sharePainting(p){
  const fol=X.following?X.following():{};const ids=Object.keys(fol).filter(D.okId);
  if(!ids.length){D.toast(tx('Follow someone first to share with them.','تابع أحد أول عشان تشاركه.'),true);return}
  popup(`<h2>📤 ${esc(tx('Share with','شارك مع'))}</h2><div style="display:grid;gap:6px;max-height:50vh;overflow:auto">${ids.map(u=>`<button class="mjrow" data-to="${esc(u)}" data-tn="${esc(fol[u].name||'')}" style="text-align:start">${D.avFor(u,fol[u].name||'?')}<b>${esc(D.n15(fol[u].name||'?'))}</b></button>`).join('')}</div>`,[{t:tx('Close','إغلاق')}],{sheet:1});
  const w=document.querySelector('.mjwrap:last-child');
  w.querySelectorAll('[data-to]').forEach(b=>b.onclick=async()=>{w.remove();const to=b.dataset.to,tn=b.dataset.tn,me=D.me,c=me<to?me+'_'+to:to+'_'+me,k=push(r(`dms/${c}/msgs`)).key;
    const text=`🖼️ “${nameOf(p)}” ${tx('by','بريشة')} ${p.name}${p.price>0?' · 🪙 '+totalOf(p):p.top?' · 🔨 '+p.top.a:''}`.slice(0,300);
    try{await set(r(`dms/${c}/msgs/${k}`),{uid:me,text,post:p.pid,at:serverTimestamp()});
      await update(D.ref(D.db),{[`userChats/${me}/${c}/with`]:to,[`userChats/${me}/${c}/name`]:tn,[`userChats/${me}/${c}/last`]:text.slice(0,60),[`userChats/${me}/${c}/at`]:serverTimestamp(),[`userChats/${me}/${c}/unread`]:0,
        [`userChats/${to}/${c}/with`]:me,[`userChats/${to}/${c}/name`]:D.acct.name,[`userChats/${to}/${c}/last`]:text.slice(0,60),[`userChats/${to}/${c}/at`]:serverTimestamp(),[`userChats/${to}/${c}/unread`]:increment(1)});
      D.toast('📤 ✓')}catch(e){D.wErr(e)}});
}

/* =====================================================================
   ADMIN MUSEUM TOOLS
   ===================================================================== */
function admRemove(p){D.ask(tx('Remove this painting for everyone?','تحذف هذي اللوحة للكل؟'),tx('Remove','احذف'),async()=>{
  const o={[`posts/${p.pid}`]:null,[`bids/${p.pid}`]:null,[`postStrokes/${p.pid}`]:null};const o2=own(p);if(o2&&o2!=='museum'){o[`drafts/${o2}/${p.pid}`]=null;o[`users/${o2}/favs/${p.pid}`]=null}
  try{await update(D.ref(D.db),o);adminLog('remove painting',{pid:p.pid,word:p.word||'',artist:p.name});closeMj('ptPg')}catch(e){D.wErr(e)}})}
function admUnforge(p){D.ask(tx('Give the credit back to','ترجع الاسم لـ')+' '+(p.real.n||'')+'?',tx('Fix','صلّح'),async()=>{
  try{await update(r('posts/'+p.pid),{uid:p.real.u,name:p.real.n,real:null});adminLog('fix forgery',{pid:p.pid,to:p.real.n});reopen(p.pid)}catch(e){D.wErr(e)}})}
function admUndoSale(p){D.ask(tx('Undo the last sale? The painting goes back to','تتراجع عن آخر بيعة؟ اللوحة ترجع لـ')+' '+(p.prevOwnName||'')+'.',tx('Undo','تراجع'),async()=>{
  const o={[`posts/${p.pid}/own`]:p.prevOwn,[`posts/${p.pid}/ownName`]:p.prevOwnName,[`posts/${p.pid}/prevOwn`]:null,[`posts/${p.pid}/rd`]:(p.rd|0)+1,[`drafts/${p.prevOwn}/${p.pid}`]:serverTimestamp()};
  if(own(p)&&own(p)!=='museum')o[`drafts/${own(p)}/${p.pid}`]=null;
  try{await update(D.ref(D.db),o);adminLog('undo sale',{pid:p.pid,back:p.prevOwnName,from:ownName(p)});reopen(p.pid)}catch(e){D.wErr(e)}})}

/* =====================================================================
   THE MUSEUM
   ===================================================================== */
let mTab='all',mFilt='all';
async function cardHtml(pid){
  let p=PC[pid]||await loadP(pid);if(p&&!(p.uid&&p.img&&p.name))p=await loadP(pid,true); // incomplete copy -> read it again
  if(!p||p.st==='x'||!p.img||!p.uid)return '';
  const spot=p.spot>D.now();
  const glw=await artistGlow(p.uid),ow=own(p);let cst='';if(!glw&&ow&&ow!=='museum'){const cc=ow===D.me?(S.prof&&S.prof.cc)||null:await ownerCc(ow);if(cc)cst=X.ccStyle(cc)}
  const tag=p.st==='c'?`<span class="ptag">🪙 ${fmt(p.cp||collPrice(p))}</span>`:p.price>0?`<span class="ptag">🪙 ${fmt(totalOf(p))}</span>`:p.top?`<span class="btag">🔨 ${fmt(p.top.a)}</span>`:'';
  return `<div class="mjcard" data-open="${esc(pid)}"><div class="pcwrap">${spot?`<span class="spotb">🔦</span>`:''}${framed(p)}</div><span class="t">${esc(nameOf(p))}</span>
    <div class="row2"><span style="display:flex;gap:4px;align-items:center;min-width:0;flex-wrap:wrap"><span class="byn${glw?' glowname':''}" data-prof="${esc(p.uid)}" data-pn="${esc(p.name)}" style="${cst}">${esc(D.n15(p.name))}</span>${wallBadge(pid)}</span><span style="white-space:nowrap;flex:none">❤️ ${p.likes|0}</span></div>
    <div class="row2">${tag}${p.lastSold?`<span class="ltag">${esc(tx('last','آخر'))} ${fmt(p.lastSold)}</span>`:''}</div></div>`;
}
X.cardHtml=cardHtml;
function wireCards(el){
  el.querySelectorAll('[data-open]').forEach(c=>c.onclick=e=>{const pr=e.target.closest('[data-prof]');if(pr){e.stopPropagation();D.openProfile(pr.dataset.prof,pr.dataset.pn);return}openPainting(c.dataset.open)});
}
X.wireCards=wireCards;
const snapList=s=>{const out=[];s.forEach(c=>{const v=c.val();if(v){PC[c.key]=v;D.postCache[c.key]=v;out.push(c.key)}});return out};
async function museumIds(){
  const adm=adminUid(),ok=id=>{const p=PC[id];return p&&p.st!=='x'&&(mTab==='coll'||p.st!=='c')&&!(p.own===adm||(!p.own&&p.uid===adm))};
  let ids=[];
  if(mTab==='coll'){ids=snapList(await get(query(r('posts'),orderByChild('st'),equalTo('c'),limitToLast(60)))).reverse()}
  else if(mTab==='week'){const s=await get(query(r('lbArt/'+D.weekId()),D.orderByValue(),limitToLast(40)));const w={};s.forEach(c=>{w[c.key]=c.val()|0});ids=Object.keys(w).filter(D.okPid).sort((a,b)=>w[b]-w[a]);await Promise.all(ids.map(k=>loadP(k)))}
  else if(mTab==='mine'){ // my own paintings that are for sale or have a bid
    const dr=(await get(r('drafts/'+D.me)).catch(()=>null))?.val()||{};const ks=Object.keys(dr).filter(D.okPid);
    await Promise.all(ks.map(k=>loadP(k)));ids=ks.filter(k=>PC[k]&&(PC[k].price>0||PC[k].top)).sort((a,b)=>(+(PC[b].listedAt||PC[b].at)||0)-(+(PC[a].listedAt||PC[a].at)||0))}
  else if(mTab==='fol'){const fol=Object.keys(X.following?X.following():{}).filter(D.okId).slice(0,40);
    const all=await Promise.all(fol.map(u=>get(query(r('posts'),orderByChild('uid'),equalTo(u))).then(s=>snapList(s).sort((a,b)=>(+PC[b].at||0)-(+PC[a].at||0)).slice(0,4)).catch(()=>[])));ids=all.flat().sort((a,b)=>(+PC[b].at||0)-(+PC[a].at||0))}
  else if(mFilt==='sale'){ids=snapList(await get(query(r('posts'),orderByChild('price'),startAt(1),limitToLast(60)))).reverse()}
  else if(mFilt==='bid'){ids=snapList(await get(query(r('posts'),orderByChild('top/a'),startAt(1),limitToLast(60)))).reverse()}
  else if(mFilt==='likes'){ids=snapList(await get(query(r('posts'),orderByChild('likes'),limitToLast(60))));ids.sort((a,b)=>(PC[b].likes|0)-(PC[a].likes|0))}
  else{ids=snapList(await get(query(r('posts'),orderByChild('at'),limitToLast(60))));ids.sort((a,b)=>(+PC[b].at||0)-(+PC[a].at||0))} // All: newest paintings first
  ids=ids.filter(ok);
  if(mTab==='all'){ // spotlight first
    try{const sp=snapList(await get(query(r('posts'),orderByChild('spot'),startAt(D.now()),limitToLast(10)))).filter(ok).filter(k=>(+PC[k].spot||0)>D.now());ids=[...sp,...ids.filter(k=>!sp.includes(k))]}catch(e){}
  }
  return [...new Set(ids)];
}
async function openMuseum(tab){
  if(tab)mTab=tab;
  localStorage.setItem('dg_mseen_'+D.me,String(D.now()));badge();
  const tabs=[['all',tx('All','الكل')],['fol',tx('Following','أتابعهم')],['mine','🖼️ '+tx('Mine','لوحاتي')],['week',tx('This week','هذا الأسبوع')],['coll','🏛️ '+tx('Collection','مقتنيات المتحف')]];
  const filts=[['all',tx('All','الكل')],['likes','❤️ '+tx('Top likes','الأكثر إعجاب')],['sale','🪙 '+tx('For sale','للبيع')],['bid','🔨 '+tx('For bid','للمزايدة')],['hof','🏆 '+tx('Hall of Fame','قاعة المشاهير')]];
  const nb=myNews();
  let h=`<div class="mbar" data-mybids><span>🔨 ${esc(tx('My bids & sales','مزايداتي ومبيعاتي'))}${nb?`<span class="mjbadge">${nb}</span>`:''}</span><span>›</span></div>
    <div class="hof" data-hofstrip><b style="white-space:nowrap">🏆 ${esc(tx('Hall of Fame','قاعة المشاهير'))}</b><span class="mjsub">…</span></div>
    <div class="mstick"><div class="mjtabs">${tabs.map(([k,n])=>`<button data-mt="${k}" class="${mTab===k?'on':''}">${esc(n)}</button>`).join('')}</div>
    ${mTab==='all'?`<div class="filt">${filts.map(([k,n])=>`<button data-mf="${k}" class="${mFilt===k?'on':''}">${esc(n)}</button>`).join('')}</div>`:''}</div>
    ${mTab==='coll'?`<p class="mjsub">${esc(tx('Paintings sold to the game. Buy one, then Break it or take its frame off.','لوحات انباعت للعبة. اشترِ وحدة وفكّكها أو شيل بروازها.'))} <button class="help" data-help="collection">?</button></p>`:''}
    <div class="grid2" data-mgrid><p class="mjsub">${esc(D.T('connecting')||'…')}</p></div>`;
  const el=page('musePg2','🏛️ '+tx('Museum','المتحف'),h);
  wireHelp(el);
  el.querySelector('[data-mybids]').onclick=()=>openMyBids();
  el.querySelectorAll('[data-mt]').forEach(b=>b.onclick=()=>{mTab=b.dataset.mt;openMuseum()});
  el.querySelectorAll('[data-mf]').forEach(b=>b.onclick=()=>{if(b.dataset.mf==='hof'){openHof();return}mFilt=b.dataset.mf;openMuseum()});
  hofStrip(el.querySelector('[data-hofstrip]'));
  try{const ids=await museumIds();const g=el.querySelector('[data-mgrid]');if(!g)return;
    g.innerHTML=(await Promise.all(ids.slice(0,60).map(cardHtml))).join('')||`<p class="mjsub">${esc(mTab==='mine'?tx('None of your paintings are for sale or have a bid yet. Open one in your Showroom to sell it.','ولا لوحة من لوحاتك معروضة للبيع أو عليها مزايدة. افتح لوحة من معرضك عشان تبيعها.'):tx('Nothing here yet.','ما في شي هني للحين.'))}</p>`;wireCards(g)}catch(e){D.wErr(e)}
}
X.openMuseum=openMuseum;

/* ---------- Hall of Fame ---------- */
async function hofList(){const s=await get(query(r('hof'),orderByChild('a'),limitToLast(200)));const out=[];s.forEach(c=>{const v=c.val();if(v&&D.okPid(v.pid))out.push({k:c.key,...v})});return out.sort((a,b)=>b.a-a.a)}
async function hofStrip(box){
  try{const top=(await hofList()).slice(0,3);if(!box)return;
    if(!top.length){box.innerHTML=`<b style="white-space:nowrap">🏆 ${esc(tx('Hall of Fame','قاعة المشاهير'))}</b><span class="mjsub">${esc(tx('No sales yet. Be the first!','ما في مبيعات للحين. كن الأول!'))}</span>`;return}
    await Promise.all(top.map(h=>loadP(h.pid)));
    box.innerHTML=`<b style="white-space:nowrap">🏆</b>`+top.map((h,i)=>`<div class="m" data-open="${esc(h.pid)}"><span style="width:54px">${framed(PC[h.pid]||{},0,'medal'+(i+1))}</span>${['🥇','🥈','🥉'][i]} 🪙${fmt(h.a)}</div>`).join('')+`<button class="mini" data-hofall style="margin-inline-start:auto;white-space:nowrap">${esc(tx('See all','الكل'))} ›</button>`;
    box.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>openPainting(b.dataset.open));box.querySelector('[data-hofall]').onclick=()=>openHof();
  }catch(e){console.warn('hof',e)}
}
let hofTab='all',hofView=localStorage.getItem('dg_hofv')||'list';
async function openHof(){
  const tabs=[['all',tx('All time','كل الأوقات')],['month',tx('This month','هذا الشهر')],['week',tx('This week','هذا الأسبوع')]];
  const h=`<div class="mjtabs">${tabs.map(([k,n])=>`<button data-ht="${k}" class="${hofTab===k?'on':''}">${esc(n)}</button>`).join('')}</div>
    <div class="filt">${[['list','☰'],['two','▦'],['one','▢']].map(([k,i])=>`<button data-hv="${k}" class="${hofView===k?'on':''}">${i}</button>`).join('')}</div><div data-hl>…</div>`;
  const el=page('hofPg','🏆 '+tx('Hall of Fame','قاعة المشاهير'),h);
  el.querySelectorAll('[data-ht]').forEach(b=>b.onclick=()=>{hofTab=b.dataset.ht;openHof()});
  el.querySelectorAll('[data-hv]').forEach(b=>b.onclick=()=>{hofView=b.dataset.hv;localStorage.setItem('dg_hofv',hofView);openHof()});
  try{const since=hofTab==='week'?D.now()-7*86400000:hofTab==='month'?D.now()-30*86400000:0;
    const L0=(await hofList()).filter(x=>(+x.at||0)>=since).slice(0,50);await Promise.all(L0.map(x=>loadP(x.pid)));
    const box=el.querySelector('[data-hl]');
    const row=(x,i)=>{const p=PC[x.pid]||{img:''},m=i<3?' medal'+(i+1):'';
      if(hofView==='list')return `<div class="hrow${m}" data-open="${esc(x.pid)}"><b style="width:26px;text-align:center">${['🥇','🥈','🥉'][i]||i+1}</b><span style="width:58px">${framed(p)}</span><div class="grow"><b>${esc(x.word||tx('Untitled','بدون اسم'))} · 🪙 ${fmt(x.a)}</b>
        <span>${esc(tx('by','بريشة'))} <b data-prof="${esc(x.uid)}" data-pn="${esc(x.name)}">${esc(D.n15(x.name))}</b> · ${esc(tx('owner','المالك'))} <b data-prof="${esc(x.own)}" data-pn="${esc(x.ownName)}">${esc(D.n15(x.ownName))}</b></span><span class="ltag">${esc(D.fmtTime(x.at))}</span></div></div>`;
      return `<div class="mjcard${m}" data-open="${esc(x.pid)}">${framed(p)}<span class="t">${['🥇','🥈','🥉'][i]||'#'+(i+1)} ${esc(x.word||tx('Untitled','بدون اسم'))}</span><div class="row2"><span class="ptag">🪙 ${fmt(x.a)}</span><span class="ltag">${esc(D.fmtTime(x.at))}</span></div>
        <div class="row2"><span class="byn" data-prof="${esc(x.uid)}" data-pn="${esc(x.name)}">${esc(tx('by','بريشة'))} ${esc(D.n15(x.name))}</span><span class="ltag" data-prof="${esc(x.own)}" data-pn="${esc(x.ownName)}">→ ${esc(D.n15(x.ownName))}</span></div></div>`};
    box.className=hofView==='list'?'grid1':hofView==='two'?'grid2':'grid1';
    box.innerHTML=L0.map(row).join('')||`<p class="mjsub">${esc(tx('No sales here yet.','ما في مبيعات هني للحين.'))}</p>`;wireCards(box);
  }catch(e){D.wErr(e)}
}
X.openHof=openHof;

/* ---------- My bids & sales ---------- */
let mbTab='bids';
async function openMyBids(tab){
  if(tab)mbTab=tab;markBidsSeen();
  const tabs=[['bids',tx('My bids','مزايداتي')],['offers',tx('Offers','العروض')],['selling',tx('Selling','أبيع')],['hist',tx('History','السجل')]];
  const el=page('myBidsPg','🔨 '+tx('My bids & sales','مزايداتي ومبيعاتي'),`<div class="mjtabs">${tabs.map(([k,n])=>`<button data-bt="${k}" class="${mbTab===k?'on':''}">${esc(n)}</button>`).join('')}</div><div class="grid1" data-bl>…</div>`);
  el.querySelectorAll('[data-bt]').forEach(b=>b.onclick=()=>openMyBids(b.dataset.bt));
  const box=el.querySelector('[data-bl]');
  try{
    let rows=[];
    if(mbTab==='bids'){
      for(const [pid,a] of Object.entries(S.mybids||{})){const p=await loadP(pid,true);if(!p)continue;const hi=p.top&&p.top.u===D.me;
        rows.push(`<div class="hrow" data-open="${esc(pid)}"><span style="width:58px">${framed(p)}</span><div class="grow"><b>${esc(nameOf(p))}</b><span>${esc(tx('My bid','مزايدتي'))} 🪙 ${fmt(a)} · ${hi?`<span class="st-g">✓ ${esc(tx('Highest bid','أعلى مزايدة'))}</span>`:`<span class="st-r">${esc(tx('Outbid','أحد زايد عليك'))} (🪙 ${fmt(p.top?p.top.a:0)})</span>`}</span>
          <span style="display:flex;gap:6px"><button class="mini" data-raise="${esc(pid)}">${esc(hi?tx('Raise','زوّد'):tx('Bid again','زايد مرة ثانية'))}</button><button class="mini" data-rm="${esc(pid)}">${esc(tx('Remove','اسحب'))}</button></span></div></div>`)}
    }else{
      const mine=Object.keys((await get(r('drafts/'+D.me))).val()||{}).filter(D.okPid);await Promise.all(mine.map(k=>loadP(k,true)));
      if(mbTab==='offers')for(const pid of mine){const p=PC[pid];if(!p||!p.top||own(p)!==D.me)continue;
        rows.push(`<div class="hrow" data-open="${esc(pid)}"><span style="width:58px">${framed(p)}</span><div class="grow"><b>${esc(nameOf(p))}</b><span>🔨 🪙 ${fmt(p.top.a)} ${esc(tx('from','من'))} ${esc(D.n15(p.top.n))}</span>${feeLine(p.top.a)}</div></div>`)}
      else if(mbTab==='selling')for(const pid of mine){const p=PC[pid];if(!p||!(p.price>0)||own(p)!==D.me)continue;
        rows.push(`<div class="hrow" data-open="${esc(pid)}"><span style="width:58px">${framed(p)}</span><div class="grow"><b>${esc(nameOf(p))}</b><span class="ptag" style="align-self:flex-start">🪙 ${fmt(totalOf(p))}</span><button class="mini" data-stop="${esc(pid)}" style="align-self:flex-start">${esc(tx('Stop selling','وقّف البيع'))}</button></div></div>`)}
      else{const [a,b]=await Promise.all([get(query(r('hof'),orderByChild('own'),equalTo(D.me),limitToLast(40))),get(query(r('hof'),orderByChild('sel'),equalTo(D.me),limitToLast(40)))]);
        const L0=[];a.forEach(c=>{L0.push({...c.val(),k:c.key,dir:'b'})});b.forEach(c=>{L0.push({...c.val(),k:c.key,dir:'s'})});L0.sort((x,y)=>(+y.at||0)-(+x.at||0));
        for(const x of L0)rows.push(`<div class="hrow" data-open="${esc(x.pid)}"><b style="font-size:20px">${x.dir==='b'?'🛒':'💰'}</b><div class="grow"><b>${esc(x.word||tx('Untitled','بدون اسم'))} · 🪙 ${fmt(x.a)}</b><span>${x.dir==='b'?esc(tx('Bought from','شريتها من'))+' '+esc(D.n15(x.selName||'')):esc(tx('Sold to','بعتها على'))+' '+esc(D.n15(x.ownName||''))}</span><span class="ltag">${esc(D.fmtTime(x.at))}</span></div></div>`)}
    }
    box.innerHTML=rows.join('')||`<p class="mjsub">${esc(tx('Nothing here yet.','ما في شي هني للحين.'))}</p>`;
    wireCards(box);
    box.querySelectorAll('[data-raise]').forEach(b=>b.onclick=async e=>{e.stopPropagation();const p=await loadP(b.dataset.raise,true);if(p){p.pid=b.dataset.raise;ppPid=p.pid;bidIt(p)}});
    box.querySelectorAll('[data-rm]').forEach(b=>b.onclick=e=>{e.stopPropagation();unbid(b.dataset.rm,true)});
    box.querySelectorAll('[data-stop]').forEach(b=>b.onclick=async e=>{e.stopPropagation();await update(r('posts/'+b.dataset.stop),{price:null,listedAt:null}).catch(D.wErr);openMyBids()});
  }catch(e){D.wErr(e)}
}
X.openMyBids=openMyBids;

/* ---------- notifications: text, tap, and the Museum tile badge ---------- */
let NOT={};
const NT={like:['liked your drawing','عجبته رسمتك'],comment:['commented on your drawing','علّق على رسمتك'],sale:['bought your drawing as a banner','اشترى رسمتك كغلاف'],
  sold:['bought your painting','اشترى لوحتك'],won:['accepted your bid. The painting is yours!','قبل مزايدتك. اللوحة صارت لك!'],bid:['bid on your painting','زايد على لوحتك'],bidno:['declined your bid. Your coins came back.','رفض مزايدتك. رجعت لك كوينزك.'],
  outbid:['bid higher than you','زايد أعلى منك'],coll:['bought your painting from the Museum Collection (you got a tip)','اشترى لوحتك من مقتنيات المتحف (وصلتك إكرامية)'],
  forged:['forged your painting! Level up to Legend to make your work Unforgeable.','زوّر لوحتك! وصّل لقب أسطورة عشان لوحاتك ما تنزوّر.'],
  follow:['started following you','صار يتابعك'],hang:['👑 admired your painting and hung it on the wall! See it on the admin\'s profile.','👑 عجبته لوحتك وعلّقها على الجدار! شوفها في ملف الأدمن.'],
  reply:['replied to your suggestion','ردّ على اقتراحك'],excl:['🎁 gave you a one of a kind avatar, only for you! Nobody else can ever have it.','🎁 أهداك أفاتار ما له مثيل، بس لك! ما أحد غيرك يقدر ياخذه.'],offer:['🤝 made an offer on your painting','🤝 قدّم عرض على لوحتك'],counter:['↔️ answered your offer with a new price','↔️ رد على عرضك بسعر جديد'],declined:['declined your offer. Your coins came back.','رفض عرضك. رجعت لك الكوينز.'],ann:['sent an announcement','أرسل إعلان']};
X.notifText=x=>{const t=NT[x&&x.type]||NT.comment;let s=ar()?t[1]:t[0];if(x&&x.type==='hang'&&x.gift)s+=' 🎁 '+tx('Gift','هدية')+': '+x.gift;if(x&&x.a)s+=' · 🪙 '+fmt(x.a);if(x&&x.word&&x.type!=='follow')s+=' · '+x.word;return s};
X.notifOpen=x=>{
  if(!x)return false;
  if(x.type==='follow'){D.openProfile(x.from,x.fromName);return true}
  if(x.type==='excl'){X.openEdit&&X.openEdit();return true}
  if(x.type==='hang'){X.openProfile(x.from,'Admin');setTimeout(()=>{const b=document.querySelector('#prPg2 [data-pt="show"]');if(b&&!b.classList.contains('on'))b.click()},700);return true}
  if(['bid','outbid','sold','won'].includes(x.type)){openMyBids(x.type==='bid'?'offers':x.type==='sold'?'hist':'bids');return true}
  if(x.type==='forged'){popup(`<div class="mjpop-ic">🥷</div><h2>${esc(tx('Your painting was forged!','لوحتك انزوّرت!'))}</h2><p>${esc(tx(`${x.fromName} put their name on “${x.word||'Untitled'}”. Reach Legend (level 60) to make your paintings Unforgeable. If this looks like a trick or a bug, report it.`,`${x.fromName} حط اسمه على “${x.word||'بدون اسم'}”. وصّل أسطورة (مستوى ٦٠) عشان لوحاتك ما تنزوّر. إذا تحس إنها خدعة أو مشكلة، بلّغ عنها.`))}</p>`,
    [{t:'🚩 '+tx('Report','بلّغ'),fn:async()=>{try{await push(r('reports'),{from:D.me,fromName:D.acct.name,about:x.from,aboutName:x.fromName,reason:'forgery',pid:x.pid||'',at:serverTimestamp()});D.toast('✓ '+tx('Sent to the admin','انرسل للأدمن'))}catch(e){D.wErr(e)}}},{t:tx('OK','تمام'),pri:1}]);return true}
  if(x.type==='reply'){X.openMySuggestions&&X.openMySuggestions();return true}
  if(x.pid&&D.okPid(x.pid)){openPainting(x.pid);return true}
  return false;
};
/* long notifications: 2 lines + "Tap to read all"; tapping shows the whole message with Close and Go */
const nCss=document.createElement('style');nCss.textContent=`#nlist li .nm{display:-webkit-box!important;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;white-space:normal!important}#nlist li .nm small,#nlist li .nm b{display:inline!important;white-space:normal!important}#nlist .rall{display:block;color:var(--blue,#2f5bff);font-size:12px;font-weight:800;margin-top:2px}`;document.head.appendChild(nCss);
const GO={follow:['See profile','شوف الملف'],bidno:['Go to My bids & sales','روح لمزايداتي ومبيعاتي'],bid:['Go to My bids & sales','روح لمزايداتي ومبيعاتي'],outbid:['Go to My bids & sales','روح لمزايداتي ومبيعاتي'],sold:['Go to My bids & sales','روح لمزايداتي ومبيعاتي'],won:['Go to My bids & sales','روح لمزايداتي ومبيعاتي'],reply:['Open My suggestions','افتح اقتراحاتي'],coll:['Open my Showroom','افتح معرضي']};
function markLong(){const ul=$('nlist');if(!ul)return;ul.querySelectorAll('li').forEach(li=>{const nm=li.querySelector('.nm');if(!nm||li.querySelector('.rall'))return;
  if((nm.clientHeight&&nm.scrollHeight>nm.clientHeight+2)||nm.textContent.length>70){li.dataset.long=1;nm.insertAdjacentHTML('afterend',`<span class="rall">${esc(tx('Tap to read all','اضغط عشان تقرا الكل'))}</span>`)}})}
/* follow notifications get a small Follow back button (or ✓ Following if you already do) */
function followBtns(){const ul=$('nlist');if(!ul||!D.notifs)return;const F=X.following?X.following():{};
  ul.querySelectorAll('li[data-nk]').forEach(li=>{const x=D.notifs[li.dataset.nk];if(!x||x.type!=='follow'||!D.okId(x.from))return;
    let b=li.querySelector('[data-fb]');if(!b){b=document.createElement('button');b.className='mini';b.dataset.fb=x.from;b.dataset.n=x.fromName||'';b.style.cssText='flex:none;min-height:32px;padding:0 10px;font-size:13px';const tm=li.querySelector('.tm');li.insertBefore(b,tm||null)}
    const on=!!F[x.from];b.textContent=on?'✓ '+tx('Following','أتابعه'):'+ '+tx('Follow back','تابعه');b.classList.toggle('pri',!on);b.disabled=on})}
X.followBtns=followBtns;
// live state of each bid notification: buttons only while the bid can still be answered
const BST={},BW={};
function bidWatch(nk,x){if(BW[nk])return;const st=BST[nk]={own:undefined,rd:undefined,b:undefined},offs=[];BW[nk]=offs;
  const re=()=>requestAnimationFrame(bidBtns);
  offs.push(onValue(r(`posts/${x.pid}/own`),s=>{st.own=s.val();re()},()=>{}));
  offs.push(onValue(r(`posts/${x.pid}/uid`),s=>{st.uid=s.val();re()},()=>{}));
  offs.push(onValue(r(`posts/${x.pid}/rd`),s=>{st.rd=s.val()|0;re()},()=>{}));
  if(x.from)offs.push(onValue(r(`bids/${x.pid}/${x.from}`),s=>{st.b=s.val();re()},()=>{}))}
function bidState(nk,x){const st=BST[nk];if(!st||st.own===undefined||st.rd===undefined||(x.from&&st.b===undefined))return 'wait';
  const owner=st.own||st.uid;if(!owner)return 'gone';
  if(owner!==D.me)return owner===x.from?'soldThem':'sold';
  if(!x.from||!st.b||(st.b.rd|0)!==st.rd)return 'ended';
  return 'live'}
function bidBtns(){const ul=$('nlist');if(!ul||!D.notifs)return;let done={};try{done=JSON.parse(localStorage.getItem('dg_bidh')||'{}')}catch(e){}
  ul.querySelectorAll('li[data-nk]').forEach(li=>{const nk=li.dataset.nk,x=D.notifs[nk];if(!x||x.type!=='bid'||!D.okPid(x.pid))return;
    bidWatch(nk,x);const stt=bidState(nk,x);
    const key=stt==='live'?(done[nk]==='k'?'kept':'live'):stt;
    let w=li.querySelector('.bkw');if(w&&w.dataset.st===key)return;if(w)w.remove();
    w=document.createElement('span');w.className='bkw';w.dataset.st=key;w.dataset.bk=1;w.style.cssText='display:flex;gap:6px;flex:none';const tm=li.querySelector('.tm');
    const tag=t=>`<span class="ltag">${esc(t)}</span>`;
    if(key==='wait')w.innerHTML='';
    else if(key==='soldThem')w.innerHTML=tag(tx('✓ Sold to them','✓ انباعت له'));
    else if(key==='sold')w.innerHTML=tag(tx('✓ Sold','✓ انباعت'));
    else if(key==='gone')w.innerHTML=tag(tx('Painting gone','اللوحة راحت'));
    else if(key==='ended')w.innerHTML=tag(done[nk]==='d'?tx('✕ Declined','✕ رفضتها'):tx('Bid ended','المزايدة خلصت'));
    else if(key==='kept')w.innerHTML=tag(tx('✓ Kept','✓ أبقيتها'))+`<button class="mini pri" data-bk="a" data-nk="${esc(nk)}" style="min-height:32px;padding:0 10px;font-size:13px">✅ ${esc(tx('Accept','اقبل'))}</button>`;
    else w.innerHTML=`<button class="mini pri" data-bk="a" data-nk="${esc(nk)}" style="min-height:32px;padding:0 10px;font-size:13px">✅ ${esc(tx('Accept','اقبل'))}</button><button class="mini" data-bk="k" data-nk="${esc(nk)}" style="min-height:32px;padding:0 10px;font-size:13px">👍 ${esc(tx('Keep','خلّها'))}</button><button class="mini" data-bk="d" data-nk="${esc(nk)}" style="min-height:32px;padding:0 10px;font-size:13px">✕ ${esc(tx('Decline','ارفض'))}</button>`;
    li.insertBefore(w,tm||null)})}
X.bidBtns=bidBtns;
{const ul=$('nlist');if(ul){new MutationObserver(()=>requestAnimationFrame(bidBtns)).observe(ul,{childList:true});
  ul.addEventListener('click',async e=>{const b=e.target.closest('[data-bk]');if(!b||!b.dataset.nk)return;e.stopImmediatePropagation();e.preventDefault();const x=D.notifs[b.dataset.nk];if(!x)return;
    let done={};try{done=JSON.parse(localStorage.getItem('dg_bidh')||'{}')}catch(_){}
    if(b.dataset.bk==='a'){ // agree on the price: open the painting and its Accept question
      await openPainting(x.pid);setTimeout(()=>{const ab=document.querySelector('#ptPg [data-accept]');if(ab)ab.click();else D.toast(tx('That bid has already ended.','هالمزايدة خلصت.'),true)},400);return}
    if(b.dataset.bk==='d'){b.disabled=true;if(!await declineBid(x.pid,x.from)){b.disabled=false;return}}
    else D.toast('👍 '+tx('The bid stays and the painting shows in the Museum with it. You can accept it any time.','المزايدة باقية واللوحة تطلع بالمتحف معها. تقدر تقبلها بأي وقت.'));
    done[b.dataset.nk]=b.dataset.bk;try{localStorage.setItem('dg_bidh',JSON.stringify(done))}catch(_){}
    const w=b.closest('.bkw');if(w)w.dataset.st='';bidBtns()},true)}}
{const ul=$('nlist');if(ul){new MutationObserver(()=>requestAnimationFrame(()=>{markLong();followBtns()})).observe(ul,{childList:true});
  ul.addEventListener('click',async e=>{const b=e.target.closest('[data-fb]');if(!b)return;e.stopImmediatePropagation();e.preventDefault();if(b.disabled)return;b.disabled=true;await X.follow(b.dataset.fb,b.dataset.n);followBtns()},true);
  ul.addEventListener('click',e=>{ // tapping the name or picture in a notification opens that player's profile
    const hit=e.target.closest('.av,.nm b');const li=e.target.closest('li');if(!hit||!li||X._nAll)return;
    const x=li.dataset.nk&&D.notifs?D.notifs[li.dataset.nk]:null;const id=x?x.from:li.dataset.dm||li.dataset.nreq;const n=x?x.fromName:li.dataset.n;
    if(!id||!D.okId(id))return;e.stopImmediatePropagation();X.openProfile(id,n||'')},true);
  ul.addEventListener('click',e=>{const li=e.target.closest('li[data-long]');if(!li||X._nAll)return;e.stopImmediatePropagation();
    const nm=li.querySelector('.nm'),k=li.dataset.nk,x=k&&D.notifs?D.notifs[k]:null;
    const go=()=>{X._nAll=1;try{li.click()}finally{X._nAll=0}};
    const gl=x?GO[x.type]||(x.pid?['Open the painting','افتح اللوحة']:null):li.dataset.dm?['Open chat','افتح المحادثة']:null;
    const btns=[{t:tx('Close','إغلاق')}];if(gl)btns.unshift({t:ar()?gl[1]:gl[0],pri:1,fn:go});
    popup(`<div style="text-align:start;white-space:pre-wrap;line-height:1.5">${nm?nm.innerHTML:''}</div>`,btns)},true)}}
// seen = the newest notification time too, so a phone clock running behind never keeps the badge on
function markBidsSeen(){const m=Math.max(D.now(),...Object.values(NOT).map(x=>+(x&&x.at)||0));localStorage.setItem('dg_mbseen_'+D.me,String(m));badge()}
X.markBidsSeen=markBidsSeen;
function myNews(){const t=+localStorage.getItem('dg_mbseen_'+D.me)||0;return Object.values(NOT).filter(x=>x&&x.at>t&&['bid','outbid','sold','won','coll'].includes(x.type)).length}
function badge(){
  const b=$('museBtn');if(!b)return;let el=b.querySelector('.mjb');if(!el){el=document.createElement('span');el.className='mjb dotn';el.style.cssText='position:absolute;top:6px;inset-inline-end:8px';b.style.position='relative';b.appendChild(el)}
  const n=myNews()+newInMuseum();el.hidden=!n;el.textContent=n>9?'9+':n;
  X.redBadges&&X.redBadges();
  // keep the "My bids & sales" bar in the Museum up to date too
  const nb=myNews();document.querySelectorAll('[data-mybids] > span:first-child').forEach(sp=>{let q=sp.querySelector('.mjbadge');if(!nb){q&&q.remove();return}if(!q){q=document.createElement('span');q.className='mjbadge';sp.appendChild(q)}q.textContent=nb})
}
let notOff=null;
/* new paintings and new listings in the Museum since you last opened it (live) */
let MNEW={a:{},l:{}},mnOff=[];
function newInMuseum(){const seen=+localStorage.getItem('dg_mseen_'+D.me)||0,adm=adminUid(),ids=new Set();
  for(const src of [MNEW.a,MNEW.l])for(const [k,p] of Object.entries(src)){if(!p||!D.okPid(k))continue;const t=Math.max(+p.at||0,+p.listedAt||0);
    if(t<=seen||p.st==='x'||p.st==='c'||p.uid===D.me||p.own===D.me||(adm&&(p.uid===adm||p.own===adm)))continue;ids.add(k)}
  return ids.size}
function watchMuseumNew(){mnOff.forEach(f=>{try{f()}catch(e){}});mnOff=[];MNEW={a:{},l:{}};if(!D.me)return;
  const since=Math.max(+localStorage.getItem('dg_mseen_'+D.me)||0,D.now()-7*86400000);
  try{mnOff.push(onValue(query(r('posts'),orderByChild('at'),startAt(since),limitToLast(40)),s=>{MNEW.a=s.val()||{};badge()},()=>{}))}catch(e){}
  try{mnOff.push(onValue(query(r('posts'),orderByChild('listedAt'),startAt(since),limitToLast(40)),s=>{MNEW.l=s.val()||{};badge()},()=>{}))}catch(e){}
}
function watchNot(){if(notOff)notOff();NOT={};if(!D.me)return;notOff=onValue(query(r('notifs/'+D.me),limitToLast(60)),s=>{const had=Object.keys(NOT).length;NOT=s.val()||{};badge();if(had&&Object.values(NOT).some(x=>x&&(x.type==='declined'||x.type==='bidno')&&(+x.at||0)>D.now()-120000))watchBids()},()=>{})}

/* ---------- start (called from major.js) ---------- */
let pFor='';
export function init(){
  setInterval(()=>{
    if(!D.acct){pFor='';return}
    if(pFor===D.me)return;pFor=D.me;
    restoreShowroom();    watchBids();watchNot();watchWall();X.adminBadge&&X.adminBadge();watchMuseumNew();ccWatch(D.me);
    const cleanFavs=()=>{for(const pid of Object.keys(S.favs||{})){if(!D.okPid(pid))continue;get(r(`posts/${pid}/own`)).then(x=>{const o=x.val();if(x.exists()&&o!==D.me)remove(r(`users/${D.me}/favs/${pid}`)).catch(()=>{})}).catch(()=>{})}};
    onValue(r(`users/${D.me}/favs`),s=>{S.favs=s.val()||{};cleanFavs()},()=>{});
    onValue(r(`drafts/${D.me}`),()=>cleanFavs(),()=>{}); // a painting sold away -> out of my Favorites at once
    if(D.isAdmin&&ADMIN_UID!==D.me)set(r('config/adminUid'),D.me).then(()=>{ADMIN_UID=D.me}).catch(()=>{});
  },800);
}
X.usePerk=usePerk;
