const assert=require('node:assert/strict'),M=require('./math.js');
const base={w:5000,h:1000,q:40,d:20,g:100,stock:6000,kerf:3,angle:90,reinforceEvery:2000};
function check(p){
 const r=M.grade(p);
 assert.equal(r.totalN,r.n*r.qty);
 assert.equal(r.totalReinforcements,r.posts.length*r.qty);
 assert.equal(r.bays.length,r.posts.length+1);
 assert.ok(r.bays.every(b=>b.width>0&&b.gap>=0&&b.gap<=p.g+1e-6));
 assert.ok(Math.abs(r.bays.reduce((s,b)=>s+b.width,0)+r.posts.length*p.q-r.wi)<1e-6);
 const frame=r.frame.plan.flatMap(b=>b.cuts);
 assert.equal(frame.length,4*r.qty+r.totalReinforcements+(p.same?r.totalN:0));
 if(!p.same)assert.equal(r.infill.plan.flatMap(b=>b.cuts).length,r.totalN);
 for(const plan of [r.frame,r.infill].filter(Boolean))for(const b of plan.plan)assert.ok(b.cuts.reduce((s,x)=>s+x+p.kerf,0)<=p.stock+1e-6);
 return r;
}
const r=check(base);assert.equal(r.posts.length,2);assert.ok(r.bays.every(b=>Math.abs(b.width-r.bays[0].width)<0.001));assert.equal(r.hi,920);
assert.equal(check({...base,w:2000}).posts.length,0);
assert.equal(check({...base,w:4000}).posts.length,1);
assert.equal(check({...base,w:4030}).posts.length,1);
for(const angle of [45,90])for(const qty of [1,2,10,50])for(const same of [true,false])check({...base,angle,qty,same,d:same?40:20});
console.log('Reforços, vãos, cortes e compras: testes aprovados.');
