import json,subprocess,numpy as np,hashlib,pathlib
c=next(c for c in json.load(open('docs/PRODUCT_WAVE_TWO_CAPTURE.json'))['captures']if c['slug']=='adigunsps')
p=subprocess.Popen(['ffmpeg','-v','error','-i',c['raw'],'-vf','fps=5,crop=300:100:380:160','-pix_fmt','rgb24','-f','rawvideo','-'],stdout=subprocess.PIPE)
frames=[];last=None;i=0
while True:
 raw=p.stdout.read(300*100*3)
 if len(raw)<300*100*3:break
 a=np.frombuffer(raw,np.uint8).reshape((100,300,3));on=lambda x,y:float(a[y-3:y+4,x-3:x+4,1].mean()-a[y-3:y+4,x-3:x+4,0].mean())>35
 state=(on(20,26),on(20,67),on(262,24));time=i/5;i+=1
 if 15<time<70 and state!=last:frames.append({'time':time,'inputA':state[0],'inputB':state[1],'motor':state[2]});last=state
p.wait();print(json.dumps(frames,indent=2));open('docs/SPS_VISIBLE_RESULT_FRAMES.json','w').write(json.dumps({'raw':c['raw'],'rawSha256':hashlib.sha256(pathlib.Path(c['raw']).read_bytes()).hexdigest(),'sampleFPS':5,'frames':frames},indent=2)+'\n')
# Run after the edit with --encoded to prove the visible native feedback survived the cuts.
import sys
if '--encoded' in sys.argv:
 library=json.load(open('apps/public/assets/film-library.json'));film=next(f for f in library['films']if f['id']=='product-adigunsps-structured-text-or');checks=[]
 for phrase,expected in [('InputA alone',(True,False,True)),('InputB alone',(False,True,True)),('Both inputs off',(False,False,False))]:
  step=next(s for s in film['demonstration']['steps']if s['text'].startswith(phrase));time=step['start']+.7
  pixels=subprocess.check_output(['ffmpeg','-v','error','-ss',str(time),'-i','apps/public'+film['src'],'-frames:v','1','-vf','crop=300:100:380:160','-pix_fmt','rgb24','-f','rawvideo','-']);a=np.frombuffer(pixels,np.uint8).reshape((100,300,3));on=lambda x,y:float(a[y-3:y+4,x-3:x+4,1].mean()-a[y-3:y+4,x-3:x+4,0].mean())>35
  state=(on(20,26),on(20,67),on(262,24));assert state==expected,(phrase,state);checks.append({'time':time,'inputA':state[0],'inputB':state[1],'motor':state[2]})
 result=json.load(open('docs/SPS_VISIBLE_RESULT_FRAMES.json'));result.update(encodedChecks=checks,encodedPassed=True);open('docs/SPS_VISIBLE_RESULT_FRAMES.json','w').write(json.dumps(result,indent=2)+'\n')
