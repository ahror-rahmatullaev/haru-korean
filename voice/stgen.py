from pathlib import Path
import hashlib
import numpy as np, lameenc
from supertonic import TTS
root=Path("natural")
root.mkdir(exist_ok=True)
def fname(v,k):return root/(v+'-'+hashlib.sha1(k.encode()).hexdigest()+'.mp3')
def init(threads):
 global tts,voices,sr
 tts=TTS(model_dir=Path('super').resolve(),auto_download=False,intra_op_num_threads=threads,inter_op_num_threads=1)
 sr=tts.sample_rate;voices={}
 print('ready',sr,flush=True)
def make(v,k,steps=8,seed=27):
 if v not in voices:voices[v]=tts.get_voice_style(voice_name=v)
 np.random.seed(seed)
 src=k.strip()
 if not src.endswith(('?','!','.')):src+='.'
 wav,ts=tts.synthesize(src,voice_style=voices[v],total_steps=steps,lang='ko',speed=.95)
 w=wav.squeeze()
 if len(w)==0 or not np.isfinite(w).all() or np.max(np.abs(w))<.01:raise ValueError(k)
 # Retain consonant release and breath around speech, remove excessive padding.
 nz=np.flatnonzero(np.abs(w)>.0025);w=w[max(0,nz[0]-int(sr*.11)):nz[-1]+int(sr*.18)]
 return np.pad(w*(.82/max(.18,float(np.max(np.abs(w))))),(int(sr*.08),int(sr*.12)))
def mp3(w,sr):
 enc=lameenc.Encoder();enc.set_in_sample_rate(sr);enc.set_channels(1);enc.set_bit_rate(64);enc.set_quality(4)
 return bytes(enc.encode((w.clip(-1,1)*32767).astype('<i2').tobytes())+enc.flush())
