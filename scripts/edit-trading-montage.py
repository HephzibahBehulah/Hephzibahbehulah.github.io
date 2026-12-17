"""Original editorial montage of existing verified, full-viewport company recordings."""
import json,pathlib,subprocess
root=pathlib.Path(__file__).resolve().parents[1];lib=json.loads((root/'apps/public/assets/film-library.json').read_text())
shots=[('product-adigunfreedoceditor',4.239),('product-adigungamesbank',14),('product-adigundrawsheet',31.286),('product-adiguniot',4.8),('product-adigungta2027',8)]
args=['ffmpeg','-v','error'];sources=[]
for ident,start in shots:
 f=next(f for f in lib['films'] if f['id']==ident);args+=['-ss',str(start),'-t','6','-i',str(root/'apps/public'/f['src'].lstrip('/'))];sources.append({'film':ident,'source':f['src'],'start':start,'duration':6,'sha256':f.get('sha256')})
args+=['-i',str(root/'apps/public/assets/entrance/five-worlds-score.mp3')]
filters=[]
for i in range(5):filters.append(f'[{i}:v]scale=1280:720:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:(oh-ih)/2,setsar=1,fps=25,setpts=PTS-STARTPTS[v{i}]')
filters+=['[v0][v1][v2][v3][v4]concat=n=5:v=1:a=0[v]','[5:a]atrim=0:30,volume=0.12,afade=t=in:d=0.5,afade=t=out:st=28:d=2[a]']
args+=['-filter_complex',';'.join(filters),'-map','[v]','-map','[a]','-c:v','libx264','-preset','fast','-crf','24','-pix_fmt','yuv420p','-c:a','aac','-b:a','128k','-movflags','+faststart','-y',str(root/'apps/public/assets/film-campaigns/brand-trading-five-products-native.mp4')]
subprocess.run(args,check=True)
(root/'docs/TRADING_MONTAGE_SOURCES.json').write_text(json.dumps(sources,indent=2)+'\n')
