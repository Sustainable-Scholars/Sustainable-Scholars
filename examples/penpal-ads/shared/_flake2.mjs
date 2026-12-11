import { chromium } from 'playwright';
import path from 'node:path';import {pathToFileURL} from 'node:url';
const [,,f,js,...ts]=process.argv;
const browser=await chromium.launch({args:['--allow-file-access-from-files']});
const page=await browser.newPage({viewport:{width:1080,height:1920}});
await page.goto(pathToFileURL(path.resolve(f)).href+'?render');
await page.waitForFunction(()=>window.seek);
await page.evaluate(js);
for(const t of ts.map(Number)){const t0=Date.now();for(let i=0;i<3;i++){await page.evaluate(t=>window.seek(t),t);await page.screenshot({type:'jpeg',quality:60});}
console.log(t,((Date.now()-t0)/3).toFixed(0)+'ms');}
await browser.close();
