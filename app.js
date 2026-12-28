{
const $=i=>document.getElementById(i),KEY='tamago-v1',R=a=>a[Math.floor(Math.random()*a.length)],wait=t=>new Promise(r=>setTimeout(r,t));
const svg=k=>`<svg viewBox="0 0 64 64" aria-hidden="true"><image href="${pic('snack_'+k)}" width="64" height="64"/></svg>`,esc=t=>t.replace(/[&<>"']/g,c=>`&#${c.charCodeAt()};`);
const today=()=>{const d=new Date;return`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`};
let locked=false,S,ac,T,busy=false,hold=null,quiet=0,blinkT=0;
const fresh=()=>({v:1,stage:'egg',warm:0,omi:null,played:false,name:'',day:1,date:today(),heart:0,tr:{kashiko:0,kiyou:0,kuishin:0,wanpaku:0,yasashi:0},bag:{},ate:0,rub:0,wish:[],out:null,sleep:false,items:[],sound:true});
const save=()=>{if(locked)return;try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
window.claude?.hot?.snapshot?.(()=>S);

const alive=()=>S.stage!=='egg',formOf=o=>o.stage==='adult'?o.adult:o.stage==='kid'?'kid_'+o.kid:'hina',form=()=>formOf(S),TEST=location.hash==='#test'||/claude/.test(location.host),talk=()=>S.stage==='adult'?ADULT[S.adult]:S.stage==='kid'?KID[S.kid]:null,pic=f=>window.IMG?.[f]||`img/${f}.webp`;

// ---- 音 ----
function tone(f,at=0,d=.14,v=.09,type='triangle',to){if(!S.sound)return;try{ac??=new AudioContext;if(ac.state==='suspended')ac.resume();const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime+at;o.type=type;o.frequency.setValueAtTime(f,n);if(to)o.frequency.exponentialRampToValueAtTime(to,n+d);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+d);o.connect(g).connect(ac.destination);o.start(n);o.stop(n+d)}catch{}}
const chirp=(n=2)=>{for(let i=0;i<n;i++)tone(1700+Math.random()*300,i*.13,.1,.06,'sine',2700)},knock=()=>{tone(260,0,.06,.12,'square',140);tone(260,.14,.06,.12,'square',140)},fan=()=>[523,659,784,1047].forEach((f,i)=>tone(f,i*.1,.26));

// ---- 見た目 ----
function say(m,t=2600){const b=$('bubble');b.textContent=m;b.classList.remove('off');clearTimeout(quiet);quiet=setTimeout(()=>b.classList.add('off'),t)}
function toast(h,t=2000){$('toast').innerHTML=h;$('toast').classList.remove('off');clearTimeout(T);T=setTimeout(()=>$('toast').classList.add('off'),t)}
function move(c){const p=$('pet');p.classList.remove('breath','wob','hop','munch');void p.offsetWidth;p.classList.add(c);p.onanimationend=()=>{p.classList.remove(c);if(alive())p.classList.add('breath')}}
function puff(m,x,y,n=1,c='#e2566b',z=26){for(let i=0;i<n;i++){const e=document.createElement('div');e.className='fx pop';e.textContent=m;e.style.cssText=`left:${x+(Math.random()-.5)*70}px;top:${y-10-Math.random()*20}px;color:${c};font-size:${z}px;--dx:${(Math.random()-.5)*70}px;--r:${(Math.random()-.5)*50}deg`;$('app').append(e);setTimeout(()=>e.remove(),1100)}}
const mid=()=>{const a=$('app').getBoundingClientRect(),b=$('body').getBoundingClientRect();return[b.left-a.left+b.width/2,b.top-a.top+b.height*.3]};
// ひなの目：まばたき、にっこり、おやすみ（元の絵の目を体の色でかくして線を描く）
function eyes(k){const f=$('face');if(!f)return;const C=FACE[form()];f.innerHTML=k==='open'?'':C.e.map(([x,y,a,b],i)=>{const w=a*.8;return`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${(S.sleep?C.n:C.c)[i]}"/>${C.l?'':`<path d="${k==='smile'?`M${x-w} ${y+w*.5}q${w} ${-w*1.5} ${w*2} 0`:`M${x-w} ${y}q${w} ${w*1.1} ${w*2} 0`}" fill="none" stroke="#6b4329" stroke-width="${a*.33}" stroke-linecap="round"/>`}`}).join('')}
const mood=(k,t)=>{eyes(k);clearTimeout(blinkT);blinkT=setTimeout(blink,t)};
function blink(){if(!alive()||S.sleep)return;eyes('shut');setTimeout(()=>{if(!S.sleep)eyes('open')},130);blinkT=setTimeout(blink,1800+Math.random()*3200)}
const CRACK='<path d="M45 11l4 6-5 5 7 5-3 6" /><path d="M49 17l6 1M51 27l6-3" />';
// 絵は背景として置く（長押しや選択で青くならないように）
const im=(f,k,c='',alt='',st='',id='')=>`<div class="im ${k} ${c}" ${id?`id="${id}"`:''} ${alt?`role="img" aria-label="${alt}"`:''} style="background-image:url(${pic(f)});${st}"></div>`;
function drawPet(){const p=$('pet');p.className='';
 if(S.stage==='egg'){const n=steps();p.innerHTML=n>=3?im('egg_crack','egg','','ひびから、ひなの目がのぞいているたまご'):`${im('egg','egg','','お正月柄のたまご')}${im('egg_warm','egg','lay','','opacity:0','w1')}${im('egg_warm','egg','lay','','opacity:0','w2')}${n===2?`<svg class="lay" viewBox="0 0 100 125" style="height:100%"><g fill="none" stroke="#7a5a4a" stroke-width="1" stroke-linecap="round" stroke-linejoin="round">${CRACK}</g></svg>`:''}`}
 else{p.innerHTML=im(form(),'hina','',talk()?.n||'ひな')+im(form()+'_night','hina','lay','','','dim')+'<svg id="face" viewBox="0 0 100 126.8" preserveAspectRatio="none"></svg>';if(S.sleep)eyes('shut');else{p.classList.add('breath');mood('open',2000)}}}
const steps=()=>(S.omi?1:0)+(S.warm>=1?1:0)+(S.played?1:0);

// ---- 画面 ----
function glow(){const on=S.stage==='egg';$('glow').style.opacity=on?S.warm*.85:0;if($('w1'))$('w1').style.opacity=on?S.warm*.8:0}
function hud(){const egg=S.stage==='egg';document.getElementById('app').classList.toggle('sleep',S.sleep);
 $('name').textContent=egg?'お年たまご':S.name||'ひな';$('sub').innerHTML=egg?(steps()>=3?'もうすぐ生まれる！':'あたためると生まれるよ'):`${S.day}日目${{kid:'・こども',adult:'・'+ADULT[S.adult]?.n}[S.stage]||''}　<span id="hearts">${'♥'.repeat(Math.min(5,Math.floor(S.heart/8)))}<i>${'♥'.repeat(5-Math.min(5,Math.floor(S.heart/8)))}</i></span>`;
 $('set').textContent=S.sound?'音 あり':'音 なし';glow();
 const W=(ok,t,r,a)=>`<button class="w${ok?' ok':''}" data-a="${a}"><b></b>${t}<span>${ok?'できた':r}</span></button>`;
 if(egg){const n=steps();$('wish').innerHTML=n>=3?'<h2 class="pop" style="text-align:center;font-size:20px;color:#d8412f;padding-top:8px">からをタップして手伝って！</h2>':tabs('たまご',W(!!S.omi,'たまごみくじを引く','1日1回','omi')+W(S.warm>=1,'なでてあたためる',Math.floor(S.warm*100)+'%','rub')+W(S.played,'ミニゲームで1回遊ぶ','どれでもOK','play'));
  $('acts').className='egg';$('acts').innerHTML=n>=3?'':btn('omi','みくじ','今日の運勢',S.omi)+btn('play','あそぶ','ミニゲーム')}
 else if(S.sleep){$('wish').innerHTML=tabs('おやすみ',`<h2 class="pop" style="text-align:center;font-size:20px">また明日ね</h2><p style="margin:2px 0 6px;text-align:center">${esc(S.name)}は「${PLACE[S.out].n}」へ行く夢を見ています。<br>明日、おみやげを持って帰ってくるよ。</p>`);$('acts').className='egg';$('acts').innerHTML=btn('play','あそぶ','おやつを集める')+(TEST?btn('next','次の日へ','試作用のボタン'):btn('book','ずかん','育てた子たち'))}
 else{$('wish').innerHTML=(S.stage==='adult'?`<div style="display:flex;gap:8px"><button class="w" data-a="letter" style="justify-content:center">手紙をよむ</button><button class="w" data-a="egg" style="justify-content:center;background:#f7cf63">次のたまご</button></div>`:'')+tabs('おねがい',S.wish.map((w,i)=>W(w.ok,w.m,'♥','w'+i)).join(''));const n=Object.values(S.bag).reduce((a,b)=>a+b,0);
  $('acts').className='';$('acts').innerHTML=btn('omi','みくじ','今日の運勢',S.omi)+btn('play','あそぶ','ゲーム')+btn('eat','おやつ',`あと${5-S.ate}個`,S.ate>=5,n)+btn('go','おでかけ','おやすみ')}}
// 下の画面のタブ：たまごのこと／やること。やることが残っていれば、最初からやることを出す
let tab=null;const tabs=(t,h)=>{const Y=window.YARU;if(!Y)return h;const n=Y.live(),on=tab??(n?1:0);return`<div class="tabs"><button data-a="t0" class="${on?'':'on'}" aria-pressed="${!on}">${t}</button><button data-a="t1" class="${on?'on':''}" aria-pressed="${!!on}">やること${n?`<em>${n}</em>`:''}</button><i></i>${on?'<button data-y="list" class="tl">一覧</button><button data-y="add" class="tl pl" aria-label="やることを足す">＋</button>':''}</div><div class="tb">${on?Y.html():h}</div>`};
const btn=(a,t,s,d,n)=>`<button data-a="${a}" class="${d?'done':''}"><span class="pop">${t}</span>${s}${n?`<em>${n}</em>`:''}</button>`;
function sheet(h){$('sh').innerHTML=h;$('sheet').hidden=false;$('sh').scrollTop=0}const close=()=>{$('sheet').hidden=true;if(due())setTimeout(grow,500)};
const CLOSE='<div class="rowb"><button class="sub" data-c="close">とじる</button></div>';
function wishes(){const g=R(GAMES),k=R(Object.keys(SNACK).filter(k=>k!=='mikan')),L={rub:'いっぱいなでて！',game:`「${g.n}」で遊んで！`,eat:`${SNACK[k].n}が食べたい！`};S.wish=[{k:'rub',m:L.rub},{k:'game',v:g.id,m:L.game},{k:'eat',v:k,m:L.eat}]}
function grant(k,v){const w=S.wish.find(w=>!w.ok&&w.k===k&&(w.v===undefined||w.v===v));if(!w||!alive())return;w.ok=true;S.heart+=2;const[x,y]=mid();puff('♥',x,y,6);fan();say(R(['やったー！','ありがと！','うれしいな！']));if(S.wish.every(w=>w.ok))setTimeout(()=>{S.heart+=1;say('おねがい、ぜんぶかなった！',3200);hud();save()},1800)}

// ---- みくじ ----
function omikuji(){if(S.omi){return slip(false)}
 sheet(`<h2 class="pop">たまごみくじ</h2><p>気になるたまごを、ひとつ選んでね</p><div id="eggs">${['#f7a6b6','#fffaf0','#f2cf5b'].map((c,i)=>`<button data-c="pick" aria-label="${i+1}つ目のたまご"><svg viewBox="0 0 60 76"><path d="M30 4c17 0 26 24 26 40a26 28 0 0 1-52 0C4 28 13 4 30 4Z" fill="${c}" stroke="#7a5a3a" stroke-width="2.5"/><path d="M6 46q12-9 24 0t24 0" fill="none" stroke="#d8412f" stroke-width="4"/><ellipse cx="21" cy="22" rx="5" ry="8" fill="#fff" opacity=".7" transform="rotate(24 21 22)"/></svg></button>`).join('')}</div>`)}
async function pick(b){if(S.omi)return;const n=FORTUNE.reduce((a,f)=>a+f[1],0);let x=Math.random()*n,i=0;while((x-=FORTUNE[i][1])>=0)i++;S.omi={i,k:R(Object.keys(SNACK)),l:R(LUCKY)};b.style.animation='wob .5s 2';tone(500,0,.1);tone(600,.25,.1);tone(700,.5,.1);await wait(950);fan();save();slip(true);after()}
function slip(first){const o=S.omi,f=FORTUNE[o.i];sheet(`<h2 class="pop">${first?'たまごみくじ':'今日のみくじ'}</h2><div class="slip"><div class="pop">${f[0]}</div><p style="margin:2px 0 8px">${f[2]}</p><hr><div>ラッキー：${o.l}</div></div><p style="margin-top:10px">今日は<b>${SNACK[o.k].n}</b>の効きめが<b>2倍</b>！</p>`+CLOSE)}

// ---- なでる・つつく ----
function rub(d,x,y){if(S.sleep)return;
 if(S.stage==='egg'){const q=$('body').getBoundingClientRect(),ap=$('app').getBoundingClientRect(),w=$('w2');if(w){w.style.setProperty('--x',x+ap.left-q.left+'px');w.style.setProperty('--y',y+ap.top-q.top+'px');w.style.opacity=1;clearTimeout(rubT);rubT=setTimeout(()=>{if($('w2'))$('w2').style.opacity=0},260)}
 if(steps()>=3||S.warm>=1)return heat(d,x,y);S.warm=Math.min(1,S.warm+d/5200);glow();heat(d,x,y);const e=document.querySelector('[data-a=rub] span');if(e)e.textContent=Math.floor(S.warm*100)+'%';if(S.warm>=1){save();fan();for(let i=0;i<14;i++)spark(q.left-ap.left+q.width*Math.random(),q.top-ap.top+q.height*(.1+Math.random()*.7),1.5);after()}return}
 S.rub+=d;heat(d,x,y);if(S.rub>2600&&S.rub-d<=2600){grant('rub');hud();save()}if(!hold.smile){hold.smile=1;mood('smile',1500);chirp(1);say(R(['ぴよ〜♪','きもちいい…','もっと！']),1500)}}
// 指のまわりから立ちのぼる、小さな光
const STAR='<svg viewBox="0 0 24 24"><path d="M12 0c1.2 8 4 10.800 12 12-8 1.200-10.800 4-12 12-1.200-8-4-10.800-12-12 8-1.200 10.800-4 12-12Z" fill="#fff3c0"/><circle cx="12" cy="12" r="3" fill="#fff"/></svg>',DOT='<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#ffe29a" opacity=".35"/><circle cx="12" cy="12" r="5.500" fill="#fffbe6"/></svg>';
function spark(x,y,z=1){if(document.querySelectorAll('.sp').length>26)return;const e=document.createElement('div'),t=.9+Math.random()*.7;e.className='sp';e.innerHTML=Math.random()<.45?STAR:DOT;e.style.cssText=`left:${x+(Math.random()-.5)*64}px;top:${y+(Math.random()-.5)*44}px;--s:${(9+Math.random()*14)*z}px;--t:${t}s;--dx:${(Math.random()-.5)*60}px;--dy:${-60-Math.random()*70}px`;$('app').append(e);setTimeout(()=>e.remove(),t*1000)}
let warmth=0,rubT=0;function heat(d,x,y){warmth+=d;if(warmth>(S.stage==='egg'?95:330)){warmth=0;S.stage==='egg'?spark(x,y):puff('♥',x,y,1,'#f07a8c',22);if(S.stage==='egg'&&Math.random()<.65)return;tone(420+Math.random()*160,0,.07,.03,'sine')}}
let taps=0;
function tap(x,y){if(busy)return;if(S.sleep){say('すぅ…すぅ…',1500);return}
 if(alive()){move('hop');mood('smile',800);chirp(2);puff('♪',x,y,2,'#e08a2c');say(R(talk()?.say||['ぴよ！','なあに？','くすぐったい！','あそぶ？']),talk()?2600:1500);return}
 const n=steps();if(n>=3)return hatch(x,y);move('wob');tone(170,0,.05,.12,'square',110);
 setTimeout(()=>{if(n>0||S.warm>.3){knock();move('wob');say(n>=2?R(['ぴ…','ぴぃ…']):'コツ、コツ',1500)}else say('…しーん',1200)},480)}
function after(){drawPet();hud();const n=steps();if(S.stage!=='egg')return;setTimeout(()=>{move('wob');knock();say(['','いま、動いた…？','ひびが入った！ 「ぴ…」','だれかがのぞいてる！'][n],3200)},$('sheet').hidden?200:900)}
async function hatch(x,y){taps++;move('wob');tone(300+taps*70,0,.09,.12,'square',120);puff('◆',x,y,4,'#fffaf0',15);say(['ぴ！','ぴぴ！','もうちょっと！','ぴーっ！'][taps-1]||'',900);if(taps<5)return;
 busy=true;taps=0;$('bubble').classList.add('off');const p=$('pet');p.innerHTML=im('egg_crack','egg','fly')+im('egg_crack','egg','lay shell fly','','','sl')+im('hina','hina','lay fly','','opacity:0;transform:scale(.4);transform-origin:50% 60%','ch');const low=p.firstChild;low.style.clipPath='polygon(0 33%,100% 33%,100% 100%,0 100%)';await wait(60);
 $('sl').style.transform='translate(38%,-85%) rotate(48deg)';$('sl').style.opacity=0;tone(400,0,.5,.12,'sine',1500);await wait(330);$('flash').style.opacity=1;await wait(480);low.style.opacity=0;$('ch').style.opacity=1;$('ch').style.transform='none';await wait(200);$('flash').style.opacity=0;chirp(4);fan();
 S.stage='hina';S.date=today();S.bag.mochi=(S.bag.mochi||0)+1;wishes();save();await wait(900);drawPet();hud();mood('smile',1500);const[a,b]=mid();puff('♥',a,b,7);say('ぴよっ！ うまれた！',2600);busy=false;await wait(1500);if(!S.name)naming()}
function naming(){sheet(`<h2 class="pop">なまえをつけてね</h2><p>8文字まで</p><input id="nm" maxlength="8" autocomplete="off" placeholder="なまえ" aria-label="なまえ"><div class="chips">${[...NAMES].sort(()=>Math.random()-.5).slice(0,4).map(n=>`<button data-c="name">${n}</button>`).join('')}</div><div class="rowb"><button class="main" data-c="named">これにする！</button></div>`)}

// ---- おやつ ----
function eatSheet(){const m=Math.max(5,...Object.values(S.tr));sheet(`<h2 class="pop">おやつをあげる</h2><p>${S.ate>=5?'もうおなかいっぱい。また明日ね':`今日はあと<b>${5-S.ate}個</b>。あげたもので性格が変わるよ`}</p>`+Object.keys(SNACK).map(k=>{const n=S.bag[k]||0;return`<button class="li" data-c="feed" data-k="${k}" ${!n||S.ate>=5?'disabled':''}>${svg(k)}<div>${SNACK[k].n}<small>${TRAIT[SNACK[k].t]}がのびる${S.omi?.k===k?'・今日は2倍！':''}</small></div><div class="r">${n}個</div></button>`}).join('')+`<div class="bar">${Object.keys(TRAIT).map(t=>`<span>${TRAIT[t]}</span><i style="--w:${S.tr[t]/m*100}%"></i>`).join('')}</div>`+omen()+CLOSE)}
// こどもの間は、次の姿が影で見える。4日目からはっきりする
const omen=()=>{if(S.stage!=='kid')return'';const c=S.day>=4;return`<div style="display:flex;align-items:center;justify-content:center;gap:12px;background:#f3ddb0;border-radius:18px;padding:10px;margin-top:6px"><div style="width:74px;height:94px;overflow:hidden"><div class="im hina" style="background-image:url(${pic(fate())});filter:brightness(0) ${c?'':'blur(7px)'};opacity:${c?.72:.5}"></div></div><div style="text-align:left">今のまま育つと…？<small style="display:block;font-size:13px">${c?'明日、大人になるよ':'まだ、ぼんやりしている'}</small></div></div>`};
async function feed(k){if(!S.bag[k]||S.ate>=5||busy)return;busy=true;S.bag[k]--;S.ate++;S.fed=(S.fed||0)+1;const up=S.omi?.k===k?2:1;S.tr[SNACK[k].t]+=up;S.heart+=1;save();close();hud();
 const e=document.createElement('div'),a=$('app').getBoundingClientRect(),b=$('body').getBoundingClientRect();e.innerHTML=svg(k);e.style.cssText=`position:absolute;z-index:8;width:92px;left:${a.width/2-46}px;top:${a.height-230}px;transition:all .55s cubic-bezier(.3,-.3,.6,1)`;$('app').append(e);await wait(40);e.style.left=b.left-a.left+b.width*FACE[form()].m[0]/100-20+'px';e.style.top=b.top-a.top+b.height*FACE[form()].m[1]/100-20+'px';e.style.width='40px';tone(500,0,.3,.06,'sine',900);await wait(560);e.remove();
 mood('smile',1900);move('munch');for(let i=0;i<5;i++)tone(190+i%2*50,i*.3,.07,.08,'square');say('もぐもぐ…',1500);await wait(1650);const[x,y]=mid();say(R(SNACK[k].say),2200);puff(`${TRAIT[SNACK[k].t]}+${up}`,x,y,1,'#d8412f',20);chirp(2);grant('eat',k);busy=false;hud();save()}

// ---- おでかけ・次の日 ----
const goSheet=()=>sheet(`<h2 class="pop">明日のおでかけ</h2><p>行き先を選んだら、今日はおやすみ。<br>明日、絵日記とおみやげが届くよ</p><button class="li" data-t="mame-asu" style="background:#e7efc6">${window.YARU?.icon||''}<div>明日のやるこ豆をまく<small>明日やることを、忘れないうちに</small></div></button>`+Object.entries(PLACE).map(([k,p])=>`<button class="li" data-c="out" data-k="${k}"><span class="ic pop" style="background:${{kashiko:'#4a78b0',kiyou:'#8a5aa8',kuishin:'#e08a3c',wanpaku:'#4f9a5a',yasashi:'#e2667a'}[p.t]}">${p.i}</span><div>${p.n}<small>${TRAIT[p.t]}がちょっとのびる</small></div></button>`).join('')+CLOSE);
function sleep(k){S.out=k;S.sleep=true;save();close();drawPet();hud();say('おやすみなさい…',3000);[784,659,523,392].forEach((f,i)=>tone(f,i*.32,.5,.07,'sine'))}
function morning(){const p=PLACE[S.out];S.sleep=false;S.day++;S.date=today();S.omi=null;S.ate=0;S.rub=0;wishes();let h='';if(p){const it=R(p.o);S.tr[p.t]+=1;S.heart+=1;S.items.push(it);h=`<div class="slip" style="border-color:#c9a05a;width:min(310px,94%)"><b>${esc(S.name)}の絵日記</b><div style="height:128px;border-radius:8px;background:linear-gradient(#bfe3f2 62%,#a9cf84 62%);margin:8px 0;position:relative;overflow:hidden"><span class="ic pop" style="position:absolute;right:16px;bottom:30px;background:#b9713c;width:62px;height:58px;font-size:30px">${p.i}</span><div class="im" style="position:absolute;left:44px;bottom:6px;height:98px;width:77px;background-image:url(${pic(form())})"></div></div><p style="margin:0;text-align:left">${R(p.d)}</p></div><p style="margin-top:10px">おみやげ「<b>${it}</b>」をもらった！<br>${TRAIT[p.t]}がのびた</p>`}S.out=null;save();drawPet();hud();fan();say('おはよう！',2400);window.dispatchEvent(new Event('asa'));
 sheet(`<h2 class="pop">${S.day}日目の朝</h2>${h}<div class="rowb"><button class="main" data-c="close">おはよう！</button></div>`)}

// ---- こどもになる ----
const top=()=>{const m=Math.max(...Object.values(S.tr));return R(Object.keys(S.tr).filter(t=>S.tr[t]===m))};
// 会ったことのある大人の種類の数。k があれば、その子に会ったか
const met=k=>{const a=new Set((S.album||[]).map(a=>a.f));return k?a.has(k):a.size};
// 大人の姿の決まり方：5種類に会うとマンモスが1回来る。おやつが少ない→サボてん、1種類にしぼる→レア、みんな同じくらい→ひつじ、それ以外→一番の性格
function fate(){const v=Object.values(S.tr),sum=v.reduce((a,b)=>a+b,0),mx=Math.max(...v),mn=Math.min(...v),t=top();
 if(met()>=5&&!met('mammoth'))return'mammoth';if((S.fed??sum)<6)return'cactus';if(mx/sum>=.8){const q=Object.keys(ADULT).find(k=>ADULT[k].r&&ADULT[k].t===t);if(q)return q}if(mn>=2&&mx-mn<=2)return'sheep';return Object.keys(ADULT).find(k=>ADULT[k].t===t&&!ADULT[k].r)}
const due=()=>S.name&&!S.sleep&&(S.stage==='hina'&&S.day>=3||S.stage==='kid'&&S.day>=5);
async function grow(){if(!due()||busy)return;busy=true;const adult=S.stage==='kid',next=adult?fate():top();await load(adult?next:'kid_'+next);say(adult?'なんだか、せかいが小さく見える…':'あれ…？ なんだか、むずむず…',2600);move('wob');tone(330,0,.1);await wait(1100);move('wob');tone(392,0,.1);$('glow').style.opacity=1;await wait(900);
 say(adult?'いままで、ありがとう！':'からだが、ぽかぽかする！',1600);const q=$('body').getBoundingClientRect(),ap=$('app').getBoundingClientRect();for(let i=0;i<18;i++)setTimeout(()=>spark(q.left-ap.left+q.width*Math.random(),q.top-ap.top+q.height*(.2+Math.random()*.7),1.5),i*70);[392,494,587,784,988].forEach((f,i)=>tone(f,i*.2,.3,.07,'sine'));await wait(1300);
 $('flash').style.opacity=1;await wait(500);if(adult){S.stage='adult';S.adult=next;(S.album??=[]).push({f:next,n:S.name,d:S.date})}else{S.stage='kid';S.kid=next}save();drawPet();hud();await wait(350);$('flash').style.opacity=0;$('glow').style.opacity=0;fan();chirp(3);move('hop');mood('smile',2200);const[x,y]=mid();puff('♥',x,y,8);await wait(1500);busy=false;const K=KID[S.kid],A=ADULT[S.adult];
 const face=`<div class="im hina" style="width:170px;margin:4px auto 10px;background-image:url(${pic(form())})"></div>`;
 sheet(adult?`${A.r?'<p style="color:var(--red);margin:0">レア！</p>':''}<h2 class="pop">${A.n}になった！</h2><p>${A.w}</p>${face}<p>${esc(S.name)}から、手紙がとどいているよ</p><div class="rowb"><button class="main" data-c="letter">手紙をよむ</button></div>`:`<h2 class="pop">こどもになった！</h2><p><b>${TRAIT[S.kid]}</b>がのびた${esc(S.name)}は、<br>${K.w}がお気に入りになった。</p>${face}<p>おしゃべりも、できるようになったよ。<br>つついてみてね</p><div class="rowb"><button class="main" data-c="close">かわいい！</button></div>`)}
function letter(){const A=ADULT[S.adult],h=S.heart,it=S.items.at(-1);tone(700,0,.1,.06);sheet(`<h2 class="pop">手紙</h2><div class="slip" style="border-color:#c9a05a;width:min(320px,96%);text-align:left;padding:18px 16px;line-height:1.9" id="lt"><p style="margin:0 0 10px">${A.l}</p><p style="margin:0 0 10px">たまごのとき、なでてくれた手のあたたかさを、まだおぼえています。${h>=36?'毎日たくさんあそんでくれて、せかいでいちばん幸せなたまごでした。':h>=18?'いっしょにあそんだ日は、ぜんぶたからものです。':'もっといっしょにあそびたいな。これからも、よろしくね。'}</p>${it?`<p style="margin:0 0 10px">おみやげの「${esc(String(it))}」、だいじにしてくれるとうれしいです。</p>`:''}<p style="margin:0 0 10px">今年が、あなたにとっていい年になりますように。</p><p style="margin:0;text-align:right">${esc(S.name)}（${A.n}）より</p></div><div style="background:#fff3cf;border-radius:14px;width:min(320px,96%);margin:0 auto;padding:12px 16px"><div class="pop" style="font-size:18px;color:var(--red)">${MESSAGE.text.replace('！','！<br>')}</div><small style="font-size:13px">${MESSAGE.from}</small></div><div class="rowb"><button class="main" data-c="close">だいじにする</button></div>`)}

// ---- ずかん・次のたまご ----
function book(){const al=S.album||[],K=Object.keys(ADULT),n=K.filter(k=>al.some(a=>a.f===k)).length,cell=(i,t,u)=>`<div style="background:#fdebc3;border-radius:16px;padding:8px 4px;font-size:13px;line-height:1.3">${i}${t}<small style="display:block;color:#8a5e2c;min-height:17px">${u}</small></div>`;
 sheet(`<h2 class="pop">ずかん ${n}/${K.length}</h2><p>育てた子は、ここでずっと元気にくらします</p><div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px">`+K.map(k=>{const a=al.filter(a=>a.f===k);return cell(`<div class="im hina" style="width:78%;margin:auto;background-image:url(${pic(k)});${a.length?'':'filter:brightness(0);opacity:.16'}"></div>`,a.length?ADULT[k].n:'？？？',a.length?esc([...new Set(a.map(a=>a.n))].join('・')):k==='mammoth'?'5種類に会うと…':ADULT[k].r?'レア':'')}).join('')+'</div>'+CLOSE)}
const eggSheet=()=>sheet(`<h2 class="pop">次のたまごをもらう？</h2><p>${esc(S.name)}は「ずかん」でずっとくらします。<br>もう部屋では育てられないけれど、<br>いつでも会えるよ</p><p>集めたおやつは、そのまま持っていけます</p><div class="rowb"><button class="sub" data-c="close">まだいっしょにいる</button><button class="main" data-c="newegg">たまごをもらう</button></div>`);
async function newEgg(){close();busy=true;$('flash').style.opacity=1;fan();await wait(500);S={...fresh(),album:S.album,bag:S.bag,items:S.items,sound:S.sound,omi:S.omi};save();await load('egg');drawPet();hud();await wait(200);$('flash').style.opacity=0;busy=false;say('新しいたまごだ！',2600)}

// ---- ミニゲーム ----
const playSheet=()=>sheet('<h2 class="pop">ミニゲーム</h2><p>遊ぶと、おやつがもらえるよ</p>'+GAMES.map(g=>`<button class="li" data-c="game" data-k="${g.id}"><span class="ic" style="background:${g.c}"><span style="width:42px;height:42px">${svg(g.s).replace('<svg','<svg style="width:42px;height:42px"')}</span></span><div>${g.n}<small>${g.d}</small></div></button>`).join('')+'<p style="font-size:14px;margin-top:8px">両替の「ぼきん」で、やさしみかんも！</p>'+CLOSE);
let cur=null,won=0,gT=0;
const TIPS=['おやつは1日5個まで食べられるよ','みくじで、効きめが2倍のおやつが変わるよ','なでると目をほそめてよろこぶよ','おでかけ先で、のびる性格がちがうよ','同じおやつばかりあげると…？'];
function openGame(id){const g=GAMES.find(g=>g.id===id);cur=g;won=0;close();$('gn').textContent=g.n;$('gs').innerHTML='';$('gl').className='';$('gl').innerHTML=svg(g.s)+`<div class="pop">${g.n}を準備中…</div><p>${R(TIPS)}</p>`;clearTimeout(gT);gT=setTimeout(()=>$('gl').className='off',9000);const f=document.createElement('iframe');window.PAGES?f.srcdoc=window.PAGES[id]:f.src=`games/${id}/index.html`;f.title=g.n;f.allow='autoplay';f.style.cssText='opacity:0;transition:opacity .25s;position:relative';f.onload=()=>{f.style.opacity=1;$('gl').className='off'};$('game').append(f);$('game').hidden=false}
addEventListener('message',e=>{const f=$('game').querySelector('iframe'),d=e.data;if(!f||e.source!==f.contentWindow||!d?.tamago)return;if(d.ready){f.style.opacity=1;$('gl').className='off';return}if(!SNACK[d.k])return;const n=Math.max(0,Math.min(3,d.n|0));if(!n)return;S.bag[d.k]=(S.bag[d.k]||0)+n;won+=n;save();$('gs').innerHTML=svg(d.k)+'×'+S.bag[d.k];toast(`${svg(d.k)}${SNACK[d.k].n} ${n}個 もらった！`)});
$('back').onclick=()=>{$('game').querySelector('iframe')?.remove();$('game').hidden=true;const g=cur;cur=null;if(!won){hud();if(S.stage==='egg')say('1回遊ぶと、おやつがもらえるよ');return}
 if(S.stage==='egg'){const f=!S.played;S.played=true;save();f?after():hud()}else{grant('game',g.id);hud();save()}};

// ---- 操作 ----
const B=$('body');B.addEventListener('pointerdown',e=>{if(busy)return;hold={x:e.clientX,y:e.clientY,d:0};B.setPointerCapture(e.pointerId)});
const pos=e=>{const a=$('app').getBoundingClientRect();return[e.clientX-a.left,e.clientY-a.top]};
B.addEventListener('pointermove',e=>{if(!hold)return;const d=Math.hypot(e.clientX-hold.x,e.clientY-hold.y);hold.x=e.clientX;hold.y=e.clientY;hold.d+=d;if(hold.d>12)rub(d,...pos(e))});
B.addEventListener('pointerup',e=>{if(!hold)return;const q=hold;hold=null;if(q.d<=12)tap(...pos(e));else save()});B.addEventListener('pointercancel',()=>hold=null);
const ACT={t0:()=>{tab=0;hud()},t1:()=>{tab=1;hud()},omi:omikuji,play:playSheet,eat:eatSheet,go:goSheet,next:morning,book,letter,egg:eggSheet,rub:()=>say('たまごを指でなでてね',2200)};
$('panel').onclick=e=>{const a=e.target.closest('[data-a]')?.dataset.a;if(!a||busy)return;tone(520,0,.06,.05);if(ACT[a])return ACT[a]();const w=S.wish[+a.slice(1)];if(w&&!w.ok)({rub:()=>say('からだをなでてね',2000),game:playSheet,eat:eatSheet})[w.k]()};
$('sheet').onclick=e=>{const b=e.target.closest('[data-c]');if(!b){if(e.target===$('sheet')&&(S.name||S.stage==='egg'))close();return}const c=b.dataset.c,k=b.dataset.k;tone(560,0,.06,.05);({close,pick:()=>pick(b),name:()=>$('nm').value=b.textContent,named:()=>{const v=$('nm').value.trim();if(!v){$('nm').focus();return}S.name=v.slice(0,8);save();close();hud();move('hop');mood('smile',1600);chirp(3);say(`${S.name}！ いい名前！`,3000)},feed:()=>feed(k),out:()=>sleep(k),letter,newegg:newEgg,game:()=>openGame(k)})[c]?.()};
$('zk').onclick=()=>{if(!busy){tone(560,0,.06,.05);book()}};
$('set').onclick=()=>{S.sound=!S.sound;hud();save();tone(520)};
const check=()=>{if(S.date===today())return;if(S.sleep)return morning();S.date=today();if(S.stage==='egg'){save();return}S.out=null;S.day++;S.omi=null;S.ate=0;S.rub=0;wishes();save();hud();say('おはよう！',2400);window.dispatchEvent(new Event('asa'));if(due())setTimeout(grow,2600)};
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&S&&$('game').hidden&&!busy)check()});
function start(d){if(S)return;let o=d?.v===1?d:null;if(!o)try{o=JSON.parse(localStorage.getItem(KEY))}catch{}S=o?.v===1?o:fresh();drawPet();hud();check();setInterval(()=>{if(S.stage==='egg'&&steps()&&!hold&&!busy&&$('sheet').hidden)move('wob')},5200);if(S.stage==='egg'){if(!steps()&&!S.warm)setTimeout(()=>say('大きなたまごだ。なでてみよう',3600),500);}else if(!S.name)naming()}
new ResizeObserver(()=>$('app').style.setProperty('--p',$('panel').offsetHeight+'px')).observe($('panel'));
// 選択・長押しメニューを出さない（名前の入力らんは除く）
for(const k of['selectstart','contextmenu','dragstart'])document.addEventListener(k,e=>{if(!e.target.closest?.('input,textarea'))e.preventDefault()});
// 絵がそろうまで読み込み画面を出す。棒は、読み終わった絵の数
const load=f=>new Promise(r=>{const i=new Image;i.onload=i.onerror=()=>i.decode?i.decode().then(r,r):r();i.src=pic(f)});
let saved=null;try{saved=JSON.parse(localStorage.getItem(KEY))}catch{}
const now=saved&&saved.stage!=='egg'?formOf(saved):'',need=now?[saved.sleep?'room_night':'room_day',now,...(saved.sleep?[now+'_night']:[])]:['room_day','egg','egg_warm','glow'];
const rest=['room_day','room_night',now||'hina',(now||'hina')+'_night',...Object.keys(SNACK).map(k=>'snack_'+k),...(now?['glow']:['egg_crack'])].filter(f=>!need.includes(f));let got=0;
const canSave=()=>{try{localStorage.setItem('t','1');localStorage.removeItem('t');return true}catch{return false}};
const boot=d=>{start(d);window.Tama={$,sheet,close,say,toast,tone,fan,chirp,esc,svg,puff,mid,today,hud,mood,move,TEST,canSave,load,KEY,CLOSE,get S(){return S},give(k,n){S.bag[k]=(S.bag[k]||0)+n;save();hud()},get idle(){return!busy&&$('sheet').hidden&&$('game').hidden},set locked(v){locked=v}};window.dispatchEvent(new Event('tama'));if(!canSave())setTimeout(()=>sheet(`<h2 class="pop">記録が残りません</h2><p>この開き方では、とじると<br>たまごが最初にもどってしまいます。<br>もらったリンクから開いてみてね</p>`+CLOSE),900);if(due())setTimeout(()=>{if($('sheet').hidden)grow()},1600);$('load').classList.add('off');setTimeout(()=>$('load').remove(),450);
 // 続きで使う絵とミニゲームは、遊んでいる間に先に読んでおく
 setTimeout(async()=>{for(const f of rest)await load(f);if(!window.PAGES)for(const g of GAMES)for(const f of['index.html','core.js'])await fetch(`games/${g.id}/${f}`).then(r=>r.text()).catch(()=>{})},600)};
Promise.race([Promise.all(need.map(f=>load(f).then(()=>$('lbar').style.width=8+92*++got/need.length+'%'))),wait(8000)]).then(()=>{const hot=window.claude?.hot;if(saved||!hot?.ready)return boot(hot?.data??{});let ok=0;const go=d=>{if(!ok++)boot(d??{})};hot.ready(go);setTimeout(go,500)});
}
