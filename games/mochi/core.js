// もちもの検査のルール（画面に依存しない）
const VW=430,TIME=45,LANES=3,TOP=15,FATMAX=24,ROLL=3.6;
// 本物のもち
const MOCHI={maru:'丸もち',kiri:'切りもち',sakura:'さくらもち',kusa:'草もち',kinako:'きなこもち',mame:'豆もち',gold:'金のもち'};
// まぎらわしい物：[名前, 食べたときの反応, 出始める秒, 起きること, 続く秒]
const FAKE={
 soap:['せっけん','あわあわ…',0,'つるつる すべる！',3],
 eraser:['消しゴム','かみきれない！',0,'色が消えた！',3.2],
 snow:['雪だるま','キーン！',4,'カチコチに凍った！',2.6],
 paper:['トイレの紙','もさもさ…',8,'まんなかが見えない！',3.2],
 cat:['丸まった白猫','シャーッ！',11,'にせものが逃げた！',1.6],
 pillow:['まくら','すやぁ…',14,'ゆ〜っくり…',4],
 hamu:['ハムスターのおしり','もきゅっ！？',17,'おわびに もち3こ！',1.6],
 golf:['ゴルフボール','ガリッ！',20,'ぎゃくむき！',4],
 ena:['シマエナガ','チュリリ！',23,'なかまを呼んだ！',3],
 sheep:['まるまる羊','まだ寝てるのに…',26,'もこもこだらけ！',3.6]};
const isMochi=k=>k in MOCHI;
// ---- ぬきうち検査（むずかしい）：時間は無制限、ハート3つ。とちゅうで命令が変わり、手が止まるとやる気が減る ----
const ORDER={mochi:'もちだけ取れ！',not:'もち以外を取れ！',sakura:'さくらもちだけ！',kusa:'草もちだけ！',kinako:'きなこもちだけ！',mame:'豆もちだけ！'};
const CYC=20,WARN=3,LEN=8,GRACE=.4,HALT=1.7,TIP=1.4; // 20秒ごとに、3秒前から予告して8秒間だけ命令が変わる。変わる時は、流れがHALT秒止まる
// みかんと金のもちは、どの命令でも取っていい
const good=(o,k)=>k==='gold'||k==='mikan'||(o==='mochi'?isMochi(k):o==='not'?!isMochi(k):k===o);
const right=(s,k)=>!s.hard||good(s.ord,k)||s.gr>0&&good(s.was,k);
function setOrd(s,o){s.was=s.ord;s.ord=o;s.gr=GRACE;s.halt=HALT;s.tip=TIP;s.fx=null;s.stun=0;s.end=s.t+LEN;s.next2=null;s.clean=true;s.did=0;return{t:'order',o}}
function rules(s,dt){const ev=[];s.gr=Math.max(0,s.gr-dt);const free=s.roll<=0&&s.wait<=0;
 const ph=s.t<8?0:(s.t-8)%CYC<WARN?1:(s.t-8)%CYC<WARN+LEN?2:0;
 if(ph===1&&!s.next2&&free){const p=['not','sakura','kusa','kinako','mame'].filter(k=>k!==s.lastO);s.at=s.t+WARN;s.next2=s.t<20&&!s.lastO?'not':p[Math.floor(s.R()*p.length)];s.lastO=s.next2;ev.push({t:'warn',o:s.next2})}
 if(ph===2&&s.next2&&free)ev.push(setOrd(s,s.next2));
 if((ph===0||!free)&&s.ord!=='mochi'){ev.push(setOrd(s,'mochi')); // 命令の間に1回もまちがえなければ、ハートが1つもどる
  if(s.clean&&s.did>=3){s.score+=200;const up=s.life<3;if(up)s.life++;ev.push({t:'clear',up})}}if(!free){s.next2=null;s.halt=0}
 if(free){s.pace-=dt/Math.max(4.5,9-s.t*.045);if(s.pace<=0){s.pace=1;ev.push(...lose(s,'slow'))}}
 return ev}
function lose(s,why){s.life--;s.clean=false;const ev=[{t:'life',why,n:s.life}];if(s.life<=0){s.over=true;ev.push({t:'over'})}return ev}
const fresh=(R=Math.random,hard=false)=>({hard,life:3,pace:1,ord:'mochi',was:'mochi',gr:0,halt:0,tip:0,at:0,end:0,next2:null,lastO:'',clean:true,did:0,t:0,R,items:[],id:0,next:[0,45,85],stack:[],score:0,combo:0,eaten:0,best:0,made:0,wrong:{},fat:0,wait:0,roll:0,rolls:0,stun:0,mikan:3.5,fx:null,over:false});
const on=(s,k)=>s.fx?.k===k;
const dir=(s,l)=>(l%2?-1:1)*(on(s,'golf')?-1:1);
const speed=s=>(s.hard?112+s.t*1.2+Math.max(0,s.t-60)*1.6:96+s.t*2.1)*(s.halt>0||on(s,'snow')?0:on(s,'pillow')?.42:on(s,'soap')?1.9:1)*(s.roll>0?1.15:1);
const scan=s=>s.hard?s.t>18&&(s.t-18)%CYC<5&&s.ord==='mochi'&&!s.next2&&!s.halt&&!s.tip:s.t>24&&s.t<43&&(s.t-24)%8<5;          // 影しか見えない検査機が動いているか
// 転がるひなの位置
function ball(s){const p=(1-s.roll/ROLL)*LANES,l=Math.min(LANES-1,Math.floor(p)),f=p-l;return{l,x:l%2?-50+f*(VW+100):VW+50-f*(VW+100)}}
function kind(s){const R=s.R;
 if(s.roll>0||s.wait>0)return R()<.07?'gold':Object.keys(MOCHI)[Math.floor(R()*6)];
 if(s.mikan<=0){s.mikan=4.6+R()*1.4;return'mikan'}
 if(on(s,'ena')&&R()<.6)return'ena';
 // 命令の間は、取っていい物が足りなくならないようにまぜる
 {const o=s.next2||s.ord;if(s.hard&&o!=='mochi'&&o!=='not'){const x=R();if(x<.36)return o;if(x<.7){const p=['maru','kiri','sakura','mame','kusa','kinako'].filter(k=>k!==o);return p[Math.floor(R()*p.length)]}}}
 if(R()<.56){const p=s.t<8?['maru','maru','kiri']:s.t<18?['maru','maru','kiri','sakura','mame']:['maru','kiri','sakura','mame','kusa','kinako'];return R()<.035?'gold':p[Math.floor(R()*p.length)]}
 const f=Object.keys(FAKE).filter(k=>s.t>=FAKE[k][2]),n=f.slice(-3);return R()<.5?n[Math.floor(R()*n.length)]:f[Math.floor(R()*f.length)]}
function add(s,k){s.did++;const pt=k==='gold'?50:10;s.pace=Math.min(1,s.pace+.16);s.combo++;s.score+=pt;const full=s.stack.length>=TOP;if(full){s.eaten++;s.fat++}else s.stack.push(k);return{t:'mochi',k,pt,full,n:s.stack.length}}
function step(s,dt){const ev=[];if(s.over)return ev;if(s.halt>0){s.halt=Math.max(0,s.halt-dt);return ev}s.tip=Math.max(0,s.tip-dt);s.t+=dt;if(s.roll<=0&&s.wait<=0)s.mikan-=dt;s.stun=Math.max(0,s.stun-dt);
 if(s.fx&&(s.fx.t-=dt)<=0)s.fx=null;
 if(s.wait>0&&(s.wait-=dt)<=0){s.roll=ROLL;s.rolls++;s.fx=null;ev.push({t:'roll'})}
 if(s.hard){ev.push(...rules(s,dt));if(s.over)return ev}
 const v=speed(s);
 for(let l=0;l<LANES;l++)if((s.next[l]-=v*dt)<=0){s.items.push({id:s.id++,k:kind(s),l,x:dir(s,l)>0?-40:VW+40,a:s.R()*6});s.next[l]=s.roll>0||s.wait>0?66:82+s.R()*34}
 for(const i of s.items)i.x+=dir(s,i.l)*v*(i.l===1?1.08:1)*dt;
 s.items=s.items.filter(i=>i.x>-60&&i.x<VW+60);
 if(s.roll>0){const b=ball(s);for(const i of s.items.filter(i=>i.l===b.l&&Math.abs(i.x-b.x)<46)){s.items=s.items.filter(q=>q!==i);if(isMochi(i.k))ev.push({...add(s,i.k),t:'scoop',i});else if(i.k!=='mikan')ev.push({t:'kick',i})}
  if((s.roll-=dt)<=0){s.fat=0;s.mikan=Math.min(s.mikan,1);ev.push({t:'rollend'})}}
 if(!s.hard&&s.t>=TIME){s.over=true;ev.push({t:'over'})}
 return ev}
// 物を取ったとき
function take(s,i){if(s.over||s.stun>0||s.halt>0||!s.items.includes(i))return null;s.items=s.items.filter(q=>q!==i);const k=i.k;
 const okay=k==='mikan'||right(s,k);
 if(isMochi(k)&&okay)return add(s,k);
 // もち以外を取る命令のとき：没収して20点
 if(s.hard&&okay&&k!=='mikan'){s.did++;s.combo++;s.score+=20;s.pace=Math.min(1,s.pace+.16);return{t:'seize',k,pt:20}}
 if(k==='mikan'){s.pace=Math.min(1,s.pace+.2);const n=s.stack.length;if(!n){s.score+=10;return{t:'solo',pt:10}}
  const pt=n*n*10;s.score+=pt;s.eaten+=n;s.made++;s.best=Math.max(s.best,n);const st=s.stack;s.stack=[];s.fat+=n;const round=s.fat>=FATMAX&&s.roll<=0&&(s.hard||TIME-s.t>5.2);if(round)s.wait=1.3;
  return{t:'kagami',n,pt,st,round}}
 // まちがい：上半分が崩れて、物ごとに変なことが起きる
 const n=s.stack.length,lost=s.stack.splice(Math.floor(n/2));s.combo=0;s.stun=.6;s.wrong[k]=(s.wrong[k]||0)+1;let gone=[];const more=s.hard?lose(s,'wrong'):[];if(isMochi(k))return{t:'wrong',k,lost,at:n-lost.length,gone,more};
 if(s.roll<=0&&s.wait<=0){s.fx={k,t:FAKE[k][4]};
  if(k==='cat'){gone=s.items.filter(q=>!isMochi(q.k)&&q.k!=='mikan');s.items=s.items.filter(q=>!gone.includes(q))}
  if(k==='hamu')for(let j=0;j<3;j++)if(s.stack.length<TOP)s.stack.push('maru')}
 return{t:'wrong',k,lost,at:n-lost.length,gone,more}}
if(typeof module!=='undefined')module.exports={ORDER,right,fresh,step,take,isMochi,TIME,FAKE,MOCHI,scan,VW};
