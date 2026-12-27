"use strict";
const canvas=document.getElementById("screen");
let ctx=canvas.getContext("2d",{alpha:false}),W=480,H=270,clock=0;
const ink="#060d26",white="#fff9e7",mint="#35f4e6",gold="#ffcd53",coral="#ff4455",blue="#248de2";
const R=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
function line(x,y,u,v,c,w=1){
 let n=Math.ceil(Math.max(Math.abs(x-u),Math.abs(y-v)))||1;
 for(let i=0;i<=n;i++)R(x+i*(u-x)/n,y+i*(v-y)/n,w,w,c);
}
function oct(x,y,w,h,r,c){
 R(x+r,y,w-r*2,h,c);R(x,y+r,w,h-2*r,c);
 for(let j=1;j<r;j++)R(x+r-j,y+j,w-2*(r-j),h-2*j,c);
}
function ball(x,y,r,c){for(let j=-r;j<=r;j++){let t=Math.round(Math.sqrt(r*r-j*j));R(x-t,y+j,t*2+1,1,c)}}
function spark(x,y,c=white){R(x-2,y,5,1,c);R(x,y-2,1,5,c);R(x,y,1,1,white)}
function local(x,y,d=1,s=1){ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.scale(s*d,s)}
function end(){ctx.restore()}
const font={
 A:"0e11111f111111",B:"1e11111e11111e",C:"0f10101010100f",D:"1e11111111111e",E:"1f10101e10101f",F:"1f10101e101010",G:"0f10101711110e",H:"1111111f111111",I:"1f04040404041f",J:"0702020212120c",K:"11121418141211",L:"1010101010101f",M:"111b1515111111",N:"11191915131311",O:"0e11111111110e",P:"1e11111e101010",Q:"0e11111115120d",R:"1e11111e141211",S:"0f10100e01011e",T:"1f040404040404",U:"1111111111110e",V:"11111111110a04",W:"11111115151b11",X:"11110a040a1111",Y:"11110a04040404",Z:"1f01020408101f",
 0:"0e11131519110e",1:"040c040404040e",2:"1e01010e10101f",3:"1e01010e01011e",4:"02060a121f0202",5:"1f10101e01011e",6:"0e10101e11110e",7:"1f010204080808",8:"0e11110e11110e",9:"0e11110f01010e",
 "+":"0004041f040400","-":"0000001f000000","!":"04040404040004","?":"0e110102040004","/":"01010204081010",":":"00040000000400",".":"00000000000c0c","<":"02040810080402",">":"08040201020408","'":"04040000000000","%":"19190204081313"};
const pixels={};
for(const [ch,code] of Object.entries(font)){
 let arr=pixels[ch]=[];
 for(let y=0;y<7;y++){
  let n=parseInt(code.slice(2*y,2*y+2),16);
  for(let x=0;x<5;x++)if(n>>4-x&1)arr.push([x,y]);
 }
}
function text(t,x,y,c=white,s=1,align="left",shade=0){
 t=String(t);x=Math.round(x-((t.length*6-1)*s)*(align==="left"?0:align==="center"?.5:1));
 if(shade)text(t,x,y+shade,ink,s);
 for(let ch of t){if(pixels[ch])for(const [a,b] of pixels[ch])R(x+a*s,y+b*s,s,s,c);x+=6*s}
}

const assets={};
for(const name of ["key","heads","bots","wardens","zones","zones2","core"]){
 const img=new Image();img.src="assets/"+name+(name==="core"?".png":".webp");assets[name]=img;
 // Decode the level sheets while the title is on screen.
 if(img.decode)img.decode().catch(()=>{});
}
function blit(img,sx,sy,sw,sh,x,y,w,h,smooth=false){
 if(!img.naturalWidth)return;
 if(smooth)ctx.imageSmoothingEnabled=true;
 ctx.drawImage(img,sx,sy,sw,sh,Math.round(x),Math.round(y),w,h);
 if(smooth)ctx.imageSmoothingEnabled=false;
}
function portrait(id,x,y,w,h=w){
 const img=assets.wardens,pw=img.naturalWidth/5,ph=img.naturalHeight/2;
 blit(img,pw*(id%5)+4,ph*Math.floor(id/5)+4,pw-8,ph-8,x,y,w,h,true)
}
function coreIcon(x,y,t,size=17){
 const n=Math.floor(t*17)%24;
 blit(assets.core,n*26,0,26,26,x-size/2,y-size/2,size,size)
}
function halo(x,y,r,col,k=.5){
 const g=ctx.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,col);g.addColorStop(1,col+"00");
 ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=k;ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);ctx.restore()
}
function poly(c,...pts){
 ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(pts[0],pts[1]);
 for(let i=2;i<pts.length;i+=2)ctx.lineTo(pts[i],pts[i+1]);ctx.closePath();ctx.fill()
}
function ring(x,y,r,col,w=1,start=0,ang=TAU){
 ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();ctx.arc(x,y,r,start,start+ang);ctx.stroke()
}
function stamp(pattern,pal,x,y){
 pattern.forEach((row,j)=>{
  for(let i=0;i<row.length;i++)if(pal[row[i]])R(x+i,y+j,1,1,pal[row[i]])
 })
}
const steel="#516292",slate="#182342",copper="#ad361a",orange="#ff771e",sun="#ffbb45",cool="#76d7ff";
function hero(x,y,p,t,s=1,w=0){
 const tone=weaponColor(w),fly=!p.ground,dashing=p.dash>0,moving=Math.abs(p.vx)>25;
 const phase=(p.step||0)*.82, stride=moving?Math.sin(phase):.35;
 const flex=!fly&&!dashing&&p.land>0?Math.round(5*p.impact*Math.sin(Math.PI*p.land/.16)):0;
 const kick=p.muzzle>0?Math.ceil((p.heavy?4:2)*(p.muzzle/.13)**2):0;
 const rise=fly?clamp((p.vy||0)/300,-1,1):0;
 local(x,y,p.dir,s);
 if(p.inv>0){ring(0,-17,22,mint,1.5,2*t,4);ring(0,-17,21,white,1,2*t+4.5,1)}
 // Articulated ankles and knees, with a different flight pose.
 for(let side of [1,-1]){
  const near=side<0,off=dashing?side*10:fly?side*(7+Math.round(2*rise)):Math.round((stride*9+flex*.52)*side);
  const lift=dashing?near?4:0:fly?near?3+Math.round(rise*2):6-Math.round(rise*3):moving?Math.round(Math.max(0,Math.cos(phase)*side)*7):0;
  const fx=off-1,fy=-lift,kx=fx*.54+1+flex+lift*.45,ky=-9-lift*.6+flex*.6;
  line(-2,-13+flex,kx-2,ky-2,ink,6);line(kx-2,ky-2,fx-2,fy-5,ink,5);
  line(-1,-12+flex,kx-1,ky-1,steel,3);
  R(kx-2,ky-3,5,5,ink);R(kx-1,ky-2,3,2,near?sun:copper);
  if(dashing||fly&&rise<-.4)R(fx-6,fy-4,3,2,tone);
  oct(fx-5,fy-8,13,9,3,ink);oct(fx-4,fy-7,9,6,2,near?orange:copper);
  R(fx-3,fy-6,5,2,near?sun:orange);R(fx-3,fy-4,2,2,copper);
  R(fx+1,fy-4,6,3,ink);R(fx+2,fy-4,4,2,near?orange:copper);
  R(fx-3,fy-2,8,1,steel);R(fx-3,fy-2,4,1,tone);
 }
 const lean=(dashing?6:fly?2-Math.round(rise):moving?3:0)+Math.round(flex*.5)-kick;
 ctx.translate(lean,flex+(dashing?4:fly?Math.round(rise):moving?Math.round(Math.abs(stride)*2)-1:Math.floor(Math.sin(t*4))));
 // Twin tails.
 for(let j=1;j>=0;j--)for(let i=0;i<(moving?29:20)-j*5;i++){
  const v=-22+Math.sin(t*11-i*.28+j)*2+i*(moving?-.11:.14)+j*4-(fly?rise*i*.29:0)-flex*i*.046;
  R(-5-i,v,1,5,ink);R(-5-i,v+1,1,3,j?"#095a73":"#02a8b6");R(-5-i,v+1,1,1,j?"#18c4d4":tone);
 }
 oct(-8,-23,15,14,4,ink);R(-5,-18,10,6,steel);R(-3,-19,8,6,white);R(0,-16,3,3,slate);R(1,-16,2,2,tone);
 R(-6,-13,9,3,ink);R(-3,-12,4,1,orange);
 let swing=fly?-8+Math.round(4*rise):moving?-5+Math.round(stride*6):-2;
 line(-7,-20,swing-6,-16,ink,6);oct(swing-9,-18,8,8,2,ink);oct(swing-8,-17,6,5,2,orange);R(swing-7,-16,4,1,sun);
 oct(-9,-22,9,8,3,ink);oct(-8,-21,7,6,2,orange);R(-7,-21,4,2,sun);
 oct(-8,-23,14,6,2,ink);R(-6,-22,12,3,"#13999b");R(-5,-22,10,1,tone);
 // Kestrel's swept copper crest, dark visor and illuminated chevron.
 stamp([
 "  #       ##        ",
 "  ##     #o#   ##   ",
 "  #o##  #ho####o#   ",
 "  #hoo##hho#hoo#    ",
 "  #hooohhhhhho###   ",
 "  #coohhhoooocoo##  ",
 "  #cooooocccc####o# ",
 "  #cooccc########## ",
 "  ####cc##ddddddt## ",
 " ##ho#####ddddwtdd# ",
 " #owoc##dddddwtdd#  ",
 " #htsc##dtddwtddd#  ",
 " #ocsc###dwttddd##  ",
 "  ####sc##tdddd##   ",
 "    ##hoc######o#   ",
 "      ###ccccoc#    ",
 "         ######     "
 ],{"#":ink,h:sun,o:orange,c:copper,d:"#0b1933",w:white,s:steel,t:tone},-10,-38);
 const recoil=-Math.ceil(kick/2),aim=p.muzzle>0||p.charge>0;
 const ax=aim?11+recoil:fly?9:moving?7+Math.round(stride*2):7,ay=aim?-17-flex-Math.floor(kick*.45):dashing?-15:-14;
 line(2,-19,ax-1,ay-1,ink,5);line(3,-18,ax,ay,steel,3);
 oct(ax-4,ay-3,9,10,3,ink);oct(ax-3,ay-2,6,7,2,orange);R(ax-2,ay-1,5,2,sun);R(ax-2,ay+3,4,1,copper);
 oct(ax+2,ay-2,6,8,2,ink);R(ax+3,ay,4,4,steel);R(ax+5,ay,2,3,tone);
 if(p.muzzle>0||p.charge>0){
  const m=p.muzzle>0?Math.ceil((p.heavy?8:5)*p.muzzle/.13):1+Math.floor(p.charge*6),cx=ax+8;
  if(kick>0){
   poly(tone,cx,ay-3,cx+6+kick*3,ay,cx+2,ay+5);
   R(cx+3,ay,3+kick*2,2,white)
  }
  halo(cx,ay+1,m*3,tone,.86);ring(cx,ay+1,m+2,tone);ball(cx,ay+1,m,tone);ball(cx,ay,Math.max(1,m-2),white);
  if(p.charge>=.72)for(let j=0;j<5;j++)spark(cx+Math.sin(t*8+j*1.257)*12,ay+Math.cos(t*8+j*1.257)*12)
 }
 end()
}

// Texture rectangles in the two transparent atlases, in source pixels.
const botRects=[
 [15,12,242,258],[286,19,267,255],[553,0,286,278],[840,14,278,258],[1121,16,281,258],
 [6,301,264,235],[271,317,281,213],[555,300,288,232],[844,321,272,214],[1125,313,277,222],
 [0,561,275,261],[276,569,277,248],[554,588,294,208],[852,567,275,243],[1130,565,269,260],
 [0,849,280,247],[283,837,270,263],[558,853,290,231],[850,851,266,243],[1117,842,285,251]
];
const headRects=[
 [14,11,370,366],[411,9,354,362],[785,36,412,325],[1201,43,368,322],[1580,13,401,366],
 [8,409,379,359],[400,399,376,361],[786,391,404,384],[1200,396,339,375],[1564,387,419,390]
];
function helmet(id,x,y,w){
 const rect=headRects[id],h=Math.round(w*rect[3]/rect[2]);
 blit(assets.heads,...rect,x-w/2,y-h,w,h,true)
}
function foe(e,t,id){
 const air=e.type==="b"||e.type==="u"&&[1,4,7,9].includes(id),tank=e.type==="g",mount="tm".includes(e.type);
 const rect=botRects[id+(air?10:0)],w=tank?37:air?31:e.type==="u"?33:27,h=Math.round(w*rect[3]/rect[2]);
 local(e.x,e.y,-e.face);
 const bob=Math.round(air?Math.sin(t*17)*2:!mount?Math.sin(e.age*16):0);
 if(air){
  line(6,-h*.5,16,-h*.5,orange,3);R(11,-h*.5,5,1,gold);
 }else if(mount||tank){
  oct(-15,-7,30,8,3,ink);R(-13,-6,26,4,steel);
  for(let i=0;i<4;i++)R(-12+i*7,-5,3,2,tank?gold:cool)
 }else{
  for(let d of [-1,1]){let dx=d*(6+Math.cos(t*14)*2);oct(dx-4,-5,8,6,2,ink);R(dx-3,-3,5,2,steel)}
 }
 if(mount){
  if(e.type==="m"){line(-4,-17,-13,-30,ink,8);line(-3,-16,-12,-29,steel,5)}
  else{R(-19,-16,11,8,ink);R(-18,-14,11,3,steel)}
 }
 blit(assets.bots,...rect,-w*.5,-h+bob-(tank||mount?5:2),w,h,true);
 if(e.frost>0){ring(0,-14,17,cool,2);halo(0,-14,21,cool,.66)}
 if(e.hit>0)halo(0,-14,26,white,.9);
 if(e.cd<.34&&e.cd>0)spark(-15,-14,coral);
 end()
}
// Overlapping plates and independently animated limbs, wings and tentacles.
function guardian(b,id,t){
 const [,,light,c,h,v,sh]=stages[id].pal;
 const form=pose(b,id),winged=id===1||id===7,hover=winged||id===4;
 const up=Math.round(Math.sin(t*(hover?4:5))*(hover?4:1)),step=b.move?5*Math.sin(t*18):1;
 local(b.x,b.y,b.dir);
 if(b.hit>0)ctx.globalAlpha=.82;
 if(winged)for(let f of [-1,1]){
  local(0,-35+up,f);ctx.rotate(.24*Math.sin(t*6)-.38*form.a+.32*form.release);
  for(let j=0;j<5;j++){
   let a=j*8-28,u=id===1?48-3*j:42-2*j;
   poly(ink,6,-9,u,a-4,25,a+16,7,11);
   poly(j%2?c:h,10,-6,u-4,a,26,a+11,8,10);poly(sh,12,-3,u-9,a+3,16,8)
  }
  if(id===7){ball(26,-8,6,ink);ball(26,-8,4,c);spark(26,-8,white)}
  end()
 }
 if(id===4){
  for(let i=-3;i<=3;i++){
   let ox=0,oy=-22;
   for(let j=0;j<=8;j++){
    const u=(i*1.25+1)*j,v=-24+j*2+Math.sin(t*5+j*.68+i)*4;
    line(ox-4,oy-4,u-4,v-4,ink,9);line(ox-3,oy-3,u-3,v-3,c,7);R(u-2,v-2,3,2,light);
    if(j%2===0)R(u,v+2,2,2,gold);
    ox=u;oy=v
   }
  }
 }else for(let f of [-1,1]){
  const x=f*(12+step+form.spread),y=hover?up-3:f*step<0?-3:0;
  line(f*6-5,-23,x-5,y-9,ink,11);line(f*6-3,-21,x-3,y-9,steel,7);
  oct(x-8,y-14,19,15,4,ink);oct(x-6,y-12,14,10,3,sh);oct(x-6,y-12,12,6,2,c);
  R(x-3,y-13,7,2,h);R(x-3,y-10,3,2,light);R(x-6,y-3,15,2,steel);
  for(let j=0;j<3;j++)R(x+1+j*3,y-5,2,3,h)
 }
 ctx.translate(form.lean,up+(hover?-6:0)+form.drop);
 oct(-17,-41,35,25,6,ink);oct(-14,-39,29,21,5,sh);oct(-14,-37,28,14,4,c);
 for(let f of [-1,1]){
  local(0,0,f);
  line(1,-27,14,-35,ink,4);line(2,-26,14,-34,h,2);line(1,-22,10,-24,steel,2);
  end()
 }
 for(let f of [-1,1]){
  local(0,0,f);
  poly(ink,2,-38,20,-40,13,-29,4,-22);
  poly(sh,3,-36,17,-38,12,-30,6,-25);
  poly(c,5,-34,18,-37,12,-33,7,-29);
  line(12,-29,8,-25,h,2);R(5,-19,6,2,c);R(7,-21,4,1,light);
  for(let k=0;k<3;k++)R(5+k*3,-16,2,1,h);
  end()
 }
 let jx=4;ball(jx,-27,7,ink);ball(jx,-27,5,sh);ball(jx,-27,4,b.awake?coral:v);spark(jx,-27);
 for(let f of [1,-1]){
  const x=f*20,y=-34+(f<0?2:0),u=f>0?form.forward:-20-form.spread,hand=f>0?form.high:form.far+f*up;
  local(x,y,f);
  if([0,2,3,5,6,8,9].includes(id)){
   const point=id===0?15:id===3?19:id===8?20:13;
   for(let i=0;i<3;i++){
    let j=i*5;
    poly(ink,-6,-5+j,point+4-i*2,-17+j*1.5,7,5+j);
    poly(i%2?sh:c,-1,-6+j,point-i*2,-13+j*1.5,6,1+j);
    line(4,-7+j,point-i*2,-13+j*1.5,h,2)
   }
  }
  end();
  line(x-5,y-4,u-4,hand-4,ink,10);line(x-2,y-3,u-3,hand-3,steel,6);
  oct(x-9,y-9,18,18,5,ink);oct(x-7,y-7,14,14,4,c);R(x-5,y-7,8,2,h);
  R(x-4,y-3,8,6,sh);R(x-3,y-2,6,2,h);R(x-2,y+1,4,1,light);
  R(x+2,y-5,2,2,white);R(x-6,y-4,2,6,sh);R(x+4,y+4,3,2,sh);
  oct(u-9,hand-7,19,17,4,ink);oct(u-7,hand-5,14,12,3,c);R(u-6,hand-4,12,3,h);
  for(let i=0;i<3;i++){R(u-4+4*i,hand+1,3,7,ink);R(u-4+4*i,hand+1,2,5,steel);R(u-4+4*i,hand+1,2,2,light)}
  if(id===6&&f===1){
   poly(ink,u+4,hand-8,u+28,hand,u+5,hand+8);poly(h,u+6,hand-6,u+23,hand,u+6,hand+5);
   for(let j=0;j<3;j++)line(u+9+j*4,hand-5+j,u+7+j*4,hand+3-j,sh,2)
  }
  if([3,5,8].includes(id))for(let j=0;j<3;j++){
   const a=u-4+j*4;
   poly(ink,a-1,hand+5,a+6,hand+13,a+3,hand+4);line(a,hand+6,a+4,hand+10,id===8?v:white)
  }
  if(id===0||id===2||id===9){
   ring(u,hand+1,6,sh,2);ball(u,hand,4,ink);ball(u,hand,3,h);R(u-1,hand-1,2,2,white)
  }
  if(b.warn&&f===1)chargeMark(u+6,hand,id,form,t);
 }
 const wide=[50,44,54,44,48,46,50,51,43,53][id];
 // The head nods independently of the shoulders and the attack hand.
 const dy=Math.round(Math.cos(t*3)+form.a*(form.brace?3:1)-form.release*3);
 helmet(id,4,-33+dy,wide);
 if(b.warn)halo(10,-54,14,coral,.68);
 if(b.hit>0)halo(4,-51,35,white,.88);
 end()
}
