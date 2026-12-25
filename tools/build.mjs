// Keep readable modules as the source and deliver one game script and one stylesheet.
// No network requests or external dependencies at play time.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';
const esbuild=createRequire(process.env.BUILD_PATH||import.meta.url)('esbuild');
const root=fileURLToPath(new URL('../dist/',import.meta.url));
const check=process.argv.includes('--check');
const opts={minify:true,charset:'utf8',target:['es2020','safari15.4'],legalComments:'inline'};
const result=await esbuild.build({...opts,absWorkingDir:root,entryPoints:['scripts/app.js'],bundle:true,format:'esm',write:false,
  banner:{js:'/*! 여백의 사람들 RPG · Includes Kontra.js 10.0.2, MIT · see vendor/kontra-license.txt */'}});
const styles=['game.css','pages.css','adventure.css','touch.css'];
const text=styles.map(f=>fs.readFileSync(path.join(root,f),'utf8')).join('\n');
const css=await esbuild.transform(text,{...opts,loader:'css'});
if(css.warnings.length)throw Error(JSON.stringify(css.warnings));
const outputs={'rpg.js':result.outputFiles[0].text,'rpg.css':css.code};
let index=fs.readFileSync(path.join(root,'index.html'),'utf8');
for(const [file,value] of Object.entries(outputs)){
  const digest=createHash('sha256').update(value).digest('hex').slice(0,12);
  const entry=new RegExp('("'+file.replace('.','\\.')+')(?:\\?v=[a-z0-9]+)?(")','g');
  if(!index.match(entry))throw Error('index missing '+file);
  index=index.replace(entry,'$1?v='+digest+'$2');
}
outputs['index.html']=index;
for(const [file,value] of Object.entries(outputs)){
  const location=path.join(root,file);
  if(check){
    if(fs.readFileSync(location,'utf8')!==value)throw Error(file+' is stale. Run npm run build.');
  }else fs.writeFileSync(location,value);
}
console.log((check?'Verified':'Updated')+' · '+Object.keys(outputs).join(', '));
