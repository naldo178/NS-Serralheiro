(function(root){
const fail=m=>{throw Error(m)};
const positive=(...v)=>v.every(x=>Number.isFinite(x)&&x>0);
const fit=(w,d,g)=>{if(!positive(w,d)||!Number.isFinite(g)||g<0)fail('Confira as medidas e o espaçamento.');const n=Math.max(0,Math.ceil((w-g)/(d+g)-1e-10));if(n*d>w+1e-8)fail('Não há espaço para distribuir os ferros com esse vão.');if(n>10000)fail('Quantidade muito grande. Confira as medidas.');return {n,gap:(w-n*d)/(n+1)}};
function pack(fixed,n,piece,stock,kerf){
 if(!positive(stock)||!Number.isFinite(kerf)||kerf<0||fixed.some(x=>!positive(x))||(n&&!positive(piece)))fail('Confira as medidas das barras e dos cortes.');
 const cap=stock, length=x=>x<=stock?Math.min(stock,x+kerf):x+kerf;
 if(fixed.some(x=>length(x)>cap+1e-8)||(n&&length(piece)>cap+1e-8))fail('Uma peça não cabe na barra de fábrica com a perda de corte. Aumente o comprimento da barra ou divida o projeto.');
 let best=null;
 const sorted=[...fixed].sort((a,b)=>b-a);
 function visit(i,bins){
  if(i===sorted.length){
   const plan=bins.map(b=>({cuts:[...b.cuts],used:b.used}));
   let left=n;
   if(n){let p=length(piece);for(const b of plan){let k=Math.min(left,Math.floor((cap-b.used+1e-8)/p));if(k>0){b.cuts.push(...Array(k).fill(piece));b.used+=k*p;left-=k;}}
   const per=Math.floor((cap+1e-8)/p);while(left>0){let k=Math.min(left,per);plan.push({cuts:Array(k).fill(piece),used:k*p});left-=k;}}
   if(!best||plan.length<best.length)best=plan;return;
  }
  const x=sorted[i],u=length(x);const seen=new Set();
  for(const b of bins){if(b.used+u<=cap+1e-8&&!seen.has(b.used)){seen.add(b.used);b.used+=u;b.cuts.push(x);visit(i+1,bins);b.cuts.pop();b.used-=u;}}
  bins.push({used:u,cuts:[x]});visit(i+1,bins);bins.pop();
 }
 visit(0,[]);return {count:best.length,plan:best,remaining:best.reduce((s,b)=>s+cap-b.used,0)};
}
// Optimize a batch of identical grades, keeping every piece intact.
function packBatch(fixed,n,piece,stock,kerf){
 const len=x=>x<=stock?Math.min(stock,x+kerf):x+kerf,eps=1e-8;
 if(!positive(stock)||!Number.isFinite(kerf)||kerf<0||fixed.some(x=>!positive(x))||(n&&!positive(piece)))fail('Confira as medidas das barras e dos cortes.');
 if(fixed.some(x=>len(x)>stock+eps)||(n&&len(piece)>stock+eps))fail('Uma peça não cabe na barra de fábrica com a perda de corte.');
 const counts=new Map();for(const x of fixed)counts.set(x,(counts.get(x)||0)+1);
 if(!n&&counts.size){piece=Math.min(...counts.keys());n=counts.get(piece);counts.delete(piece);}
 else if(n&&counts.has(piece)){n+=counts.get(piece);counts.delete(piece);}
 if(!counts.size)return {...pack([],n,piece,stock,kerf),optimal:true};
 const kinds=[...counts.entries()].sort((a,b)=>b[0]-a[0]),[a,A]=kinds[0],[b,B]=kinds[1]||[0,0],la=len(a),lb=B?len(b):0,lp=len(piece),per=Math.floor((stock+eps)/lp);
 function finish(bins,optimal){let left=n;for(const bin of bins){const k=Math.min(left,Math.max(0,Math.floor((stock-bin.used+eps)/lp)));if(k){bin.cuts.push(...Array(k).fill(piece));bin.used+=k*lp;left-=k;}}while(left){const k=Math.min(left,per);bins.push({cuts:Array(k).fill(piece),used:k*lp});left-=k;}return {count:bins.length,plan:bins,remaining:bins.reduce((s,v)=>s+Math.max(0,stock-v.used),0),optimal};}
 function greedy(){const bins=[];for(const [x,c] of kinds)for(let i=0;i<c;i++){let best=null;for(const v of bins)if(v.used+len(x)<=stock+eps&&(!best||v.used>best.used))best=v;if(!best){best={cuts:[],used:0};bins.push(best);}best.cuts.push(x);best.used+=len(x);}return finish(bins,false);}
 const patterns=[];for(let i=0;i<=Math.min(A,Math.floor((stock+eps)/la));i++){const maxJ=B?Math.min(B,Math.floor((stock-i*la+eps)/lb)):0;for(let j=0;j<=maxJ;j++)if(i||j){const used=i*la+j*lb;patterns.push({i,j,used,cap:Math.floor((stock-used+eps)/lp)});}}
 const dp=Array.from({length:A+1},()=>Array.from({length:B+1},()=>new Map()));dp[0][0].set(0,{cap:0});let ops=0;
 for(let i=0;i<=A;i++)for(let j=0;j<=B;j++)for(const [count,node] of dp[i][j])for(const pat of patterns){
  if(++ops>350000)return greedy();
  const x=i+pat.i,y=j+pat.j;if(x>A||y>B)continue;const cap=Math.min(n,node.cap+pat.cap),prev=dp[x][y].get(count+1);
  if(!prev||cap>prev.cap)dp[x][y].set(count+1,{cap,prev:node,pat});
 }
 let best=null,score=Infinity;for(const [count,node] of dp[A][B]){const total=count+Math.ceil(Math.max(0,n-node.cap)/per);if(total<score){score=total;best=node;}}
 if(!best)return greedy();const bins=[];for(let node=best;node?.pat;node=node.prev){const p=node.pat;bins.push({cuts:[...Array(p.i).fill(a),...Array(p.j).fill(b)],used:p.used});}return finish(bins,true);
}
function grade({w,h,q,d,g,stock,kerf,angle,same=false,qty=1,reinforceEvery=0}){
 if(!positive(w,h,q,d,stock)||w<=2*q||h<=2*q)fail('O quadro precisa ter espaço interno positivo.');
 const wi=w-2*q,hi=h-2*q;
 if(w>stock+1e-8||!Number.isFinite(reinforceEvery)||reinforceEvery<0)fail('Confira o comprimento da barra e o intervalo dos reforços.');
 const posts=[],bays=[];let start=q;
 if(reinforceEvery>0){
  if(w/reinforceEvery>10000)fail('Quantidade de reforços muito grande.');
  const count=Math.max(0,Math.ceil((wi-reinforceEvery)/(reinforceEvery+q)));
    const clear=(wi-count*q)/(count+1);
    for(let i=1;i<=count;i++){
    const x=q+i*clear+(i-0.5)*q;
   if(x-q/2>start+1e-8&&x+q/2<w-q-1e-8){
    const end=x-q/2;bays.push({start,width:end-start,...fit(end-start,d,g)});
    posts.push(x);start=x+q/2;
   }
  }
 }
 bays.push({start,width:w-q-start,...fit(w-q-start,d,g)});
 const n=bays.reduce((s,b)=>s+b.n,0),gap=Math.max(...bays.map(b=>b.gap)),reinforcements=posts.length;
 const fixed=[w,w,angle===45?h:hi,angle===45?h:hi];
 if(!Number.isInteger(qty)||qty<1||qty>50||qty*(n+4+reinforcements)>20000)fail('Informe de 1 a 50 grades, com até 20.000 peças no total.');
 const all=Array.from({length:qty},()=>fixed).flat(),totalN=n*qty,totalReinforcements=reinforcements*qty,method=qty===1?pack:packBatch;
 const frame=method(all,totalReinforcements+(same?totalN:0),hi,stock,kerf),infill=same?null:pack([],totalN,hi,stock,kerf);
 const single=qty>1?pack(fixed,reinforcements+(same?n:0),hi,stock,kerf).count+(same?0:pack([],n,hi,stock,kerf).count):frame.count+(infill?.count||0);
 const total=frame.count+(infill?.count||0);
 // Never use more bars than the valid plan for individual grades.
 if(qty>1&&total>single*qty){const f=pack(fixed,reinforcements+(same?n:0),hi,stock,kerf);frame.plan=Array.from({length:qty},()=>f.plan).flat();frame.count=f.count*qty;frame.remaining=f.remaining*qty;frame.optimal=false;}
 return {wi,hi,n,totalN,qty,gap,fixed,posts,bays,reinforcements,totalReinforcements,frame,infill,total:frame.count+(infill?.count||0),optimal:frame.optimal!==false,saved:single*qty-frame.count-(infill?.count||0)};
}
function compass({w,left,right,d,g,flat,thick,hole}){
 if(!positive(w,d,flat,thick,hole)||!Number.isFinite(left)||!Number.isFinite(right)||left<0||right<0||hole<d||hole>flat||w<=left+right)fail('Confira as dimensões, as laterais e o diâmetro do furo.');
 const wi=w-left-right,{n,gap}=fit(wi,d,g);
 if(n>1&&gap+d<hole-1e-8||n&&gap+(d-hole)/2<0)fail('Os furos se sobrepõem ou encostam nas laterais.');
 const step=d+gap,marks=Array.from({length:n},(_,i)=>left+gap+d/2+i*step);
 return {wi,n,gap,step,marks};
}
function diagonal(w,h){if(!positive(w,h))fail('Informe largura e altura maiores que zero.');return Math.hypot(w,h)}
const api={fit,pack,packBatch,grade,compass,diagonal};if(typeof module!=='undefined')module.exports=api;else root.NSMath=api;
})(globalThis);
