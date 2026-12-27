"use strict";
// Volt Relay. World units are pixels, fixed simulation at 60 Hz.
// Zone, warden, arm, how it fires, effect in the NEXT district, deck, plating, shine, primary, accent, trail, shadow, threat.
const stages=[
 ["CANOPY ARK","BRIARHART","BRIAR","THREE LEAF FAN","GROW A VINE BRIDGE","142839 1f6152 99e687 3dba68 a4ea5e a2ff51 1b573e",1],
 ["JETSTREAM","SLIPWING","GALE","BOUNCING CYCLONE","SPIN THE TURBINES","252749 6966a1 d9edff 2987cd f7faff 6ddfff 153870",2],
 ["MAGMA WORKS","PYREHORN","CINDER","VOLCANIC ARC","MELT THE ICE WALLS","341934 88403c ffb96a bf281e ffa12d ff782f 711828",2],
 ["AURORA SPIRE","RIMEJAW","FROST","FREEZING LANCE","FREEZE THE CURRENT","162952 3877ab d7ffff 6cc8ea f4feff b9fcff 2c659f",2],
 ["ABYSS DOME","PELAGOS","TIDE","PRESSURE WAVE","QUENCH THE FLAMES","0c1a42 185f80 65eadf 128d9a f957b6 25ffdb 144172",2],
 ["STORM GRID","ARCSTRIPE","SPARK","CHAIN LIGHTNING","POWER THE RAIL","251943 675294 fff476 eb9a15 fde45b ffe830 65352e",3],
 ["COPPER PASS","BOREBACK","AUGER","PIERCING DRILL","SHATTER THE CRYSTAL","342038 9c5640 ffc48c c96324 ffcb86 ffaa67 653528",3],
 ["PRISM DEEP","PRISMOTH","PRISM","SPLIT LASER","LIGHT THE BRIDGE","20143f 723d92 f399ff a23dda ffffff e890ff 54248b",3],
 ["NEON QUAY","NYXFANG","PHASE","HOMING BLADES","BREAK THE LASER GRID","141032 4e3988 ff8fce 523690 f52f9d ff4bb6 241846",3],
 ["HELIO RING","SOLREX","SOLAR","RADIANT BEAM","BURN THE BRAMBLES","161c35 46567a ffdb8e e88917 fff0a6 ffd275 98491a",4]
].map(([name,boss,gun,attack,use,pal,rank],id)=>({id,name,boss,gun,attack,use,pal:pal.split(" ").map(c=>"#"+c),rank,weak:id||10}));
const weaponName=n=>n?stages[n-1].gun:"PULSE";
const weaponColor=n=>n?stages[n-1].pal[5]:"#47f2ff";
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), TAU=Math.PI*2;
// Each surveyed span = width, height above datum, pit after it (tile units),
// then a deck mechanism and a patrol. | denotes a checkpoint.
const routes=[
 "21,0,1,-s 10,1,2,-b 9,2,2,-u 12,0,1,-s 10,2,2,-u 7,3,2 10,2,2,v 8,2,1,-b | 14,0,1,-u 7,2,3 9,3,2,-h 10,1,1,-b 13,0,2,z 7,2,2 6,3,2,-b 12,1,2,-u 9,0,1,-h",
 "17,0,2,rs 8,1,2,r 9,1,2,-u 12,0,2,rs 6,2,3,r 10,2,3,-b 12,1,2,lt 9,0,3,r | 14,1,2,rg 9,2,2,l 10,2,3,rs 6,1,2 7,2,2,lu 12,1,3,rz 7,3,3,r 9,2,2,-u 11,0,1,-g",
 "18,0,1,-h 13,1,2,p 6,2,2,v 10,1,2,-m 8,0,2,p 9,2,2,-b 6,3,2,f 11,1,2,p 8,2,1,-g | 15,0,2,p 7,2,2,v 7,3,2,f 8,1,2,-t 13,0,1,p 6,2,2,f 6,3,2,f 8,1,3,v 9,2,2,-u 12,0,1,p",
 "19,0,2,is 9,1,3,i 7,2,2,-u 7,3,3,i 12,1,2,it 7,0,2,i 11,1,2,z 8,2,2,ih 6,3,2,i | 13,0,2,is 9,2,2,i 8,1,2,-m 7,2,3,i 11,0,2,iu 6,1,2,v 6,2,3,i 8,3,2,-u 13,1,1,ih",
 "18,0,2,-t 8,2,2,v 7,3,2,-u 11,1,1,a 9,6,3,-s 8,4,2,v 8,2,3,-m 7,1,2,v 8,2,1,-b | 11,1,2,a 8,6,2 8,4,3,-g 7,3,2,v 7,2,2,-u 9,1,2,a 10,6,2,-t 8,4,3,-u 9,2,1,v",
 "18,0,2,-m 9,2,2,p 8,3,2,-u 11,1,1,z 8,2,2,v 12,0,3,p 8,1,2,-g 7,2,2,f 8,3,2,-t 10,1,1,p | 14,0,2,-s 9,2,2,p 6,3,3,f 8,2,2,-b 11,1,2,z 6,2,2,v 8,3,2,p 7,2,2,-m 6,1,2,v 11,0,1,p",
 "18,0,2,-g 11,1,1,l 10,2,2,z 9,0,3,rs 7,1,2,v 8,2,2,-b 10,3,2,lt 12,1,2,z 9,2,1,-m | 14,0,3,rg 8,2,2,l 11,2,1,z 8,1,3,-b 9,2,3,r 8,3,2,lh 9,2,2,-m 12,0,2,z 12,1,2,-u",
 "16,0,2,-b 8,2,2,f 6,3,2,f 10,2,2,-s 8,1,2,a 8,6,3,-b 6,4,3,f 7,3,2,v 9,2,2,-g 7,1,1,f | 12,1,2,a 7,6,3,f 6,5,3,f 6,4,2,f 8,3,3,-u 7,2,2,v 7,2,3,-b 7,1,2,f 9,2,2,-u 7,3,1,f",
 "16,0,2,-s 9,1,2,r 8,2,2,v 8,1,2,rb 7,2,2,f 11,0,2,-m 7,1,3,v 7,2,2,r 11,1,2,-t | 12,0,2,-h 8,2,3,r 7,1,2,f 6,2,2,f 6,3,2,f 8,2,3,-b 7,1,2,v 7,2,3,v 8,2,2,ru 12,0,1,-h",
 "18,0,2,-g 8,1,2,v 6,2,2,f 10,3,3,rs 9,1,2,z 7,2,3,i 9,2,2,-b 8,1,2,a 9,6,3,-t 7,4,2,f 9,2,1,p | 15,0,2,-m 7,2,2,v 6,3,3,f 8,2,2,-g 12,0,2,z 8,2,2,p 7,3,2,-b 6,2,3,f 7,1,3,r 7,2,2,v 7,3,2,f 12,1,2,-u"
];
// Midpoint gauntlet with a long combat runway and themed hazards.
const crossings=[
 ["THORN RUSH","10,1,2,-t 8,2,1,-h 9,3,2,-b 13,1,2,z 10,2,2,-t","10,1,2,-b 12,2,2,-s 8,1,2,v 11,0,1,-g 10,1,2,-h"],
 ["TAILWIND","9,1,3,r 12,2,2,lm 8,1,2,r 10,3,3,rb 10,1,2,ls","12,1,2,-t 9,2,2,lg 9,1,2,r 8,3,3,r 11,2,2,lh 10,1,1,rt"],
 ["FIRESTORM","12,1,2,p 10,2,2,-h 9,3,1,v 10,2,2,-b 11,1,2,p 9,0,2,v","10,1,1,p 9,2,2,-m 9,1,2,f 7,2,2,f 9,3,2,-b 12,1,1,p"],
 ["HAIL FALL","9,2,2,i 11,1,1,ih 7,2,3,v 9,3,2,ib 9,2,2,is","8,1,2,i 8,2,2,f 10,3,2,it 12,1,2,z 10,2,2,-m 8,1,2,i"],
 ["UNDERTOW","9,1,2,v 10,2,2,a 11,7,2,-b 10,4,2,-m 9,2,2,v 10,1,2,-h","9,2,2,v 10,3,2,-g 9,1,2,a 9,6,3,-t 9,3,2,v 9,2,2,-h"],
 ["BLACKOUT","11,1,2,p 9,2,2,-m 8,3,3,f 9,2,1,-b 11,1,2,z 10,2,2,-t","10,1,2,-s 9,2,2,p 7,3,2,f 9,2,2,v 10,1,2,p 10,2,1,-g"],
 ["ROCK SLIDE","12,1,1,z 11,0,3,rg 9,1,2,-b 10,2,2,lt 12,1,1,z 10,0,2,-g","9,2,3,r 10,3,2,lm 12,2,2,z 8,1,2,v 10,2,2,-g 11,1,2,-s"],
 ["REFRACTION","9,1,2,a 8,6,3,f 7,4,2,f 7,3,3,f 9,2,2,-b 9,1,1,-h","8,1,2,v 9,2,2,f 9,3,2,-s 10,2,2,a 8,7,2,-b 8,4,2,f 9,2,2,-g"],
 ["NIGHT TRAIN","9,1,2,rb 7,2,2,f 9,3,2,v 8,2,2,v 10,1,2,rm 10,0,2,v","10,1,2,-t 9,2,2,v 8,3,3,r 8,1,2,f 9,2,2,-b 10,1,2,v"],
 ["SOLAR FLARE","12,1,2,-g 10,2,2,lb 8,3,2,v 8,1,2,f 8,2,3,f 9,3,2,-t 11,1,1,p","9,2,2,-m 8,3,2,f 8,2,2,v 10,1,2,-b 11,0,2,p 8,2,2,v 9,3,2,lt 10,1,1,z"]
];
function makeMap(id){
 let x=0, checkpoint=0, barrage=0, platforms=[], enemies=[], loot=[];
 function add(x,y,w,type=""){const q={x,y,base:y,w,type,fall:0};platforms.push(q);return q}
 const [caption,first,second]=crossings[id];
 const sites=[];
 // A fast lower road and an always accessible upper route.
 function fork(){
  const bridge=[1,4,6,8].includes(id), n=sites.length;
  const site={x:x+130,end:x+390,n,on:false,weapon:stages[id].weak,bridge};
  sites.push(site);
  add(x,196,168);
  if(!bridge)site.path=add(x+168,196,222,"road");
  for(let i=0;i<3;i++){
   let h=([0,4,7,9].includes(id)?[3,6,3]:[3,4,3])[i];
   let q=add(x+158+i*80,196-12*h,54,(n&&i===1?"f":i===1&&id%2?"v":"rail"));
   q.rail=true;
  }
  if(bridge){site.path=add(x+168,196,222,"bridge");site.path.off=true}
  add(x+390,196,150);
  x+=540;
 }
 const layout=routes[id].replace("|","@ "+first+" | 46,0,1,k "+second+" @").split(" ");
 let stars=0;
 layout.forEach((s,i)=>{
  if(s==="@"){fork();return}
  if(s==="|"){checkpoint=x+28;return}
  let [width,up,gap,mods="-"]=s.split(","), w=+width*16,y=196-up*12;
  const q=add(x,y,w,mods[0]);
  if(mods==="k"){barrage=x;loot.push({x:x+w-55,y:169})}
  const type=i===layout.indexOf("|")-2||i===layout.indexOf("|")+3?"u":mods[1];
  if(type)enemies.push({type,x:x+w*.68,y,home:q,hp:({t:4,g:6,h:4,s:3,u:3,b:2,m:3})[type],cd:.7,age:0,hit:0,dir:-1});
  if([3,layout.indexOf("|")+3,layout.length-3].includes(i)){
   const dx=x+w/2;
   loot.push({x:dx,y:y-68,star:1<<stars++});
  }
  if([6,layout.length-5].includes(i)) loot.push({x:x+w*.35,y:y-26});
  x+=w+gap*16;
 });
 let door=x+178;
 add(x,196,178,"gate");add(door,196,680,"arena");
 return {platforms,enemies,sites,loot,door,checkpoint,barrage,caption};
}
const gateTips=["JUMP THE ROOTS","RIDE THE TAILWIND","OUTRUN THE LAVA","WATCH FOR ICE","JUMP AGAIN TO SWIM","DODGE THE STRIKES","JUMP THE ROCKS","DODGE THE PRISMS","JUMP THE EXPRESS","DASH PAST METEORS"];
const grav=810, speed=155, impulse=329;
const jetOn=t=>(t%2.55)>1.58;
class Run{
 constructor(id,assist,weapon,fx=()=>{},armor=0){
  Object.assign(this,makeMap(id));
  this.id=id;this.assist=assist;this.weapon=weapon;this.fx=fx;this.time=0;
  // Optional fuse pods sit clear of enemies, sockets and the checkpoint.
  this.pods=[];
  for(const q of this.platforms){
   if(!["-","","l","r","i"].includes(q.type)||q.w<108||q.rail||q.off||q.x>=this.door-180)continue;
   const x=Math.max(q.x+35,q.x+q.w*.32);
   if(x<110||x<(this.pods.at(-1)?.x||-400)+490||this.sites.some(s=>x>s.x-170&&x<s.end+35)||this.enemies.some(e=>Math.abs(e.x-x)<48))continue;
   this.pods.push({x,y:q.base,open:false});
  }
  this.beacons=[this.sites[0].x-97,this.checkpoint,this.sites[1].x-97,this.door-104];
  this.width=480;this.start=46;this.stars=0;this.deaths=0;this.maxHP=(assist?26:16)+armor;
  this.spawn();this.message=stages[id].name;this.msgTime=1.7;
 }
 spawn(){
  const x=this.start, y=this.platforms.find(q=>x>=q.x&&x<q.x+q.w).base;
  this.p={x,y,vx:0,vy:0,dir:1,hp:this.maxHP,inv:.7,ground:true,step:0,grace:.1,buffer:0,dash:0,cool:0,charge:0,muzzle:0};
  this.p.land=0;this.events=[];
  this.dead=0;this.cam=Math.max(0,x-100);this.boss=null;this.bullets=[];this.parts=[];
  this.surge=0;this.lava=0;this.danger=null;this.beaconNote=0;
  this.shake=0;this.win=0;this.salvo=0;this.alert=null;this.nextVolley=.76;
  this.platforms.forEach(q=>{q.fall=0;q.y=q.base});
 }
 pulse(x,y,color,size,kind="hit"){
  if(this.events.length>=18)this.events.shift();
  this.events.push({x,y,color,size,kind,start:this.time});
 }
 say(message){this.message=message;this.msgTime=1.25}
 burst(x,y,color,count=8,offset=0){
  for(let i=0;i<count;i++){
   let a=Math.random()*TAU,f=25+Math.random()*80;
   this.parts.push({x,y,vx:Math.cos(a)*f+offset,vy:Math.sin(a)*f-28,color:i%3?color:"#fff9dc",size:i%3+1,life:.18+Math.random()*.32});
  }
 }
 hurt(n,from,pit=false){
  const p=this.p;
  if(this.dead||this.win||(!pit&&(p.inv>0||p.dash>0)))return;
  p.hp-=pit?p.hp:n;p.inv=this.assist?1.9:1.26;if(p.ground)p.vx*=.64;
  this.shake=.14;this.burst(p.x,p.y-15,"#ff614f");this.fx("hit");
  if(p.hp<=0){this.deaths++;this.dead=.93;this.burst(p.x,p.y-10,"#6cfefa",32);this.fx("die")}
 }
 shot(x,y,vx,vy,options={}){
  this.bullets.push({x,y,vx,vy,life:2.7,age:0,r:4,dmg:2,color:"#ff4269",...options});
 }

 // A magnetic catch accepts lobs and waves as well as straight shots.
 activate(site){
  if(site.on)return;
  site.on=true;site.path.off=false;site.linkedAt=this.time;
  this.pulse(site.x,177,weaponColor(site.weapon),17,"link");
  for(const q of this.platforms)if(q.rail&&q.x>=site.x&&q.x<site.end){
   q.off=true;q.fold=this.time;this.burst(q.x+q.w/2,q.y,weaponColor(site.weapon),7)
  }
  this.shake=.095;this.fx("link");this.say("LINKED +2 HP");
  this.p.hp=Math.min(this.maxHP,this.p.hp+2);
  for(let x=site.x;x<site.end;x+=22)this.burst(x,184,weaponColor(site.weapon),6);
 }
 fire(){
  const p=this.p,d=p.dir,x=p.x+14*d,y=p.y-15,n=this.weapon;
  const big=p.charge>=.72,power=big?5:1;
  p.charge=0;p.muzzle=.13;p.heavy=big;
  const shoot=(v=409,dy=0,opts={})=>this.shot(x,y,v*d,dy,{mine:true,n,r:big?8:4,dmg:power,color:weaponColor(n),big,...opts});
  let focus=this.sites.find(s=>!s.on&&s.weapon===n&&s.x-p.x<162&&s.end>p.x&&d>0);
  if(focus)this.activate(focus);
  switch(n){
   case 1:for(let i=-1;i<=1;i++)shoot(359,i*102,{dmg:big?3:1});break;
   case 2:shoot(352,85,{bounce:true,r:6,dmg:power+1});break;
   case 3:shoot(355,-81,{gravity:242,dmg:power+2,r:7});break;
   case 4:shoot(481,0,{pierce:true,dmg:power+1});break;
   case 5:shoot(382,0,{wave:true,r:6,dmg:power+1});break;
   case 6:shoot(456,0,{r:6,dmg:power+1,chain:true});break;
   case 7:shoot(320,0,{pierce:true,r:7,dmg:power+2});break;
   case 8:for(let i=-1;i<=1;i++)shoot(451,i*55,{pierce:true,dmg:big?3:1,r:3});break;
   case 9:shoot(318,0,{seek:true,r:5,dmg:power+1});break;
   case 10:shoot(500,0,{r:9,pierce:true,dmg:power+3});break;
   default:shoot();
  }
  this.fx(big?"power":"shot");
 }
 enemy(e,dt){
  const p=this.p,q=e.home;
  if(e.hp<=0||e.x-this.cam>this.width+16||e.x<this.cam-50||this.boss)return;
  if(e.frost>0){e.frost-=dt;e.hit-=dt;return}
  e.age+=dt;e.cd-=dt;e.hit-=dt;
  let t=e.age,tx=p.x-e.x,ty=p.y-e.y,dir=Math.sign(tx)||1;e.face=dir;
  e.y=q.y;
  if(e.type==="u"){
   const reach=Math.max(16,q.w/2-15),bob=(v,h)=>Math.max(0,Math.sin(t*v))*h;
   e.x=q.x+q.w/2+Math.cos(t*(1.1+this.id*.139))*reach;
   switch(this.id){
    case 0:e.y-=bob(3,26);break;
    case 1:e.y-=40+Math.cos(t*4)*36;break;
    case 2:e.x=q.x+q.w*.65;e.y-=bob(3,14);break;
    case 3:e.x=q.x+q.w/2+Math.tanh(Math.sin(t*3)*2)*reach;break;
    case 4:e.y-=34+Math.sin(t*3)*26;break;
    case 5:e.y-=bob(4,44);break;
    case 6:e.x=q.x+q.w*.7;break;
    case 7:e.y-=42+Math.cos(t*2.5)*22;break;
    case 8:e.y-=bob(3.6,51);break;
    case 9:e.y-=24+Math.cos(t*2)*23;break;
   }
   if(e.cd<=0&&Math.abs(tx)<240&&![0,3,8].includes(this.id)){
    let d=this.id;e.cd=2.6;
    if(d===2||d===6)this.shot(e.x,e.y-14,dir*124,d===2?-117:0,{gravity:d===2?238:0,r:6});
    else if(d===5)this.shot(e.x,e.y-10,dir*165,0);
    else for(let n=0;n<=(d===7||d===9?1:0);n++)this.shot(e.x,e.y-9,dir*122,clamp(ty,-45,80)-48*n,{wave:d===4});
   }
  }
  if(e.type==="b"){e.y-=32+Math.sin(t*3)*23;e.x=q.x+q.w*.5+Math.cos(t*2)*38}
  if(e.type==="h")e.y-=Math.max(0,Math.sin(t*4))*49;
  if("sgh".includes(e.type)){
   e.x+=e.dir*dt*(e.type==="s"?58:e.type==="g"?33:47);
   if(e.x<q.x+13)e.dir=1;
   if(e.x>q.x+q.w-13)e.dir=-1;
  }
  if(e.cd<=0&&"tbgm".includes(e.type)&&Math.abs(tx)<295){
   e.cd=e.type==="t"?1.8:2.4;
   const a=Math.atan2(ty-3,tx);
   if(e.type==="m")this.shot(e.x,e.y-17,clamp(tx*1.05,-175,175),-166,{gravity:355,r:6});
   else this.shot(e.x,e.y-12,Math.cos(a)*113,Math.sin(a)*113);
  }
  if(Math.abs(e.x-p.x)<17&&Math.abs(e.y-p.y-3)<20)this.hurt(2,e.x);
 }
 crossing(dt){
  const p=this.p,x=this.barrage;
  this.surge+=dt;
  if(this.id===2){
   this.lava=Math.min(x+655,Math.max(x-125+this.surge*138,p.x-160));
   if(p.x<this.lava+7)this.hurt(3,this.lava);
  }
  this.nextVolley-=dt;
  if(this.nextVolley<=0&&!this.alert){
   this.alert={timer:.64,x:clamp(p.x+Math.sign(p.vx)*113,x+75,x+663),high:this.salvo%2};
   this.fx("warn");
  }
  if(this.alert&&(this.alert.timer-=dt)<=0){
   const at=this.alert.x,i=this.salvo++,hi=i%2===1,front=Math.min(x+728,p.x+254);
   const shoot=(sx,y,vx,vy,opts={})=>this.shot(sx,y,vx,vy,{r:6,color:"#ff444e",...opts});
   switch(this.id){
    case 0:this.danger={type:"root",x:at,y:183,w:17,h:12,ttl:.73};break;
    case 1:shoot(front,hi?133:183,-196,0);shoot(front+23,hi?133:183,-196,0);break;
    case 3:for(let j=-1;j<2;j++)shoot(at+j*37,14,0,213,{icicle:true});break;
    case 2:for(let j=-1;j<2;j++)shoot(at+j*39,214,0,-269,{gravity:349});break;
    case 4:shoot(front,161,-156,0,{wave:true,r:9});break;
    case 5:this.danger={type:"bolt",x:at,y:105,w:11,h:93,ttl:.27};break;
    case 6:shoot(front,181,-152,0,{r:13,rock:true});break;
    case 7:for(let j=-1;j<=1;j++)shoot(at,51,91*j,135,{bounce:true,r:6,prism:true});break;
    case 8:this.danger={type:"train",x:front,y:hi?127:181,vx:-312,w:45,h:13,ttl:1.6};break;
    case 9:for(let j=-1;j<=1;j++)shoot(at+87+j*62,18,-95,179,{r:8});break;
   }
   this.fx("attack");this.alert=null;this.nextVolley=this.id===8?.96:.59;
  }
 }
 startBoss(){
  const hp=32+stages[this.id].rank*9;
  this.boss={x:this.door+this.width-66,y:196,hp,max:hp,age:0,cd:1.75,turn:0,hit:0,dir:-1};
  this.bullets=[];this.p.hp=this.maxHP;this.say(stages[this.id].boss);this.fx("alarm");
 }
 // Attacks have a visible wind-up. All jumps and rushes use a fixed landing target.
 guardian(dt){
  const b=this.boss,p=this.p;
  b.age+=dt;b.cd-=dt;b.hit-=dt;b.recovery=Math.max(0,(b.recovery||0)-dt);
  let angry=b.hp<=b.max/2, left=this.door+44,right=this.door+this.width-44;
  if(angry&&!b.awake){b.awake=true;this.fx("alarm");this.say("OVERDRIVE");this.burst(b.x,b.y-28,weaponColor(this.id+1),22)}
  if(b.move){
   let m=b.move, f=clamp((b.age-m.at)/m.dur,0,1);
   b.x=m.x+(m.target-m.x)*f;b.y=196-4*m.h*f*(1-f);
   if(f>=1){b.move=null;this.shake=.075;this.fx("thud");this.burst(b.x,194,"#ffbf4b",10)}
  }else b.dir=p.x<b.x?-1:1;
  const d=b.dir;
  if(b.cd<=.54&&!b.warn){
   b.warn=true;b.aim=p.x;b.aimY=p.y-12;
   this.fx("warn");
  }
  if(b.cd<=0){
   let i=b.turn++,x=b.x+d*13,y=b.y-19;
   const emit=(vx,vy,opts={})=>this.shot(x,y,vx,vy,{r:5,color:"#ff4b68",...opts});
   const fan=(count,spread=.24,v=147)=>{
    let a=Math.atan2(b.aimY-y,b.aim-x);
    for(let j=0;j<count;j++){
     let angle=a+spread*(j-(count-1)*.5);
     emit(Math.cos(angle)*v,Math.sin(angle)*v);
    }
   };
   const move=(h,dur,target=b.x>(left+right)/2?left:right)=>b.move={x:b.x,at:b.age,target,h,dur};
   const rain=(n,fall=155)=>{
    for(let j=0;j<n;j++)this.shot(clamp(b.aim+(j-(n-1)/2)*59,left-16,right+16),-j*17,0,fall,{r:6,icicle:true});
   };
   b.warn=false;b.recovery=.32;b.cd=angry?1.49:1.87;this.fx("attack");
   const odd=i%2;
   switch(this.id){
    case 0:if(odd)move(82,1.02);else fan(angry?5:3,.32,134);break;
    case 1:if(odd)move(38,1.12);else for(let j=0;j<(angry?3:2);j++)emit(d*(137+j*41),-127,{gravity:326,bounce:true});break;
    case 3:if(odd){move(98,1.21);if(angry)fan(1)}else rain(angry?5:3);break;
    case 2:if(odd)move(91,.98,clamp(b.aim,left,right));else for(let j=0;j<(angry?5:3);j++)emit(d*(77+j*45),-222,{gravity:311,r:7});break;
    case 4:if(odd)move(133,1.16);else for(let j=0;j<(angry?3:2);j++)emit(d*(134+j*51),0,{wave:true,r:7});break;
    case 5:if(odd)move(0,.93);else fan(angry?5:3,.19,201);break;
    case 6:if(odd)move(117,1.02);else{emit(d*164,0,{floor:true,r:9});if(angry)rain(2,117)}break;
    case 7:if(odd)move(110,1.15);else for(let j=0;j<(angry?3:2);j++)emit(60*d,-88-j*27,{seek:true,life:2.2});break;
    case 8:if(odd){move(125,1.1,clamp(b.aim,left,right));rain(2)}else for(let j=0;j<(angry?5:3);j++)emit(d*(94+j*28),-62,{wave:true,gravity:51});break;
    case 9:if(i%3===2){move(0,1.06);rain(3)}else if(odd){move(111,1.14);rain(angry?5:3)}else fan(angry?7:5,.24,179);break;
   }
  }
  if(Math.abs(p.x-b.x)<22&&Math.abs(p.y-b.y+9)<34)this.hurt(3,b.x);
 }
 projectiles(dt){
  const p=this.p,b=this.boss;
  for(const a of this.bullets){
   a.age+=dt;a.life-=dt;
   if(a.seek){
    const target=a.mine?b||this.enemies.filter(e=>e.hp>0&&Math.abs(e.x-a.x)<235).sort((c,d)=>Math.abs(c.x-a.x)-Math.abs(d.x-a.x))[0]:p;
    if(target&&(a.mine||a.age<1.28)){
     const angle=Math.atan2(target.y-(b&&a.mine?18:12)-a.y,target.x-a.x);
     const v=a.mine?296:142,f=a.mine?.24:.055;
     a.vx+=(Math.cos(angle)*v-a.vx)*f;a.vy+=(Math.sin(angle)*v-a.vy)*f;
    }
   }
   a.x+=a.vx*dt;a.vy+=(a.gravity||0)*dt;
   a.y+=a.vy*dt+(a.wave?Math.cos(a.age*13)*(a.mine?156:211)*dt:0);
   if(a.bounce&&(a.y>190||a.y<47)){
    a.vy=a.y>190?-(a.gravity?152:128):128;a.y=clamp(a.y,47,190);
   }
   if(a.floor)a.y=Math.min(186,a.y+dt*125);
   if(a.y>267||a.x<this.cam-45||a.x>this.cam+this.width+45||a.life<=0)continue;
   if(!a.mine){
    if(Math.abs(a.x-p.x)<a.r+6&&Math.abs(a.y-p.y+13)<a.r+11){
     this.hurt(a.dmg,a.x);a.life=0;
    }
    continue;
   }
   if(!b)for(const pod of this.pods){
    if(pod.open||Math.abs(pod.x-a.x)>a.r+8||Math.abs(pod.y-12-a.y)>a.r+9)continue;
    pod.open=true;
    const tint=weaponColor(this.id+1);
    this.pulse(pod.x,pod.y-12,tint,18,"pod");this.burst(pod.x,pod.y-10,tint,9);this.fx("pop");
    this.loot.push({x:pod.x,y:pod.y-16,repair:true});
   }
   for(let s of this.sites)if(s.weapon===a.n&&!s.on&&Math.abs(a.x-s.x)<15&&a.y>142)this.activate(s);
   if(b&&Math.abs(a.x-b.x)<24+a.r&&Math.abs(a.y-b.y+32)<32+a.r){
    a.life=0;
    if(b.age<.6)continue;
    b.hp-=a.dmg*(a.n===stages[this.id].weak?2:1);b.hit=.085;
    this.burst(a.x,a.y,a.color,3);
    if(b.hp<=0){
     this.win=2.05;this.shake=.28;
     for(let i=0;i<5;i++){this.pulse(b.x+Math.sin(i*4)*21,b.y-32+Math.cos(i*4)*18,weaponColor(this.id+1),28+i*4);this.events.at(-1).start+=i*.14}
     this.burst(b.x,b.y-20,stages[this.id].pal[5],52);
     this.bullets=[];this.fx("win");return;
    }
   }else if(!b)for(let e of this.enemies){
    if(e.hp<=0||e===a.last||Math.abs(a.x-e.x)>a.r+12||Math.abs(a.y-e.y+12)>a.r+13)continue;
    a.last=e;e.hit=.09;e.hp-=a.dmg;
    if(a.n===4)e.frost=1.3;
    if(a.chain)for(const v of this.enemies)if(v!==e&&v.hp>0&&Math.abs(v.x-e.x)<220){
     v.hp-=3;v.hit=.13;if(v.hp<=0)this.pulse(v.x,v.y-13,a.color,17);
     for(let l=0;l<=10;l++)this.burst(e.x+(v.x-e.x)*l*.1,e.y-10+(v.y-e.y)*l*.1,a.color,1);
    }
    this.burst(a.x,a.y,a.color,3);
    if(e.hp<=0){this.pulse(e.x,e.y-12,a.color,19);this.fx("pop");this.burst(e.x,e.y-12,"#ff8041",12)}
    if(!a.pierce){a.life=0;break}
   }
  }
  this.bullets=this.bullets.filter(a=>a.life>0&&a.x>this.cam-46&&a.x<this.cam+this.width+46&&a.y<268);
 }
 update(k,width,dt=1/60){
  this.width=width;
  const p=this.p;
  this.time+=dt;this.shake-=dt;this.msgTime-=dt;
  if(this.events.length)this.events=this.events.filter(event=>this.time-event.start<.61);
  for(const a of this.parts){a.life-=dt;a.x+=a.vx*dt;a.vy+=218*dt;a.y+=a.vy*dt}
  this.parts=this.parts.filter(a=>a.life>0);
  if(this.dead){this.dead-=dt;if(this.dead<=0){this.spawn();this.say("REBOOTED")}return}
  if(this.win){this.win-=dt;if(this.win<=0)return "clear";return}
  for(const q of this.platforms){
   const y=q.y;
   if(q.type==="v")q.y=q.base-13*Math.sin(this.time*2.2+q.x);
   if(q.fall>0){q.fall+=dt;q.y=q.base+540*Math.max(0,q.fall-.44)**2;if(q.fall>2.8){q.fall=0;q.y=q.base}}
   if(!q.off&&p.base===q&&p.ground)p.y+=q.y-y;
  }
  p.boost=(p.boost||0)-dt;
  if(this.danger){
   const d=this.danger;
   d.ttl-=dt;d.x+=(d.vx||0)*dt;
   if(d.ttl<=0)this.danger=null;
   else if(Math.abs(p.x-d.x)<d.w+6&&Math.abs(p.y-14-d.y)<d.h+11)this.hurt(3,d.x);
  }
  p.land=Math.max(0,p.land-dt);p.inv-=dt;p.muzzle-=dt;p.dash-=dt;p.cool-=dt;p.buffer-=dt;
  if(p.ground){p.grace=.105;p.airDash=false;p.flown=false}else p.grace-=dt;
  if(k.jumpPress){
   // The pressure dome, sky turbines and orbital ring permit extra aerial movement.
   if(!p.ground&&p.grace<=0&&p.boost<=0&&p.y>91&&(this.id===4||!p.flown&&(this.id===1||this.id===9))){
    p.vy=this.id===4?-269:-301;p.airDash=false;p.flown=true;p.dash=0;p.boost=.28;p.buffer=0;
    this.fx("jump");this.burst(p.x,p.y,weaponColor(this.id+1),10)
   }else p.buffer=.135
  }
  const input=Number(!!k.right)-Number(!!k.left);
  if(input&&p.dash<=0)p.dir=input;
  if(p.buffer>0&&p.grace>0){
   p.vy=-impulse;p.buffer=0;p.grace=0;p.dash=0;p.ground=false;
   this.burst(p.x,p.y,"#beecff",4);this.fx("jump");
  }
  if(k.dashPress&&p.cool<=0&&!p.airDash){
   p.dash=.166;p.cool=.86;p.airDash=true;p.vy=0;this.fx("dash");
  }
  let oldY=p.y;
  if(p.dash>0){p.vx=p.dir*322;this.burst(p.x-p.dir*9,p.y-9,"#4beeff",2,-76*p.dir)}
  else{
   if(!k.jump&&p.vy< -134&&!p.launched)p.vy+=dt*1210;
   if(p.vy>=0)p.launched=false;
   p.vy=Math.min(420,p.vy+grav*dt);
   let deck=p.ground&&p.base?.type;
   let target=input*speed+(deck==="l"?-23:deck==="r"?29:0);
   if(deck==="k"&&this.id===1&&input>0&&p.x<this.barrage+560)target+=93;
   if(deck==="k"&&this.id===6&&input>0&&p.x<this.barrage+560)target+=55;
   p.vx+=(target-p.vx)*(deck==="i"?.105:.43);
  }
  p.x=clamp(p.x+p.vx*dt,this.boss?this.door+13:Math.max(10,this.start-75),this.door+width-15);
  p.y+=p.vy*dt;p.ground=false;p.base=null;
  for(let q of this.platforms){
   if(q.off||p.x<q.x-5||p.x>q.x+q.w+5||q.y>272)continue;
   if(p.vy>=0&&oldY<=q.y+1&&p.y>=q.y-.01){
    if(p.vy>165&&q.type!=="a"){
     p.land=.16;p.impact=Math.min(p.vy/340,1);this.pulse(p.x,q.y-2,weaponColor(this.weapon),14,"land");
    }
    p.base=q;p.y=q.y;p.vy=0;p.ground=true;p.launched=false;
    if(q.type==="f"&&!q.fall)q.fall=.01;
    let mid=Math.abs(p.x-q.x-q.w/2);
    if(q.type==="a"&&mid<32){p.vy=-455;p.ground=false;p.grace=0;p.launched=true;this.fx("jump");this.burst(p.x,p.y,"#ffdd44")}
    if((q.type==="z"||q.type==="p"&&jetOn(this.time))&&mid<16)this.hurt(2,q.x+q.w/2);
    break;
   }
  }
  for(const s of this.sites)if(!s.bridge&&!s.on&&p.y>166&&p.x>s.x+43&&p.x<s.end){
   for(let offset of [62,151,238]){
    const center=s.x+offset;
    if(Math.abs(center-p.x)<16)this.hurt(2,center);
   }
  }
  if(p.y>265){this.hurt(0,p.x,true);return}
  if(p.ground)p.step+=Math.abs(p.vx)*dt/5;
  // A held control only charges. A deliberate release fires one volley.
  if(k.fireRelease)this.fire();
  if(k.fire)p.charge=Math.min(.72,p.charge+dt);
  else p.charge=0;
  for(let i=0;i<this.beacons.length;i++){
   const at=this.beacons[i];
   if(p.x>=at&&this.start<at){
    this.start=at;this.fx("save");this.beaconNote=this.time+1.5;
    if(i===1){p.hp=this.maxHP;this.say(gateTips[this.id]);this.surge=0}
    if(i===3)this.say("WARDEN AHEAD")
   }
  }
  if(p.x>=this.door+24&&!this.boss)this.startBoss();
  const lead=width*.32*clamp((this.door-p.x)/270,0,1);
  this.cam=this.boss?this.door:clamp(Math.min(p.x-width*.16,Math.max(this.cam,p.x-lead)),0,this.door);
  if(!this.boss&&p.x>=this.barrage&&p.x<this.barrage+679)this.crossing(dt);
  else {this.alert=null;this.lava=0}
  if(this.boss){
   const b=this.boss;
   if(b.move)b.move.target=Math.min(b.move.target,this.door+width-44);
   this.guardian(dt);b.x=clamp(b.x,this.door+32,this.door+width-32)
  }
  else for(let e of this.enemies)this.enemy(e,dt);
  for(let item of this.loot)if(!item.got&&Math.abs(p.x-item.x)<14&&Math.abs(p.y-item.y-14)<18){
   item.got=true;this.fx("save");this.burst(item.x,item.y,"#ffe94a");
   if(item.star){this.stars|=item.star;this.say("VOLT CORE")}else p.hp=Math.min(this.maxHP,p.hp+(item.repair?1:6));
  }
  if(!this.dead)this.projectiles(dt);
 }
}
if(typeof module!=="undefined")module.exports={Run,makeMap,stages};
