"""Full viewport, original-speed native edits. No application clocks or frame crops change."""
import json,pathlib,subprocess,datetime,hashlib
root=pathlib.Path(__file__).resolve().parents[1]
report=json.loads((root/'docs/PRODUCT_WAVE_TWO_CAPTURE.json').read_text());assert report['passed']
out=root/'apps/public/assets/film-campaigns';lib=json.loads((root/'apps/public/assets/film-library.json').read_text());receipts=[]
plans={
'adigunsps':dict(id='product-adigunsps-structured-text-or',file='sps-native-structured-text-or',title='AdigunSPs · Authored Boolean ST exercise',poster='input-a-only',captions=['Author Boolean logic in the educational ST subset.','Compile and run locally; native limitations remain visible.','Open the actual local I/O monitor.','InputA alone turns Motor on via the authored OR expression.','InputB alone also turns Motor on. No hardware connected.','Both inputs off turns Motor off. Verify the actual truth table.','Pause the native educational simulation.']),
'adigun-aibible':dict(id='product-adigunaibible-concordance',file='aibible-native-source-concordance',title='Adigun-AiBible · Source-word and phrase concordance',captions=['Choose the named World English Bible source and Genesis scope.','The exact-word search finds 11 light occurrences in 8 Genesis verses.','The consecutive phrase let there be light occurs once in this selected source scope.','Open actual Genesis 1:3 in the named source. No AI interpretation is generated.']),
'adigungta2027':dict(id='product-adigungta2027-drawbridge',file='gta-drawbridge-native-trial',title='AdigunGTA2027 · Fictional drawbridge arcade trial',poster='native-flight',rawStart=0,captions=['An original fictional drawbridge arcade trial, one of four independent games.','Start natively, choose the actual high camera and accelerate with the keyboard.','The approximate arcade model launches from the rising bridge.','Land and brake with the actual native controls.','Native parking win. Fictional arcade model, not rigid-body physics or real geography.'])}
def seconds(value):return datetime.datetime.fromisoformat(value.replace('Z','+00:00')).timestamp()
def stamp(value):return f'{int(value)//3600:02}:{int(value)//60%60:02}:{value%60:06.3f}'
for capture in report['captures']:
 plan=plans[capture['slug']];raw=root/capture['raw'];events=capture['actions'][:-1]
 origin=seconds(events[0]['at']);end=seconds(capture['actions'][-1]['at'])-origin
 marks={event['label']:seconds(event['at'])-origin for event in events}
 base=plan.get('rawStart',origin-seconds(capture['rawBirthTime']));assert base>=0
 if capture['slug']=='adigunsps':
  visual=json.loads((root/'docs/SPS_VISIBLE_RESULT_FRAMES.json').read_text());assert visual['rawSha256']==hashlib.sha256(raw.read_bytes()).hexdigest()
  frames=visual['frames'];a=next(f['time'] for f in frames if f['inputA'] and not f['inputB'] and f['motor']);b=next(f['time'] for f in frames if not f['inputA'] and f['inputB'] and f['motor']);off=next(f['time'] for f in frames if f['time']>b and not f['inputA'] and not f['inputB'] and not f['motor'])
  # Align the cue and source interval to visible painted feedback, rather than filesystem timing.
  for label,time in [('input-a-only',a),('input-b-only',b),('both-inputs-off',off)]:marks[label]=time+.2-base
  # Remove only idle automation waits; preserve native code, actual inputs and visible monitor results.
  shots=[(0,7.5),(marks['input-a-only']-1.6,4.6),(marks['input-b-only']-1.8,5),(marks['both-inputs-off']-1.8,5),(marks['native-pause']-.6,end-marks['native-pause']+.6)]
 else:shots=[(0,end)]
 def mapped(time):
  elapsed=0
  for start,length in shots:
   if start-.001<=time<=start+length+.001:return max(0,elapsed+time-start)
   elapsed+=length
  raise ValueError('Action outside selected native source: '+str(time))
 duration=sum(length for _,length in shots);assert 5<duration<40
 target=out/(plan['file']+'.mp4');args=['ffmpeg','-v','error']
 for start,length in shots:args+=['-ss',str(base+start),'-t',str(length),'-i',str(raw)]
 args+=['-i',str(root/'apps/public/assets/entrance/five-worlds-score.mp3')]
 filters=[f'[{i}:v]fps=25,setsar=1,format=yuv420p,setpts=PTS-STARTPTS[v{i}]' for i in range(len(shots))]
 filters+=[''.join(f'[v{i}]' for i in range(len(shots)))+f'concat=n={len(shots)}:v=1:a=0[v]',f'[{len(shots)}:a]atrim=0:{duration},volume=0.12,afade=t=in:d=0.5,afade=t=out:st={duration-2}:d=2[a]']
 args+=['-filter_complex',';'.join(filters),'-map','[v]','-map','[a]','-c:v','libx264','-preset','fast','-crf','22','-c:a','aac','-b:a','128k','-movflags','+faststart','-y',str(target)];subprocess.run(args,check=True)
 probe=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration,size','-show_entries','stream=codec_type,width,height','-of','json',str(target)]));duration=float(probe['format']['duration']);video=next(s for s in probe['streams']if s['codec_type']=='video');assert (video['width'],video['height'])==(1280,720)
 steps=[];vtt=['WEBVTT','']
 for i,event in enumerate(events):
  begin=mapped(marks[event['label']]);finish=mapped(marks[events[i+1]['label']])if i+1<len(events)else duration;text=plan['captions'][i];steps.append(dict(start=round(begin,3),end=round(finish,3),text=text));vtt += [f'{stamp(begin)} --> {stamp(finish)}',text,'']
 (out/(plan['file']+'.en.vtt')).write_text('\n'.join(vtt));posterTime=mapped(marks[plan['poster']])+.7 if plan.get('poster')else steps[1]['start']+.5
 subprocess.run(['ffmpeg','-v','error','-ss',str(posterTime),'-i',str(target),'-frames:v','1','-q:v','3','-y',str(out/(plan['file']+'.jpg'))],check=True)
 primary=next(f for f in lib['films']if f['id']==capture['productId'])
 entry=dict(id=plan['id'],productId=primary['id'],title=plan['title'],brand=primary['brand'],kind='product',status='available',src='/assets/film-campaigns/'+target.name,poster='/assets/film-campaigns/'+plan['file']+'.jpg',captions='/assets/film-campaigns/'+plan['file']+'.en.vtt',duration=duration,story=[s['text']for s in steps],description='Fresh isolated public-app recording using native controls. Full viewport and original-speed edits; no owner files, imported game state, clock patches or fabricated results. Editorial original instrumental is not product sound. Native educational/arcade limits remain visible.',destination=primary['destination'],source=capture['sourceURL'],sourceKind='verified-recording',sha256=hashlib.sha256(target.read_bytes()).hexdigest(),demonstration=dict(completed=True,visibleCursor=True,viewport=dict(width=1280,height=720),steps=steps))
 lib['films']=[f for f in lib['films']if f['id']!=entry['id']]+[entry]
 receipts.append(dict(id=entry['id'],raw=capture['raw'],rawSha256=hashlib.sha256(raw.read_bytes()).hexdigest(),rawShots=[dict(start=round(base+start,3),duration=round(length,3))for start,length in shots],originalSpeed=True,continuous=len(shots)==1,fullViewport=True,alignment='Drawbridge begins at visually checked first playable frame; software-renderer startup delayed file creation.'if'rawStart'in plan else'Native results verified in recorded frames',outputSha256=entry['sha256'],probe=probe,observed=capture['observed']))
(root/'apps/public/assets/film-library.json').write_text(json.dumps(lib,ensure_ascii=False,indent=2)+'\n');(root/'docs/PRODUCT_WAVE_TWO_EDIT.json').write_text(json.dumps(receipts,indent=2)+'\n')
