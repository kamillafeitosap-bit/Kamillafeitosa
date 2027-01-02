# Precisa de kokoro-onnx, soundfile e dos arquivos kokoro-v1.0.onnx e voices-v1.0.bin na pasta atual
import sys,json,soundfile as sf,numpy as np
from kokoro_onnx import Kokoro
k=Kokoro('kokoro-v1.0.onnx','voices-v1.0.bin')
print([v for v in k.get_voices() if v[0]=='p'])
F,M='pf_dora','pm_alex'
L=[(F,'Estou grávida, desempregada e sem renda.',.95),
(F,'E depois que o bebê nascer... como vou pagar as contas?',.95),
(F,'Até que eu procurei um advogado.',1),
(F,'Estou sem emprego. Não vou receber nada?',.97),
(M,'Calma! Você pode ter direito ao salário-maternidade, o famoso auxílio-maternidade.',1),
(M,'São quatro meses de benefício: cento e vinte dias, pagos pelo i êne ésse ésse.',1),
(M,'Mesmo desempregada, você pode ter direito se já contribuiu para o i êne ésse ésse,',1),
(M,'e se ainda está no prazo de proteção. Em geral, até doze meses sem contribuir. Em alguns casos, mais tempo.',1),
(F,'Informação também é cuidado.',.97),
(F,'Grávida e sem emprego? Busque orientação antes de desistir!',.97)]
for i,(v,t,s) in enumerate(L):
    ph=k.tokenizer.phonemize(t,'pt-br')
    a,sr=k.create(ph,voice=v,speed=s,is_phonemes=True)
    nz=np.where(abs(a)>.01)[0]; a=a[max(0,nz[0]-600):nz[-1]+2500]
    sf.write(f'f{i}.wav',a,sr); print(i,round(len(a)/sr,2),ph)

# mixagem: posiciona cada fala no tempo do vídeo e gera a abertura de boca por quadro (30 fps)
INI=[.5,4.7,8.95,12.9,16.5,22.3,28.3,33.35,41.1,44.3]; DUR=49.5; sr=24000
mix=np.zeros(int(DUR*sr)); boca={'ela':np.zeros(int(DUR*30)),'ele':np.zeros(int(DUR*30))}
for i,(v,_,_) in enumerate(L):
    a,_=sf.read(f'f{i}.wav'); a=a*(.085/np.sqrt(np.mean(a[abs(a)>.01]**2)))
    n=int(INI[i]*sr); mix[n:n+len(a)]+=a
    assert i==len(L)-1 or INI[i]+len(a)/sr<INI[i+1],i
    b=boca['ela' if v==F else 'ele']
    for q in range(len(b)):
        c=int(q/30*sr)-n
        if 0<=c<len(a): b[q]=min(1,np.sqrt(np.mean(a[max(0,c-500):c+500]**2))/.13)
for k_ in boca: boca[k_]=np.convolve(boca[k_],[.2,.6,.2],'same')
sf.write('vozes.wav',mix,sr); print('pico',abs(mix).max())
open('falas.js','w').write('const FALAS='+json.dumps({k_:[round(float(x),2) for x in b] for k_,b in boca.items()})+';')
