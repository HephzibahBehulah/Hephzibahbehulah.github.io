"""Distinct original edits of verified full-viewport company workflows. No speed changes/crops."""
import json,pathlib,subprocess,hashlib
root=pathlib.Path(__file__).resolve().parents[1];lib=json.loads((root/'apps/public/assets/film-library.json').read_text());out=root/'apps/public/assets/film-campaigns'
plans={
 'elektroniker': [('product-adigunspice',4.2,6,'Compare native circuit calculations.'),('product-adigunpanelmaster',10,6,'Place and rotate editable panel geometry.'),('product-adigunelectplan',29.93,6,'Move the actual mounting project into 3D.'),('product-adigunoscilloscope',7,6,'Inspect a synthetic sampling experiment.'),('product-adigunsps',23,6,'Pulse the original PLC example inputs.')],
 'ai':[('product-adiguntokencalculator-pressure',5.8,8,'Compare depth and hydrostatic gauge pressure.'),('product-adiguncyberspace',6,8,'Inspect fictional connection and digest practice.'),('product-adigunmachinelearning',6,8,'Compare models against original synthetic observations.')],
 'evangelist':[('product-adigunbible',11,6,'Find a chapter in the native reading workspace.'),('product-adigunaibible',12,6,'Compare the named source texts in parallel.'),('product-adigunbible',17.5,6,'Save a verse and return to it.'),('product-adigunaibible',24.7,6,'Continue reading while keeping the source reference.')]
}
manifest={}
for brand,shots in plans.items():
 args=['ffmpeg','-v','error'];sources=[];elapsed=0;vtt=['WEBVTT','']
 def stamp(x):return f'00:{int(x)//60:02}:{x%60:06.3f}'
 for ident,start,duration,text in shots:
  f=next(f for f in lib['films'] if f['id']==ident);path=root/'apps/public'/f['src'].lstrip('/');assert start+duration<=f['duration']+.1
  args+=['-ss',str(start),'-t',str(duration),'-i',str(path)];sources.append({'film':ident,'source':f['src'],'start':start,'duration':duration,'sha256':hashlib.sha256(path.read_bytes()).hexdigest(),'caption':text});vtt += [f'{stamp(elapsed)} --> {stamp(elapsed+duration)}',text,''];elapsed+=duration
 n=len(shots);args+=['-i',str(root/'apps/public/assets/entrance/five-worlds-score.mp3')]
 filters=[f'[{i}:v]scale=1280:720:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:(oh-ih)/2,setsar=1,fps=25,setpts=PTS-STARTPTS[v{i}]' for i in range(n)]
 filters += [''.join(f'[v{i}]' for i in range(n))+f'concat=n={n}:v=1:a=0[v]',f'[{n}:a]atrim=0:{elapsed},volume=0.12,afade=t=in:d=0.5,afade=t=out:st={elapsed-2}:d=2[a]']
 name=f'brand-{brand}-workflow-montage';target=out/(name+'.mp4');args+=['-filter_complex',';'.join(filters),'-map','[v]','-map','[a]','-c:v','libx264','-preset','fast','-crf','24','-pix_fmt','yuv420p','-c:a','aac','-b:a','128k','-movflags','+faststart','-y',str(target)];subprocess.run(args,check=True)
 subprocess.run(['ffmpeg','-v','error','-ss','2','-i',str(target),'-frames:v','1','-q:v','3','-y',str(out/(name+'.jpg'))],check=True);(out/(name+'.en.vtt')).write_text('\n'.join(vtt));manifest[brand]={'duration':elapsed,'sources':sources,'output':str(target.relative_to(root)),'sha256':hashlib.sha256(target.read_bytes()).hexdigest()}
(root/'docs/BRAND_WORKFLOW_MONTAGE_SOURCES.json').write_text(json.dumps(manifest,indent=2)+'\n')
