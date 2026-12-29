const fs=require('fs'),vm=require('vm'),assert=require('assert/strict')
let handle,hits=[]
vm.runInNewContext(fs.readFileSync("extension/worker.js","utf8"),{chrome:{runtime:{
 onMessage:{addListener(f){handle=f}},
 async sendNativeMessage(host,k){hits.push(k);return "ready"}
}}})
for(const [url,frameId,check,allow] of [
 ["https://gemini.google.com/app",0,"ping",true],
 ["https://gemini.google.com/u/1/app/abc",0,"os",true],
 ["https://chatgpt.com/c/abc",0,"disk",true],
 ["https://gemini.google.com.example.com/app",0,"ping",false],
 ["https://gemini.google.com/app",1,"disk",false],
 ["https://gemini.google.com/app",0,"cmd",false],
 ["https://gemini.google.com/share/abc",0,"os",false]]){
 const n=hits.length
 handle({check},{url,tab:{},frameId},()=>{})
 assert.equal(hits.length-n,Number(allow))
}
console.log("7 worker checks passed")
