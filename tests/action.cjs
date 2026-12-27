"use strict";
const assert=require("node:assert/strict"),{Run}=require("../core.js");
let count=0;
for(let id=0;id<10;id++){
 const r=new Run(id,false,0);
 assert(r.pods.length>=2);
 for(const pod of r.pods){
  r.cam=pod.x-45;
  const impact=()=>{r.shot(pod.x,pod.y-12,0,0,{mine:true,dmg:1,n:0});r.projectiles(1/60)};
  const n=r.loot.length;impact();impact();
  assert(pod.open);
  assert.equal(r.loot.length,n+1);assert(r.loot.at(-1).repair);
  count++;
 }
 r.spawn();assert(r.pods.every(p=>p.open),"No auto-refill after a death");
 r.p.y-=19;r.p.vy=210;r.p.ground=false;
 for(let j=0;j<7;j++)r.update({},480);
 assert(r.p.land>0,"No touchdown");assert(r.events.some(e=>e.kind==="land"));
 r.p.x=r.door+84;r.p.y=196;r.update({},480);
 let b=r.boss;
 b.cd=.52;r.update({},480);assert(b.warn);
 b.cd=.01;r.update({},480);assert(!b.warn&&b.recovery>.28);
 b.hp=Math.floor(b.max/2);r.update({},480);assert(b.awake);
 for(let j=0;j<20;j++)r.update({},480);
 assert.equal(b.recovery,0);assert(Number.isFinite(b.x));
}
console.log(count+" breakable pods, 10 landings and 10 attack, recovery and overdrive cycles passed.");
