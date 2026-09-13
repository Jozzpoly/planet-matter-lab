import { spawn } from 'node:child_process';
import { mkdtemp, readFile, writeFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

const root=path.resolve(path.dirname(new URL(import.meta.url).pathname),'..');
const server=spawn(process.execPath,['scripts/serve.mjs'],{cwd:root,env:{...process.env,PORT:'8123'},stdio:['ignore','pipe','pipe']});
let serverReady=false;
server.stdout.on('data',(d)=>{ if(String(d).includes('serving')) serverReady=true; });
server.stderr.on('data',(d)=>process.stderr.write(d));
const sleep=(ms)=>new Promise(r=>setTimeout(r,ms));
for(let i=0;i<50 && !serverReady;i++) await sleep(50);
if(!serverReady) throw new Error('static server did not start');

const profile=await mkdtemp(path.join(os.tmpdir(),'pml-chrome-'));
const port=9333;
const chrome=spawn('/usr/bin/chromium',[
  '--headless=new','--no-sandbox','--disable-gpu','--disable-dev-shm-usage',`--remote-debugging-port=${port}`,`--user-data-dir=${profile}`,'about:blank'
],{stdio:['ignore','ignore','pipe']});
chrome.stderr.on('data',()=>{});

async function fetchJson(url, options={}){
  for(let i=0;i<80;i++){
    try{ const res=await fetch(url,options); if(res.ok) return await res.json(); }catch{}
    await sleep(50);
  }
  throw new Error(`failed fetch ${url}`);
}

const pages=await fetchJson(`http://127.0.0.1:${port}/json/list`);
const page=pages[0];
if(!page?.webSocketDebuggerUrl) throw new Error('no debuggable page');
const ws=new WebSocket(page.webSocketDebuggerUrl);
await new Promise((resolve,reject)=>{ ws.onopen=resolve; ws.onerror=reject; });
let nextId=1; const pending=new Map(); const errors=[];
ws.onmessage=(event)=>{
  const msg=JSON.parse(event.data);
  if(msg.id && pending.has(msg.id)){ const {resolve,reject}=pending.get(msg.id);pending.delete(msg.id);msg.error?reject(new Error(JSON.stringify(msg.error))):resolve(msg.result);return; }
  if(msg.method==='Runtime.exceptionThrown') errors.push(`exception:${msg.params.exceptionDetails?.text||'unknown'}`);
  if(msg.method==='Log.entryAdded' && ['error','warning'].includes(msg.params.entry?.level)) errors.push(`${msg.params.entry.level}:${msg.params.entry.text}`);
  if(msg.method==='Runtime.consoleAPICalled' && ['error','warning'].includes(msg.params.type)) errors.push(`console-${msg.params.type}`);
};
function send(method,params={}){ const id=nextId++; ws.send(JSON.stringify({id,method,params})); return new Promise((resolve,reject)=>pending.set(id,{resolve,reject})); }
async function evalJs(expression){ const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true}); return r.result?.value; }
async function waitFor(expression,label){ for(let i=0;i<120;i++){ if(await evalJs(expression)) return; if(errors.length) throw new Error(`browser errors before ${label}: ${errors.join(' | ')}`); const blocked=await evalJs(`location.href.startsWith('chrome-error://') ? document.body?.innerText?.slice(0,300) : ''`); if(blocked) throw new Error(`browser-environment-blocked: ${blocked}`); await sleep(50); } const diag=await evalJs(`({ready:document.readyState,url:location.href,body:document.body?.innerText?.slice(0,800),status:document.documentElement?.dataset?.sessionStatus})`); throw new Error(`timeout: ${label} diag=${JSON.stringify(diag)}`); }

try{
  await send('Runtime.enable'); await send('Page.enable'); await send('Log.enable');
  await send('Page.navigate',{url:'http://127.0.0.1:8123/'});
  await waitFor(`document.documentElement.dataset.sessionStatus==='committed' && document.documentElement.dataset.runCount==='1'`,'initial commit');
  const initialHash=await evalJs(`document.documentElement.dataset.committedRunHash`);
  const initialView=Number(await evalJs(`document.documentElement.dataset.viewRevision`));
  if(await evalJs(`document.documentElement.dataset.candidateTrack`)!=='A') throw new Error('initial track not A');

  await evalJs(`(()=>{const e=document.querySelector('#scene');e.value='TRUTH-006';e.dispatchEvent(new Event('input',{bubbles:true}));return true})()`);
  await waitFor(`document.documentElement.dataset.sessionStatus==='editing-valid'`,'draft stale state');
  if(await evalJs(`document.documentElement.dataset.runCount`)!=='1') throw new Error('draft edit incremented run count');
  if(await evalJs(`document.documentElement.dataset.committedRunHash`)!==initialHash) throw new Error('draft edit changed committed hash');

  await evalJs(`document.querySelector('#apply').click()`);
  await waitFor(`document.documentElement.dataset.sessionStatus==='committed' && document.documentElement.dataset.runCount==='2'`,'second commit');
  const secondHash=await evalJs(`document.documentElement.dataset.committedRunHash`);
  if(secondHash===initialHash) throw new Error('scene commit did not change run hash');

  await evalJs(`(()=>{const e=document.querySelector('#candidate');e.value='B0-sparse-blocked-index';e.dispatchEvent(new Event('input',{bubbles:true}));return true})()`);
  await waitFor(`document.documentElement.dataset.sessionStatus==='editing-valid'`,'candidate draft');
  await evalJs(`document.querySelector('#apply').click()`);
  await waitFor(`document.documentElement.dataset.sessionStatus==='committed' && document.documentElement.dataset.runCount==='3' && document.documentElement.dataset.candidateTrack==='B'`,'B0 commit');
  const hasBlocks=await evalJs(`JSON.parse(document.querySelector('#raw-evidence').textContent).candidate.activeBlocks > 0`);
  if(!hasBlocks) throw new Error('B0 evidence missing active blocks');

  await evalJs(`document.querySelector('#show-grid').click()`);
  await waitFor(`Number(document.documentElement.dataset.viewRevision)===${initialView+1}`,'view revision');
  if(await evalJs(`document.documentElement.dataset.runCount`)!=='3') throw new Error('view change incremented scientific run count');

  await evalJs(`(()=>{const e=document.querySelector('#transform');e.value='compound';e.dispatchEvent(new Event('input',{bubbles:true}));document.querySelector('#apply').click();return true})()`);
  await waitFor(`document.documentElement.dataset.sessionStatus==='committed' && document.documentElement.dataset.runCount==='4'`,'compound transform commit');

  const runtimeError=await evalJs(`document.documentElement.dataset.runtimeError`);
  if(runtimeError) errors.push(`runtime-field:${runtimeError}`);
  if(errors.length) throw new Error(`browser errors: ${errors.join(' | ')}`);

  const shot=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});
  const screenshot=path.join(root,'tournament-0-browser.png');
  await writeFile(screenshot,Buffer.from(shot.data,'base64'));
  const report={status:'browser-verified',runCount:Number(await evalJs(`document.documentElement.dataset.runCount`)),viewRevision:Number(await evalJs(`document.documentElement.dataset.viewRevision`)),candidateTrack:await evalJs(`document.documentElement.dataset.candidateTrack`),committedRunHash:await evalJs(`document.documentElement.dataset.committedRunHash`),errors,screenshot};
  await writeFile(path.join(root,'tournament-0-browser.json'),JSON.stringify(report,null,2));
  console.log(JSON.stringify(report,null,2));
} finally {
  try{ws.close();}catch{}
  chrome.kill('SIGTERM'); server.kill('SIGTERM'); await sleep(200); await rm(profile,{recursive:true,force:true});
}
