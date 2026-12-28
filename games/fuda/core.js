// お札折り職人のルール。紙は 6×3 マス。1マスを4つの三角に分け、その中心（6倍した整数座標）で形を表す
const BW=6,BH=3,C=6;
const tris=(x,y)=>[[6*x+3,6*y+1],[6*x+5,6*y+3],[6*x+3,6*y+5],[6*x+1,6*y+3]];
const K=(x,y)=>(x+600)*2000+(y+600),unK=k=>[Math.floor(k/2000)-600,k%2000-600];
function sheet(){const s=new Set;for(let x=0;x<BW;x++)for(let y=0;y<BH;y++)for(const p of tris(x,y))s.add(K(...p));return s}
// 折り目：d=0 縦(x=c) 1 横(y=c) 2 右下がり斜め(x+y=c) 3 右上がり斜め(x-y=c)。val は線からのずれ
const val=(d,x,y)=>d===0?x:d===1?y:d===2?x+y:x-y;
const refl=(d,c,x,y,u=1)=>d===0?[2*c*u-x,y]:d===1?[x,2*c*u-y]:d===2?[c*u-y,c*u-x]:[y+c*u,x-c*u];
// side=1 なら val>c の側、-1 なら val<c の側を折り返す
function foldSet(s,d,c,side){const o=new Set;let a=0,b=0;for(const k of s){const [x,y]=unK(k),v=val(d,x,y)-c*C;if(v*side>0){o.add(K(...refl(d,c,x,y,C)));a++}else{o.add(k);b++}}return a&&b?o:null}
function range(s,d){let a=1e9,b=-1e9;for(const k of s){const v=val(d,...unK(k));if(v<a)a=v;if(v>b)b=v}return[Math.ceil(a/C),Math.floor(b/C)]}
// 向きと位置をそろえた点の並び（8通りの向き）
const SYM=[(x,y)=>[x,y],(x,y)=>[-x,y],(x,y)=>[x,-y],(x,y)=>[-x,-y],(x,y)=>[y,x],(x,y)=>[-y,x],(x,y)=>[y,-x],(x,y)=>[-y,-x]];
function posed(s,i){const p=[...s].map(k=>SYM[i](...unK(k)));let a=1e9,b=1e9;for(const [x,y] of p){a=Math.min(a,Math.floor(x/6));b=Math.min(b,Math.floor(y/6))}return{p:p.map(([x,y])=>[x-a*6,y-b*6]),a,b}}
// s が t の中に入る置き方をさがす。入れば {i,dx,dy,exact}
function fit(s,t){if(s.size>t.size)return null;const T=posed(t,0),S=new Set(T.p.map(p=>K(...p)));let W=0,H=0;for(const [x,y] of T.p){W=Math.max(W,Math.floor(x/6)+1);H=Math.max(H,Math.floor(y/6)+1)}
 for(let i=0;i<8;i++){const q=posed(s,i);let w=0,h=0;for(const [x,y] of q.p){w=Math.max(w,Math.floor(x/6)+1);h=Math.max(h,Math.floor(y/6)+1)}
  for(let dx=0;dx<=W-w;dx++)for(let dy=0;dy<=H-h;dy++)if(q.p.every(([x,y])=>S.has(K(x+dx*6,y+dy*6))))return{i,dx:dx-q.a+T.a,dy:dy-q.b+T.b,exact:s.size===t.size}}
 return null}
if(typeof module!=='undefined')module.exports={BW,BH,sheet,foldSet,range,posed,fit,K,unK,val,refl,SYM};
