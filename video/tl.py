import json,numpy as np,soundfile as sf
from narr import N
d=json.load(open('dur.json'));GAP=.36;SG=1.0
# nghỉ thêm sau câu để thao tác kịp hiện ra
X={'a2':.5,'a3':.6,'a4':.3,'a8':.3,'b4':.35,'b5':.35,'b6':.5,'b7':.5,'b8':.4,'c5':.3,'d2':.55,'d3':.4,'d5':.3,'d6':.7,'e2':.7,'e3':.4,'f1':.3,'f2b':.3,'f4':.4,'g2':.5,'h1':.3,'h3':.6,'h4':.2,'i5':2.2}
t=.6;C=[];sc=[];cur=None
for s,k,c,_ in N:
    if s!=cur:
        if cur is not None:t+=SG-GAP;sc[-1]['b']=round(t-.35,3)
        sc.append({'id':s,'a':round(t-.35,3) if cur is not None else 0});cur=s
    C.append({'k':k,'s':s,'c':c,'a':round(t,3),'d':round(d[k],3)});t+=d[k]+GAP+X.get(k,0)
T=round(t,2);sc[-1]['b']=T
json.dump({'cues':C,'scenes':sc,'T':T},open('tl.json','w'),ensure_ascii=False)
SR=22050;a=np.zeros(int(T*SR)+SR,'float32')
for c in C:
    y,_=sf.read(f"wav/{c['k']}.wav",dtype='float32');i=int(c['a']*SR);a[i:i+len(y)]+=y
sf.write('voice.wav',a[:int(T*SR)],SR)
def ts(x):return f"{int(x//3600):02d}:{int(x//60%60):02d}:{int(x%60):02d},{int(x*1000%1000):03d}"
open('phude.srt','w',encoding='utf8').write('\n'.join(f"{i+1}\n{ts(c['a'])} --> {ts(c['a']+c['d']+.2)}\n{c['c']}\n" for i,c in enumerate(C)))
print('T',T,[ (s['id'],round(s['b']-s['a'],1)) for s in sc])
