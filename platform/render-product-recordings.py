"""Render successful recordings from record-product-films.mjs as downloadable ads.
Usage: python platform/render-product-recordings.py /tmp/hb-product-recordings
Real viewport remains fully visible. Caption cues use recorded action timestamps.
"""
import pathlib,sys,json,subprocess,hashlib,tempfile
root=pathlib.Path(__file__).resolve().parents[1]
assets=root/'apps/public/assets';out=assets/'film-campaigns'
manifest_path=assets/'film-library.json';manifest=json.loads(manifest_path.read_text())
font='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf';bold=font.replace('.ttf','-Bold.ttf')
def stamp(t):return f'{int(t)//3600:02}:{int(t)//60%60:02}:{int(t)%60:02}.{round(t%1*1000):03}'
for record_path in pathlib.Path(sys.argv[1]).glob('*.json'):
 record=json.loads(record_path.read_text())
 if not isinstance(record,dict) or not record.get('completed') or not record.get('visibleCursor'):continue
 if len(sys.argv)>2 and record['key']!=sys.argv[2]:continue
 film=next(f for f in manifest['films'] if f['id']=='product-'+record['key'])
 version=hashlib.sha256(pathlib.Path(record['raw']).read_bytes()).hexdigest()[:10]
 name=film['id']+'-demo-'+version;dest=out/(name+'.mp4');poster=out/(name+'.jpg');caption=out/(name+'.en.vtt')
 duration=record['duration']
 with tempfile.TemporaryDirectory() as tmp:
  text=pathlib.Path(tmp);title=text/'title.txt';title.write_text(record['title'])
  # The app occupies an intact 1600x900 rectangle. No crop, grid, darkening,
  # fake telemetry, or decorative overlay touches the actual interface.
  vf='scale=1600:900:force_original_aspect_ratio=decrease,pad=1600:900:(ow-iw)/2:(oh-ih)/2:color=0x060c18,pad=1920:1080:160:60:color=0x060c18,setsar=1,fps=25'
  vf+=f',drawtext=fontfile={bold}:textfile={title}:x=40:y=15:fontsize=28:fontcolor=white'
  vf+=f",drawtext=fontfile={font}:text='HEPHZIBAH BEHULAH':x=w-tw-40:y=20:fontsize=18:fontcolor=0x22d3ee"
  vtt='WEBVTT\n\n'
  for i,step in enumerate(record['steps']):
   cue=text/(str(i)+'.txt');cue.write_text(step['text'])
   vf+=f",drawtext=fontfile={bold}:textfile={cue}:x=(w-tw)/2:y=980:fontsize=30:fontcolor=white:enable='gte(t,{step['start']})*lt(t,{step['end']})'"
   vtt+=f"{i+1}\n{stamp(step['start'])} --> {stamp(step['end'])}\n{step['text']}\n\n"
  vf+=f",drawtext=fontfile={font}:text='hephzibahbehulah.com':x=(w-tw)/2:y=1044:fontsize=18:fontcolor=0xaebbd0,drawbox=x=0:y=1074:w=iw:h=6:color=0x22d3ee:t=fill"
  subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-ss',str(record['trim']),'-i',record['raw'],'-f','lavfi','-i',f'sine=frequency=110:sample_rate=44100:duration={duration}','-t',str(duration),'-vf',vf,'-af',f'volume=0.025,tremolo=f=2:d=0.25,afade=t=in:st=0:d=1,afade=t=out:st={duration-1}:d=1','-map','0:v:0','-map','1:a:0','-c:v','libx264','-preset','veryfast','-crf','21','-pix_fmt','yuv420p','-threads','2','-c:a','aac','-b:a','96k','-movflags','+faststart',str(dest)],check=True)
  # Select a result-bearing frame, not an empty opening screen.
  result_time=record['steps'][-2]['start']+1
  subprocess.run(['ffmpeg','-loglevel','error','-y','-ss',str(result_time),'-i',str(dest),'-frames:v','1',str(poster)],check=True)
  caption.write_text(vtt)
 film.update(status='available',src='/assets/film-campaigns/'+dest.name,poster='/assets/film-campaigns/'+poster.name,captions='/assets/film-campaigns/'+caption.name,duration=duration,story=[s['text'] for s in record['steps']],source=record['url'],sourceKind='verified-recording',sha256=hashlib.sha256(dest.read_bytes()).hexdigest(),demonstration={k:record[k] for k in ['completed','visibleCursor','viewport','steps','recordedAt']})
 print('Rendered',film['id'],flush=True)
manifest['provenance']='Product demonstrations are browser recordings of actual clicks and checked results, with captions timed to the actions. The complete viewport is preserved. Unverified demonstrations remain coming-soon announcements. Brand films use existing owned footage and original motion graphics. Scores are locally synthesized; no spoken narration is synthesized.'
manifest_path.write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
