export const C={ink:'#102532',deep:'#183d50',sea:'#24566a',mid:'#427587',fog:'#91aaa7',mist:'#bad0c7',cream:'#f2e5c4',gold:'#ffd36b',rust:'#ce654d',wood:'#705d51',black:'#0b1c28'};
export type XY=[number,number];
export const TAU=Math.PI*2;
export const clamp=(x:number,a=0,b=1)=>Math.max(a,Math.min(b,x));
export const lerp=(a:number,b:number,k:number)=>a+(b-a)*k;
export const ease=(x:number)=>{x=clamp(x);return x*x*(3-2*x)};
export const out=(x:number)=>1-Math.pow(1-clamp(x),3);
export const back=(x:number)=>{x=clamp(x)-1;return 1+2.70158*x*x*x+1.70158*x*x};
export const frac=(x:number)=>x-Math.floor(x);
export const rand=(i:number)=>frac(Math.sin(i*127.1+53.7)*43758.5453);
export function path(ctx:CanvasRenderingContext2D,p:number[][],fill:string|null,stroke?:string,w=1,close=true){ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));if(close)ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.lineJoin='round';ctx.lineCap='round';ctx.stroke()}}
export function line(ctx:CanvasRenderingContext2D,p:number[][],color:string,w=3){path(ctx,p,null,color,w,false)}
export function ellipse(ctx:CanvasRenderingContext2D,x:number,y:number,rx:number,ry:number,fill:string,rotation=0){ctx.beginPath();ctx.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),rotation,0,TAU);ctx.fillStyle=fill;ctx.fill()}
export function rect(ctx:CanvasRenderingContext2D,x:number,y:number,w:number,h:number,fill:string){ctx.fillStyle=fill;ctx.fillRect(x,y,w,h)}
export function round(ctx:CanvasRenderingContext2D,x:number,y:number,w:number,h:number,r:number,fill:string){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=fill;ctx.fill()}
export function limb(ctx:CanvasRenderingContext2D,a:XY,b:XY,l1:number,l2:number,bend:number,color:string,width:number){const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.min(Math.hypot(dx,dy),l1+l2-.01),ang=Math.atan2(dy,dx);const q=Math.acos(clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1))*bend;const m:XY=[a[0]+Math.cos(ang+q)*l1,a[1]+Math.sin(ang+q)*l1];line(ctx,[a,m,b],color,width);return m;}
export function lamp(ctx:CanvasRenderingContext2D,x:number,y:number,s=1,rotation=0,lit=1){ctx.save();ctx.translate(x,y);ctx.rotate(rotation);ctx.scale(s,s);
 line(ctx,[[-17,-41],[-17,-59],[-9,-69],[9,-69],[17,-59],[17,-41]],C.ink,5);
 path(ctx,[[-29,-36],[-21,-50],[21,-50],[29,-36]],C.ink);
 if(lit>0){ellipse(ctx,0,-6,56+lit*5,63+lit*4,`rgba(255,211,107,${.065*lit})`);ellipse(ctx,0,-6,40,47,`rgba(255,211,107,${.09*lit})`)}
 round(ctx,-24,-36,48,65,6,lit>0?C.gold:C.mist);path(ctx,[[-20,-28],[-6,-28],[-6,18],[-20,18]],lit>0?'#ffedb0':C.fog);
 if(lit>0){ctx.beginPath();ctx.moveTo(0,12);ctx.bezierCurveTo(-14,6,-4,-3,1,-18);ctx.bezierCurveTo(3,-7,14,1,0,12);ctx.fillStyle=C.cream;ctx.fill()}
 line(ctx,[[-25,-36],[-25,29],[25,29],[25,-36]],C.ink,5);line(ctx,[[0,-36],[0,29]],C.rust,2);
 path(ctx,[[-34,28],[-28,39],[28,39],[34,28]],C.ink);rect(ctx,-22,37,44,6,C.rust);ctx.restore();}
export type Pose={x:number,y:number,s?:number,face?:number,lean?:number,head?:number,phase?:number,mode?:string,scarf?:number,feet?:[XY,XY],hands?:[XY,XY],lamp?:boolean,lampLit?:number,rotation?:number};
// y is planted ground. All local articulated joints derive from the same body pose.
export function person(ctx:CanvasRenderingContext2D,o:Pose){const s=o.s??1,face=o.face??1,mode=o.mode??'stand',ph=o.phase??0,run=mode==='run',climb=mode==='climb',swim=mode==='swim';
 ctx.save();ctx.translate(o.x,o.y);ctx.rotate(o.rotation??0);ctx.scale(s*face,s);
 const bob=run?-Math.abs(Math.sin(ph))*7:climb?Math.cos(ph)*4:Math.sin(ph)*1.2;
 const lean=(o.lean??(run?.16:0));
 const hip:XY=[0,-87+bob],shoulder:XY=[lean*95,-152+bob],neck:XY=[lean*110,-174+bob];
 let f1:XY=[-16,0],f2:XY=[23,0];
 if(run){
  const walk=(phase:number):XY=>{const p=frac(phase/TAU);if(p<.58)return[lerp(37,-39,p/.58),0];const u=(p-.58)/.42;return[lerp(-39,37,u),-Math.sin(u*Math.PI)*43];};
  f1=walk(ph);f2=walk(ph+Math.PI);
 }else if(climb){f1=[-10+Math.cos(ph)*17,-20-Math.max(0,Math.sin(ph))*49];f2=[28+Math.cos(ph+Math.PI)*17,-20-Math.max(0,-Math.sin(ph))*49];}
 else if(mode==='crouch'){f1=[-32,0];f2=[42,0];hip[1]+=31;shoulder[1]+=29;neck[1]+=29;}
 else if(mode==='sit'){f1=[54,0];f2=[92,-1];hip[1]=-43;shoulder[1]=-103;neck[1]=-125;hip[0]=-15;}
 else if(swim){f1=[-42+Math.sin(ph)*28,-5];f2=[30+Math.sin(ph+Math.PI)*24,-21];}
 if(o.feet)[f1,f2]=o.feet;
 limb(ctx,[hip[0]-8,hip[1]],f1,52,51,1,C.deep,17);line(ctx,[[f1[0]-7,f1[1]-3],[f1[0]+18,f1[1]-3]],C.ink,16);
 // Back arm, then coat, then near arm, creates readable depth.
 let h1:XY=[shoulder[0]-18+Math.sin(ph+Math.PI)*30,-103+bob],h2:XY=[shoulder[0]+40+Math.sin(ph)*22,-96+bob];
 if(!run){h1=[shoulder[0]-26,-97+bob];h2=[shoulder[0]+42,-99+bob]}
 if(climb){h1=[16,-190-Math.sin(ph)*30];h2=[49,-180+Math.sin(ph)*30];}
 if(swim){h1=[-22,-205+Math.sin(ph)*15];h2=[35,-220-Math.sin(ph)*15];}
 if(mode==='protect'){h1=[36,-131];h2=[33,-125];}
 if(mode==='reach'){h1=[-20,-114];h2=[95,-143];}
 if(o.hands)[h1,h2]=o.hands;
 limb(ctx,[shoulder[0]-14,shoulder[1]+8],h1,43,44,-1,'#d5a33f',19);ellipse(ctx,h1[0],h1[1],9,9,C.cream);
 path(ctx,[[neck[0]-17,neck[1]+6],[shoulder[0]+20,shoulder[1]],[hip[0]+33,hip[1]+22],[hip[0]-35,hip[1]+18],[shoulder[0]-21,shoulder[1]+1]],C.gold);
 path(ctx,[[shoulder[0]-21,shoulder[1]+1],[hip[0]-35,hip[1]+18],[hip[0]-5,hip[1]+19],[neck[0]-4,neck[1]+9]],'#e0ac43');
 line(ctx,[[neck[0]+4,neck[1]+12],[hip[0]+8,hip[1]+12]],C.cream,2);round(ctx,hip[0]+10,hip[1]-13,16,13,3,'#e3ae44');
 limb(ctx,[hip[0]+10,hip[1]],f2,53,52,-1,C.ink,18);line(ctx,[[f2[0]-5,f2[1]-3],[f2[0]+23,f2[1]-3]],C.ink,17);
 // Hood is asymmetric; face and nose preserve direction, no faceless dot puppet.
 ctx.save();ctx.translate(neck[0],neck[1]);ctx.rotate((o.head??0)+lean*.16);
 ellipse(ctx,0,-20,30,36,C.gold,-.11);path(ctx,[[5,-49],[28,-36],[34,-7],[12,8],[-2,-4],[0,-34]],C.ink);path(ctx,[[15,-31],[29,-23],[33,-15],[26,-12],[28,-3],[15,3],[8,-7]],C.cream);ellipse(ctx,26,-22,2.2,2.4,C.ink);line(ctx,[[19,-7],[25,-7]],C.rust,1.8);
 // Wind-blown scarf has phase lag and three joints rather than rotating as a rigid triangle.
 const wind=o.scarf??(run?1:.4),lag=ph-.7;
 path(ctx,[[-15,3],[-30-wind*28,6+Math.sin(lag)*8],[-72-wind*22,13+Math.sin(lag-1)*12],[-58-wind*20,24+Math.sin(lag-1.5)*10],[-27-wind*21,18+Math.sin(lag-.7)*8],[-8,14]],C.rust);
 round(ctx,-13,3,39,13,5,C.rust);ctx.restore();
 limb(ctx,[shoulder[0]+13,shoulder[1]+10],h2,44,45,1,C.gold,21);ellipse(ctx,h2[0],h2[1],9.5,9.5,C.cream);
 if(o.lamp!==false){const swing=run?Math.sin(ph-.55)*.23:Math.sin(ph*.7)*.055;lamp(ctx,h2[0]+3,h2[1]+69,.72,swing,o.lampLit??1)}
 ctx.restore();}

export function lighthouse(ctx:CanvasRenderingContext2D,x:number,y:number,s:number,lit=0,t=0){ctx.save();ctx.translate(x,y);ctx.scale(s,s);
 path(ctx,[[-60,0],[-31,-326],[35,-326],[65,0]],C.cream);path(ctx,[[12,-326],[35,-326],[65,0],[28,0]],C.fog);
 path(ctx,[[-42,-190],[45,-208],[49,-169],[-45,-151]],C.rust);path(ctx,[[-35,-276],[38,-292],[41,-254],[-39,-237]],C.rust);
 round(ctx,-14,-82,30,69,14,C.ink);rect(ctx,-13,-226,14,31,C.ink);rect(ctx,5,-139,13,24,C.ink);
 rect(ctx,-49,-340,98,15,C.ink);rect(ctx,-35,-401,70,62,lit?C.gold:C.deep);rect(ctx,-40,-411,80,12,C.ink);path(ctx,[[-54,-410],[0,-447],[54,-410]],C.rust);
 line(ctx,[[-55,-340],[-55,-366],[55,-366],[55,-340]],C.ink,6);for(let i=-55;i<=55;i+=22)line(ctx,[[i,-365],[i,-340]],C.ink,4);
 line(ctx,[[0,-447],[0,-468]],C.ink,4);
 if(lit){const a=Math.sin(t*.42)*.33,dir=Math.cos(t*.42)>0?1:-1;ctx.save();ctx.translate(0,-373);ctx.rotate(a);path(ctx,[[0,-17],[dir*1700,-260],[dir*1700,240],[0,19]],`rgba(255,211,107,${.16*lit})`);line(ctx,[[0,0],[dir*1700,a*100]],`rgba(255,230,166,${.23*lit})`,3);ctx.restore()}
 ctx.restore();}
export function ship(ctx:CanvasRenderingContext2D,x:number,y:number,s:number,angle=0,face=-1,overhead=false){ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(s*face,s);
 if(overhead){path(ctx,[[125,0],[68,-47],[-108,-45],[-130,-25],[-130,25],[-108,45],[68,47]],C.cream);path(ctx,[[125,0],[65,-34],[-120,-31],[-120,31],[65,34]],C.rust);round(ctx,-55,-28,88,56,6,C.cream);rect(ctx,-25,-22,40,44,C.deep);line(ctx,[[-112,0],[74,0]],C.gold,4);}
 else{path(ctx,[[-130,-17],[137,-17],[104,27],[-103,27]],C.rust);path(ctx,[[-128,-17],[137,-17],[123,-2],[-120,-2]],C.cream);rect(ctx,-68,-77,125,58,C.cream);rect(ctx,-47,-65,27,23,C.gold);rect(ctx,-9,-65,27,23,C.gold);rect(ctx,28,-65,19,23,C.deep);rect(ctx,-19,-133,9,56,C.ink);line(ctx,[[-15,-131],[73,-26]],C.ink,3);line(ctx,[[-15,-131],[-112,-28]],C.ink,3);path(ctx,[[-9,-128],[37,-119],[-9,-108]],C.rust);rect(ctx,-74,-28,140,8,C.deep);for(let i=-94;i<105;i+=24)ellipse(ctx,i,5,3,3,C.ink);}
 ctx.restore();}
export function splash(ctx:CanvasRenderingContext2D,x:number,y:number,u:number,s=1,col=C.mist){u=clamp(u);ctx.save();ctx.translate(x,y);ctx.scale(s,s);for(let i=0;i<11;i++){const a=(i/10)*Math.PI,rr=(30+rand(i+120)*65)*u;const xx=Math.cos(a)*rr,yy=-Math.sin(a)*rr+110*u*u;ellipse(ctx,xx,yy,Math.max(1,5*(1-u)),Math.max(1,10*(1-u)),col,a-.9)}ctx.beginPath();ctx.ellipse(0,8,25+u*100,8+u*12,0,0,TAU);ctx.strokeStyle=col;ctx.globalAlpha=1-u;ctx.lineWidth=3;ctx.stroke();ctx.restore();}
