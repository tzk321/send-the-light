import React,{useRef,useLayoutEffect} from 'react';
import {AbsoluteFill,staticFile,delayRender,continueRender} from 'remotion';
import {useState,useEffect} from 'react';
import {C} from './art';
import {keeper,lantern} from './char';
let p:Promise<unknown>|null=null;
const load=()=>p||(p=Promise.all([['Light Sans','fonts/DejaVuSans-Bold.ttf','700']].map(async([f,u,w])=>{const ff=new FontFace(f,`url("${staticFile(u)}")`,{weight:w});await ff.load();document.fonts.add(ff)})));
export const CharTest:React.FC=()=>{
 const cv=useRef<HTMLCanvasElement>(null);const[handle]=useState(()=>delayRender());
 useEffect(()=>{load().then(()=>continueRender(handle)).catch(()=>continueRender(handle))},[handle]);
 useLayoutEffect(()=>{const c=cv.current?.getContext('2d');if(!c)return;
  c.fillStyle='#1b3a4a';c.fillRect(0,0,1920,1080);
  const poses:[string,any][]=[['stand',{mode:'stand'}],['run',{mode:'run',phase:1.2}],['crouch',{mode:'crouch'}],['climb',{mode:'climb',phase:.6}],['sit',{mode:'sit'}],['reach',{mode:'reach'}]];
  poses.forEach(([name,o],i)=>{const x=210+(i%3)*600,y=i<3?520:1000;
   c.save();c.fillStyle='rgba(255,255,255,.06)';c.fillRect(x-200,y-430,400,440);c.restore();
   keeper(c,{...o,x,y,s:1.5,lamp:true,scarf:.9});
   c.fillStyle='#fff';c.font='700 30px Light Sans';c.fillText(name,x-170,y+45);});
  // Isolated props for silhouette check.
  lantern(c,1600,380,2.4,0,1);c.fillStyle='#fff';c.font='700 26px Light Sans';c.fillText('lantern',1500,470);
 },[]);
 return <AbsoluteFill><canvas ref={cv} width={1920} height={1080} style={{width:1920,height:1080}}/></AbsoluteFill>;
};
