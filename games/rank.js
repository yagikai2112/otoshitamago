// じぶんランキング。ゲームごとに上位5つを、この端末の中だけに残す（育成画面とミニゲームの両方で使う）
window.Rank=(()=>{
 const KEY='tamago-rank-v1',MAX=5;
 // u=単位、low=小さいほど上、old=ランキングができる前の最高記録がある場所
 const BOARD={ryogae:{u:'点',old:['ryogae-v3',o=>o.S&&!o.S.over&&o.S.score===o.hi?0:o.hi]},fuda:{u:'秒',low:1},mochi:{u:'点',old:['mochi-v2',o=>o.hi]},hitsuji:{u:'m',old:['hitsuji-v4',o=>o.hi]},
  kama:{u:'点',old:['kama-v1',o=>o.rec?.n?.[0],o=>o.rec.n[1]+'枚']},kamas:{u:'点',old:['kama-v1',o=>o.rec?.s?.[0],o=>o.rec.s[1]+'枚']},kamao:{u:'点'},kamaso:{u:'点'},ryogaeh:{u:'点'},mochih:{u:'点'},hitsujih:{u:'m'}};
 const J=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},N=x=>typeof x==='number'&&isFinite(x)&&x>0,st=(x,n)=>String(x??'').slice(0,n);
 // こわれた記録や、よそから入れた記録も、決まった形にそろえる
 const clean=o=>{const r={};for(const b in BOARD)r[b]=(Array.isArray(o?.[b])?o[b]:[]).filter(q=>q&&N(q.v)).map(q=>({v:q.v,d:st(q.d,10),n:st(q.n,8),x:st(q.x,8)})).sort((a,z)=>BOARD[b].low?a.v-z.v:z.v-a.v).slice(0,MAX);return r};
 const save=o=>{try{localStorage.setItem(KEY,JSON.stringify(o))}catch{}};
 function all(){const raw=J(KEY),r=clean(raw);let c=0;for(const b in BOARD){const q=BOARD[b].old;if(!q||raw&&Array.isArray(raw[b]))continue;const o=J(q[0]);if(!o)continue;const v=q[1](o);if(N(v)){r[b]=[{v,d:'',n:'',x:q[2]?.(o)||''}];c=1}}if(c)save(r);return r}
 const today=()=>{const d=new Date(Date.now()-4*36e5);return`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`};
 // いま部屋にいる子の名前
 const child=()=>{const s=J('tamago-v1');return st(s?.album?.[s.home]?s.album[s.home].n:s?.stage==='egg'?'':s?.name,8)};
 function add(b,v,x=''){if(!N(v))return-1;const r=all(),e={v,d:today(),n:child(),x},L=r[b],low=BOARD[b].low;let i=L.findIndex(q=>low?v<q.v:v>q.v);if(i<0)i=L.length;if(i>=MAX)return-1;L.splice(i,0,e);L.length=Math.min(L.length,MAX);save(r);return i}
 const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),val=(b,v)=>(b==='fuda'?v.toFixed(1):v.toLocaleString())+BOARD[b].u,day=d=>d?d.split('-').slice(1).join('/'):'前の記録';
 const CSS='.rk{display:grid;gap:3px;width:min(300px,100%);margin:2px auto;font-size:14px;line-height:1.35}.rk div{display:grid;grid-template-columns:2.4em 1fr auto;gap:6px;align-items:center;text-align:left;padding:3px 10px;border-radius:10px;background:#8a5a2c1f;white-space:nowrap}.rk div>:last-child{font-size:12px;opacity:.8}.rk .me{background:#ffd45e;color:#4a2a10}.rk b{font-weight:700}.rk p{margin:0;text-align:center}.rk .up{color:#d8412f;font-size:17px}';
 const css=()=>{if(document.getElementById('rkc'))return;const s=document.createElement('style');s.id='rkc';s.textContent=CSS;document.head.append(s)};
 // at=今回の順位（0から）。n=何位まで見せるか
 const html=(b,at=-1,n=MAX,name=false)=>{css();const L=all()[b],a=L.slice(0,n).map((q,i)=>[q,i]);if(at>=n)a[a.length-1]=[L[at],at];return`<div class="rk" style="background:none;padding:0">${at>=0?`<p class="up">じぶん${at+1}位に入った！</p>`:''}${a.map(([q,i])=>`<div class="${i===at?'me':''}"><b>${i+1}位</b><span>${val(b,q.v)}${q.x?`・${esc(q.x)}`:''}</span><span>${name&&q.n?esc(q.n)+'と・':''}${day(q.d)}</span></div>`).join('')||'<p>まだ記録がないよ</p>'}</div>`};
 return{KEY,BOARD,all,add,html,val,clean,save}})();
