import {C,TAU,XY,clamp,lerp,ease,out,back,frac,rand,path,line,ellipse,rect,round,lighthouse,ship,splash} from './art';
import {sky,wave,sea,rain,rock,coast,planks,interior,bridgeBack,underwater,lampRoom,mirror,gear} from './environments';
import {keeper,lantern,grip} from './char';
import {getShot} from './story';
const W=1920,H=1080;
function camera(ctx:CanvasRenderingContext2D,x:number,y:number,z:number,roll=0){ctx.translate(W/2,H/2);ctx.rotate(roll);ctx.scale(z,z);ctx.translate(-x,-y)}
function rope(ctx:CanvasRenderingContext2D,a:XY,b:XY,bow=0){ctx.beginPath();ctx.moveTo(...a);ctx.quadraticCurveTo((a[0]+b[0])/2+bow,(a[1]+b[1])/2,b[0],b[1]);ctx.strokeStyle=C.wood;ctx.lineWidth=20;ctx.lineCap='round';ctx.stroke();for(let i=0;i<26;i++){const u=i/26,x=lerp(a[0],b[0],u)+Math.sin(u*Math.PI)*bow,y=lerp(a[1],b[1],u);line(ctx,[[x-7,y-7],[x+7,y+7]],C.cream,2.5)}}
function simpleSky(ctx:CanvasRenderingContext2D,t:number){rect(ctx,0,0,W,H,C.fog);path(ctx,[[-100,0],[2020,0],[2020,300],[1640,258],[1320,300],[1010,246],[700,300],[380,252],[0,300]],C.sea);path(ctx,[[-100,180],[260,150],[560,196],[900,146],[1250,200],[1600,142],[2020,190],[2020,290],[1600,240],[1250,292],[900,238],[560,286],[260,244],[-100,280]],C.mid)}
function simpleSea(ctx:CanvasRenderingContext2D,t:number,y=620){rect(ctx,0,y,W,H-y,C.sea);wave(ctx,t,y+70,16,1,C.mid,false);wave(ctx,t,y+180,24,2,C.deep,true);wave(ctx,t,y+300,30,3,C.ink,false)}
function bgWater(ctx:CanvasRenderingContext2D){rect(ctx,0,0,W,H,C.sea)}

export function drawScene(ctx:CanvasRenderingContext2D,frame:number){
 const shot=getShot(frame),t=frame/30,l=(frame-shot.from)/30,d=(shot.to-shot.from)/30,u=clamp(l/d),p=ease(u),kind=shot.kind;
 ctx.resetTransform();ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';rect(ctx,0,0,W,H,C.ink);
 ctx.save();
 switch(kind){
 case 'blackout':{
  camera(ctx,960+u*40,520,1.02+u*.03);coast(ctx,t,t<.25?1:0,1,1740-u*70);
  if(t>=.25&&t<.56){const q=1-(t-.25)/.31;ctx.globalAlpha=q;path(ctx,[[1520,-80],[1400,118],[1472,104],[1372,268],[1440,246],[1412,262]],C.cream);ctx.globalAlpha=1}
  break;}
 case 'danger':{
  simpleSky(ctx,t);simpleSea(ctx,t,560);camera(ctx,960,560,1.05+u*.1);
  rock(ctx,700,760,1.9);ship(ctx,1520-u*150,700+Math.sin(t*2)*12,1.7,-.05+Math.sin(t)*.03,-1);
  path(ctx,[[600,1080],[700,900],[880,930],[1010,1080]],C.ink);break;}
 case 'notice':{
  interior(ctx,t);ctx.save();camera(ctx,900,560,1.05+u*.07);
  // Big over-shoulder keeper; his eyeline lands on the dark tower in the window.
  keeper(ctx,{x:700,y:1240,s:5.0,face:1,head:lerp(-.22,.1,out(u*2)),phase:t*.4,lamp:false,mode:'stand'});
  ctx.restore();rect(ctx,1790,0,130,H,C.rust);break;}
 case 'take':{
  // SIDE MEDIUM: he lifts the lantern off its hook. Hand path is inside the arm's real reach.
  camera(ctx,1080,520,1.04);
  rect(ctx,-200,-200,W+400,H+400,C.deep);rect(ctx,-200,-200,W+400,420,C.sea);rect(ctx,-200,850,W+400,430,C.wood);
  for(let i=0;i<12;i++)rect(ctx,-60+i*200,850,8,230,C.ink);
  const KS=2.4,KX=1120,KY=940;
  const reach=out(clamp(u/.44)),rise=out((u-.48)/.4);
  const handX=lerp(1010,1358,reach),handY=lerp(700,436,reach)-rise*170;
  // Nail and hook stay where the lantern hung.
  rect(ctx,1350,352,16,72,C.ink);ellipse(ctx,1358,352,12,12,C.ink);
  lantern(ctx,1358,handY+129,1.5,-.02*rise,1);
  keeper(ctx,{x:KX,y:KY,s:KS,mode:'stand',face:1,phase:t*.6,scarf:.55,
   lean:lerp(0,-.1,reach),head:lerp(.06,-.24,reach),lamp:false,
   hands:[[(handX-190-KX)/KS,(handY+150-KY)/KS],[(handX-KX)/KS,(handY-KY)/KS]]});
  break;}
 case 'boots':{
  // Low-angle full body: boots hit the flooded boards, water breaks around them.
  simpleSky(ctx,t);simpleSea(ctx,t,700);
  rect(ctx,0,700,W,380,C.ink);for(let i=0;i<7;i++)rect(ctx,0,700+i*56,W,10,C.wood);
  const q=clamp(u*1.4),xx=lerp(560,1080,ease(q)),yy=760-Math.abs(Math.sin(q*Math.PI*2))*46;
  splash(ctx,xx-20,772,clamp((q-.05)/.5),1.7);
  keeper(ctx,{x:xx,y:yy,s:2.2,mode:'run',phase:q*Math.PI*4,lean:.22,scarf:1.5});
  ctx.globalAlpha=.22;path(ctx,[[1340,620],[1540,620],[1700,1040],[1220,1040]],C.gold);ctx.globalAlpha=1;
  break;}
 case 'runshore':{
  simpleSky(ctx,t);simpleSea(ctx,t,600);const x=lerp(620,1420,u);camera(ctx,x,600,1.12);
  path(ctx,[[-1600,900],[2800,880],[3000,1200],[-1600,1200]],C.ink);path(ctx,[[-1600,860],[2800,840],[2800,900],[-1600,920]],C.wood);
  for(let i=0;i<4;i++){const xx=-500+i*720;rect(ctx,xx,470,210,400,C.deep);path(ctx,[[xx-40,474],[xx+105,368],[xx+250,474]],C.rust);rect(ctx,xx+72,620,58,86,C.fog)}
  keeper(ctx,{x,y:880,s:2.05,mode:'run',phase:x/52,scarf:1.25});
  ctx.save();ctx.translate(-u*260,0);line(ctx,[[-400,1060],[700,950],[1700,1050],[2900,960]],C.black,34);for(let xx=-100;xx<2900;xx+=720)rect(ctx,xx,950,40,190,C.black);ctx.restore();break;}
 case 'bridgeReveal':{
  coast(ctx,t,0,1,1600-u*30);camera(ctx,980+u*70,680,1.08+u*.1);
  keeper(ctx,{x:420+out(u*.9)*40,y:700,s:.95,mode:u<.45?'run':'crouch',phase:t*15,head:-.1});break;}
 case 'bridgeRun':{
  bridgeBack(ctx,t);const x=lerp(620,1300,u);camera(ctx,x,600,1.14);planks(ctx,t,-900,3400,850,3);
  keeper(ctx,{x,y:856,s:2.1,mode:'run',phase:x/52,lean:.24,scarf:1.6});
  line(ctx,[[-1200,1000],[3200,1030]],C.ink,26);break;}
 case 'bridgeTop':{
  rect(ctx,0,0,W,H,C.deep);for(let i=0;i<9;i++){const yy=frac(i/9+u*.22)*H;path(ctx,[[0,yy],[520,yy-90],[1240,yy+40],[1920,yy-120],[1920,yy-64],[1240,yy+86],[520,yy-26],[0,yy+56]],i%2?C.sea:C.mid)}
  ctx.save();ctx.translate(980,540);ctx.rotate(-.16);
  for(let i=-5;i<6;i++){const yy=i*132+u*150;rect(ctx,-300,yy,600,86,i%2?C.wood:C.cream);line(ctx,[[-270,yy+58],[268,yy+62]],C.deep,4)}
  line(ctx,[[-350,-1000],[-350,1000]],C.wood,22);line(ctx,[[350,-1000],[350,1000]],C.wood,22);
  // Top view of the keeper: hood disc, two shoulders, boots, lamp swinging right.
  ellipse(ctx,0,10,104,120,C.gold);ellipse(ctx,0,-92,70,74,C.gold);path(ctx,[[-70,-74],[-172,26],[-104,74],[-38,-24]],'#dda838');
  path(ctx,[[62,-50],[150,16],[112,128],[52,44]],C.gold);
  line(ctx,[[-40,96],[-92,232+Math.sin(t*16)*34]],C.ink,44);line(ctx,[[44,96],[80,220-Math.sin(t*16)*34]],C.ink,44);
  ellipse(ctx,-92,238+Math.sin(t*16)*34,30,20,C.ink);ellipse(ctx,80,226-Math.sin(t*16)*34,30,20,C.ink);
  lantern(ctx,168,150+Math.sin(t*16)*10,1.35,.14,1);
  path(ctx,[[-42,-104],[-96,-210],[-142,-224],[-86,-120]],C.rust);ctx.restore();break;}
 case 'bridgePOV':{
  simpleSky(ctx,t);simpleSea(ctx,t,560);ctx.save();ctx.translate(0,ease(u)*300);const vx=1060,vy=300;
  for(let i=0;i<17;i++){const a=i/17,yy=vy+a*a*1000;if(i===7||i===8)continue;const half=50+a*760;path(ctx,[[vx-half,yy],[vx+half,yy],[vx+half+34,yy+44+a*24],[vx-half-34,yy+44+a*24]],i%2?C.cream:C.wood)}
  for(const side of [-1,1])line(ctx,[[vx+side*60,vy-40],[vx+side*1100,1400]],C.wood,15);
  path(ctx,[[0,900],[320,760],[720,900],[1080,760],[1420,820],[1720,720],[1920,800],[1920,1300],[0,1300]],C.sea);ctx.restore();break;}
 case 'jump':{
  bridgeBack(ctx,t);planks(ctx,t,-260,2350,860,2,true);camera(ctx,1000,620,1.04);
  const flight=clamp((u-.2)/.58),land=clamp((u-.78)/.22);let x,y,mode;
  if(u<.2){x=700;y=880;mode='crouch'}else if(u<.78){x=lerp(700,1280,flight);y=880-Math.sin(flight*Math.PI)*190;mode='jump'}else{x=1280+land*50;y=880;mode=land<.5?'crouch':'run'}
  keeper(ctx,{x,y,s:1.65,mode,phase:t*14,lean:u<.2?.2:u>.78?.24:.32,scarf:1.35});
  if(u>.78)splash(ctx,1310,872,land,1.5);break;}
 case 'rope':{
  // He stops on the bridge and looks back: the ship is closing on the reef. Time pressure, no prop insert.
  simpleSky(ctx,t);simpleSea(ctx,t,560);
  // Far side: dark island and the unlit tower.
  path(ctx,[[1180,470],[1330,404],[1480,470],[1620,560],[1920,660],[1920,1080],[1150,1080]],C.ink);
  lighthouse(ctx,1500,470,.62,0,t);
  rock(ctx,980,560,.55);ship(ctx,760,556,.5,Math.sin(t)*.04,-1);
  camera(ctx,900,620,1.12);
  // Only the deck edge, no rails crossing the figure.
  rect(ctx,-300,880,2600,300,C.wood);for(let i=0;i<22;i++){rect(ctx,-300+i*120,880,104,24,i%2?C.cream:C.fog)}
  // Keeper turned back to camera, scarf pulled by the wind.
  keeper(ctx,{x:880,y:872,s:2.15,mode:'stand',face:-1,phase:t*1.2,scarf:1.6,head:lerp(0,.1,u),lean:.06});
  break;}
 case 'collapse':{
  bridgeBack(ctx,t,1.5);camera(ctx,1010,600,1.02,-.02*u);
  const breakage=clamp((u-.04)/.9);planks(ctx,t,-300,2200,780,2,false,breakage);
  path(ctx,[[1460,660],[1740,580],[1920,660],[1920,1080],[1540,1080]],C.ink);
  const fall=clamp((u-.12)/.7);
  keeper(ctx,{x:lerp(1010,1130,fall),y:lerp(780,1080,fall*fall),s:1.75,lean:-.2,rot:fall*.22,phase:t,scarf:1.6});
  for(let i=0;i<12;i++){const q=clamp((u-i*.026)*1.6),x=520+i*92;ctx.save();ctx.translate(x+Math.sin(i)*q*140,790+q*q*560);ctx.rotate(q*(i%2?1:-1)*3);rect(ctx,-32,-10,64,20,C.cream);ctx.restore()}
  wave(ctx,t,1010,34,4,C.deep,true);break;}
 case 'catch':{
  bgWater(ctx);wave(ctx,t,780,60,3,C.deep,true);const fall=out(u/.3),rebound=Math.sin(clamp((u-.3)/.5)*Math.PI)*20;
  const kx=1000,ky=920+fall*70-rebound,ks=2.35;
  const hx=kx+34*ks,hy=ky-150*ks;
  rope(ctx,[1180,-140],[hx,hy-20],-16);
  keeper(ctx,{x:kx,y:ky,s:ks,lean:-.18,phase:t,scarf:1.2,feet:[[-26,-2],[44,-58]],hands:[[10,-236],[34,-150]]});
  // Fist closes on the rope at the top of the reach.
  ellipse(ctx,hx,hy-6,20,19,C.ink);ellipse(ctx,hx,hy-6,16,15,C.cream);
  for(let i=0;i<3;i++)line(ctx,[[hx-11,hy-14+i*7],[hx+11,hy-12+i*7]],'#e2d3b2',3.6);
  break;}
 case 'hang':{
  underwater(ctx,t);ctx.save();ctx.translate(1040,180);ctx.rotate(.16);path(ctx,[[-620,-260],[660,-260],[672,-30],[190,-50],[130,50],[-140,90],[-260,-4],[-620,20]],C.wood);for(let i=-3;i<4;i++)rect(ctx,i*140-54,-230,100,190,C.cream);ctx.restore();
  rope(ctx,[1040,150],[930,430],-40);
  keeper(ctx,{x:924,y:830,s:1.75,rot:.1,phase:t,scarf:1.2,feet:[[-28,10],[30,-26]],hands:[[6,-238],[52,-132]]});
  rock(ctx,1620,740,1.5);break;}
 case 'swing':{
  bridgeBack(ctx,t);camera(ctx,1080,600,1.02);
  const angle=lerp(-.6,.9,ease(u)),r=470,px=960,py=40,x=px+Math.sin(angle)*r,y=py+Math.cos(angle)*r+380;
  rope(ctx,[px,py],[x,y-330],Math.sin(angle)*-18);
  keeper(ctx,{x,y,s:1.95,rot:-angle*.34,phase:t,scarf:1.5,feet:[[-34,-12],[42,-52]],hands:[[8,-246],[58,-150]]});
  path(ctx,[[1420,620],[1720,540],[1920,650],[1920,1080],[1480,1080]],C.ink);break;}
 case 'land':{
  simpleSky(ctx,t);simpleSea(ctx,t,600);path(ctx,[[980,380],[1150,340],[1350,410],[1530,500],[1660,760],[1920,860],[1920,1080],[960,1080]],C.ink);
  camera(ctx,1150,600,1.35);const climb=out(u/.7),x=lerp(880,1160,climb),y=lerp(790,430,climb);
  keeper(ctx,{x,y,s:1.9,mode:u>.6?'crouch':'climb',phase:u*5,lean:.24,scarf:1.35,lamp:u<.6});
  if(u>.6){const q=(u-.6)/.4;lantern(ctx,lerp(1300,1440,q),lerp(400,520,q*q),1.35,q*.9,1)}break;}
 case 'drop':{
  simpleSky(ctx,t);simpleSea(ctx,t,640);path(ctx,[[0,0],[520,0],[600,380],[420,720],[0,800]],C.ink);
  const q=out(u);
  keeper(ctx,{x:430,y:760,s:1.5,mode:'reach',face:1,phase:t,scarf:1.1,lamp:false,hands:[[130,-160],[200,-200]]});
  lantern(ctx,lerp(620,1120,u),lerp(300,1000,u*u),1.5,u*1.8-.3,1);
  break;}
 case 'splash':{
  simpleSky(ctx,t);simpleSea(ctx,t,720);
  path(ctx,[[0,0],[660,0],[740,420],[540,780],[0,860]],C.ink);
  const fall=clamp(u/.28),sub=clamp((u-.28)/.72);
  keeper(ctx,{x:560,y:760,s:2.1,mode:'reach',face:1,phase:t,scarf:1.2,lamp:false,hands:[[150,-120],[210,-170]]});
  lantern(ctx,820,lerp(320,720,fall*fall)+sub*150,1.8,u*.8,1);
  if(u>.28){splash(ctx,820,720,sub,3.6);ctx.globalAlpha=.5;ellipse(ctx,820,820+sub*100,100*(1-sub*.4),46*(1-sub*.4),C.gold);ctx.globalAlpha=1}
  break;}
 case 'dive':{
  simpleSky(ctx,t);simpleSea(ctx,t,560);path(ctx,[[0,380],[340,220],[580,300],[700,600],[560,720],[0,800]],C.ink);
  const dv=clamp((u-.1)/.8),x=lerp(600,1040,dv),y=lerp(400,930,dv*dv);
  if(u<.86)keeper(ctx,{x,y,s:1.5,mode:'swim',rot:lerp(.4,1.9,dv),phase:t*8,scarf:1.3,lamp:false});
  wave(ctx,t,900,18,3,C.deep,true);if(u>.72)splash(ctx,1020,900,(u-.72)/.28,3.2);break;}
 case 'under':{
  underwater(ctx,t);camera(ctx,1000,620,1.02+u*.08);
  lantern(ctx,860-u*30,690+u*40,1.35,-.16+u*.14,.6);
  keeper(ctx,{x:lerp(1480,1100,u),y:lerp(470,700,u),s:1.85,mode:'swim',rot:-1.15,phase:t*6,lamp:false,scarf:-.2});break;}
 case 'grab':{
  underwater(ctx,t);
  // Underwater medium: the keeper and the lantern in one frame, hand closing on the handle.
  keeper(ctx,{x:760,y:900,s:2.2,mode:'reach',face:1,rot:-.12,phase:t*3,scarf:-.2,lamp:false,hands:[[120,-170],[196,-196]]});
  lantern(ctx,lerp(1180,1010,out(u/.7)),700+u*30,1.8,-.06,.6);
  if(u>.55){ctx.globalAlpha=.5;ellipse(ctx,1010,700,180,180,C.gold);ctx.globalAlpha=1}
  break;}
 case 'protect':{
  underwater(ctx,t);camera(ctx,1000,650,1.3+u*.1);
  keeper(ctx,{x:980,y:1040,s:3.6,mode:'stand',head:lerp(.24,-.26,ease(u)),phase:t*.8,scarf:-.1,
   hands:[[44,-128],[40,-124]],lamp:false});
  lantern(ctx,1042,700,1.9,-.06,.7);break;}
 case 'rise':{
  underwater(ctx,t,true);ctx.save();camera(ctx,970,560,1+u*.14);
  const yy=lerp(1180,640,ease(u));
  keeper(ctx,{x:970,y:yy,s:1.8,mode:'swim',phase:t*7,head:-.16,rot:-.08,scarf:-.1,lamp:false,hands:[[16,-236],[44,-256]]});
  lantern(ctx,1046,yy-300,1.1,-.08,.8);ctx.restore();
  ctx.globalAlpha=.85;path(ctx,[[0,0],[1920,0],[1920,175+u*70],[1550,115],[1130,200+u*30],[740,125],[360,170+u*70],[0,145]],C.mist);ctx.globalAlpha=1;break;}
 case 'surface':{
  simpleSky(ctx,t);simpleSea(ctx,t,620);const lift=out(u/.55),x=980,y=lerp(1240,960,lift);
  keeper(ctx,{x,y,s:2.45,mode:'stand',phase:t*.5,head:-.1,scarf:.5,lamp:false,hands:[[-30,-96],[54,-268]]});
  lantern(ctx,x+126,y-410,1.55,-.04,1);
  wave(ctx,t,930,20,3,C.sea,true);if(u<.72)splash(ctx,980,930,clamp(u/.72),3.2);
  path(ctx,[[1610,0],[1830,0],[1770,860],[1600,1040]],C.ink);break;}
 case 'ladder':{
  simpleSky(ctx,t);path(ctx,[[760,-160],[1460,-160],[1700,1080],[540,1080]],C.cream);path(ctx,[[1330,-160],[1460,-160],[1700,1080],[1530,1080]],C.fog);
  path(ctx,[[670,560],[1570,350],[1610,510],[620,730]],C.rust);
  const cy=lerp(640,330,u);camera(ctx,1060,cy,1.12);
  line(ctx,[[890,-700],[840,1400]],C.ink,18);line(ctx,[[1120,-700],[1210,1400]],C.ink,18);for(let y=-640;y<1500;y+=96)line(ctx,[[864,y],[1176,y]],C.deep,13);
  const yy=lerp(1090,470,u);
  keeper(ctx,{x:1020,y:yy,s:1.85,mode:'climb',phase:t*8,lean:.02,scarf:1,lamp:false,hands:[[12,-244+Math.sin(t*8)*26],[78,-246-Math.sin(t*8)*26]]});
  lantern(ctx,1150,yy-120,1.2,Math.sin(t*4)*.08,1);break;}
 case 'stairs':{
  // Side-view spiral stair: big readable steps climbing right, keeper mid-stride.
  rect(ctx,0,0,W,H,C.cream);rect(ctx,0,0,W,180,C.wood);rect(ctx,0,180,W,14,C.ink);
  const climb=u;for(let i=0;i<12;i++){const yy=980-i*72+climb*72,x=340+i*52;if(yy>1080)continue;rect(ctx,x,yy,760,26,i%2?C.wood:C.deep);rect(ctx,x+742,yy,34,120,C.ink)}
  path(ctx,[[1330,0],[1330,1080],[1920,1080],[1920,0]],C.mid);rect(ctx,1360,300,430,540,C.fog);rect(ctx,1360,300,430,16,C.ink);
  const xx=760+Math.sin(climb*Math.PI*2)*36,yy=760-climb*640;
  keeper(ctx,{x:xx,y:yy,s:2.05,mode:'run',phase:t*13,scarf:.9});
  line(ctx,[[260,0],[260,1080]],C.deep,12);break;}
 case 'door':{
  lampRoom(ctx,t,0);rect(ctx,90,60,760,940,C.wood);rect(ctx,140,110,660,860,C.black);
  const open=back((u-.12)/.55),panelW=Math.max(10,650*(1-open));rect(ctx,140,109,panelW,862,C.rust);line(ctx,[[160,120],[160,958]],C.cream,5);
  const x=lerp(360,900,out((u-.1)/.9));
  keeper(ctx,{x,y:1010,s:2.85,mode:u<.18?'crouch':'run',phase:t*13,lean:.16,scarf:1.05});
  rect(ctx,96,20,56,1000,C.ink);break;}
 case 'ignite':{
  const ig=out((u-.16)/.46);lampRoom(ctx,t,ig);camera(ctx,1060,580,1.02+u*.05);mirror(ctx,1330,540,1.55,ig);
  const lift=out(u/.46);
  keeper(ctx,{x:800,y:1000,s:2.5,mode:'stand',phase:t*.4,lamp:false,lean:.2,scarf:.3,hands:[[40,-150],[lerp(86,182,lift),lerp(-140,-206,lift)]]});
  lantern(ctx,lerp(1000,1310,lift),lerp(830,600,lift),1.7,lerp(.14,0,lift),1);
  if(u>.44){for(let i=0;i<8;i++){const q=clamp((u-.44-i*.028)/.26);ctx.globalAlpha=q;line(ctx,[[1330,540],[1330+Math.cos(i/8*TAU)*340,540+Math.sin(i/8*TAU)*262]],C.cream,4);ctx.globalAlpha=1}}
  break;}
 case 'crank':{
  lampRoom(ctx,t,1);mirror(ctx,1560,430,1.25,1);
  const drive=ease((u-.1)/.7)*1.7;
  gear(ctx,1180,700,250,-drive,C.wood);gear(ctx,760,780,150,drive*1.6,C.mist);
  rect(ctx,0,980,W,100,C.ink);
  keeper(ctx,{x:640,y:1000,s:2.35,mode:u<.35?'crouch':'stand',lean:lerp(-.1,.3,out((u-.2)/.6)),phase:t*.5,scarf:.7,lamp:false,
   hands:[[132,-170],[150,-164]]});
  const ax=1180+Math.cos(drive+Math.PI*.8)*104,ay=700+Math.sin(drive+Math.PI*.8)*104;
  line(ctx,[[1180,700],[ax,ay]],C.gold,16);ellipse(ctx,ax,ay,26,26,C.ink);line(ctx,[[ax-40,ay+40],[ax+40,ay+40]],C.ink,18);
  break;}
 case 'beam':{
  simpleSky(ctx,t);simpleSea(ctx,t,780);path(ctx,[[600,940],[840,700],[1180,706],[1470,1080],[440,1080]],C.ink);
  lighthouse(ctx,1040,960,1.85,0,t);
  const q=out((u-.06)/.8),a=lerp(-.26,.14,q);ctx.save();ctx.translate(1040,262);ctx.rotate(a);
  path(ctx,[[0,-20],[-1600,-190],[-1600,340],[0,24]],C.gold);path(ctx,[[0,-8],[-1600,-80],[-1600,160],[0,8]],C.cream);ctx.restore();
  if(u>.76){ctx.globalAlpha=(u-.76)/.24*.16;rect(ctx,0,0,W,H,C.gold);ctx.globalAlpha=1}break;}
 case 'captain':{
  rect(ctx,0,0,W,H,C.deep);rect(ctx,70,80,1120,700,C.fog);path(ctx,[[70,560],[1190,516],[1190,790],[70,790]],C.sea);
  rock(ctx,470,650,.85);path(ctx,[[0,340],[1190,0],[1190,190],[0,600]],'rgba(255,211,107,.42)');
  rect(ctx,110,60,26,740,C.cream);rect(ctx,660,60,22,740,C.cream);rect(ctx,1240,0,90,1080,C.wood);
  // Captain: navy coat, cream cap, side profile distinct from the keeper.
  path(ctx,[[1360,330],[1610,306],[1800,1080],[1230,1080]],C.ink);ellipse(ctx,1470,258,96,110,C.cream);
  path(ctx,[[1372,232],[1568,232],[1612,200],[1570,138],[1380,146]],C.cream);rect(ctx,1352,216,264,30,C.rust);
  path(ctx,[[1512,246],[1580,292],[1566,330],[1520,338]],C.cream);ellipse(ctx,1548,268,7,7,C.ink);
  const turn=out((u-.18)/.76);ctx.save();ctx.translate(1080,850);ctx.rotate(-turn*1.9);
  ctx.beginPath();ctx.arc(0,0,180,0,TAU);ctx.lineWidth=26;ctx.strokeStyle=C.wood;ctx.stroke();
  for(let i=0;i<6;i++){const a=i/6*TAU;line(ctx,[[0,0],[Math.cos(a)*228,Math.sin(a)*228]],C.wood,16)}
  ellipse(ctx,0,0,38,38,C.cream);ctx.restore();
  line(ctx,[[1440,500],[1090,700]],C.ink,74);ellipse(ctx,1090,700,38,36,C.cream);break;}
 case 'turn':{
  bgWater(ctx);for(let i=0;i<12;i++){const y=i*112+frac(t*.05)*100;line(ctx,[[0,y],[620,y-90],[1300,y-28],[1920,y-120]],C.mid,13)}
  path(ctx,[[500,-60],[810,-60],[900,180],[770,380],[950,600],[720,810],[510,610],[600,390],[420,175]],C.ink);
  path(ctx,[[600,132],[720,64],[774,240],[690,362]],C.deep);
  const q=out(u),x=lerp(1420,1040,q)-Math.sin(q*Math.PI)*160,y=lerp(110,900,q),a=lerp(-Math.PI/2,-2.95,q);
  const pts=[];for(let i=0;i<40;i++){const r=i/39*q;pts.push([lerp(1420,1040,r)-Math.sin(r*Math.PI)*160,lerp(110,900,r)])}
  line(ctx,pts,C.mist,58);line(ctx,pts,C.sea,31);
  ship(ctx,x,y,1.12,a,1,true);ctx.globalAlpha=.16;path(ctx,[[1920,80],[940,430],[1130,1000],[1920,460]],C.gold);ctx.globalAlpha=1;break;}
 case 'strain':{
  lampRoom(ctx,t,1);mirror(ctx,1500,470,1.5,1);const stress=Math.sin(clamp(u/.3)*Math.PI)*40,push=out((u-.3)/.6);
  keeper(ctx,{x:lerp(660,810,push)-stress,y:1000,s:2.9,mode:push>.2?'crouch':'stand',lean:lerp(-.16,.44,push),phase:t*.5,lamp:false,scarf:.8,
   hands:[[120,-160+push*44],[136,-154+push*48]]});
  gear(ctx,1150,820,170,-push*.8,C.wood);line(ctx,[[1150,820],[1010,lerp(660,880,push)]],C.ink,22);ellipse(ctx,1010,lerp(660,880,push),28,28,C.rust);break;}
 case 'rescue':{
  simpleSky(ctx,t);simpleSea(ctx,t,540);rock(ctx,600,720,1.9);const go=out(u),xx=lerp(1080,1600,go),yy=lerp(830,690,go)+Math.sin(t*2)*12;
  ship(ctx,xx,yy,1.55,-.13+go*.12,1);
  path(ctx,[[0,1080],[0,720],[260,440],[520,368],[800,420],[960,580],[810,480],[620,490],[520,600],[660,790],[980,910],[1240,900],[1560,1010],[1920,930],[1920,1080]],C.deep);
  line(ctx,[[125,650],[300,466],[520,404],[740,440],[860,530]],C.mist,20);
  ctx.globalAlpha=.26;path(ctx,[[1520,-60],[1920,-60],[1920,640],[260,1040],[0,920]],C.gold);ctx.globalAlpha=1;
  if(u>.22){for(let i=0;i<8;i++)splash(ctx,1120+i*86,880+i%2*30,frac(u*1.3+i*.11),1.05)}break;}
 case 'safe':{
  simpleSky(ctx,t);simpleSea(ctx,t,560);rock(ctx,470,760,1.35);
  ship(ctx,lerp(1180,1560,ease(u)),700+Math.sin(t*1.3)*5,1.8,lerp(-.06,0,ease(u)),1);wave(ctx,t,900,16,4,C.deep,true);break;}
 case 'rest':{
  lampRoom(ctx,t,1);mirror(ctx,1420,520,1.35,1);const sit=out(u/.6);
  keeper(ctx,{x:700,y:1010,s:2.7,mode:sit>.4?'sit':'crouch',phase:t*.8,lamp:false,lean:lerp(.1,-.08,sit),head:.18,scarf:.12,
   hands:sit>.4?[[26,-96],[64,-58]]:undefined});
  gear(ctx,1230,860,100,-t*.7,C.wood);break;}
 case 'return':{
  coast(ctx,t,1,1,850-u*90);camera(ctx,960,540,1.06-u*.06);
  keeper(ctx,{x:1436,y:352,s:.2,mode:'sit',lamp:false,phase:t,scarf:.1});break;}
 case 'end':{
  coast(ctx,t,1,1,700-u*70);ctx.globalAlpha=.86;path(ctx,[[0,0],[1130,0],[1200,1080],[0,1080]],C.ink);ctx.globalAlpha=1;break;}
 }
 ctx.restore();
 const dry=['take','rope','crank','captain','stairs','ignite','strain','rest','notice','door'];
 if(!dry.includes(kind)&&!['under','grab','protect','rise'].includes(kind))rain(ctx,t,kind==='end'?.4:kind==='blackout'?.9:1,kind==='drop'||kind==='catch');
 if(kind==='notice'){ctx.save();ctx.beginPath();ctx.rect(555,105,990,770);ctx.clip();rain(ctx,t,.5);ctx.restore()}
 ctx.fillStyle='rgba(8,23,35,.03)';for(let y=2;y<H;y+=7)for(let x=(y%2)*3;x<W;x+=11)ctx.fillRect(x,y,1,1);
}
