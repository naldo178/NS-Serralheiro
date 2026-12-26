const assert=require('node:assert/strict'),m=require('./math.js');
const sample={w:5000,h:1000,q:40,d:30,g:80,stock:6000,kerf:3,angle:90};
let r=m.grade(sample);assert.equal(r.n,44);assert.equal(r.hi,920);assert.equal(r.gap,80);assert.equal(r.frame.count,2);assert.equal(r.infill.count,8);assert.equal(r.total,10);
r=m.grade({...sample,angle:45});assert.deepEqual(r.fixed,[5000,5000,1000,1000]);assert.equal(r.frame.count,3);
assert.equal(m.pack([],6,1000,6000,3).count,2);assert.equal(m.pack([],6,1000,6000,0).count,1);assert.equal(m.pack([4000,4000,2000,2000],0,1,6000,0).count,2);
assert.throws(()=>m.grade({...sample,w:7000}));assert.throws(()=>m.grade({...sample,w:60}));assert.equal(m.grade({...sample,same:true}).total,10);
let c=m.compass({w:3000,left:40,right:40,d:11,g:110,flat:25,thick:5,hole:11});assert.equal(c.n,24);assert.equal(c.marks.length,24);assert.ok(c.gap<=110);assert.ok(Math.abs(c.marks[0]+c.marks.at(-1)-3000)<1e-8);assert.ok(Math.abs(c.marks[1]-c.marks[0]-c.step)<1e-8);
c=m.compass({w:3000,left:5,right:40,d:11,g:11,flat:25,thick:5,hole:11});assert.ok(c.gap<=11);assert.ok(c.marks[0]>5);assert.ok(c.marks.at(-1)<2960);assert.throws(()=>m.compass({w:100,left:40,right:40,d:11,g:10,flat:10,thick:5,hole:11}));
assert.equal(m.diagonal(3000,4000),5000);assert.equal(m.diagonal(1000,2100).toFixed(2),'2325.94');assert.throws(()=>m.diagonal(0,1));
for(let w=150;w<6000;w+=73){for(let g of [0,10,80,110,120]){try{let f=m.fit(w,30,g);assert.ok(f.gap>=-1e-8&&f.gap<=g+1e-8);assert.ok(Math.abs(f.n*30+(f.n+1)*f.gap-w)<1e-7)}catch(e){if(e.name==='AssertionError')throw e;assert.equal(g,0)}}}
console.log('PASS: exemplos, cortes, perda, fusão, furos, diagonal e distribuição.');
let livre=m.compass({w:3000,left:0,right:0,d:11,g:110,flat:25,thick:5,hole:11});assert.equal(livre.n,24);assert.ok(livre.marks[0]>0&&livre.marks.at(-1)<3000);assert.ok(Math.abs(livre.marks[0]+livre.marks.at(-1)-3000)<1e-8);assert.ok(livre.gap<=110);assert.throws(()=>m.compass({w:3000,left:-1,right:0,d:11,g:110,flat:25,thick:5,hole:11}));
console.log('PASS: compasso sem desconto oculto das laterais.');
const batch=m.grade({...sample,qty:3});assert.equal(batch.totalN,132);assert.equal(batch.total,28);assert.equal(batch.saved,2);assert.equal(batch.optimal,true);
for(const angle of [90,45])for(const same of [true,false])for(const qty of [2,3]){
 const input={w:2800,h:1200,q:40,d:30,g:80,stock:6000,kerf:3,angle,same,qty};const r=m.grade(input);
 const all=Array.from({length:qty},()=>r.fixed).flat(),n=same?r.totalN:0;
 const exact=m.pack(all,n,r.hi,input.stock,input.kerf);
 assert.equal(r.frame.count,exact.count);
 assert.equal(r.frame.plan.flatMap(b=>b.cuts).length,qty*4+n);
 for(const p of [r.frame,r.infill].filter(Boolean))for(const b of p.plan)assert.ok(b.used<=input.stock+1e-8);
}
assert.throws(()=>m.grade({...sample,qty:0}));assert.throws(()=>m.grade({...sample,qty:51}));
console.log('PASS: lote de grades, aproveitamento e comparação com busca exaustiva.');
