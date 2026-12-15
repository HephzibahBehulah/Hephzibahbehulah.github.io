import argparse,json,subprocess,hashlib,shutil
from pathlib import Path
parser=argparse.ArgumentParser(description='Encode the actual ElectPlan capture and its public provenance')
parser.add_argument('--capture',type=Path,default=Path('/tmp/electplan-film'))
parser.add_argument('--product-dir',type=Path,required=True)
args=parser.parse_args()
r=Path(__file__).resolve().parents[1];c=args.capture;d=json.loads((c/'capture.json').read_text());out=r/'apps/public/assets/film-campaigns'
probe=lambda p:json.loads(subprocess.check_output(['ffprobe','-v','error','-show_format','-show_streams','-of','json',str(p)]))
receipt=json.loads((args.product_dir/'dist/release.json').read_text())
assert receipt['source_commit']=='e783e0550d60f1c15afba8f65905e40f2946ba8f', 'Use the pinned product distribution'
assert receipt['native_archive_sha256']=='cd7566b419ca904e0990c7f00eb6e02800837ea6a281aa1d486207897e0d7cf3'
source_duration=float(probe(d['recording'])['format']['duration']);lead=max(0,source_duration-d['duration']);cut_start=d['steps'][6]['start']+5;cut_end=d['steps'][6]['end']-2;removed=cut_end-cut_start
movie=c/'electplan-native.mp4'
filters=f'[0:v]trim=start={lead}:end={lead+cut_start},setpts=PTS-STARTPTS[a];[0:v]trim=start={lead+cut_end}:end={lead+d["duration"]},setpts=PTS-STARTPTS[b];[a][b]concat=n=2:v=1:a=0,fps=24,format=yuv420p[v]'
subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',d['recording'],'-filter_complex',filters,'-map','[v]','-c:v','libx264','-preset','medium','-crf','21','-movflags','+faststart','-an',str(movie)],check=True)
actual=round(float(probe(movie)['format']['duration']),2)
def adjusted(t):return t if t<=cut_start else (cut_start if t<cut_end else t-removed)
steps=[{'start':round(adjusted(s['start']),2),'end':round(adjusted(s['end']),2),'text':s['text']} for s in d['steps']];steps[-1]['end']=actual
stamp=lambda v:f'{int(v)//3600:02}:{int(v)//60%60:02}:{int(v)%60:02}.{round((v-int(v))*1000):03}'
caption=c/'electplan-native.en.vtt';caption.write_text('WEBVTT\n\n'+'\n\n'.join(stamp(s['start'])+' --> '+stamp(s['end'])+'\n'+s['text'] for s in steps)+'\n')
hashfile=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
files={}
for key,p,suffix in [('src',movie,'.mp4'),('poster',c/'poster.png','.png'),('captions',caption,'.en.vtt')]:
 h=hashfile(p);name='electplan-native-'+h[:12]+suffix;shutil.copyfile(p,out/name);files[key]='/assets/film-campaigns/'+name
proof={'sourceRepository':'HephzibahBehulahHQ/AdigunElectPlan','sourceCommit':'e783e0550d60f1c15afba8f65905e40f2946ba8f','sourceUrl':'https://adigunelectplan.hephzibahbehulah.com/#studio','recordingEnvironment':'Local replay of the unmodified deployed product distribution; no customer projects, accounts or live hardware.','nativeRelease':'OpenECraft 0.1.6','nativeArchiveSha256':'cd7566b419ca904e0990c7f00eb6e02800837ea6a281aa1d486207897e0d7cf3','nativeWasmSha256':hashfile(next((args.product_dir/'dist/studio').glob('*.wasm'))),'sha256':hashfile(movie),'viewport':d['viewport'],'duration':actual,'steps':steps,'files':files,'edit':'Initial loading removed; extended orbit shortened with a jump cut retaining actual start/end poses. No playback speed changes or fabricated controls.'}
(r/'apps/public/assets/film-campaigns/electplan-native-provenance.json').write_text(json.dumps(proof,indent=2)+'\n')
Path('/tmp/electplan-showcase-media.json').write_text(json.dumps(proof,indent=2))
print(json.dumps({'duration':actual,'files':files,'sha256':proof['sha256']},indent=2))
