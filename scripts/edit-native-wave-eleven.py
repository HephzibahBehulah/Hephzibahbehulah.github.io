"""Full viewport, original-speed native edits. No application clocks or frame crops change."""
import json,pathlib,subprocess,datetime,hashlib
root=pathlib.Path(__file__).resolve().parents[1]
report=json.loads((root/'docs/PRODUCT_WAVE_ELEVEN_CAPTURE.json').read_text());assert report['passed']
out=root/'apps/public/assets/film-campaigns';lib=json.loads((root/'apps/public/assets/film-library.json').read_text());receipts=[]
plans={
'adigunaiautocad':dict(id='product-adigunaiautocad-connectivity',file='autocad-native-pressure-connectivity',title='AdigunAiAutoCad · Review pressure-signal connections and export findings',poster='native-filtered-pressure-wire',captions=['Open an independent editable copy of the real XT5 pressure-transducer drawing. Its voltage-mode setup and unassigned equipment limits remain visible.','Open the actual project connectivity report: nine project nets and 42 resolved cross-sheet links.','Keep the current-sheet review warning visible: six open wire endpoints and one unconnected component pin. This is not electrical suitability or safety approval.','Filter the real authored wire list to transducer-output-1, the B2 analog-voltage connection.','Use native Locate wire to select the actual signal geometry. No live process or physical equipment is claimed.','Download the genuine electrical-check JSON and terminal-list CSV, preserving actual findings and connected terminal references.']),
'adigunelectplan':dict(id='product-adigunelectplan-relay-project',file='electplan-native-relay-project',title='AdigunElectPlan · Edit a relay drawing and download the native project',poster='native-edited-control-page',captions=['Open the native Self-holding relay example, retaining OpenECraft attribution. This is an editable drawing, not a physical relay simulation.','Use the native View ribbon to zoom the actual circuit drawing.','Change the real control-page description to DEMO relay control through native Properties.','Open the same project’s native terminal-diagram page and fit it to the viewport.','Open its actual connection-list report page. Generated documentation is not installation approval.','Download the genuine six-page editable project; its native JSON retains the authored page description.'])}

def seconds(value):return datetime.datetime.fromisoformat(value.replace('Z','+00:00')).timestamp()
def stamp(value):return f'{int(value)//3600:02}:{int(value)//60%60:02}:{value%60:06.3f}'
for capture in report['captures']:
 plan=plans[capture['slug']];raw=root/capture['raw'];events=capture['actions'][:-1]
 origin=seconds(events[0]['at']);end=seconds(capture['actions'][-1]['at'])-origin
 marks={event['label']:seconds(event['at'])-origin for event in events}
 # Decode the raw editorial slate rather than relying on delayed filesystem timestamps.
 crop=subprocess.check_output(['ffmpeg','-v','error','-i',str(raw),'-vf',f'fps=25,crop=12:12:{capture["syncSlate"]["x"]}:{capture["syncSlate"]["y"]}','-f','rawvideo','-pix_fmt','rgb24','-'])
 frameBytes=12*12*3;marked=[]
 for index in range(len(crop)//frameBytes):
  frame=crop[index*frameBytes:(index+1)*frameBytes]
  if sum(frame[i]>200 and frame[i+1]<65 and frame[i+2]>200 for i in range(0,len(frame),3))>100:marked.append(index)
 assert len(marked)>5,'Raw synchronization slate not decoded'
 firstClear=(max(marked)+1)/25
 base=firstClear+origin-seconds(capture['syncSlate']['removedAt'])
 assert base>=firstClear
 shots=[(0,end)]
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
 entry=dict(id=plan['id'],productId=primary['id'],title=plan['title'],brand=primary['brand'],kind='product',status='available',src='/assets/film-campaigns/'+target.name,poster='/assets/film-campaigns/'+plan['file']+'.jpg',captions='/assets/film-campaigns/'+plan['file']+'.en.vtt',duration=duration,story=[s['text']for s in steps],description='Fresh isolated public-app recording using native controls. Full viewport and original-speed edits; no owner files, imported game state, clock patches or fabricated results. Editorial original instrumental is not product sound. Native educational/arcade limits remain visible.',destination=primary['destination'],source=capture['sourceURL'],sourceKind='verified-recording',sha256=hashlib.sha256(target.read_bytes()).hexdigest(),demonstration=dict(completed=True,visibleCursor=True,viewport=capture.get('viewport',dict(width=1280,height=720)),steps=steps))
 lib['films']=[f for f in lib['films']if f['id']!=entry['id']]+[entry]
 receipts.append(dict(id=entry['id'],raw=capture['raw'],rawSha256=hashlib.sha256(raw.read_bytes()).hexdigest(),rawShots=[dict(start=round(base+start,3),duration=round(length,3))for start,length in shots],originalSpeed=True,continuous=len(shots)==1,fullViewport=True,alignment='Decoded magenta editorial preroll slate removed from published media',syncSlateLastFrame=max(marked),syncSlateFirstClearSeconds=firstClear,outputSha256=entry['sha256'],probe=probe,observed=capture['observed']))
(root/'apps/public/assets/film-library.json').write_text(json.dumps(lib,ensure_ascii=False,indent=2)+'\n');(root/'docs/PRODUCT_WAVE_ELEVEN_EDIT.json').write_text(json.dumps(receipts,indent=2)+'\n')
