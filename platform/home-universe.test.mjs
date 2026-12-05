import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=name=>fs.readFileSync(new URL('../'+name,import.meta.url),'utf8');
const home=read('apps/public/index.html'),profile=read('apps/public/profile-tools.html');
test('homepage retains all learning-tool controls while removing the repository feed',()=>{
 const controls=['profile-hub','tree','intelTree','resetTree','nodeInfo','public-ai-agent','aiInput','aiSend','aiFile','aiPhoto','aiVideo','aiVoice','aiRecord','aiFileInput','aiPhotoInput','aiVideoInput','aiVoiceInput','terminal','hbTerminal','hbTerminalInput','hbTerminalOutput','genzBible','quizNext','quizOptions','quizQuestion','quizFeedback','quizShowAnswer'];
 for(const id of controls)assert.ok(home.includes('id="'+id+'"'),'Retain learning control '+id);
 for(const script of ['adigun-renderer','adigun-memory','ai-lab','terminal','terminal-expansion'])assert.ok(home.includes('/js/'+script+'.js'),script+' engine retained');
});
test('homepage menus resolve to real unique sections without a product or film catalog',()=>{
 const ids=[...home.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length,'unique IDs');
 for(const match of home.matchAll(/\bhref="#([^"]+)"/g))assert.ok(ids.includes(match[1]),'Anchor target '+match[1]);
 for(const asset of ['home-universe.css','home-universe.js','home-intelligence-map.js'])assert.ok(home.includes('/assets/'+asset),'Homepage asset '+asset);
 for(const id of ['profile','brands','intelligence-tree','ai-agent','terminal','bible-quiz'])assert.ok(ids.includes(id));
 assert.doesNotMatch(home,/id="(?:productGrid|productShowcase|company-preview)"|phase0-showroom\.js|cinematic-hero\.mjs/);
 assert.equal((home.match(/<header class="cinema-header"/g)||[]).length,1);assert.equal((home.match(/<footer class="footer"/g)||[]).length,1);
});

test('homepage uses owned Bible experiences and omits repository operations and internal status copy',()=>{
 assert.ok(home.includes('https://adigunbible.hephzibahbehulah.com/'));assert.ok(home.includes('https://adigun-aibible.hephzibahbehulah.com/'));
 assert.doesNotMatch(home,/genz-bible\.com|open Gen Z Bible|hbGithub|LIVE DATA CHANNEL|IDENTITY NODE|PUBLIC GITHUB PORTFOLIO|SCANNING PUBLIC|PRIVATE REPOSITORIES|SYS-THINK|OPERATIONAL|CONNECTING/);
});

test('legacy profile address forwards to the real homepage without loading the old repository feed',()=>{
 assert.match(profile,/location\.replace\('\/#'\+section\)/);
 assert.doesNotMatch(profile,/hbGithub|hb-profile-hub\.js|genz-bible\.com/);
 const tree=read('apps/public/assets/home-intelligence-map.js');
 assert.doesNotMatch(tree,/RESOURCE MATRIX|LEARNING LAB|Security-Study-Notes|Prompt-Injection-Learning-Journal/);
 for(const match of tree.matchAll(/'(#[-a-z]+)'/g))assert.ok(home.includes('id="'+match[1].slice(1)+'"'),match[1]+' tree destination');
});

test('homepage ships a standalone public Bible quiz',()=>{assert.ok(home.includes('/assets/home-bible-quiz.js'));assert.ok(!home.includes('/js/intelligence-core.js'));});

test('homepage AI sends the public gateway text message contract',()=>{assert.ok(home.includes('/assets/home-adigun-agent.js'));const agent=fs.readFileSync(new URL('../apps/public/assets/home-adigun-agent.js',import.meta.url),'utf8');assert.ok(agent.includes('content:userText'));});
