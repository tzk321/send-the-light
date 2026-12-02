import React,{useRef,useLayoutEffect,useState,useEffect} from 'react';
import {AbsoluteFill,Audio,staticFile,useCurrentFrame,delayRender,continueRender,cancelRender,Composition,registerRoot} from 'remotion';
import {drawScene} from './scenes';
import {getShot} from './story';
import {CharTest} from './CharTest';
import {ease,clamp,C} from './art';
let pending:Promise<unknown>|null=null;
function loadFonts(){if(!pending)pending=Promise.all([['Light Sans','fonts/DejaVuSans.ttf','400'],['Light Sans','fonts/DejaVuSans-Bold.ttf','700'],['Light SC','fonts/LightSC.woff2','700']].map(async([family,p,weight])=>{const f=new FontFace(family,`url("${staticFile(p)}")`,{weight});await f.load();document.fonts.add(f);return f}));return pending;}
export const Film:React.FC<{debug?:boolean}>=({debug=false})=>{
 const frame=useCurrentFrame(),t=frame/30,canvas=useRef<HTMLCanvasElement>(null),shot=getShot(frame);
 const[handle]=useState(()=>delayRender('load bundled fonts'));
 useEffect(()=>{loadFonts().then(()=>continueRender(handle)).catch(cancelRender)},[handle]);
 useLayoutEffect(()=>{if(canvas.current)drawScene(canvas.current.getContext('2d')!,frame)},[frame]);
 const end=ease((t-86.95)/.65);
 return <AbsoluteFill style={{backgroundColor:C.ink,color:C.cream,fontFamily:'Light Sans',overflow:'hidden'}}>
  <canvas ref={canvas} width={1920} height={1080} style={{width:1920,height:1080}}/>
  <Audio src={staticFile('original-epic2.mp3')} volume={Math.pow(10,-.6/20)}/>
  {t>=86.85&&<div style={{position:'absolute',left:155,top:330,opacity:end,transform:`translateY(${(1-end)*17}px)`}}>
   <div style={{fontFamily:'Light SC',fontWeight:700,fontSize:142,letterSpacing:30,lineHeight:1.2}}>送灯</div>
   <div style={{fontSize:23,letterSpacing:10,marginTop:31,color:C.gold}}>THE LAST LIGHT</div>
   <div style={{width:70,height:3,backgroundColor:C.rust,marginTop:49}}/>
   <div style={{fontSize:16,letterSpacing:3.5,marginTop:25,color:C.mist}}>TZK / ORIGINAL C · EPIC II</div>
  </div>}
  {debug&&<div style={{position:'absolute',left:40,top:30,backgroundColor:'rgba(0,0,0,.7)',padding:'12px 18px',fontSize:24}}>{shot.id} / {shot.event} · {shot.lens} / f{frame}</div>}
 </AbsoluteFill>;
};
export const Root=()=> <><Composition id="TheLastLight" component={Film} width={1920} height={1080} fps={30} durationInFrames={2700}/><Composition id="CharTest" component={CharTest} width={1920} height={1080} fps={30} durationInFrames={60}/></>;
