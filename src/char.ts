import {C,TAU,XY,clamp,lerp,path,line,ellipse,rect,round} from './art';
// Readability first: hood + coat silhouette, cream face crescent, thick capsule limbs, oversized boots.
// Local units: ground at y=0, standing height ~250.
export type Pose={x:number;y:number;s?:number;face?:1|-1;mode?:'stand'|'run'|'crouch'|'jump'|'sit'|'climb'|'swim'|'reach';phase?:number;lean?:number;head?:number;scarf?:number;lamp?:boolean;lampLit?:number;rot?:number;hands?:[XY,XY];feet?:[XY,XY];hideLegs?:boolean};
function capsule(ctx:CanvasRenderingContext2D,a:XY,b:XY,w:number,col:string){line(ctx,[a,b],col,w);ellipse(ctx,a[0],a[1],w/2,w/2,col);ellipse(ctx,b[0],b[1],w/2,w/2,col)}
function twoBone(a:XY,target:XY,l1:number,l2:number,bend:number){const dx=target[0]-a[0],dy=target[1]-a[1];let d=Math.hypot(dx,dy);const ang=Math.atan2(dy,dx);d=Math.min(Math.max(d,Math.abs(l1-l2)+.01),l1+l2-.01);const q=Math.acos(clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1))*bend;const m:XY=[a[0]+Math.cos(ang+q)*l1,a[1]+Math.sin(ang+q)*l1];return[m,[a[0]+Math.cos(ang)*d,a[1]+Math.sin(ang)*d]] as [XY,XY]}
export function lantern(ctx:CanvasRenderingContext2D,x:number,y:number,s:number,rot=0,lit=1){
 ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.scale(s,s);
 if(lit>0){const g=ctx.createRadialGradient(0,-4,0,0,-4,180);g.addColorStop(0,`rgba(255,226,150,${.55*lit})`);g.addColorStop(.28,`rgba(255,205,110,${.24*lit})`);g.addColorStop(1,'rgba(255,196,96,0)');ctx.fillStyle=g;ctx.fillRect(-180,-184,360,360)}
 // Handle is an open arc: a hand can grip it and the gap reads.
 ctx.beginPath();ctx.arc(0,-56,30,Math.PI,TAU);ctx.strokeStyle=C.cream;ctx.lineWidth=15;ctx.lineCap='round';ctx.stroke();
 ctx.beginPath();ctx.arc(0,-56,30,Math.PI,TAU);ctx.strokeStyle=C.ink;ctx.lineWidth=6;ctx.lineCap='round';ctx.stroke();
 path(ctx,[[-27,-52],[27,-52],[21,-64],[-21,-64]],C.ink);           // top cap
 round(ctx,-27,-52,54,72,7,lit>0?'#fff0bb':'#7f9a9c');                // glass body
 if(lit>0){path(ctx,[[0,6],[10,-12],[5,-30],[-1,-15],[-12,-1],[-8,8]],C.rust)}
 line(ctx,[[-27,-16],[27,-16]],C.ink,4);
 path(ctx,[[-31,20],[31,20],[25,33],[-25,33]],C.ink);                // base
 rect(ctx,-12,33,24,7,C.rust);
 ctx.restore();
}
export function keeper(ctx:CanvasRenderingContext2D,o:Pose){
 const s=o.s??1,face=o.face??1,mode=o.mode??'stand',ph=o.phase??0;
 ctx.save();ctx.translate(o.x,o.y);ctx.rotate(o.rot??0);ctx.scale(s*face,s);
 const run=mode==='run',climb=mode==='climb',swim=mode==='swim',sit=mode==='sit',crouch=mode==='crouch',jump=mode==='jump';
 const dip=crouch?36:sit?62:0;
 const bob=run?-Math.abs(Math.sin(ph))*9:climb?Math.sin(ph)*4:Math.sin(ph)*1.4;
 const lean=o.lean??(run?.18:0);
 const hip:XY=[0,-104+dip+bob],sh:XY=[lean*88,-176+dip+bob],neck:XY=[lean*100,-196+dip+bob];
 // Legs with locked contact feet.
 let f1:XY=[-24,0],f2:XY=[26,0];
 if(run){const step=(q:number):XY=>{const u2=q/TAU-Math.floor(q/TAU);if(u2<.6)return[lerp(52,-46,u2/.6),0];const v=(u2-.6)/.4;return[lerp(-46,52,v),-Math.sin(v*Math.PI)*52]};f1=step(ph);f2=step(ph+Math.PI)}
 else if(climb){f1=[-6+Math.cos(ph)*16,-28-Math.max(0,Math.sin(ph))*46];f2=[30+Math.cos(ph+Math.PI)*16,-28-Math.max(0,-Math.sin(ph))*46]}
 else if(crouch){f1=[-40,0];f2=[46,0]}
 else if(sit){f1=[70,0];f2=[104,0]}
 else if(jump){f1=[-30,-30];f2=[44,-64]}
 else if(swim){f1=[-52+Math.sin(ph)*26,-10];f2=[36+Math.sin(ph+Math.PI)*22,-30]}
 if(o.feet)[f1,f2]=o.feet;
 if(!o.hideLegs){
  for(const[foot,back]of[[f1,true],[f2,false]] as [XY,boolean][]){
   const knee=twoBone(hip,foot,58,56,back?-1:1)[0];
   capsule(ctx,hip,knee,34,back?C.deep:C.ink);capsule(ctx,knee,foot,30,back?C.deep:C.ink);
   // Boot: big block with a toe, unmistakable silhouette.
   ctx.save();ctx.translate(foot[0],foot[1]);ctx.scale(face>0?1:1,1);
   path(ctx,[[-22,-30],[18,-30],[20,-6],[52,-2],[54,10],[-24,10]],C.ink);
   rect(ctx,-22,-30,40,7,C.gold);line(ctx,[[-24,7],[53,7]],C.mid,3);ctx.restore();
  }
 }
 // Back arm first.
 let h1:XY=[sh[0]-30+Math.sin(ph+Math.PI)*34,-118+dip+bob],h2:XY=[sh[0]+46+Math.sin(ph)*26,-112+dip+bob];
 if(!run&&!climb&&!swim){h1=[sh[0]-34,-108+dip+bob];h2=[sh[0]+50,-110+dip+bob]}
 if(climb){h1=[4,-224-Math.sin(ph)*30];h2=[62,-214+Math.sin(ph)*30]}
 if(swim){h1=[-30,-238+Math.sin(ph)*18];h2=[40,-250-Math.sin(ph)*18]}
 if(sit){h1=[10,-96];h2=[46,-70]}
 if(crouch){h1=[-30,-86];h2=[40,-88]}
 if(mode==='reach'){h1=[-34,-130];h2=[104,-168]}
 if(o.hands)[h1,h2]=o.hands;
 {const [el,hd]=twoBone([sh[0]-16,sh[1]+10],h1,48,50,-1);capsule(ctx,[sh[0]-16,sh[1]+10],el,32,'#c99a37');capsule(ctx,el,hd,28,'#c99a37');ellipse(ctx,hd[0],hd[1],14,14,C.cream)}
 // Coat: one big readable trapezoid, slightly asymmetric.
 path(ctx,[[neck[0]-30,neck[1]+8],[sh[0]+30,sh[1]+2],[hip[0]+46,hip[1]+34],[hip[0]-46,hip[1]+30],[sh[0]-30,sh[1]+4]],C.gold);
 path(ctx,[[sh[0]-30,sh[1]+4],[hip[0]-46,hip[1]+30],[hip[0]-4,hip[1]+32],[neck[0]-2,neck[1]+10]],'#dda838');
 line(ctx,[[neck[0]+2,neck[1]+16],[hip[0]+4,hip[1]+22]],C.cream,3);
 round(ctx,hip[0]+14,hip[1]-18,20,16,4,'#d9a53c');
 // Scarf: three-segment trailing ribbon with lag.
 const wind=o.scarf??(run?1.15:.35),lag=ph-.8;
 const s0:XY=[neck[0]-22,neck[1]+12];
 path(ctx,[s0,[s0[0]-34-wind*26,s0[1]+6+Math.sin(lag)*9],[s0[0]-88-wind*26,s0[1]+16+Math.sin(lag-1)*13],[s0[0]-74-wind*24,s0[1]+34+Math.sin(lag-1.5)*10],[s0[0]-32-wind*22,s0[1]+26+Math.sin(lag-.6)*8],[s0[0]-6,s0[1]+22]],C.rust);
 round(ctx,neck[0]-30,neck[1]+2,54,22,9,C.rust);
 // Head: hood arc, cream face wedge, single eye. Nose gives direction.
 ctx.save();ctx.translate(neck[0],neck[1]);ctx.rotate((o.head??0)+lean*.2);
 ellipse(ctx,0,-28,42,46,C.gold);
 path(ctx,[[-6,-70],[36,-54],[44,-16],[16,10],[-10,-6],[-8,-46]],C.ink);
 path(ctx,[[20,-44],[40,-34],[45,-24],[36,-20],[39,-8],[20,0],[10,-10]],C.cream);
 ellipse(ctx,33,-32,3.4,3.6,C.ink);
 line(ctx,[[25,-14],[33,-14]],C.rust,2.4);
 ctx.restore();
 // Near arm over coat.
 {const [el,hd]=twoBone([sh[0]+16,sh[1]+12],h2,52,54,1);capsule(ctx,[sh[0]+16,sh[1]+12],el,34,C.gold);capsule(ctx,el,hd,30,C.gold);
  // Lamp first, then the palm and curled fingers close over its handle arc.
  if(o.lamp!==false){const sw=run?Math.sin(ph-.55)*.22:Math.sin(ph*.7)*.05;lantern(ctx,hd[0]+2,hd[1]+53,.62,sw,o.lampLit??1)}
  ellipse(ctx,hd[0],hd[1],13,12,C.ink);ellipse(ctx,hd[0],hd[1],10.5,9.5,C.cream);
  for(let i=0;i<3;i++){line(ctx,[[hd[0]-9,hd[1]-4+i*5],[hd[0]+10,hd[1]-3+i*5]],'#e2d3b2',3.4)}
  line(ctx,[[hd[0]+9,hd[1]+6],[hd[0]+3,hd[1]+12]],C.cream,6)}
 ctx.restore();
}

// A hand that visibly closes around a handle: sleeve, palm, four curled fingers, thumb.
export function grip(ctx:CanvasRenderingContext2D,x:number,y:number,s:number,rot=0,open=0){
 ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.scale(s,s);
 capsule(ctx,[-120,0],[0,0],64,C.gold);
 ellipse(ctx,6,0,40,34,C.cream);
 for(let i=0;i<4;i++){const yy=-24+i*15;line(ctx,[[8,yy],[48-open*26,yy+open*9]],C.cream,15);ellipse(ctx,50-open*26,yy+open*9,7.5,7.5,C.cream)}
 line(ctx,[[-6,26],[34,34-open*14]],C.cream,14);ellipse(ctx,36,34-open*14,7,7,C.cream);
 ctx.restore();
}
