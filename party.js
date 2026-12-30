// みんなで遊ぶ：ワードウルフ・たとえて数ならべ・人狼。スマホ1台を回して遊ぶ
// 途中で閉じても続けられるように、ゲームの状態 D.G を毎回 'tamago-party-v1' にしまう
const Jin={// 人狼の決まり（画面とは別。node で確かめられる）
 ROLE:{mura:{n:'村人',c:'#5f8a4a',d:'特別な力はありません。話し合いで人狼を見つけよう'},jin:{n:'人狼',c:'#b3372a',d:'夜に1人をおそいます。正体がばれないようにしよう'},uranai:{n:'占い師',c:'#6d4fa3',d:'夜に1人をえらんで、人狼かどうかを知ることができます'},reibai:{n:'霊媒師',c:'#3f6f9c',d:'その日に追放された人が、人狼だったかどうかを夜に知ることができます'},kishi:{n:'騎士',c:'#b0801f',d:'夜に自分以外の1人をえらんで、人狼から守ります'},kyojin:{n:'狂人',c:'#8c4a6b',d:'人狼の味方をする人間です。人狼が勝てば、あなたも勝ち。占われても「人狼ではない」と出ます'}},
 preset:n=>{const t={4:[1,1,0,0,0],5:[1,1,0,0,1],6:[1,1,0,1,1],7:[2,1,0,1,0],8:[2,1,0,1,0],9:[2,1,1,1,1],10:[2,1,1,1,1],11:[2,1,1,1,1],12:[3,1,1,1,1],13:[3,1,1,1,1],14:[3,1,1,1,1],15:[3,1,1,1,1],16:[4,1,1,1,1]}[n]||[1,0,0,0,0];return{jin:t[0],uranai:t[1],reibai:t[2],kishi:t[3],kyojin:t[4]}},
 rest:(n,r)=>n-Object.values(r).reduce((a,b)=>a+b,0),ok:(n,r)=>n>=4&&r.jin>=1&&r.jin*2<n&&Jin.rest(n,r)>=0,
 alive:g=>g.role.map((_,i)=>i).filter(i=>!g.dead[i]),
 win(g){const a=Jin.alive(g),w=a.filter(i=>g.role[i]==='jin').length;return w===0?'mura':w*2>=a.length?'jin':null},
 targets(g,i){const a=Jin.alive(g).filter(x=>x!==i),r=g.role[i];if(g.night>0&&r==='jin')return a.filter(x=>g.role[x]!=='jin');if(g.night>0&&r==='kishi'&&!g.o.again){const b=a.filter(x=>x!==g.last);return b.length?b:a}return a},
 // 夜の結果。人狼が何人もいるときは、最後にえらんだ人狼の相手になる
 dawn(g){if(g.night===0)return null;const pick=r=>Jin.alive(g).filter(i=>g.role[i]===r).map(i=>g.act[i]).filter(x=>x!==undefined&&x!==null),t=pick('jin').at(-1),k=pick('kishi')[0];g.last=k??null;if(t===undefined||t===k)return null;g.dead[t]=g.night;return t}};
if(typeof module!=='undefined')module.exports=Jin;else addEventListener('tama',()=>{
const T=window.Tama,{$,toast,tone,fan,esc,svg}=T,KEY='tamago-party-v1';
const O={ww:{t:3,w:1,r:1},ito:{},jin:{t:4,s:2,again:0,roles:null}};let D;try{D=JSON.parse(localStorage.getItem(KEY))}catch{}if(D?.v!==1)D={v:1,names:['','','',''],o:O,used:{ww:[],ito:[]},gift:{d:'',n:0},G:null};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(D))}catch{}};
const mix=a=>{a=[...a];for(let i=a.length;i>1;){const j=Math.floor(Math.random()*i--);[a[i],a[j]]=[a[j],a[i]]}return a};
const draw=(k,L)=>{let u=new Set(D.used[k]);if(u.size>=L.length-1)u=new Set;const a=L.map((_,i)=>i).filter(i=>!u.has(i)),i=a[Math.floor(Math.random()*a.length)];D.used[k]=[...u,i];return i};
const INFO={
 ww:{n:'ワードウルフ',s:'1人だけちがうお題。それはだれ？',min:3,max:16,c:'#3f7f8c',i:'<path d="M8 12h30q6 0 6 6v14q0 6-6 6H24l-9 9v-9h-7q-6 0-6-6V18q0-6 6-6Z" fill="#fff"/><path d="M40 30h12q6 0 6 6v10q0 6-6 6v7l-7-7h-7q-6 0-6-6V36q0-6 8-6Z" fill="#f4c84a"/><path d="M12 22h20M12 29h13" fill="none"/><path d="M45 37q5 0 4 4-1 2-4 3m0 3v.5" fill="none"/>'},
 ito:{n:'たとえて数ならべ',s:'1〜100の秘密の数を、言葉でたとえる',min:2,max:10,c:'#c9742a',i:'<rect x="5" y="22" width="17" height="25" rx="3" fill="#fff" transform="rotate(-8 13 34)"/><rect x="23" y="18" width="18" height="27" rx="3" fill="#f4c84a"/><rect x="42" y="21" width="17" height="25" rx="3" fill="#fff" transform="rotate(8 50 34)"/><path d="M13 30v9M29 26q6-2 5 3-1 3-5 7h6M48 29h5l-3 4q5 1 2 6h-4" fill="none"/>'},
 jin:{n:'人狼ゲーム',s:'村にまぎれた人狼をさがす。進行はアプリ',min:4,max:16,c:'#4a4478',i:'<circle cx="32" cy="32" r="26" fill="#f4dc8a"/><path d="M15 50q-2-20 3-32l9 8q5-2 10 0l9-8q5 12 3 32-8 7-17 7t-17-7Z" fill="#6b6580"/><path d="m23 34 6 3M41 34l-6 3M28 46q4 3 8 0M32 41v2" fill="none" stroke="#fff"/>'}};
const icon=k=>`<svg viewBox="0 0 64 64" aria-hidden="true"><g stroke="#4a3322" stroke-width="2.500" stroke-linejoin="round" stroke-linecap="round">${INFO[k].i}</g></svg>`;
const RULE={
 ww:[['目的','みんなに言葉（お題）が配られます。でも<b>「ウルフ」だけは、少しちがうお題</b>。話し合って、ウルフを見つけよう。自分がウルフかどうかは、自分にもわかりません。'],['進め方','スマホを1人ずつ回して、自分のお題をこっそり見る|お題について、みんなで話す。はっきり言いすぎると、ウルフにばれるので注意|時間になったら「せーの」で、ウルフだと思う人を指さす|いちばん多く指さされた人を、アプリでえらぶ'],['勝ち負け','えらばれた人がウルフ → <b>市民の勝ち</b>|えらばれた人が市民 → <b>ウルフの勝ち</b>|「逆転チャンス」ありのとき：見つかったウルフが、市民のお題を言い当てたら<b>ウルフの逆転勝ち</b>|同じ数のときは、少し話してもう1回。また同じ数なら、ウルフの勝ち'],['コツ','はじめは「好き？」「いつ使う？」のような、ぼんやりした質問から。自分が少数派だと思ったら、話を合わせよう。']],
 ito:[['目的','みんなで協力するゲームです。配られた<b>1〜100の秘密の数</b>を、<b>小さい順にならべられたら成功</b>！'],['進め方','スマホを回して、自分の数をこっそり見る|お題に合わせて、自分の数を<b>言葉でたとえる</b>。例：お題「強そうな生き物」で、12なら「ハムスター」、95なら「ドラゴン」|みんなのたとえを聞いて相談し、小さいと思う順にならべる。たとえは、決めるまで何度でも変えてOK|「これで決まり！」をおして、小さいほうから1枚ずつめくる'],['やってはいけないこと','<b>数字や量を言うのは禁止</b>（「50くらい」「半分より上」など）|自分の数を見せるのも禁止'],['勝ち負け','ぜんぶ小さい順なら成功！ 次はカードが1枚ふえて、むずかしくなります|1つでも順番がちがったら失敗。同じ枚数でもう1回']],
 jin:[['目的','村の中に、人間のふりをした<b>人狼</b>がまぎれています。<br><b>村人チーム</b>：人狼をぜんぶ追放したら勝ち<br><b>人狼チーム</b>：人狼の数が、残りの人間の数と同じか多くなったら勝ち'],['進め方','スマホを回して、自分の役職をこっそり見る|<b>昼</b>：だれが人狼か話し合う|<b>投票</b>：「せーの」で指さし、いちばん多い人を追放する。同じ数なら、もう1回投票。それでも同じなら、その日は追放なし|<b>夜</b>：全員がスマホを順番に持ち、役職の力を使う。村人も同じように操作するので、動きではばれません|<b>朝</b>：おそわれた人が発表される。どちらかが勝つまで、昼と夜をくり返す'],['役職',()=>Object.values(Jin.ROLE).map(r=>`<b style="color:${r.c}">${r.n}</b>：${r.d}`).join('|')],['大事な約束','ほかの人の画面を見ない・自分の画面を見せない|追放された人、おそわれた人は、ゲームが終わるまで何も話さない|追放された人の役職は、発表されません|最初の夜は、だれもおそわれません|人狼が2人以上のとき、おそう相手は<b>最後に操作した人狼</b>がえらんだ人になります']]};
const ruleHtml=k=>RULE[k].map(([h,t])=>{if(typeof t==='function')t=t();const a=t.split('|');return`<h3>${h}</h3>`+(a.length>1?`<${h==='進め方'?'ol':'ul'}>${a.map(x=>`<li>${x}</li>`).join('')}</${h==='進め方'?'ol':'ul'}>`:`<p>${t}</p>`)}).join('');

// ---- 画面 ----
let scr='home',game='ww',open=false,sel=null,tick=0,lock=null;
const G=()=>D.G,nm=i=>esc(G()?G().names[i]:D.names[i]||`${i+1}ばん`),san=i=>`<b class="nw">${nm(i)}</b>さん`;
const B=(a,t,c='main',k='')=>`<button class="${c}" data-p="${a}"${k!==''?` data-k="${k}"`:''}>${t}</button>`;
function show(){let e=$('pt');if(!e){e=document.createElement('div');e.id='pt';e.setAttribute('role','dialog');$('app').append(e);e.addEventListener('click',click);e.addEventListener('input',input)}
 clearInterval(tick);const g=scr==='play'?G():null,h=g?PH[g.ph](g):scr==='home'?home():setup();e.className=g&&g.k==='jin'&&g.ph==='pass'?'yoru':'';
 e.innerHTML=`<header><button data-p="back">${scr==='home'?'とじる':g?'やめる':'もどる'}</button><span class="pop">${scr==='home'?'みんなで遊ぶ':INFO[g?g.k:game].n}</span>${scr==='home'?'<i></i>':'<button data-p="rule">ルール</button>'}</header><main>${h}</main>`;if($('tm')){paint();tick=setInterval(paint,250)}}
const home=()=>`${G()?`<div class="pc" style="background:#fff3cf"><p><b>${INFO[G().k].n}</b>のとちゅうです</p><div class="rowb" style="margin-top:4px">${B('drop','やめる','sub')}${B('cont','つづきから')}</div></div>`:''}<p>スマホ1台を、みんなで回して遊ぶよ</p>${Object.entries(INFO).map(([k,v])=>`<button class="li" data-p="pick" data-k="${k}"><span class="pi" style="background:${v.c}">${icon(k)}</span><div>${v.n}<small>${v.s}</small><small>${v.min}〜${v.max}人</small></div></button>`).join('')}`;
const segs=(k,L,c)=>`<div class="seg">${L.map(([v,t])=>`<button data-p="opt" data-k="${k}" data-v="${v}" class="${c===v?'on':''}">${t}</button>`).join('')}</div>`;
function setup(){const I=INFO[game],o=D.o[game],n=D.names.length;let h='';
 if(game==='ww'){const m=Math.max(1,Math.floor((n-1)/3));o.w=Math.min(o.w,m);h=`<span class="lab">話す時間</span>${segs('t',[[2,'2分'],[3,'3分'],[5,'5分'],[8,'8分']],o.t)}${m>1?`<span class="lab">ウルフの人数</span>${segs('w',Array.from({length:Math.min(3,m)},(_,i)=>[i+1,i+1+'人']),o.w)}`:''}<span class="lab">逆転チャンス（見つかったウルフがお題を当てる）</span>${segs('r',[[1,'あり'],[0,'なし']],o.r)}`}
 if(game==='jin'){if(!o.roles||o.for!==n){o.roles=Jin.preset(n);o.for=n}const r=o.roles,v=Jin.rest(n,r);h=`<span class="lab">役職（人数に合わせて自動で決まるよ）</span><div class="rl"><div><b style="background:${Jin.ROLE.mura.c}">村人</b><i></i><span>${Math.max(0,v)}</span><i></i></div>${Object.keys(r).map(k=>`<div><b style="background:${Jin.ROLE[k].c}">${Jin.ROLE[k].n}</b><button data-p="role" data-k="${k}" data-v="-1" aria-label="${Jin.ROLE[k].n}をへらす">−</button><span>${r[k]}</span><button data-p="role" data-k="${k}" data-v="1" aria-label="${Jin.ROLE[k].n}をふやす">＋</button></div>`).join('')}</div>${Jin.ok(n,r)?'':`<p style="color:#a8301f">${n<4?'4人から遊べるよ':v<0?'役職が人数より多いよ':'人狼は1人以上、半分より少なくしてね'}</p>`}<span class="lab">昼に話す時間</span>${segs('t',[[2,'2分'],[3,'3分'],[4,'4分'],[6,'6分']],o.t)}<span class="lab">最初の夜の占い</span>${segs('s',[[2,'お告げ'],[1,'えらぶ'],[0,'なし']],o.s)}<p class="nt">お告げ：人狼ではない人が1人、自動でわかる</p><span class="lab">騎士が同じ人を続けて守る</span>${segs('again',[[0,'できない'],[1,'できる']],o.again)}`}
 return`<p>${I.s}</p><div class="rowb" style="margin:0 0 6px">${B('rule','ルールを見る','sub')}</div><span class="lab">遊ぶ人（すわっている順に）・${n}人</span><div class="nms">${D.names.map((x,i)=>`<div><input class="inp" data-n="${i}" maxlength="8" autocomplete="off" placeholder="${i+1}ばん" aria-label="${i+1}人目の名前" value="${esc(x)}"><button data-p="del" data-k="${i}" aria-label="${i+1}人目をへらす">×</button></div>`).join('')}</div><div class="rowb" style="margin-top:4px">${n<16?B('addp','＋ 人をふやす','sub'):''}</div>${h}<div class="rowb">${B('go','はじめる')}</div>`}
const need=()=>{const I=INFO[game],n=D.names.length;return n<I.min?`${I.min}人から遊べるよ`:n>I.max?`${I.max}人までだよ`:game==='jin'&&!Jin.ok(n,D.o.jin.roles)?'役職の人数を見直してね':''};
// ---- 時計 ----
const left=g=>g.end?Math.max(0,g.end-Date.now()):0;
function paint(){const g=G(),e=$('tm');if(!e||!g)return clearInterval(tick);const s=Math.ceil(left(g)/1000);e.textContent=`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;e.classList.toggle('red',s<=10);if(s<=0){clearInterval(tick);e.textContent='時間です！';if(!g.rang){g.rang=1;save();[880,880,880].forEach((f,i)=>tone(f,i*.28,.2,.14,'square'))}}}
const clock=()=>'<div class="tm pop" id="tm" role="timer"></div>',begin=(g,m)=>{g.end=Date.now()+m*6e4;g.rang=0;awake()};
const awake=async()=>{try{lock=await navigator.wakeLock?.request('screen')}catch{}};document.addEventListener('visibilitychange',()=>{if(!document.hidden&&$('pt')&&G())awake();if(document.hidden&&open){open=false;sel=null;show()}});
// ---- ゲームをはじめる ----
function start(k){const n=D.names.length,names=D.names.map((x,i)=>x.trim()||`${i+1}ばん`),o={...D.o[k]};names.forEach((x,i)=>{let y=x,c=2;while(names.indexOf(y)<i)y=x+c++;names[i]=y});const g={k,names,o,ph:'pass',i:0,first:Math.floor(Math.random()*n)};
 if(k==='ww'){const p=draw('ww',PAIR),s=Math.random()<.5;g.w=[PAIR[p][s?0:1],PAIR[p][s?1:0]];const u=new Set(mix(names.map((_,i)=>i)).slice(0,o.w));g.wolf=names.map((_,i)=>u.has(i)?1:0);g.tie=0}
 if(k==='ito'){g.lv=0;deal(g)}
 if(k==='jin'){const r=[];for(const x in o.roles)for(let i=0;i<o.roles[x];i++)r.push(x);while(r.length<n)r.push('mura');Object.assign(g,{role:mix(r),dead:names.map(()=>0),night:0,act:{},last:null,ex:null,see:[],tie:0});if(o.s===2){const u=g.role.indexOf('uranai'),c=names.map((_,i)=>i).filter(i=>i!==u&&g.role[i]!=='jin');if(u>=0)g.see.push([c[Math.floor(Math.random()*c.length)],0])}}
 D.G=g;scr='play';open=false;sel=null;save();show();awake()}
// たとえて数ならべ：lv 回成功するたびに、カードが1枚ふえる
function deal(g){const n=g.names.length,u=new Set;while(u.size<Math.min(n*3,n+g.lv))u.add(1+Math.floor(Math.random()*100));const own=mix(g.names.map((_,i)=>i));g.c=[...u].map((v,j)=>({v,p:own[j%n]}));for(let i=0;i<n;i++)g.c.filter(c=>c.p===i).forEach((c,j,a)=>c.t=a.length>1?'①②③'[j]:'');g.row=[];g.op=0;g.th=draw('ito',TATOE);g.ph='pass';g.i=0}
const cn=(g,j)=>nm(g.c[j].p)+g.c[j].t;
const over=g=>{const d=new Date(Date.now()-4*36e5),t=`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`;if(g.paid)return'';g.paid=1;T.did();if(D.gift.d!==t)D.gift={d:t,n:0};if(D.gift.n>=2)return'';D.gift.n++;T.give('mikan',1);g.got=1;return''};
const prize=g=>g.got?`<p class="nt">${svg('mikan').replace('<svg','<svg style="width:44px;height:44px;display:block;margin:0 auto"')}みんなで遊んだごほうびに「やさしみかん」を1こ！</p>`:'',END=()=>`<div class="rowb">${B('fin','おわる','sub')}${B('again','もう1回')}</div>`;
const who=(L,a='who')=>`<div class="wh">${L.map(i=>`<button data-p="${a}" data-k="${i}" class="${sel===i?'on':''}">${nm(i)}</button>`).join('')}</div>`;
const aliveOf=g=>g.k==='jin'?Jin.alive(g):g.names.map((_,i)=>i);
// ---- 進み方ごとの画面 ----
const PH={
 // 1人ずつスマホを回す
 pass(g){const L=aliveOf(g),i=L[g.i],top=`<p class="nt">${g.i+1} / ${L.length}人目</p>`;if(!open)return`<div class="cen">${top}${g.k==='jin'&&g.i===0?`<h2 class="pop">${g.night?g.night+'日目の夜':'最初の夜'}</h2><p>みんな目をはなして、順番に回してね</p>`:''}<div class="pop hand">${nm(i)}</div><p>さんに、スマホをわたしてね。<br>ほかの人は見ないで！</p>${B('open',`${nm(i)}です。見る`)}</div>`;return`<div class="cen">${top}<p>${san(i)}</p>${PRIV[g.k](g,i)}</div>`},
 // ワードウルフ
 talk:g=>`<div class="cen"><h2 class="pop">${g.tie?'もう少し話そう':'話し合い'}</h2>${clock()}<p>${g.tie?'同じ数でした。もう一度話して、投票しよう':`${san(g.first)}から、お題について話してね。<br>この中の<b>${g.o.w}人</b>だけ、お題がちがいます`}</p><div class="rowb">${B('plus','＋1分','sub')}${B('vote','投票へ')}</div></div>`,
 vote:g=>`<div class="cen"><h2 class="pop">${g.k==='jin'?`${g.night}日目の投票`:'投票'}</h2>${g.tie?'<p>もう一度投票します</p>':''}<p>「せーの」で、<b>${g.k==='jin'?'人狼':'ウルフ'}だと思う人</b>を指さしてね</p><div class="rowb" style="margin:0 0 14px">${B('seno','せーの！','big y')}</div><p>いちばん多く指さされた人は？</p>${who(aliveOf(g))}<div class="rowb">${B('tie','同じ数だった','sub')}${B('exe','この人に決定','main'+(sel===null?' off':''))}</div></div>`,
 guess:g=>`<div class="cen"><p>${san(g.ex)}は…</p><div class="pop hand" style="color:#b3372a">ウルフ！</div><p>逆転チャンス！<br>${san(g.ex)}は、<b>市民のお題</b>を予想して言ってね</p><div class="rowb">${B('ans','答えを見る')}</div></div>`,
 judge:g=>`<div class="cen"><p>市民のお題は</p><div class="pop word">${g.w[0]}</div><p>ウルフのお題は「${g.w[1]}」でした</p><p>${san(g.ex)}は、当てられた？</p><div class="rowb">${B('jg','はずれた','sub',0)}${B('jg','当たった！','main',1)}</div></div>`,
 wend:g=>`<div class="cen"><div class="pop hand">${g.res==='wolf'?'ウルフの勝ち！':'市民の勝ち！'}</div><p>${g.why}</p><div class="pc"><p>市民のお題　<b>${g.w[0]}</b><br>ウルフのお題　<b>${g.w[1]}</b></p><p>ウルフは ${g.wolf.map((w,i)=>w?san(i):'').filter(Boolean).join('、')}</p></div>${prize(g)}${END()}</div>`,
 // たとえて数ならべ
 line(g){const L=TATOE[g.th],rest=g.c.map((_,j)=>j).filter(j=>!g.row.includes(j));return`<div class="th2"><small>お題</small><div class="pop">${L[0]}</div><div class="ends"><span>1：${L[1]}</span><span>100：${L[2]}</span></div></div><p>数を<b>言葉でたとえて</b>、小さい順にならべよう。<br>数字を言うのは禁止！</p>${rest.length?`<span class="lab">まだならべていないカード（おすと下に入るよ）</span><div class="wh">${rest.map(j=>`<button data-p="put" data-k="${j}">${cn(g,j)}</button>`).join('')}</div>`:''}<div class="rw"><small>小さい</small>${g.row.map((j,x)=>`<div><span class="tx">${cn(g,j)}</span><button data-p="up" data-k="${x}" ${x?'':'disabled'} aria-label="小さいほうへ">↑</button><button data-p="dn" data-k="${x}" ${x<g.row.length-1?'':'disabled'} aria-label="大きいほうへ">↓</button></div>`).join('')||'<p class="nt">ここにならぶよ</p>'}<small>大きい</small></div><div class="rowb">${B('peek','自分の数を見直す','sub')}${B('theme','お題を変える','sub')}</div><div class="rowb">${B('fix','これで決まり！','main'+(rest.length?' off':''))}</div>`},
 peek:g=>open?`<div class="cen"><p>${san(sel)}の数</p>${mine(g,sel)}${B('unpeek','かくす')}</div>`:`<div class="cen"><p>だれの数を見る？<br>ほかの人は見ないでね</p>${who(aliveOf(g),'peekw')}${B('unpeek','もどる','sub')}</div>`,
 flip(g){const V=g.row.map(j=>g.c[j].v),bad=x=>x>0&&V[x]<Math.max(...V.slice(0,x)),done=g.op>=V.length,ok=V.every((_,x)=>!bad(x));return`<div class="cen"><p class="nt">お題：${TATOE[g.th][0]}</p><div class="rw">${g.row.map((j,x)=>`<div class="${x<g.op?bad(x)?'ng':'yes':''}"><span class="tx">${cn(g,j)}</span><b class="pop">${x<g.op?V[x]:'？'}</b></div>`).join('')}</div>${done?`<div class="pop hand" style="font-size:30px">${ok?'大成功！':'ざんねん…'}</div><p>${ok?`${g.c.length}枚ぜんぶ、小さい順！ 次は1枚ふえるよ`:'赤いところで、順番が入れかわっていました'}</p>${prize(g)}<div class="rowb">${B('fin','おわる','sub')}${B('nx',ok?'次へ進む':'もう1回')}</div>`:B('turn','めくる！')}</div>`},
 // 人狼
 asa:g=>`<div class="cen"><h2 class="pop">${g.night+1}日目の朝</h2>${g.night===0?'<p>村に朝が来ました。<br>この中に、人狼がいるようです…</p>':g.kill===null?'<div class="pop hand" style="font-size:26px">だれもおそわれませんでした</div>':`<p>昨日の夜、人狼におそわれたのは…</p><div class="pop hand" style="color:#b3372a">${nm(g.kill)}</div><p>さんは、ここで脱落です。<br>終わるまで、だまって見守ってね</p>`}${B('day','つづける')}</div>`,
 day:g=>`<div class="cen"><h2 class="pop">${g.night+1}日目の昼</h2>${clock()}<p>だれが人狼か、話し合おう</p>${side(g)}<div class="rowb">${B('plus','＋1分','sub')}${B('vote','投票へ')}</div></div>`,
 ton:g=>`<div class="cen"><h2 class="pop">投票の結果</h2>${g.ex===null?'<p>また同じ数だったので、<br><b>今日はだれも追放されません</b></p>':`<div class="pop hand" style="color:#b3372a">${nm(g.ex)}</div><p>さんが追放されました。<br>終わるまで、だまって見守ってね</p>`}<p>もうすぐ夜になります…</p>${B('night','夜にする')}</div>`,
 jend:g=>`<div class="cen"><div class="pop hand">${g.res==='jin'?'人狼チームの勝ち！':'村人チームの勝ち！'}</div><p>${g.res==='jin'?'人狼の数が、人間の数に追いつきました':'人狼をぜんぶ追放しました'}</p><div class="rl">${g.role.map((r,i)=>`<div><b style="background:${Jin.ROLE[r].c}">${Jin.ROLE[r].n}</b><span class="tx" style="flex:1;text-align:left">${nm(i)}</span><small>${(r==='jin'||r==='kyojin')===(g.res==='jin')?'勝ち':'負け'}${g.dead[i]?'・脱落':''}</small></div>`).join('')}</div>${prize(g)}${END()}</div>`};
const side=g=>`<div class="pc"><p>残り ${Jin.alive(g).length}人：${Jin.alive(g).map(nm).join('、')}</p>${g.dead.some(Boolean)?`<p class="nt">脱落：${g.dead.map((d,i)=>d?nm(i):'').filter(Boolean).join('、')}</p>`:''}</div>`;
const mine=(g,i)=>g.c.filter(c=>c.p===i).sort((a,b)=>a.v-b.v).map(c=>`<div class="pop word">${c.t}${c.v}</div>`).join('');
// ---- 自分だけが見る画面 ----
const PRIV={
 ww:(g,i)=>`<p>あなたのお題は</p><div class="pop word">${g.w[g.wolf[i]]}</div><p class="nt">おぼえたら、かくして次の人へ</p>${B('next','かくす')}`,
 ito:(g,i)=>`<p>お題「${TATOE[g.th][0]}」</p><p>あなたの数は</p>${mine(g,i)}<p class="nt">1：${TATOE[g.th][1]}　〜　100：${TATOE[g.th][2]}<br>数字を言わずに、どうたとえるか考えてね</p>${B('next','かくす')}`,
 jin(g,i){const r=g.role[i],R=Jin.ROLE[r],pals=g.role.map((x,j)=>x==='jin'&&j!==i?j:-1).filter(j=>j>=0),pick=g.night>0||g.o.s===1,/* 横から色でばれないように、どの役職も同じ見た目にする */card=`<div class="role"><small>あなたの役職</small><div class="pop">${R.n}</div></div>`,seen=g.see.map(([j,w])=>`${nm(j)}さん：<b>${w?'人狼！':'人狼ではない'}</b>`).join('<br>'),info=`${g.night===0?`<p>${R.d}</p>`:''}${r==='jin'?`<p>なかまの人狼：<b>${pals.map(j=>nm(j)+(g.dead[j]?'（脱落）':'')).join('、')||'いません'}</b></p>`:''}${r==='reibai'&&g.night>0?`<p>今日追放された人は…<br><b>${g.ex===null?'いませんでした':`${nm(g.ex)}さんは、${g.role[g.ex]==='jin'?'人狼でした！':'人狼ではありませんでした'}`}</b></p>`:''}`;
  if(!pick||g.act[i]!==undefined){const a=g.act[i];return card+info+(r==='uranai'&&seen?`<div class="pc"><p><b>占いの結果</b><br>${seen}</p></div>`:pick?`<div class="pc"><p>${nm(a)}さんをえらびました</p></div>`:'')+B('next','かくす')}
  const real=g.night>0||r==='uranai',ask=real&&r==='jin'?'今夜、だれをおそう？':real&&r==='uranai'?'だれを占う？':real&&r==='kishi'?'今夜、だれを守る？':'人狼だと思う人を、1人えらんでね',mates=r==='jin'&&g.night>0?pals.filter(j=>g.act[j]!==undefined&&!g.dead[j]).map(j=>`${nm(j)}さんは「${nm(g.act[j])}」をえらんだよ`).join('<br>'):'';
  return card+info+(r==='uranai'&&seen?`<p class="nt">これまで　${seen.replace(/<br>/g,'／')}</p>`:'')+`<p><b>${ask}</b></p>${mates?`<p class="nt">${mates}</p>`:''}${who(Jin.targets(g,i))}${real&&r!=='mura'&&r!=='kyojin'&&r!=='reibai'?'':'<p class="nt">えらんでも、だれにも伝わりません</p>'}${B('act','これにする','main'+(sel===null?' off':''))}`}};
// ---- 操作 ----
const to=(ph,x={})=>{Object.assign(G(),x,{ph});open=false;sel=null;save();show()};
const wend=(g,res,why)=>{over(g);fan();to('wend',{res,why})},jcheck=g=>{const w=Jin.win(g);if(!w)return false;over(g);fan();to('jend',{res:w});return true};
const P={
 back(){if(scr==='home')return shut();if(scr==='play')return ask('ゲームをやめる？','ここまでの内容は、消さずに残しておけます',[['leave','残してもどる'],['drop','やめて消す']]);scr='home';show()},leave(){unask();scr='home';open=false;show()},drop(){D.G=null;save();unask();scr='home';open=false;show()},cont(){scr='play';open=false;sel=null;show();awake()},
 pick(k){game=k;scr='setup';show()},rule(){const k=scr==='play'?G().k:game;ask(INFO[k].n+'のルール',ruleHtml(k),[['unask','とじる']],1)},unask,
 addp(){D.names.push('');save();keepY()},del(k){if(D.names.length<=2)return toast('2人より少なくはできないよ');D.names.splice(k,1);save();keepY()},opt(k,v){D.o[game][k]=+v;save();keepY()},role(k,v){const r=D.o.jin.roles;r[k]=Math.max(0,Math.min(k==='jin'?5:2,r[k]+ +v));save();keepY()},
 go(){const e=need();if(e)return toast(e);if(G())return ask('新しくはじめる？',`とちゅうの「${INFO[G().k].n}」は消えます`,[['unask','やめる'],['go2','はじめる']]);start(game)},go2(){unask();start(game)},
 open(){open=true;sel=null;show()},who(k){sel=+k;keepY()},next(){const g=G();g.i++;if(g.i<aliveOf(g).length)return to('pass');g.i=0;if(g.k==='ww'){begin(g,g.o.t);return to('talk')}if(g.k==='ito')return to('line');const k=Jin.dawn(g);g.kill=k;if(g.night&&jcheck(g))return;to('asa')},
 plus(){const g=G();g.end=Math.max(Date.now(),g.end)+6e4;g.rang=0;save();show()},vote(){const g=G();to('vote',g.k==='jin'?{night:g.night+1,tie:0}:{})},
 async seno(){for(const[t,f]of[['3',440],['2',440],['1',440],['せーの！',880]]){const e=$('pt')?.querySelector('[data-p=seno]');if(!e)return;e.textContent=t;tone(f,0,.18,.12,'square');await new Promise(r=>setTimeout(r,750))}const e=$('pt')?.querySelector('[data-p=seno]');if(e)e.textContent='もう1回'},
 tie(){const g=G();if(g.k==='ww'){if(g.tie)return wend(g,'wolf','2回とも同じ数で、ウルフを見つけられませんでした');begin(g,1);return to('talk',{tie:1})}if(g.tie)return to('ton',{ex:null});toast('同じ数の人がひとことずつ話して、もう1回！',3200);to('vote',{tie:1})},
 exe(){const g=G(),x=sel;if(x===null)return toast('えらばれた人をおしてね');if(g.k==='ww'){if(!g.wolf[x])return wend(g,'wolf',`${san(x)}は市民でした`);g.ex=x;return g.o.r?to('guess'):wend(g,'shimin',`${san(x)}はウルフでした！`)}g.dead[x]=g.night;g.ex=x;if(jcheck(g))return;to('ton')},
 ans:()=>to('judge'),jg(k){const g=G();+k?wend(g,'wolf',`${san(g.ex)}が、市民のお題を言い当てました！`):wend(g,'shimin',`${san(g.ex)}はウルフでした！`)},
 day(){const g=G();begin(g,g.o.t);to('day')},night:()=>to('pass',{act:{},i:0}),
 act(){const g=G(),i=aliveOf(g)[g.i];if(sel===null)return toast('1人えらんでね');if(!Jin.targets(g,i).includes(sel))return;g.act[i]=sel;if(g.role[i]==='uranai')g.see.push([sel,g.role[sel]==='jin'?1:0]);sel=null;save();show()},
 put(k){G().row.push(+k);save();keepY()},up(k){swap(+k,-1)},dn(k){swap(+k,1)},theme(){G().th=draw('ito',TATOE);save();keepY()},peek(){to('peek')},peekw(k){sel=+k;open=true;show()},unpeek(){to('line')},
 fix(){const g=G();if(g.row.length<g.c.length)return toast('ぜんぶならべてね');to('flip',{op:0})},turn(){const g=G(),V=g.row.map(j=>g.c[j].v),x=g.op++,ok=!x||V[x]>Math.max(...V.slice(0,x));tone(ok?500+x*60:170,0,.2,.1,ok?'triangle':'square');if(g.op>=V.length){over(g);if(V.every((v,i)=>!i||v>V[i-1]))fan()}save();keepY()},
 nx(){const g=G(),V=g.row.map(j=>g.c[j].v);if(V.every((v,i)=>!i||v>V[i-1]))g.lv=Math.min(g.lv+1,g.names.length*2);else g.lv+=0;g.paid=g.got=0;deal(g);to('pass')},
 fin(){D.G=null;save();scr='home';show()},again(){start(G().k)}};
const swap=(x,d)=>{const r=G().row;if(!(x+d in r))return;[r[x],r[x+d]]=[r[x+d],r[x]];tone(500,0,.05,.05);save();keepY()};
function keepY(){const y=$('pt').querySelector('main').scrollTop;show();$('pt').querySelector('main').scrollTop=y}
function ask(t,h,b,long){unask();const e=document.createElement('div');e.id='pq';e.className='sheet';e.innerHTML=`<div${long?' class="ru"':''}><h2 class="pop">${t}</h2>${long?h:`<p>${h}</p>`}<div class="rowb">${b.map(([a,n],i)=>B(a,n,i===b.length-1?'main':'sub')).join('')}</div></div>`;$('pt').append(e)}
function unask(){$('pq')?.remove()}
function shut(){clearInterval(tick);$('pt')?.remove();lock?.release?.().catch(()=>{});lock=null;T.hud()}
function click(e){const b=e.target.closest('[data-p]');if(!b){if(e.target.id==='pq')unask();return}const k=b.dataset.p;if(!Object.hasOwn(P,k)||b.classList.contains('off')&&k!=='act'&&k!=='exe'&&k!=='fix')return;if(!['seno','turn','up','dn'].includes(k))tone(560,0,.06,.05);P[k](b.dataset.k,b.dataset.v)}
function input(e){const i=e.target.dataset?.n;if(i!==undefined){D.names[i]=e.target.value.slice(0,8);save()}}
T.box.A.party=()=>{T.close();scr='home';open=false;show()};
},{once:true});
