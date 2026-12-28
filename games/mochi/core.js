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
const fresh=(R=Math.random)=>({t:0,R,items:[],id:0,next:[0,45,85],stack:[],score:0,combo:0,eaten:0,best:0,made:0,wrong:{},fat:0,wait:0,roll:0,rolls:0,stun:0,mikan:3.5,fx:null,over:false});
const on=(s,k)=>s.fx?.k===k;
const dir=(s,l)=>(l%2?-1:1)*(on(s,'golf')?-1:1);
const speed=s=>(96+s.t*2.1)*(on(s,'snow')?0:on(s,'pillow')?.42:on(s,'soap')?1.9:1)*(s.roll>0?1.15:1);
const scan=s=>s.t>24&&s.t<43&&(s.t-24)%8<5;          // 影しか見えない検査機が動いているか
// 転がるひなの位置
function ball(s){const p=(1-s.roll/ROLL)*LANES,l=Math.min(LANES-1,Math.floor(p)),f=p-l;return{l,x:l%2?-50+f*(VW+100):VW+50-f*(VW+100)}}
function kind(s){const R=s.R;
 if(s.roll>0||s.wait>0)return R()<.07?'gold':Object.keys(MOCHI)[Math.floor(R()*6)];
 if(s.mikan<=0){s.mikan=4.6+R()*1.4;return'mikan'}
 if(on(s,'ena')&&R()<.6)return'ena';
 if(R()<.56){const p=s.t<8?['maru','maru','kiri']:s.t<18?['maru','maru','kiri','sakura','mame']:['maru','kiri','sakura','mame','kusa','kinako'];return R()<.035?'gold':p[Math.floor(R()*p.length)]}
 const f=Object.keys(FAKE).filter(k=>s.t>=FAKE[k][2]),n=f.slice(-3);return R()<.5?n[Math.floor(R()*n.length)]:f[Math.floor(R()*f.length)]}
function add(s,k){const pt=k==='gold'?50:10;s.combo++;s.score+=pt;const full=s.stack.length>=TOP;if(full){s.eaten++;s.fat++}else s.stack.push(k);return{t:'mochi',k,pt,full,n:s.stack.length}}
function step(s,dt){const ev=[];if(s.over)return ev;s.t+=dt;if(s.roll<=0&&s.wait<=0)s.mikan-=dt;s.stun=Math.max(0,s.stun-dt);
 if(s.fx&&(s.fx.t-=dt)<=0)s.fx=null;
 if(s.wait>0&&(s.wait-=dt)<=0){s.roll=ROLL;s.rolls++;s.fx=null;ev.push({t:'roll'})}
 const v=speed(s);
 for(let l=0;l<LANES;l++)if((s.next[l]-=v*dt)<=0){s.items.push({id:s.id++,k:kind(s),l,x:dir(s,l)>0?-40:VW+40,a:s.R()*6});s.next[l]=s.roll>0||s.wait>0?66:82+s.R()*34}
 for(const i of s.items)i.x+=dir(s,i.l)*v*(i.l===1?1.08:1)*dt;
 s.items=s.items.filter(i=>i.x>-60&&i.x<VW+60);
 if(s.roll>0){const b=ball(s);for(const i of s.items.filter(i=>i.l===b.l&&Math.abs(i.x-b.x)<46)){s.items=s.items.filter(q=>q!==i);if(isMochi(i.k))ev.push({...add(s,i.k),t:'scoop',i});else if(i.k!=='mikan')ev.push({t:'kick',i})}
  if((s.roll-=dt)<=0){s.fat=0;s.mikan=Math.min(s.mikan,1);ev.push({t:'rollend'})}}
 if(s.t>=TIME){s.over=true;ev.push({t:'over'})}
 return ev}
// 物を取ったとき
function take(s,i){if(s.over||s.stun>0||!s.items.includes(i))return null;s.items=s.items.filter(q=>q!==i);const k=i.k;
 if(isMochi(k))return add(s,k);
 if(k==='mikan'){const n=s.stack.length;if(!n){s.score+=10;return{t:'solo',pt:10}}
  const pt=n*n*10;s.score+=pt;s.eaten+=n;s.made++;s.best=Math.max(s.best,n);const st=s.stack;s.stack=[];s.fat+=n;const round=s.fat>=FATMAX&&s.roll<=0&&TIME-s.t>5.2;if(round)s.wait=1.3;
  return{t:'kagami',n,pt,st,round}}
 // まちがい：上半分が崩れて、物ごとに変なことが起きる
 const n=s.stack.length,lost=s.stack.splice(Math.floor(n/2));s.combo=0;s.stun=.6;s.wrong[k]=(s.wrong[k]||0)+1;let gone=[];
 if(s.roll<=0&&s.wait<=0){s.fx={k,t:FAKE[k][4]};
  if(k==='cat'){gone=s.items.filter(q=>!isMochi(q.k)&&q.k!=='mikan');s.items=s.items.filter(q=>!gone.includes(q))}
  if(k==='hamu')for(let j=0;j<3;j++)if(s.stack.length<TOP)s.stack.push('maru')}
 return{t:'wrong',k,lost,at:n-lost.length,gone}}
if(typeof module!=='undefined')module.exports={fresh,step,take,isMochi,TIME,FAKE,MOCHI,scan,VW};
