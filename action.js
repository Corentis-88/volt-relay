"use strict";
// All anticipation, strike and recovery curves are derived from the simulation clock.
// The warning silhouettes remain legible with screen shake turned off.
const windUp=[
 // back, crouch, leading fist height, reach, counterweight
 [ 4,4,-39,31,-33], [ 2,-5,-23,38,-37], [ 8,5,-23,24,-48],
 [ 3,2,-57,26,-42], [ 5,-3,-27,34,-24], [10,9,-21,30,-45],
 [ 8,6,-22,32,-29], [ 0,-6,-48,32,-46], [ 6,8,-40,27,-19],
 [ 4,2,-43,40,-49]
];
function pose(b,id){
 const [pull,sink,high,reach,far]=windUp[id],k=b.warn?clamp(1-b.cd/.54,0,1):0;
 const a=k*k*(3-2*k),r=(b.recovery||0)/.32,release=Math.sin(r*Math.PI);
 const f=b.move?clamp((b.age-b.move.at)/b.move.dur,0,1):0,travel=b.move?Math.sin(Math.PI*f):0;
 const brace=b.warn&&(b.turn%2===1||(id===9&&b.turn%3===2));
 return {k,a,release,travel,brace,
  lean:Math.round(-pull*a+release*6+travel*(id===5?10:4)),
  drop:Math.round(a*(brace?6:sink)+3*travel-4*release),
  forward:Math.round(24+(reach-24)*a+16*release+travel*10),
  high:Math.round(-19+(high+19)*a-release*6-travel*12),
  far:Math.round(-19+(far+19)*a+release*4),spread:Math.round(4*a+4*travel)};
}
function chargeMark(x,y,id,form,t){
 const {k}=form,c=weaponColor(id+1);
 local(x,y);
 const u=8+Math.round(k*7);
 for(let i=0;i<3;i++){
  const v=i*TAU/3+t*(id%2?6:-5);
  const dx=Math.round(Math.cos(v)*u),dy=Math.round(Math.sin(v)*u);
  if(id===0||id===7||id===8)poly(c,dx-4,dy,dx,dy-3,dx+5,dy,dx,dy+3);
  else if(id===4||id===1)ring(dx,dy,3,c,1.5);
  else if(id===2||id===3)poly(c,dx-3,dy,dx,dy+(id===3?9:-9),dx+3,dy);
  else if(id===5)line(dx,dy,dx+6,dy-6,gold,2);
  else if(id===6)oct(dx-2,dy-2,5,5,1,c);
  else spark(dx,dy,gold);
 }
 halo(0,0,16+k*11,c,.56);
 ball(0,0,5,ink);ball(0,0,4,coral);ball(0,0,1+Math.round(k*2),white);
 end()
}
// Show the locked landing point, rain lanes or rush direction for the coming pattern.
function telegraph(r,b){
 const {id,door,width,cam}=r,left=door+44,right=door+width-44,turn=b.turn;
 const odd=turn%2===1,rush=id===9&&turn%3===2,angry=b.hp<=b.max/2;
 const k=clamp(1-b.cd/.54,0,1);
 const mark=(x,y,n)=>{
  const u=Math.round(x);
  for(let s of [-1,1]){
   line(u+s*n,y-4,u+s*(n-4),y,ink,3);
   line(u+s*n,y-4,u+s*(n-4),y,gold,1)
  }
  R(u-n,y+1,n*2,3,ink);R(u-n,y+1,Math.ceil(n*2*k),2,coral)
 };
 if(odd||rush){
  const dest=(id===2||id===8)?clamp(b.aim,left,right):b.x>(left+right)/2?left:right;
  if(id===5||rush){
   for(let x=left;x<right;x+=26){
    const d=Math.sign(dest-b.x);
    line(x,180,x+d*5,184,coral,2);line(x+d*5,184,x,188,coral,2)
   }
  }else mark(dest,191,18)
 }
 let n=id===3&&!odd?angry?5:3:id===6&&!odd&&angry||id===8&&odd?2:rush?3:id===9&&odd?angry?5:3:0;
 for(let i=0;i<n;i++){
  const x=clamp(b.aim+(i-(n-1)*.5)*59,left-16,right+16);
  mark(x,51,10);poly(coral,x-3,56,x+3,56,x,62)
 }
 if(!n&&!odd&&!rush){
  const u=clamp(b.aim,cam+16,cam+width-16);
  ring(u,b.aimY,16-k*5,coral,1.5,-Math.PI/2,TAU*k);
  if(id===6)mark(u,192,14)
 }
}
function podsAndTrails(r){
 const c=weaponColor(r.id+1),t=r.time;
 for(const pod of r.pods){
  const {x,y,open}=pod;
  if(x<r.cam-18||x>r.cam+r.width+18)continue;
  local(x,y);oct(-11,-5,23,6,2,ink);R(-9,-4,18,2,steel);
  if(!open){
   oct(-10,-21,21,20,4,ink);oct(-8,-19,17,14,3,steel);oct(-7,-18,15,12,2,slate);
   R(-6,-20,12,2,c);R(-8,-8,17,1,steel);
   R(-5,-14,11,3,mint);R(-1,-17,3,9,mint);R(-1,-14,3,3,white);
   for(let f of [-1,1]){R(f*9-1,-16,2,8,ink);R(f*9-1,-15,2,4,c)}
   if(Math.sin(t*4+x)>.76)spark(6,-20);
  }else{R(-6,-5,3,2,c);R(3,-5,3,2,c)}
  end()
 }
 for(const site of r.sites){
  if(!site.on||site.end<r.cam||site.x>r.cam+r.width)continue;
  for(let j=0;j<5;j++){
   let x=site.x+31+j*42,y=187;
   let col=(Math.floor((t-site.linkedAt)*9)%5===j)?white:weaponColor(site.weapon);
   line(x,y-4,x+5,y,col,2);line(x+5,y,x,y+4,col,2)
  }
 }
}
function impacts(r){
 for(const ev of r.events){
  const {x,y,size,kind,color}=ev,age=r.time-ev.start;
  if(age<0||x<r.cam-48||x>r.cam+r.width+48)continue;
  if(kind==="land"){
   if(age>.21||save.calm)continue;
   for(let d of [-1,1])for(let j=0;j<3;j++){
    let dx=d*(7+j*3+age*54),dy=-Math.sin(age*14)*(j+1)*1.7;
    R(x+dx,y+dy,Math.max(1,5-age*24),2,j===1?color:white)
   }
   continue
  }
  const k=age/.6,q=size*(1-(1-k)**3);
  local(x,y);
  if(k<.54){
   ring(0,0,2+q,kind==="link"?mint:color,Math.max(.7,4-7*k));
   if(!save.calm)halo(0,0,q+11,kind==="hit"?orange:color,.72*(1-k*1.8));
   if(k<.23){ball(0,0,Math.floor((1-4*k)*size*.42),white);spark(0,-3,gold)}
  }
  if(!save.calm)for(let j=0;j<7;j++){
   const a=j*2.4+size,l=q*(1+j%3*.25);
   const dx=Math.cos(a)*l,dy=Math.sin(a)*l-32*k+48*k*k;
   if(y+dy>199)continue;
   const s=Math.max(1,Math.round(4*(1-k)));
   R(dx-1,dy-1,s+2,s+1,ink);R(dx,dy,s,s,j%2?steel:color);R(dx,dy,s,1,j%2?white:gold)
  }
  end()
 }
}
