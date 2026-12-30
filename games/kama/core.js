// 紅白かまぼこ合戦のルールと動き（画面に依存しない）。長さは画面の点、y は上がプラス。物理は planck（Box2D）
const PL=globalThis.planck??require('./planck.min.js'),U=40;            // 40点＝1m
const KW=96,KH=25,GV=1450,BASE=46,BW=134,FILL=1.05;                     // かまぼこの大きさ、重さ、台の高さと幅、力がたまる時間
const VX=.38,V0=390,V1=900;                                             // 飛ぶ向き（横/縦）、いちばん弱い・強いときの縦の速さ
const TX=330;                                                           // 台のまん中
const rr=(w,h,r,x0=0)=>{const a=[];for(const[x,y,s]of[[w/2-r,h/2-r,0],[-w/2+r,h/2-r,1],[-w/2+r,-h/2+r,2],[w/2-r,-h/2+r,3]])for(const k of[0,1])a.push(new PL.Vec2((x0+x+r*Math.cos((s+k)*Math.PI/2))/U,(y+r*Math.sin((s+k)*Math.PI/2))/U));return a};
// 積むもの：w幅 h高さ r角の丸み pt点数。だて巻きは角が大きく丸いので、はしにのると転がる
const KIND={kama:{w:KW,h:KH,r:7,pt:100},date:{w:64,h:42,r:14,pt:200},kobu:{w:58,h:24,r:9,pt:150},mochi:{w:78,h:28,r:11,pt:100}};
// soft=やわらかかまぼこ。5つに分けて、ばねでつなぐ
const SEG=5,HZ=4,DR=.14,FLOP=440,FR=2,CALM=14;
function fresh(seed=1,soft=false,only=false){const w=new PL.World({gravity:new PL.Vec2(0,-GV/U)});
 const g=w.createBody();g.createFixture(new PL.Box(60,1,new PL.Vec2(0,-1),0),{friction:.8});
 const b=w.createBody({position:new PL.Vec2(TX/U,(BASE-7)/U)});b.createFixture(new PL.Polygon(rr(BW,14,3)),{friction:.95});
 return{w,g,b,seed,soft,only,t:0,mode:'aim',p:0,hold:false,dir:1,n:0,reds:0,whites:0,sp:0,bag:[],k:'kama',red:true,score:0,combo:0,maxc:0,ps:[],cur:null,hx:92,hy:BASE+4,tx:92,ty:BASE+4,wait:0,why:'',last:null,left:0,rnd:rng(seed)}}
function rng(a){return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// 1枚の [x, y, かたむき]。やわらかいものは、まん中の位置と、全体のかたむき
const px=o=>{const B=o.bs,m=B[B.length>>1];let x=0,y=0;for(const b of B){const p=b.getPosition();x+=p.x;y+=p.y}return[x/B.length*U,y/B.length*U,m.getAngle()]};
const topY=s=>s.ps.reduce((m,o)=>Math.max(m,px(o)[1]+KIND[o.k].h/2),BASE);
const topX=s=>s.ps.length?px(s.ps.at(-1))[0]:TX;
// ヘラを押し下げた分だけ、かまぼこは低い所から飛び出す
const dip=p=>p*30;
const from=s=>[s.hx,s.hy+KIND[s.k].h/2+3-dip(s.p)];
const power=p=>V0+(V1-V0)*p;
// 力 p で投げたときの通り道。空中で半回転して、また平らにもどる
const airT=(vy,h)=>(vy+Math.sqrt(Math.max(0,vy*vy-2*GV*h)))/GV;
const SPIN=-Math.PI/.86;
function press(s){if(s.mode!=='aim')return false;s.hold=true;s.p=0;s.dir=1;return true}
function release(s){if(!s.hold)return null;s.hold=false;const[x,y]=from(s),vy=power(s.p);
 const K=KIND[s.k],soft=s.soft&&(s.k==='kama'||s.k==='mochi'),N=soft?SEG:1,sw=K.w/N,bs=[];
 for(let i=0;i<N;i++){const dx=(i-(N-1)/2)*sw,b=s.w.createBody({type:'dynamic',position:new PL.Vec2((x+dx)/U,y/U),bullet:true,linearVelocity:new PL.Vec2(vy*VX/U,(vy+SPIN*dx-(N>1?FLOP*((dx/K.w*2)**2-.32*(1-1/N/N)/.96):0))/U),angularVelocity:SPIN,angularDamping:.02});
  // 飛び出すとき、はしが遅れてしなる。両はしだけ丸く、間はまっすぐ
  const end=N>1&&i&&i<N-1;b.createFixture(new PL.Polygon(end?rr(sw,K.h,.6):N>1?rr(sw,K.h,5):rr(K.w,K.h,K.r)),{friction:soft?FR:.92,density:1,restitution:0});
  if(i)s.w.createJoint(new PL.WeldJoint({frequencyHz:HZ,dampingRatio:DR},bs[i-1],b,new PL.Vec2((x+dx-sw/2)/U,y/U)));bs.push(b)}
 s.cur={bs,k:s.k,red:s.red,t:0,hit:0,p:s.p};s.last=s.p;s.mode='fly';return s.cur}
const touching=(o,f)=>{for(const b of o.bs)for(let e=b.getContactList();e;e=e.next)if(e.contact.isTouching()&&!o.bs.includes(e.other)){const r=f(e.other,b,e.contact);if(r)return r}return null};
// もち：ふれた相手とくっつく
function stick(s,o){let n=0;touching(o,(q,b,c)=>{if(q===s.g)return;const u=s.ps.find(z=>z.bs.includes(q));if(q!==s.b&&!u)return;if(o.k!=='mochi'&&u?.k!=='mochi')return;const key=[q,b];if((o.st??=[]).some(z=>z[0]===q&&z[1]===b))return;o.st.push(key);
 const m=c.getWorldManifold(null),p=m?.points?.[0]??b.getPosition();s.w.createJoint(new PL.WeldJoint({frequencyHz:12,dampingRatio:.9,collideConnected:true},q,b,new PL.Vec2(p.x,p.y)));n++});return n}
// 1コマ進める。起きたことを配列で返す
function step(s,dt){const ev=[];s.t+=dt;
 if(s.hold){s.p+=s.dir*dt/FILL;if(s.p>=1){s.p=1;s.dir=-1}if(s.p<=0){s.p=0;s.dir=1}}else if(s.mode==='aim')s.p=0;
 const q=1-Math.exp(-dt*7);if(s.mode!=='over'){s.hx+=(s.tx-s.hx)*q;s.hy+=(s.ty-s.hy)*q}
 s.w.step(dt,10,8);
 const c=s.cur;if(c){c.t+=dt;
  if(!c.hit){const q=touching(c,q=>q);if(q){c.hit=s.t;
    // のったら回転と勢いをやわらげる（だて巻きは、いきおいが残って転がる）
    const k=c.k==='date'?.6:.35,j=c.k==='date'?.45:.25;const M=c.bs.reduce((m,b)=>m+b.getLinearVelocity().y,0)/c.bs.length,ax=c.bs[c.bs.length>>1].getAngularVelocity();for(const b of c.bs){if(c.bs.length>1){const v=b.getLinearVelocity();b.setLinearVelocity(new PL.Vec2(v.x,M+(v.y-M)*.4));b.setAngularVelocity(ax);b.setAngularDamping(CALM);b.setLinearDamping(1)}b.setBullet(false);b.setAngularVelocity(b.getAngularVelocity()*j);const v=b.getLinearVelocity();b.setLinearVelocity(new PL.Vec2(v.x*k,v.y*.35))}ev.push({t:'hit',floor:q===s.g})}}
  if(c.hit&&s.mode==='fly'&&s.t-c.hit>.05&&stick(s,c)&&!c.pet){c.pet=1;ev.push({t:'stick'})}}
 if(s.mode==='fly'||s.mode==='aim'){
  // 1枚でも落ちたら終わり
  const drop=s.ps.find(o=>px(o)[1]<o.y-34);let bad=drop?'drop':'';
  if(c){const[x,y]=px(c);if(y<BASE-6||y<topY({ps:s.ps})-120||x>TX+260)bad||='miss'}
  if(bad){s.mode='over';s.why=bad;s.hold=false;ev.push({t:'over',why:bad});return ev}
  if(c?.hit){const all=[...s.ps.slice(-6),c].flatMap(o=>o.bs),still=all.every(b=>b.getLinearVelocity().length()*U<9&&Math.abs(b.getAngularVelocity())<.12);s.wait=still?s.wait+dt:0;
   if(s.wait>.12||s.t-c.hit>1.05){for(const b of c.bs){b.setLinearDamping(s.soft?SDAMP:DAMP);b.setAngularDamping(s.soft?SDAMP:DAMP)}const[x,y,a]=px(c),pr=s.ps.at(-1),bx=pr?px(pr)[0]:TX,off=x-bx,flat=Math.abs(Math.sin(a))<.2,good=flat&&Math.abs(off)<=GOOD;
    s.combo=good?s.combo+1:0;s.maxc=Math.max(s.maxc,s.combo);const gain=KIND[c.k].pt+(good?50*Math.min(s.combo,10):0);s.score+=gain;s.n++;if(c.k==='kama')c.red?s.reds++:s.whites++;
    c.y=y;s.ps.push(c);s.ps.forEach(o=>o.y=Math.min(o.y,px(o)[1]));s.cur=null;s.wait=0;s.mode='aim';ev.push({t:'on',k:c.k,good,gain,off,stand:!flat});next(s)}}}
 return ev}
const GOOD=9,DAMP=1.5,SDAMP=3;
// 塔にあわせてヘラも上がる。6枚目からは、前後にも動く
// only=変わり種なし。5枚目から、ときどき変わり種。続けては来ない。3種類がひとまわりするまで同じものは来ない
function pick(s){if(s.k==='kama')s.red=!s.red;const was=s.k!=='kama';s.k='kama';if(!s.only&&s.n>=4&&!was&&(s.rnd()<.34||s.sp>=4)){s.sp=0;if(!s.bag.length){s.bag=['date','kobu','mochi'];for(let i=2;i;i--){const j=s.rnd()*(i+1)|0;[s.bag[i],s.bag[j]]=[s.bag[j],s.bag[i]]}}s.k=s.bag.pop()}else if(s.n>=4)s.sp++}
function next(s){pick(s);s.ty=BASE+4+Math.max(0,topY(s)-BASE-40);const r=Math.min(30,Math.max(0,s.n-4)*3);s.tx=92+(s.rnd()*2-1)*r}
// ちょうど真上にのる力
function ideal(s,x=topX(s)){let best=[1e9,0];for(let p=0;p<=1.0001;p+=.004){const vy=power(p),H=KIND[s.k].h/2,y=s.hy+H+3-dip(p),h=topY(s)+H-y;if(vy*vy<2*GV*h)continue;const d=Math.abs(s.hx+vy*VX*airT(vy,h)-x);if(d<best[0])best=[d,p]}return best[1]}
if(typeof module!=='undefined')module.exports={KIND,fresh,step,press,release,ideal,px,topY,topX,airT,power,KH,FILL,GV};
