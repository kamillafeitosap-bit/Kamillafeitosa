// node renderizar.js <pasta-de-quadros> [t1,t2,...]   (sem tempos: renderiza tudo a 30 fps)
const {chromium}=require('playwright'),path=require('path'),fs=require('fs');
(async()=>{const dir=process.argv[2],ts=process.argv[3]&&process.argv[3].split(',').map(Number);fs.mkdirSync(dir,{recursive:true});
const b=await chromium.launch(),N=4;
await Promise.all([...Array(ts?1:N)].map(async(_,k)=>{const p=await b.newPage({viewport:{width:1080,height:1920}});
p.on('pageerror',e=>{console.error(e);process.exit(1)});
await p.goto('file://'+path.join(__dirname,'animacao.html')+'#r');
await p.evaluate(async()=>{for(const f of document.fonts)await f.load()});
const D=await p.evaluate(()=>DUR);
if(ts){for(const t of ts){await p.evaluate(t=>quadro(t),t);await p.screenshot({path:`${dir}/t${String(t).padStart(5,'0')}.png`})}}
else for(let i=k;i<D*30;i+=N){await p.evaluate(t=>quadro(t),i/30);await p.screenshot({path:`${dir}/${String(i).padStart(5,'0')}.jpg`,type:'jpeg',quality:96})}}));
await b.close()})();
