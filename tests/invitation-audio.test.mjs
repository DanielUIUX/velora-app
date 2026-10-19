import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import ts from 'typescript';

const source=await readFile(new URL('../src/lib/velora/invitation-audio.ts',import.meta.url),'utf8');
const {outputText}=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}});
const {createInvitationAudioTransport}=await import('data:text/javascript;base64,'+Buffer.from(outputText).toString('base64'));

function fixture(){
  const frames=new Map();let seq=0,blocked=0,calls=0;
  globalThis.requestAnimationFrame=cb=>{frames.set(++seq,cb);return seq;};
  globalThis.cancelAnimationFrame=id=>frames.delete(id);
  const pending=[];
  const audio={paused:true,currentTime:12,volume:1,play(){calls++;this.paused=false;return new Promise((resolve,reject)=>pending.push({resolve,reject}));},pause(){this.paused=true;}};
  return {audio,frames,pending,controller:createInvitationAudioTransport(audio,1,()=>blocked++),get blocked(){return blocked;},get calls(){return calls;}};
}
const flush=()=>new Promise(resolve=>setImmediate(resolve));
test('opening starts audio synchronously, at audible gain',()=>{
 const f=fixture();f.controller.play();assert.equal(f.calls,1);assert.equal(f.audio.paused,false);assert.equal(f.audio.volume,.4);f.controller.dispose();
});
test('a delayed play resolution cannot restart the fade after replay/stop',async()=>{
 const f=fixture();f.controller.play();f.controller.stop(true);f.pending[0].resolve();await flush();assert.equal(f.frames.size,0);assert.equal(f.audio.currentTime,0);assert.equal(f.audio.paused,true);
});
test('an obsolete rejection does not show an autoplay error',async()=>{
 const f=fixture();f.controller.play();f.controller.stop();f.pending[0].reject(new Error('obsolete'));await flush();assert.equal(f.blocked,0);
});
test('a current playback failure offers a user retry',async()=>{
 const f=fixture();f.controller.play();f.pending[0].reject(new Error('NotAllowedError'));await flush();assert.equal(f.blocked,1);
});
test('fade completes in 350ms and is cancelled immediately by mute',async()=>{
 const f=fixture();f.controller.play();f.pending[0].resolve();await flush();assert.equal(f.frames.size,1);
 const tick=[...f.frames.values()][0];f.frames.clear();tick(performance.now()+360);assert.equal(f.audio.volume,1);assert.equal(f.frames.size,0);
 f.controller.play();f.pending[1].resolve();await flush();assert.equal(f.frames.size,1);f.controller.stop();assert.equal(f.frames.size,0);
});
test('unmount disposes audio and ignores pending results',async()=>{
 const f=fixture();f.controller.play();f.controller.dispose();f.pending[0].resolve();await flush();f.controller.play();assert.equal(f.calls,1);assert.equal(f.audio.paused,true);assert.equal(f.frames.size,0);
});
