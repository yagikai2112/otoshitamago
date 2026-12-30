// 両替パズルのルール部分（画面に依存しない）
const VAL=[1,5,10,50,100,500,1000,5000,10000];
const NEED=[5,2,5,2,5,2,5,2];          // 次のお金に両替するのに必要な枚数
const N=6,TRASH=9;                    // TRASH=レシート。レシート地獄だけに出て、マスをふさぐ
const SHAPES=[[[0,0]],[[0,0],[0,1]],[[0,0],[0,1],[0,2]],[[0,0],[0,1],[1,0]]];
const near=i=>{const r=i/N|0,c=i%N,o=[];if(r)o.push(i-N);if(r<N-1)o.push(i+N);if(c)o.push(i-1);if(c<N-1)o.push(i+1);return o};
// i とつながっている同じお金を、近い順に返す
function group(g,i){const s=[i];for(let k=0;k<s.length;k++)for(const j of near(s[k]))if(g[j]===g[i]&&!s.includes(j))s.push(j);return s}
// 置いたあとの両替をすべて行い、手順を返す（g は書き換わる）
function resolve(g,placed){
  const steps=[];let act=[...placed];
  while(act.length){
    const i=act.shift(),l=g[i];
    if(l<0||l>=NEED.length)continue;
    const grp=group(g,i);if(grp.length<NEED[l])continue;
    const target=i;                     // ★の硬貨が先頭なので、★が両替に入ればそこに出る
    const cells=group(g,target).slice(0,NEED[l]);
    cells.forEach(x=>g[x]=-1);
    const trash=[...new Set([...cells,target].flatMap(near))].filter(x=>g[x]===TRASH);trash.forEach(x=>g[x]=-1); // となりのレシートが消える
    const done=l+1===8;                 // 1万円はぽち袋に入って盤から消える
    g[target]=done?-1:l+1;
    steps.push({cells,target,to:l+1,chain:steps.length+1,gain:VAL[l+1]*(steps.length+1),done,trash});
    act=[target,...act.filter(x=>x!==target),...grp.filter(x=>!cells.includes(x))];
  }
  return steps}
function turn(p){const m=Math.max(...p.map(q=>q[0]));return p.map(([r,c,l])=>[c,m-r,l])}
function cellsAt(g,p,r,c){const o=[];for(const [a,b] of p){const y=r+a,x=c+b;if(y<0||x<0||y>=N||x>=N||g[y*N+x]>=0)return null;o.push(y*N+x)}return o}
function fits(g,p){for(let i=0;i<N*N;i++)if(cellsAt(g,p,i/N|0,i%N))return true;return false}
// ピースの先頭の硬貨が★。タップのたびに次の硬貨へ移る
const moveStar=p=>[...p.slice(1),p[0]];
const pick=(w,R)=>{let x=R()*w.reduce((a,b)=>a+b,0);for(let i=0;i<w.length;i++)if((x-=w[i])<0)return i;return w.length-1};
// 育つほど大きいお金も配られる
const POOL=[[6,2],[6,2],[6,2,2],[5,2,3],[4,2,4,1],[2,1,5,2,1],[1,1,4,2,3,1],[0,1,3,2,4,2],[0,1,3,2,4,2]];
function makePiece(best,R=Math.random){
  const s=SHAPES[pick([1,5,2,3],R)],w=POOL[best],a=pick(w,R),b=R()<.4?pick(w,R):a;
  let p=s.map(([r,c],i)=>[r,c,i===s.length-1?b:a]);
  for(let k=R()*4|0;k--;)p=turn(p);
  for(let k=R()*p.length|0;k--;)p=moveStar(p);
  return p}
function deal(g,best,R=Math.random){let d;for(let t=0;t<20;t++){d=[0,1,2].map(()=>makePiece(best,R));if(d.some(p=>fits(g,p)))break}return d}
// レシート地獄：何回おきに出るか。1手前に、出る場所を予告する（そこに置けばふせげる）
const every=m=>m<12?4:m<50?3:2;
function bills(S,R=Math.random){let out=-1;const free=()=>S.g.flatMap((x,i)=>x<0?[i]:[]);
 if(S.tel!=null){if(S.g[S.tel]<0){S.g[S.tel]=TRASH;out=S.tel}S.tel=null;S.cd=every(S.moves)}
 else S.cd=(S.cd??every(0))-1;
 if(S.tel==null&&S.cd<=1){const f=free();if(f.length)S.tel=f[Math.floor(R()*f.length)]}
 return out}
if(typeof module!=='undefined')module.exports={TRASH,bills,every,VAL,NEED,N,near,group,resolve,turn,cellsAt,fits,moveStar,deal};
