import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read=name=>fs.readFileSync(new URL('../'+name,import.meta.url),'utf8');
test('about page presents all five brands in the shared corporate shell',()=>{
 const html=read('apps/public/about.html');
 for(const value of ['company-story.css','class="footer"','OUR MISSION','/brands/elektroniker','/brands/trading','/brands/ai','/brands/evangelist','/brands/politics'])assert.ok(html.includes(value),value);
 assert.doesNotMatch(html,/class="os-sidebar"|class="os-top"/);
 assert.doesNotMatch(html,/engineering\.hephzibahbehulah\.com|voltpro-plc|voltPro-ElectCAD|href="\/(?:simulator|breadboard|plc|electcad|electrical|oscilloscope)(?:\/|"|\?)/i);
});
test('contact page retains a draft form without personal contact cards or duplicated socials',()=>{
 const html=read('apps/public/contact.html');
 for(const value of ['name="name"','name="email"','name="message"','type="email"','Copy message','Prepare email','Nothing you enter is saved','href="/contact" aria-current="page"'])assert.ok(html.includes(value),value);
 const main=html.match(/<main\b[\s\S]*?<\/main>/)[0];
 assert.doesNotMatch(main,/Hamburg|gmail\.com|facebook\.com|linkedin\.com|x\.com|<h2>(?:Location|Email|Social)<\/h2>/i);
 assert.doesNotMatch(html,/engineering\.hephzibahbehulah\.com|VoltPro/i);
});
