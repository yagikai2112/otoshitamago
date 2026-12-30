// 初夢ひつじランのルールと動き（画面に依存しない）。y は地面からの高さで、上がプラス
const G=1500,JUMP=535,BIG=760,WMAX=10,FW=270,FH=96,PIT=-1e9,PXM=20;
function rng(a){return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// hard=悪夢ラン。最初から速く、難しい配置と悪夢が多く、もこもこは少なめ。左から朝が追いかけてくる
// dawn=朝までの距離（1=遠い、0=追いつかれた）
const fresh=(seed,hard=false)=>({v:1,hard,seed,n:0,x:0,y:0,vy:0,ground:true,hold:false,buf:0,coy:0,wool:hard?3:5,inv:0,hawk:0,ship:0,step:0,dawn:1,
 gen:380,m:0,pass:0,mult:1,turn:0,obs:[],over:false,why:'',nm:null,block:false,nmN:0,nmT:0,cnt:{fuji:0,hawk:0,nasu:0,ship:0,nm:0},t:0});
const base=(x,s)=>s?.hard?325+Math.min(335,x/75):212+Math.min(243,x/72);
const speed=s=>base(s.x,s)*(s.ship>0?1.9:s.hawk>0?1.15:s.nm?.k==='slow'?.3+.45*s.nm.p:1);
// 地面の高さ。穴は PIT
const CRUMB=.4; // 乗ってから崩れるまでの秒数
const crumbAt=(s,x)=>s.obs.find(o=>o.k==='crumb'&&!o.fell&&x>o.x&&x<o.x+o.w);
function land(s,x){for(const o of s.obs){
  if(o.k==='gap'&&x>o.x&&x<o.x+o.w)return crumbAt(s,x)?0:PIT;
  if(o.k==='fuji'&&x>o.x&&x<o.x+FW){const t=(x-o.x)/FW;return t<.55?FH*(t/.55)**1.5:FH*((1-t)/.45)**1.5}}return 0}
const peak=o=>o.x+FW*.55;
const DRAIN=.075;                            // 走るだけで抜けていく毛（1秒あたり）
const level=s=>s.hard?(s.n<4?0:[300,900].filter(m=>s.m>=m).length+2):[150,450,900,1600].filter(m=>s.m>=m).length; // 夢が長くなるほど新しい配置が混ざる
const NM=['test','slow','fall','dark'],NMH=['flip','test','dark','fall','slow'];
// 朝の進み方（1秒あたり）、もこもこ1つで遠ざかる分、ぶつかると近づく分
const DAWN=s=>.045+Math.min(.05,s.t*.0006),FAR=.013,NEAR=.2;
const hopY=(o,t)=>92*Math.abs(Math.sin(t*2.3+o.ph));
const boxOf=(o,t)=>({clock:[20,24,0],mom:[23,46,0],rmom:[23,46,0],wind:[30,30,o.y],lamp:[17,400,42],hop:[18,24,o.k==='hop'?hopY(o,t):0]})[o.k];
const MULT=5,EVERY=5,COST=5;                // 5つよけるごとに眠りが深くなる
// 難しい配置。c は越える場所の中心。次を置き始める位置を返す
function hard(s,q,c,v,R){const o=s.obs,wool=(x,y)=>o.push({k:'wool',x,y});
 // 長押しで浮いたときの軌道
 const glide=(x0,n)=>{for(let i=0;i<n;i++){const t=.14+i*.8/(n-1);wool(x0+v*t,t<.38?JUMP*t-G/2*t*t:92-(t-.38)*132)}};
 if(q===1){o.push({k:'gap',x:c-v*.2,w:v*.92,long:1});glide(c-v*.24,6);return v*1.15}                         // 長い穴
 if(q===2){o.push({k:'hop',x:c+v*.1,ph:R()*3.14});return v*.55}                                          // はねる目覚まし
 if(q===3){const w=v*.5+(v-205)*.22,n=Math.round(w/36);for(let i=0;i<=n;i++)o.push({k:'clock',x:c+w*i/n});glide(c-v*.14,5);return v*1.1} // 目覚ましの列
 if(q===4){const g=v*.36;o.push({k:'gap',x:c-g/2,w:g},{k:'gap',x:c+g/2+v*.52,w:g});wool(c+g/2+v*.26,0);return v*1.45}       // 浮島
 if(q===8){const g=v*.47,w=v*.24;for(let i=0;i<3;i++)o.push({k:'gap',x:c+i*(g+w),w:g});for(let i=0;i<2;i++)wool(c+g+w/2+i*(g+w),0);return v*2.15}      // 小さな浮島の飛び石
 if(q===9){const w=v*.5+(v-205)*.22,n=Math.round(w/36);for(let i=0;i<=n;i++)o.push({k:'clock',x:c+w*i/n});glide(c-v*.14,4);o.push({k:'lamp',x:c+w+v*.3+22});return w+v*.95} // 浮いて越え、すぐ離して降りる
 if(q===10){o.push({k:'gap',x:c-v*.18,w:v*.4},{k:'lamp',x:c+v*.62},{k:'clock',x:c+v*1.2},{k:'lamp',x:c+v*1.72});wool(c+v*.62,0);wool(c+v*1.72,0);return v*2.2} // 短く跳ぶ、をくり返す
 if(q===11){for(let i=0;i<3;i++)o.push({k:'hop',x:c+v*(.1+i*.85),ph:R()*3.14});return v*2.3}                                    // はねる目覚まし3連
 if(q===12||q===13){const g=v*.3,w=v*.66,n=q-11;o.push({k:'gap',x:c-g/2,w:g+n*(w+g),cr:1});for(let i=0;i<n;i++){const X=c+g/2+i*(w+g);o.push({k:'crumb',x:X,w,on:0});wool(X+v*.12,0);wool(X+v*.24,0)}return g+n*(w+g)+v*.45} // 乗ると崩れる足場
 if(q===5){o.push({k:'mom',x:c},{k:'gap',x:c+30+v*.06,w:v*.3});return v*.8}                                                 // お母さんの後ろに穴
 if(q===6){o.push({k:'rmom',x:c+v*.5});return v*.95}                                                                       // 走ってくるお母さん
 o.push({k:'clock',x:c},{k:'wind',x:c+v*.95+20,y:58});for(let i=0;i<4;i++)wool(c+v*(.48+i*.1),0);return v*1.35}            // 跳んだらすぐ伏せる
// 悪夢の始まりと終わり
function nightmare(s,k){const R=rng(s.seed+s.n*31+7),v=base(s.x,s),o=s.obs;s.nm={k,t:0};
 if(k==='test'){let x=s.x+v*1.25;s.nm.d=.8;for(let i=0;i<7;i++){const z=R();
   if(z<.35)o.push({k:'pen',x,y:4});else if(z<.6)o.push({k:'pen',x,y:88});else o.push({k:'clock',x},{k:'pen',x,y:88});x+=v*(.95+R()*.15)}s.nm.end=x}
 if(k==='dark'){let x=s.x+v*1.5;s.nm.r=1;for(let i=0;i<7;i++){const z=R(),c=x;
   if(z<.4)o.push({k:'clock',x:c});else if(z<.65)o.push({k:'mom',x:c});else if(z<.85)o.push({k:'gap',x:c-v*.16,w:v*.32});else o.push({k:'wind',x:c+70,y:58});
   if(i%2)o.push({k:'candle',x:c+(z<.85?0:-20),y:z<.85?92:0});x+=v*(1.15+R()*.2)}s.nm.end=x-v*.4}
 // さかさま：天井を走る。動きは同じで、見え方だけが上下逆になる
 if(k==='flip'){let x=s.x+v*2.1;for(let i=0;i<8;i++){const z=R();
   if(z<.32)o.push({k:'clock',x});else if(z<.54)o.push({k:'mom',x});else if(z<.8)o.push({k:'gap',x:x-v*.17,w:v*.34});else o.push({k:'wind',x:x+60,y:58});
   if(z<.8)for(let j=0;j<3;j++){const t=.2+j*.16;o.push({k:'wool',x:x+v*(t-JUMP/G),y:JUMP*t-G/2*t*t})}else for(let j=0;j<3;j++)o.push({k:'wool',x:x-20+j*34,y:0});
   x+=v*(1.0+R()*.2)}s.nm.end=x-v*.45}
 if(k==='slow')s.nm.p=.4;
 if(k==='fall'){s.nm.x=235;s.nm.it=[];let g=235;for(let i=0;i<9;i++){const t=3+i*.76;g=Math.max(80,Math.min(390,g+(R()<.5?-1:1)*(60+R()*75)));
   for(let a=22;a<460;a+=47)if(Math.abs(a-g)>74&&Math.abs(a-g)<240)s.nm.it.push({k:'clock',x:a,t});s.nm.it.push({k:'wool',x:g,t},{k:'wool',x:g,t:t+.14})}s.nm.end=3+9*.76}}
function wakeNm(s,ev,win){const k=s.nm.k;if(k==='fall'){s.y=170;s.vy=0;s.ground=false;s.hold=false}s.nm=null;s.block=false;s.gen=s.x+base(s.x,s)*(k==='test'?1:1.5);s.buf=0;
 if(win){s.cnt.nm++;s.dawn=Math.min(1,s.dawn+.15);s.inv=Math.max(s.inv,.8)}ev.push({t:'nmend',k,win})}
function gen(s){
 while(s.gen<s.x+1300&&!s.block){
  const L=level(s);
  if(L>0&&s.n-s.nmN>=(s.nmT?s.hard?6:13:3)&&s.n%4!==0){s.nmN=s.n;s.obs.push({k:'nm',x:s.gen+base(s.gen,s)*.5,kind:s.hard?NMH[(s.nmT+++s.seed)%5]:NM[(s.nmT+++s.seed)%4]});s.block=true;break}
  const R=rng(s.seed+s.n++*7919),d=s.hard?Math.min(1,.55+s.gen/16000):Math.min(1,s.gen/9000),o=s.obs;let x=s.gen;const v=base(x,s);
  const wool=(a,h)=>o.push({k:'wool',x:a,y:h});
  // 実際に跳んだときの軌道の上に毛玉を並べる（x0 で高さ y0 から速さ vy で跳ぶ）
  const path=(x0,y0,vy,n,a,b)=>{for(let i=0;i<n;i++){const t=a+(b-a)*i/(n-1);wool(x0+v*t,y0+vy*t-G/2*t*t)}};
  const over=(c,n=3)=>path(c-v*JUMP/G,0,JUMP,n,.16,2*JUMP/G-.16);
  if(s.n%4===0){ // 富士・鷹・なすびは必ずこの順で来る。着地して一息つくまで次は置かない
   const k=['fuji','hawk','nasu'][s.turn++%3];x+=v*.35;
   if(k==='fuji'){o.push({k,x});path(peak({x}),FH,BIG,7,.12,.98);x=peak({x})+v*1.55}
   if(k==='hawk'){o.push({k,x:x+40,y:84});const w=v*1.15;for(let i=0;i<6;i++)wool(x+40+w*(.35+i*.22),138+(i%2?9:-9));x+=40+w*1.6+v*1.1}
   if(k==='nasu'){o.push({k,x:x+20});path(x,28,720,6,.12,.88);x+=v*1.45}
  }else{
   const r=R(),c=x+v*.4,q=L&&R()<(s.hard?.5+L*.08:.3+L*.13)?[1,2,12,9,3,4,6,10,8,5,13,11,7][Math.floor(R()*Math.min(13,1+L*3))]:0; // 浅い夢では先頭の数種だけ
   if(q)x=c+hard(s,q,c,v,R);
   else if(s.n<3||r<.26){o.push({k:'clock',x:c});over(c);x=c+v*.4}
   else if(r<.46){o.push({k:'mom',x:c});over(c);x=c+v*.4}
   else if(r<.66&&s.n>7){const w=v*(.3+.12*d)+R()*20;o.push({k:'gap',x:c-w/2,w});over(c,4);x=c+v*.42}
   else if(r<.82){o.push({k:'wind',x:c+60,y:58});for(let i=0;i<4;i++)wool(x+i*38,0);x=c+v*.45}
   else if(r<.92&&d>.1){o.push({k:'clock',x:c-17},{k:'clock',x:c+17});over(c);x=c+v*.42}
   else{for(let i=0;i<5;i++)wool(x+i*36,0);x+=180}
  }
  s.gen=x+v*(s.hard?.3-.16*d+R()*.16:.42-.2*d+R()*.22)}
 if(s.obs[0]?.x<s.x-700&&(s.obs[0].k!=='nm'||s.obs[0].off))s.obs=s.obs.filter(o=>o.x+(o.w||0)>s.x-500||o.k==='nm'&&!o.off)}
function press(s){s.hold=true;s.buf=.13}
function release(s){s.hold=false}
function step(s,dt){
 const ev=[];if(s.over)return ev;gen(s);s.t+=dt;
 const px=s.x;s.x+=s.nm?.k==='fall'?0:speed(s)*dt;s.m+=(s.nm?.k==='fall'?base(s.x,s)*dt:s.x-px)/PXM*s.mult;s.wool=Math.max(0,s.wool-DRAIN*(s.hard?1.35:1)*dt);s.buf-=dt;s.coy-=dt;s.inv-=dt;
 let h=land(s,s.x);
 const got=k=>{s.cnt[k]++;const i=['fuji','hawk','nasu'].indexOf(k);
  s.step=s.step===i?i+1:i===0?1:0;ev.push({t:k,step:s.step});
  if(s.step===3){s.step=0;s.ship=4;s.hawk=0;s.cnt.ship++;ev.push({t:'ship'})}};
 const end=k=>{s.over=true;s.why=k;ev.push({t:'over',k})};
 const dodge=(o,near)=>{o.ok=1;if(near)ev.push({t:'near'});s.pass+=near?2:1;const m=Math.min(MULT,1+Math.floor(s.pass/EVERY));if(m>s.mult){s.mult=m;ev.push({t:'deep',m})}};
 const hurt=k=>{if(s.inv>0||s.ship>0)return;s.pass=0;s.mult=1;if(s.wool<1){end(k);return}
  const n=Math.min(COST,s.wool);s.wool-=n;s.dawn-=NEAR;s.inv=1.1;s.hawk=0;ev.push({t:'hurt',k,n})};
 // 朝は、悪夢と宝船の間は止まる
 if(s.hard&&!s.nm&&s.ship<=0&&(s.dawn-=DAWN(s)*dt)<=0){s.dawn=0;end('dawn');return ev}
 const m=s.obs.find(o=>o.k==='nm'&&!o.off);
 if(m&&s.x>=m.x&&s.ship<=0&&s.hawk<=0&&(s.ground||m.kind==='test')){m.off=1;nightmare(s,m.kind);ev.push({t:'nm',k:m.kind})}
 const beat=()=>{wakeNm(s,ev,true);s.pass=s.mult*EVERY-1;dodge({},false)};
 if(s.nm){const n=s.nm;n.t+=dt;
  if(n.k==='flip'){if(s.x>n.end)beat()}
  else if(n.k==='test'){n.d-=.2*dt;if(n.d<=0){wakeNm(s,ev,false);s.inv=0;hurt('test')}else if(s.x>n.end)beat()}
  else if(n.k==='dark'){n.r=Math.max(.35,n.r-.13*dt);if(s.x>n.end)beat()}
  else if(n.k==='slow'){if(s.buf>0){n.p+=.075;s.buf=0;ev.push({t:'mash'})}if(n.t>1)n.p-=.25*dt;if(n.p>=1)beat();else if(n.p<=0||n.t>8){wakeNm(s,ev,false);s.inv=0;hurt('slow')}}
  else{n.x=Math.max(28,Math.min(442,n.x+(s.hold?1:-1)*250*Math.max(0,Math.min(1,(n.t-1.1)/.5))*dt));
   for(const i of n.it){if(i.off)continue;const y=Math.abs(i.t-n.t)*340,x=Math.abs(i.x-n.x);if(i.k==='wool'){if(y<32&&x<34){i.off=1;s.wool=Math.min(WMAX,s.wool+.2);ev.push({t:'wool'})}}else if(y<24&&x<30&&s.inv<=0)hurt('clock')}
   if(s.over)return ev;if(n.t>n.end)beat()}
  if(s.over)return ev;if(s.nm?.k==='fall')return ev}
 if(s.ship>0){s.ship-=dt;const g=Math.max(0,h)+34;s.y+=(g-s.y)*Math.min(1,dt*9);s.vy=0;s.ground=false;s.buf=0;
  if(s.ship<=0&&s.obs.some(o=>o.k==='gap'&&o.x+o.w>s.x-20&&o.x<s.x+base(s.x,s)*1.4))s.ship=.05; // 穴の上では降ろさない
  if(s.ship<=0){s.inv=1.6;s.vy=560;ev.push({t:'shipend'})}}
 else if(s.hawk>0){s.hawk-=dt;s.y+=(138-s.y)*Math.min(1,dt*5);s.vy=0;
  if(s.buf>0&&s.hawk<1.2||s.hawk<=0){s.hawk=0;s.buf=0;s.vy=330;ev.push({t:'drop'})}}
 else{
  if(s.ground){if(h===PIT)s.ground=false,s.coy=.09,s.vy=0;else s.y=h}
  if(s.buf>0&&(s.ground||s.coy>0)){const f=s.obs.find(o=>o.k==='fuji'&&!o.used&&Math.abs(peak(o)-s.x)<46);
   s.buf=0;s.coy=0;s.ground=false;s.vy=f?BIG:JUMP;if(f){f.used=1;got('fuji')}else ev.push({t:'jump'})}
  if(!s.ground){s.vy-=G*dt;if(s.hold){const f=-(165-9*s.wool);if(s.vy<f)s.vy=f}s.y+=s.vy*dt;
   if(h!==PIT&&s.vy<=0&&s.y<=h&&s.y>h-34){s.y=h;s.vy=0;s.ground=true;ev.push({t:'land'})}
   else if(s.y<-130)end('fall')}}
 for(const o of s.obs){
  if(o.off)continue;
  if(o.k==='crumb'){if(!o.fell){if(s.ground&&s.x>o.x&&s.x<o.x+o.w&&!o.on){o.on=1e-6;ev.push({t:'crack'})}if(o.on&&(o.on+=dt)>CRUMB){o.fell=s.t;ev.push({t:'crumble'})}}continue}
  if(o.k==='gap'){if(!o.ok&&s.x>o.x+o.w+12&&s.y>-5)dodge(o,false);continue}
  if(o.k==='wind'&&o.x<s.x+430)o.x-=55*dt;
  if(o.k==='rmom'&&o.x<s.x+430)o.x-=75*dt;
  const dx=Math.abs(o.x-s.x);if(o.k==='fuji'||o.k==='nm'||dx>90)continue;
  if(o.k==='candle'){if(dx<32&&Math.abs(o.y-s.y)<40){o.off=1;if(s.nm)s.nm.r=1;ev.push({t:'candle'})}continue}
  if(o.k==='pen'){if(dx<30&&Math.abs(o.y-s.y)<34){o.off=1;if(s.nm?.k==='test')s.nm.d=Math.min(1,s.nm.d+.25);ev.push({t:'pen'})}continue}
  if(o.k==='wool'){if(dx<(s.ship>0?60:27)&&(s.ship>0||Math.abs(o.y-s.y)<32)){o.off=1;s.dawn=Math.min(1,s.dawn+FAR);s.wool=Math.min(WMAX,s.wool+.22-.12*Math.min(1,s.x/20000));ev.push({t:'wool',o})}}
  else if(o.k==='hawk'){if(s.ship<=0&&!s.hawk&&dx<26&&s.y+34>o.y-14&&s.y<o.y+26){o.off=1;s.hawk=1.6;s.ground=false;s.buf=0;got('hawk')}}
  else if(o.k==='nasu'){if(s.ship<=0&&s.hawk<=0&&dx<27&&s.y<30){s.vy=720;s.y=Math.max(s.y,28);s.ground=false;s.buf=0;o.off=1;o.sq=s.t;got('nasu')}}
  else{const b=boxOf(o,s.t);
   if(s.x-o.x>b[0]&&!o.ok&&!o.hit)dodge(o,!['wind','hop','lamp'].includes(o.k)&&o.gap<15);
   if(dx<b[0]+3&&s.ship<=0)o.gap=Math.min(o.gap??999,s.y-b[1]);
   if(dx<b[0]&&s.y<b[2]+b[1]&&s.y+26>b[2]){if(s.ship>0){o.off=1;ev.push({t:'smash',o});dodge(o,false)}else{o.hit=1;hurt(o.k)}}}}
 return ev}
const meters=s=>Math.floor(s.m);
if(typeof module!=='undefined')module.exports={hard,base,level,nightmare,boxOf,fresh,step,press,release,land,meters,speed,PIT};
