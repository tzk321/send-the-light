const fs=require('fs'),path=require('path'),crypto=require('crypto');
const root=path.resolve(__dirname,'..');
const lib=n=>require(require.resolve(n,{paths:[root,path.join(root,'node_modules/.pnpm/node_modules'),'/root/remotion-test/node_modules/.pnpm/node_modules']}));
const {bundle}=lib('@remotion/bundler');const {openBrowser,selectComposition,renderStill,renderMedia}=lib('@remotion/renderer');
const mode=process.argv[2]||'stills';process.env.TMPDIR=process.env.TMPDIR||'/dev/shm/last-light-remotion';fs.mkdirSync(process.env.TMPDIR,{recursive:true});
let browser;
(async()=>{process.chdir(root);console.log('BUNDLE',mode,new Date().toISOString());
 const serveUrl=await bundle({entryPoint:path.join(root,'src/index.ts'),publicDir:path.join(root,'public'),outDir:path.join(root,'out/bundle'),enableCaching:true});
 const browserExecutable=process.env.CHROME_BIN||path.join(root,'scripts/chromium-cpu.sh');browser=await openBrowser('chrome',{browserExecutable,chromiumOptions:{},logLevel:'error'});
 const base={serveUrl,puppeteerInstance:browser,browserExecutable,chromiumOptions:{},logLevel:'error',timeoutInMilliseconds:120000};
 const compId=process.env.COMP||'TheLastLight';
 const composition=await selectComposition({...base,id:compId});console.log('COMPOSITION',composition.width,composition.height,composition.fps,composition.durationInFrames);
 if(mode==='chartest'){
  await renderStill({...base,composition,frame:0,output:path.join(root,'out/chartest.png'),imageFormat:'png'});console.log('CHARTEST DONE');
 }else if(mode==='stills'||mode==='allstills'){
  let frames=mode==='allstills'?Array.from({length:39},(_,i)=>Math.round(i*2*8/7*30+35)):[8,104,178,268,322,392,487,715,850,928,1045,1196,1265,1424,1491,1560,1628,1690,1805,1880,1960,2042,2130,2218,2322,2378,2482,2530,2660];
  if(process.env.FRAMES)frames=process.env.FRAMES.split(',').map(Number);
  for(const frame of frames){const dest=path.join(root,'out/stills',String(frame).padStart(4,'0')+'.png');await renderStill({...base,composition,frame,output:dest,imageFormat:'png'});console.log('STILL',frame);}
  const hashes=[];for(const frame of [1960,715,1960]){const dest=path.join(root,'out',`seek-${frame}-${Date.now()}.png`);await renderStill({...base,composition,frame,output:dest});const hash=crypto.createHash('sha256').update(fs.readFileSync(dest)).digest('hex');hashes.push([frame,hash]);console.log('SEEK',frame,hash)}fs.writeFileSync(path.join(root,'out/seek.json'),JSON.stringify(hashes,null,2));
 }else if(mode==='previews'){
  const ranges=[[810,968,'bridge-grip'],[1420,1510,'underwater-grab'],[1850,1990,'door-ignite']];
  for(const[start,end,name]of ranges){let last=-1;await renderMedia({...base,composition,frameRange:[start,end],outputLocation:path.join(root,`out/preview-${name}.mp4`),codec:'h264',muted:true,concurrency:2,scale:.5,imageFormat:'jpeg',jpegQuality:94,crf:18,x264Preset:'veryfast',onProgress:p=>{const n=Math.floor(p.renderedFrames/30);if(n!==last){last=n;console.log('PREVIEW',name,p.renderedFrames)}}});console.log('PREVIEW DONE',name)}
 }else if(mode==='full'){
  const dir=process.env.OUT_DIR||path.join(root,'out/chunks');fs.mkdirSync(dir,{recursive:true});
  for(let n=0;n<9;n++){const dest=path.join(dir,`chunk-${n}.mp4`);if(fs.existsSync(dest+'.done')&&fs.existsSync(dest)){console.log('SKIP',n);continue}let last=-1;const begin=Date.now();console.log('CHUNK START',n);
   await renderMedia({...base,composition,frameRange:[n*300,(n+1)*300-1],outputLocation:dest,codec:'h264',muted:true,concurrency:2,imageFormat:'jpeg',jpegQuality:95,crf:18,x264Preset:'veryfast',pixelFormat:'yuv420p',colorSpace:'bt709',onProgress:p=>{const q=Math.floor(p.renderedFrames/30);if(q!==last){last=q;console.log('PROGRESS',n,p.renderedFrames,p.encodedFrames,Math.round((Date.now()-begin)/1000)+'s')}}});fs.writeFileSync(dest+'.done','ok');console.log('CHUNK DONE',n,fs.statSync(dest).size)}
 }
})().catch(e=>{console.error(e.stack||e);process.exitCode=1}).finally(async()=>{if(browser)await browser.close({silent:true})});
