import {C,TAU,XY,clamp,lerp,ease,frac,rand,path,line,ellipse,rect,round,lighthouse,ship} from './art';
const W=1920,H=1080;
export function sky(ctx:CanvasRenderingContext2D,t:number,light=0){rect(ctx,0,0,W,H,C.fog);
 // Flat engraved cloud bands: deliberate silhouettes, not random noise or gradient fog.
 path(ctx,[[-120,0],[1950,0],[1950,230],[1660,202],[1500,244],[1220,190],[970,244],[770,196],[480,253],[210,218],[-120,277]],C.sea);
 path(ctx,[[-100,125],[230,111],[430,158],[660,108],[980,163],[1190,106],[1460,158],[1740,93],[2020,138],[2020,219],[1730,191],[1510,228],[1240,182],[987,217],[700,173],[430,208],[180,169],[-100,201]],C.mid);
 for(let i=0;i<5;i++){const x=-100+i*460+Math.sin(t*.11+i)*22;line(ctx,[[x,317+i%2*27],[x+150,317+i%2*27]],C.mist,2)}
 if(light>0){ctx.globalAlpha=light*.3;path(ctx,[[1450,0],[1310,220],[1390,220],[1230,460],[1500,174],[1410,174],[1560,0]],C.cream);ctx.globalAlpha=1;}
}
export function wave(ctx:CanvasRenderingContext2D,t:number,y:number,amp:number,phase:number,color:string,foam=false){ctx.beginPath();ctx.moveTo(-100,1080);ctx.lineTo(-100,y);
 for(let x=-100;x<=2020;x+=24){const yy=y+Math.sin(x*.007+t*(.85+phase*.11)+phase)*amp+Math.sin(x*.016-t*.62+phase)*amp*.24;ctx.lineTo(x,yy)}ctx.lineTo(2020,1080);ctx.closePath();ctx.fillStyle=color;ctx.fill();
 if(foam){for(let i=0;i<8;i++){const x=i*275+frac(t*.035+phase*.2)*130,y0=y+Math.sin(x*.007+t*(.85+phase*.11)+phase)*amp;line(ctx,[[x,y0+8],[x+55,y0-1],[x+110,y0+6]],C.mist,4)}}}
export function sea(ctx:CanvasRenderingContext2D,t:number,horizon=500,rough=1){rect(ctx,0,horizon,W,H-horizon,C.sea);for(let i=0;i<6;i++)wave(ctx,t,horizon+30+i*100,rough*(8+i*8),i*1.4,[C.mid,C.sea,C.deep,C.sea,C.deep,C.ink][i],i===1||i===3);}
export function rain(ctx:CanvasRenderingContext2D,t:number,amount=1,close=false){ctx.save();ctx.strokeStyle='rgba(206,227,220,.36)';ctx.lineWidth=close?2.2:1.5;ctx.beginPath();for(let i=0;i<Math.round(145*amount);i++){const x=frac(rand(i+520)-t*.08)*(W+300)-130,y=frac(rand(i+930)+t*(.58+rand(i+55)*.2))*(H+170)-85,len=(close?38:20)+rand(i+205)*34;ctx.moveTo(x,y);ctx.lineTo(x-len*.45,y+len)}ctx.stroke();ctx.restore()}
export function rock(ctx:CanvasRenderingContext2D,x:number,y:number,s=1){ctx.save();ctx.translate(x,y);ctx.scale(s,s);path(ctx,[[-164,78],[-107,-31],[-70,-18],[-34,-112],[1,-76],[23,-141],[57,-71],[83,-98],[148,68]],C.ink);path(ctx,[[-34,-112],[-22,-19],[6,14],[23,-141],[15,-35],[52,-13],[57,-71],[86,4],[148,68],[22,70]],C.deep);line(ctx,[[-46,-76],[-26,-30],[-4,-19]],C.fog,3);ctx.restore()}
export function coast(ctx:CanvasRenderingContext2D,t:number,lit=0,camera=0,shipX=860){sky(ctx,t);path(ctx,[[0,527],[200,475],[330,493],[467,440],[590,472],[760,428],[920,455],[1050,431],[1220,475],[1420,433],[1640,485],[1920,440],[1920,610],[0,610]],C.mid);sea(ctx,t,545,1);
 // Island belongs to the right, approach shore to the left in every establishing shot.
 path(ctx,[[1180,780],[1290,622],[1360,569],[1455,574],[1500,589],[1570,616],[1632,714],[1780,814],[1920,879],[1920,1080],[1160,1080]],C.ink);
 path(ctx,[[1260,699],[1365,574],[1454,580],[1510,620],[1570,648],[1430,649],[1340,766],[1330,937]],C.deep);
 lighthouse(ctx,1410,610,.79,lit,t);
 path(ctx,[[-120,681],[95,592],[254,613],[390,684],[522,707],[591,766],[620,1080],[-120,1080]],C.ink);path(ctx,[[0,654],[95,593],[254,615],[373,685],[285,707],[86,672]],C.sea);
 // Suspended bridge establishes shore/island geography, with enough negative space to read its gap.
 line(ctx,[[388,672],[700,760],[1010,735],[1288,638]],C.deep,12);line(ctx,[[388,647],[700,714],[1010,700],[1288,613]],C.wood,5);for(let i=0;i<24;i++){const u=i/23,x=lerp(389,1290,u),y=lerp(670,638,u)+Math.sin(u*Math.PI)*90;line(ctx,[[x,y-35],[x,y+16]],C.wood,3);line(ctx,[[x-9,y+10],[x+9,y+11]],C.fog,4)}
 ship(ctx,shipX,575+Math.sin(t*1.8)*7,.43,Math.sin(t*.9)*.065,-1);rock(ctx,1100,627,.44);
 if(camera){ctx.globalAlpha=camera;path(ctx,[[0,1080],[0,927],[200,881],[470,990],[540,1080]],C.black);ctx.globalAlpha=1;}
}
export function planks(ctx:CanvasRenderingContext2D,t:number,x0=-500,x1=2500,y=760,shake=0,gap=false,collapse=0){
 // Plank positions are a fixed world structure; feet and camera share the same coordinate system.
 for(let i=0;i<Math.ceil((x1-x0)/69);i++){const x=x0+i*69;if(gap&&x>840&&x<1070)continue;const u=clamp(collapse*1.7-i*.035);const yy=y+Math.sin(i*.3+t*3)*shake+u*u*(300+i*18);ctx.save();ctx.translate(x,yy);ctx.rotate(u*(i%2?1:-1)*1.6);path(ctx,[[-31,-4],[31,0],[28,18],[-30,14]],i%3===0?C.wood:C.cream);line(ctx,[[-22,3],[20,7]],C.deep,1.5);ctx.restore()}
 for(const dy of [-125,-45]){ctx.beginPath();for(let x=x0;x<=x1;x+=30){const yy=y+dy+Math.sin((x-x0)/(x1-x0)*Math.PI)*36+Math.sin(t*2+x*.01)*shake;if(x===x0)ctx.moveTo(x,yy);else ctx.lineTo(x,yy)}ctx.strokeStyle=C.wood;ctx.lineWidth=7;ctx.stroke()}
 for(let x=x0;x<x1;x+=138)line(ctx,[[x,y-120],[x,y+8]],C.wood,5);
}
export function interior(ctx:CanvasRenderingContext2D,t:number){rect(ctx,0,0,W,H,C.cream);path(ctx,[[0,0],[445,0],[445,1080],[0,1080]],C.deep);rect(ctx,520,70,1060,850,C.ink);rect(ctx,555,105,990,770,C.fog);ctx.save();ctx.beginPath();ctx.rect(555,105,990,770);ctx.clip();coast(ctx,t,0);ctx.restore();rect(ctx,1018,84,25,815,C.deep);rect(ctx,545,497,1020,23,C.deep);rect(ctx,495,909,1115,40,C.wood);rect(ctx,1690,0,140,H,C.rust);line(ctx,[[260,100],[260,900]],C.mid,5);rect(ctx,0,930,W,150,C.wood);}
export function bridgeBack(ctx:CanvasRenderingContext2D,t:number,rough=1){sky(ctx,t);sea(ctx,t,390,rough);path(ctx,[[1520,460],[1670,240],[1830,330],[1920,451],[1920,1080],[1560,1080]],C.deep);lighthouse(ctx,1750,350,.54,0,t);}
export function underwater(ctx:CanvasRenderingContext2D,t:number,up=false){rect(ctx,0,0,W,H,C.deep);path(ctx,[[0,0],[1920,0],[1920,up?220:105],[1560,up?180:145],[1120,up?245:115],[690,up?160:160],[300,up?230:115],[0,up?190:170]],C.sea);
 for(let i=0;i<4;i++){const x=180+i*470;path(ctx,[[x,0],[x+120,0],[x+380,1080],[x-80,1080]],'rgba(145,170,167,.055)')}
 for(let i=0;i<35;i++){const x=rand(i+2800)*W+Math.sin(t*.4+i)*15,y=frac(rand(i+3700)-t*.07)*(H+100)-30;ctx.beginPath();ctx.arc(x,y,2+rand(i)*7,0,TAU);ctx.strokeStyle='rgba(186,208,199,.4)';ctx.lineWidth=2;ctx.stroke()}
 path(ctx,[[0,900],[160,815],[290,910],[390,865],[620,1030],[1100,1050],[1490,910],[1680,940],[1920,830],[1920,1080],[0,1080]],C.ink);
}
export function lampRoom(ctx:CanvasRenderingContext2D,t:number,lit=0){rect(ctx,0,0,W,H,C.ink);path(ctx,[[0,0],[1920,0],[1770,150],[170,150]],C.wood);
 for(let i=0;i<5;i++){const x=120+i*375;rect(ctx,x,130,330,630,lit?C.sea:C.deep);line(ctx,[[x,535],[x+330,535]],C.mid,3);for(let j=0;j<3;j++)line(ctx,[[x+35+j*95,155],[x+3+j*95,740]],C.mid,1.5)}
 rect(ctx,0,780,W,300,C.wood);path(ctx,[[0,950],[860,785],[1030,785],[1920,980],[1920,1080],[0,1080]],C.deep);
 for(let i=0;i<7;i++)line(ctx,[[0,815+i*41],[1920,815+i*41]],C.ink,3);
 for(let i=0;i<6;i++){const x=80+i*360;path(ctx,[[x-30,0],[x+25,0],[x+55,788],[x+9,788]],C.ink)}
 if(lit){ctx.globalAlpha=lit;path(ctx,[[1070,260],[0,20],[0,820],[1070,650]],'rgba(255,211,107,.12)');path(ctx,[[1140,260],[1920,20],[1920,850],[1140,650]],'rgba(255,211,107,.16)');ctx.globalAlpha=1}
}
export function mirror(ctx:CanvasRenderingContext2D,x:number,y:number,s:number,lit:number){ctx.save();ctx.translate(x,y);ctx.scale(s,s);
 path(ctx,[[-160,160],[-160,-145],[-109,-208],[90,-208],[154,-145],[154,160]],C.wood);
 path(ctx,[[-140,140],[-140,-137],[-94,-186],[76,-186],[133,-130],[133,140]],lit?C.gold:C.mid);
 for(let i=0;i<7;i++){const y=-153+i*45;line(ctx,[[-126,y],[119,y]],lit?C.cream:C.fog,5)}
 path(ctx,[[-112,-148],[-82,-175],[-82,138],[-112,138]],lit?'#ffe9a6':C.fog);rect(ctx,-7,-180,9,320,lit?C.cream:C.sea);
 rect(ctx,-183,162,366,20,C.ink);path(ctx,[[-30,182],[-30,268],[30,268],[30,182]],C.ink);rect(ctx,-145,263,290,16,C.ink);ctx.restore()}
export function gear(ctx:CanvasRenderingContext2D,x:number,y:number,r:number,angle:number,col:string){ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.beginPath();for(let i=0;i<48;i++){const a=i/48*TAU,rr=i%4<2?r:r*.88;const xx=Math.cos(a)*rr,yy=Math.sin(a)*rr;if(i===0)ctx.moveTo(xx,yy);else ctx.lineTo(xx,yy)}ctx.closePath();ctx.fillStyle=col;ctx.fill();ellipse(ctx,0,0,r*.55,r*.55,C.ink);rect(ctx,-r*.1,-r*.75,r*.2,r*1.5,col);rect(ctx,-r*.75,-r*.1,r*1.5,r*.2,col);ellipse(ctx,0,0,r*.16,r*.16,C.cream);ctx.restore()}
