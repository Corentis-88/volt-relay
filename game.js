"use strict";
const key="volt-relay:campaign:1";
let save={checkpoints:{},lastStage:0,clear:0,cells:Array(10).fill(0),sound:true,assist:false,calm:matchMedia("(prefers-reduced-motion: reduce)").matches},localOK=true;
try{Object.assign(save,JSON.parse(localStorage.getItem(key))||{})}catch{localOK=false}
function remember(){try{localStorage.setItem(key,JSON.stringify(save))}catch{localOK=false}}
// One mixer. Unlock in a gesture, switch music at the arena door.
let mixer,master,track,trackID="",volume,filter,outgoing;
const bank={};
async function decode(id,ext){
 try{
  const raw=await (await fetch("assets/"+id+"."+ext)).arrayBuffer();
  bank[id]=await mixer.decodeAudioData(raw);syncScore();
 }catch{}
}
function unlock(){
 if(!save.sound)return;
 try{
  if(!mixer){
   mixer=new (window.AudioContext||window.webkitAudioContext)();
   master=mixer.createGain();master.gain.value=.85;master.connect(mixer.destination);
   volume=mixer.createGain();filter=mixer.createBiquadFilter();
   filter.type="lowpass";filter.Q.value=-4;filter.frequency.value=19000;
   volume.connect(filter);filter.connect(master);
   for(let id of ["drive","duel"])decode(id,"mp3");
   for(let id of ["latch","brass","seat","receiver"])decode(id,"wav");
  }
  if(mixer.state!=="running")mixer.resume().catch(()=>{});
  syncScore()
 }catch{}
}
function syncScore(){
 if(!mixer)return;
 const live=scene==="play"||scene==="pause"||scene==="wheel";
 const id=live&&run?.boss&&!run.win?"duel":"drive";
 let now=mixer.currentTime;
 master.gain.setTargetAtTime(save.sound&&!document.hidden?.85:0,now,.02);
 const dim=live&&scene!=="play",climax=id==="duel"&&run.boss.awake;
 volume.gain.setTargetAtTime(dim?.12:climax?.49:live?.44:.32,now,.065);
 filter.frequency.setTargetAtTime(dim?1350:id==="duel"&&!climax?8800:19000,now,.09);
 if(id!==trackID&&bank[id]){
  if(track){
   outgoing.gain.setTargetAtTime(.0001,now,.06);track.stop(now+.4)
  }
  outgoing=mixer.createGain();outgoing.gain.value=0;outgoing.connect(volume);
  const lane=outgoing;
  track=mixer.createBufferSource();track.buffer=bank[id];track.loop=true;
  track.connect(lane);track.onended=()=>lane.disconnect();track.start();trackID=id;
  lane.gain.setTargetAtTime(1,now,.07);
 }
 if(track)track.playbackRate.setTargetAtTime(climax?1.044:1,now,.48)
}
const tones={link:[376,1550,.28],jump:[240,750,.124],shot:[912,190,.076],dash:[470,80,.118],hit:[211,42,.18],pop:[157,53,.126],
 save:[725,1390,.16],click:[555,820,.066],die:[524,41,.6],power:[1288,89,.191],warn:[317,503,.12],win:[322,1570,.55],alarm:[144,533,.26],thud:[101,29,.16],attack:[275,67,.137]};
function sound(name){
 if(!save.sound||!mixer)return;
 const layer=({hit:"latch",dash:"seat",thud:"seat",power:"receiver",attack:"latch",pop:"seat",link:"brass",click:"brass",shot:"latch",win:"receiver"})[name];
 if(bank[layer]){
  const src=mixer.createBufferSource(),gain=mixer.createGain();
  src.buffer=bank[layer];src.playbackRate.value=name==="thud"?.38:name==="shot"?1.32:name==="pop"?.64:1;
  gain.gain.value=name==="shot"?.35:.76;src.connect(gain);gain.connect(master);src.start()
 }
 let [start,finish,length]=tones[name],o=mixer.createOscillator(),v=mixer.createGain(),time=mixer.currentTime;
 if(name==="shot")start+=weapon*45;
 o.type=["hit","dash","die","pop","attack"].includes(name)?"sawtooth":name==="shot"?"triangle":"square";
 o.frequency.setValueAtTime(start,time);o.frequency.exponentialRampToValueAtTime(finish,time+length);
 v.gain.setValueAtTime(.0001,time);v.gain.linearRampToValueAtTime(name==="shot"?.068:.044,time+.008);v.gain.exponentialRampToValueAtTime(.0001,time+length);
 o.connect(v);v.connect(master);o.start();o.stop(time+length+.01);
}

function toggleSound(){save.sound=!save.sound;if(save.sound)unlock();syncScore();remember()}
let pick=0;
let scene="title",selected=save.lastStage,run,buttons=[],weapon=0,hover="",pauseIndex=0,from="title",showTouch=navigator.maxTouchPoints>0,justWon=false;
let down={},held=new Map(),jumpPress=false,dashPress=false,fireRelease=false;
const count=n=>n.toString(2).split("1").length-1;
const total=()=>save.cells.reduce((n,b)=>n+count(b),0);
const clear=id=>!!(save.clear&1<<id);
const arsenal=()=>[0,...stages.filter(s=>clear(s.id)).map(s=>s.id+1)];
function release(){if(run)run.p.charge=0;held.clear();down={};jumpPress=dashPress=fireRelease=false}
function change(s){scene=s;buttons=[];hover="";release();pauseIndex=0;syncScore()}
function pause(){if(scene==="play"&&!run.dead&&!run.win)change("pause");else if(scene==="pause")change("play")}
function wheel(){
 if(scene==="wheel"){change("play");return}
 if(scene==="play"&&!run.dead&&!run.win){pick=weapon;change("wheel")}
}
function equip(n){
 if(!arsenal().includes(n))return;
 weapon=run.weapon=n;run.p.charge=0;run.say(weaponName(n));sound("click");
 if(scene==="wheel")change("play")
}
function help(){from=scene;change("guide")}
function launch(restart=false){
 if(restart===true){delete save.checkpoints[selected];remember()}
 const session=save.checkpoints[selected];
 const best=stages[selected].weak;save.lastStage=selected;remember();
 if(session&&arsenal().includes(session.weapon))weapon=session.weapon;
 else if(arsenal().includes(best))weapon=best;
 run=new Run(selected,save.assist,weapon,sound);
 run.maxHP+=Math.floor(total()/6)*2;run.p.hp=run.maxHP;
 if(session){
  run.start=run.beacons[session.flag]??(session.gate?run.door-104:run.checkpoint);
  run.stars=session.stars;
  for(const token of run.loot)if(run.stars&token.star)token.got=true;
  run.spawn();run.say(session.gate?"WARDEN AHEAD":run.start===run.checkpoint?gateTips[selected]:"CHECKPOINT")
 }
 change("play");sound("alarm")
}
function storeFlag(){
 save.lastStage=selected;
 save.checkpoints[selected]={flag:run.beacons.indexOf(run.start),gate:run.start===run.door-104,stars:run.stars,weapon};
 remember()
}

function swap(inc=1){
 const a=arsenal();
 if(a.length===1){run.say("DEFEAT A WARDEN FIRST");return}
 equip(a[(a.indexOf(weapon)+inc+a.length)%a.length])
}
function complete(){
 let first=!clear(selected);
 delete save.checkpoints[selected];
 save.clear|=1<<selected;
 save.lastStage=stages.find(s=>!clear(s.id))?.id??selected;save.cells[selected]|=run.stars;
 justWon=first&&save.clear===1023;weapon=selected+1;remember();change("clear")
}
function next(){
 if(justWon){change("ending");return}
 for(let j=1;j<=10;j++)if(!clear((selected+j)%10)){selected=(selected+j)%10;break}
 launch()
}
function resize(){
 const main=document.querySelector("main"),css=getComputedStyle(main);
 let w=main.clientWidth-parseFloat(css.paddingLeft)-parseFloat(css.paddingRight),h=main.clientHeight-parseFloat(css.paddingTop)-parseFloat(css.paddingBottom);
 W=clamp(Math.round(270*w/h),480,650);
 let f=Math.min(w/W,h/H);
 canvas.width=W*2;canvas.height=H*2;ctx.setTransform(2,0,0,2,0,0);canvas.style.width=Math.floor(W*f)+"px";canvas.style.height=Math.floor(H*f)+"px";ctx.imageSmoothingEnabled=false;
 if(w<h&&scene==="play")pause();
 release()
}
window.addEventListener("resize",resize);
document.addEventListener("visibilitychange",()=>{if(document.hidden){release();if(scene==="play")pause();}syncScore()});
window.addEventListener("blur",()=>{release();if(scene==="play")pause()});
const active=a=>!!down[a]||[...held.values()].includes(a);
function edge(a){if(a==="jump")jumpPress=true;if(a==="dash")dashPress=true}
const keys={ArrowRight:"right",KeyD:"right",ArrowLeft:"left",KeyA:"left",Space:"jump",ArrowUp:"jump",KeyW:"jump",KeyZ:"jump",KeyX:"fire",KeyJ:"fire",KeyC:"dash",ShiftLeft:"dash",KeyK:"dash"};
const pauseActions=[pause,()=>{change("play");wheel()},()=>{run.spawn();change("play")},()=>change("map"),help,()=>launch(true)];

window.addEventListener("keydown",e=>{
 const code=e.code,a=keys[code],ok=["Space","Enter","KeyZ","KeyX"].includes(code),back=["Escape","KeyP"].includes(code);
 const slot=code==="Backquote"?0:code.startsWith("Digit")?(Number(code[5])||10):-1;
 if(!a&&!back&&slot<0&&!["Enter","KeyV","KeyQ","KeyE","ArrowDown","KeyS","KeyM","KeyH","KeyB","KeyR"].includes(code))return;
 if(e.metaKey||e.ctrlKey||e.altKey)return;
 e.preventDefault();if(e.repeat)return;
 unlock();showTouch=false;
 if(code==="KeyM"){toggleSound();return}
 if(scene==="play"||scene==="wheel"){
  if(slot>=0){equip(slot);return}
  if(code==="KeyV"){wheel();return}
  if(scene==="wheel"){
   const list=arsenal(),n=list.indexOf(pick);
   if(back)wheel();else if(ok)equip(pick);
   else if(a==="left"||code==="KeyQ"||code==="ArrowUp")pick=list[(n+list.length-1)%list.length];
   else if(a==="right"||code==="KeyE"||code==="ArrowDown")pick=list[(n+1)%list.length];
   return
  }
  if(back)pause();
  else if(code==="KeyQ"||code==="KeyE")swap(code==="KeyQ"?-1:1);
  else if(a){if(!active(a))edge(a);down[a]=true}
  return
 }
 sound("click");
 if(scene==="pause"){
  if(back)pause();
  else if(code==="ArrowUp"||code==="KeyW")pauseIndex=(pauseIndex+5)%6;
  else if(code==="ArrowDown"||code==="KeyS")pauseIndex=(pauseIndex+1)%6;
  else if(code==="KeyV")swap();
  else if(ok)pauseActions[pauseIndex]();
 }else if(scene==="map"){
  if(back)change("title");
  else if(code==="KeyH")help();
  else if(code==="KeyR"&&save.clear===1023)change("ending");
  else if(code==="KeyB"){save.assist=!save.assist;remember()}
  else if(ok)launch();
  else if(a==="right")selected=(selected+1)%10;
  else if(a==="left")selected=(selected+9)%10;
  else if(["ArrowUp","ArrowDown","KeyW","KeyS"].includes(code))selected=(selected+5)%10;
 }else if(scene==="title"){if(ok)change("map");else if(code==="KeyH")help()}
 else if(scene==="clear"&&(ok||back)){if(back)change("map");else next()}
 else if(scene==="ending"&&(ok||back))change("map");
 else if(scene==="guide"&&(ok||back))change(from)
});
function finishFire(cancel=false){
 if(scene!=="play"||active("fire"))return;
 if(cancel)run.p.charge=0;
 else fireRelease=true;
}
window.addEventListener("keyup",e=>{
 const a=keys[e.code];
 if(!down[a])return;
 down[a]=false;
 if(a==="fire")finishFire();
});
function point(e){let r=canvas.getBoundingClientRect();return [(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height]}
function hit(x,y){return buttons.find(b=>x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h)}
function control(x,y){
 if(y<195)return "";
 if(x<126)return x<61?"left":"right";
 if(x>W-191)return x>W-66?"fire":x>W-128?"jump":"dash";
 return "";
}
function take(id,a){if(a&&!active(a))edge(a);held.set(id,a)}
canvas.addEventListener("pointerdown",e=>{
 e.preventDefault();unlock();canvas.setPointerCapture(e.pointerId);
 let [x,y]=point(e),b=hit(x,y);
 if(e.pointerType!=="mouse")showTouch=true;
 if(b){sound("click");b.fn();return}
 if(scene==="play"){
  showTouch=true;
  take(e.pointerId,control(x,y))
 }
});
canvas.addEventListener("pointermove",e=>{
 let [x,y]=point(e);hover=hit(x,y)?.id||"";
 if(scene==="play"&&held.has(e.pointerId)){
  let old=held.get(e.pointerId);
  if(old==="left"||old==="right")take(e.pointerId,x<61?"left":x<162?"right":"");
  else if(old==="fire"&&y>=195){
   const button=control(x,y);
   if(button==="jump"||button==="dash"){take(e.pointerId,button);finishFire()}
  }
  else if(!old&&y>=195)take(e.pointerId,control(x,y))
 }
});
for(let ev of ["pointerup","pointercancel","lostpointercapture"])canvas.addEventListener(ev,e=>{
 const a=held.get(e.pointerId);
 held.delete(e.pointerId);hover="";
 if(a==="fire")finishFire(ev!=="pointerup");
});
canvas.addEventListener("contextmenu",e=>e.preventDefault());

function target(id,x,y,w,h,fn){buttons.push({id,x,y,w,h,fn})}
function button(label,x,y,w,h,fn,hot=false,size=1){
 const a=hot||hover===label;
 oct(x-1,y-1,w+2,h+4,5,ink);oct(x,y,w,h,4,a?"#c25a26":"#0a1232");oct(x,y,w,h-3,4,a?gold:"#213760");
 R(x+5,y+1,w-10,1,a?"#fff4ad":"#5d88a6");
 text(label,x+w/2,y+(h-3-7*size)/2,a?"#26142c":white,size,"center",a?0:1);
 target(label,x,y,w,h,fn)
}
function icon(x,y,type,fn){
 oct(x,y,28,25,5,ink);oct(x+1,y+1,26,23,5,"#173158");R(x+5,y+1,18,1,"#5595ac");
 if(type==="audio"){
  R(x+6,y+10,4,6,white);for(let i=0;i<5;i++)R(x+9+i,y+10-i,1,6+i*2,white);
  if(save.sound){R(x+16,y+10,2,6,mint);R(x+20,y+8,2,10,mint)}
  else{line(x+16,y+10,x+21,y+15,coral,2);line(x+21,y+10,x+16,y+15,coral,2)}
 }else if(type==="pause"){R(x+8,y+6,4,13,white);R(x+16,y+6,4,13,white)}
 else if(type==="full")for(let i of [-1,1])for(let j of [-1,1]){R(x+13+7*i,y+12+6*j,2,-5*j,white);R(x+13+7*i,y+12+6*j,2-5*i,2,white)}
 else text(type,x+14,y+6,white,2,"center");
 target(type,x-4,y-3,36,32,fn)
}

function wide(x,y,w,h,c,cut=7){
 poly(c,x+cut,y,x+w,y,x+w-cut,y+h,x,y+h)
}
function launchButton(label,x,y,w,h,fn){
 const lit=hover===label, mid=y+h*.5;
 wide(x-3,y-2,w+6,h+6,ink,10);wide(x,y,w,h+2,"#b33819",10);wide(x,y,w,h-2,lit?white:gold,10);
 wide(x+4,y+1,w-6,h/2-2,lit?"#fffbcd":"#ffde72",5);
 R(x+11,y,w-12,1,white);
 let s=label.length>10?1:2;
 text(label,x+w*.5-9,mid-1-s*3.5,ink,s,"center");
 for(let j=0;j<2;j++){
  let u=x+w-29+j*6+(save.calm?0:Math.floor(clock*2)%2);
  poly(ink,u,mid-7,u+4,mid-7,u+9,mid-1,u+3,mid+5,u-1,mid+5,u+4,mid-1)
 }
 target(label,x,y,w,h,fn)
}
const glyph={
 V:["11000011","11000011","11000011","11000011","11000011","01100110","01100110","00111100","00011000"],
 O:["01111110","11111111","11000011","11000011","11000011","11000011","11000011","11111111","01111110"],
 L:["1100000","1100000","1100000","1100000","1100000","1100000","1100000","1111111","1111111"],
 T:["11111111","11111111","00011000","00011000","00011000","00011000","00011000","00011000","00011000"],
 R:["1111110","1111111","1100011","1100011","1111110","1111100","1101110","1100111","1100011"],
 E:["111111","111111","110000","110000","111110","110000","110000","111111","111111"],
 A:["0011100","0111110","1100011","1100011","1111111","1111111","1100011","1100011","1100011"],
 Y:["1100011","1100011","1100011","0110110","0011100","0011100","0011100","0011100","0011100"]
}
let logoLayer;
function logo(x,y){
 if(!logoLayer){
  logoLayer=document.createElement("canvas");logoLayer.width=220;logoLayer.height=120;
  let main=ctx;ctx=logoLayer.getContext("2d");
  for(let j=0;j<2;j++){
   const a=j?"RELAY":"VOLT",s=j?4:5,total=Array.from(a).reduce((n,c)=>n+glyph[c][0].length+1,-1)*s;
   const col=j?["#efffff","#acfdfc","#69f4fa","#40e1ff","#23cefc","#11a4f4","#0b96ee","#209bf2","#3abefb"]:["#fffbc8","#fff497","#ffe364","#ffce45","#ffaf2f","#ff9522","#ff7c18","#ff6825","#ff6320"];
   for(let [rad,drop,c] of [[4,8,"#076185"],[4,6,ink],[4,0,ink],[2,5,j?"#183d8c":"#9d2d24"],[1,2,j?"#1f62bd":"#e43d1a"],[0,0,""]]){
    let ox=111-total*.5+(j?-7:5),oy=drop+(j?60:12);
    for(let ch of a){
     const rows=glyph[ch];
     for(let i=0;i<rows.length;i++){
      for(let k=0;k<rows[i].length;k++)if(rows[i][k]==="1"){
       for(let m=0;m<s;m++){
        const dx=ox+k*s+(4-i-m/s)*s*.26,dy=oy+i*s+m;
        R(dx-rad,dy-rad,s+2*rad,1+2*rad,c||(!m&&(!i||rows[i-1][k]==="0")?white:col[i]));
       }
      }
     }
     ox+=(rows[0].length+1)*s;
    }
   }
  }
  ctx=main
 }
 ctx.drawImage(logoLayer,x-110,y-60);
 if(!save.calm&&Math.sin(clock*3)>.56){spark(x+72,y-47);spark(x-80,y+35)}
}
function full(){
 const root=document.documentElement;
 if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
 else root.requestFullscreen?.().then(()=>screen.orientation?.lock?.("landscape")).catch(()=>{})
}
function title(){
 R(0,0,W,H,"#091934");
 const img=assets.key;
 if(img.naturalWidth){
  // Preserve the framing of the runner and leave the lower ledge visible.
  blit(img,0,0,img.naturalWidth,img.naturalHeight,0,0,W,H,true);
  const g=ctx.createLinearGradient(0,0,W*.55,0);g.addColorStop(0,"#050e23af");g.addColorStop(.68,"#0b173567");g.addColorStop(1,"#02051d00");
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 }
 const x=Math.round(W*.235);
 logo(x,89);
 const cont=save.clear||Object.keys(save.checkpoints).length;
 launchButton(cont?"CONTINUE":"PLAY",x-77,155,154,33,()=>change("map"));
 button("HOW TO PLAY",x-54,199,108,23,help);
 icon(W-35,7,"audio",toggleSound);
 if(document.documentElement.requestFullscreen)icon(W-70,7,"full",full);
 text("CORENTIS",11,252,white,1,"left",2);
 if(!showTouch)text("ENTER TO START",W-12,252,white,1,"right",2);
 if(!save.calm)for(let i=0;i<17;i++){
  let u=(i*71+clock*12)%W,v=268-(i*113+clock*18)%111;
  if(u>W*.43&&v>146)R(u,v,2,1,gold)
 }
}
function grid(dim=.81){
 R(0,0,W,H,ink);vista(11,0,0,W,H);
 ctx.globalAlpha=dim;R(0,0,W,H,"#030d28");ctx.globalAlpha=1
}
function map(){
 grid(.66);
 const mid=Math.round(W/2),bw=78,x0=mid-208,st=stages[selected],win=clear(selected),con=save.checkpoints[selected],col=st.pal[5];
 R(0,0,W,37,"#050d25db");
 icon(9,6,"<",()=>change("title"));icon(W-38,6,"?",help);
 text("STAGE SELECT",50,12,white,2,"left",2);
 coreIcon(W-119,19,clock,17);text(total()+"/30",W-105,15,gold);
 text(count(save.clear)+"/10 ONLINE",mid+7,15,mint);
 for(let i=0;i<10;i++){
  let x=x0+(i%5)*85,y=i<5?45:123,sel=selected===i,l=stages[i],c=sel?gold:hover==="stage"+i?white:"#54789e";
  oct(x-3,y-3,bw+6,77,6,ink);oct(x-1,y-1,bw+2,72,4,c);R(x+1,y+1,bw-2,68,ink);

  const img=assets.wardens,pw=img.naturalWidth/5,ph=img.naturalHeight/2;
  blit(img,pw*(i%5)+5,ph*Math.floor(i/5)+ph*.09,pw-10,ph*.73,x+1,y+1,bw-2,55,true);
  R(x+1,y+56,bw-2,13,sel?gold:ink);
  text(l.boss,x+bw*.5,y+59,sel?ink:white,1,"center");
  if(sel){
   for(let f of [-1,1])for(let g of [-1,1]){
    let u=x+(f>0?bw:0),v=y+(g>0?70:0);
    R(u-1,v-1,3,-g*10,white);R(u-1,v-1,-f*10,3,white)
   }
  }
  if(clear(i)||save.checkpoints[i]){
   const u=x+bw-18,v=y+1;R(u,v,17,14,ink);
   if(save.checkpoints[i])text(">>",u+3,v+3,gold);
   else{line(u+2,v+6,u+5,v+9,mint,2);line(u+5,v+9,u+12,v+2,mint,2)}
  }
  for(let j=0;j<3;j++)if(save.cells[i]&1<<j)coreIcon(x+8+11*j,y+49,clock,11);
  target("stage"+i,x-2,y-2,bw+4,74,()=>{if(selected===i)launch();else selected=i})
 }
 R(0,201,W,69,"#050d25f5");R(0,201,W,1,steel);
 text(st.name,14,211,col,2,"left",1);
 text("GAIN "+st.gun,15,232,white);text("WEAK TO "+weaponName(st.weak),15,248,arsenal().includes(st.weak)?mint:"#bed8ed");
 let cx=mid+2;
 if(save.clear===1023)button("ENDING",cx-44,207,88,21,()=>change("ending"));
 else text("THREAT "+"+".repeat(st.rank),cx,214,gold,1,"center");
 button(save.assist?"ASSIST ON":"ASSIST OFF",cx-49,233,98,24,()=>{save.assist=!save.assist;remember()},save.assist);
 launchButton(con?"RESUME":win?"REPLAY":"START",W-146,216,132,36,launch)
}
function touchButtons(){
 const layout=[["left",33],["right",91],["dash",W-158],["jump",W-96],["fire",W-35]];
 for(let [a,x] of layout){
  const on=active(a),y=233,c=a==="fire"?gold:a==="jump"?mint:white;
  if(!showTouch){
   text(({left:"<",right:">",jump:"Z JUMP",fire:"X FIRE",dash:"C DASH"})[a],x,y,c,1,"center",1);continue
  }
  ctx.globalAlpha=on?1:.84;
  ball(x,y,26,ink);ball(x,y,24,on?white:c);ball(x,y,22,on?"#2e6e88":"#162948");ball(x,y,19,on?"#41789b":"#21395b");
  if(a==="fire"){
   ball(x,y-4,9,gold);ball(x,y-4,6,"#ff8425");spark(x,y-4,white);
   text("FIRE",x,y+8,on?mint:white,1,"center",1)
  }else if(a==="jump"){
   for(let j=-1;j<=1;j++){line(x-10,y+j,x,y-10+j,c,3);line(x,y-10+j,x+10,y+j,c,3)}R(x-2,y-5,6,16,c)
  }else if(a==="dash"){
   text(">>",x,y-8,run.p.cool>0?"#64769a":white,2,"center");
   R(x-11,y+11,22,2,ink);R(x-11,y+11,22*(1-clamp(run.p.cool/.86,0,1)),2,mint)
  }else{
   let d=a==="left"?-1:1;for(let j=0;j<12;j++)R(x-5*d+j*d,y-11+j,3,23-2*j,white)
  }
  ctx.globalAlpha=1;
 }
}
function hud(){
 const r=run,p=r.p,b=r.boss,st=stages[r.id];
 oct(6,5,114,26,4,ink);text("HP",11,10,white);R(28,10,86,8,"#35415b");
 R(28,10,86*Math.max(0,p.hp/r.maxHP),8,p.hp>r.maxHP*.28?mint:coral);
 for(let j=1;j<14;j++)R(28+86*j/14,10,1,8,ink);
 for(let i=0;i<3;i++)if(r.stars&1<<i)coreIcon(17+i*14,25,clock,12);else ring(17+i*14,24,4,steel);
 text(r.assist?"ASSIST":"NORMAL",112,22,"#c3d7e7",1,"right");
 oct(125,5,74,26,4,ink);text(">"+weaponName(weapon)+"<",162,11,weaponColor(weapon),1,"center");R(132,22,60,3,"#36446b");R(132,22,60*Math.min(1,p.charge/.72),3,gold);
 target("weapon",121,0,85,39,wheel);
 if(b){
  oct(W-235,5,191,26,4,ink);portrait(r.id,W-232,7,22);text(st.boss,W-126,9,white,1,"center");R(W-199,19,146,6,"#502845");
  R(W-199,19,Math.max(0,146*b.hp/b.max),6,coral)
 }else{
  oct(W-186,6,141,24,4,ink);text(st.name,W-115,10,white,1,"center");
  R(W-177,22,123,3,"#394b70");R(W-177,22,clamp(p.x/r.door,0,1)*123,3,st.pal[5]);
  for(const at of r.beacons)R(W-177+123*at/r.door,20,2,6,at<=r.start?mint:white)
 }
 icon(W-36,5,"pause",pause);
 R(0,209,W,61,"#060d267c");touchButtons();
 if(!showTouch){
  oct(W/2-65,226,130,22,4,ink);text("Q / E NEXT   V WHEEL",W/2,233,mint,1,"center")
 }else if(p.charge>=.72){
  oct(W/2-47,227,94,19,4,ink);text("RELEASE FIRE",W/2,233,gold,1,"center")
 }
 if(r.time<r.beaconNote){oct(W-122,34,71,16,4,ink);text("SAVED",W-86,38,mint,1,"center")}
 if(r.time<3.4&&r.time>1.69&&r.start===46&&[1,4,9].includes(r.id)){
  oct(W/2-95,42,190,19,4,ink);text(r.id===4?"TAP JUMP AGAIN TO SWIM":"DOUBLE JUMP ONLINE",W/2,48,mint,1,"center")
 }
 let label=r.dead?"REBOOTING":r.win?"RELAY ONLINE":r.msgTime>0?r.message:null;
 if(label){let w=label.length*12+30;oct(W/2-w/2,42,w,26,5,"#060d26df");text(label,W/2,48,gold,2,"center",1)}
}
function paused(){
 drawRun(run);R(0,0,W,270,"#03091bce");
 text("PAUSED",W/2,23,white,2,"center",2);
 let labels=["RESUME","POWERS  "+weaponName(weapon),"RETRY CHECKPOINT","STAGE SELECT","HOW TO PLAY","RESTART STAGE"];
 labels.forEach((a,i)=>button(a,W/2-99,47+i*32,198,27,pauseActions[i],i===pauseIndex));
 icon(W-37,7,"audio",toggleSound);
 button(save.calm?"SHAKE OFF":"SHAKE ON",12,7,80,26,()=>{save.calm=!save.calm;remember()});
 if(document.documentElement.requestFullscreen)icon(W-72,7,"full",full);
 text("WEAK VS "+weaponName(stages[selected].weak),W/2,246,mint,1,"center")
}
function tips(){
 grid(.91);let x=W/2;
 text("FIELD GUIDE",x,11,gold,2,"center",2);
 text("KESTREL / DEFEAT THE TEN WARDENS. RESTORE THE CITY.",x,35,mint,1,"center");
 let rows=[
  ["MOVE","LEFT / RIGHT","ARROWS OR A D"],
  ["JUMP","HOLD FOR HEIGHT","Z OR SPACE"],
  ["FIRE","TAP FIRE","TAP X"],
  ["DASH","DOUBLE CHEVRON","C OR SHIFT"],
  ["POWERS","TAP WEAPON","V OR Q / E"],
  ["PAUSE","TOP RIGHT","P OR ESC"]
 ];
 for(let i=0;i<rows.length;i++){
  let y=55+i*16;R(x-195,y-4,390,15,i%2?"#142849":"#182f54");
  text(rows[i][0],x-181,y,gold);text(rows[i][1],x-91,y);text(rows[i][2],x+63,y,cool)
 }
 let copy=["HOLD FIRE TO CHARGE. RELEASE TO SHOOT.",
 "ON TOUCH SLIDE FIRE TO JUMP FOR BOTH.",
 "USE THE NAMED POWER AT A SOCKET OR JUMP OVER IT.",
 "CLEAR STAGES TO BANK CORES. EVERY 6 ADD 2 HP.",
 "ASSIST GIVES EXTRA HEALTH AND LONGER HIT PROTECTION."];
 copy.forEach((s,i)=>text(s,x,158+i*13,i===2?mint:white,1,"center"));
 button("BACK",x-60,228,120,29,()=>change(from),true,2)
}
function powerWheel(){
 drawRun(run);R(0,0,W,H,"#030921dc");
 const x=W/2,y=133,chosen=pick>0?stages[pick-1]:null,weak=stages[selected].weak;
 for(let j=0;j<10;j++){
  const a=(j-2.5)*TAU/10,u=Math.round(x+Math.cos(a)*142),v=Math.round(y+Math.sin(a)*94);
  const id=j+1,un=clear(j),hot=pick===id,col=weaponColor(id);
  ring(u,v,23,hot?white:un?col:"#374873",2);ball(u,v,21,ink);
  if(un){
   helmet(j,u,v+10,30);
   if(hot)ring(u,v,25,col,1.5);
   if(id===weak)text("!",u+17,v-22,gold,2,"center",2);
   target("gun"+id,u-24,v-25,48,50,()=>equip(id))
  }else{
   oct(u-5,v-10,11,11,3,steel);R(u-3,v-8,7,9,ink);R(u-7,v-5,15,9,steel);R(u-1,v-3,3,3,ink)
  }
  const name=weaponName(id);R(u-23,v+8,46,11,ink);text(name,u,v+10,un?col:steel,1,"center")
 }
 text("POWER SELECT",x,y-48,cool,1,"center");
 text(weaponName(pick),x,y-27,weaponColor(pick),2,"center");
 text(chosen?chosen.attack:"HOLD TO CHARGE",x,y-5,white,1,"center");
 text(chosen?chosen.use:"WIN A WARDEN POWER",x,y+10,white,1,"center");
 button("PULSE",x-36,y+26,72,24,()=>equip(0),!pick);
 button("BACK",10,9,61,25,wheel);
 text("WEAK TO "+weaponName(weak),W-10,16,gold,1,"right");
 if(!showTouch)text("ARROWS + ENTER",W-8,252,white,1,"right")
}
function success(){
 const st=stages[selected],x=W/2;
 vista(selected,0,0,W,H);R(0,0,W,270,"#050c25ca");
 text("WARDEN DOWN",x,16,gold,2,"center",2);
 text(count(save.clear)+" / 10 RELAYS ONLINE",x,39,white,1,"center");
 halo(x+3,99,55,st.pal[5],.43);
 portrait(selected,x-127,61,69);hero(x+2,139,{dir:1,ground:true,vx:0},clock,2,selected+1);
 for(let i=0;i<3;i++){
  let u=x+71+i*24;
  if(save.cells[selected]&1<<i)coreIcon(u,97,clock,24);else ring(u,97,10,steel,2)
 }
 text(st.gun+" EQUIPPED",x,149,st.pal[5],2,"center",2);
 text(st.attack,x,171,white,1,"center");
 text(st.use+" IN "+stages[(selected+1)%10].name,x,193,mint,1,"center",1);
 button("STAGE SELECT",x-153,221,121,32,()=>change("map"));
 launchButton(justWon?"FINISH":"NEXT STAGE",x-15,221,172,32,next)
}
function ending(){
 vista(10,0,0,W,H,.5,1.02);
 R(0,0,W,50,"#050b22cf");text("THE CITY AWAKENS",W/2,12,white,2,"center",2);
 text("TEN WARDENS DOWN / EVERY RELAY ONLINE",W/2,33,gold,1,"center",1);
 for(let j=0;j<25;j++)if(!save.calm&&Math.sin(clock*4+j*13)>.3)spark((j*151)%W,53+(j*33)%130);
 R(0,202,W,68,"#050b22df");
 hero(W/2-145,207,{ground:true,vx:0,dir:1},clock,2.15,weapon);
 text(total()===30?"ALL 30 CORES RECOVERED":total()+" / 30 VOLT CORES",W/2,213,mint,1,"center");
 button("STAGE SELECT",W/2-64,230,128,26,()=>change("map"),true)
}
function draw(){
 buttons=[];
 switch(scene){
  case "title":title();break;case "map":map();break;case "guide":tips();break;
  case "wheel":powerWheel();break;case "pause":paused();break;case "play":drawRun(run);hud();break;
  case "clear":success();break;case "ending":ending();break;
 }
 if(!localOK&&scene==="map")text("SAVES OFF",W-78,2,coral)
}
let previous=performance.now(),remaining=0;
function tick(now){
 const dt=clamp((now-previous)/1000,0,.1);previous=now;clock+=dt;
 remaining+=dt;
 while(remaining>=1/60){
  if(scene==="play"){
   const priorStart=run.start,wasBoss=!!run.boss,wasAwake=!!run.boss?.awake;
   const result=run.update({left:active("left"),right:active("right"),jump:active("jump"),fire:active("fire"),fireRelease,jumpPress,dashPress},W);
   jumpPress=dashPress=fireRelease=false;
   if(wasBoss!==!!run.boss||wasAwake!==!!run.boss?.awake||run.win>0&&trackID==="duel")syncScore();
   if(run.start!==priorStart)storeFlag();
   if(result==="clear")complete();
  }
  remaining-=1/60;
 }
 draw();requestAnimationFrame(tick)
}
resize();draw();requestAnimationFrame(tick);
