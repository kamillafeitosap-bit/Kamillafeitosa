// Prévia:  node renderizar.js <pasta> 2,7,18        (salva PNGs nesses tempos)
// Vídeo:   node renderizar.js <pasta-temporária>     (gera animacao-salario-maternidade.mp4 com vozes.wav)
const {chromium}=require('playwright'),path=require('path'),fs=require('fs'),{spawn,execFileSync}=require('child_process');
const dir=path.resolve(process.argv[2]),ts=process.argv[3]&&process.argv[3].split(',').map(Number),N=4;fs.mkdirSync(dir,{recursive:true});
const abre=async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1080,height:1920}});
 p.on('pageerror',e=>{console.error(e);process.exit(1)});
 await p.goto('file://'+path.join(__dirname,'animacao.html')+'#r');
 await p.evaluate(async()=>{for(const f of document.fonts)await f.load()});return [b,p]};
(async()=>{
 if(ts){const [b,p]=await abre();for(const t of ts){await p.evaluate(t=>quadro(t),t);await p.screenshot({path:`${dir}/t${String(t).padStart(5,'0')}.png`})}return b.close()}
 // cada parte tem seu navegador e seu ffmpeg; no fim as partes são unidas sem recodificar
 const partes=await Promise.all([...Array(N)].map(async(_,k)=>{const [b,p]=await abre(),T=Math.round(await p.evaluate(()=>DUR)*30),f=`${dir}/parte${k}.mp4`;
  const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-c:v','mjpeg','-framerate','30','-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-crf','17','-preset','veryfast','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',f],{stdio:['pipe','inherit','inherit']});
  const fim=new Promise((ok,er)=>ff.on('close',c=>c?er(Error('ffmpeg '+c)):ok()));
  for(let i=Math.floor(T*k/N);i<Math.floor(T*(k+1)/N);i++){await p.evaluate(t=>quadro(t),i/30);const q=await p.screenshot({type:'jpeg',quality:95});if(!ff.stdin.write(q))await new Promise(r=>ff.stdin.once('drain',r))}
  ff.stdin.end();await fim;await b.close();return f}));
 fs.writeFileSync(`${dir}/lista.txt`,partes.map(f=>`file '${f}'`).join('\n'));
 execFileSync('ffmpeg',['-v','error','-y','-f','concat','-safe','0','-i',`${dir}/lista.txt`,'-i',path.join(__dirname,'vozes.wav'),'-map','0:v','-map','1:a','-af','volume=8dB,alimiter=limit=0.84:level=false','-c:v','copy','-c:a','aac','-b:a','160k','-ar','44100','-ac','2','-movflags','+faststart',path.join(__dirname,'animacao-salario-maternidade.mp4')],{stdio:'inherit'});
})();
