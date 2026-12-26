"use strict";
const {Run,stages}=require("../core.js");
const assert=require("node:assert/strict");

// Play an entire route using only ordinary input at each simulation step.
// The driver can see geometry, projectile positions and a boss's telegraphed target.
function campaign(stage,w=0,width=568){
 const r=new Run(stage.id,false,w);
 const k={right:true};
 let earliest=0;
 for(let i=0;i<8800;i++){
  const p=r.p,q=p.base;
  if(p.ground&&q&&q.type!=="a"&&!r.boss&&i>earliest){
   const dx=q.x+q.w-p.x,next=r.platforms[r.platforms.indexOf(q)+1];
   const threshold=next?.type==="a"?25:next?.type==="f"?36:next?.type==="v"?19:32;
   const edge=(dx<threshold||q.type==="r"&&dx<48)&&q.type!=="gate";
   const hazard="pz".includes(q.type)&&dx>q.w/2+33&&dx<q.w/2+39;
   const fork=r.sites.find(s=>p.x>=s.x-130&&p.x<s.end);
   const step=fork&&!fork.on&&!q.rail&&p.x>fork.x-44;
   if((!fork&&(edge||hazard))||(fork&&!fork.on&&(step||q.rail&&dx<37))){k.jump=k.jumpPress=true;earliest=i+4}
  }
  if(r.boss){
   const b=r.boss;
   k.right=p.x<b.x-107;k.left=p.x>b.x+107;
   if(!(k.left||k.right)&&p.dir!==-b.dir){k.right=b.dir===-1;k.left=!k.right}
   const dive=[2,8].includes(stage.id)&&b.move&&b.y<165;
   if(dive){k.right=b.move.target<r.door+284;k.left=!k.right}
   k.dashPress=Math.abs(p.x-b.x)<40&&!dive;
   const danger=r.bullets.some(a=>!a.mine&&Math.abs(p.x-a.x)<43&&a.y>155);
   if(!dive&&p.ground&&(danger||Math.abs(p.x-b.x)<66))k.jump=k.jumpPress=true;
  }
  // Each trigger press is followed by an explicit release.
  k.fire=i%7===0;k.fireRelease=i%7===1;
  const outcome=r.update(k,width);k.jumpPress=false;
  assert(!r.dead,stage.name+" "+width+" died at "+p.x+" with "+w+" boss "+r.boss?.hp);
  if(outcome==="clear"){
   assert(r.boss.hp<=0&&r.start===r.door-104);
   if(w)assert(r.sites.every(s=>s.on),stage.name);
   console.log(stage.name,width,w,"cleared in",i+1,"frames",p.hp,"HP");
   return
  }
 }
 assert.fail("Timeout in "+stage.name)
}
// Holding any weapon never fires it. Releasing once sends just one volley.
for(let w=0;w<=10;w++){
 const shots=[];
 const r=new Run(0,false,w,s=>{if(s==="shot"||s==="power")shots.push(s)});
 for(let i=0;i<180;i++)r.update({fire:true},480);
 assert.deepEqual(shots,[]);
 r.update({fireRelease:true},480);
 for(let i=0;i<120;i++)r.update({},480);
 assert.deepEqual(shots,["power"]);
 r.update({fire:true},480);
 r.update({fireRelease:true},480);
 for(let i=0;i<120;i++)r.update({},480);
 assert.deepEqual(shots,["power","shot"]);
}
for(const stage of stages){
 for(let width of [480,568,650])for(const w of [0,stage.weak])try{campaign(stage,w,width)}catch(e){console.error(e.message);process.exitCode=1}
 const r=new Run(stage.id,false,0);
 assert.deepEqual(r.loot.filter(item=>item.star).map(item=>item.star),[1,2,4]);
 // Both sockets are optional. Every wrong arm must leave the socket closed.
 for(let i=0;i<2;i++){
  const route=new Run(stage.id,false,0),site=route.sites[i];
  route.p.x=site.x-83;
  for(let n=0;n<=10;n++)if(n!==stage.weak){
   route.weapon=n;route.fire();assert(!site.on,stage.name+" accepted "+n)
  }
  route.bullets=[];route.weapon=stage.weak;route.p.hp-=4;
  route.fire();route.fire();
  assert(site.on&&!site.path.off&&route.p.hp===route.maxHP-2);
  assert.equal(route.platforms.filter(q=>q.rail&&q.off).length,3);
 }
 // Approach each core from the supporting surface and actually collect it.
 for(const token of r.loot.filter(x=>x.star)){
  const probe=new Run(stage.id,false,0),p=probe.p;
  const q=probe.platforms.find(q=>token.x>=q.x&&token.x<=q.x+q.w);
  p.x=token.x;p.y=q.y;p.ground=true;p.base=q;
  for(let tick=0;tick<48;tick++)probe.update({jump:true,jumpPress:tick===0},480);
  assert(probe.stars&token.star,stage.name+" unreachable core "+token.star)
 }
 // Isolate the multiplier with identical incoming damage.
 for(const n of [0,stage.weak]){
  const probe=new Run(stage.id,false,n);
  probe.p.x=probe.door+59;probe.update({},480);const b=probe.boss;b.age=1;
  probe.shot(b.x,b.y-19,0,0,{mine:true,n,dmg:4,color:"#ffeeff"});
  probe.update({},480);assert.equal(b.max-b.hp,n?8:4)
 }
 for(const start of r.beacons){
  r.p.x=start;r.update({},480);
  r.hurt(100,0,true);
  for(let i=0;i<72;i++)r.update({},480);
  assert.equal(r.p.x,start);assert.equal(r.p.hp,r.maxHP);assert(!r.dead);
 }
 for(const w of [0,stage.weak]){
  const duel=new Run(stage.id,false,w);
  duel.p.x=duel.door+45;
  for(let i=0;i<108;i++)duel.update({fire:i%12===0,fireRelease:i%12===1},480);
  assert(duel.boss.hp<duel.boss.max||duel.bullets.some(a=>a.mine),"weapon "+w);
 }
}
if(!process.exitCode)console.log("60 runs, 40 save points, 30 collectible cores, 20 sockets and 10 boss weaknesses passed.");
