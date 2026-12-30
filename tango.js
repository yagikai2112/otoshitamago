// たんごもち：教科書の写真の大事な所を、指でなぞってもちでかくして覚える。文字の単語カードも作れる
// 写真はこのスマホの IndexedDB 'tamago-tango' に、カードは tools.js の記録（tan）に残す
window.TANGO={icon:'<svg viewBox="0 0 64 64" aria-hidden="true"><g stroke="#7a5442" stroke-width="2.500" stroke-linejoin="round" stroke-linecap="round"><rect x="9" y="7" width="46" height="50" rx="5" fill="#fffaf0"/><path d="M17 18h12M17 48h20M46 18h1" fill="none" stroke="#c7a878"/><rect x="27" y="11" width="22" height="13" rx="6" fill="#fff" /><path d="M14 40c0-9 7-12 18-12s18 3 18 12c0 3-6 4-18 4s-18-1-18-4Z" fill="#fff"/><path d="M26 36q2-2 4 0M36 36q2-2 4 0M31 39q2 2 4 0" fill="none" stroke-width="2"/></g><path d="M41 48h7" stroke="#d8412f" stroke-width="3.500" stroke-linecap="round"/></svg>'};
addEventListener('tama',()=>{
const T=window.Tama,{$,sheet,toast,tone,fan,esc,CLOSE,svg}=T,X=T.box,{A,head,keep,uid,ymd}=X;
// ---- 写真をしまう場所 ----
const db=()=>new Promise((r,j)=>{const q=indexedDB.open('tamago-tango',1);q.onupgradeneeded=()=>{q.result.createObjectStore('meta',{keyPath:'id'});q.result.createObjectStore('img',{keyPath:'id'})};q.onsuccess=()=>r(q.result);q.onerror=()=>j(q.error)});
const tx=async(names,mode,f)=>{const d=await db();return new Promise((r,j)=>{const t=d.transaction(names,mode),q=f(...names.map(n=>t.objectStore(n)));t.oncomplete=()=>{d.close();r(q?.result)};t.onerror=t.onabort=()=>{d.close();j(t.error)}})};
const metas=()=>tx(['meta'],'readonly',m=>m.getAll()).then(a=>a.sort((x,y)=>y.id-x.id)),putMeta=m=>tx(['meta'],'readwrite',s=>s.put(m));
let tab=0;
// もち1つ = [左, 上, 幅, 高さ, おぼえた, 1, かたむき(ラジアン), つながりの番号]。かたむきは、まん中を軸に回す
// つながりの番号が同じもちは、2行以上にわたる1つの答えとして、いっしょに開く
const units=L=>{const g=new Map,o=[];for(const m of L){if(m[7]&&g.has(m[7])){g.get(m[7]).push(m);continue}const u=[m];if(m[7])g.set(m[7],u);o.push(u)}return o},mate=m=>m[7]?P.m.m.filter(x=>x[7]===m[7]):[m];
const seg=()=>`<div class="seg" style="margin-bottom:10px"><button data-t="tango" data-k="0" class="${tab?'':'on'}">写真</button><button data-t="tango" data-k="1" class="${tab?'on':''}">ことば</button></div>`;
async function main(b){if(b?.dataset.k)tab=+b.dataset.k;if(tab)return words();let L;try{L=await metas()}catch{return sheet(head('たんごもち')+seg()+'<p>この開き方では、写真をしまえません。<br>「ことば」は使えるよ</p>'+CLOSE)}
 sheet(head('たんごもち')+seg()+`<label class="big" style="display:grid;place-items:center;margin-bottom:10px;cursor:pointer"><input type="file" accept="image/*" id="tf" style="position:absolute;opacity:0;width:1px;height:1px">＋ 教科書やノートの写真</label>${L.length?`<div class="ph">${L.map(m=>`<button data-t="tsee" data-k="${m.id}"><div class="im2"></div><span class="tx">${esc(m.n)}</span><small>もち${units(m.m).length}こ・おぼえた${units(m.m).filter(u=>u[0][4]).length}</small></button>`).join('')}</div>`:'<p>覚えたい字を指でなぞると、もちでかくれるよ。<br>もちをおすと、答えが見える！</p>'}<p class="nt">写真は、このスマホの中だけに残ります</p>`+CLOSE);
 $('sh').querySelectorAll('.im2').forEach((e,i)=>e.style.backgroundImage=`url(${L[i].th})`)}
// ---- 写真を読みこむ ----
let P=null;// {m:記録, url, px:画素, mode:'edit'|'see'|'quiz', nw:まだ保存していない}
const shrink=(im,k)=>{const s=Math.min(1,k/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=Math.round(im.naturalWidth*s);c.height=Math.round(im.naturalHeight*s);c.getContext('2d',{willReadFrequently:true}).drawImage(im,0,0,c.width,c.height);return c};
const img=u=>new Promise((r,j)=>{const i=new Image;i.onload=()=>i.naturalWidth?r(i):j();i.onerror=j;i.src=u});
async function take(f){toast('写真を読んでいるよ…',9000);let u;try{u=URL.createObjectURL(f);const im=await img(u),c=shrink(im,1600),t=shrink(im,320),bl=await new Promise(r=>c.toBlob(r,'image/jpeg',.82));if(!bl)throw 0;const px=c.getContext('2d').getImageData(0,0,c.width,c.height).data,n=new Date;
  const m={id:Date.now(),n:`${n.getMonth()+1}月${n.getDate()}日の写真`,w:c.width,h:c.height,th:t.toDataURL('image/jpeg',.7),m:[]};view({m,url:URL.createObjectURL(bl),buf:await bl.arrayBuffer(),px,nw:true},'edit');toast('かくしたい字を、指でなぞってね',2600)}catch{toast('この写真は開けませんでした',2600)}finally{if(u)URL.revokeObjectURL(u)}}
async function see(id,mode='see'){try{const m=(await metas()).find(m=>m.id==id),d=await tx(['img'],'readonly',s=>s.get(+id));view({m,url:URL.createObjectURL(new Blob([d.buf],{type:'image/jpeg'}))},mode)}catch{toast('写真が見つかりませんでした')}}
// ---- 写真の画面（2本指で大きく、1本指で動かす）----
// sel = 調整中のもち、link = つなげる相手をえらんでいる、join = 次になぞる行を、直前のもちにつなげる
let z=1,ox=0,oy=0,fit=1,tool='add',sel=null,link=false,join=false,lastM=null,open=new Set,Q=null;
function view(p,mode){shut();P=p;P.mode=mode;P.un=[];open=new Set;tool='add';sel=lastM=null;link=join=false;const e=document.createElement('div');e.id='tan';e.setAttribute('role','dialog');e.innerHTML='<header></header><div id="tv"><div id="ts"></div></div><footer></footer>';$('app').append(e);const s=$('ts');s.style.width=P.m.w+'px';s.style.height=P.m.h+'px';s.style.backgroundImage=`url(${P.url})`;hdr();foot();whole();draw();bind($('tv'));e.addEventListener('click',ev=>{const b=ev.target.closest('[data-x]');if(b)XA[b.dataset.x](b)})}
function shut(){if(!$('tan'))return;$('tan').remove();if(P)URL.revokeObjectURL(P.url);P=Q=null}
function hdr(){const h=$('tan').querySelector('header');h.innerHTML=P.mode==='edit'?`<button data-x="cancel">${P.nw?'やめる':'もどる'}</button><input class="inp" id="tn" maxlength="24" autocomplete="off" aria-label="写真の名前" value="${esc(P.m.n)}"><button data-x="save" style="background:var(--red);color:#fff">できた</button>`:`<button data-x="${P.mode==='quiz'?'stop':'cancel'}">もどる</button><span class="pop">${esc(P.m.n)}</span>${P.mode==='quiz'?'':'<button data-x="edit">なおす</button>'}`}
function foot(){const f=$('tan').querySelector('footer'),on=(a,b)=>a===b?'on':'',n=P.m.m.length;
 if(P.mode==='edit'){const no='disabled style="opacity:.45"',und=`<button data-x="undo" ${P.un.length?'':no}>1つもどす</button>`;
  if(link)f.innerHTML=`<p><b>つなげたいもち</b>を、おしてね（今 ${mate(sel).length}こ）<br>もう一度おすと、はずれるよ</p><div class="g2"><button class="big y" data-x="unlink">ぜんぶほどく</button><button class="big" data-x="linkok">これでOK</button></div>`;
  else if(sel)f.innerHTML=`<p>もちをつかんで動かす／<b>●</b>で長さと角度／<b>■</b>で太さ</p><div class="seg"><button data-x="thin">細く</button><button data-x="fat">太く</button><button data-x="link">${sel[7]?'つながり':'ほかの行とつなげる'}</button></div><div class="g2"><button class="big y" data-x="erase">このもちを消す</button><button class="big" data-x="desel">これでOK</button></div>`;
  else f.innerHTML=`<div class="seg">${[['add','なぞる'],['box','四角でかこむ'],['pan','動かす']].map(([k,t])=>`<button data-x="tool" data-k="${k}" class="${on(tool,k)}">${t}</button>`).join('')}</div><div class="seg">${und}<button data-x="join" class="${join?'on':''}" ${lastM&&P.m.m.includes(lastM)?'':no}>${join?'次の行を、つなげるよ':'答えが次の行に続く'}</button></div><p>${{add:'字にそって指でなぞる（ななめでもOK）',box:'図や何行分かを、ななめに引いてかこむ',pan:'指で写真を動かす'}[tool]}<br>もちをおすと、直したり消したりできるよ</p>${P.nw?'':'<button class="sub" data-x="del" style="color:#a8301f">この写真を消す</button>'}`}
 else if(P.mode==='see')f.innerHTML=n?`<p>もちをおすと、答えが見えるよ</p><div class="g2"><button class="big y" data-x="all">${open.size===n?'ぜんぶかくす':'ぜんぶ見る'}</button><button class="big" data-x="quiz">1つずつ挑戦</button></div>`:'<p>まだもちがないよ。「なおす」で足してね</p>';
 else{const s=Q.i<Q.l.length&&open.has(Q.l[Q.i][0]);f.innerHTML=Q.i>=Q.l.length?'':`<div class="pg" style="margin:0"><i style="width:${Q.i/Q.l.length*100}%"></i></div>${s?'<div class="g2"><button class="big y" data-x="no">まだ</button><button class="big" data-x="yes">おぼえた！</button></div>':'<button class="big" data-x="ans">こたえを見る</button>'}`}
 if($('tv')&&fit)requestAnimationFrame(()=>{if($('tv')&&P)place()})}
const css=m=>`left:${m[0]}px;top:${m[1]}px;width:${m[2]}px;height:${m[3]}px;rotate:${m[6]||0}rad`;
function draw(){const ed=P.mode==='edit',num=new Map;if(ed)for(const u of units(P.m.m))if(u.length>1)num.set(u[0][7],num.size+1);const ms=sel&&link?mate(sel):[];
 $('ts').innerHTML=P.m.m.map(m=>{const c=ed?m===sel||ms.includes(m)?'ed se':'ed':open.has(m)?'op':m[4]?'kin':'';return`<div class="mo ${c}${Q&&Q.l[Q.i]?.includes(m)?' cu':''}" style="${css(m)}">${ed&&num.has(m[7])?`<i>${num.get(m[7])}</i>`:''}</div>`}).join('')+(ed&&sel&&!link?grips(sel).map(([k,x,y])=>`<b class="gp ${k==='h'?'sq':''}" style="left:${x}px;top:${y}px"></b>`).join(''):'')}
// 調整のつまみ：両はし（a, b）と太さ（h）。字にかぶらないように、少し外に出す
const mid=m=>[m[0]+m[2]/2,m[1]+m[3]/2],grips=m=>{const[x,y]=mid(m),c=Math.cos(m[6]||0),s=Math.sin(m[6]||0),L=m[2]/2+17/z,T=m[3]/2+19/z;return[['a',x-c*L,y-s*L],['b',x+c*L,y+s*L],['h',x-s*T,y+c*T]]};
const lay=(m,x,y,w,h,r)=>{m[0]=x-w/2;m[1]=y-h/2;m[2]=w;m[3]=h;m[6]=r},near=([x,y])=>{let r,k=1e9;for(const m of P.m.m){const c=mid(m),d=Math.hypot(c[0]-x,c[1]-y);if(d<k&&d<260/z){k=d;r=(m[6]||0)+(m[3]>m[2]*1.3&&!m[6]?Math.PI/2:0)}}return r};
// たて長のもちは、長いほうを「幅」にそろえてから調整する
const pick=m=>{sel=m;if(m&&m[3]>m[2]){const[x,y]=mid(m);lay(m,x,y,m[3],m[2],(m[6]||0)+Math.PI/2)}};
function grab(p){if(!sel||link)return null;let r=null,k=26/z;for(const[n,x,y]of grips(sel)){const d=Math.hypot(p[0]-x,p[1]-y);if(d<k){k=d;r=n}}if(inside(sel,p,1/z)||k>13/z&&inside(sel,p,8/z))return'm';return r}
// 小さなもちは、調整の間だけ大きく映す。終わったら元の見え方にもどす
let V0=null;const glide=()=>{const e=$('ts');e.style.transition='transform .3s';place();setTimeout(()=>{if($('ts')===e)e.style.transition=''},330)};
function closeup(){if(!sel)return wide();const[w,h]=size(),n=Math.min(fit*7,34/sel[3],w*.6/sel[2]);if(n<z*1.15)return;V0??=[z,ox,oy];const[x,y]=mid(sel);z=n;ox=w/2-x*z;oy=h/2-y*z;glide()}
function wide(){if(!V0)return;[z,ox,oy]=V0;V0=null;glide()}
function adjust(g,p){const m=sel,[x,y]=g.c,[w,h,r]=g.o,dx=p[0]-g.p[0],dy=p[1]-g.p[1],c=Math.cos(r),s=Math.sin(r);if(g.k==='m')lay(m,Math.max(0,Math.min(P.m.w,x+dx)),Math.max(0,Math.min(P.m.h,y+dy)),w,h,r);
 else if(g.k==='h')lay(m,x,y,w,Math.max(7/z,h+2*(-dx*s+dy*c)),r);
 else{const q=g.k==='b'?1:-1,F=[x-q*c*w/2,y-q*s*w/2],E=[x+q*c*w/2+dx,y+q*s*w/2+dy],n=Math.max(10/z,Math.hypot(E[0]-F[0],E[1]-F[1])),a=Math.atan2(q*(E[1]-F[1]),q*(E[0]-F[0]));lay(m,F[0]+q*Math.cos(a)*n/2,F[1]+q*Math.sin(a)*n/2,n,h,a)}draw()}
const size=()=>[$('tv').clientWidth,$('tv').clientHeight];
function whole(){V0=null;const[w,h]=size();fit=Math.min(w/P.m.w,h/P.m.h);z=fit;ox=oy=0;place()}
function place(){const[w,h]=size(),W=P.m.w*z,H=P.m.h*z;ox=W<=w?(w-W)/2:Math.min(0,Math.max(w-W,ox));oy=H<=h?(h-H)/2:Math.min(0,Math.max(h-H,oy));$('ts').style.transform=`translate(${ox}px,${oy}px) scale(${z})`;$('ts').style.setProperty('--b',1.6/z+'px');$('ts').style.setProperty('--s',1/z); if(sel&&P.mode==='edit'){const g=$('ts').querySelectorAll('.gp');grips(sel).forEach(([,x,y],i)=>{if(g[i]){g[i].style.left=x+'px';g[i].style.top=y+'px'}})}}
function zoom(k,x,y){const n=Math.max(fit,Math.min(fit*9,z*k)),r=n/z;ox=x-(x-ox)*r;oy=y-(y-oy)*r;z=n;place()}
function focus(u){const[w,h]=size(),X=[],Y=[];for(const m of u){const[x,y]=mid(m),c=Math.cos(m[6]||0),s=Math.sin(m[6]||0);for(const i of[-1,1])for(const j of[-1,1]){X.push(x+i*m[2]/2*c-j*m[3]/2*s);Y.push(y+i*m[2]/2*s+j*m[3]/2*c)}}const x0=Math.min(...X),x1=Math.max(...X),y0=Math.min(...Y),y1=Math.max(...Y),k=u.length>1?1.7:1;z=Math.max(fit,Math.min(fit*5,w*.42*k/(x1-x0),h*.3*k/(y1-y0)));$('ts').style.transition='transform .35s';ox=w/2-(x0+x1)/2*z;oy=h*.5-(y0+y1)/2*z;place();setTimeout(()=>{if($('ts'))$('ts').style.transition=''},380)}
function bind(v){const p=new Map;let st=null,d0=0,box=null;const at=e=>{const r=v.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]},inn=([x,y])=>[(x-ox)/z,(y-oy)/z];
 const drop=()=>{box?.remove();box=null};
 v.addEventListener('pointerdown',e=>{try{v.setPointerCapture(e.pointerId)}catch{}p.set(e.pointerId,at(e));if(p.size===1){const q=at(e),k=P.mode==='edit'?grab(inn(q)):null;st={a:q,l:q,mv:false,g:k&&{k,p:inn(q),c:mid(sel),o:[sel[2],sel[3],sel[6]||0]}}}else{drop();st=null;const[a,b]=[...p.values()];d0=Math.hypot(a[0]-b[0],a[1]-b[1])}});
 v.addEventListener('pointermove',e=>{if(!p.has(e.pointerId))return;const q=at(e),old=[...p.values()];p.set(e.pointerId,q);
  if(p.size===2){const[a,b]=[...p.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]),m=[(a[0]+b[0])/2,(a[1]+b[1])/2],o=[(old[0][0]+old[1][0])/2,(old[0][1]+old[1][1])/2];ox+=m[0]-o[0];oy+=m[1]-o[1];if(d0)zoom(d/d0,...m);d0=d;return}
  if(!st)return;if(!st.mv&&Math.hypot(q[0]-st.a[0],q[1]-st.a[1])>(st.g?3:8)){st.mv=true;if(st.g)snap()}if(!st.mv)return;if(st.g)return adjust(st.g,inn(q));
  if(P.mode==='edit'&&tool!=='pan'&&!link){if(sel){sel=V0=null;draw();foot()}if(!box){box=document.createElement('div');box.className='mo ed';$('ts').append(box)}box.style.cssText=css(shape(inn(st.a),inn(q),true))}
  else{ox+=q[0]-st.l[0];oy+=q[1]-st.l[1];place()}st.l=q});
 const up=e=>{if(!p.has(e.pointerId))return;const q=at(e);p.delete(e.pointerId);if(p.size||!st){if(!p.size)st=null;return}const s=st;st=null;if(e.type==='pointercancel')return drop();
  if(!s.mv)return tap(inn([(s.a[0]+q[0])/2,(s.a[1]+q[1])/2]));if(s.g)return foot();if(box){drop();stroke(inn(s.a),inn(q))}};v.addEventListener('pointerup',up);v.addEventListener('pointercancel',up);
 v.addEventListener('wheel',e=>{e.preventDefault();zoom(e.deltaY<0?1.15:.87,...at(e))},{passive:false})}
const snap=()=>{P.un.push(P.m.m.map(x=>[...x]));P.un=P.un.slice(-40)};
// なぞったあとをもちにする。行のかたむきと字の高さは、写真を見て合わせる。字がなければ、なぞったとおりの帯にする
const rd=v=>Math.round(v*10)/10,mk=(x,y,w,h,r)=>[rd(x-w/2),rd(y-h/2),rd(w),rd(h),0,1,Math.round(r*1e4)/1e4,0];
function shape(a,b,quick){if(tool==='box'){const x=Math.max(0,Math.min(a[0],b[0])),y=Math.max(0,Math.min(a[1],b[1])),w=Math.min(P.m.w,Math.max(a[0],b[0]))-x,h=Math.min(P.m.h,Math.max(a[1],b[1]))-y;return mk(x+w/2,y+h/2,Math.max(6/z,w),Math.max(6/z,h),0)}
 const c=[(a[0]+b[0])/2,(a[1]+b[1])/2],q=P.px?nazoriR(P.px,P.m.w,P.m.h,a,b,z,near(c),quick):null;return q?mk(q.x,q.y,q.w,q.h,q.r):mk(...c,Math.hypot(b[0]-a[0],b[1]-a[1]),18/z,Math.atan2(b[1]-a[1],b[0]-a[0]))}
const newG=()=>1+Math.max(0,...P.m.m.map(m=>m[7]||0));
function add(m){snap();const L=join&&P.m.m.find(x=>x===lastM);join=false;P.m.m=[...P.m.m,m];if(L){if(!L[7])L[7]=newG();m[7]=L[7];m[4]=L[4];toast('つなげたよ',1200)}lastM=m;tone(500,0,.08,.06,'sine',300);draw();foot()}
function stroke(a,b){const m=shape(a,b);if(m[2]>=4&&m[3]>=3)add(m)}
function inside(m,[x,y],g=0){const[a,b]=mid(m),c=Math.cos(m[6]||0),s=Math.sin(m[6]||0),u=(x-a)*c+(y-b)*s,v=-(x-a)*s+(y-b)*c;return Math.abs(u)<=m[2]/2+g&&Math.abs(v)<=m[3]/2+g}
function hit(p){let r=null,k=1e18;for(const g of[0,9/z]){for(const m of P.m.m)if(inside(m,p,g)&&m[2]*m[3]<k){r=m;k=m[2]*m[3]}if(r)return r}return r}
// 字のない所のもちは作らない。1文字だけなら、おすだけでかくせる
function one([x,y]){if(!P.px)return;let r=near([x,y])||0;while(r>.8)r-=Math.PI/2;while(r<-.8)r+=Math.PI/2;const q=nazori1(P.px,P.m.w,P.m.h,x,y,z,r);if(q)add(mk(q.x,q.y,q.w,q.h,q.r))}
function tap(p){const m=hit(p);if(P.mode==='edit'){if(link){if(m&&m!==sel){snap();const g=sel[7]||(sel[7]=newG());m[7]=m[7]===g?0:g;tone(m[7]?660:330,0,.08,.06,'sine');solo();draw();foot()}return}
  if(m){pick(m===sel?null:m);tone(520,0,.06,.05);draw();foot();return closeup()}if(sel){sel=null;draw();foot();return wide()}if(tool==='add')one(p);return}
 if(!m)return;if(P.mode==='quiz'){if(Q.l[Q.i]?.includes(m)&&!open.has(m))XA.ans();return}flip(m)}
// 1つだけになったつながりは、ほどく
const solo=()=>{for(const u of units(P.m.m))if(u.length===1)u[0][7]=0};
function flip(m){const u=mate(m),o=!open.has(m);for(const x of u)o?open.add(x):open.delete(x);tone(o?420:620,0,.14,.07,'sine',o?840:310);draw();for(const x of u)$('ts').children[P.m.m.indexOf(x)]?.classList.add('pu');foot()}
const store=async()=>{try{if(P.nw){const b=P.buf;await tx(['meta','img'],'readwrite',(m,i)=>{m.put(P.m);i.put({id:P.m.id,buf:b})})}else await putMeta(P.m);return true}catch{toast('しまえませんでした。スマホの空きを見てね',3000);return false}};
const reward=n=>{const U=X.U,t=ymd();if(n<5)return'';if(U.mg.d!==t)U.mg={d:t,n:0};if(U.mg.n>=2)return'';U.mg.n++;keep();T.give('mochi',1);return`<p>${svg('mochi').replace('<svg','<svg style="width:54px;height:54px"')}<br>ごほうびに「もちもち」を1こもらった！</p>`};
const mix=a=>{a=[...a];for(let i=a.length;i>1;){const j=Math.floor(Math.random()*i--);[a[i],a[j]]=[a[j],a[i]]}return a};
function done(ok,n,again,back){sheet(`<h2 class="pop">${ok===n?'ぜんぶおぼえた！':'おつかれさま！'}</h2><div class="bal"><b>${ok} / ${n}</b><small>おぼえた数</small></div>${reward(n)}<p class="nt">「まだ」のものは、次に先に出てくるよ</p><div class="rowb"><button class="sub" data-t="${back[0]}" data-k="${back[1]}">おわる</button><button class="main" data-t="${again[0]}" data-k="${again[1]}">もう1回</button></div>`);fan()}
async function step(ok){const u=Q.l[Q.i];for(const m of u){m[4]=ok?1:0;open.delete(m)}Q.ok+=ok;tone(ok?880:330,0,.12,.07,'sine');Q.i++;if(Q.i>=Q.l.length){const q=Q,id=P.m.id;await store();shut();return done(q.ok,q.l.length,['tquiz',id],['tsee',id])}draw();foot();focus(Q.l[Q.i])}
const fatten=k=>{const[x,y]=mid(sel);snap();lay(sel,x,y,sel[2],Math.max(7/z,sel[3]+k*3/z),sel[6]||0);draw();foot()};
const XA={cancel:()=>{shut();main()},tool:b=>{tool=b.dataset.k;foot()},undo:()=>{if(P.un.length){P.m.m=P.un.pop();sel=null;lastM=P.m.m.at(-1);join=false;draw();foot()}},join:()=>{join=!join;if(join)toast('続きの行を、なぞってね',1500);foot()},desel:()=>{sel=null;draw();foot();wide()},erase:()=>{snap();P.m.m=P.m.m.filter(x=>x!==sel);sel=null;solo();tone(300,0,.08,.06,'sine',500);draw();foot();wide()},thin:()=>fatten(-1),fat:()=>fatten(1),link:()=>{link=true;draw();foot();wide()},linkok:()=>{link=false;solo();sel=null;draw();foot()},unlink:()=>{snap();const g=sel[7];if(g)for(const m of P.m.m)if(m[7]===g)m[7]=0;link=false;sel=null;draw();foot()},
 save:async()=>{P.m.n=$('tn').value.trim().slice(0,24)||'写真';if(!await store())return;delete P.px;delete P.buf;P.nw=false;P.mode='see';sel=null;link=join=false;open=new Set;hdr();foot();draw();requestAnimationFrame(whole);fan()},edit:()=>{P.mode='edit';tool='add';sel=lastM=null;link=join=false;P.un=[];hdr();foot();draw();requestAnimationFrame(whole);const p=P;if(!p.px)img(p.url).then(i=>{const c=shrink(i,1600);if(c.width===p.m.w)p.px=c.getContext('2d').getImageData(0,0,c.width,c.height).data}).catch(()=>{})},
 all:()=>{open=open.size===P.m.m.length?new Set:new Set(P.m.m);draw();foot()},quiz:()=>{{const u=units(P.m.m);Q={l:[...mix(u.filter(u=>!u[0][4])),...mix(u.filter(u=>u[0][4]))],i:0,ok:0}};open=new Set;P.mode='quiz';hdr();foot();draw();requestAnimationFrame(()=>focus(Q.l[0]))},stop:async()=>{await store();Q=null;P.mode='see';open=new Set;hdr();foot();draw();requestAnimationFrame(whole)},ans:()=>flip(Q.l[Q.i][0]),yes:()=>step(1),no:()=>step(0),
 del:()=>{const id=P.m.id,n=P.m.n;shut();sheet(`<h2 class="pop">この写真を消す？</h2><p>「${esc(n)}」ともちが消えます。<br>元にはもどせません</p><div class="rowb"><button class="sub" data-t="tsee" data-k="${id}">やめる</button><button class="main" data-t="tdel" data-k="${id}">消す</button></div>`)}};

// ---- ことばのカード ----
const deck=id=>X.U.tan.find(d=>d.id==id);
function words(){const L=X.U.tan;sheet(head('たんごもち')+seg()+`<button class="big wide" style="width:100%;margin-bottom:10px" data-t="dnew">＋ カードを作る</button>${L.map(d=>`<div class="mm"><button class="ck" data-t="dgo" data-k="${d.id}">${TANGO.icon}<div><span class="tx">${esc(d.n)}</span><small>${d.c.length}まい・おぼえた${d.c.filter(c=>c.ok).length}</small></div></button><button class="mo2" data-t="dedit" data-k="${d.id}" style="width:56px;font-size:14px;color:#7a5a35">なおす</button></div>`).join('')||'<p>「言葉、意味」を1行ずつ書くだけで、<br>まとめて単語カードになるよ</p>'}`+CLOSE)}
// 1行を「言葉」と「意味」に分ける。タブ、読点、カンマ、コロン、＝、なければ最初の空白
const split=l=>{const m=/^([^\t]+?)\s*\t\s*(.+)$/.exec(l)||/^(.+?)\s*(?:[、，,：:=＝→])\s*(.+)$/.exec(l)||/^(.+?)(?:　|\s{2,})\s*(.+)$/.exec(l)||(/^[ -~]+ [^ -~]/.test(l)?/^([ -~]+) +([^ -~].*)$/.exec(l):null)||/^(\S+)\s+(.+)$/.exec(l);return m?{q:m[1].trim().slice(0,80),a:m[2].trim().slice(0,120)}:null};
const parse=s=>s.split(/\r?\n/).map(l=>l.trim()).filter(Boolean).map(l=>split(l)||{bad:l});
let ed=null;
function dform(d){ed=d||null;sheet(head(d?'カードをなおす':'カードを作る','tango')+`<input class="inp" id="dn" maxlength="20" autocomplete="off" placeholder="名前（例 英単語 Lesson 1）" aria-label="カードの名前" value="${esc(d?.n||'')}"><span class="lab">1行に「言葉、意味」</span><textarea class="inp" id="dt" rows="7" placeholder="apple、りんご&#10;平安京、794年に都がうつされた" aria-label="言葉と意味" style="line-height:1.6">${esc((d?.c||[]).map(c=>c.q+(/[、，,：:=＝→]/.test(c.q)?'\t':'、')+c.a).join('\n'))}</textarea><p id="dp" class="nt" aria-live="polite"></p><p class="nt" style="text-align:left">プリントの文字は、iPhoneならカメラの「テキスト認識」、AndroidならGoogleレンズでコピーして、ここにはりつけられるよ</p><div class="rowb">${d?'<button class="sub" data-t="ddel" style="color:#a8301f">消す</button>':''}<button class="main" data-t="dput">できた</button></div>`);prev()}
function prev(){const a=parse($('dt').value),b=a.filter(x=>x.bad);$('dp').innerHTML=a.length?`カード ${a.length-b.length}まい${b.length?`<br><span style="color:#a8301f">意味がない行：${esc(b.slice(0,3).map(x=>x.bad.slice(0,14)).join(' / '))}</span>`:''}`:''}
function dput(){const c=parse($('dt').value).filter(x=>!x.bad).slice(0,500);if(!c.length)return toast('「言葉、意味」を1行書いてね');const o=new Map((ed?.c||[]).map(x=>[x.q+'\t'+x.a,x.ok])),n=$('dn').value.trim().slice(0,20)||'たんご',L=X.U.tan;c.forEach(x=>x.ok=o.get(x.q+'\t'+x.a)||0);if(ed)Object.assign(ed,{n,c});else{if(L.length>=40)return toast('40こまでだよ');L.unshift({id:uid(),n,c})}ed=null;keep();fan();words()}
let C=null,rev=false;
function dgo(id){const d=deck(id);if(!d)return;C={d,l:[...mix(d.c.filter(c=>!c.ok)),...mix(d.c.filter(c=>c.ok))].slice(0,30),i:0,ok:0,s:false};card()}
function card(){const c=C.l[C.i],[a,b]=rev?[c.a,c.q]:[c.q,c.a];sheet(head(esc(C.d.n),'tango')+`<div class="pg"><i style="width:${C.i/C.l.length*100}%"></i></div><button class="fc${C.s?' b':''}" data-t="cflip">${C.s?`<small>${esc(a)}</small><span>${esc(b)}</span>`:`<span>${esc(a)}</span><small>おすと答え</small>`}</button>${C.s?'<div class="g2"><button class="big y" data-t="cno">まだ</button><button class="big" data-t="cyes">おぼえた！</button></div>':`<button class="big" style="width:100%" data-t="cflip">こたえを見る</button><div class="rowb"><button class="sub" data-t="crev">${rev?'言葉 → 意味 にする':'意味 → 言葉 にする'}</button></div>`}`)}
const cstep=ok=>{const c=C.l[C.i];c.ok=ok;C.ok+=ok;keep();tone(ok?880:330,0,.12,.07,'sine');C.i++;C.s=false;C.i<C.l.length?card():done(C.ok,C.l.length,['dgo',C.d.id],['tango',1])};
Object.assign(A,{tango:main,tsee:b=>see(b.dataset.k),tquiz:async b=>{await see(b.dataset.k);if(P?.m.m.length)XA.quiz()},tdel:async b=>{try{await tx(['meta','img'],'readwrite',(m,i)=>{m.delete(+b.dataset.k);i.delete(+b.dataset.k)})}catch{}main()},
 dnew:()=>dform(),dedit:b=>dform(deck(b.dataset.k)),dput,ddel:()=>{const d=ed;sheet(`<h2 class="pop">このカードを消す？</h2><p>「${esc(d.n)}」の${d.c.length}まいが消えます。<br>元にはもどせません</p><div class="rowb"><button class="sub" data-t="tango">やめる</button><button class="main" data-t="ddel2">消す</button></div>`)},ddel2:()=>{X.U.tan=X.U.tan.filter(d=>d!==ed);keep();words()},dgo:b=>dgo(b.dataset.k),cflip:()=>{C.s=!C.s;tone(520,0,.1,.06,'sine',780);card()},crev:()=>{rev=!rev;card()},cyes:()=>cstep(1),cno:()=>cstep(0)});
$('sh').addEventListener('change',e=>{if(e.target.id==='tf'&&e.target.files[0])take(e.target.files[0])});
$('sh').addEventListener('input',e=>{if(e.target.id==='dt')prev()});
addEventListener('resize',()=>{if(P&&P.mode!=='quiz')whole()});
},{once:true});
