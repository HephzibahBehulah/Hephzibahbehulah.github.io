import fs from 'node:fs';
import path from 'node:path';

const privateScripts = new Set(['technical-workbench.js','mega-tools.js','engineering-calculators-local.js','engineering-library.js','intelligence-core.js']);

export function copySharedAssets(root,destination){
 const copyDirectory=(source,target,label,options={})=>{if(!fs.existsSync(source))throw Error('Required shared asset directory is missing: '+label);fs.cpSync(source,target,{recursive:true,...options});};
 copyDirectory(path.join(root,'js'),path.join(destination,'js'),'js',{filter:source=>!privateScripts.has(path.basename(source))});
 copyDirectory(path.join(root,'packages/shared-ui/css'),path.join(destination,'css'),'packages/shared-ui/css');
 copyDirectory(path.join(root,'packages/shared-ui/assets'),path.join(destination,'assets'),'packages/shared-ui/assets');
 for(const directory of ['apps/terminal'])for(const entry of fs.readdirSync(path.join(root,directory),{withFileTypes:true}))if(entry.isFile()&&/^adigun-.*\.js$/.test(entry.name)&&!['adigun-admin.js','adigun-private-operator.js'].includes(entry.name))fs.copyFileSync(path.join(root,directory,entry.name),path.join(destination,'js',entry.name));
 fs.copyFileSync(path.join(root,'packages/shared-ui/js/ai-lab.js'),path.join(destination,'js/ai-lab.js'));
 fs.copyFileSync(path.join(root,'packages/shared-i18n/language-system.js'),path.join(destination,'js/language-system.js'));
 const favicon=path.join(root,'favicon.ico');
 if(!fs.existsSync(favicon))throw Error('Required shared asset is missing: favicon.ico');
 fs.copyFileSync(favicon,path.join(destination,'favicon.ico'));
}

// Only the two reviewed public career documents may enter the asset release.
// Keep generic PDF copying disabled so unrelated source documents remain private.
export function copyPublicProfileDocuments(root,destination){
 const directory='assets/profile-evidence';
 for(const name of ['Isaac-Oluwole-Adigun-CV.pdf','Isaac-Oluwole-Adigun-Resume.pdf']){
  const source=path.join(root,'apps/public',directory,name);
  const data=fs.readFileSync(source);
  if(data.subarray(0,5).toString()!=='%PDF-')throw Error('Invalid public profile PDF: '+name);
  const target=path.join(destination,directory,name);
  fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,data);
 }
}
