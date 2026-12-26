"use strict";
// Wide scenery plates. Keep the horizon visible on extra-wide displays.
function vista(id,x,y,w,h,pan=.5,zoom=1){
 const img=id<6?assets.zones:assets.zones2;
 const sw=img.naturalWidth*.5,sh=img.naturalHeight/3;
 if(sw<1)return;
 let dw=Math.max(w,h*2)*zoom,dh=dw*.5;
 let u=(dw-w)*pan/dw,v=(dh-h)*.48/dh;
 blit(img,sw*(id%2)+4+u*(sw-8),sh*Math.floor(id%6/2)+4+v*(sh-8),(sw-8)*w/dw,(sh-8)*h/dh,x,y,w,h,true);
}
function sky(r){
 let {id,time:t,cam}=r;
 const [a,b,c,,,v]=stages[id].pal;
 vista(id,0,0,W,H,.5-.49*Math.cos(Math.PI*cam/r.door),1.18);
 // Layered machinery at city scale. Silhouettes scroll independently of the horizon.
 const base=Math.round(cam*.32);
 ctx.save();ctx.globalAlpha=.6;
 for(let j=Math.floor(base/219);j<(base+W)/219;j++){
  const x=j*219-base+36,top=102+(j*47)%60;
  if(id===0||id===4){
   for(let k=0;k<5;k++){
    let u=x+k*10,h=top+56+(k*11)%33;
    line(u+7,245,u,h,a,6);
    for(let f of [-1,1]){
     let leaf=f>0?b:a;
     poly(leaf,u+2,h+10,u-2+f*24,h-9,u+f*35,h-5,u+f*20,h,u+3,h+14)
    }
    for(let i=0;i<4;i++){
     const f=i%2?1:-1;
     poly(i%2?a:b,u,h+i*14,u+f*18,h+i*14-14,u+f*30,h+i*14-10,u+f*18,h+i*14-8,u,h+i*14+5);
    }
   }
  }else if(id===3||id===7){
   for(let i=0;i<4;i++){
    let u=x+i*21,h=top+(i*23)%70;
    poly(a,u-24,255,u-9,h+12,u+9,h,u+14,255);poly(b,u-9,h+12,u+9,h,u-3,231);line(u-9,h+12,u+9,h,c)
   }
  }else if(id===1||id===5||id===9){
   for(let f of [-1,1])line(x+f*10,210,x+f*3,top,a,3);
   R(x-2,top-24,3,26,a);R(x-3,top-25,6,2,v);
   for(let i=0;i<4;i++){R(x-11-i,top+i*9,22+i*2,4,a);R(x-8,top+i*9,9,1,c)}
   if(id===1){
    for(let i=0;i<3;i++){
     let u=t*1.3+i*TAU/3;
     line(x,top-1,x+Math.cos(u)*41,top+Math.sin(u)*41,b,3)
    }
   }else{
    for(let i=0;i<18;i++)line(x+219*i/18,top+Math.sin(i*Math.PI/18)*18,x+219*(i+1)/18,top+Math.sin((i+1)*Math.PI/18)*18,a)
   }
  }else{
   R(x-13,top,33,143,a);R(x-9,top-6,23,7,a);R(x-4,top-18,3,16,a);
   for(let i=0;i<4;i++)R(x-17,top+i*15,41,5,a);
   for(let i=0;i<6;i++)R(x-8,top+9+i*9,3+(i%3)*4,2,v)
  }
 }
 ctx.restore();
 const grad=ctx.createLinearGradient(0,86,0,245);grad.addColorStop(0,"#06102800");grad.addColorStop(.55,"#0811295c");grad.addColorStop(1,"#050725d9");ctx.fillStyle=grad;ctx.fillRect(0,85,W,186);
 if(!save.calm&&id===5&&Math.sin(t*2.5)>.999)R(0,0,W,180,"#fffddb25");
 if(id===2||id===4||id===7||id===8){
  R(0,234,W,37,b);
  for(let k=0;k<40;k++){
   let x=((k*83+Math.sin(k)*t*32+100000-cam*.8)%(W+30))-20;
   R(x,235+k*17%36,5+(k*27)%18,1+k%2,k%2?v:a)
  }
 }
 for(let k=0;k<35;k++){
  let n=t*(k%4+2),x=(k*131-cam*(.11+k%5*.09)+Math.sin(n*.49)*11+90000-n*4)%(W+30),y=(k*67+(id===2||id===4?-1:1)*n*5+90000)%245;
  if(id===5||id===8)line(x,y,x-3,y+9,"#aeeaff80");
  else if(id===0){R(x,y,3,2,k%2?"#b1ff7499":"#f9ff79c0");R(x+2,y-1,2,1,c)}
  else if(id===4)ring(x,y,1+k%3,"#b8f9ff91",.6);
  else if(id===9||id===7){if(Math.sin(t*2+k)>0)spark(x,y,lightStar)}
  else if(id===1||id===6)R(x,y,8+k%16,1,"#fff8d080");
  else R(x,y,1+k%2,2,id===2?gold:white)
 }
}
const lightStar="#fff7ef80";
function spike(x,y,c){
 for(let j=-1;j<=1;j++){
  let dx=x+10*j;
  poly(ink,dx-6,y,dx,y-17,dx+6,y);poly(c,dx-4,y,dx,y-14,dx+4,y);line(dx,y-12,dx+2,y-5,white)
 }
 R(x-16,y-3,32,4,ink);R(x-14,y-2,28,2,coral)
}
function deck(q,r){
 let {x,y,w,type:k}=q,{id,time:t}=r;const [a,b,c,d,h,v]=stages[id].pal;
 x=Math.round(x);y=Math.round(y);
 let lift=k==="v"||k==="f"||q.rail||k==="bridge",height=lift?14:Math.min(119,H-y+3);
 if(k==="bridge"){
  const col=weaponColor(stages[id].weak);
  R(x,y,w,11,ink);R(x,y,w,2,white);R(x,y+3,w,5,col);
  for(let i=0;i<w-3;i+=9){R(x+i,y+5,5,5,b);R(x+i,y+9,3,3,col)}
  if(id===1)for(let i=0;i<w-13;i+=13){
   let u=x+i,y1=y+5+Math.sin(i)*3;
   line(u,y1,u+12,y+11,"#478820",3);line(u+7,y+8,u+11,y+17,col,2);
   poly("#38b35c",u+9,y+14,u+1,y+12,u,y+9,u+4,y+9);
   poly("#90df38",u+10,y+14,u+4,y+6,u+6,y+4,u+11,y+8);
  }
  if(id===4)for(let i=0;i<w-8;i+=8)poly(cool,x+i,y+4,x+i+8,y+4,x+i+4,y+10+(i*27)%13);
  if(id===6)for(let i=0;i<w-12;i+=16)line(x+i,y+7,x+i+6,y+3,gold,2);
  if(id===8)for(let i=0;i<w-9;i+=10)R(x+i,y+8,6,1,"#ffecfc");
  return
 }
 R(x,y,w,height,ink);
 if(!lift){
  R(x+3,y+9,w-6,height-9,a);
  for(let j=0;j+25<w;j+=32){
   let u=x+j+3;
   R(u,y+12,26,2,b);R(u,y+14,26,1,ink);R(u+23,y+16,3,80,ink);
   R(u+2,y+16,20,1,b);R(u+1,y+18,2,21,ink);R(u+19,y+18,3,16,b);
   R(u+4,y+20,13,10,ink);R(u+4,y+30,13,1,b);
   if((j/32+Math.floor(x/16))%3===0){
    for(let i=0;i<3;i++)R(u+6,y+22+i*3,9,1,v);
   }else for(let i=0;i<3;i++)R(u+6,y+22+i*3,9,1,b);
   R(u+5,y+34,8,2,b);R(u+17,y+37,2,2,c);
   R(u,y+41,27,3,ink);R(u,y+46,28,1,b);
   for(let i=0;i<3;i++)line(u+1,y+66+i*6,u+20,y+48+i*6,b,2);
   if(!(j%64))R(u+28,y+16,1,52,b)
  }
  if(id===0||id===4)for(let j=2;j<w-14;j+=13){
   let len=5+(j*73+x*7)%18;
   R(x+j,y+6,3,len,b);R(x+j+2,y+6,1,len*.8,d);
   for(let i=7;i<len;i+=6){R(x+j-2,y+i,4,3,d);R(x+j+2,y+i+3,4,3,b)}
  }
 }
 R(x,y+2,w,6,b);R(x,y+8,w,2,ink);
 for(let j=0;j<w-6;j+=16){R(x+j,y+2,2,6,ink);R(x+j+4,y+4,2,2,c);R(x+j+7,y+4,6,1,a)}
 R(x,y,w,2,c);R(x+1,y+2,w-2,1,d);R(x+1,y,w-2,1,white);
 if(id===0||id===3||id===6||id===7){
  for(let j=1;j<w-6;j+=5){
   let off=(x+j*13)%4;
   if(id===0){R(x+j,y-off,3,off+2,h);R(x+j,y-off,1,2,white)}
   if(id===3||id===7){poly(c,x+j,y+2,x+j+4,y+2,x+j+2,y+2+off*2);R(x+j,y,4,2,white)}
   if(id===6)R(x+j,y+1,3,1,h);
  }
 }
 let mid=x+w/2;
 if(k==="l"||k==="r"){
  let dir=k==="l"?-1:1;
  R(x,y+1,w,7,ink);
  for(let i=6;i<w-5;i+=12){
   let u=x+i+dir*(Math.floor(t*28)%6-3);
   line(u-dir*3,y+2,u,y+4,v,2);line(u-dir*3,y+6,u,y+4,v,2)
  }
 }
 if(k==="z")spike(mid,y,coral);
 if(k==="v"){R(x+2,y+9,w-4,2,cool);for(let j of [-1,1]){let u=mid+j*(w/2-11);R(u-6,y+11,12,5,ink);R(u-4,y+15,8,2,cool);R(u-2,y+17,4,3+Math.sin(t*35)*2,white)}}
 if(k==="f"){
  for(let i=2;i<w-6;i+=12)line(x+i,y+9,x+i+4,y+5,q.fall>0?coral:gold,3);
  line(mid-2,y,mid+3,y+7,ink,2);line(mid+3,y+7,mid-1,y+12,ink,2)
 }
 if(k==="a"){
  oct(mid-34,y-4,68,14,3,ink);R(mid-31,y-3,62,5,gold);R(mid-30,y+3,60,3,copper);
  for(let j=-1;j<=1;j++){let u=mid+j*15,z=y-8-(t*10|0)%4;line(u-5,z,u,z-5,ink,4);line(u,z-5,u+5,z,ink,4);line(u-4,z+1,u+1,z-4,gold,2);line(u+1,z-4,u+6,z+1,gold,2)}
 }
 if(k==="p"){
  R(mid-16,y-3,32,8,ink);R(mid-13,y-2,26,2,coral);
  if(jetOn(t))fireJet(mid,y,t);else if(t%2.55>1.12)text("!",mid,y-19,gold,2,"center",2)
 }
 if(k==="gate"){
  oct(x+42,y-36,49,21,4,ink);text("BOSS >",x+67,y-29,gold,1,"center");
  R(x+65,y-15,4,15,ink)
 }
}
function fireJet(x,y,t){
 for(let i=0;i<6;i++){let u=x-12+i*5;let dy=16+Math.sin(t*23+i)*8;poly(coral,u-3,y,u+3,y-dy,u+6,y);poly(gold,u,y,u+1,y-dy*.7,u+5,y)}
 halo(x,y-8,20,orange,.7)
}
function relay(s,r){
 let {x,on,weapon,end}=s,lit=weaponColor(weapon),c=on?mint:lit,t=r.time,y=177;
 oct(x-10,y-12,20,31,4,ink);R(x-5,y,10,17,steel);oct(x-10,y-12,20,19,5,c);oct(x-8,y-10,16,15,5,slate);
 if(on){line(x-5,y-2,x-2,y+1,mint,2);line(x-2,y+1,x+4,y-6,mint,2)}
 else{
  ring(x,y-3,6,lit,2,t*3,4.3);ball(x,y-3,2,white);
  if(!s.bridge)for(let off of [62,151,238]){
   const u=x+off,j=r.id;
   if(j===0)spike(u,191,"#b6f54c");
   if(j===5)fireJet(u,195,t);
   if(j===2){
    ball(u,181,16,ink);ball(u,181,14,steel);
    for(let k=0;k<4;k++){let a=k*TAU/4+t*4;line(u-1,180,u+Math.sin(a)*10,181+Math.cos(a)*10,coral,4)}ball(u,181,3,white)
   }
   if(j===3||j===7){
    for(let i of [-1,0,1]){
     poly(ink,u-8+i*8,196,u+i*8,158+Math.abs(i)*12,u+8+i*8,196);poly(j===3?cool:"#d067ef",u-6+i*8,194,u+i*8,163+Math.abs(i)*12,u+6+i*8,194);line(u-1+i*8,174+Math.abs(i)*8,u+1+i*8,192,white)
    }
   }
   if(j===9){R(u-3,163,6,32,coral);R(u-1,163,2,32,white);R(u-8,160,16,5,ink);halo(u,181,12,coral)}
   R(u-14,193,28,3,coral)
  }
 }
 if(!on&&r.p.x>x-208&&r.p.x<end){
  const can=arsenal().includes(weapon);
  const str=can?(r.weapon===weapon?"FIRE ":"EQUIP ")+weaponName(weapon):"JUMP ACROSS";
  const anchor=clamp(x+60,r.cam+55,r.cam+W-55);
  oct(anchor-50,81,100,18,4,ink);R(anchor-42,81,84,1,c);text(str,anchor,87,c,1,"center")
 }
}

function runaway(r){
 const {time:t,barrage:start,danger:d,id}=r;
 if(r.p.x>=start&&r.p.x<start+690){
  if(id===1)for(let i=0;i<18;i++){
   let u=start+(i*35+t*195)%678;
   R(u,86+(i*23)%98,24,1,"#fff9ddad")
  }
  if(id===3)for(let i=0;i<42;i++){
   let u=r.cam+((i*83-t*180+300000)%W);
   line(u,55+(i*7+t*92)%144,u-9,62+(i*7+t*92)%144,"#e7ffffba")
  }
  if(id===6){
   R(start,179,721,3,"#4d1b29");R(start,179,721,1,"#d68256");
   for(let i=0;i<24;i++)R(start+i*31,182,4,13,"#6e342a");
   if(r.p.x<start+563&&r.p.ground){
    let x=r.p.x;
    oct(x-29,186,58,12,4,ink);R(x-25,188,50,6,copper);R(x-24,188,48,2,gold);
    for(let dx of [-20,20]){ball(x+dx,196,5,ink);ball(x+dx,196,3,steel)}
   }
  }
 }
 if(r.lava>0){
  let x=r.lava;
  for(let j=0;j<28;j++){
   let w=17*Math.sin(j*.49+t*6),y=196-j*4;
   R(x-180,y,172+w,5,"#ad211a");R(x-108,y,102+w,4,"#ef4314");R(x-27+w,y,25,5,orange);R(x-11+w,y,7,4,gold);R(x-5+w,y,4,3,white);
   if(!(j%4))R(x-43+w,y,17,4,gold)
  }
  halo(x-16,140,68,orange,.48)
 }
 if(!d)return;
 const {x,y}=d;
 if(d.type==="root"){
  spike(x,y+12,"#82e33e");
  for(let i of [-1,0,1]){let u=x+i*11;poly(ink,u-6,195,u-5,164,u+6,195);poly("#8de42f",u-4,194,u-4,171,u+3,194)}
 }
 if(d.type==="bolt"){
  R(x-14,33,28,163,"#ffb8295c");R(x-2,39,4,157,gold);
  for(let j=0;j<10;j++){
   let u=x+Math.sin(j*9+t*31)*9,w=x+Math.sin((j+1)*9+t*31)*9;
   line(u-3,36+j*16,w-3,52+j*16,"#d480ff",7);line(u-1,36+j*16,w-1,52+j*16,white,3)
  }
  halo(x,185,35,gold)
 }
 if(d.type==="train"){
  for(let j=0;j<6;j++)R(x+30,y-9+j*4,40+j*10,1,j%2?cool:"#ff0086");
  poly(ink,x-49,y+6,x-21,y-15,x+43,y-15,x+49,y+13,x-41,y+13);
  poly("#862bb3",x-46,y+6,x-19,y-13,x+42,y-13,x+45,y+8);
  poly("#ee4498",x-46,y+6,x-15,y-4,x+43,y-4,x+44,y+5);
  for(let j=0;j<5;j++)R(x-16+j*13,y-10,10,5,cool);
  R(x-37,y+5,81,2,white);R(x-46,y+4,9,4,gold);halo(x-42,y,16,coral,.8)
 }
}
function projectile(a,t,id){
 let {x,y,r,color:c,n}=a;
 if(!a.mine){
  if(a.rock){
   local(x,y);ctx.rotate(t*-7);oct(-14,-14,28,28,8,ink);oct(-12,-12,24,24,7,"#914338");oct(-8,-12,16,17,4,"#ce7858");R(-4,-10,7,4,gold);R(-6,0,6,5,"#863b30");end();return
  }
  if(a.prism)ring(x,y,11,"#ff96ff",1.5,t*4,4.2);
  const v=weaponColor(id+1);
  ball(x,y,r+2,ink);ball(x,y,r+1,"#fa2b54");ball(x,y,r-1,v);ball(x,y,Math.max(1,r-3),white);
  if(a.icicle)poly(coral,x-r,y+2,x+r,y+2,x,y+r+7);
  if(a.seek)ring(x,y,r+4,coral,2,t*9,3.8);
  return
 }
 let d=Math.sign(a.vx),len=n===10?34:a.big?19:8;
 local(x,y,d);
 line(-len,-1,0,0,ink,4);line(-len,0,0,0,c,2);
 if(n===6)for(let i=0;i<4;i++)line(-i*7,Math.sin(i+t*42)*4,-(i+1)*7,Math.sin(i+1+t*42)*4,c,2);
 if(n===1||n===8||n===4){poly(ink,-10,0,0,-6,9,0,-1,6);poly(c,-9,0,0,-5,7,0,-1,4);R(-3,-1,6,1,white)}
 else if(n===7){
  poly(ink,-8,-9,12,0,-8,8);poly(c,-7,-7,9,0,-7,6);for(let i=-1;i<2;i++)line(i*4,-4+i,i*3-3,3-i,white)
 }else{
  if(n===10||a.big)oct(-len,-r+2,len,r*2-4,3,c);
  ball(0,0,r+1,slate);ball(0,0,r,c);ball(0,-1,Math.max(1,r-2),white);
  if(n===2||n===5||n===9)ring(0,0,r+3,c,1.5,t*22,4.3);
 }
 if(a.big||n===10)halo(-3,0,20,c,.44);
 end()
}
function drawRun(r){
 const {p,id,boss:b,time:t,cam,weapon:w}=r;
 ctx.save();
 if(r.shake>0&&!save.calm)ctx.translate(Math.sin(t*98)*2,Math.sin(t*80)*2);
 sky(r);
 if(b){
  R(0,0,W,H,"#0d113d38");
  const c=weaponColor(id+1);
  for(let f of [-1,1]){
   const x=f>0?W-12:11;
   R(x-8,0,16,196,"#111636ec");R(x-1,0,3,196,steel);
   for(let i=0;i<6;i++){
    oct(x-11,i*32,22,23,4,ink);R(x-8,i*32+3,16,11,slate);R(x-6,i*32+16,12,2,b.awake?coral:c)
   }
  }
 }
 ctx.translate(-Math.round(cam),0);
 for(let q of r.platforms)if(!q.off&&q.x<cam+W+4&&q.x+q.w>cam-4&&q.y<270)deck(q,r);
 for(let q of r.platforms)if(q.off&&q.fold!=null&&t-q.fold<.28){
  const k=(t-q.fold)/.28;
  local(q.x+q.w/2,q.y);ctx.globalAlpha=1-k;ctx.scale(1-k,1-k*.6);
  oct(-q.w/2,0,q.w,10,3,ink);R(-q.w/2,0,q.w,3,mint);end()
 }
 for(let s of r.sites)if(s.x-50<cam+W&&s.end>cam-20)relay(s,r);
 for(let x of [r.checkpoint,r.door-104])if(x<cam+W+30&&x>cam-30){
  let c=r.start>=x?mint:gold;
  R(x-3,133,6,63,ink);R(x-1,138,2,57,steel);R(x-5,133,10,5,c);poly(c,x+3,135,x+27,143,x+3,153);R(x+5,141,6,4,slate);
 }
 for(let obj of r.loot){
  if(obj.got||obj.x>cam+W+12||obj.x<cam-12)continue;
  let {x,y}=obj;y+=Math.round(Math.sin(t*5)*2);
  halo(x,y,15,obj.star?gold:mint,.38);
  if(obj.star){coreIcon(x,y,t,20);if(Math.sin(t*8)>.65)spark(x+6,y-6)}
  else{oct(x-7,y-7,15,15,4,ink);oct(x-6,y-6,13,13,4,"#02a38f");R(x-1,y-4,3,9,white);R(x-4,y-1,9,3,white)}
 }
 runaway(r);
 if(r.alert&&[1,4,6,8].includes(id)){
  let y=id===4?160:r.alert.high&&id!==6?131:181;
  const u=r.p.x+109;
  R(r.p.x+35,y-3,240,6,"#0a0e30b3");
  for(let j=0;j<16;j++)R(r.p.x+35+15*j,y-1,9,2,gold);
  oct(u-28,y-12,56,24,5,ink);oct(u-26,y-10,52,20,4,gold);
  text("! <<",u,y-7,ink,2,"center")
 }else if(r.alert){
  let x=r.alert.x;
  R(x-16,70,32,125,"#fa234738");oct(x-9,66,20,23,4,ink);text("!",x+1,71,gold,2,"center");
  R(x-15,193,30,3,coral)
 }
 if(!b)for(let e of r.enemies)if(e.hp>0&&e.x<cam+W+30&&e.x>cam-30)foe(e,t,id);
 if(b&&!r.win){
  if(b.warn){
   const u=clamp(b.aim,cam+16,cam+W-16);
   ring(u,b.aimY,14,coral,1.5,t*12,4.4);R(u-14,193,28,3,coral)
  }
  if(!b.move)oct(b.x-33,193,66,6,3,"#06112e99");
  guardian(b,id,t);
 }
 if(!r.dead){
  if(p.ground)oct(p.x-13,p.y-2,27,4,2,"#06112ea9");
  if(p.dash>0){
   ctx.save();ctx.globalAlpha=.25;hero(p.x-p.dir*21,p.y,p,t,1,w);ctx.restore()
  }
  hero(p.x,p.y,p,t,1.08,w)
 }
 for(const shot of r.bullets)projectile(shot,t,id);
 for(const a of r.parts)R(a.x,a.y,a.size,a.size,a.color);
 if(b&&r.win>0){
  for(let i=0;i<6;i++){
   let x=b.x+Math.sin(i*8)*26,y=b.y-28+Math.cos(i*3)*29,phase=(r.win+i*.1)%.6;
   ring(x,y,(.6-phase)*47,i%2?gold:mint,phase*4+.2);halo(x,y,42,orange,phase);
  }
 }
 ctx.restore()
}
