import json,subprocess,tempfile,os,pathlib,sys
root=pathlib.Path(__file__).resolve().parent.parent
old='HephzibahBehulah/Hephzibahbehulah.github.io';new='HephzibahBehulahHQ/HephzibahBehulahWebsite';results=[]
files=[pathlib.Path(x) for x in sys.argv[1:]] or sorted((root/'.github/workflow-templates').glob('notify-public-*.yml'))
for f in files:
 text=f.read_text();assert "vars.HB_PUBLIC_CATALOG_REPOSITORY || '"+old+"'" in text
 assert '"repos/$CATALOG_REPOSITORY/dispatches"' in text
 if 'page_build:' in text:
  assert "github.event.build.status == 'built'" in text and 'github.event.repository.full_name == github.repository' in text
 else:
  assert "github.event.workflow_run.conclusion == 'success'" in text and 'head_repository.full_name == github.repository' in text
 script=text.split('        run: |\n',1)[1];script='\n'.join(l[10:] if l.startswith('          ') else l for l in script.splitlines())
 with tempfile.TemporaryDirectory() as td:
  d=pathlib.Path(td);stub=d/'gh';stub.write_text('#!/bin/sh\nprintf "%s\\n" "$@" > "$RUNNER_TEMP/gh-args"\n');stub.chmod(0o755)
  for target in [old,new,'','attacker/other','https://evil.test/repo',new+'; echo SECRET',new+'\nother']:
   resolved=target or old;env={**os.environ,'PATH':str(d)+':'+os.environ['PATH'],'GH_TOKEN':'TEST_SECRET_MUST_NOT_PRINT','CATALOG_REPOSITORY':resolved,'PRODUCT_REPOSITORY':'HephzibahBehulahHQ/AdigunCyberSpace','RUNNER_TEMP':td,'GITHUB_STEP_SUMMARY':str(d/'summary')};(d/'gh-args').unlink(missing_ok=True)
   r=subprocess.run(['bash','-c',script],env=env,capture_output=True,text=True);allowed=resolved in [old,new];assert (r.returncode==0)==allowed,(f,target,r.stderr);assert 'TEST_SECRET' not in r.stdout+r.stderr
   assert (d/'gh-args').exists()==allowed
   if allowed:
    assert 'repos/'+resolved+'/dispatches' in (d/'gh-args').read_text();payload=json.loads((d/'public-product-event.json').read_text());assert payload=={'event_type':'public-product-deployed','client_payload':{'repository':'HephzibahBehulahHQ/AdigunCyberSpace'}}
  env['GH_TOKEN']='';env['CATALOG_REPOSITORY']=old;(d/'gh-args').unlink(missing_ok=True);r=subprocess.run(['bash','-c',script],env=env,capture_output=True,text=True);assert r.returncode==0 and not(d/'gh-args').exists();assert 'Scheduled' in r.stdout or 'scheduled' in r.stdout
 results.append({'file':f.name,'oldTarget':'pass','newTarget':'pass','missingVariableFallback':'pass','fourMaliciousTargets':'rejected-before-request','missingSecret':'no-request-notice','secretNotPrinted':True,'publisherGuardPreserved':True})
print(json.dumps({'validated':len(results),'journeysPerNotifier':8,'networkRequests':0,'results':results},indent=2))
