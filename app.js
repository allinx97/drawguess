// Draw & Guess / ارسم وخمّن — Firebase version
// Your project settings live in config.js. Everything else is in this file.
import config from './config.js';
import {initializeApp} from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js';
import {getAuth,onAuthStateChanged,createUserWithEmailAndPassword,signInWithEmailAndPassword,signOut} from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js';
import {getDatabase,ref,get,set,update,remove,push,onValue,onChildAdded,onChildChanged,onChildRemoved,onDisconnect,serverTimestamp,query,orderByChild,startAt,endAt,limitToFirst,runTransaction} from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-database.js';

const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

const L={
en:{title:'Draw & Guess',tag:'Draw a word. Your friends race to guess it.',yourName:'Your name',create:'Create room',join:'Join',code:'Code',rejoin:'Rejoin room',roomCode:'Room code',copyInvite:'Copy invite',copied:'Invite copied. Send it to your friends.',players:'Players',host:'host',away:'away',you:'you',settings:'Game settings',wordLang:'Word language',cats:'Categories',selected:'selected',custom:'Your custom words',customPh:'One per line, or separated by commas',timer:'Time per turn',unlimited:'Unlimited',turns:'Turns per player',midJoin:'Let players join mid-game',start:'Start game',needTwo:'You need at least 2 players online to start.',needCat:'Pick at least one category that has words.',waitHost:'Waiting for the host to start the game.',leave:'Leave',yourWord:'Your word',guessPh:'Type your guess',send:'Send',tapRight:'Tap the right guess to confirm it',confirmQ:'Is this the word?',confirm:'Yes, correct',cancel:'Cancel',skip:'Skip word',undo:'Undo',clear:'Clear',eraser:'Eraser',isDrawing:'is drawing',wordWas:'The word was',guessedIt:'guessed it! +1 point each',nobody:'Nobody guessed it',next:'Next',draws:'draws',getReady:'Get ready',turn:'Turn',gameOver:'Game over',wins:'wins!',tie:'It\'s a tie!',pts:'pts',lobby:'Back to lobby',waitNext:'Waiting for the host.',notFound:'Room not found. Check the code.',ended:'That room has ended.',closedJoin:'A game is in progress and the host has closed joining for now.',waitingJoin:'You will join automatically if the host allows it.',nameNeeded:'Type your name first.',noAccess:'You can\'t play yet. Ask the owner to share this game with you as a Contributor.',signin:'Sign in to Claude to play online.',connecting:'Connecting…',roomClosed:'The room was closed.',hostNow:'You are now the host.',letters:'letters',foot:'Play together on iPhone, Android or computer',awardTo:'+1 point to',andYou:'and you',inviteMsg:'Join my Draw & Guess game! Room code:',unl:'∞',copyFail:'Copy this and send it:',login:'Log in',signup:'Create account',username:'Username',password:'Password',userRule:'Username: 2–15 letters, numbers or _. Password: 3–10 characters. Use a password you don\'t use anywhere else.',taken:'That username is taken. Try another.',busy:'Someone is taking that name right now. Try again.',badLogin:'Wrong username or password.',badUser:'Username must be 2–15 letters, numbers or _.',badPw:'Password must be 3–10 characters.',hello:'Hi',logout:'Log out',invites:'Invites',invitedYou:'invited you to room',dismiss:'Dismiss',copyLink:'Copy link',copyCode:'Copy code',linkCopied:'Link copied. Send it to your friends.',codeCopied:'Code copied.',findPlayers:'Invite players',searchPh:'Search by username',invite:'Invite',invited:'Invited',inviteSent:'Invite sent to',noResults:'No players found',inRoom:'in room',choosing:'is choosing a word',chooseTitle:'Type the word you will draw',chooseHint:'Nothing in mind? Change the category.',useWord:'Draw this',changeCat:'Change category',wordPh:'Your word',customHint:'When Custom comes up, the drawer types their own word, or changes the category.',needAcct:'Log in first.',
cat_animals:'Animals',cat_food:'Food',cat_objects:'Objects',cat_places:'Places',cat_countries:'Countries',cat_movies:'Movies & TV',cat_sports:'Sports',cat_custom:'Custom'},
ar:{title:'ارسم وخمّن',tag:'ارسم كلمة، وأصدقاؤك يتسابقون لتخمينها.',yourName:'اسمك',create:'إنشاء غرفة',join:'انضمام',code:'الرمز',rejoin:'العودة إلى الغرفة',roomCode:'رمز الغرفة',copyInvite:'نسخ الدعوة',copied:'تم نسخ الدعوة. أرسلها لأصدقائك.',players:'اللاعبون',host:'المضيف',away:'غير متصل',you:'أنت',settings:'إعدادات اللعبة',wordLang:'لغة الكلمات',cats:'الفئات',selected:'مختارة',custom:'كلماتك الخاصة',customPh:'كلمة في كل سطر، أو افصل بينها بفواصل',timer:'وقت كل دور',unlimited:'بدون حد',turns:'عدد الأدوار لكل لاعب',midJoin:'السماح بالانضمام أثناء اللعب',start:'ابدأ اللعبة',needTwo:'تحتاج لاعبَين متصلَين على الأقل للبدء.',needCat:'اختر فئة واحدة على الأقل فيها كلمات.',waitHost:'بانتظار المضيف ليبدأ اللعبة.',leave:'خروج',yourWord:'كلمتك',guessPh:'اكتب تخمينك',send:'إرسال',tapRight:'اضغط على التخمين الصحيح لتأكيده',confirmQ:'هل هذه هي الكلمة؟',confirm:'نعم، صحيح',cancel:'إلغاء',skip:'تخطي الكلمة',undo:'تراجع',clear:'مسح',eraser:'ممحاة',isDrawing:'يرسم الآن',wordWas:'الكلمة كانت',guessedIt:'خمّنها! نقطة لكل منهما',nobody:'لم يخمّنها أحد',next:'التالي',draws:'يرسم',getReady:'استعد',turn:'الدور',gameOver:'انتهت اللعبة',wins:'فاز!',tie:'تعادل!',pts:'نقطة',lobby:'العودة إلى الغرفة',waitNext:'بانتظار المضيف.',notFound:'الغرفة غير موجودة. تأكد من الرمز.',ended:'انتهت هذه الغرفة.',closedJoin:'هناك لعبة جارية والمضيف أغلق الانضمام حالياً.',waitingJoin:'ستنضم تلقائياً إذا سمح المضيف.',nameNeeded:'اكتب اسمك أولاً.',noAccess:'لا يمكنك اللعب بعد. اطلب من المالك مشاركة اللعبة معك بصلاحية مساهم.',signin:'سجّل الدخول إلى Claude للعب أونلاين.',connecting:'جارٍ الاتصال…',roomClosed:'تم إغلاق الغرفة.',hostNow:'أصبحت أنت المضيف.',letters:'حروف',foot:'العبوا معاً على آيفون أو أندرويد أو الكمبيوتر',awardTo:'نقطة لـ',andYou:'ولك',inviteMsg:'انضم للعبتي ارسم وخمّن! رمز الغرفة:',unl:'∞',copyFail:'انسخ هذا وأرسله:',login:'تسجيل الدخول',signup:'إنشاء حساب',username:'اسم المستخدم',password:'كلمة المرور',userRule:'اسم المستخدم: من 2 إلى 15 حرفاً أو رقماً أو _. كلمة المرور: من 3 إلى 10 أحرف. لا تستخدم كلمة مرور تستعملها في مكان آخر.',taken:'اسم المستخدم مأخوذ. جرّب اسماً آخر.',busy:'شخص آخر يسجّل هذا الاسم الآن. حاول مرة أخرى.',badLogin:'اسم المستخدم أو كلمة المرور غير صحيحة.',badUser:'اسم المستخدم يجب أن يكون من 2 إلى 15 حرفاً أو رقماً أو _.',badPw:'كلمة المرور يجب أن تكون من 3 إلى 10 أحرف.',hello:'مرحباً',logout:'تسجيل الخروج',invites:'الدعوات',invitedYou:'دعاك إلى الغرفة',dismiss:'تجاهل',copyLink:'نسخ الرابط',copyCode:'نسخ الرمز',linkCopied:'تم نسخ الرابط. أرسله لأصدقائك.',codeCopied:'تم نسخ الرمز.',findPlayers:'دعوة لاعبين',searchPh:'ابحث باسم المستخدم',invite:'دعوة',invited:'تمت الدعوة',inviteSent:'تم إرسال الدعوة إلى',noResults:'لا يوجد لاعبون',inRoom:'في الغرفة',choosing:'يختار كلمة',chooseTitle:'اكتب الكلمة التي سترسمها',chooseHint:'ليس لديك فكرة؟ غيّر الفئة.',useWord:'ارسم هذه',changeCat:'تغيير الفئة',wordPh:'كلمتك',customHint:'عندما تظهر فئة الكلمات الخاصة، يكتب الرسّام كلمته بنفسه أو يغيّر الفئة.',needAcct:'سجّل الدخول أولاً.',
cat_animals:'حيوانات',cat_food:'طعام',cat_objects:'أشياء',cat_places:'أماكن',cat_countries:'دول',cat_movies:'أفلام وتلفاز',cat_sports:'رياضة',cat_custom:'كلمات خاصة'}};

const WORDS={
animals:[['Cat','قطة'],['Dog','كلب'],['Camel','جمل'],['Lion','أسد'],['Elephant','فيل'],['Giraffe','زرافة'],['Fish','سمكة'],['Bird','طائر'],['Horse','حصان'],['Snake','ثعبان'],['Rabbit','أرنب'],['Monkey','قرد'],['Turtle','سلحفاة'],['Penguin','بطريق'],['Butterfly','فراشة'],['Owl','بومة'],['Spider','عنكبوت'],['Shark','قرش'],['Cow','بقرة'],['Frog','ضفدع'],['Bee','نحلة'],['Octopus','أخطبوط']],
food:[['Pizza','بيتزا'],['Burger','برجر'],['Banana','موز'],['Apple','تفاحة'],['Ice cream','آيس كريم'],['Cake','كعكة'],['Watermelon','بطيخ'],['Dates','تمر'],['Egg','بيضة'],['Bread','خبز'],['Carrot','جزر'],['Cheese','جبن'],['Donut','دونات'],['Sandwich','ساندويتش'],['Grapes','عنب'],['Popcorn','فشار'],['Coffee','قهوة'],['Tea','شاي'],['Rice','أرز'],['Shawarma','شاورما'],['Corn','ذرة'],['Strawberry','فراولة']],
objects:[['Chair','كرسي'],['Phone','هاتف'],['Key','مفتاح'],['Umbrella','مظلة'],['Clock','ساعة'],['Glasses','نظارة'],['Book','كتاب'],['Lamp','مصباح'],['Scissors','مقص'],['Car','سيارة'],['Bicycle','دراجة'],['Ladder','سلم'],['Hat','قبعة'],['Shoe','حذاء'],['Bed','سرير'],['Door','باب'],['Pencil','قلم رصاص'],['Television','تلفاز'],['Balloon','بالون'],['Candle','شمعة'],['Guitar','غيتار'],['Airplane','طائرة']],
places:[['Beach','شاطئ'],['School','مدرسة'],['Hospital','مستشفى'],['Airport','مطار'],['Desert','صحراء'],['Mountain','جبل'],['Park','حديقة'],['Mosque','مسجد'],['Castle','قلعة'],['Zoo','حديقة حيوانات'],['Restaurant','مطعم'],['Library','مكتبة'],['Island','جزيرة'],['Farm','مزرعة'],['Stadium','ملعب'],['Bridge','جسر'],['Supermarket','سوبرماركت'],['Cinema','سينما'],['Volcano','بركان'],['Lighthouse','منارة']],
countries:[['Kuwait','الكويت'],['Egypt','مصر'],['Saudi Arabia','السعودية'],['Japan','اليابان'],['France','فرنسا'],['Italy','إيطاليا'],['Brazil','البرازيل'],['USA','أمريكا'],['China','الصين'],['India','الهند'],['Mexico','المكسيك'],['Australia','أستراليا'],['Canada','كندا'],['Spain','إسبانيا'],['Britain','بريطانيا'],['Turkey','تركيا'],['Russia','روسيا'],['Greece','اليونان'],['Morocco','المغرب'],['Jordan','الأردن']],
movies:[['Superhero','بطل خارق'],['Robot','روبوت'],['Pirate','قرصان'],['Dinosaur','ديناصور'],['Wizard','ساحر'],['Zombie','زومبي'],['Princess','أميرة'],['Alien','كائن فضائي'],['Vampire','مصاص دماء'],['Ninja','نينجا'],['Cowboy','راعي بقر'],['Mermaid','حورية البحر'],['Dragon','تنين'],['Ghost','شبح'],['Spaceship','سفينة فضاء'],['Treasure','كنز'],['Clown','مهرج'],['Camera','كاميرا'],['Microphone','ميكروفون'],['Cartoon','رسوم متحركة'],['Monster','وحش'],['King','ملك']],
sports:[['Football','كرة القدم'],['Basketball','كرة السلة'],['Tennis','تنس'],['Swimming','سباحة'],['Boxing','ملاكمة'],['Golf','جولف'],['Volleyball','كرة الطائرة'],['Skiing','تزلج'],['Cycling','ركوب الدراجات'],['Karate','كاراتيه'],['Running','جري'],['Bowling','بولينج'],['Surfing','ركوب الأمواج'],['Horse riding','ركوب الخيل'],['Archery','رماية السهام'],['Fishing','صيد السمك'],['Skateboard','لوح تزلج'],['Trophy','كأس'],['Goal','هدف'],['Referee','حكم'],['Medal','ميدالية'],['Whistle','صافرة']]};
const CATS=['animals','food','objects','places','countries','movies','sports','custom'];
const COLORS=['#16171b','#8a8d96','#e5484d','#ff8b1f','#ffcc00','#2fbf71','#2f5bff','#8e4ec6','#8b5a2b','#ff6fae'];
const SIZES=[5,12,26];
const PEN='<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M3 21l3.5-1 11-11-2.5-2.5-11 11L3 21zM16 5.5l2.5 2.5 2-2-2.5-2.5z" fill="currentColor"/></svg>';
const CROWN='<svg class="crown" viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M3 7l4.5 4L12 4l4.5 7L21 7l-2 12H5z" fill="currentColor"/></svg>';


L.en.setup='Setup not finished: paste your Firebase settings into config.js (see SETUP-GUIDE).';
L.ar.setup='الإعداد لم يكتمل: الصق إعدادات Firebase في ملف config.js (راجع دليل الإعداد).';
L.en.offline='No connection. Check your internet.';L.ar.offline='لا يوجد اتصال. تحقق من الإنترنت.';
L.en.failed='Something went wrong. Try again.';L.ar.failed='حدث خطأ. حاول مرة أخرى.';

const ls={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}}};
let ui=ls.get('dg_ui')||((navigator.language||'').startsWith('ar')?'ar':'en');
const T=k=>(L[ui]&&L[ui][k])||L.en[k]||k;
const SITE=location.origin+location.pathname;

/* ---------- Firebase ---------- */
const configured=config&&config.apiKey&&!String(config.apiKey).startsWith('PASTE')&&config.databaseURL;
let fb=null,auth=null,db=null;
if(configured){fb=initializeApp(config);auth=getAuth(fb);db=getDatabase(fb)}
const r=p=>ref(db,p);
let off=0;const now=()=>Date.now()+off;
let connected=false;

/* ---------- state ---------- */
let acct=null,me=null;
let code=null,M=null,players={},online=new Set(),presenceReady=false,unsubs=[],pFail=false,writingPlayer=false;
let strokes=new Map(),guesses=[],myGuesses=[],curN=0,lastGuess=0;
let color=COLORS[0],sizeI=1,eraser=false,cur=null;
let hostGoneAt=0,drawerGoneAt=0,hbBusy=false,advBusy=false,toastT=0;
const clean=o=>JSON.parse(JSON.stringify(o));
const arr=v=>Array.isArray(v)?v:v&&typeof v==='object'?Object.keys(v).sort((a,b)=>a-b).map(k=>v[k]):[];

function applyLang(){
  const h=document.documentElement;h.lang=ui;h.dir=ui==='ar'?'rtl':'ltr';
  document.querySelectorAll('[data-t]').forEach(e=>e.textContent=T(e.dataset.t));
  document.querySelectorAll('[data-ph]').forEach(e=>e.placeholder=T(e.dataset.ph));
  document.querySelectorAll('[data-lang]').forEach(b=>b.textContent=ui==='ar'?'English':'العربية');
  document.title=T('title');
  renderHome();render();
}
document.querySelectorAll('[data-lang]').forEach(b=>b.addEventListener('click',()=>{ui=ui==='ar'?'en':'ar';ls.set('dg_ui',ui);applyLang()}));

function show(id){for(const s of ['home','lobby','game','end','waitScr'])$(s).hidden=s!==id}
function msg(el,t,bad){el.textContent=t||'';el.classList.toggle('err',!!bad)}
function toast(t,bad){const el=code?(M&&M.phase==='lobby'?$('lmsg'):M&&M.phase==='end'?$('emsg'):null):$('hmsg');if(el){msg(el,t,bad);clearTimeout(toastT);toastT=setTimeout(()=>msg(el,''),4500)}}
function wErr(e){console.warn(e);toast(connected?T('failed'):T('offline'),true)}
const myName=()=>acct?acct.name:'';
const nameOf=id=>(players[id]&&players[id].name)||'?';
const isHost=()=>M&&M.hostId===me;
const amDrawer=()=>M&&M.phase==='play'&&M.turn&&M.turn.drawer===me;
const live=()=>M&&M.turn&&now()>=M.turn.start;
const base=()=>'rooms/'+code;

/* ---------- home & accounts ---------- */
let authMode='in';
let pendingName='';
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
  renderInvites();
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
// and the player's 3-10 character password is wrapped before it is sent.
const emailFor=lower=>'u'+hex(new TextEncoder().encode(lower))+'@drawguess.app';
const wrapPw=pw=>'dg:'+pw+':gd';
$('authTabs').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;authMode=b.dataset.m;msg($('hmsg'),'');renderHome()});
$('auth').addEventListener('submit',async e=>{
  e.preventDefault();
  if(!db){msg($('hmsg'),T('setup'),true);return}
  const name=$('auser').value.trim().normalize('NFC'),pw=$('apass').value;
  const lower=norm(name),email=emailFor(lower);
  if(!USER_RE.test(name)||email.length>80){msg($('hmsg'),T('badUser'),true);return}
  if(pw.length<3||pw.length>10){msg($('hmsg'),T('badPw'),true);return}
  $('asub').disabled=true;msg($('hmsg'),T('connecting'));
  try{
    if(authMode==='up'){
      pendingName=name;
      const c=await createUserWithEmailAndPassword(auth,email,wrapPw(pw));
      await set(r('users/'+c.user.uid),{name,lower,createdAt:serverTimestamp()});
      if(!acct||acct.uid!==c.user.uid){acct={uid:c.user.uid,name};me=c.user.uid;renderHome();watchInvites()}
    }else{
      await signInWithEmailAndPassword(auth,email,wrapPw(pw));
    }
    $('apass').value='';msg($('hmsg'),'');
  }catch(err){
    const c=err&&err.code||'';
    msg($('hmsg'),c==='auth/email-already-in-use'?T('taken'):/invalid-credential|wrong-password|user-not-found|invalid-email/.test(c)?T('badLogin'):c==='auth/network-request-failed'?T('offline'):T('failed'),true);
  }finally{$('asub').disabled=false}
});
$('logout').addEventListener('click',()=>{ls.set('dg_last',null);if(auth)signOut(auth)});
if(auth)onAuthStateChanged(auth,async u=>{
  if(!u){acct=null;me=null;watchInvites();renderHome();return}
  me=u.uid;
  let name=pendingName||(acct&&acct.uid===u.uid?acct.name:'');pendingName='';
  if(!name){try{const s=await get(r('users/'+u.uid));name=(s.val()&&s.val().name)||''}catch(e){}}
  acct={uid:u.uid,name:name||'?'};renderHome();watchInvites();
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
  if(!q){$('presults').innerHTML='';return}
  try{
    const s=await get(query(r('users'),orderByChild('lower'),startAt(q),endAt(q+'\uf8ff'),limitToFirst(8)));
    if(norm($('psearch').value)!==q)return;
    const list=[];s.forEach(c=>{if(c.key!==me)list.push([c.key,c.val()||{}])});
    $('presults').innerHTML=list.length?list.map(([id,v])=>{const inR=players[id]&&!players[id].left,sent=sentInv.has(id),n=String(v.name||'').slice(0,15);
      return `<li><span class="dot" style="background:var(--blue)"></span><span class="nm">${esc(n)}</span>${inR?`<span class="badge">${esc(T('inRoom'))}</span>`:`<button class="${sent?'':'pri'}" data-inv="${esc(id)}" data-n="${esc(n)}"${sent?' disabled':''}>${esc(T(sent?'invited':'invite'))}</button>`}</li>`}).join(''):`<li><span class="nm note">${esc(T('noResults'))}</span></li>`;
  }catch(e){wErr(e)}
}
$('presults').addEventListener('click',async e=>{
  const b=e.target.closest('button[data-inv]');if(!b||!code)return;
  const to=b.dataset.inv;if(!/^[A-Za-z0-9]{10,40}$/.test(to))return;b.disabled=true;
  try{await set(r(`invites/${to}/${code}`),{from:me,fromName:acct.name,at:serverTimestamp()});sentInv.add(to);toast(T('inviteSent')+' '+b.dataset.n);searchPlayers()}
  catch(err){b.disabled=false;wErr(err)}
});

/* ---------- rooms ---------- */
async function isDead(c,m){
  if(now()-(m.aliveAt||0)<=180000)return false;
  try{return !(await get(r('presence/'+c))).exists()}catch(e){return false}
}
$('create').addEventListener('click',async()=>{
  if(!ready())return;$('create').disabled=true;
  try{
    const A='ABCDEFGHJKLMNPQRSTUVWXYZ';let c=null;
    for(let i=0;i<6&&!c;i++){
      const t=Array.from({length:4},()=>A[Math.random()*A.length|0]).join('');
      const s=await get(r('rooms/'+t+'/meta'));
      if(!s.exists())c=t;else if(await isDead(t,s.val())){await remove(r('rooms/'+t));c=t}
    }
    if(!c)throw new Error('no code');
    const t=now();
    await set(r('rooms/'+c+'/meta'),{code:c,hostId:me,createdAt:t,aliveAt:t,phase:'lobby',settings:{lang:ui,cats:['animals','food','objects'],time:80,turns:2,midJoin:true}});
    await enter(c);
  }catch(e){wErr(e)}finally{$('create').disabled=false}
});
async function tryJoin(c){
  if(!ready())return;
  c=(c||'').toUpperCase();if(!/^[A-Z]{4}$/.test(c)){msg($('hmsg'),T('notFound'),true);return}
  try{
    const s=await get(r('rooms/'+c+'/meta'));
    if(!s.exists()){msg($('hmsg'),T('notFound'),true);if(ls.get('dg_last')===c){ls.set('dg_last',null);renderHome()}return}
    if(await isDead(c,s.val())){await remove(r('rooms/'+c)).catch(()=>{});msg($('hmsg'),T('ended'),true);ls.set('dg_last',null);renderHome();return}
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
  leaveSubs();code=c;M=null;players={};pFail=false;presenceReady=false;online=new Set([me]);strokes=new Map();guesses=[];curN=0;
  sentInv=new Set();$('psearch').value='';$('presults').innerHTML='';$('linktxt').hidden=true;
  ls.set('dg_last',c);try{history.replaceState(null,'','#'+c)}catch(e){location.hash=c}
  show('waitScr');$('wcode').textContent=c;$('wmsg').textContent=T('connecting');
  armPresence();
  const b='rooms/'+c;
  unsubs.push(onValue(r(b+'/meta'),s=>{
    if(code!==c)return;
    if(!s.exists()){if(M)exitRoom(T('roomClosed'));return}
    M=s.val();M.order=arr(M.order);M.used=arr(M.used);M.scores=M.scores||{};M.draws=M.draws||{};M.settings=M.settings||{};M.settings.cats=arr(M.settings.cats);
    const n=M.turn?M.turn.n:0;
    if(n!==curN){curN=n;strokes=new Map();myGuesses=[];cur=null;dirty=true;closeSheet();$('choose').hidden=true;$('chinp').value='';reloadBoard()}
    if(M.phase!=='play')$('choose').hidden=true;
    render();
  },wErr));
  unsubs.push(onValue(r(b+'/players'),s=>{if(code!==c)return;players=s.val()||{};render()},()=>{}));
  unsubs.push(onValue(r('presence/'+c),s=>{
    if(code!==c)return;online=new Set([...Object.keys(s.val()||{}),me]);
    if(!presenceReady)setTimeout(()=>{if(code===c)presenceReady=true},3000);
    render();
  },()=>{}));
  unsubs.push(onChildAdded(r(b+'/board'),s=>putStroke(s.key,s.val()),()=>{}));
  unsubs.push(onChildChanged(r(b+'/board'),s=>putStroke(s.key,s.val()),()=>{}));
  unsubs.push(onChildRemoved(r(b+'/board'),s=>{strokes.delete(s.key);dirty=true},()=>{}));
  unsubs.push(onValue(r(b+'/guesses'),s=>{if(code!==c)return;guesses=Object.values(s.val()||{});renderPops()},()=>{}));
}
function leaveSubs(){for(const u of unsubs){try{u()}catch(e){}}unsubs=[]}
function exitRoom(note){
  const c=code;leaveSubs();
  if(c&&me){const p=r(`presence/${c}/${me}`);onDisconnect(p).cancel().catch(()=>{});remove(p).catch(()=>{})}
  code=null;M=null;players={};strokes=new Map();guesses=[];$('choose').hidden=true;
  ls.set('dg_last',null);try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}
  closeSheet();show('home');renderHome();if(note)msg($('hmsg'),note);
}
async function leaveRoom(){
  if(!code)return;const c=code;
  const others=[...online].filter(id=>id!==me&&players[id]&&!players[id].left);
  try{
    await set(r(`rooms/${c}/players/${me}`),{...(players[me]||{name:myName(),joinedAt:now()}),left:true});
    if(isHost()&&others.length){const nx=sortedOnline().find(id=>id!==me);if(nx)await update(r(`rooms/${c}/meta`),{hostId:nx})}
    const p=r(`presence/${c}/${me}`);await onDisconnect(p).cancel();await remove(p);
    if(!others.length)await remove(r('rooms/'+c));
  }catch(e){console.warn(e)}
  exitRoom();
}
['leave1','leave2','leave3','leave4'].forEach(id=>$(id).addEventListener('click',leaveRoom));

function allowed(){return M&&(M.phase!=='play'||M.order.includes(me)||M.settings.midJoin)}
async function writePlayer(){
  if(writingPlayer)return;writingPlayer=true;
  try{const ex=players[me];await set(r(`${base()}/players/${me}`),{name:myName()||(ex&&ex.name)||'?',joinedAt:(ex&&ex.joinedAt)||now(),left:false})}
  catch(e){pFail=true;wErr(e)}finally{writingPlayer=false}
}
const sortedOnline=()=>Object.keys(players).filter(id=>!players[id].left&&online.has(id)).sort((a,b)=>(players[a].joinedAt||0)-(players[b].joinedAt||0));

/* ---------- render ---------- */
function render(){
  if(!code||!M)return;
  const joined=players[me]&&!players[me].left;
  if(!joined){
    if(allowed()){if(!pFail)writePlayer()}
    else{show('waitScr');$('wcode').textContent=code;$('wmsg').textContent=T('closedJoin');return}
  }
  if(M.phase==='lobby')renderLobby();
  else if(M.phase==='play')renderGame();
  else renderEnd();
}
function plistHTML(ids){
  return ids.map(id=>{const p=players[id]||{};const on=online.has(id);
    return `<li class="${on?'':'off'}"><span class="dot"></span><span class="nm">${esc(p.name||'?')}</span>${M.hostId===id?`<span class="badge">${CROWN}${esc(T('host'))}</span>`:''}${id===me?`<span class="badge">${esc(T('you'))}</span>`:''}${on?'':`<span class="badge">${esc(T('away'))}</span>`}</li>`}).join('');
}
function renderLobby(){
  show('lobby');
  $('lcode').textContent=code;
  const ids=Object.keys(players).filter(id=>!players[id].left).sort((a,b)=>(players[a].joinedAt||0)-(players[b].joinedAt||0));
  $('plist').innerHTML=plistHTML(ids);
  $('pcount').textContent=ids.filter(id=>online.has(id)).length+' / '+ids.length;
  const s=M.settings,h=isHost();
  $('setwrap').classList.toggle('locked',!h);
  document.querySelectorAll('#wlang button').forEach(b=>{b.setAttribute('aria-pressed',b.dataset.v===s.lang);b.disabled=!h});
  $('cats').innerHTML=CATS.map(k=>`<button data-k="${k}" aria-pressed="${s.cats.includes(k)}"${h?'':' disabled'}>${esc(T('cat_'+k))}</button>`).join('');
  $('catn').textContent=s.cats.length+' '+T('selected');
  $('custhint').hidden=!s.cats.includes('custom');
  if(document.activeElement!==$('time'))$('time').value=s.time||80;
  $('time').disabled=!h||!s.time;$('unl').checked=!s.time;$('unl').disabled=!h;
  $('timev').textContent=s.time?(s.time+(ui==='ar'?' ث':'s')):T('unlimited');
  $('turnsv').textContent=s.turns||2;$('tminus').disabled=!h;$('tplus').disabled=!h;
  $('mid').checked=!!s.midJoin;$('mid').disabled=!h;
  $('startBtn').hidden=!h;
  if(h){const n=sortedOnline().length;$('startBtn').disabled=n<2||!s.cats.length;msg($('lmsg'),n<2?T('needTwo'):!s.cats.length?T('needCat'):'')}
  else msg($('lmsg'),T('waitHost'));
}
let setT=0,pend={};
function saveSet(p,wait){
  if(!isHost())return;Object.assign(pend,p);M={...M,settings:{...M.settings,...p}};renderLobby();
  clearTimeout(setT);setT=setTimeout(()=>{const x=pend;pend={};update(r(base()+'/meta/settings'),x).catch(wErr)},wait||0);
}
$('wlang').addEventListener('click',e=>{const b=e.target.closest('button');if(b)saveSet({lang:b.dataset.v})});
$('cats').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const c=new Set(M.settings.cats);c.has(b.dataset.k)?c.delete(b.dataset.k):c.add(b.dataset.k);saveSet({cats:CATS.filter(k=>c.has(k))})});
$('time').addEventListener('input',()=>saveSet({time:+$('time').value},400));
$('unl').addEventListener('change',()=>saveSet({time:$('unl').checked?0:(+$('time').value||80)}));
$('tminus').addEventListener('click',()=>saveSet({turns:Math.max(1,(M.settings.turns||2)-1)}));
$('tplus').addEventListener('click',()=>saveSet({turns:Math.min(10,(M.settings.turns||2)+1)}));
$('mid').addEventListener('change',()=>saveSet({midJoin:$('mid').checked}));
function copyText(t,ok){
  const fail=()=>{$('linktxt').textContent=t;$('linktxt').hidden=false};
  try{navigator.clipboard.writeText(t).then(()=>{toast(ok);$('linktxt').textContent=t;$('linktxt').hidden=false},fail)}catch(e){fail()}
}
$('copyLink').addEventListener('click',()=>copyText(T('inviteMsg')+' '+code+'\n'+SITE+'#'+code,T('linkCopied')));
$('copyCode').addEventListener('click',()=>copyText(code,T('codeCopied')));

/* ---------- words & turns (the host's or drawer's phone decides) ---------- */
function pickWord(s,used,cats){
  cats=(cats||[]).filter(k=>WORDS[k]);if(!cats.length)cats=Object.keys(WORDS);
  const pool=[];for(const k of cats)for(const p of WORDS[k])pool.push([s.lang==='ar'?p[1]:p[0],k]);
  let avail=pool.filter(w=>!used.includes(w[0]));if(!avail.length){used=[];avail=pool}
  const w=avail[Math.random()*avail.length|0];return {w,used:used.concat(w[0]).slice(-300)};
}
function nextTurn(d,n,afterDrawer){
  const order=arr(d.order),T2=d.settings.turns||2,draws={...(d.draws||{})};
  const i0=afterDrawer?order.indexOf(afterDrawer)+1:0;let pick=null;
  for(let i=0;i<order.length;i++){const id=order[(i0+i)%order.length];const p=players[id];if((draws[id]||0)<T2&&p&&!p.left&&online.has(id)){pick=id;break}}
  if(!pick)return null;
  draws[pick]=(draws[pick]||0)+1;
  const cats=arr(d.settings.cats);const cat=cats[Math.random()*cats.length|0];
  const start=now()+(n===1?2500:4500),tm=d.settings.time||0;
  if(cat==='custom')return {turn:{n,drawer:pick,word:'',cat:'custom',choosing:true,start,end:0},draws,used:arr(d.used)};
  const x=pickWord(d.settings,arr(d.used).slice(-300),[cat]);
  return {turn:{n,drawer:pick,word:x.w[0],cat:x.w[1],choosing:false,start,end:tm?start+tm*1000:0},draws,used:x.used};
}
function tx(fn){return runTransaction(r(base()+'/meta'),d=>{if(!d)return;const out=fn(d);return out===undefined?undefined:clean(out)})}
function startGame(){
  if(!isHost())return;$('startBtn').disabled=true;
  tx(d=>{
    const order=sortedOnline();if(order.length<2||!arr(d.settings.cats).length)return;
    const g={...d,order,draws:{},scores:{},last:null,phase:'play',turn:null};
    const nx=nextTurn(g,1,null);if(!nx)return;
    return {...g,turn:nx.turn,draws:nx.draws,used:nx.used,aliveAt:now()};
  }).then(()=>remove(r(base()+'/board'))).catch(wErr);
}
$('startBtn').addEventListener('click',startGame);
function advance(winner,guess){
  if(advBusy||!M||!M.turn)return;advBusy=true;const myN=M.turn.n;
  tx(d=>{
    if(d.phase!=='play'||!d.turn||d.turn.n!==myN)return;
    const t=d.turn,scores={...(d.scores||{})};
    if(winner){scores[winner]=(scores[winner]||0)+1;scores[t.drawer]=(scores[t.drawer]||0)+1}
    const last={word:t.word,cat:t.cat,drawer:t.drawer,winner:winner||null,guess:guess||null};
    const nx=nextTurn(d,t.n+1,t.drawer);
    return {...d,scores,last,turn:nx?nx.turn:null,draws:nx?nx.draws:d.draws,used:nx?nx.used:d.used,phase:nx?'play':'end',aliveAt:now()};
  }).then(res=>{if(res.committed){remove(r(base()+'/board')).catch(()=>{});remove(r(base()+'/guesses')).catch(()=>{})}})
  .catch(wErr).finally(()=>{advBusy=false});
}
function chooseWord(word,cat,used){
  if(!amDrawer()||!M.turn.choosing)return;const myN=M.turn.n;$('choose').hidden=true;
  tx(d=>{
    if(d.phase!=='play'||!d.turn||d.turn.n!==myN||!d.turn.choosing)return;
    const t=now(),tm=d.settings.time||0;
    return {...d,used:used||arr(d.used),turn:{...d.turn,word,cat,choosing:false,start:t,end:tm?t+tm*1000:0}};
  }).catch(wErr);
}
$('chform').addEventListener('submit',e=>{e.preventDefault();const v=$('chinp').value.trim().replace(/\s+/g,' ').slice(0,30);if(!v){$('chinp').focus();return}$('chinp').value='';chooseWord(v,'custom')});
$('chcat').addEventListener('click',()=>{if(!M)return;const x=pickWord(M.settings,M.used.slice(-300),M.settings.cats.filter(k=>k!=='custom'));chooseWord(x.w[0],x.w[1],x.used)});
$('toLobby').addEventListener('click',()=>{
  if(!isHost())return;
  tx(d=>({...d,phase:'lobby',order:null,draws:null,scores:null,turn:null,last:null,aliveAt:now()})).then(()=>{remove(r(base()+'/guesses')).catch(()=>{});remove(r(base()+'/board')).catch(()=>{})}).catch(wErr);
});

/* ---------- referee loop: timer, host hand-off, keep-alive ---------- */
setInterval(()=>{
  if(!code||!M)return;const t0=now();
  if(M.phase==='play')renderTimer();
  if(presenceReady){
    const hostOk=online.has(M.hostId)&&players[M.hostId]&&!players[M.hostId].left;
    if(hostOk)hostGoneAt=0;else{hostGoneAt=hostGoneAt||t0;
      if(t0-hostGoneAt>3000||(players[M.hostId]&&players[M.hostId].left)){const nx=sortedOnline()[0];if(nx===me&&M.hostId!==me){hostGoneAt=t0;update(r(base()+'/meta'),{hostId:me}).then(()=>toast(T('hostNow'))).catch(()=>{})}}}
  }
  if(!isHost())return;
  if(t0-(M.aliveAt||0)>60000&&!hbBusy){hbBusy=true;update(r(base()+'/meta'),{aliveAt:serverTimestamp()}).catch(()=>{}).finally(()=>hbBusy=false)}
  if(M.phase!=='play'||!M.turn)return;
  const t=M.turn;
  if(t.end&&t0>t.end+400){advance(null);return}
  if(presenceReady&&t0>t.start){
    const ok=online.has(t.drawer)&&players[t.drawer]&&!players[t.drawer].left;
    if(ok)drawerGoneAt=0;else{drawerGoneAt=drawerGoneAt||t0;if(t0-drawerGoneAt>12000){drawerGoneAt=0;advance(null);return}}
  }
  if(M.settings.midJoin&&!advBusy){
    const add=Object.keys(players).filter(id=>!players[id].left&&!M.order.includes(id));
    if(add.length)update(r(base()+'/meta'),{order:M.order.concat(add)}).catch(()=>{});
  }
},500);

/* ---------- game screen ---------- */
function renderGame(){
  show('game');const t=M.turn;if(!t)return;const dr=t.drawer===me;
  $('drawDock').hidden=!dr;$('guessDock').hidden=dr;
  $('gcat').textContent=T('cat_'+t.cat);
  if(t.choosing){$('gword').textContent='…';$('gword').className='word';$('gsub').textContent=dr?T('chooseTitle'):nameOf(t.drawer)+' '+T('choosing')}
  else if(dr){$('gword').textContent=t.word;$('gword').className='word';$('gsub').textContent=T('yourWord')}
  else{
    $('gword').textContent=[...t.word].map(ch=>ch===' '?'\u2003':'_').join(' ');$('gword').className='word blank';
    $('gsub').textContent=nameOf(t.drawer)+' '+T('isDrawing')+' · '+[...t.word.replace(/\s/g,'')].length+' '+T('letters');
  }
  const ids=M.order.filter(id=>players[id]);
  $('strip').innerHTML=ids.map(id=>`<span class="${id===t.drawer?'dr':''}${online.has(id)&&!players[id].left?'':' off'}">${id===t.drawer?PEN:''}${M.hostId===id?CROWN:''}${esc(nameOf(id))}<b>${M.scores[id]||0}</b></span>`).join('');
  $('mine').innerHTML=myGuesses.map(g=>`<span>${esc(g)}</span>`).join('');
  renderTimer();renderPops();layout();
}
function renderTimer(){
  if(!M||!M.turn)return;const t=M.turn,t0=now();
  const pre=t0<t.start;
  const left=t.end?Math.max(0,Math.ceil((t.end-Math.max(t0,t.start))/1000)):null;
  $('timer').textContent=pre?'–':t.choosing?'…':left==null?T('unl'):left;
  $('timer').classList.toggle('low',!pre&&left!=null&&left<=10);
  const ch=!pre&&!!t.choosing&&amDrawer();if($('choose').hidden===ch){$('choose').hidden=!ch;if(ch)setTimeout(()=>$('chinp').focus(),50)}
  const ov=$('over');
  if(pre){
    const l=M.last;let h='';
    if(l&&t.n>1)h+=`<span>${esc(T('wordWas'))}</span><span class="w">${esc(l.word)}</span><span>${l.winner?esc(nameOf(l.winner)+' '+T('guessedIt')):esc(T('nobody'))}</span>`;
    else h+=`<span class="w">${esc(T('getReady'))}</span>`;
    h+=`<span style="opacity:.75;margin-top:6px">${esc(T('next'))}: ${esc(nameOf(t.drawer)+' '+T('draws'))}</span>`;
    if(ov.hidden||ov.dataset.n!=String(t.n)){$('overin').innerHTML=h;ov.dataset.n=t.n}
    ov.hidden=false;
  }else ov.hidden=true;
  $('ginp').disabled=pre||!!t.choosing;
  const cd=Math.max(0,2000-(Date.now()-lastGuess));$('cool').style.width=(cd/2000*100)+'%';
}
function renderPops(){
  if(!amDrawer()){$('pops').innerHTML='';return}
  const n=M.turn.n;const list=guesses.filter(g=>g&&g.n===n&&typeof g.text==='string'&&typeof g.uid==='string').sort((a,b)=>(a.at||0)-(b.at||0)).slice(-12);
  $('pops').innerHTML=list.map(g=>`<button data-p="${esc(g.uid)}" data-g="${esc(g.text)}">${esc(g.text)}<small>${esc(nameOf(g.uid))}</small></button>`).join('');
}
let pick=null;
$('pops').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!amDrawer()||!live()||M.turn.choosing)return;pick={pid:b.dataset.p,g:b.dataset.g};
  $('sq').textContent=T('confirmQ');$('sg').textContent=pick.g;$('sw').textContent=T('awardTo')+' '+nameOf(pick.pid)+' '+T('andYou');$('sheet').hidden=false});
function closeSheet(){$('sheet').hidden=true;pick=null}
$('sno').addEventListener('click',closeSheet);
$('sheet').addEventListener('click',e=>{if(e.target===$('sheet'))closeSheet()});
$('syes').addEventListener('click',()=>{if(pick&&amDrawer())advance(pick.pid,pick.g);closeSheet()});
$('skip').addEventListener('click',()=>{if(amDrawer())advance(null)});
$('gform').addEventListener('submit',e=>{
  e.preventDefault();if(!M||!M.turn||amDrawer()||!live()||M.turn.choosing)return;
  const v=$('ginp').value.trim().slice(0,40);if(!v||Date.now()-lastGuess<2000)return;
  lastGuess=Date.now();$('ginp').value='';myGuesses.unshift(v);myGuesses=myGuesses.slice(0,20);
  $('mine').innerHTML=myGuesses.map(g=>`<span>${esc(g)}</span>`).join('');
  push(r(base()+'/guesses'),{n:M.turn.n,uid:me,text:v,at:serverTimestamp()}).catch(wErr);
});

/* ---------- end screen ---------- */
function renderEnd(){
  show('end');
  const sc=M.scores||{};
  const ids=[...new Set([...M.order,...Object.keys(sc)])].filter(id=>players[id]).sort((a,b)=>(sc[b]||0)-(sc[a]||0));
  const top=sc[ids[0]]||0,winners=ids.filter(id=>(sc[id]||0)===top);
  $('ewin').textContent=winners.length>1?T('tie'):nameOf(ids[0])+' '+T('wins');
  $('epts').textContent=top+' '+T('pts');
  $('rank').innerHTML=ids.map((id,i)=>`<li class="${online.has(id)?'':'off'}"><span class="n">${i+1}</span><span class="nm">${esc(nameOf(id))}</span>${M.hostId===id?CROWN:''}<b>${sc[id]||0}</b></li>`).join('');
  $('toLobby').hidden=!isHost();msg($('emsg'),isHost()?'':T('waitNext'));
}

/* ---------- drawing board (strokes sync live through the database) ---------- */
const cv=$('cv'),ctx=cv.getContext('2d');let S=300,dirty=true;
function layout(){
  const bw=$('bw');const w=bw.clientWidth-24,h=bw.clientHeight-8;const s=Math.max(120,Math.floor(Math.min(w,h)));
  const d=Math.min(devicePixelRatio||1,2.5);
  if(s!==S||cv.width!==Math.round(s*d)){S=s;cv.style.width=cv.style.height=s+'px';cv.width=cv.height=Math.round(s*d);ctx.setTransform(d,0,0,d,0,0);dirty=true}
}
new ResizeObserver(layout).observe($('bw'));
function cleanStroke(v){
  const c=/^#[0-9a-f]{6}$/i.test(v.c)?v.c:'#16171b',w=Math.min(80,Math.max(1,+v.w||8));
  const p=[];for(const ch of arr(v.p))for(const x of arr(ch))if(typeof x==='number')p.push(Math.max(0,Math.min(1000,x|0)));
  return {c,w,p};
}
function putStroke(key,v){if(!v||!M||!M.turn||v.n!==M.turn.n)return;strokes.set(key,cleanStroke(v));dirty=true}
async function reloadBoard(){
  if(!code||!M||!M.turn)return;
  try{const s=await get(r(base()+'/board'));s.forEach(c=>putStroke(c.key,c.val()))}catch(e){}
}
function paint(s,k){
  const p=s.p;if(p.length<2)return;ctx.strokeStyle=s.c;ctx.fillStyle=s.c;ctx.lineWidth=s.w*k;
  if(p.length===2){ctx.beginPath();ctx.arc(p[0]*k,p[1]*k,s.w*k/2,0,6.2832);ctx.fill();return}
  ctx.beginPath();ctx.moveTo(p[0]*k,p[1]*k);for(let i=2;i<p.length;i+=2)ctx.lineTo(p[i]*k,p[i+1]*k);ctx.stroke();
}
function draw(){
  ctx.fillStyle='#fff';ctx.fillRect(0,0,S,S);ctx.lineCap='round';ctx.lineJoin='round';const k=S/1000;
  for(const key of [...strokes.keys()].sort())if(!cur||key!==cur.id)paint(strokes.get(key),k);
  if(cur)paint(cur,k);
}
(function frame(){if(dirty&&!$('game').hidden){dirty=false;draw()}requestAnimationFrame(frame)})();
function pt(e){const b=cv.getBoundingClientRect();return [Math.max(0,Math.min(1000,Math.round((e.clientX-b.left)/b.width*1000))),Math.max(0,Math.min(1000,Math.round((e.clientY-b.top)/b.height*1000)))]}
cv.addEventListener('pointerdown',e=>{
  if(!amDrawer()||!live()||M.turn.choosing)return;e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(_){}
  const [x,y]=pt(e);
  cur={id:push(r(base()+'/board')).key,c:eraser?'#ffffff':color,w:eraser?SIZES[sizeI]*2.2:SIZES[sizeI],p:[x,y],sent:0,k:0,started:false};dirty=true;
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
  const u={};if(!cur.started){u.c=cur.c;u.w=cur.w;u.n=M.turn.n;cur.started=true}
  if(pts.length){u['p/'+(cur.k++)]=pts;cur.sent=cur.p.length}
  update(r(base()+'/board/'+cur.id),u).catch(()=>{});
}
setInterval(()=>{if(cur)flush()},90);
$('colors').innerHTML=COLORS.map((c,i)=>`<button data-c="${c}" style="background:${c}" aria-label="color ${i+1}" aria-pressed="${i===0}"></button>`).join('');
function syncTools(){
  document.querySelectorAll('#colors button').forEach(b=>b.setAttribute('aria-pressed',!eraser&&b.dataset.c===color));
  document.querySelectorAll('.sz').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.s===sizeI));
  $('eraser').setAttribute('aria-pressed',eraser);
}
$('colors').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;color=b.dataset.c;eraser=false;syncTools()});
document.querySelectorAll('.sz').forEach(b=>b.addEventListener('click',()=>{sizeI=+b.dataset.s;syncTools()}));
$('eraser').addEventListener('click',()=>{eraser=!eraser;syncTools()});
$('undo').addEventListener('click',()=>{if(!amDrawer()||!strokes.size)return;const k=[...strokes.keys()].sort().pop();strokes.delete(k);dirty=true;remove(r(base()+'/board/'+k)).catch(()=>{})});
$('clear').addEventListener('click',()=>{if(!amDrawer())return;strokes=new Map();dirty=true;remove(r(base()+'/board')).catch(()=>{})});
syncTools();

/* ---------- start ---------- */
applyLang();
const h0=(location.hash||'').slice(1).toUpperCase();if(/^[A-Z]{4}$/.test(h0))$('jcode').value=h0;
if(!configured){msg($('hmsg'),T('setup'),true)}
else{
  onValue(r('.info/serverTimeOffset'),s=>{off=s.val()||0});
  onValue(r('.info/connected'),s=>{connected=!!s.val();if(connected)armPresence()});
}
