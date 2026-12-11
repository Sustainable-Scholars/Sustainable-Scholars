import { chromium } from 'playwright';
import path from 'node:path';import {pathToFileURL} from 'node:url';
const [,,f,...ts]=process.argv;
const browser=await chromium.launch({args:['--allow-file-access-from-files']});
const page=await browser.newPage({viewport:{width:1080,height:1920}});
await page.goto(pathToFileURL(path.resolve(f)).href+'?render');
await page.waitForFunction(()=>window.seek);
for(const t of ts.map(Number)){const sz=[];const t0=Date.now();for(let i=0;i<8;i++){await page.evaluate(t=>window.seek(t),t);sz.push((await page.screenshot({type:'jpeg',quality:60})).length);}
console.log(t,sz.join(' '),((Date.now()-t0)/8).toFixed(0)+'ms');}
await browser.close();
