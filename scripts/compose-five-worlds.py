"""Original 40-second procedural instrumental, authored for this project."""
import math,wave,array
rate=22050;duration=40;audio=[0.0]*(rate*duration)
def note(start,length,midi,amp,kind='pad'):
 f=440*2**((midi-69)/12)
 for j in range(int(length*rate)):
  i=int(start*rate)+j
  if i>=len(audio):break
  t=j/rate;env=min(t/.12,1,max(0,(length-t)/.35));v=math.sin(2*math.pi*f*t)
  if kind=='pad':v=.65*v+.2*math.sin(2*math.pi*f*1.003*t)+.15*math.sin(4*math.pi*f*t)
  audio[i]+=amp*env*v
# Five eight-second harmonic chapters, D minor -> Bb -> F -> C -> D minor.
for beat,chord in enumerate([[50,57,62,65],[46,53,58,62],[48,55,60,65],[48,55,60,64],[50,57,62,65]]):
 for pitch in chord:note(beat*8,8,pitch,.065)
 for k in range(16):note(beat*8+k*.5,.42,chord[k%4]+12,.055,'bell')
 for k in range(4):note(beat*8+k*2,1.5,chord[0]-12,.09,'bass')
 for k in range(16):note(beat*8+k*.5,.09,36 if k%4==0 else 78,.018,'bell')
peak=max(abs(x) for x in audio);samples=array.array('h')
for i,x in enumerate(audio):
 fade=min(1,i/(rate*.2),(len(audio)-1-i)/(rate*.8));samples.append(int(x/peak*.8*fade*32767))
with wave.open('apps/public/assets/entrance/five-worlds-score.wav','wb') as w:w.setparams((1,2,rate,0,'NONE','not compressed'));w.writeframes(samples.tobytes())
print({'seconds':duration,'peak':peak,'samples':len(samples)})
