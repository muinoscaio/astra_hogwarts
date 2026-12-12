"""Original themes for the school, flight and tournament. Supply the VSCO Community Edition and VCSL sample files with --samples."""
import numpy as np, soundfile as sf, lameenc, argparse, re
from scipy.signal import fftconvolve, butter, sosfilt
from pathlib import Path
from functools import lru_cache
folder=Path(__file__).parent
arg=argparse.ArgumentParser();arg.add_argument('--samples',type=Path,required=True)
files=list(arg.parse_args().samples.rglob('*.wav'))
rng=np.random.default_rng(44)
S=32000
sources={'vn':'VlnEns_susVib','vc':'susvib','va':'ViolaEns_susvib','flt':'LDFlute_susvib','hn':'MOHorn_sus','mar':'MOHorn_stac','bell':'glock_soft','harp':'KSHarp','sp':'VlnEns_Spic','bass':'pizzT','dr':'Timpani1_Hit'}
@lru_cache(None)
def bank(ins):
 d={}
 for f in sorted(files):
  if not f.name.startswith(sources[ins]+'_'):continue
  m=re.search('_([A-G])(#?)([0-7])_',f.name)
  if ins=='dr':d[41]=f;continue
  if m:
   n=12*(int(m[3])+(1 if ins=='harp' else 2))+int(bool(m[2]))+dict(C=0,D=2,E=4,F=5,G=7,A=9,B=11)[m[1]]
   d[n]=f
 return d
@lru_cache(None)
def tone(ins,key):
 d=bank(ins);k=min(d,key=lambda i:abs(i-key))
 samples,rate=sf.read(d[k],dtype='float32')
 if samples.ndim==2:samples=samples.mean(axis=1)
 start=max(0,np.argmax(abs(samples)>abs(samples).max()*.089)-int(rate*(.09 if ins in ['vn','vc','va'] else .015)))
 samples=samples[start:]
 ratio=rate/S*2**((key-k)/12)
 out=np.interp(np.arange(0,len(samples),ratio),np.arange(len(samples)),samples)
 rms=max(np.mean((out[:S*2]**2))**.5,np.max(abs(out))*.12)
 return out.astype('f')/(rms+.00001)
def note(ins,t,key,duration,vol,pan=.5):
 if key==0:return
 begin=max(0,int((t+rng.normal(0,.009))*S))
 length=int(duration*S)
 if ins=='cel':
  u=np.arange(length)/S
  f=440*2**((key-69)/12)
  a=sum(amp*np.exp(-u*decay)*np.sin(6.2831853*f*u*k) for k,amp,decay in [(1,2.7,2.55),(2.002,.94,4.5),(2.73,.33,8),(4.07,.34,14),(5.45,.19,8),(1.004,.72,2.6)])
  if key>69:note('bell',t,key+12,1.96,vol*.17,.64)
 else:a=tone(ins,key)[:length].copy()
 u=np.arange(len(a))/S
 attack={'cel':.004,'hn':.136,'vn':.26,'vc':.28,'va':.22,'flt':.081}.get(ins,.005)
 release=min(duration*.38,.49 if ins in ['vc','vn','va','hn','flt'] else .167)
 a*=np.minimum(1,u/attack)*np.minimum(1,u[::-1]/release)*vol
 stereo[begin:begin+len(a)]+=a[:,None]*np.sqrt([1-pan,pan])
def finish(name,sec):
 a=stereo[:int((sec+3.5)*S)]
 for j in range(2):
  t=np.arange(S*4)/S
  impulse=rng.normal(0,1,len(t))*np.exp(-1.92*t)*(1-np.exp(-35*t))
  impulse=sosfilt(butter(2,6300,fs=S,output='sos'),impulse)
  impulse*=.32/np.linalg.norm(impulse)
  for d,v in [(.043,.14),(.079,.159),(.163,.11)]:impulse[int(S*d)]+=v
  a[:,j]+=fftconvolve(a.mean(axis=1),impulse)[:len(a)]
 a[-2*S:]*=np.linspace(1,0,S*2)[:,None]
 a=np.tanh(a/(np.std(a)*5.45))*.93
 enc=lameenc.Encoder();enc.set_bit_rate(144);enc.set_in_sample_rate(S);enc.set_channels(2);enc.set_quality(2)
 (folder/(name+'.mp3')).write_bytes(enc.encode((a*32760).astype('<i2').tobytes())+enc.flush())
 print(name,round(len(a)/S),np.std(a),flush=True)
chords=[[38,45,53,57,64],[34,41,53,57,62],[40,47,55,58,64],[33,45,52,55,61],[38,45,53,57,65],[42,49,54,57,61],[43,50,55,58,65],[33,45,52,58,61],[34,41,53,58,62],[36,43,52,55,62],[41,48,53,57,64],[37,44,52,55,61],[38,45,53,57,64],[31,43,50,58,62],[33,40,52,55,61],[38,45,53,57,62]]
# A music-box phrase with minor sixths and quiet chromatic turnarounds.
theme=[[81,0,77,76,0,74],[70,0,0,74,77,0],[79,0,0,76,77,79],[73,0,0,0,0,76],[77,0,81,86,0,84],[85,0,81,78,0,73],[74,0,77,82,81,79],[76,0,0,0,73,0],[74,0,81,82,0,77],[76,0,74,79,0,82],[81,0,0,84,83,81],[79,0,0,76,0,73],[74,0,76,77,0,69],[70,0,74,79,77,76],[73,0,69,76,0,73],[74,0,0,0,0,0]]
flight=[[69,0,0,74,0,76],[77,0,81,82,0,0],[79,0,76,74,0,70],[73,0,0,69,0,0],[81,0,0,86,84,81],[85,0,0,81,0,78],[79,0,82,86,0,89],[88,0,0,85,0,0],[86,0,0,81,82,84],[88,0,86,84,0,79],[81,0,0,77,0,0],[76,0,73,79,0,0],[77,0,76,74,0,69],[70,0,74,79,0,77],[76,0,0,73,0,69],[74,0,0,0,0,0]]
for mode,name,bars,b in [(0,'O-relogio-de-vidro',48,.355),(1,'Acima-das-torres',32,.246),(2,'Taca-das-casas',48,.161)]:
 stereo=np.zeros((S*126,2),dtype='f')
 t=.13
 for i in range(bars):
  k=i%16;c=chords[k];section=i//16
  beat=b*(1+(.11 if k in [7,15] and mode<2 else 0)+(.08 if i>=bars-2 else 0))
  dur=beat*6
  if i>=3 or mode:note('vc',t,c[0],dur+.55,.54,.61)
  if i>=6 or mode:
   for h in [2,3,4]:note('va' if h<4 else 'vn',t+.018*h,c[h],dur+.54,.27 if not mode else .34,.58 if h<4 else .23)
  if mode or section>0 or k%4==3:
   for j,h in enumerate([1,3,4,2,4,3]):
    note('harp',t+j*beat,c[h]+(12 if (j>2 and mode!=2) else 0),1.77,.41-j*.02,.22)
  if mode==2:
   for j in [0,2,3,5]:
    note('sp',t+j*beat,c[2+j%3],.46,.7,.29)
    if j in [0,3]:note('mar',t+j*beat,c[1],.56,.44,.7)
   for j in ([0,3,5] if k%2==1 else [0,3]):note('dr',t+j*beat,41 if j==0 else 45,.93,.64 if not j else .32,.5)
  if section>0 or mode:
   for j in [0,3]:note('bass',t+j*beat,c[j//3],.77,.51,.63)
  if mode==1 or section==1:note('hn',t,c[2],dur+.28,.36,.69)
  row=(flight if mode or section==1 else theme)[k]
  for j,n in enumerate(row):
   if not n:continue
   pos=t+j*beat
   length=next((u-j for u in range(j+1,6) if row[u]),6-j)*beat
   if mode==0:
    note('cel',pos,n,2.63,1 if section==0 else .67,.43)
    if section==2 or (k>10 and section==0):note('cel',pos+.012,n-12,1.63,.42,.49)
   if mode or section==1:note('flt',pos,n,length+.15,.642,.52)
   if mode or section==2:note('vn',pos,n-12 if mode==2 else n,length+.34,.57,.38)
   if mode==2 and j in (0,3):note('hn',pos,n-12,length+.2,.54,.74)
   if mode==1 and j==0:note('cel',pos,n,1.78,.57,.61)
  if k in [3,7,11,14] and (mode!=0 or i>7):
   for j in range(8):note('harp',t+beat*(4+j*.245),c[1+j%4]+12*(j//4),1.48,.45,.28)
  t+=dur
 note('vc',t,38,2.3,.45);note('cel',t,86,2.8,.69);finish(name,t)
