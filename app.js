// Draw & Guess / ارسم وخمّن — Firebase version (part 2: friends, messages, levels, leaderboard, admin)
// Firebase project settings live in config.js. Word lists live in words.js.
import config from './config.js';
import {GROUPS,CATEGORIES,ROOM_SETTINGS,WORDS as RAW} from './words.js';
import * as W from './words.js';
import {initializeApp} from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js';
import {getAuth,onAuthStateChanged,createUserWithEmailAndPassword,signInWithEmailAndPassword,signOut} from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js';
import {getDatabase,ref,get,set,update,remove,push,onValue,onChildAdded,onChildChanged,onChildRemoved,onDisconnect,serverTimestamp,query,orderByChild,startAt,endAt,equalTo,limitToFirst,limitToLast,runTransaction,increment} from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-database.js';

const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const MAX_PLAYERS=10;

/* ---------- text in both languages ---------- */
const L={
en:{title:'Draw & Guess',tag:'Draw a word. Your friends race to guess it.',login:'Log in',signup:'Create account',username:'Username',password:'Password',
userRule:'Username: 2–15 letters, numbers or _. Password: 6–10 characters. Use a password you don\'t use anywhere else.',taken:'That username is taken. Try another.',badLogin:'Wrong username or password.',badUser:'Username must be 2–15 letters, numbers or _.',badPw:'Password must be 6–10 characters.',
hello:'Hi',logout:'Log out',invites:'Invites',invitedYou:'invited you to room',dismiss:'Dismiss',join:'Join',quick:'Quick play',create:'Create room',code:'Code',rejoin:'Rejoin room',foot:'Play together on iPhone, Android or computer',
setup:'Setup not finished: paste your Firebase settings into config.js.',offline:'No connection. Check your internet.',failed:'Something went wrong. Try again.',connecting:'Connecting…',looking:'Looking for a room…',needAcct:'Log in first.',notFound:'Room not found. Check the code.',ended:'That room has ended.',roomClosed:'The room was closed.',
leave:'Leave',leaveHome:'Leave',roomCode:'Room code',copyLink:'Copy link',copyCode:'Copy code',linkCopied:'Link copied. Send it to your friends.',codeCopied:'Code copied.',inviteMsg:'Join my Draw & Guess game! Room code:',
players:'Players',findPlayers:'Invite players',searchPh:'Search by username',invite:'Invite',invited:'Invited',inviteSent:'Invite sent to',noResults:'No players found',inRoom:'in room',host:'host',you:'you',away:'away',
settings:'Game settings',roomType:'Room type',private:'Private',public:'Public',privDesc:'Only people with the code or link can join.',pubDesc:'Anyone can land here with Quick play. During a game, you approve who joins.',
difficulty:'Difficulty',easy:'Easy',medium:'Medium',hard:'Hard',easyDesc:'Simple words for kids.',mediumDesc:'Famous things everyone knows.',hardDesc:'Tough words for expert players.',
wordLang:'Word language',cats:'Categories',all:'All',selected:'selected',customHint:'When Custom comes up, the drawer types their own word, or changes the category.',timer:'Time per turn',unlimited:'Unlimited',turns:'Turns per player',start:'Start game',
needTwo:'You need at least 2 players online to start.',needCat:'Pick at least one category.',waitHost:'Waiting for the host to start the game.',hostNow:'You are now the host.',
yourWord:'Your word',tapWord:'Tap your word to block it',guessPh:'Type your guess',send:'Send',skip:'Skip',isDrawing:'is drawing',letters:'letters',choosing:'is choosing a word',chooseTitle:'Type the word you will draw',chooseHint:'Nothing in mind? Change the category.',useWord:'Draw this',changeCat:'Change category',wordPh:'Your word',
getReady:'Get ready',next:'Next',draws:'draws',wordWas:'The word was',guessedIt:'guessed it!',nobody:'Nobody guessed it',skipped:'skipped the word',drawerLeft:'The drawer left',blockedWord:'The players blocked this word. It won\'t come up for them again.',newWord:'New word for',
confirmQ:'Is this the word?',confirm:'Yes, correct',cancel:'Cancel',willGet:'gets',andYou:'and you get',noGuessYet:'Guesses will show here',
blockWord:'Block this word',blockNote:'Everyone votes for 10 seconds. If most say block, this word never shows up for these players again, and you get a new word.',blockUsed:'You already used the block vote this turn.',
skipQ:'Skip this word?',skipNote:'You will lose 20 points, and the next player draws.',skipYes:'Skip (−20)',
voteQ:'wants to block this word:',voteNote:'Block it and it never shows up for you again. No answer counts as block.',keep:'Keep it',block:'Block it',voting:'Voting',keptWord:'The players kept the word.',
wantsJoin:'wants to join the game',accept:'Accept',decline:'Decline',askingHost:'Asking the host to let you in…',askNote:'The game already started. You\'ll join as soon as the host accepts.',declined:'The host declined your request.',kicked:'You were removed from the room by the host.',roomFull:'This room is full.',
soonSocial:'Add friend and messages are coming in the next update.',kick:'Remove from room',close:'Close',points:'points',
chat:'Chat',chatPh:'Type a message',chatHidden:'Message hidden: it had the answer',noLinks:'Links are not allowed in chat.',drawerMuted:'You can\'t chat while you are drawing.',hasWord:'You can\'t send the answer in chat.',
pickColor:'Pick a color',useColor:'Use color',undo:'Undo',correct:'Correct:',tapAgain:'Tap again to accept',autoRight:'guessed the exact word!',gameOver:'Game over',wins:'wins!',tie:'It\'s a tie!',pts:'pts',rematch:'Rematch',lobby:'Back to lobby',waitNext:'Waiting for the host…'},
ar:{title:'ارسم وخمّن',tag:'ارسم كلمة، وأصدقاؤك يتسابقون لتخمينها.',login:'تسجيل الدخول',signup:'إنشاء حساب',username:'اسم المستخدم',password:'كلمة المرور',
userRule:'اسم المستخدم: من 2 إلى 15 حرفاً أو رقماً أو _. كلمة المرور: من 6 إلى 10 أحرف. لا تستخدم كلمة مرور تستعملها في مكان آخر.',taken:'اسم المستخدم مأخوذ. جرّب اسماً آخر.',badLogin:'اسم المستخدم أو كلمة المرور غير صحيحة.',badUser:'اسم المستخدم يجب أن يكون من 2 إلى 15 حرفاً أو رقماً أو _.',badPw:'كلمة المرور يجب أن تكون من 6 إلى 10 أحرف.',
hello:'مرحباً',logout:'تسجيل الخروج',invites:'الدعوات',invitedYou:'دعاك إلى الغرفة',dismiss:'تجاهل',join:'انضمام',quick:'لعب سريع',create:'إنشاء غرفة',code:'الرمز',rejoin:'العودة إلى الغرفة',foot:'العبوا معاً على آيفون أو أندرويد أو الكمبيوتر',
setup:'الإعداد لم يكتمل: الصق إعدادات Firebase في ملف config.js.',offline:'لا يوجد اتصال. تحقق من الإنترنت.',failed:'حدث خطأ. حاول مرة أخرى.',connecting:'جارٍ الاتصال…',looking:'جارٍ البحث عن غرفة…',needAcct:'سجّل الدخول أولاً.',notFound:'الغرفة غير موجودة. تأكد من الرمز.',ended:'انتهت هذه الغرفة.',roomClosed:'تم إغلاق الغرفة.',
leave:'خروج',leaveHome:'خروج',roomCode:'رمز الغرفة',copyLink:'نسخ الرابط',copyCode:'نسخ الرمز',linkCopied:'تم نسخ الرابط. أرسله لأصدقائك.',codeCopied:'تم نسخ الرمز.',inviteMsg:'انضم للعبتي ارسم وخمّن! رمز الغرفة:',
players:'اللاعبون',findPlayers:'دعوة لاعبين',searchPh:'ابحث باسم المستخدم',invite:'دعوة',invited:'تمت الدعوة',inviteSent:'تم إرسال الدعوة إلى',noResults:'لا يوجد لاعبون',inRoom:'في الغرفة',host:'المضيف',you:'أنت',away:'غير متصل',
settings:'إعدادات اللعبة',roomType:'نوع الغرفة',private:'خاصة',public:'عامة',privDesc:'فقط من لديه الرمز أو الرابط يستطيع الانضمام.',pubDesc:'أي شخص يستطيع الدخول عبر اللعب السريع. أثناء اللعب، أنت توافق على من ينضم.',
difficulty:'الصعوبة',easy:'سهل',medium:'متوسط',hard:'صعب',easyDesc:'كلمات بسيطة للأطفال.',mediumDesc:'أشياء مشهورة يعرفها الجميع.',hardDesc:'كلمات صعبة للمحترفين.',
wordLang:'لغة الكلمات',cats:'الفئات',all:'الكل',selected:'مختارة',customHint:'عندما تظهر فئة الكلمات الخاصة، يكتب الرسّام كلمته بنفسه أو يغيّر الفئة.',timer:'وقت كل دور',unlimited:'بدون حد',turns:'عدد الأدوار لكل لاعب',start:'ابدأ اللعبة',
needTwo:'تحتاج لاعبَين متصلَين على الأقل للبدء.',needCat:'اختر فئة واحدة على الأقل.',waitHost:'بانتظار المضيف ليبدأ اللعبة.',hostNow:'أصبحت أنت المضيف.',
yourWord:'كلمتك',tapWord:'اضغط على كلمتك لحظرها',guessPh:'اكتب تخمينك',send:'إرسال',skip:'تخطي',isDrawing:'يرسم الآن',letters:'حروف',choosing:'يختار كلمة',chooseTitle:'اكتب الكلمة التي سترسمها',chooseHint:'ليس لديك فكرة؟ غيّر الفئة.',useWord:'ارسم هذه',changeCat:'تغيير الفئة',wordPh:'كلمتك',
getReady:'استعد',next:'التالي',draws:'يرسم',wordWas:'الكلمة كانت',guessedIt:'خمّنها!',nobody:'لم يخمّنها أحد',skipped:'تخطّى الكلمة',drawerLeft:'الرسّام غادر',blockedWord:'اللاعبون حظروا هذه الكلمة. لن تظهر لهم مرة أخرى.',newWord:'كلمة جديدة لـ',
confirmQ:'هل هذه هي الكلمة؟',confirm:'نعم، صحيح',cancel:'إلغاء',willGet:'يحصل على',andYou:'وأنت تحصل على',noGuessYet:'ستظهر التخمينات هنا',
blockWord:'حظر هذه الكلمة',blockNote:'الجميع يصوّت لمدة 10 ثوانٍ. إذا وافق الأغلبية، لن تظهر هذه الكلمة لهؤلاء اللاعبين مجدداً، وتحصل على كلمة جديدة.',blockUsed:'استخدمت تصويت الحظر في هذا الدور.',
skipQ:'تخطي هذه الكلمة؟',skipNote:'ستخسر 20 نقطة، ويرسم اللاعب التالي.',skipYes:'تخطي (−20)',
voteQ:'يريد حظر هذه الكلمة:',voteNote:'إذا حُظرت فلن تظهر لك مرة أخرى. عدم الرد يُحسب حظراً.',keep:'أبقِها',block:'احظرها',voting:'تصويت',keptWord:'اللاعبون أبقوا الكلمة.',
wantsJoin:'يريد الانضمام إلى اللعبة',accept:'قبول',decline:'رفض',askingHost:'جارٍ طلب الإذن من المضيف…',askNote:'اللعبة بدأت. ستنضم فور موافقة المضيف.',declined:'المضيف رفض طلبك.',kicked:'قام المضيف بإخراجك من الغرفة.',roomFull:'هذه الغرفة ممتلئة.',
soonSocial:'إضافة الأصدقاء والرسائل قادمة في التحديث القادم.',kick:'إخراج من الغرفة',close:'إغلاق',points:'نقطة',
chat:'الدردشة',chatPh:'اكتب رسالة',chatHidden:'رسالة مخفية: كانت تحتوي على الإجابة',noLinks:'الروابط غير مسموحة في الدردشة.',drawerMuted:'لا يمكنك الدردشة أثناء الرسم.',hasWord:'لا يمكنك إرسال الإجابة في الدردشة.',
pickColor:'اختر لوناً',useColor:'استخدم اللون',undo:'تراجع',correct:'صحيح:',tapAgain:'اضغط مرة أخرى للتأكيد',autoRight:'كتب الكلمة بالضبط!',gameOver:'انتهت اللعبة',wins:'فاز!',tie:'تعادل!',pts:'نقطة',rematch:'جولة جديدة',lobby:'العودة إلى الغرفة',waitNext:'بانتظار المضيف…'}};

const ls={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}}};
let ui=ls.get('dg_ui')||((navigator.language||'').startsWith('ar')?'ar':'en');
const T=k=>(L[ui]&&L[ui][k])||L.en[k]||k;
const catName=k=>{const c=CATEGORIES[k];return c&&c.name?(c.name[ui==='ar'?1:0]||c.name[0]):k};
const L2=a=>Array.isArray(a)?(a[ui==='ar'?1:0]||a[0]):String(a??'');
const SITE=location.origin+location.pathname;

/* ---------- words ---------- */
const slug=s=>s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const WORDS={};
for(const c of Object.keys(RAW))WORDS[c]=RAW[c].map(txt=>txt.split('\n').map(l=>l.trim()).filter(Boolean).map(l=>{const [en,ar]=l.split('|');return {en:en.trim(),ar:(ar||en).trim(),k:c+'_'+slug(en)}}));
const grp=k=>(CATEGORIES[k]&&CATEGORIES[k].group)||'other';
const isCustom=k=>!!(CATEGORIES[k]&&CATEGORIES[k].custom);
const CATS=[...Object.keys(CATEGORIES).filter(k=>isCustom(k)||WORDS[k]),...Object.keys(WORDS).filter(k=>!CATEGORIES[k])];
/* room settings come from ROOM_SETTINGS in words.js */
const setDef=st=>st.default==='app'?ui:Array.isArray(st.default)?st.default.slice():st.default;
const settingDefaults=()=>Object.fromEntries(ROOM_SETTINGS.map(st=>[st.key,setDef(st)]));
function getS(sv,k){const v=sv&&sv[k];if(v!==undefined&&v!==null)return v;const st=ROOM_SETTINGS.find(x=>x.key===k);if(!st)return undefined;return st.type==='cats'&&sv?[]:setDef(st)}
const LV={easy:[[0],[1]],medium:[[0,1],[2]],hard:[[1,2],[0]]};
function poolFor(cat,diff){const W=WORDS[cat];if(!W)return [];const [pri,fb]=LV[diff]||LV.medium;let p=pri.flatMap(i=>W[i]);if(!p.length)p=fb.flatMap(i=>W[i]);return p}
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};

/* ---------- Firebase ---------- */
const configured=config&&config.apiKey&&!String(config.apiKey).startsWith('PASTE')&&config.databaseURL;
let fb=null,auth=null,db=null;
if(configured){fb=initializeApp(config);auth=getAuth(fb);db=getDatabase(fb)}
const r=p=>ref(db,p);
let off=0;const now=()=>Date.now()+off;
let connected=false;

/* ---------- state ---------- */
let acct=null,me=null;
let code=null,M=null,players={},online=new Set(),presenceReady=false,unsubs=[],pFail=false,writingPlayer=false,reqSent=false;
let strokes=new Map(),guesses=[],myGuesses=[],curN=0,lastGuess=0,chat=[],votes={},reqs={};
let color='#16171b',sizeI=1,tool='brush',cur=null;
let hostGoneAt=0,drawerGoneAt=0,hbAt=0,advBusy=false,toastT=0,voteBusy=false,lastVoteShown='';
const blockedBy={},blUnsub={},appliedVotes=new Set(),popShown=new Set();
const clean=o=>JSON.parse(JSON.stringify(o));
const arr=v=>Array.isArray(v)?v.filter(x=>x!=null):v&&typeof v==='object'?Object.keys(v).sort((a,b)=>a-b).map(k=>v[k]):[];

function applyLang(){
  const h=document.documentElement;h.lang=ui;h.dir=ui==='ar'?'rtl':'ltr';
  document.querySelectorAll('[data-t]').forEach(e=>e.textContent=T(e.dataset.t));
  document.querySelectorAll('[data-ph]').forEach(e=>e.placeholder=T(e.dataset.ph));
  document.querySelectorAll('[data-cat]').forEach(e=>e.textContent=catName(e.dataset.cat));
  buildSettings();
  document.querySelectorAll('[data-lang]').forEach(b=>b.textContent=b.classList.contains('mini')?(ui==='ar'?'EN':'ع'):(ui==='ar'?'English':'العربية'));
  document.title=T('title');
  renderHome();render();
}
document.querySelectorAll('[data-lang]').forEach(b=>b.addEventListener('click',()=>{ui=ui==='ar'?'en':'ar';ls.set('dg_ui',ui);applyLang();if(!$('chatSheet').hidden)renderChat()}));

const SCREENS=['home','lobby','game','end','waitScr'];
function show(id){for(const s of SCREENS)$(s).hidden=s!==id}
function msg(el,t,bad){el.textContent=t||'';el.classList.toggle('err',!!bad)}
function toast(t,bad){const el=!code?$('hmsg'):M&&M.phase==='lobby'?$('lmsg'):M&&M.phase==='end'?$('emsg'):null;
  if(el){msg(el,t,bad);clearTimeout(toastT);toastT=setTimeout(()=>{msg(el,'');if(code)render()},4500)}else flash(t)}
function flash(t){const v=$('votebar');v.textContent=t;v.hidden=false;clearTimeout(flash.t);flash.t=setTimeout(()=>{v.hidden=true},3500)}
function wErr(e){console.warn(e);toast(connected?T('failed'):T('offline'),true)}
const myName=()=>acct?acct.name:'';
const nameOf=id=>(players[id]&&players[id].name)||'?';
const isHost=()=>M&&M.hostId===me;
const amDrawer=()=>M&&M.phase==='play'&&M.turn&&M.turn.drawer===me;
const live=()=>M&&M.turn&&now()>=M.turn.start;
const base=()=>'rooms/'+code;
const kickedSet=()=>M&&M.kicked||{};
const gone=id=>!players[id]||players[id].left||!!kickedSet()[id];
const activeIds=()=>Object.keys(players).filter(id=>!gone(id)&&online.has(id)).sort((a,b)=>(players[a].joinedAt||0)-(players[b].joinedAt||0));

/* ---------- avatars ---------- */
const AVC=['#2f5bff','#e5484d','#2fbf71','#ff8b1f','#8e4ec6','#ff6fae','#00a3bf','#8b5a2b','#d9a400','#16171b'];
function avColor(id){
  if(players[id]){const ids=Object.keys(players).sort((x,y)=>(players[x].joinedAt||0)-(players[y].joinedAt||0)||(x<y?-1:1));return AVC[ids.indexOf(id)%AVC.length]}
  let h=0;for(const ch of String(id))h=(h*31+ch.charCodeAt(0))>>>0;return AVC[h%AVC.length]}
const initial=n=>esc(([...String(n||'?')][0]||'?').toUpperCase());
const avHTML=id=>`<span class="av" style="background:${avColor(id)}">${initial(nameOf(id))}</span>`;

/* ---------- home & accounts ---------- */
let authMode='in',pendingName='';
function renderHome(){
  $('auth').hidden=!!acct;$('menu').hidden=!acct;
  document.querySelectorAll('#authTabs button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===authMode));
  $('asub').textContent=T(authMode==='in'?'login':'signup');
  $('apass').autocomplete=authMode==='in'?'current-password':'new-password';
  $('arule').textContent=authMode==='up'?T('userRule'):'';
  if(acct)$('uname').textContent=acct.name;
  const last=ls.get('dg_last');
  $('rejoin').hidden=!last||!!code;
  if(last)$('rejoin').textContent=T('rejoin')+' '+last;
  renderInvites();renderLevel();renderBadges();
  $('adminBtn').hidden=!isAdmin;if(acct)showSugHint();
}
$('jcode').addEventListener('input',e=>e.target.value=e.target.value.toUpperCase().replace(/[^A-Z]/g,''));
function ready(){
  if(!db){msg($('hmsg'),T('setup'),true);return false}
  if(!acct){msg($('hmsg'),T('needAcct'),true);return false}
  return true;
}
const USER_RE=/^[\p{L}\p{N}_]{2,15}$/u;
const norm=s=>s.trim().normalize('NFC').toLowerCase();
const hex=bytes=>[...bytes].map(b=>b.toString(16).padStart(2,'0')).join('');
// Firebase needs an email and a 6+ character password, so the username becomes a hidden email
// and the player's password is wrapped before it is sent.
const emailFor=lower=>'u'+hex(new TextEncoder().encode(lower))+'@drawguess.app';
const wrapPw=pw=>'dg:'+pw+':gd';
$('authTabs').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;authMode=b.dataset.m;msg($('hmsg'),'');renderHome()});
$('auth').addEventListener('submit',async e=>{
  e.preventDefault();
  if(!db){msg($('hmsg'),T('setup'),true);return}
  const name=$('auser').value.trim().normalize('NFC'),pw=$('apass').value;
  const lower=norm(name),email=emailFor(lower);
  if(!USER_RE.test(name)||email.length>80){msg($('hmsg'),T('badUser'),true);return}
  if(authMode==='up'&&badName(name)){msg($('hmsg'),T('badName'),true);return}
  if(pw.length>10||pw.length<(authMode==='up'?6:3)){msg($('hmsg'),T('badPw'),true);return}
  $('asub').disabled=true;msg($('hmsg'),T('connecting'));
  try{
    if(authMode==='up'){
      pendingName=name;
      const c=await createUserWithEmailAndPassword(auth,email,wrapPw(pw));
      await set(r('users/'+c.user.uid),{name,lower,createdAt:serverTimestamp()});
      if(!acct||acct.uid!==c.user.uid){acct={uid:c.user.uid,name};me=c.user.uid;renderHome();watchInvites();startSocial()}
    }else{
      await signInWithEmailAndPassword(auth,email,wrapPw(pw));
    }
    $('apass').value='';msg($('hmsg'),'');
  }catch(err){
    const c=err&&err.code||'';
    msg($('hmsg'),c==='auth/email-already-in-use'?T('taken'):/invalid-credential|wrong-password|user-not-found|invalid-email/.test(c)?T('badLogin'):c==='auth/network-request-failed'?T('offline'):T('failed'),true);
  }finally{$('asub').disabled=false}
});
$('logout').addEventListener('click',async()=>{ls.set('dg_last',null);await stopSocial();if(auth)signOut(auth)});
if(auth)onAuthStateChanged(auth,async u=>{
  if(!u){acct=null;me=null;isAdmin=false;stopSocial();watchInvites();renderHome();return}
  me=u.uid;isAdmin=u.email===ADMIN_EMAIL;
  let name=pendingName||(acct&&acct.uid===u.uid?acct.name:'');pendingName='';
  if(!name){try{const s=await get(r('users/'+u.uid));name=(s.val()&&s.val().name)||''}catch(e){}}
  if(!name){name=nameFromEmail(u.email);if(name)set(r('users/'+u.uid),{name,lower:norm(name),createdAt:serverTimestamp()}).catch(()=>{})}
  acct={uid:u.uid,name:name||'?'};renderHome();watchInvites();watchBlocked(me);startSocial();
  const h=(location.hash||'').slice(1).toUpperCase();
  if(!code&&/^[A-Z]{4}$/.test(h))tryJoin(h);
});

/* ---------- invites & player search ---------- */
let invites=[],invUnsub=null;
function watchInvites(){
  if(invUnsub){invUnsub();invUnsub=null}
  invites=[];renderInvites();if(!db||!acct)return;
  invUnsub=onValue(r('invites/'+acct.uid),s=>{
    const v=s.val()||{},t=now();invites=[];
    for(const c of Object.keys(v)){const x=v[c]||{};if(t-(x.at||0)>3600000){remove(r('invites/'+acct.uid+'/'+c)).catch(()=>{});continue}invites.push({...x,code:c})}
    invites.sort((a,b)=>(b.at||0)-(a.at||0));renderInvites();
  },()=>{});
}
function renderInvites(){
  const ok=invites.filter(v=>/^[A-Z]{4}$/.test(v.code));
  $('invbox').hidden=!acct||!ok.length;
  $('invlist').innerHTML=ok.map(v=>`<li><span class="nm"><b>${esc(String(v.fromName||'?').slice(0,15))}</b> ${esc(T('invitedYou'))} ${esc(v.code)}</span><button class="pri" data-j="${esc(v.code)}">${esc(T('join'))}</button><button data-x="${esc(v.code)}" aria-label="${esc(T('dismiss'))}">✕</button></li>`).join('');
}
$('invlist').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||!acct)return;
  const c=b.dataset.j||b.dataset.x;if(/^[A-Z]{4}$/.test(c))remove(r('invites/'+acct.uid+'/'+c)).catch(()=>{});
  if(b.dataset.j)tryJoin(b.dataset.j);
});
let sT=0,sentInv=new Set();
$('psearch').addEventListener('input',()=>{clearTimeout(sT);sT=setTimeout(searchPlayers,300)});
async function searchPlayers(){
  const q=norm($('psearch').value);
  if(!q){renderInviteFriends();return}
  try{
    const s=await get(query(r('users'),orderByChild('lower'),startAt(q),endAt(q+'\uf8ff'),limitToFirst(8)));
    if(norm($('psearch').value)!==q)return;
    const list=[];s.forEach(c=>{if(c.key!==me)list.push([c.key,c.val()||{}])});
    $('presults').innerHTML=list.length?list.map(([id,v])=>{const inR=players[id]&&!gone(id),sent=sentInv.has(id),n=String(v.name||'').slice(0,15);
      return `<li><span class="av" style="background:${avColor(id)}">${initial(n)}</span><span class="nm">${esc(n)}</span>${inR?`<span class="badge">${esc(T('inRoom'))}</span>`:`<button class="${sent?'':'pri'}" data-inv="${esc(id)}" data-n="${esc(n)}"${sent?' disabled':''}>${esc(T(sent?'invited':'invite'))}</button>`}</li>`}).join(''):`<li><span class="nm note">${esc(T('noResults'))}</span></li>`;
  }catch(e){wErr(e)}
}
$('presults').addEventListener('click',async e=>{
  const b=e.target.closest('button[data-inv]');if(!b||!code)return;
  const to=b.dataset.inv;if(!/^[A-Za-z0-9]{10,40}$/.test(to))return;b.disabled=true;
  try{await set(r(`invites/${to}/${code}`),{from:me,fromName:acct.name,code,at:serverTimestamp()});sentInv.add(to);toast(T('inviteSent')+' '+b.dataset.n);searchPlayers()}
  catch(err){b.disabled=false;wErr(err)}
});

/* ---------- blocked words (saved on each account) ---------- */
function watchBlocked(id){
  if(!db||blUnsub[id])return;
  blUnsub[id]=onValue(r(`users/${id}/blocked`),s=>{blockedBy[id]=new Set(Object.keys(s.val()||{}))},()=>{});
}
function syncBlockedWatchers(){
  const want=new Set(Object.keys(players).filter(id=>!gone(id)));if(me)want.add(me);
  for(const id of want)watchBlocked(id);
  for(const id of Object.keys(blUnsub))if(!want.has(id)){blUnsub[id]();delete blUnsub[id];delete blockedBy[id]}
}
function roomBlocked(){const s=new Set();for(const id of Object.keys(players))if(!gone(id)&&blockedBy[id])for(const k of blockedBy[id])s.add(k);if(blockedBy[me])for(const k of blockedBy[me])s.add(k);return s}
function pickWord(st,used,cats,extraBan){
  cats=(cats||[]).filter(k=>WORDS[k]);if(!cats.length)cats=Object.keys(WORDS);
  const ban=roomBlocked();for(const k of extraBan||[])ban.add(k);
  const u=new Set(used);
  for(const c of shuffle(cats)){
    const p=poolFor(c,st.diff).filter(w=>!ban.has(w.k));if(!p.length)continue;
    let a=p.filter(w=>!u.has(w.k));if(!a.length)a=p;
    const w=a[Math.random()*a.length|0];
    return {text:st.lang==='ar'?w.ar:w.en,k:w.k,cat:c,used:used.concat(w.k).slice(-400)};
  }
  const all=Object.keys(WORDS).flatMap(c=>poolFor(c,st.diff).map(w=>[w,c]));const [w,c]=all[Math.random()*all.length|0];
  return {text:st.lang==='ar'?w.ar:w.en,k:w.k,cat:c,used};
}

/* ---------- rooms ---------- */
async function isDead(c,m){
  if(now()-(m.aliveAt||0)<=180000)return false;
  try{return !(await get(r('presence/'+c))).exists()}catch(e){return false}
}
async function createRoom(pub){
  const A='ABCDEFGHJKLMNPQRSTUVWXYZ';let c=null;
  for(let i=0;i<8&&!c;i++){
    const t=Array.from({length:4},()=>A[Math.random()*A.length|0]).join('');
    const s=await get(r('rooms/'+t+'/meta'));
    if(!s.exists())c=t;else if(await isDead(t,s.val())){await remove(r('lobbies/'+t)).catch(()=>{});await remove(r('rooms/'+t));c=t}
  }
  if(!c)throw new Error('no code');
  const t=now();
  await set(r('rooms/'+c+'/meta'),{code:c,hostId:me,createdAt:t,aliveAt:t,phase:'lobby',settings:{...settingDefaults(),pub:!!pub}});
  bump('rooms');bumpMe('created');
  await enter(c);
}
$('create').addEventListener('click',async()=>{
  if(!ready())return;$('create').disabled=true;
  try{await createRoom(false)}catch(e){wErr(e)}finally{$('create').disabled=false}
});
$('quick').addEventListener('click',async()=>{
  if(!ready())return;$('quick').disabled=true;msg($('hmsg'),T('looking'));
  try{
    const s=await get(query(r('lobbies'),orderByChild('open'),equalTo(1),limitToFirst(30)));
    const list=[];s.forEach(c=>{list.push({code:c.key,...(c.val()||{})})});
    list.sort((a,b)=>((a.phase==='lobby'?0:1)-(b.phase==='lobby'?0:1))||((b.n||0)-(a.n||0)));
    for(const l of list){
      if(!/^[A-Z]{4}$/.test(l.code))continue;
      const ms=await get(r('rooms/'+l.code+'/meta'));
      if(!ms.exists()){remove(r('lobbies/'+l.code)).catch(()=>{});continue}
      const m=ms.val();if(!m.settings||!m.settings.pub||(m.kicked&&m.kicked[me]))continue;
      if(await isDead(l.code,m)){remove(r('lobbies/'+l.code)).catch(()=>{});continue}
      msg($('hmsg'),'');await enter(l.code);return;
    }
    msg($('hmsg'),'');await createRoom(true);
  }catch(e){wErr(e)}finally{$('quick').disabled=false}
});
async function tryJoin(c){
  if(!ready())return;
  c=(c||'').toUpperCase();if(!/^[A-Z]{4}$/.test(c)){msg($('hmsg'),T('notFound'),true);return}
  try{
    const s=await get(r('rooms/'+c+'/meta'));
    if(!s.exists()){msg($('hmsg'),T('notFound'),true);if(ls.get('dg_last')===c){ls.set('dg_last',null);renderHome()}return}
    if(await isDead(c,s.val())){await remove(r('lobbies/'+c)).catch(()=>{});await remove(r('rooms/'+c)).catch(()=>{});msg($('hmsg'),T('ended'),true);ls.set('dg_last',null);renderHome();return}
    await enter(c);
  }catch(e){wErr(e)}
}
$('join').addEventListener('click',()=>tryJoin($('jcode').value));
$('rejoin').addEventListener('click',()=>tryJoin(ls.get('dg_last')));

function armPresence(){
  if(!code||!me||!db)return;const p=r(`presence/${code}/${me}`);
  onDisconnect(p).remove().then(()=>set(p,true)).catch(()=>{});
}
async function enter(c){
  leaveSubs();code=c;M=null;players={};pFail=false;reqSent=false;presenceReady=false;online=new Set([me]);strokes=new Map();guesses=[];chat=[];votes={};reqs={};curN=0;chatSeen=Date.now();
  sentInv=new Set();$('psearch').value='';$('presults').innerHTML='';$('linktxt').hidden=true;
  ls.set('dg_last',c);try{history.replaceState(null,'','#'+c)}catch(e){location.hash=c}
  show('waitScr');$('wcode').textContent=c;$('wmsg').textContent=T('connecting');$('wnote').textContent='';
  armPresence();setOnlineRoom();
  const b='rooms/'+c;
  unsubs.push(onValue(r(b+'/meta'),s=>{
    if(code!==c)return;
    if(!s.exists()){if(M)exitRoom(T('roomClosed'));return}
    M=s.val();M.order=arr(M.order);M.used=arr(M.used);M.scores=M.scores||{};M.draws=M.draws||{};M.settings=M.settings||{};M.settings.cats=arr(M.settings.cats);
    if(M.kicked&&M.kicked[me]){exitRoom(T('kicked'),true);return}
    const n=M.turn?M.turn.n:0;
    if(n!==curN){if(pendingG){clearTimeout(pendingG.timer);pendingG=null;$('undobar').hidden=true}curN=n;strokes=new Map();baseVer++;myGuesses=[];cur=null;dirty=true;closeSheets();$('chinp').value='';reloadBoard()}
    if(M.phase!=='play')closeSheets(['choose','wordSheet','skipSheet','voteSheet','sheet']);
    applyVoteResult();
    render();
  },wErr));
  unsubs.push(onValue(r(b+'/players'),s=>{if(code!==c)return;players=s.val()||{};syncBlockedWatchers();render()},()=>{}));
  unsubs.push(onValue(r('presence/'+c),s=>{
    if(code!==c)return;online=new Set([...Object.keys(s.val()||{}),me]);
    if(!presenceReady)setTimeout(()=>{if(code===c)presenceReady=true},3000);
    render();
  },()=>{}));
  unsubs.push(onChildAdded(r(b+'/board'),s=>putStroke(s.key,s.val()),()=>{}));
  unsubs.push(onChildChanged(r(b+'/board'),s=>putStroke(s.key,s.val()),()=>{}));
  unsubs.push(onChildRemoved(r(b+'/board'),s=>{if(strokes.delete(s.key)){baseVer++;dirty=true}},()=>{}));
  unsubs.push(onValue(r(b+'/guesses'),s=>{if(code!==c)return;const v=s.val()||{};guesses=Object.keys(v).map(k=>({...v[k],key:k}));renderGuesses()},()=>{}));
  unsubs.push(onValue(query(r(b+'/chat'),limitToLast(80)),s=>{if(code!==c)return;const v=s.val()||{};chat=Object.keys(v).sort().map(k=>({...v[k],key:k}));renderChat()},()=>{}));
  unsubs.push(onValue(r(b+'/votes'),s=>{if(code!==c)return;votes=s.val()||{}},()=>{}));
  unsubs.push(onValue(r(b+'/requests'),s=>{if(code!==c)return;reqs=s.val()||{};render()},()=>{}));
}
function leaveSubs(){for(const u of unsubs){try{u()}catch(e){}}unsubs=[]}
function exitRoom(note,bad){
  const c=code;leaveSubs();
  if(c&&me){const p=r(`presence/${c}/${me}`);onDisconnect(p).cancel().catch(()=>{});remove(p).catch(()=>{});remove(r(`rooms/${c}/requests/${me}`)).catch(()=>{})}
  code=null;M=null;players={};strokes=new Map();guesses=[];chat=[];
  ls.set('dg_last',null);try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}
  closeSheets();$('chatSheet').hidden=true;show('home');renderHome();setOnlineRoom();if(note)msg($('hmsg'),note,bad);
}
async function leaveRoom(){
  if(!code)return;const c=code;
  const others=activeIds().filter(id=>id!==me);
  try{
    if(players[me])await set(r(`rooms/${c}/players/${me}`),{...players[me],left:true});
    if(isHost()&&others.length)await update(r(`rooms/${c}/meta`),{hostId:others[0]});
    const p=r(`presence/${c}/${me}`);await onDisconnect(p).cancel();await remove(p);
    if(!others.length){await remove(r('lobbies/'+c)).catch(()=>{});await remove(r('rooms/'+c))}
  }catch(e){console.warn(e)}
  exitRoom();
}
['leave1','leave2','leave3','leave4'].forEach(id=>$(id).addEventListener('click',leaveRoom));

function joinState(){
  if(kickedSet()[me])return 'kicked';
  if((players[me]&&!players[me].left)||M.order.includes(me))return 'ok';
  if(activeIds().filter(id=>id!==me).length>=MAX_PLAYERS)return 'full';
  if(M.phase!=='play'||!M.settings.pub||(M.allow&&M.allow[me]))return 'ok';
  return 'ask';
}
async function writePlayer(){
  if(writingPlayer)return;writingPlayer=true;
  try{const ex=players[me];await set(r(`${base()}/players/${me}`),{name:myName()||(ex&&ex.name)||'?',joinedAt:(ex&&ex.joinedAt)||now(),left:false,lvl:levelOf(myXp)});if(!ex&&M&&M.hostId!==me)bumpMe('joined');if(reqs[me])remove(r(`${base()}/requests/${me}`)).catch(()=>{})}
  catch(e){pFail=true;wErr(e)}finally{writingPlayer=false}
}

/* ---------- render ---------- */
function render(){
  if(!code||!M)return;
  const joined=players[me]&&!players[me].left;
  if(!joined){
    const st=joinState();
    if(st==='kicked'){exitRoom(T('kicked'),true);return}
    if(st==='ok'){if(!pFail)writePlayer()}
    else{
      show('waitScr');$('wcode').textContent=code;
      if(st==='full'){$('wmsg').textContent=T('roomFull');$('wnote').textContent='';return}
      if(reqs[me]&&reqs[me].st==='no'){exitRoom(T('declined'),true);return}
      $('wmsg').textContent=T('askingHost');$('wnote').textContent=T('askNote');
      if(!reqSent){reqSent=true;set(r(`${base()}/requests/${me}`),{name:myName(),at:serverTimestamp()}).catch(wErr)}
      return;
    }
  }
  if(M.phase==='lobby')renderLobby();
  else if(M.phase==='play')renderGame();
  else renderEnd();
  renderRequest();
}
function plistHTML(ids){
  return ids.map(id=>{const on=online.has(id);
    return `<li class="tap${on?'':' off'}" data-card="${esc(id)}">${avHTML(id)}<span class="nm">${esc(nameOf(id))}</span>${players[id]&&players[id].lvl?`<span class="lv">${esc(T('lv'))} ${players[id].lvl|0}</span>`:''}${M.hostId===id?`<span class="badge">${CROWN}${esc(T('host'))}</span>`:''}${id===me?`<span class="badge">${esc(T('you'))}</span>`:''}${on?'':`<span class="badge">${esc(T('away'))}</span>`}</li>`}).join('');
}
const CROWN='<svg class="crown" viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M3 7l4.5 4L12 4l4.5 7L21 7l-2 12H5z" fill="currentColor"/></svg>';
const PEN='<svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true"><path d="M3 21l3.5-1 11-11-2.5-2.5-11 11L3 21zM16 5.5l2.5 2.5 2-2-2.5-2.5z" fill="currentColor"/></svg>';
function renderLobby(){
  show('lobby');
  $('lcode').textContent=code;
  const ids=Object.keys(players).filter(id=>!gone(id)).sort((a,b)=>(players[a].joinedAt||0)-(players[b].joinedAt||0));
  $('plist').innerHTML=plistHTML(ids);
  $('pcount').textContent=ids.filter(id=>online.has(id)).length+' / '+MAX_PLAYERS;
  const s=M.settings,h=isHost();
  $('setwrap').classList.toggle('locked',!h);
  patchSettings(s,h);
  $('startBtn').hidden=!h;
  if(h){const n=activeIds().length;$('startBtn').disabled=n<2||!s.cats.length;if(!$('lmsg').classList.contains('err'))msg($('lmsg'),n<2?T('needTwo'):!s.cats.length?T('needCat'):'')}
  else msg($('lmsg'),T('waitHost'));
}
let setT=0,pend={};
function saveSet(p,wait){
  if(!isHost())return;Object.assign(pend,p);M={...M,settings:{...M.settings,...p}};renderLobby();
  clearTimeout(setT);setT=setTimeout(()=>{const x=pend;pend={};update(r(base()+'/meta/settings'),x).catch(wErr)},wait||0);
}
function groupsHTML(){
  const byG={};for(const k of CATS)(byG[grp(k)]=byG[grp(k)]||[]).push(k);
  const order=[...Object.keys(GROUPS),...Object.keys(byG).filter(g=>!GROUPS[g])];
  return order.filter(g=>byG[g]).map(g=>`<div class="cgroup"><button class="ghead" data-g="${esc(g)}"><b>${esc(L2(GROUPS[g]||[g,g]))}</b><span data-gn="${esc(g)}"></span></button><div class="chips">${byG[g].map(k=>`<button data-k="${esc(k)}">${esc(catName(k))}</button>`).join('')}</div></div>`).join('');
}
function buildSettings(){
  $('setlist').innerHTML=ROOM_SETTINGS.map((st,i)=>{
    const lab=`<div class="t"><b>${esc(L2(st.label))}</b><span data-sv></span></div>`;
    if(st.type==='seg')return `<div data-si="${i}">${lab}<div class="seg">${st.options.map((o,j)=>`<button data-o="${j}">${esc(L2(o.name))}</button>`).join('')}</div><p class="desc" data-sn></p></div>`;
    if(st.type==='step')return `<div data-si="${i}">${lab}<div class="step"><button data-d="-1" aria-label="minus">−</button><b data-sb></b><button data-d="1" aria-label="plus">+</button></div></div>`;
    if(st.type==='time')return `<div data-si="${i}">${lab}<input type="range" min="${st.min}" max="${st.max}" step="${st.step||10}" data-sr aria-label="${esc(L2(st.label))}"><label class="sw"><input type="checkbox" data-su><span>${esc(T('unlimited'))}</span></label></div>`;
    if(st.type==='cats')return `<div data-si="${i}">${lab}<div class="chips"><button class="all" data-k="__all">${esc(T('all'))}</button></div>${groupsHTML()}<p class="desc" data-sc>${esc(T('customHint'))}</p></div>`;
    return '';
  }).join('');
  if(M&&code)patchSettings(M.settings,isHost());
}
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function patchSettings(sv,h){
  document.querySelectorAll('#setlist [data-si]').forEach(el=>{
    const st=ROOM_SETTINGS[+el.dataset.si],v=getS(sv,st.key);
    if(st.type==='seg'){
      el.querySelectorAll('[data-o]').forEach(b=>{const on=same(st.options[+b.dataset.o].value,v);b.setAttribute('aria-pressed',on);b.disabled=!h&&!on});
      const o=st.options.find(o=>same(o.value,v));el.querySelector('[data-sn]').textContent=o&&o.note?L2(o.note):'';
    }else if(st.type==='step'){el.querySelector('[data-sb]').textContent=v;el.querySelectorAll('[data-d]').forEach(b=>b.disabled=!h)}
    else if(st.type==='time'){
      const rg=el.querySelector('[data-sr]'),u=el.querySelector('[data-su]');
      if(document.activeElement!==rg)rg.value=v||st.default;rg.disabled=!h||!v;u.checked=!v;u.disabled=!h;
      el.querySelector('[data-sv]').textContent=v?(v+(ui==='ar'?' ث':'s')):T('unlimited');
    }else if(st.type==='cats'){
      const c=arr(v),allOn=CATS.every(k=>c.includes(k));
      el.querySelectorAll('[data-k]').forEach(b=>{b.setAttribute('aria-pressed',b.dataset.k==='__all'?allOn:c.includes(b.dataset.k));b.disabled=!h});
      el.querySelectorAll('[data-g]').forEach(b=>b.disabled=!h);
      el.querySelectorAll('[data-gn]').forEach(sp=>{const ks=CATS.filter(k=>grp(k)===sp.dataset.gn);sp.textContent=ks.filter(k=>c.includes(k)).length+'/'+ks.length});
      el.querySelector('[data-sv]').textContent=c.length+' '+T('selected');
      el.querySelector('[data-sc]').hidden=!c.some(isCustom);
    }
  });
}
$('setlist').addEventListener('click',e=>{
  const el=e.target.closest('[data-si]'),b=e.target.closest('button');if(!el||!b||!M)return;
  const st=ROOM_SETTINGS[+el.dataset.si];
  if(st.type==='seg'&&b.dataset.o!=null)saveSet({[st.key]:st.options[+b.dataset.o].value});
  else if(st.type==='step'&&b.dataset.d){const v=(+getS(M.settings,st.key)||st.default)+(+b.dataset.d);saveSet({[st.key]:Math.min(st.max,Math.max(st.min,v))})}
  else if(st.type==='cats'){
    const c=new Set(arr(getS(M.settings,st.key)));
    if(b.dataset.k==='__all'){saveSet({[st.key]:CATS.every(k=>c.has(k))?[]:CATS.slice()});return}
    if(b.dataset.g){const ks=CATS.filter(k=>grp(k)===b.dataset.g),all=ks.every(k=>c.has(k));ks.forEach(k=>all?c.delete(k):c.add(k))}
    else if(b.dataset.k){c.has(b.dataset.k)?c.delete(b.dataset.k):c.add(b.dataset.k)}
    saveSet({[st.key]:CATS.filter(k=>c.has(k))});
  }
});
$('setlist').addEventListener('input',e=>{const el=e.target.closest('[data-si]');if(!el||!e.target.matches('[data-sr]'))return;saveSet({[ROOM_SETTINGS[+el.dataset.si].key]:+e.target.value},400)});
$('setlist').addEventListener('change',e=>{const el=e.target.closest('[data-si]');if(!el||!e.target.matches('[data-su]'))return;const st=ROOM_SETTINGS[+el.dataset.si];saveSet({[st.key]:e.target.checked?0:(+el.querySelector('[data-sr]').value||st.default)})});
function copyText(t,ok){
  const fail=()=>{$('linktxt').textContent=t;$('linktxt').hidden=false};
  try{navigator.clipboard.writeText(t).then(()=>{toast(ok);$('linktxt').textContent=t;$('linktxt').hidden=false},fail)}catch(e){fail()}
}
$('copyLink').addEventListener('click',()=>copyText(T('inviteMsg')+' '+code+'\n'+SITE+'#'+code,T('linkCopied')));
$('copyCode').addEventListener('click',()=>copyText(code,T('codeCopied')));

/* ---------- player card, players list, join requests ---------- */
let cardId=null,cardName='';
const sentReq=new Set();
function openCard(id,n){
  if(!id)return;cardId=id;
  cardName=String((players[id]&&players[id].name)||n||(friends[id]&&friends[id].name)||'?').slice(0,15);
  $('cav').style.background=avColor(id);$('cav').textContent=([...cardName][0]||'?').toUpperCase();
  $('cname').textContent=cardName;$('clvl').textContent='';
  const inRoom=code&&M&&players[id];
  $('cinfo').textContent=inRoom?[(M.phase!=='lobby'?(M.scores[id]||0)+' '+T('pts'):''),(M.hostId===id?T('host'):''),(id===me?T('you'):'')].filter(Boolean).join(' · '):(id===me?T('you'):'');
  if(db&&acct){
    get(r('users/'+id)).then(s=>{if(cardId!==id)return;const v=s.val()||{};if(cardName==='?'&&v.name){cardName=String(v.name).slice(0,15);$('cname').textContent=cardName;$('cav').textContent=([...cardName][0]||'?').toUpperCase()}$('clvl').textContent=lvLabel(+v.xp||0)}).catch(()=>{});
    if(id!==me&&!friends[id]&&!freqs[id])get(r(`friendReq/${id}/${me}`)).then(s=>{if(s.exists())sentReq.add(id);else sentReq.delete(id);renderCardBtns()}).catch(()=>{});
  }
  renderCardBtns();$('card').hidden=false;
}
function renderCardBtns(){
  const id=cardId;if(!id)return;const bl=!!myBlocks[id];
  $('csocial').hidden=!acct||id===me;
  const fb=$('cfriend');
  fb.textContent=T(friends[id]?'removeFriend':freqs[id]?'acceptReq':sentReq.has(id)?'reqSent':'addFriend');
  fb.className=friends[id]?'':'pri';fb.disabled=bl||(!friends[id]&&!freqs[id]&&sentReq.has(id));
  $('cmsg').disabled=bl;$('cblock').textContent=T(bl?'unblock':'blockUser');
  $('kickBtn').hidden=!(code&&isHost()&&id!==me&&players[id]);
}
document.addEventListener('click',e=>{const el=e.target.closest('[data-card]');if(el&&!e.target.closest('button:not([data-card])')){$('playersSheet').hidden=true;openCard(el.dataset.card,el.dataset.n)}});
$('cclose').addEventListener('click',()=>{$('card').hidden=true});
$('kickBtn').addEventListener('click',()=>{
  const id=cardId;$('card').hidden=true;if(!isHost()||!id||id===me)return;
  update(r(base()+'/meta/kicked'),{[id]:true}).then(()=>{if(M.turn&&M.turn.drawer===id)advance('left')}).catch(wErr);
});
function openPlayers(){
  const ids=Object.keys(players).filter(id=>!gone(id)).sort((a,b)=>((M.scores[b]||0)-(M.scores[a]||0)));
  $('plist2').innerHTML=ids.map(id=>`<li class="tap${online.has(id)?'':' off'}" data-card="${esc(id)}">${avHTML(id)}<span class="nm">${esc(nameOf(id))}</span>${M.hostId===id?CROWN:''}<b>${M.phase!=='lobby'?(M.scores[id]||0):''}</b></li>`).join('');
  $('playersSheet').hidden=false;
}
$('endPlayers').addEventListener('click',openPlayers);
$('psclose').addEventListener('click',()=>{$('playersSheet').hidden=true});
let reqShown=null;
function renderRequest(){
  if(!isHost()){$('reqSheet').hidden=true;reqShown=null;return}
  const t=now();
  const pend=Object.keys(reqs).filter(id=>{const q=reqs[id]||{};return !q.st&&t-(q.at||t)<180000&&!(M.allow&&M.allow[id])&&!kickedSet()[id]&&!(players[id]&&!players[id].left)});
  const id=pend[0];
  if(!id){$('reqSheet').hidden=true;reqShown=null;return}
  if(reqShown!==id){reqShown=id;const n=String(reqs[id].name||'?').slice(0,15);$('rqav').style.background=avColor(id);$('rqav').textContent=([...n][0]||'?').toUpperCase();$('rqname').textContent=n}
  $('reqSheet').hidden=false;
}
$('rqyes').addEventListener('click',()=>{const id=reqShown;if(!id||!isHost())return;$('reqSheet').hidden=true;update(r(base()+'/meta/allow'),{[id]:true}).then(()=>remove(r(`${base()}/requests/${id}`))).catch(wErr)});
$('rqno').addEventListener('click',()=>{const id=reqShown;if(!id||!isHost())return;$('reqSheet').hidden=true;update(r(`${base()}/requests/${id}`),{st:'no'}).catch(wErr)});

/* ---------- turns (decided on the host's or drawer's phone) ---------- */
function nextTurn(d,n,afterDrawer){
  const order=arr(d.order),T2=d.settings.turns||2,draws={...(d.draws||{})};
  const kk=d.kicked||{};
  const i0=afterDrawer?order.indexOf(afterDrawer)+1:0;let pick=null;
  for(let i=0;i<order.length;i++){const id=order[(i0+i)%order.length];const p=players[id];if((draws[id]||0)<T2&&p&&!p.left&&!kk[id]&&online.has(id)){pick=id;break}}
  if(!pick)return null;
  draws[pick]=(draws[pick]||0)+1;
  const cats=arr(d.settings.cats);const cat=cats[Math.random()*cats.length|0];
  const start=now()+(n===1?2500:5000),tm=d.settings.time||0;
  if(isCustom(cat))return {turn:{n,drawer:pick,word:'',wk:'',cat,choosing:true,start,end:0},draws,used:arr(d.used)};
  const x=pickWord(d.settings,arr(d.used),[cat]);
  return {turn:{n,drawer:pick,word:x.text,wk:x.k,cat:x.cat,choosing:false,start,end:tm?start+tm*1000:0},draws,used:x.used};
}
function tx(fn){return runTransaction(r(base()+'/meta'),d=>{if(!d)return;const out=fn(d);return out===undefined?undefined:clean(out)})}
function startGame(){
  if(!isHost())return;$('startBtn').disabled=true;$('rematch').disabled=true;
  tx(d=>{
    const order=activeIds();if(order.length<2||!arr(d.settings&&d.settings.cats).length)return;
    const g={...d,order,draws:{},scores:{},last:null,vote:null,lastVote:null,phase:'play',turn:null,allow:null,gid:Math.random().toString(36).slice(2,12)};
    const nx=nextTurn(g,1,null);if(!nx)return;
    return {...g,turn:nx.turn,draws:nx.draws,used:nx.used,aliveAt:now()};
  }).then(res=>{remove(r(base()+'/board')).catch(()=>{});remove(r(base()+'/guesses')).catch(()=>{});if(res&&res.committed)bump('games')}).catch(wErr).finally(()=>{$('rematch').disabled=false});
}
$('startBtn').addEventListener('click',startGame);
$('rematch').addEventListener('click',startGame);
// kind: 'guess' (opt: winner, text, at) | 'time' | 'skip' | 'left'
function advance(kind,opt){
  if(advBusy||!M||!M.turn)return;advBusy=true;const myN=M.turn.n;opt=opt||{};let swk='';
  tx(d=>{
    if(d.phase!=='play'||!d.turn||d.turn.n!==myN)return;
    const t=d.turn,sc={...(d.scores||{})};swk=t.choosing?'':(t.wk||'');
    const last={word:t.word,cat:t.cat,drawer:t.drawer,kind};
    if(kind==='guess'){
      const dur=t.end?(t.end-t.start):120000,el=Math.min(1,Math.max(0,((opt.at||now())-t.start)/dur));
      const p=Math.round(100-80*el),dp=Math.round(p/2);
      sc[opt.winner]=(sc[opt.winner]||0)+p;sc[t.drawer]=(sc[t.drawer]||0)+dp;
      Object.assign(last,{winner:opt.winner,guess:opt.text||'',pts:p,dpts:dp});
    }else if(kind==='time'||kind==='skip'){
      const before=sc[t.drawer]||0;sc[t.drawer]=Math.max(0,before-20);last.dpts=sc[t.drawer]-before;
    }
    const nx=nextTurn(d,t.n+1,t.drawer);
    return {...d,scores:sc,last,vote:null,turn:nx?nx.turn:null,draws:nx?nx.draws:d.draws,used:nx?nx.used:d.used,phase:nx?'play':'end',aliveAt:now()};
  }).then(res=>{if(res.committed){remove(r(base()+'/board')).catch(()=>{});remove(r(base()+'/guesses')).catch(()=>{});remove(r(base()+'/votes')).catch(()=>{});wordStat(swk,kind==='guess'?'g':(kind==='time'||kind==='skip')?'n':'')}})
  .catch(wErr).finally(()=>{advBusy=false});
}
function chooseWord(word,cat,wk,used){
  if(!amDrawer()||!M.turn.choosing)return;const myN=M.turn.n;$('choose').hidden=true;
  tx(d=>{
    if(d.phase!=='play'||!d.turn||d.turn.n!==myN||!d.turn.choosing)return;
    const t=now(),tm=d.settings.time||0;
    return {...d,used:used||arr(d.used),turn:{...d.turn,word,cat,wk:wk||'',choosing:false,start:t,end:tm?t+tm*1000:0}};
  }).catch(wErr);
}
$('chform').addEventListener('submit',e=>{e.preventDefault();const v=$('chinp').value.trim().replace(/\s+/g,' ').slice(0,30);if(!v){$('chinp').focus();return}$('chinp').value='';chooseWord(v,M.turn.cat||'custom','')});
$('chcat').addEventListener('click',()=>{if(!M)return;const x=pickWord(M.settings,M.used,M.settings.cats.filter(k=>!isCustom(k)));chooseWord(x.text,x.cat,x.k,x.used)});
$('toLobby').addEventListener('click',()=>{
  if(!isHost())return;
  tx(d=>({...d,phase:'lobby',order:null,draws:null,scores:null,turn:null,last:null,vote:null,lastVote:null,allow:null,aliveAt:now()})).then(()=>{remove(r(base()+'/guesses')).catch(()=>{});remove(r(base()+'/board')).catch(()=>{})}).catch(wErr);
});

/* ---------- block vote ---------- */
$('wordbox').addEventListener('click',()=>{
  if(!amDrawer()||!live()||M.turn.choosing||!M.turn.wk||M.vote)return;
  $('wsword').textContent=M.turn.word;
  const used=!!M.turn.voted;$('blockBtn').disabled=used;$('blocknote').textContent=T(used?'blockUsed':'blockNote');
  $('wordSheet').hidden=false;
});
$('wsclose').addEventListener('click',()=>{$('wordSheet').hidden=true});
$('blockBtn').addEventListener('click',()=>{
  $('wordSheet').hidden=true;if(!amDrawer())return;const myN=M.turn.n;
  tx(d=>{
    if(d.phase!=='play'||!d.turn||d.turn.n!==myN||d.vote||d.turn.voted||!d.turn.wk)return;
    const t=now();
    return {...d,vote:{n:myN,wk:d.turn.wk,word:d.turn.word,cat:d.turn.cat,by:me,at:t,ends:t+10000,id:Math.random().toString(36).slice(2,10)},turn:{...d.turn,voted:true}};
  }).then(()=>remove(r(base()+'/votes')).catch(()=>{})).catch(wErr);
});
function myVote(v){const x=votes[me];return x&&x.id===v.id?x.v:null}
function sendVote(val){
  const v=M&&M.vote;if(!v)return;$('voteSheet').hidden=true;
  set(r(`${base()}/votes/${me}`),{id:v.id,v:val}).catch(wErr);
}
$('vkeep').addEventListener('click',()=>sendVote('k'));
$('vblock').addEventListener('click',()=>sendVote('b'));
function voters(){return activeIds().filter(id=>M.turn&&id!==M.turn.drawer)}
function resolveVote(){
  const v=M.vote;if(!v||voteBusy)return;voteBusy=true;
  const vs=voters();let yes=1,no=0;
  for(const id of vs){const x=votes[id];if(x&&x.id===v.id&&x.v==='k')no++;else yes++}
  const blocked=yes>no;
  tx(d=>{
    if(!d.vote||d.vote.id!==v.id||!d.turn)return;
    const res={id:v.id,wk:v.wk,word:v.word,res:blocked?'b':'k',who:vs.concat(d.turn.drawer)};
    if(blocked){
      const start=now()+3000,tm=d.settings.time||0;
      const cats=arr(d.settings.cats).filter(k=>!isCustom(k));
      const x=pickWord(d.settings,arr(d.used),cats.length?cats:[d.turn.cat],[v.wk]);
      return {...d,vote:null,lastVote:res,used:x.used,last:{kind:'block',word:v.word,cat:v.cat,drawer:d.turn.drawer},
        turn:{n:d.turn.n+1,drawer:d.turn.drawer,word:x.text,wk:x.k,cat:x.cat,choosing:false,voted:true,start,end:tm?start+tm*1000:0}};
    }
    const t={...d.turn};if(t.end)t.end+=Math.max(0,now()-(v.at||now()));
    return {...d,vote:null,lastVote:res,turn:t};
  }).then(res=>{if(res.committed){remove(r(base()+'/votes')).catch(()=>{});if(blocked){wordStat(v.wk,'b');remove(r(base()+'/board')).catch(()=>{});remove(r(base()+'/guesses')).catch(()=>{})}}})
  .catch(wErr).finally(()=>{voteBusy=false});
}
function applyVoteResult(){
  const lv=M&&M.lastVote;if(!lv||!lv.id)return;
  if(lastVoteShown!==lv.id){lastVoteShown=lv.id;if(lv.res==='k'&&M.phase==='play')flash(T('keptWord'))}
  if(lv.res!=='b'||appliedVotes.has(lv.id))return;appliedVotes.add(lv.id);
  if(!arr(lv.who).includes(me)||!lv.wk||!/^[a-z0-9_-]+$/.test(lv.wk))return;
  (blockedBy[me]=blockedBy[me]||new Set()).add(lv.wk);
  set(r(`users/${me}/blocked/${lv.wk}`),true).catch(()=>{});
}
function renderVote(){
  const v=M&&M.phase==='play'&&M.vote;const t=now();
  if(!v){$('voteSheet').hidden=true;if($('votebar').dataset.v){$('votebar').hidden=true;$('votebar').dataset.v=''}return}
  const left=Math.max(0,Math.ceil((v.ends-t)/1000));
  $('votebar').textContent=T('voting')+' · '+left+'s';$('votebar').hidden=false;$('votebar').dataset.v='1';
  const canVote=!amDrawer()&&players[me]&&!gone(me)&&!myVote(v)&&left>0;
  if(canVote){$('vq').textContent=nameOf(v.by)+' '+T('voteQ');$('vword').textContent=v.word;$('vcount').textContent=left;$('voteSheet').hidden=false}
  else $('voteSheet').hidden=true;
  const drawerHere=online.has(M.turn.drawer)&&!gone(M.turn.drawer);
  const iResolve=amDrawer()||(isHost()&&!drawerHere);
  if(iResolve&&(t>=v.ends+300||voters().every(id=>{const x=votes[id];return x&&x.id===v.id})))resolveVote();
}

/* ---------- referee loop: timer, votes, host hand-off, keep-alive ---------- */
let lobSig='',orderSent={sig:'',at:0};
function syncLobby(force){
  if(!isHost()||!M)return;
  const pub=!!M.settings.pub,n=activeIds().length;
  const sig=[pub,M.phase,n,M.settings.lang,M.settings.diff].join('|');
  if(!force&&sig===lobSig)return;lobSig=sig;
  const lr=r('lobbies/'+code);
  if(!pub)remove(lr).catch(()=>{});
  else set(lr,{open:n<MAX_PLAYERS?1:0,phase:M.phase,n,lang:M.settings.lang||'en',diff:M.settings.diff||'medium',at:serverTimestamp()}).catch(()=>{});
}
setInterval(()=>{
  if(!code||!M)return;const t0=now();
  if(M.phase==='play'){renderTimer();renderVote()}
  if(presenceReady){
    const hostOk=online.has(M.hostId)&&!gone(M.hostId);
    if(hostOk)hostGoneAt=0;else{hostGoneAt=hostGoneAt||t0;
      if(t0-hostGoneAt>3000||(players[M.hostId]&&gone(M.hostId))){const nx=activeIds()[0];if(nx===me&&M.hostId!==me){hostGoneAt=t0;update(r(base()+'/meta'),{hostId:me}).then(()=>toast(T('hostNow'))).catch(()=>{})}}}
  }
  if(!isHost())return;
  const force=t0-hbAt>60000;
  if(force){hbAt=t0;update(r(base()+'/meta'),{aliveAt:serverTimestamp()}).catch(()=>{})}
  syncLobby(force);
  if(M.phase!=='play'||!M.turn)return;
  const t=M.turn;
  if(kickedSet()[t.drawer]){advance('left');return}
  if(t.end&&t0>t.end+400&&!M.vote){advance('time');return}
  if(presenceReady&&t0>t.start){
    const ok=online.has(t.drawer)&&!gone(t.drawer);
    if(ok)drawerGoneAt=0;else{drawerGoneAt=drawerGoneAt||t0;if(t0-drawerGoneAt>12000){drawerGoneAt=0;advance('left');return}}
  }
  if(!advBusy){
    const add=Object.keys(players).filter(id=>!gone(id)&&!M.order.includes(id));
    const sig=add.join(',');
    if(add.length&&(sig!==orderSent.sig||t0-orderSent.at>3000)){orderSent={sig,at:t0};update(r(base()+'/meta'),{order:M.order.concat(add)}).catch(()=>{})}
  }
},400);

/* ---------- game screen ---------- */
function renderGame(){
  show('game');const t=M.turn;if(!t)return;const dr=t.drawer===me;
  $('drawDock').hidden=!dr;$('guessDock').hidden=dr;
  $('gcat').textContent=catName(t.cat);
  $('wordbox').classList.toggle('tapw',dr&&!t.choosing&&!!t.wk);
  if(t.choosing){$('gword').textContent='…';$('gword').className='word';$('gsub').textContent=dr?T('chooseTitle'):nameOf(t.drawer)+' '+T('choosing')}
  else if(dr){$('gword').textContent=t.word;$('gword').className='word';$('gsub').textContent=t.wk&&!t.voted?T('tapWord'):T('yourWord')}
  else{
    $('gword').textContent=[...t.word].map(ch=>ch===' '?'\u2002':'_').join('\u2009');$('gword').className='word blank';
    $('gsub').textContent=nameOf(t.drawer)+' '+T('isDrawing')+' · '+[...t.word.replace(/\s/g,'')].length+' '+T('letters');
  }
  const ids=M.order.filter(id=>players[id]&&!kickedSet()[id]);
  $('strip').innerHTML=ids.map(id=>`<button class="pchip${id===t.drawer?' dr':''}${online.has(id)&&!gone(id)?'':' off'}" data-card="${esc(id)}">${avHTML(id)}<span class="ps">${M.scores[id]||0}</span>${id===t.drawer?`<span class="pen">${PEN}</span>`:''}<span class="pn">${M.hostId===id?CROWN:''}${esc(nameOf(id))}</span></button>`).join('');
  $('mine').innerHTML=myGuesses.map(g=>`<span style="background:${avColor(me)};color:#fff">${esc(g)}</span>`).join('');
  renderTimer();renderVote();renderGuesses();layout();
}
function renderTimer(){
  if(!M||!M.turn)return;const t=M.turn,t0=now();
  const pre=t0<t.start;
  let left=t.end?Math.max(0,Math.ceil((t.end-Math.max(t0,t.start))/1000)):null;
  if(M.vote&&t.end)left=Math.max(0,Math.ceil((t.end-(M.vote.at||t0))/1000));
  $('timer').textContent=pre?'–':t.choosing?'…':left==null?'∞':left;
  $('timer').classList.toggle('low',!pre&&left!=null&&left<=10);
  const ch=!pre&&!!t.choosing&&amDrawer();if($('choose').hidden===ch){$('choose').hidden=!ch;if(ch)setTimeout(()=>$('chinp').focus(),50)}
  const ov=$('over');
  if(pre){
    const l=M.last;let h='';
    if(l&&t.n>1){
      if(l.kind==='block')h+=`<span>${esc(T('blockedWord'))}</span><span class="w">${esc(l.word)}</span><span style="opacity:.75;margin-top:6px">${esc(T('newWord')+' '+nameOf(t.drawer))}</span>`;
      else{
        h+=`<span>${esc(T('wordWas'))}</span><span class="w">${esc(l.word)}</span>`;
        if(l.kind==='guess')h+=`<span>${esc(nameOf(l.winner)+' '+T('guessedIt'))} <span class="pt">+${l.pts|0}</span></span><span>${esc(nameOf(l.drawer))} <span class="pt">+${l.dpts|0}</span></span>`;
        else if(l.kind==='skip')h+=`<span>${esc(nameOf(l.drawer)+' '+T('skipped'))}${l.dpts?` <span class="ng">${l.dpts}</span>`:''}</span>`;
        else if(l.kind==='left')h+=`<span>${esc(T('drawerLeft'))}</span>`;
        else h+=`<span>${esc(T('nobody'))}${l.dpts?` · ${esc(nameOf(l.drawer))} <span class="ng">${l.dpts}</span>`:''}</span>`;
      }
    }else h+=`<span class="w">${esc(T('getReady'))}</span>`;
    if(!(l&&l.kind==='block'&&t.n>1))h+=`<span style="opacity:.75;margin-top:6px">${esc(T('next'))}: ${esc(nameOf(t.drawer)+' '+T('draws'))}</span>`;
    if(ov.hidden||ov.dataset.n!=String(t.n)){$('overin').innerHTML=h;if(ov.dataset.n!=String(t.n)&&l&&l.kind==='guess'&&t.n>1&&!amDrawerOf(l))confetti();ov.dataset.n=t.n}
    ov.hidden=false;
  }else ov.hidden=true;
  $('ginp').disabled=pre||!!t.choosing;
  const cd=Math.max(0,2000-(Date.now()-lastGuess));$('cool').style.width=(cd/2000*100)+'%';
}
const amDrawerOf=l=>l&&l.drawer===me;
function curGuesses(){
  if(!M||!M.turn)return [];const n=M.turn.n;
  return guesses.filter(g=>g&&g.n===n&&typeof g.text==='string'&&typeof g.uid==='string').sort((a,b)=>(a.at||0)-(b.at||0));
}
function renderGuesses(){
  if(!amDrawer()){$('pops').innerHTML='';return}
  const list=curGuesses();
  $('glist').innerHTML=list.length?list.slice().reverse().map(g=>`<button data-gk="${esc(g.key)}" style="background:${avColor(g.uid)};border-color:${avColor(g.uid)};color:#fff"${pendingG&&pendingG.g.key===g.key?' class="ok"':armed.key===g.key?' class="armed"':''}>${esc(g.text)}<small>${esc(nameOf(g.uid))}</small></button>`).join(''):`<span class="note">${esc(T('noGuessYet'))}</span>`;
  for(const g of list){
    if(popShown.has(g.key))continue;popShown.add(g.key);
    if(now()-(g.at||0)>4000)continue;
    const b=document.createElement('button');b.dataset.gk=g.key;b.style.background=avColor(g.uid);b.innerHTML=`${esc(g.text)}<small>${esc(nameOf(g.uid))}</small>`;
    $('pops').appendChild(b);setTimeout(()=>b.remove(),3100);
    while($('pops').children.length>6)$('pops').firstChild.remove();
  }
  checkExact(list);
}
let pick=null,pendingG=null;
function pickGuess(key){
  const g=guesses.find(x=>x.key===key);if(!g||pendingG||!amDrawer()||!live()||M.turn.choosing||M.vote)return;
  const t=M.turn,left=t.end?t.end-now():1e9;
  pendingG={g,n:t.n,timer:null};
  document.querySelectorAll(`[data-gk="${CSS.escape(key)}"]`).forEach(b=>b.classList.add('ok'));
  confetti();
  if(left<4000){commitGuess();return}
  $('undotxt').textContent=T('correct')+' '+g.text+' · '+nameOf(g.uid);
  const bar=$('undobar');bar.hidden=false;const pr=$('undoprog');pr.style.animation='none';void pr.offsetWidth;pr.style.animation='';
  pendingG.timer=setTimeout(commitGuess,3000);
}
function commitGuess(){
  const p=pendingG;pendingG=null;$('undobar').hidden=true;if(!p)return;clearTimeout(p.timer);
  if(amDrawer()&&M.turn&&M.turn.n===p.n)advance('guess',{winner:p.g.uid,text:p.g.text,at:p.g.at});
}
function undoGuess(){
  const p=pendingG;pendingG=null;$('undobar').hidden=true;if(!p)return;clearTimeout(p.timer);
  document.querySelectorAll('.glist .ok,.pops .ok').forEach(b=>b.classList.remove('ok'));
}
$('undoBtn').addEventListener('click',undoGuess);
const confC=$('confetti'),confX=confC.getContext('2d');let confP=[],confRun=false;
function confetti(){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const W=confC.width=innerWidth*devicePixelRatio,H=confC.height=innerHeight*devicePixelRatio;
  const cols=['#2fbf71','#ffcc00','#2f5bff','#e5484d','#ff6fae','#ff8b1f'];
  for(let i=0;i<110;i++)confP.push({x:W/2+(Math.random()-.5)*W*.3,y:H*.45,vx:(Math.random()-.5)*W*.022,vy:-Math.random()*H*.028-H*.006,r:(4+Math.random()*5)*devicePixelRatio,c:cols[i%cols.length],a:Math.random()*6,va:(Math.random()-.5)*.4,life:0});
  if(!confRun){confRun=true;requestAnimationFrame(confTick)}
}
function confTick(){
  const W=confC.width,H=confC.height;confX.clearRect(0,0,W,H);
  confP=confP.filter(p=>p.life<110&&p.y<H+40);
  for(const p of confP){p.life++;p.vy+=H*.0009;p.vx*=.985;p.x+=p.vx;p.y+=p.vy;p.a+=p.va;
    confX.save();confX.translate(p.x,p.y);confX.rotate(p.a);confX.fillStyle=p.c;confX.globalAlpha=Math.min(1,(110-p.life)/30);confX.fillRect(-p.r/2,-p.r/3,p.r,p.r*.66);confX.restore()}
  if(confP.length)requestAnimationFrame(confTick);else{confRun=false;confX.clearRect(0,0,W,H)}
}
let armed={key:'',at:0};
function clearArm(){document.querySelectorAll('.glist .armed,.pops .armed').forEach(b=>b.classList.remove('armed'))}
function tapGuess(key){
  const t=Date.now();
  if(armed.key===key&&t-armed.at<2500){armed={key:'',at:0};clearArm();pickGuess(key);return}
  armed={key,at:t};clearArm();
  document.querySelectorAll(`[data-gk="${CSS.escape(key)}"]`).forEach(b=>b.classList.add('armed'));
  flash(T('tapAgain'));
  setTimeout(()=>{if(armed.key===key&&Date.now()-armed.at>=2500){armed={key:'',at:0};clearArm()}},2600);
}
let autoDone='';
function checkExact(list){
  if(!amDrawer()||!live()||M.turn.choosing||M.vote||pendingG||advBusy||!M.turn.word)return;
  const w=normW(M.turn.word);if(!w)return;
  const hit=list.find(g=>normW(g.text)===w);if(!hit||autoDone===hit.key)return;
  autoDone=hit.key;
  document.querySelectorAll(`[data-gk="${CSS.escape(hit.key)}"]`).forEach(b=>b.classList.add('ok'));
  confetti();flash(nameOf(hit.uid)+' '+T('autoRight'));
  advance('guess',{winner:hit.uid,text:hit.text,at:hit.at});
}
$('pops').addEventListener('click',e=>{const b=e.target.closest('button[data-gk]');if(b)tapGuess(b.dataset.gk)});
$('glist').addEventListener('click',e=>{const b=e.target.closest('button[data-gk]');if(b)tapGuess(b.dataset.gk)});
function closeSheets(only){for(const id of only||['sheet','choose','wordSheet','skipSheet','voteSheet','card','playersSheet','wheelSheet'])$(id).hidden=true;pick=null}
$('sno').addEventListener('click',()=>{$('sheet').hidden=true;pick=null});
document.querySelectorAll('.sheetwrap').forEach(s=>s.addEventListener('click',e=>{if(e.target===s&&!['voteSheet','reqSheet','choose'].includes(s.id))s.hidden=true}));
$('syes').addEventListener('click',()=>{if(pick&&amDrawer())advance('guess',{winner:pick.uid,text:pick.text,at:pick.at});$('sheet').hidden=true;pick=null});
$('skip').addEventListener('click',()=>{if(amDrawer()&&live()&&!M.vote)$('skipSheet').hidden=false});
$('skipNo').addEventListener('click',()=>{$('skipSheet').hidden=true});
$('skipYes').addEventListener('click',()=>{$('skipSheet').hidden=true;if(amDrawer())advance('skip')});
$('gform').addEventListener('submit',e=>{
  e.preventDefault();if(!M||!M.turn||amDrawer()||!live()||M.turn.choosing)return;
  const v=$('ginp').value.trim().slice(0,40);if(!v||Date.now()-lastGuess<2000)return;
  lastGuess=Date.now();$('ginp').value='';myGuesses.unshift(v);myGuesses=myGuesses.slice(0,20);
  $('mine').innerHTML=myGuesses.map(g=>`<span style="background:${avColor(me)};color:#fff">${esc(g)}</span>`).join('');
  push(r(base()+'/guesses'),{n:M.turn.n,uid:me,text:v,at:serverTimestamp()}).catch(wErr);
});

/* ---------- room chat ---------- */
let chatSeen=Date.now();
const normW=s=>String(s||'').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f\u064B-\u065F\u0670]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[^\p{L}\p{N}]/gu,'');
function hasAnswer(text){
  if(!M||M.phase!=='play'||!M.turn||!M.turn.word)return false;
  const w=M.turn.word,nt=normW(text);
  if(normW(w).length>=2&&nt.includes(normW(w)))return true;
  return w.split(/\s+/).some(p=>normW(p).length>=4&&nt.includes(normW(p)));
}
const LINK_RE=/(https?:\/\/|www\.|\b[a-z0-9-]+\.(com|net|org|io|gg|me|ly|app|co|xyz|info|link|tv|ru|be|to|site|online)\b)/i;
function renderChat(){
  const box=$('msgs');if(!box)return;
  const atBottom=box.scrollHeight-box.scrollTop-box.clientHeight<40;
  box.innerHTML=chat.filter(m=>m&&typeof m.text==='string'&&!myBlocks[m.uid]).map(m=>{
    const mine=m.uid===me,hid=hasAnswer(m.text);
    return `<div class="msg${mine?' me':''}${hid?' hid':''}"><small>${esc(nameOf(m.uid)==='?'?(m.name||'?'):nameOf(m.uid))}</small>${esc(hid?T('chatHidden'):maskBad(m.text))}</div>`}).join('');
  if(atBottom||!renderChat.done){box.scrollTop=box.scrollHeight;renderChat.done=true}
  const open=!$('chatSheet').hidden;
  if(open)chatSeen=Math.max(chatSeen,...chat.map(m=>m.at||0),Date.now());
  const unread=open?0:chat.filter(m=>m.uid!==me&&!myBlocks[m.uid]&&(m.at||0)>chatSeen).length;
  document.querySelectorAll('[data-chat] .dotn').forEach(d=>{d.hidden=!unread;d.textContent=unread>9?'9+':unread});
  const muted=amDrawer()&&live();
  $('chnote').textContent=muted?T('drawerMuted'):'';$('chinp2').disabled=muted;
}
document.querySelectorAll('[data-chat]').forEach(b=>b.addEventListener('click',()=>{$('chatSheet').hidden=false;renderChat.done=false;renderChat()}));
$('chclose').addEventListener('click',()=>{$('chatSheet').hidden=true;chatSeen=Date.now();renderChat()});
$('chform2').addEventListener('submit',e=>{
  e.preventDefault();if(!code)return;
  const v=$('chinp2').value.trim().replace(/\s+/g,' ').slice(0,150);if(!v)return;
  if(amDrawer()&&live()){$('chnote').textContent=T('drawerMuted');return}
  if(LINK_RE.test(v)){$('chnote').textContent=T('noLinks');return}
  if(hasAnswer(v)){$('chnote').textContent=T('hasWord');return}
  $('chinp2').value='';$('chnote').textContent='';
  push(r(base()+'/chat'),{uid:me,name:myName(),text:v,at:serverTimestamp()}).catch(wErr);
});

/* ---------- end screen ---------- */
function renderEnd(){
  show('end');
  const sc=M.scores||{};
  const ids=[...new Set([...M.order,...Object.keys(sc)])].filter(id=>players[id]&&!kickedSet()[id]).sort((a,b)=>(sc[b]||0)-(sc[a]||0));
  const top=sc[ids[0]]||0,winners=ids.filter(id=>(sc[id]||0)===top);
  $('ewin').textContent=!ids.length?'':winners.length>1?T('tie'):nameOf(ids[0])+' '+T('wins');
  $('epts').textContent=top+' '+T('pts');
  $('rank').innerHTML=ids.map((id,i)=>`<li class="tap${online.has(id)?'':' off'}" data-card="${esc(id)}"><span class="n">${i+1}</span>${avHTML(id)}<span class="nm">${esc(nameOf(id))}</span>${M.hostId===id?CROWN:''}<b>${sc[id]||0}</b></li>`).join('');
  const h=isHost();$('rematch').hidden=!h;$('toLobby').hidden=!h;
  if(!$('emsg').classList.contains('err'))msg($('emsg'),h?'':T('waitNext'));
  $('exp').textContent=xpMsg[M.gid]||'';awardXP();
}

/* ---------- drawing board ----------
   Everything is drawn on a fixed 800x800 canvas so the fill bucket gives the same result on every phone,
   then scaled to the screen. Strokes and fills are saved in the database in the order they were made. */
const OFF=800,SC=OFF/1000;
const offC=document.createElement('canvas');offC.width=offC.height=OFF;const octx=offC.getContext('2d',{willReadFrequently:true});
const baseC=document.createElement('canvas');baseC.width=baseC.height=OFF;const bctx=baseC.getContext('2d',{willReadFrequently:true});
const cv=$('cv'),ctx=cv.getContext('2d');let S=300,dirty=true,baseSig='',baseVer=0,baseDone=-1,strokeVer=0,composedVer=-1;
function layout(){
  const bw=$('bw');const w=bw.clientWidth-24,h=bw.clientHeight-8;const s=Math.max(120,Math.floor(Math.min(w,h)));
  const d=Math.min(devicePixelRatio||1,2.5);
  if(s!==S||cv.width!==Math.round(s*d)){S=s;cv.style.width=cv.style.height=s+'px';cv.width=cv.height=Math.round(s*d);ctx.setTransform(d,0,0,d,0,0);dirty=true}
}
new ResizeObserver(layout).observe($('bw'));
const okColor=c=>/^#[0-9a-f]{6}$/i.test(c)?c:'#16171b';
function cleanStroke(v){
  if(v.t==='f')return {t:'f',c:okColor(v.c),x:Math.max(0,Math.min(1000,+v.x||0)),y:Math.max(0,Math.min(1000,+v.y||0))};
  const w=Math.min(80,Math.max(1,+v.w||8));
  const p=[];for(const ch of arr(v.p))for(const x of arr(ch))if(typeof x==='number')p.push(Math.max(0,Math.min(1000,x|0)));
  return {t:'s',c:okColor(v.c),w,p};
}
function putStroke(key,v){
  if(!v||!M||!M.turn||v.n!==M.turn.n)return;
  const isNewest=![...strokes.keys()].some(k=>k>key);
  if(!isNewest)baseVer++;
  strokes.set(key,cleanStroke(v));strokeVer++;dirty=true;
}
async function reloadBoard(){
  if(!code||!M||!M.turn)return;
  try{const s=await get(r(base()+'/board'));s.forEach(c=>{putStroke(c.key,c.val())})}catch(e){}
}
function paintStroke(c,s,k){
  const p=s.p;if(p.length<2)return;c.strokeStyle=s.c;c.fillStyle=s.c;c.lineWidth=s.w*k;c.lineCap='round';c.lineJoin='round';
  if(p.length===2){c.beginPath();c.arc(p[0]*k,p[1]*k,s.w*k/2,0,6.2832);c.fill();return}
  c.beginPath();c.moveTo(p[0]*k,p[1]*k);for(let i=2;i<p.length;i+=2)c.lineTo(p[i]*k,p[i+1]*k);c.stroke();
}
function floodFill(c,x,y,hexc){
  x=Math.min(OFF-1,Math.max(0,x|0));y=Math.min(OFF-1,Math.max(0,y|0));
  const img=c.getImageData(0,0,OFF,OFF),d=img.data;
  const fr=parseInt(hexc.slice(1,3),16),fg=parseInt(hexc.slice(3,5),16),fb2=parseInt(hexc.slice(5,7),16);
  const i0=(y*OFF+x)*4,tr=d[i0],tg=d[i0+1],tb=d[i0+2];
  if(Math.abs(tr-fr)+Math.abs(tg-fg)+Math.abs(tb-fb2)<8)return;
  const TOL=110,seen=new Uint8Array(OFF*OFF);
  const match=p=>{const i=p*4;return Math.abs(d[i]-tr)+Math.abs(d[i+1]-tg)+Math.abs(d[i+2]-tb)<=TOL};
  const stack=[y*OFF+x];
  while(stack.length){
    let p=stack.pop();if(seen[p])continue;
    const row=(p/OFF)|0;let l=p;while(l>row*OFF&&!seen[l-1]&&match(l-1))l--;
    let rr=p;while(rr<row*OFF+OFF-1&&!seen[rr+1]&&match(rr+1))rr++;
    for(let q=l;q<=rr;q++){
      seen[q]=1;const i=q*4;d[i]=fr;d[i+1]=fg;d[i+2]=fb2;d[i+3]=255;
      if(row>0){const u=q-OFF;if(!seen[u]&&match(u))stack.push(u)}
      if(row<OFF-1){const dn=q+OFF;if(!seen[dn]&&match(dn))stack.push(dn)}
    }
  }
  // soften the edge: also paint the 1px ring of anti-aliased pixels around the filled area
  for(let q=0;q<OFF*OFF;q++){if(seen[q])continue;const row=(q/OFF)|0,col=q-row*OFF;
    if((col>0&&seen[q-1]===1)||(col<OFF-1&&seen[q+1]===1)||(row>0&&seen[q-OFF]===1)||(row<OFF-1&&seen[q+OFF]===1)){
      const i=q*4;if(Math.abs(d[i]-tr)+Math.abs(d[i+1]-tg)+Math.abs(d[i+2]-tb)<=TOL*2.4){d[i]=fr;d[i+1]=fg;d[i+2]=fb2;seen[q]=2}}}
  c.putImageData(img,0,0);
}
function paintOp(c,s){if(s.t==='f')floodFill(c,s.x*SC,s.y*SC,s.c);else paintStroke(c,s,SC)}
function compose(){
  if(composedVer===strokeVer+'/'+baseVer)return;composedVer=strokeVer+'/'+baseVer;
  const keys=[...strokes.keys()].sort(),last=keys[keys.length-1],sig=keys.slice(0,-1).join(',');
  if(sig!==baseSig||baseDone!==baseVer){
    bctx.fillStyle='#fff';bctx.fillRect(0,0,OFF,OFF);
    for(const k of keys.slice(0,-1))paintOp(bctx,strokes.get(k));
    baseSig=sig;baseDone=baseVer;
  }
  octx.drawImage(baseC,0,0);if(last)paintOp(octx,strokes.get(last));
}
function draw(){
  compose();
  ctx.imageSmoothingEnabled=true;ctx.drawImage(offC,0,0,S,S);
  if(cur)paintStroke(ctx,cur,S/1000);
}
(function frame(){if(dirty&&!$('game').hidden){dirty=false;draw()}requestAnimationFrame(frame)})();
function pt(e){const b=cv.getBoundingClientRect();return [Math.max(0,Math.min(1000,Math.round((e.clientX-b.left)/b.width*1000))),Math.max(0,Math.min(1000,Math.round((e.clientY-b.top)/b.height*1000)))]}
const canDraw=()=>amDrawer()&&live()&&!M.turn.choosing;
cv.addEventListener('pointerdown',e=>{
  if(!canDraw())return;e.preventDefault();
  const [x,y]=pt(e);
  if(tool==='bucket'){const k=push(r(base()+'/board')).key;set(r(base()+'/board/'+k),{t:'f',x,y,c:color,n:M.turn.n}).catch(()=>{});return}
  try{cv.setPointerCapture(e.pointerId)}catch(_){}
  cur={id:push(r(base()+'/board')).key,t:'s',c:tool==='eraser'?'#ffffff':color,w:tool==='eraser'?SIZES[sizeI]*2.2:SIZES[sizeI],p:[x,y],sent:0,k:0,started:false};dirty=true;
});
cv.addEventListener('pointermove',e=>{
  if(!cur)return;e.preventDefault();
  const evs=e.getCoalescedEvents?e.getCoalescedEvents():[e];
  for(const ev of evs){const [x,y]=pt(ev);const p=cur.p;if(Math.abs(x-p[p.length-2])+Math.abs(y-p[p.length-1])>=3)p.push(x,y)}
  dirty=true;
});
function endStroke(){if(!cur)return;flush();cur=null;dirty=true}
cv.addEventListener('pointerup',endStroke);cv.addEventListener('pointercancel',endStroke);
function flush(){
  if(!cur||!M||!M.turn)return;
  const pts=cur.p.slice(cur.sent);if(cur.started&&!pts.length)return;
  const u={};if(!cur.started){u.t='s';u.c=cur.c;u.w=cur.w;u.n=M.turn.n;cur.started=true}
  if(pts.length){u['p/'+(cur.k++)]=pts;cur.sent=cur.p.length}
  update(r(base()+'/board/'+cur.id),u).catch(()=>{});
}
setInterval(()=>{if(cur)flush()},90);

/* ---------- colors, tools, color wheel ---------- */
const COLORS=['#16171b','#8a8d96','#ffffff','#e5484d','#ff8b1f','#ffcc00','#2fbf71','#2f5bff','#8e4ec6','#8b5a2b','#ff6fae'];
const SIZES=[5,12,26];
let customColor=ls.get('dg_custom');if(!/^#[0-9a-f]{6}$/i.test(customColor||''))customColor=null;
function renderColors(){
  const list=COLORS.concat(customColor&&!COLORS.includes(customColor)?[customColor]:[]);
  $('colors').innerHTML=list.map((c,i)=>`<button data-c="${c}" style="background:${c}" aria-label="color ${i+1}" aria-pressed="${tool!=='eraser'&&c===color}"></button>`).join('')+`<button class="wheel" id="openWheel" aria-label="${esc(T('pickColor'))}"></button>`;
}
function syncTools(){
  renderColors();
  document.querySelectorAll('.sz').forEach(b=>b.setAttribute('aria-pressed',tool==='brush'&&+b.dataset.s===sizeI));
  $('bucket').setAttribute('aria-pressed',tool==='bucket');$('eraser').setAttribute('aria-pressed',tool==='eraser');
}
$('colors').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='openWheel'){openWheel();return}color=b.dataset.c;if(tool==='eraser')tool='brush';syncTools()});
document.querySelectorAll('.sz').forEach(b=>b.addEventListener('click',()=>{sizeI=+b.dataset.s;tool='brush';syncTools()}));
$('bucket').addEventListener('click',()=>{tool=tool==='bucket'?'brush':'bucket';syncTools()});
$('eraser').addEventListener('click',()=>{tool=tool==='eraser'?'brush':'eraser';syncTools()});
$('undo').addEventListener('click',()=>{if(!amDrawer()||!strokes.size)return;const k=[...strokes.keys()].sort().pop();strokes.delete(k);baseVer++;dirty=true;remove(r(base()+'/board/'+k)).catch(()=>{})});
$('clear').addEventListener('click',()=>{if(!amDrawer())return;strokes=new Map();baseVer++;dirty=true;remove(r(base()+'/board')).catch(()=>{})});

const wc=$('wheel'),wctx=wc.getContext('2d');let wh=0,wsat=0,wv=1,wDrag=false;
function hsv2rgb(h,s,v){const f=n=>{const k=(n+h/60)%6;return v-v*s*Math.max(0,Math.min(k,4-k,1))};return [f(5),f(3),f(1)].map(x=>Math.round(x*255))}
const toHex=([r1,g,b])=>'#'+[r1,g,b].map(x=>x.toString(16).padStart(2,'0')).join('');
function drawWheel(){
  const W=wc.width,R=W/2,img=wctx.createImageData(W,W),d=img.data;
  for(let y=0;y<W;y++)for(let x=0;x<W;x++){const dx=x-R,dy=y-R,dist=Math.sqrt(dx*dx+dy*dy);const i=(y*W+x)*4;
    if(dist>R){d[i+3]=0;continue}const h=(Math.atan2(dy,dx)*180/Math.PI+360)%360;const [r1,g,b]=hsv2rgb(h,dist/R,wv);d[i]=r1;d[i+1]=g;d[i+2]=b;d[i+3]=dist>R-1.5?Math.round((R-dist)/1.5*255):255}
  wctx.putImageData(img,0,0);
  const a=wh*Math.PI/180,px=R+Math.cos(a)*wsat*R,py=R+Math.sin(a)*wsat*R;
  wctx.lineWidth=5;wctx.strokeStyle='#fff';wctx.beginPath();wctx.arc(px,py,16,0,6.2832);wctx.stroke();wctx.lineWidth=2;wctx.strokeStyle='#000';wctx.beginPath();wctx.arc(px,py,19,0,6.2832);wctx.stroke();
  $('wprev').style.background=toHex(hsv2rgb(wh,wsat,wv));
}
function wheelPick(e){const b=wc.getBoundingClientRect();const dx=(e.clientX-b.left)/b.width*2-1,dy=(e.clientY-b.top)/b.height*2-1;wh=(Math.atan2(dy,dx)*180/Math.PI+360)%360;wsat=Math.min(1,Math.sqrt(dx*dx+dy*dy));drawWheel()}
wc.addEventListener('pointerdown',e=>{wDrag=true;try{wc.setPointerCapture(e.pointerId)}catch(_){}wheelPick(e)});
wc.addEventListener('pointermove',e=>{if(wDrag)wheelPick(e)});
wc.addEventListener('pointerup',()=>{wDrag=false});
$('wval').addEventListener('input',()=>{wv=+$('wval').value/100;drawWheel()});
function openWheel(){
  const c=customColor||color;const rr=parseInt(c.slice(1,3),16)/255,gg=parseInt(c.slice(3,5),16)/255,bb=parseInt(c.slice(5,7),16)/255;
  const mx=Math.max(rr,gg,bb),mn=Math.min(rr,gg,bb),dl=mx-mn;wv=mx;wsat=mx?dl/mx:0;
  wh=!dl?0:mx===rr?60*(((gg-bb)/dl)%6):mx===gg?60*((bb-rr)/dl+2):60*((rr-gg)/dl+4);wh=(wh+360)%360;
  $('wval').value=Math.round(wv*100);drawWheel();$('wheelSheet').hidden=false;
}
$('wno').addEventListener('click',()=>{$('wheelSheet').hidden=true});
$('wyes').addEventListener('click',()=>{customColor=toHex(hsv2rgb(wh,wsat,wv));ls.set('dg_custom',customColor);color=customColor;if(tool==='eraser')tool='brush';$('wheelSheet').hidden=true;syncTools()});
syncTools();

/* =====================================================================
   PART 2: friends, messages, block & report, swear filter, levels & XP,
   leaderboard, suggestions, admin
   ===================================================================== */
Object.assign(L.en,{
friends:'Friends',messages:'Messages',leaderboard:'Leaderboard',suggest:'Suggestions',admin:'Admin',back:'Back',
sugHint:'Suggest a category, report a bug, help us improve!',level:'Level',lv:'Lv',
friendReqs:'Friend requests',addFriend:'Add friend',yourFriends:'Your friends',noFriends:'No friends yet. Search for a username above, or tap a player during a game.',
reqSent:'Request sent',friendsYes:'Friends ✓',acceptReq:'Accept request',removeFriend:'Remove friend',removeFriendQ:'Remove {n} from your friends?',remove:'Remove',
friendAdded:'You are now friends with',reqSentTo:'Friend request sent to',message:'Message',blockUser:'Block',unblock:'Unblock',blockedList:'Blocked players',blockedTag:'Blocked',
blockQ:'Block {n}? They won\'t be able to message you, invite you or add you as a friend.',blockedNote:'You blocked this player.',cantMsg:'You can\'t message this player.',
report:'Report',reportTitle:'Report {n}',rBad:'Bad words',rCheat:'Cheating',rSpam:'Spam',rOther:'Other',reportPh:'Tell us what happened (optional)',reportSent:'Thanks. Your report was sent to the admin.',
onlineS:'Online',playing:'Playing',offlineS:'Offline',
noChats:'No messages yet. Open a friend or a player card to start a chat.',dmNote:'Text only, no links. The game admin may read chats to keep players safe.',dmEmpty:'Say hi 👋',
delMsgQ:'Delete this message for everyone?',del:'Delete',clearChat:'Clear chat',clearQ:'Clear this chat? Messages are removed from your screen only.',clearYes:'Clear',
newMsgFrom:'New message from',viewProfile:'View profile',
lbWeekly:'This week',lbAll:'All time',lbNote:'The weekly board starts again every Sunday.',lbEmpty:'No scores yet. Play a game to be first!',
sugTitle:'Send a suggestion',sugPh:'Your idea, a new category, or a bug you found…',words:'words',sugSent:'Thanks! The admin will read it.',sugLong:'Please keep it under 300 words.',wait1:'Please wait a minute before sending again.',
badName:'Please choose a different username.',xpEarned:'You earned',levelUp:'Level up!',
aOverview:'Overview',aInbox:'Inbox',aWords:'Words',aGames:'Games played',aRooms:'Rooms created',aUsers:'Players',aOnline:'Online now',aOffline:'Offline',
aReports:'Reports',aSugs:'Suggestions',aReply:'Reply',aDone:'Done',aEmpty:'Nothing here.',aGuessed:'Most guessed',aNever:'Never guessed',aBlocked:'Most blocked',
aViewChats:'View chats',aSince:'Joined',aWins:'Wins',aJoinedR:'Rooms joined',aPoints:'Total points',aReadOnly:'Read only (admin view)',aAbout:'about',aNoPerm:'Admin access failed. Check that the new database rules are published.',aViewChat:'View chat',aTimes:'times'},
);
Object.assign(L.ar,{
friends:'الأصدقاء',messages:'الرسائل',leaderboard:'المتصدرون',suggest:'اقتراحات',admin:'الإدارة',back:'رجوع',
sugHint:'اقترح فئة، بلّغ عن مشكلة، وساعدنا نطوّر اللعبة!',level:'المستوى',lv:'مستوى',
friendReqs:'طلبات الصداقة',addFriend:'إضافة صديق',yourFriends:'أصدقاؤك',noFriends:'لا يوجد أصدقاء بعد. ابحث باسم المستخدم في الأعلى، أو اضغط على لاعب أثناء اللعب.',
reqSent:'تم إرسال الطلب',friendsYes:'أصدقاء ✓',acceptReq:'قبول الطلب',removeFriend:'إزالة الصديق',removeFriendQ:'إزالة {n} من أصدقائك؟',remove:'إزالة',
friendAdded:'أصبحتما صديقين:',reqSentTo:'تم إرسال طلب صداقة إلى',message:'مراسلة',blockUser:'حظر',unblock:'إلغاء الحظر',blockedList:'اللاعبون المحظورون',blockedTag:'محظور',
blockQ:'حظر {n}؟ لن يستطيع مراسلتك أو دعوتك أو إضافتك كصديق.',blockedNote:'قمت بحظر هذا اللاعب.',cantMsg:'لا يمكنك مراسلة هذا اللاعب.',
report:'إبلاغ',reportTitle:'الإبلاغ عن {n}',rBad:'كلام غير لائق',rCheat:'غش',rSpam:'إزعاج',rOther:'أخرى',reportPh:'اكتب لنا ماذا حدث (اختياري)',reportSent:'شكراً. تم إرسال بلاغك إلى الإدارة.',
onlineS:'متصل',playing:'يلعب الآن',offlineS:'غير متصل',
noChats:'لا توجد رسائل بعد. افتح صفحة صديق أو بطاقة لاعب لبدء محادثة.',dmNote:'نصوص فقط، بدون روابط. قد تطّلع إدارة اللعبة على المحادثات لحماية اللاعبين.',dmEmpty:'قل مرحباً 👋',
delMsgQ:'حذف هذه الرسالة عند الجميع؟',del:'حذف',clearChat:'مسح المحادثة',clearQ:'مسح هذه المحادثة؟ تُحذف الرسائل من شاشتك فقط.',clearYes:'مسح',
newMsgFrom:'رسالة جديدة من',viewProfile:'عرض الملف',
lbWeekly:'هذا الأسبوع',lbAll:'كل الأوقات',lbNote:'ترتيب الأسبوع يبدأ من جديد كل يوم أحد.',lbEmpty:'لا توجد نتائج بعد. العب لتكون الأول!',
sugTitle:'أرسل اقتراحاً',sugPh:'فكرتك، أو فئة جديدة، أو مشكلة واجهتك…',words:'كلمة',sugSent:'شكراً! ستقرأه الإدارة.',sugLong:'الحد الأقصى 300 كلمة.',wait1:'انتظر دقيقة قبل الإرسال مرة أخرى.',
badName:'اختر اسم مستخدم آخر من فضلك.',xpEarned:'حصلت على',levelUp:'مستوى جديد!',
aOverview:'نظرة عامة',aInbox:'البريد',aWords:'الكلمات',aGames:'الألعاب الملعوبة',aRooms:'الغرف المُنشأة',aUsers:'اللاعبون',aOnline:'متصل الآن',aOffline:'غير متصل',
aReports:'البلاغات',aSugs:'الاقتراحات',aReply:'رد',aDone:'تم',aEmpty:'لا يوجد شيء.',aGuessed:'الأكثر تخميناً',aNever:'لم يخمّنها أحد',aBlocked:'الأكثر حظراً',
aViewChats:'عرض المحادثات',aSince:'انضم',aWins:'الانتصارات',aJoinedR:'الغرف التي دخلها',aPoints:'مجموع النقاط',aReadOnly:'للقراءة فقط (عرض الإدارة)',aAbout:'عن',aNoPerm:'تعذّر فتح الإدارة. تأكد أن قواعد قاعدة البيانات الجديدة منشورة.',aViewChat:'عرض المحادثة',aTimes:'مرة'});

const ADMIN_EMAIL=emailFor('admin');
let isAdmin=false;
const Tn=(k,n)=>T(k).replace('{n}',n);
const n15=v=>String(v??'?').slice(0,15);
const okId=id=>/^[A-Za-z0-9]{10,40}$/.test(id||'');
const avFor=(id,n)=>`<span class="av" style="background:${avColor(id)}">${initial(n)}</span>`;
function nameFromEmail(e){const m=/^u([0-9a-f]+)@drawguess\.app$/.exec(e||'');if(!m)return '';try{return new TextDecoder().decode(new Uint8Array(m[1].match(/../g).map(h=>parseInt(h,16))))}catch(x){return ''}}
const bump=k=>{if(db&&acct)set(r('stats/'+k),increment(1)).catch(()=>{})};
const bumpMe=k=>{if(db&&acct)set(r(`users/${me}/stats/${k}`),increment(1)).catch(()=>{})};
const wordStat=(wk,f)=>{if(db&&f&&wk&&/^[a-z0-9_-]+$/.test(wk))set(r(`wordStats/${wk}/${f}`),increment(1)).catch(()=>{})};
const fmtTime=at=>{if(!at)return '';const d=new Date(at),t=new Date(),loc=ui==='ar'?'ar-KW-u-nu-latn':'en-GB';
  return d.toDateString()===t.toDateString()?d.toLocaleTimeString(loc,{hour:'2-digit',minute:'2-digit'}):d.toLocaleDateString(loc,{day:'numeric',month:'short'})};

/* ---------- swear filter ---------- */
const deleet=s=>String(s||'').toLowerCase().replace(/[0@4$5137]/g,c=>({'0':'o','@':'a','4':'a','$':'s','5':'s','1':'i','3':'e','7':'t'}[c]));
const BAD_SET=new Set((W.BAD_WORDS||[]).map(w=>normW(w)).filter(Boolean));
const BAD_ROOTS=['fuck','shit','bitch','cunt','nigg','fagg','whore','slut','porn','dildo','wank','asshole','bastard','pussy'];
const AR_PRE=['وال','بال','لل','ال','يا','و'];
function badTok(t){
  if(BAD_SET.has(t))return true;
  for(const p of AR_PRE)if(t.length>p.length+1&&t.startsWith(p)&&BAD_SET.has(t.slice(p.length)))return true;
  return BAD_ROOTS.some(b=>t.includes(b));
}
const tokOf=w=>normW(deleet(w));
function maskBad(s){
  s=String(s||'');
  return s.replace(/\S+/g,w=>{const t=tokOf(w),t2=normW(w);return (t&&badTok(t))||(t2&&badTok(t2))?'*'.repeat(Math.min(6,Math.max(3,[...w].length))):w});
}
const hasBad=s=>maskBad(s)!==String(s||'');
const RESERVED=(W.RESERVED_NAMES||['admin']).map(x=>normW(x));
function badName(n){
  const a=normW(n),b=tokOf(n);
  if(RESERVED.some(x=>a===x||b===x)||a.startsWith('admin')||b.startsWith('admin'))return true;
  if(hasBad(n))return true;
  for(const w of BAD_SET){if(w.length>=4&&(a.includes(w)||b.includes(w)))return true}
  return BAD_ROOTS.some(x=>a.includes(x)||b.includes(x));
}

/* ---------- levels & XP ----------
   Reaching level L needs 25 × (L−1)² XP in total, so every level needs a bit more than the one before.
   A game gives your room points (max 1000) + 20 for finishing. Level 100 ≈ 800 games. */
const MAXLV=100;
const lvTotal=l=>25*(l-1)*(l-1);
const levelOf=xp=>Math.min(MAXLV,Math.floor(Math.sqrt(Math.max(0,+xp||0)/25))+1);
const TITLES=Array.isArray(W.LEVEL_TITLES)&&W.LEVEL_TITLES.length?W.LEVEL_TITLES:[['Scribbler','مُخربِش']];
const titleOf=l=>L2(TITLES[Math.min(TITLES.length-1,Math.floor(l/10))]);
const lvLabel=xp=>{const l=levelOf(xp);return T('level')+' '+l+' · '+titleOf(l)};
const weekId=()=>'w'+Math.floor((now()+3*3600000-Date.UTC(1970,0,4))/604800000); // weeks start Sunday, Kuwait time
let myXp=0;
const xpMsg={},awarded=new Set();
function renderLevel(){
  if(!acct)return;const l=levelOf(myXp);
  $('lvname').textContent=lvLabel(myXp);
  $('lvxp').textContent=l>=MAXLV?myXp+' XP':(myXp-lvTotal(l))+' / '+(lvTotal(l+1)-lvTotal(l))+' XP';
  $('lvbar').style.width=(l>=MAXLV?100:Math.round((myXp-lvTotal(l))/(lvTotal(l+1)-lvTotal(l))*100))+'%';
}
async function awardXP(){
  if(!db||!acct||!M||M.phase!=='end'||!M.gid||awarded.has(M.gid)||!M.order.includes(me))return;
  awarded.add(M.gid);if(ls.get('dg_xpg')===M.gid)return;ls.set('dg_xpg',M.gid);
  const gid=M.gid,sc=M.scores||{},my=Math.max(0,sc[me]||0);
  const gain=Math.min(1000,my)+20,top=Math.max(0,...M.order.map(id=>sc[id]||0)),win=my>0&&my===top;
  try{
    const wk=weekId();
    const [xs,ws]=await Promise.all([get(r(`users/${me}/xp`)),get(r(`lb/${wk}/${me}/xp`))]);
    const oldXp=+xs.val()||0,newXp=oldXp+gain;
    const u={[`users/${me}/xp`]:newXp,[`users/${me}/xpAt`]:serverTimestamp(),[`users/${me}/stats/games`]:increment(1),[`users/${me}/stats/points`]:increment(my),
      [`lb/${wk}/${me}`]:{name:acct.name,xp:(+ws.val()||0)+gain,lvl:levelOf(newXp)}};
    if(win)u[`users/${me}/stats/wins`]=increment(1);
    await update(ref(db),u);
    const up=levelOf(newXp)>levelOf(oldXp);
    xpMsg[gid]=T('xpEarned')+' +'+gain+' XP'+(up?' · '+T('levelUp')+' '+lvLabel(newXp):'');
    if(M&&M.gid===gid&&M.phase==='end'){$('exp').textContent=xpMsg[gid];if(up)confetti()}
  }catch(e){console.warn('xp',e)}
}

/* ---------- pages (full-screen, on top of the game) ---------- */
const PAGES=['friendsPg','inboxPg','dmPg','lbPg','adminPg'];
let pageStack=[];
function showPage(){const top=pageStack[pageStack.length-1];for(const p of PAGES)$(p).hidden=p!==top;document.body.classList.toggle('pg',!!top)}
function openPage(id){pageStack=pageStack.filter(x=>x!==id);pageStack.push(id);showPage();$(id).scrollTop=0}
function backPage(){const top=pageStack.pop();if(top==='dmPg')closeDm();if(top==='adminPg')stopAdminOnline();showPage();if(pageStack[pageStack.length-1]==='adminPg')loadAdmin()}
function closePages(){if(pageStack.includes('dmPg'))closeDm();stopAdminOnline();pageStack=[];showPage()}
document.querySelectorAll('[data-back]').forEach(b=>b.addEventListener('click',backPage));

/* ---------- global online status ---------- */
function armOnline(){
  if(!db||!acct||!connected)return;const p=r('online/'+acct.uid);
  onDisconnect(p).remove().then(()=>set(p,{name:acct.name,lvl:levelOf(myXp),room:code?1:0,at:serverTimestamp()})).catch(()=>{});
}
function setOnlineRoom(){if(db&&acct&&connected)update(r('online/'+acct.uid),{name:acct.name,room:code?1:0,at:serverTimestamp()}).catch(()=>{})}

/* ---------- social listeners ---------- */
let friends={},freqs={},myBlocks={},chats={},chatsReady=false,socUnsubs=[],fOn={},fOnUnsub={};
function startSocial(){
  if(!db||!acct)return;stopListeners();const u=acct.uid;
  socUnsubs.push(onValue(r(`users/${u}/xp`),s=>{const old=myXp;myXp=+s.val()||0;renderLevel();if(levelOf(old)!==levelOf(myXp)&&connected)update(r('online/'+u),{lvl:levelOf(myXp)}).catch(()=>{})},()=>{}));
  socUnsubs.push(onValue(r('friends/'+u),s=>{friends=s.val()||{};syncFriendOnline();renderFriends();renderCardBtns()},()=>{}));
  socUnsubs.push(onValue(r('friendReq/'+u),s=>{freqs=s.val()||{};renderFriends();renderCardBtns()},()=>{}));
  socUnsubs.push(onValue(r('blocks/'+u),s=>{myBlocks=s.val()||{};renderFriends();renderChat();renderInbox();if(dmCid)renderDm();renderCardBtns()},()=>{}));
  socUnsubs.push(onValue(r('userChats/'+u),s=>{const v=s.val()||{};notifyNew(v);chats=v;chatsReady=true;renderBadges();renderInbox();if(dmCid)renderDm()},()=>{}));
  armOnline();
}
function stopListeners(){for(const f of socUnsubs){try{f()}catch(e){}}socUnsubs=[];for(const k of Object.keys(fOnUnsub)){fOnUnsub[k]();delete fOnUnsub[k]}fOn={};chatsReady=false}
async function stopSocial(){
  if(db&&acct&&connected){const p=r('online/'+acct.uid);try{await onDisconnect(p).cancel();await remove(p)}catch(e){}}
  stopListeners();friends={};freqs={};myBlocks={};chats={};myXp=0;sentReq.clear();closePages();renderBadges();
}
function syncFriendOnline(){
  for(const id of Object.keys(friends))if(!fOnUnsub[id]&&okId(id))fOnUnsub[id]=onValue(r('online/'+id),s=>{fOn[id]=s.val();renderFriends()},()=>{});
  for(const id of Object.keys(fOnUnsub))if(!friends[id]){fOnUnsub[id]();delete fOnUnsub[id];delete fOn[id]}
}
const stOf=id=>fOn[id]?(fOn[id].room?'pl':'on'):'';
const stHTML=id=>{const s=stOf(id);return `<small><i class="st ${s}"></i> ${esc(T(s==='pl'?'playing':s==='on'?'onlineS':'offlineS'))}</small>`};
const stRank=id=>({on:2,pl:1}[stOf(id)]||0);
function notifyNew(v){
  if(!chatsReady)return;
  for(const c of Object.keys(v)){const x=v[c]||{},o=chats[c]||{};
    if((x.unread||0)>(o.unread||0)&&c!==dmCid&&!myBlocks[x.with])toast(T('newMsgFrom')+' '+n15(x.name))}
}
function renderBadges(){
  const nf=Object.keys(freqs).filter(id=>!myBlocks[id]&&!friends[id]).length;
  const nm=Object.values(chats).reduce((a,x)=>a+(x&&!myBlocks[x.with]?(x.unread|0):0),0);
  document.querySelectorAll('[data-friends] .dotn').forEach(d=>{d.hidden=!nf;d.textContent=nf>9?'9+':nf});
  document.querySelectorAll('[data-inbox] .dotn').forEach(d=>{d.hidden=!nm;d.textContent=nm>9?'9+':nm});
}

/* ---------- friends ---------- */
function friendBtn(id,n){
  if(myBlocks[id])return `<span class="badge">${esc(T('blockedTag'))}</span>`;
  if(friends[id])return `<span class="badge">${esc(T('friendsYes'))}</span>`;
  if(freqs[id])return `<button class="pri" data-facc="${esc(id)}">${esc(T('accept'))}</button>`;
  if(sentReq.has(id))return `<button disabled>${esc(T('reqSent'))}</button>`;
  return `<button class="pri" data-fadd="${esc(id)}" data-n="${esc(n)}">${esc(T('addFriend'))}</button>`;
}
function renderFriends(){
  if(!acct)return;
  const reqIds=Object.keys(freqs).filter(id=>okId(id)&&!myBlocks[id]&&!friends[id]);
  $('freqBox').hidden=!reqIds.length;
  $('freqList').innerHTML=reqIds.map(id=>{const n=n15(freqs[id].name);return `<li><span class="tap row1" data-card="${esc(id)}" data-n="${esc(n)}">${avFor(id,n)}<span class="nm">${esc(n)}</span></span><button class="pri" data-facc="${esc(id)}">${esc(T('accept'))}</button><button data-fdec="${esc(id)}" aria-label="${esc(T('decline'))}">✕</button></li>`}).join('');
  const ids=Object.keys(friends).filter(okId).sort((a,b)=>(stRank(b)-stRank(a))||n15(friends[a].name).localeCompare(n15(friends[b].name)));
  $('fcount').textContent=ids.length||'';
  $('flist').innerHTML=ids.map(id=>{const n=n15(friends[id].name);return `<li><span class="tap row1" data-card="${esc(id)}" data-n="${esc(n)}">${avFor(id,n)}<span class="nm">${esc(n)}${stHTML(id)}</span></span><button data-dm="${esc(id)}" data-n="${esc(n)}">${esc(T('message'))}</button></li>`}).join('');
  $('fempty').textContent=ids.length?'':T('noFriends');
  const bl=Object.keys(myBlocks).filter(okId);
  $('fblockBox').hidden=!bl.length;
  $('fblocked').innerHTML=bl.map(id=>{const n=n15(myBlocks[id]&&myBlocks[id].name);return `<li>${avFor(id,n)}<span class="nm">${esc(n)}</span><button data-unbl="${esc(id)}">${esc(T('unblock'))}</button></li>`}).join('');
  renderBadges();
  if(code&&M&&M.phase==='lobby'&&!$('psearch').value.trim())renderInviteFriends();
}
function renderInviteFriends(){
  const ids=Object.keys(friends).filter(id=>okId(id)&&!myBlocks[id]).sort((a,b)=>stRank(b)-stRank(a));
  $('presults').innerHTML=ids.length?`<li class="sub2">${esc(T('friends'))}</li>`+ids.map(id=>{const n=n15(friends[id].name),inR=players[id]&&!gone(id),sent=sentInv.has(id);
    return `<li>${avFor(id,n)}<span class="nm">${esc(n)}${stHTML(id)}</span>${inR?`<span class="badge">${esc(T('inRoom'))}</span>`:`<button class="${sent?'':'pri'}" data-inv="${esc(id)}" data-n="${esc(n)}"${sent?' disabled':''}>${esc(T(sent?'invited':'invite'))}</button>`}</li>`}).join(''):'';
}
async function addFriend(id,n){
  if(!acct||!okId(id)||id===me||friends[id]||myBlocks[id])return;
  if(freqs[id])return acceptFriend(id);
  try{await set(r(`friendReq/${id}/${me}`),{name:acct.name,at:serverTimestamp()});sentReq.add(id);toast(T('reqSentTo')+' '+n15(n));renderCardBtns();renderFriendSearch()}catch(e){wErr(e)}
}
async function acceptFriend(id){
  if(!acct||!okId(id)||!freqs[id])return;const n=n15(freqs[id].name);
  try{await update(ref(db),{[`friends/${me}/${id}`]:{name:n,at:serverTimestamp()},[`friends/${id}/${me}`]:{name:acct.name,at:serverTimestamp()},[`friendReq/${me}/${id}`]:null,[`friendReq/${id}/${me}`]:null});
    sentReq.delete(id);toast(T('friendAdded')+' '+n)}catch(e){wErr(e)}
}
const declineFriend=id=>{if(okId(id))remove(r(`friendReq/${me}/${id}`)).catch(wErr)};
const removeFriend=id=>{if(okId(id))update(ref(db),{[`friends/${me}/${id}`]:null,[`friends/${id}/${me}`]:null}).catch(wErr)};
function blockUser(id,n){
  if(!okId(id)||id===me)return;
  update(ref(db),{[`blocks/${me}/${id}`]:{name:n15(n),at:serverTimestamp()},[`friends/${me}/${id}`]:null,[`friends/${id}/${me}`]:null,[`friendReq/${me}/${id}`]:null}).catch(wErr);
  remove(r(`friendReq/${id}/${me}`)).catch(()=>{});sentReq.delete(id);
}
const unblockUser=id=>{if(okId(id))remove(r(`blocks/${me}/${id}`)).catch(wErr)};
let fsT=0;
$('fsearch').addEventListener('input',()=>{clearTimeout(fsT);fsT=setTimeout(renderFriendSearch,300)});
let fsLast=[];
async function renderFriendSearch(){
  const q=norm($('fsearch').value);
  if(!q){$('fresults').innerHTML='';return}
  try{
    const s=await get(query(r('users'),orderByChild('lower'),startAt(q),endAt(q+'\uf8ff'),limitToFirst(8)));
    if(norm($('fsearch').value)!==q)return;
    fsLast=[];s.forEach(c=>{if(c.key!==me)fsLast.push([c.key,c.val()||{}])});
    $('fresults').innerHTML=fsLast.length?fsLast.map(([id,v])=>{const n=n15(v.name);return `<li><span class="tap row1" data-card="${esc(id)}" data-n="${esc(n)}">${avFor(id,n)}<span class="nm">${esc(n)}<small>${esc(T('lv'))} ${levelOf(v.xp)}</small></span></span>${friendBtn(id,n)}</li>`}).join(''):`<li><span class="nm note">${esc(T('noResults'))}</span></li>`;
  }catch(e){wErr(e)}
}
// one click handler for all friend buttons on every page
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||!acct)return;const d=b.dataset;
  if(d.fadd){b.disabled=true;addFriend(d.fadd,d.n)}
  else if(d.facc){b.disabled=true;acceptFriend(d.facc)}
  else if(d.fdec)declineFriend(d.fdec);
  else if(d.unbl)unblockUser(d.unbl);
  else if(d.dm&&!b.closest('#ilist'))openDm(d.dm,d.n);
});
$('friendsBtn').addEventListener('click',()=>{if(!ready())return;$('fsearch').value='';$('fresults').innerHTML='';renderFriends();openPage('friendsPg')});

/* ---------- player card buttons ---------- */
$('cfriend').addEventListener('click',()=>{
  const id=cardId,n=cardName;if(!id)return;
  if(friends[id]){$('card').hidden=true;ask(Tn('removeFriendQ',n),T('remove'),()=>removeFriend(id))}
  else if(freqs[id])acceptFriend(id);else addFriend(id,n);
});
$('cmsg').addEventListener('click',()=>{const id=cardId,n=cardName;$('card').hidden=true;openDm(id,n)});
$('cblock').addEventListener('click',()=>{const id=cardId,n=cardName;$('card').hidden=true;if(myBlocks[id])unblockUser(id);else ask(Tn('blockQ',n),T('blockUser'),()=>blockUser(id,n))});
$('creport').addEventListener('click',()=>{const id=cardId,n=cardName;$('card').hidden=true;openReport(id,n,dmWith===id?dmCid:null)});

/* ---------- confirm sheet ---------- */
let confirmFn=null;
function ask(q,ok,fn){$('cfq').textContent=q;$('cfok').textContent=ok;confirmFn=fn;$('confirmSheet').hidden=false}
$('cfok').addEventListener('click',()=>{$('confirmSheet').hidden=true;const f=confirmFn;confirmFn=null;if(f)f()});
$('cfno').addEventListener('click',()=>{$('confirmSheet').hidden=true;confirmFn=null});

/* ---------- report ---------- */
let rep=null,repReason='bad',repAt=0;
const REASONS=[['bad','rBad'],['cheat','rCheat'],['spam','rSpam'],['other','rOther']];
function openReport(id,n,cid){
  if(!acct||!okId(id))return;rep={id,n:n15(n),cid:cid||''};repReason='bad';
  $('rptitle').textContent=Tn('reportTitle',rep.n);$('rptext').value='';$('rpnote').textContent='';
  $('rpreasons').innerHTML=REASONS.map(([k,t])=>`<button type="button" data-rr="${k}" aria-pressed="${k===repReason}">${esc(T(t))}</button>`).join('');
  $('reportSheet').hidden=false;
}
$('rpreasons').addEventListener('click',e=>{const b=e.target.closest('[data-rr]');if(!b)return;repReason=b.dataset.rr;$('rpreasons').querySelectorAll('[data-rr]').forEach(x=>x.setAttribute('aria-pressed',x===b))});
$('rpno').addEventListener('click',()=>{$('reportSheet').hidden=true});
$('rpyes').addEventListener('click',async()=>{
  if(!rep)return;if(Date.now()-repAt<30000){$('rpnote').textContent=T('wait1');return}
  $('rpyes').disabled=true;
  try{await push(r('reports'),clean({from:me,fromName:acct.name,about:rep.id,aboutName:rep.n,reason:repReason,text:$('rptext').value.trim().slice(0,500),cid:rep.cid||null,room:code||null,at:serverTimestamp()}));
    repAt=Date.now();$('reportSheet').hidden=true;toast(T('reportSent'))}catch(e){wErr(e)}finally{$('rpyes').disabled=false}
});

/* ---------- suggestions ---------- */
let hintShown=false;
function showSugHint(){
  if(hintShown)return;hintShown=true;const h=$('sugHint');h.hidden=false;h.classList.remove('fade');
  setTimeout(()=>h.classList.add('fade'),5000);setTimeout(()=>{h.hidden=true},5700);
}
const wordCount=s=>(s.trim().match(/\S+/g)||[]).length;
$('sugBtn').addEventListener('click',()=>{if(!ready())return;$('sugHint').hidden=true;$('sugtext').value='';$('sugnote').textContent='';$('sugcount').textContent='0 / 300 '+T('words');$('sugSheet').hidden=false});
$('sugtext').addEventListener('input',()=>{const n=wordCount($('sugtext').value);$('sugcount').textContent=n+' / 300 '+T('words');$('sugcount').classList.toggle('err',n>300)});
$('sugno').addEventListener('click',()=>{$('sugSheet').hidden=true});
$('sugyes').addEventListener('click',async()=>{
  const v=$('sugtext').value.trim();if(!v){$('sugtext').focus();return}
  if(wordCount(v)>300||v.length>2500){$('sugnote').textContent=T('sugLong');return}
  if(Date.now()-(+ls.get('dg_sug')||0)<60000){$('sugnote').textContent=T('wait1');return}
  $('sugyes').disabled=true;
  try{await push(r('suggestions'),{from:me,fromName:acct.name,text:v,lang:ui,at:serverTimestamp()});ls.set('dg_sug',String(Date.now()));$('sugSheet').hidden=true;toast(T('sugSent'))}
  catch(e){wErr(e)}finally{$('sugyes').disabled=false}
});

/* ---------- messages: inbox ---------- */
function renderInbox(){
  if(!acct)return;
  const ids=Object.keys(chats).filter(c=>chats[c]&&okId(chats[c].with)&&chats[c].at).sort((a,b)=>(chats[b].at||0)-(chats[a].at||0));
  $('ilist').innerHTML=ids.map(c=>{const x=chats[c],n=n15(x.name),bl=!!myBlocks[x.with],u=bl?0:(x.unread|0);
    return `<li class="tap" data-dm="${esc(x.with)}" data-n="${esc(n)}">${avFor(x.with,n)}<span class="nm"><b>${esc(n)}</b><small>${esc(bl?T('blockedTag'):maskBad(x.last||''))}</small></span><span class="tm">${esc(fmtTime(x.at))}</span>${u?`<span class="cnt">${u>9?'9+':u}</span>`:''}</li>`}).join('');
  $('iempty').textContent=ids.length?'':T('noChats');
}
$('ilist').addEventListener('click',e=>{const li=e.target.closest('[data-dm]');if(li)openDm(li.dataset.dm,li.dataset.n)});
document.querySelectorAll('[data-inbox]').forEach(b=>b.addEventListener('click',()=>{if(!ready())return;renderInbox();openPage('inboxPg')}));

/* ---------- messages: one chat ---------- */
let dmCid=null,dmWith=null,dmName='',dmMsgs=[],dmUnsub=null,dmRO=null;
const cidFor=(a,b)=>a<b?a+'_'+b:b+'_'+a;
function openDm(id,n,ro){
  if(!db||!acct)return;
  closeDm();
  if(ro){dmRO=ro;dmCid=ro.cid;dmWith=null;dmName=ro.title}
  else{if(!okId(id)||id===me)return;dmWith=id;dmCid=cidFor(me,id);dmName=n15(n&&n!=='?'?n:(friends[id]&&friends[id].name)||(chats[dmCid]&&chats[dmCid].name)||'?')}
  $('dmname').textContent=dmName;
  const avId=ro?ro.a:id;$('dmav').style.background=avColor(avId);$('dmav').textContent=([...(ro?ro.an:dmName)][0]||'?').toUpperCase();
  $('dminp').value='';$('dmnote2').textContent='';dmMsgs=[];renderDm.done=false;renderDm();
  const c=dmCid;
  dmUnsub=onValue(query(r(`dms/${c}/msgs`),limitToLast(150)),s=>{if(dmCid!==c)return;const v=s.val()||{};dmMsgs=Object.keys(v).sort().map(k=>({...v[k],key:k}));renderDm();markRead()},e=>{if(dmCid===c){$('dmnote2').textContent=T('failed');console.warn(e)}});
  openPage('dmPg');
}
function closeDm(){if(dmUnsub){try{dmUnsub()}catch(e){}dmUnsub=null}dmCid=null;dmWith=null;dmRO=null;dmMsgs=[]}
function markRead(){if(dmRO||!dmCid||!acct)return;const c=chats[dmCid];if(c&&c.unread)update(r(`userChats/${me}/${dmCid}`),{unread:0}).catch(()=>{})}
function renderDm(){
  if(!dmCid)return;const box=$('dmmsgs');
  const atBottom=box.scrollHeight-box.scrollTop-box.clientHeight<60;
  const cleared=dmRO?0:((chats[dmCid]||{}).cleared||0);
  const list=dmMsgs.filter(m=>m&&typeof m.text==='string'&&(!m.at||m.at>cleared));
  box.innerHTML=list.length?list.map(m=>{
    const mine=dmRO?m.uid===dmRO.a:m.uid===me;
    const who=dmRO?`<small>${esc(m.uid===dmRO.a?dmRO.an:dmRO.bn)}</small>`:'';
    return `<div class="msg${mine?' me':''}"${!dmRO&&m.uid===me?` data-dmk="${esc(m.key)}"`:''}>${who}${esc(dmRO?m.text:maskBad(m.text))}<time>${esc(fmtTime(m.at))}</time></div>`}).join(''):`<p class="note" style="text-align:center;margin:auto">${esc(T('dmEmpty'))}</p>`;
  if(atBottom||!renderDm.done){box.scrollTop=box.scrollHeight;renderDm.done=true}
  const bl=dmWith&&myBlocks[dmWith];
  $('dmform').hidden=!!dmRO;$('dmmenu').hidden=!!dmRO;$('dminp').disabled=!!bl;
  if(dmRO)$('dmnote2').textContent=T('aReadOnly');else if(bl)$('dmnote2').textContent=T('blockedNote');
  else if($('dmnote2').textContent===T('blockedNote')||$('dmnote2').textContent===T('aReadOnly'))$('dmnote2').textContent='';
}
$('dmform').addEventListener('submit',async e=>{
  e.preventDefault();if(!dmCid||dmRO||!dmWith)return;
  const v=$('dminp').value.trim().replace(/\s+/g,' ').slice(0,300);if(!v)return;
  if(myBlocks[dmWith]){$('dmnote2').textContent=T('blockedNote');return}
  if(LINK_RE.test(v)){$('dmnote2').textContent=T('noLinks');return}
  $('dminp').value='';$('dmnote2').textContent='';
  const c=dmCid,to=dmWith,tn=dmName,k=push(r(`dms/${c}/msgs`)).key;
  try{await set(r(`dms/${c}/msgs/${k}`),{uid:me,text:v,at:serverTimestamp()})}
  catch(err){$('dmnote2').textContent=connected?T('cantMsg'):T('offline');$('dminp').value=v;return}
  const last=maskBad(v).slice(0,60);
  update(ref(db),{[`userChats/${me}/${c}/with`]:to,[`userChats/${me}/${c}/name`]:tn,[`userChats/${me}/${c}/last`]:last,[`userChats/${me}/${c}/at`]:serverTimestamp(),[`userChats/${me}/${c}/unread`]:0,
    [`userChats/${to}/${c}/with`]:me,[`userChats/${to}/${c}/name`]:acct.name,[`userChats/${to}/${c}/last`]:last,[`userChats/${to}/${c}/at`]:serverTimestamp(),[`userChats/${to}/${c}/unread`]:increment(1)}).catch(()=>{});
});
$('dmmsgs').addEventListener('click',e=>{
  const el=e.target.closest('[data-dmk]');if(!el||dmRO||!dmCid)return;const k=el.dataset.dmk,c=dmCid,to=dmWith;
  ask(T('delMsgQ'),T('del'),()=>{
    const wasLast=dmMsgs.length&&dmMsgs[dmMsgs.length-1].key===k;
    remove(r(`dms/${c}/msgs/${k}`)).then(()=>{if(wasLast&&to)update(ref(db),{[`userChats/${me}/${c}/last`]:'',[`userChats/${to}/${c}/last`]:''}).catch(()=>{})}).catch(wErr);
  });
});
$('dmmenu').addEventListener('click',()=>{if(!dmWith)return;$('dmblock').textContent=T(myBlocks[dmWith]?'unblock':'blockUser');$('dmMenuSheet').hidden=false});
$('dmwho').addEventListener('click',()=>{if(dmWith)openCard(dmWith,dmName)});
$('dmprof').addEventListener('click',()=>{$('dmMenuSheet').hidden=true;if(dmWith)openCard(dmWith,dmName)});
$('dmclear').addEventListener('click',()=>{$('dmMenuSheet').hidden=true;const c=dmCid,to=dmWith,n=dmName;if(!c)return;
  ask(T('clearQ'),T('clearYes'),()=>update(r(`userChats/${me}/${c}`),{with:to,name:n,cleared:serverTimestamp(),last:'',unread:0,at:serverTimestamp()}).catch(wErr))});
$('dmblock').addEventListener('click',()=>{$('dmMenuSheet').hidden=true;const id=dmWith,n=dmName;if(!id)return;if(myBlocks[id])unblockUser(id);else ask(Tn('blockQ',n),T('blockUser'),()=>blockUser(id,n))});
$('dmreport').addEventListener('click',()=>{$('dmMenuSheet').hidden=true;if(dmWith)openReport(dmWith,dmName,dmCid)});
$('dmcancel').addEventListener('click',()=>{$('dmMenuSheet').hidden=true});

/* ---------- leaderboard ---------- */
let lbTab='w';
$('lbBtn').addEventListener('click',()=>{if(!ready())return;openPage('lbPg');loadLb()});
$('lvlcard').addEventListener('click',()=>{if(!ready())return;openPage('lbPg');loadLb()});
$('lbTabs').addEventListener('click',e=>{const b=e.target.closest('[data-l]');if(!b)return;lbTab=b.dataset.l;loadLb()});
async function loadLb(){
  $('lbTabs').querySelectorAll('[data-l]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.l===lbTab));
  $('lbnote').textContent=lbTab==='w'?T('lbNote'):'';
  $('lblist').innerHTML=`<li><span class="nm note">${esc(T('connecting'))}</span></li>`;
  const tab=lbTab;
  try{
    const rows=[];
    if(tab==='w'){const s=await get(query(r('lb/'+weekId()),orderByChild('xp'),limitToLast(50)));s.forEach(c=>{const v=c.val()||{};if(v.xp>0)rows.push({id:c.key,name:v.name,xp:+v.xp||0,lvl:v.lvl|0})})}
    else{const s=await get(query(r('users'),orderByChild('xp'),limitToLast(50)));s.forEach(c=>{const v=c.val()||{};if(v.xp>0)rows.push({id:c.key,name:v.name,xp:+v.xp||0,lvl:levelOf(v.xp)})})}
    if(tab!==lbTab)return;
    rows.sort((a,b)=>b.xp-a.xp);
    $('lblist').innerHTML=rows.length?rows.map((x,i)=>{const n=n15(x.name);return `<li class="tap${x.id===me?' meRow':''}" data-card="${esc(x.id)}" data-n="${esc(n)}"><span class="n">${i+1}</span>${avFor(x.id,n)}<span class="nm">${esc(n)}<small>${esc(T('lv'))} ${x.lvl||1} · ${esc(titleOf(x.lvl||1))}</small></span><b>${x.xp}</b></li>`}).join(''):`<li><span class="nm note">${esc(T('lbEmpty'))}</span></li>`;
  }catch(e){wErr(e)}
}

/* ---------- admin ---------- */
let admTab='ov',admOnUnsub=null,admPlayer=null;
function stopAdminOnline(){if(admOnUnsub){try{admOnUnsub()}catch(e){}admOnUnsub=null}}
$('adminBtn').addEventListener('click',()=>{if(!isAdmin)return;admPlayer=null;openPage('adminPg');loadAdmin()});
$('admTabs').addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;admTab=b.dataset.a;admPlayer=null;loadAdmin()});
const tile=(n,t)=>`<div class="tile"><b>${n}</b><span>${esc(t)}</span></div>`;
const WMAP={};for(const c of Object.keys(WORDS))for(const lvl of WORDS[c])for(const w of lvl)WMAP[w.k]=w;
const wLabel=k=>{const w=WMAP[k];return w?(w.en===w.ar?w.en:w.en+' · '+w.ar):k};
const wCat=k=>{const c=Object.keys(WORDS).find(c=>k.startsWith(c+'_'));return c?catName(c):''};
async function loadAdmin(){
  if(!isAdmin)return;stopAdminOnline();
  $('admTabs').querySelectorAll('[data-a]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.a===admTab));
  const box=$('adm'),tab=admTab;box.innerHTML=`<p class="note">${esc(T('connecting'))}</p>`;
  try{
    if(tab==='ov'){
      const [st,us]=await Promise.all([get(r('stats')),get(r('users'))]);
      const S=st.val()||{},total=Object.keys(us.val()||{}).length;
      admOnUnsub=onValue(r('online'),s=>{
        if(admTab!=='ov')return;const on=s.val()||{},ids=Object.keys(on).filter(okId);
        box.innerHTML=`<div class="tiles">${tile(S.games||0,T('aGames'))}${tile(S.rooms||0,T('aRooms'))}${tile(total,T('aUsers'))}${tile(ids.length,T('aOnline'))}${tile(Math.max(0,total-ids.length),T('aOffline'))}</div>
          <h2>${esc(T('aOnline'))} · ${ids.length}</h2><ul class="plist scrollbox">${ids.map(id=>{const n=n15(on[id].name);return `<li class="tap" data-card="${esc(id)}" data-n="${esc(n)}">${avFor(id,n)}<span class="nm">${esc(n)}<small><i class="st ${on[id].room?'pl':'on'}"></i> ${esc(T(on[id].room?'playing':'onlineS'))} · ${esc(T('lv'))} ${on[id].lvl|0||1}</small></span></li>`}).join('')||`<li><span class="nm note">${esc(T('aEmpty'))}</span></li>`}</ul>`;
      },()=>{box.innerHTML=`<p class="note err">${esc(T('aNoPerm'))}</p>`});
    }else if(tab==='in'){
      const [rs,ss]=await Promise.all([get(r('reports')),get(r('suggestions'))]);
      const R=Object.entries(rs.val()||{}).sort((a,b)=>(b[1].at||0)-(a[1].at||0)),S=Object.entries(ss.val()||{}).sort((a,b)=>(b[1].at||0)-(a[1].at||0));
      const rsn=k=>{const x=REASONS.find(z=>z[0]===k);return x?T(x[1]):''};
      box.innerHTML=`<h2>${esc(T('aReports'))} · ${R.length}</h2>`+(R.map(([k,x])=>`<div class="item rep"><div><b>${esc(n15(x.fromName))}</b> → <b class="tap" data-card="${esc(x.about)}" data-n="${esc(n15(x.aboutName))}">${esc(n15(x.aboutName))}</b> · ${esc(rsn(x.reason))}</div>${x.text?`<div>${esc(x.text)}</div>`:''}<div class="meta">${esc(fmtTime(x.at))}${x.room?' · '+esc(x.room):''}</div><div class="btns"><button class="pri" data-dm="${esc(x.from)}" data-n="${esc(n15(x.fromName))}">${esc(T('aReply'))}</button>${x.cid?`<button data-rocid="${esc(x.cid)}" data-ra="${esc(x.about)}" data-ran="${esc(n15(x.aboutName))}" data-rb="${esc(x.from)}" data-rbn="${esc(n15(x.fromName))}">${esc(T('aViewChat'))}</button>`:''}<button data-adel="reports/${esc(k)}">${esc(T('aDone'))}</button></div></div>`).join('')||`<p class="note">${esc(T('aEmpty'))}</p>`)
        +`<h2 style="margin-top:12px">${esc(T('aSugs'))} · ${S.length}</h2>`+(S.map(([k,x])=>`<div class="item"><div><b class="tap" data-card="${esc(x.from)}" data-n="${esc(n15(x.fromName))}">${esc(n15(x.fromName))}</b></div><div style="white-space:pre-wrap">${esc(x.text)}</div><div class="meta">${esc(fmtTime(x.at))}</div><div class="btns"><button class="pri" data-dm="${esc(x.from)}" data-n="${esc(n15(x.fromName))}">${esc(T('aReply'))}</button><button data-adel="suggestions/${esc(k)}">${esc(T('aDone'))}</button></div></div>`).join('')||`<p class="note">${esc(T('aEmpty'))}</p>`);
    }else if(tab==='pl'){
      box.innerHTML=`<input id="asearch" maxlength="15" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${esc(T('searchPh'))}"><ul class="plist" id="aresults"></ul><div id="aplayer" class="stack"></div>`;
      $('asearch').addEventListener('input',()=>{clearTimeout(fsT);fsT=setTimeout(adminSearch,300)});
      if(admPlayer)adminPlayer(admPlayer.id,admPlayer.n);
    }else if(tab==='wd'){
      const s=await get(r('wordStats'));const all=Object.entries(s.val()||{});
      const row=([k,v],f)=>`<li><span class="nm">${esc(wLabel(k))}<small>${esc(wCat(k))}</small></span><b>${v[f]|0}</b></li>`;
      const gu=all.filter(x=>x[1].g).sort((a,b)=>b[1].g-a[1].g).slice(0,25);
      const nv=all.filter(x=>x[1].n&&!x[1].g).sort((a,b)=>b[1].n-a[1].n).slice(0,50);
      const bl=all.filter(x=>x[1].b).sort((a,b)=>b[1].b-a[1].b).slice(0,25);
      const sec=(t,l,f)=>`<h2>${esc(t)}</h2><ul class="plist rank">${l.map(x=>row(x,f)).join('')||`<li><span class="nm note">${esc(T('aEmpty'))}</span></li>`}</ul>`;
      box.innerHTML=sec(T('aGuessed'),gu,'g')+sec(T('aNever'),nv,'n')+sec(T('aBlocked'),bl,'b');
    }
  }catch(e){console.warn(e);if(admTab===tab)box.innerHTML=`<p class="note err">${esc(T('aNoPerm'))}</p>`}
}
async function adminSearch(){
  const q=norm(($('asearch')||{}).value||'');if(!q){$('aresults').innerHTML='';return}
  try{const s=await get(query(r('users'),orderByChild('lower'),startAt(q),endAt(q+'\uf8ff'),limitToFirst(10)));
    const l=[];s.forEach(c=>{l.push([c.key,c.val()||{}])});
    $('aresults').innerHTML=l.map(([id,v])=>{const n=n15(v.name);return `<li class="tap" data-ap="${esc(id)}" data-n="${esc(n)}">${avFor(id,n)}<span class="nm">${esc(n)}<small>${esc(lvLabel(v.xp))}</small></span></li>`}).join('')||`<li><span class="nm note">${esc(T('noResults'))}</span></li>`;
  }catch(e){wErr(e)}
}
async function adminPlayer(id,n){
  admPlayer={id,n};const box=$('aplayer');if(!box)return;$('aresults').innerHTML='';
  try{
    const [us,ch]=await Promise.all([get(r('users/'+id)),get(r('userChats/'+id))]);
    const v=us.val()||{},st=v.stats||{},C=Object.entries(ch.val()||{}).filter(([c,x])=>x&&okId(x.with)).sort((a,b)=>(b[1].at||0)-(a[1].at||0));
    const name=n15(v.name||n);
    box.innerHTML=`<div class="cardhead">${avFor(id,name).replace('class="av"','class="av big"')}<div><b>${esc(name)}</b><div class="q">${esc(lvLabel(v.xp))} · ${v.xp|0} XP</div><div class="q">${esc(T('aSince'))} ${esc(v.createdAt?new Date(v.createdAt).toLocaleDateString():'?')}</div></div></div>
      <div class="tiles">${tile(st.games|0,T('aGames'))}${tile(st.wins|0,T('aWins'))}${tile(st.created|0,T('aRooms'))}${tile(st.joined|0,T('aJoinedR'))}${tile(st.points|0,T('aPoints'))}</div>
      <div class="two"><button class="pri" data-dm="${esc(id)}" data-n="${esc(name)}">${esc(T('message'))}</button><button data-card="${esc(id)}" data-n="${esc(name)}">${esc(T('viewProfile'))}</button></div>
      <h2>${esc(T('aViewChats'))} · ${C.length}</h2><ul class="plist">${C.map(([c,x])=>`<li class="tap" data-rocid="${esc(c)}" data-ra="${esc(id)}" data-ran="${esc(name)}" data-rb="${esc(x.with)}" data-rbn="${esc(n15(x.name))}">${avFor(x.with,x.name)}<span class="nm">${esc(n15(x.name))}<small>${esc(x.last||'')}</small></span><span class="tm">${esc(fmtTime(x.at))}</span></li>`).join('')||`<li><span class="nm note">${esc(T('aEmpty'))}</span></li>`}</ul>`;
  }catch(e){box.innerHTML=`<p class="note err">${esc(T('aNoPerm'))}</p>`}
}
$('adm').addEventListener('click',e=>{
  const ap=e.target.closest('[data-ap]');if(ap){adminPlayer(ap.dataset.ap,ap.dataset.n);return}
  const ro=e.target.closest('[data-rocid]');if(ro){const d=ro.dataset;openDm(null,null,{cid:d.rocid,a:d.ra,an:d.ran,b:d.rb,bn:d.rbn,title:d.ran+' ↔ '+d.rbn});return}
  const del=e.target.closest('[data-adel]');if(del){del.disabled=true;remove(r(del.dataset.adel)).then(loadAdmin).catch(wErr)}
});

/* ---------- start ---------- */
applyLang();
const h0=(location.hash||'').slice(1).toUpperCase();if(/^[A-Z]{4}$/.test(h0))$('jcode').value=h0;
if(!configured){msg($('hmsg'),T('setup'),true)}
else{
  onValue(r('.info/serverTimeOffset'),s=>{off=s.val()||0});
  onValue(r('.info/connected'),s=>{connected=!!s.val();if(connected){armPresence();armOnline()}});
}
