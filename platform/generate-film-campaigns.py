import json,pathlib,subprocess,hashlib,tempfile,os
root=pathlib.Path(__file__).resolve().parents[1];assets=root/'apps/public/assets';out=assets/'film-campaigns';out.mkdir(exist_ok=True)
workspace=tempfile.TemporaryDirectory(prefix='hb-film-');scratch=pathlib.Path(workspace.name)
catalog=json.loads(subprocess.check_output(['node','-e',"const fs=require('fs'),vm=require('vm');const c={window:{}};vm.runInNewContext(fs.readFileSync('apps/public/assets/phase0-public-catalog.js','utf8'),c);process.stdout.write(JSON.stringify(c.window.HB_PHASE0_CATALOG));"],cwd=root));approved=json.loads((root/'platform/approved-products.json').read_text())['products']
key=lambda s:''.join(c.lower() for c in s if c.isalnum())
products={key(p['name']):p for p in catalog['products']}
for p in approved:
 if p['status']=='published':products[key(p['name'])]={**products.get(key(p['name']),{}),'name':p['name'],'division':p['division'],'desc':p['description'],'url':p['url'],'teaser':False}
brands=[('Elektroniker','elektroniker','⚡','#22d3ee','Engineering the possibilities.'),('Trading','trading','📈','#63d297','A new perspective on markets.'),('AI','ai','🤖','#a78bfa','Curiosity, amplified.'),('Evangelist','evangelist','✝️','#d4af37','Faith opens new perspectives.'),('Politics','politics','🏛️','#fb923c','Ideas that shape our world.')]
slugs={'adigunfreedoceditor':'adigun-freedoceditor','adigungamesbank':'adigun-gamesbank','adigunaibible':'adigun-aibible','cyberlearning':'cyber-learning'}
copy={
 'adigunsps':['Logic becomes action.','Build ladder logic.','Explore scan-by-scan simulation.'],
 'adiguneplanai':['Clarity in every connection.','Explore electrical drawings.','Open the CAD workspace.'],
 'adigunsimulator':['Ideas you can test.','Circuit. Breadboard. PCB.','Explore supported circuit models.'],
 'adigunlightdesign':['Light shapes the experience.','Colour, cues and fixtures.','Explore your lighting studio.'],
 'adiguncabinlighting':['Shape the cabin around the moment.','Create considered RGBW scenes.','Enter the lighting studio.'],
 'adigunelectrocad':['From symbol to system.','Arrange and connect components.','Explore electrical design.'],
 'adigunpowerlab':['Follow the current.','Explore the journey of electricity.','Try POWERGRID in AdigunPowerLab.'],
 'adigunaiautocad':['A clearer design language.','Explore authored engineering examples.','Open the design workspace.'],
 'adiguntokencalculator':['Make numbers work for you.','Tokens, tools and everyday calculations.','Explore your calculators.'],
 'adigunfreedoceditor':['Your words. Your workspace.','Create and export documents.','Make space for your next idea.'],
 'adigungamesbank':['Learn through play.','Explore challenges and games.','Choose your next challenge.'],
 'cyberlearning':['Curiosity meets cyber defence.','Cases, labs and learning paths.','Enter Cyber Learning.'],
 'adigunbible':['Read. Reflect. Rediscover.','Scripture for a new generation.','Open AdigunBible.'],
 'adigunaibible':['Make room for deeper study.','Compare passages and editions.','Explore Scripture with Adigun-AiBible.'],
 'adigundrawsheet':['Make the connections visible.','Map systems, workflows and decisions.','Open Diagram Studio.'],
 'adiguniot':['Connect your next idea.','Explore projects and collections.','Find your next engineering project.'],
 'adigunmultieditor':['One studio. Many ways to build.','Schematics and network diagrams.','Explore your design studio.'],
}
font='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf';bold='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
brandmap={name:(slug,icon,color,tag) for name,slug,icon,color,tag in brands}
entries=[]
def probe(p):return json.loads(subprocess.check_output(['ffprobe','-v','quiet','-show_format','-of','json',str(p)]))['format']
def wrap(text,limit=43):
 words=text.split();lines=['']
 for word in words:
  if len(lines[-1])+len(word)+1>limit:lines.append(word)
  else:lines[-1]+=(' ' if lines[-1] else '')+word
 return '\n'.join(lines)
def render(ident,title,division,source,lines,teaser=False,still=False,product=None):
 slug,icon,color,tag=brandmap.get(division,('company','✦','#d4af37','One connected company.'))
 dest=out/(ident+'.mp4');poster=out/(ident+'.jpg');caption=out/(ident+'.en.vtt')
 duration=14 if not teaser else 10
 if os.environ.get('HB_REBUILD_FILMS')=='1' or not all(p.exists() for p in [dest,poster,caption]):
  textdir=scratch/'text';textdir.mkdir(exist_ok=True)
  titlefile=textdir/(ident+'-title.txt');titlefile.write_text(wrap(title,35))
  linefiles=[]
  for i,line in enumerate(lines):
   f=textdir/(ident+'-'+str(i)+'.txt');f.write_text(wrap(line));linefiles.append(f)
  label=('COMING SOON' if teaser else ('PRODUCT CAMPAIGN' if product else 'BRAND CAMPAIGN'))
  labelFile=textdir/(ident+'-label.txt');labelFile.write_text(label)
  c=color.replace('#','0x');base=['ffmpeg','-hide_banner','-loglevel','error','-y']
  if still:base+=['-loop','1','-i',str(source)]
  else:base+=['-stream_loop','-1','-i',str(source)]
  # Original synthetic score. No stock music or external service is used.
  base+=['-f','lavfi','-i',f'sine=frequency={110+list(brandmap).index(division)*11 if division in brandmap else 98}:sample_rate=44100:duration={duration}']
  f="scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720,setsar=1,fps=24"
  f+=",eq=brightness=-0.08:saturation=1.08,drawbox=x=0:y=0:w=iw:h=132:color=0x060c18@0.91:t=fill,drawbox=x=0:y=522:w=iw:h=198:color=0x060c18@0.94:t=fill"
  f+=f",drawgrid=w=80:h=80:t=1:c={c}@0.07,drawbox=x=32:y=30:w=4:h=58:color={c}:t=fill"
  f+=f",drawtext=fontfile={bold}:text='HEPHZIBAH BEHULAH':x=52:y=28:fontsize=16:fontcolor=0xf8fafc"
  f+=f",drawtext=fontfile={font}:textfile={titlefile}:x=52:y=56:fontsize=28:fontcolor=0xf8fafc"
  f+=f",drawtext=fontfile={bold}:textfile={labelFile}:x=w-tw-38:y=30:fontsize=13:fontcolor={c}"
  for i,linefile in enumerate(linefiles):
   start=i*duration/3;end=(i+1)*duration/3
   f+=f",drawtext=fontfile={bold}:textfile={linefile}:x=42:y=552:fontsize=34:line_spacing=8:fontcolor=white:enable='between(t,{start},{end})'"
  f+=f",drawtext=fontfile={font}:text='hephzibahbehulah.com':x=42:y=680:fontsize=15:fontcolor=0xaebbd0"
  # Original motion-graphic rail and scan light, not telemetry.
  f+=f",drawbox=x=0:y=714:w=iw:h=6:color={c}@0.3:t=fill,drawtext=fontfile={bold}:text='|':x='mod(t*125,1280)':y=684:fontsize=30:fontcolor={c},fade=t=in:st=0:d=0.35,fade=t=out:st={duration-0.6}:d=0.6"
  base+=['-t',str(duration),'-vf',f,'-map','0:v:0','-map','1:a:0','-af',f'volume=0.035,tremolo=f=2:d=0.25,afade=t=in:st=0:d=1,afade=t=out:st={duration-1}:d=1','-c:v','libx264','-preset','veryfast','-crf','23','-pix_fmt','yuv420p','-threads','2','-c:a','aac','-b:a','96k','-movflags','+faststart',str(dest)]
  subprocess.run(base,check=True)
  subprocess.run(['ffmpeg','-loglevel','error','-y','-ss','1','-i',str(dest),'-frames:v','1',str(poster)],check=True)
  vtt='WEBVTT\n\n'
  for i,line in enumerate(lines):
   def time(t):return f'00:{int(t)//60:02}:{int(t)%60:02}.{int(t%1*1000):03}'
   vtt+=f'{i+1}\n{time(i*duration/3)} --> {time((i+1)*duration/3-0.01)}\n{line}\n\n'
  caption.write_text(vtt)
 entry={'id':ident,'title':title,'brand':division,'kind':'product' if product else 'brand','status':'coming-soon' if teaser else 'available','src':'/assets/film-campaigns/'+dest.name,'poster':'/assets/film-campaigns/'+poster.name,'captions':'/assets/film-campaigns/'+caption.name,'duration':duration,'story':lines,'description':product.get('desc','') if product else tag,'destination':(product.get('workspaceUrl') or product.get('url')) if product else '/brands/'+slug,'source':str(source.relative_to(root)),'sourceKind':'capture' if still else 'existing-film','sha256':hashlib.sha256(dest.read_bytes()).hexdigest()}
 if product:entry['relatedBrands']=product.get('relatedDivisions',[])
 entries.append(entry);print(ident,entry['status'],flush=True)

for name,slug,icon,color,tag in brands:
 coming=name in ['Trading','Politics']
 lines=[tag,'Brand campaigns are coming soon.' if coming else {'Elektroniker':'Design. Simulate. Discover.','AI':'Practical tools. New perspectives.','Evangelist':'Read. Reflect. Explore.'}[name],'COMING SOON' if coming else 'Explore '+name+' at Hephzibah Behulah.']
 render('brand-'+slug,name,name,assets/'showroom'/f'{slug}-trailer.mp4',lines,coming)
for k,p in products.items():
 slug=slugs.get(k,k);source=assets/'showroom'/(slug+'-film.mp4');still=False
 if k=='adigunpowerlab':source=assets/'showroom/powergrid-ad.mp4'
 coming=p.get('teaser',False) or not (p.get('workspaceUrl') or p.get('url')) or k=='adigunoscilloscope'
 if k in ['adigundrawsheet','adiguniot','adigunmultieditor']:
  source=assets/'product-captures/live'/(k+'.webp');still=True
 if not source.exists():coming=True;source=assets/'showroom'/((brandmap.get(p['division']) or ('company-opening',))[0]+'.jpg');still=True
 lines=[p['name'],'Product film coming soon.','Discover more from Hephzibah Behulah.'] if coming else copy[k]
 render('product-'+k,p['name'],p['division'],source,lines,coming,still,p)

company={'id':'company-film','title':'Five worlds. One company.','brand':'Company','kind':'company','status':'available','src':'/assets/showroom/company-feature.mp4','poster':'/assets/showroom/company-opening.jpg','captions':'/assets/showroom/company-feature.en.vtt','duration':44.71,'story':['Faith, innovation, intelligence and leadership.','Five fields of work, one place to explore them.','Discover Elektroniker, Trading, AI, Evangelist and Politics.'],'description':'The company film. Five perspectives, connected through practical ideas.','destination':'/about'}
walkthrough={'id':'powergrid-walkthrough','title':'Why the grid steps up voltage','brand':'Elektroniker','kind':'story','status':'available','src':'/assets/showroom/powergrid-walkthrough.mp4','poster':'/assets/showroom/powergrid-walkthrough.jpg','captions':'/assets/showroom/powergrid-walkthrough.en.vtt','duration':48,'story':['Follow the same 5 MW through a three-phase line at three voltages.','See how current and resistive losses change.'],'description':'A narrated POWERGRID experiment.','destination':'/#powergrid-experiment'}
manifest={'version':1,'brands':[{'id':n,'slug':s,'icon':i,'color':c,'tagline':t} for n,s,i,c,t in brands],'films':[company,*entries,walkthrough],'provenance':'Campaign edits use existing repository-owned films and product captures, original typography/graphics and a locally synthesized electronic score. Coming-soon campaigns are teasers, not demonstrations of released functionality.'}
(assets/'film-library.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
