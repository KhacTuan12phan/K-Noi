import sherpa_onnx as so,numpy as np,soundfile as sf,json,sys,os,glob,re
from narr import N
SP=float(sys.argv[1]) if len(sys.argv)>1 else 1.0
os.makedirs('wav',exist_ok=True)
from piper import PiperVoice,SynthesisConfig
V=PiperVoice.load(glob.glob('m/tts/*.onnx')[0]);C=SynthesisConfig(length_scale=1/SP,noise_scale=.5,noise_w_scale=.6);SR=V.config.sample_rate
def gen(x):return np.concatenate([p for c in V.synthesize(x,C) for p in (c.audio_float_array,np.zeros(int(SR*.12),'float32'))])
g=lambda p:glob.glob('m/asr/'+p)[0]
r=so.OfflineRecognizer.from_transducer(encoder=g('encoder*'),decoder=g('decoder*'),joiner=g('joiner*'),tokens='m/asr/tokens.txt',num_threads=2)
D={};tot=syl=0
for s,k,c,sp in N:
    x=sp or c;y=gen(x)
    nz=np.where(abs(y)>.01)[0];y=y[max(0,nz[0]-400):nz[-1]+1200]
    sf.write(f'wav/{k}.wav',y,SR);D[k]=len(y)/SR;tot+=D[k];syl+=len(x.split())
    st=r.create_stream();st.accept_waveform(SR,y);r.decode_stream(st)
    n=lambda z:re.sub(r'[^\w ]','',z.lower()).split()
    if n(x)!=n(st.result.text):print(k,'|',x,'\n   ->',st.result.text.lower())
json.dump(D,open('dur.json','w'));print('tổng',round(tot,1),'s; tiếng',syl,'; tiếng/phút',round(syl/tot*60),'sr',SR)
