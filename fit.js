// たんごもち：指でなぞった線 a→b を、その行の字の高さに合わせた四角 [x,y,w,h] にする。字がなければ null
// d: RGBA の並び、R: 線からどこまで離れた字を見るか（画素）
// one が true なら、a と b の真ん中にある1文字だけを返す
function nazori(d,W,H,a,b,R,one){
 const V=Math.abs(a[1]-b[1])>Math.abs(a[0]-b[0]),L=V?H:W,C=V?W:H,k=V?1:0;// 縦書きは、縦と横を入れかえて同じ計算をする
 let s=Math.max(0,Math.floor(Math.min(a[k],b[k]))),e=Math.min(L-1,Math.ceil(Math.max(a[k],b[k])));if(e-s<3)return null;
 const m=(a[1-k]+b[1-k])/2,c0=Math.max(0,Math.floor(m-R)),c1=Math.min(C-1,Math.ceil(m+R)),n=c1-c0+1;if(n<5)return null;
 // 紙の色より暗いか、色のついた点を「字」とみなす。紙の色は場所ごとに調べる
 const x0=Math.max(0,s-Math.ceil(R)),x1=Math.min(L-1,e+Math.ceil(R)),len=x1-x0+1,at=(u,v)=>(V?u*W+v:v*W+u)*4,B=40,pap=[];
 for(let u=x0;u<=x1;u+=B){const q=[[],[],[]];for(let i=u;i<Math.min(x1+1,u+B);i+=2)for(let v=c0;v<=c1;v+=2){const p=at(i,v);for(let c=0;c<3;c++)q[c].push(d[p+c])}pap.push(q.map(l=>Math.max(30,l.sort((x,y)=>x-y)[Math.floor(l.length*.85)])))}
 const ink=new Uint8Array(len*n);for(let i=0;i<len;i++){const w=pap[Math.floor(i/B)];for(let j=0;j<n;j++){const p=at(x0+i,c0+j);if(Math.min(d[p]/w[0],d[p+1]/w[1],d[p+2]/w[2])<.68)ink[i*n+j]=1}}
 // 行の高さ：なぞった範囲で、字の点が多い所のかたまりをさがす
 const row=new Float32Array(n);for(let i=s-x0;i<=e-x0;i++)for(let j=0;j<n;j++)row[j]+=ink[i*n+j];
 const mx=Math.max(...row),lo=Math.max(1.5,mx*.09);if(mx<3)return null;let runs=[];for(let j=0;j<n;j++)if(row[j]>=lo){const r=runs.at(-1);if(r&&j-r[1]<=2)r[1]=j;else runs.push([j,j])}
 const o=m-c0,dist=r=>o<r[0]?r[0]-o:o>r[1]?o-r[1]:0;runs=runs.filter(r=>r[1]-r[0]>=2);if(!runs.length)return null;let r=runs.reduce((x,y)=>dist(y)<dist(x)?y:x);
 // 「二」のように、すき間のある字だけをなぞったとき
 for(const q of runs){if(q===r)continue;const g=q[0]>r[1]?q[0]-r[1]:r[0]-q[1],t=Math.max(q[1],r[1])-Math.min(q[0],r[0]);if(g<=(r[1]-r[0]+q[1]-q[0])*.35&&t<=Math.max(r[1]-r[0],q[1]-q[0])*1.6)r=[Math.min(r[0],q[0]),Math.max(r[1],q[1])]}
 const h=r[1]-r[0]+1;if(h>=n-1)return null;
 // はしが字の途中なら、いちばん近い字の切れ目まで動かす
 const col=i=>{if(i<0||i>=len)return 0;let t=0;for(let j=r[0];j<=r[1];j++)t+=ink[i*n+j];return t},gap=i=>{i-=x0;const w=Math.round(h*.5);for(let k=0;k<=w;k++){if(col(i-k)===0)return i-k+x0;if(col(i+k)===0)return i+k+x0}return i+x0};
 if(one){if(o<r[0]-h*.3||o>r[1]+h*.3)return null;const c=Math.round((a[k]+b[k])/2);let u=null;for(let i=0;i<=h*.45&&u===null;i++)for(const q of[c-i,c+i])if(u===null&&col(q-x0))u=q;if(u===null)return null;const go=(i,q)=>{while(col(i+q-x0))i+=q;return i};s=go(u,-1);e=go(u,1);
  // 「川」のように、すき間のある字は、となりのかたまりも足す
  for(let t=true;t;){t=false;for(const q of[-1,1]){let i=q<0?s:e,g=0;while(g<=h*.2&&!col(i+q-x0)){i+=q;g++}if(g>h*.2)continue;const f=go(i+q,q),w=q<0?e-f:f-s;if(w<=h*1.08){q<0?s=f:e=f;t=true}}}if(e-s>h*1.6)return null}
 else{s=gap(s);e=gap(e)}if(e-s<3)return null;while(s<e&&!col(s-x0+1))s++;while(e>s&&!col(e-x0-1))e--;
 const p=Math.max(1,Math.round(h*.1)),y=c0+r[0]-p,t=h+p*2,w=e-s+1;if(w<3)return null;return V?[y,s,t,w]:[s,y,w,t]}
// ななめの行にも合わせる。なぞった線にそって写真を細長く切り出し、少しずつ角度を変えて、字の行がいちばん細く見える角度をえらぶ
// 返す値は {x,y（まん中）, w, h, r（かたむき・ラジアン）}。z は画面の倍率、hint は近くのもちのかたむき
function nazoriR(d,W,H,a,b,z,hint,quick){
 const L=Math.hypot(b[0]-a[0],b[1]-a[1]),cx=(a[0]+b[0])/2,cy=(a[1]+b[1])/2,R=Math.min(34/z,Math.max(18/z,L*1.2)),norm=r=>{while(r>Math.PI/2)r-=Math.PI;while(r<=-Math.PI/2)r+=Math.PI;return r},r0=norm(Math.atan2(b[1]-a[1],b[0]-a[0]));if(L<4)return null;
 // g 画素ごとに拾って調べる（あらく調べるときは大きくする）
 const at=(r,g)=>{const M=Math.ceil(R*.9/g),n=Math.ceil(L/g)+M*2,h=Math.ceil(R/g)*2+1;if(n*h>6e5)return null;const buf=new Uint8ClampedArray(n*h*4),c=Math.cos(r)*g,s=Math.sin(r)*g;let p=0;
  for(let j=0;j<h;j++)for(let i=0;i<n;i++,p+=4){const u=i-n/2,v=j-(h-1)/2;let x=Math.round(cx+u*c-v*s),y=Math.round(cy+u*s+v*c);x=x<0?0:x>=W?W-1:x;y=y<0?0:y>=H?H-1:y;const q=(y*W+x)*4;buf[p]=d[q];buf[p+1]=d[q+1];buf[p+2]=d[q+2]}
  const t=nazori(buf,n,h,[M,(h-1)/2],[n-M,(h-1)/2],R/g);if(!t)return null;const u=t[0]+t[2]/2-n/2,v=t[1]+t[3]/2-(h-1)/2;return{x:cx+u*c-v*s,y:cy+u*s+v*c,w:t[2]*g,h:t[3]*g,r}};
 const G=Math.max(1,R*2/84),span=Math.min(.42,Math.max(.05,Math.atan(16/z/L))),K=quick?2:6;let best=null,bs=1e9;const go=(r,k=0)=>{const t=at(r,G);if(!t)return;const v=t.h*(1+Math.abs(norm(r-r0))*.12-k);if(v<bs){bs=v;best=t}};
 for(let i=-K;i<=K;i++)go(r0+span*i/K);if(hint!==undefined)for(const q of[hint,hint+Math.PI/2])if(Math.abs(norm(q-r0))<=span*1.15)go(q,.1);
 if(best&&!quick){const c=best.r;for(const e of[-.6,-.3,.3,.6])go(c+span*e/K);best=at(best.r,Math.max(1,G/3))||best}
 if(best)best.r=norm(best.r);return best}
// 1文字だけおしたとき。r は近くのもちのかたむき
function nazori1(d,W,H,x,y,z,r=0){const R=Math.ceil(40/z),n=R*2+1,b=new Uint8ClampedArray(n*n*4),c=Math.cos(r),s=Math.sin(r);let p=0;for(let j=-R;j<=R;j++)for(let i=-R;i<=R;i++,p+=4){const X=Math.max(0,Math.min(W-1,Math.round(x+i*c-j*s))),Y=Math.max(0,Math.min(H-1,Math.round(y+i*s+j*c))),q=(Y*W+X)*4;b[p]=d[q];b[p+1]=d[q+1];b[p+2]=d[q+2]}
 const t=nazori(b,n,n,[R-28/z,R],[R+28/z,R],R-1,true);if(!t)return null;const u=t[0]+t[2]/2-R,v=t[1]+t[3]/2-R;return{x:x+u*c-v*s,y:y+u*s+v*c,w:t[2],h:t[3],r}}
if(typeof module!=='undefined'){module.exports=nazori;module.exports.R=nazoriR}
