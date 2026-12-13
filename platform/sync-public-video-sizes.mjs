import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
export function syncPublicVideoSizes(directory, output) {
  const sizes = {};
  for (const entry of fs.readdirSync(directory, {withFileTypes:true}).sort((a,b)=>a.name < b.name ? -1 : a.name > b.name ? 1 : 0)) {
    if (!entry.name.endsWith('.mp4') || /adigunspice/i.test(entry.name)) continue;
    if (!entry.isFile() || entry.isSymbolicLink()) throw Error('Campaign video must be a regular source file');
    const size = fs.statSync(path.join(directory,entry.name)).size;
    if (!Number.isSafeInteger(size) || size < 1) throw Error('Campaign video must have a positive safe byte length');
    sizes['/assets/film-campaigns/'+entry.name] = size;
  }
  fs.writeFileSync(output, '// Generated from published campaign files. Refreshed before release tests.\nexport const publicVideoSizes = Object.freeze('+JSON.stringify(sizes,null,2)+');\n');
  return sizes;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
  syncPublicVideoSizes(path.join(root,'apps/public/assets/film-campaigns'),path.join(root,'platform/public-video-sizes.mjs'));
}
