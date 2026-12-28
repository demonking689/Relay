const vm=require("vm"),assert=require("node:assert"),fs=require("fs")
async function demo(replies,expected,mode=""){
 let clicks=0,attached=false;let now=0,listener,checks=[],users=[],messages=[],box={isContentEditable:true,innerText:"",focus(){}}
 const context={location:{href:"https://chatgpt.com/c/test"},addEventListener(){},Date:{now:()=>now},
 setTimeout(fn,n){now+=n;if(mode==="attachment")attached=true;queueMicrotask(fn)},
 chrome:{runtime:{onMessage:{addListener(f){listener=f}},async sendMessage({check}){checks.push(check);if(check==="os"&&mode==="interruption")users.push({innerText:"user interrupted"});return "ready"}}},
 document:{execCommand(a,b,t){box.innerText=t;return true},
 querySelectorAll(q){return q.includes("user")?users:messages},
 querySelector(q){if(attached&&q.includes("remove-file"))return {};if(q==="#prompt-textarea")return box
 if(q.startsWith("button[data-testid"))return {click(){
 clicks++;if(mode==="unsent")return;users.push({innerText:box.innerText});box.innerText=""
 messages.push({innerText:replies.shift()||"Done",querySelector(){},dataset:{messageAuthorRole:"assistant"}})
 }}}}}
 vm.runInNewContext(fs.readFileSync("extension/relay.js","utf8"),context)
 listener({action:"start"},null,()=>{})
 await new Promise(setImmediate)
 assert.deepEqual(checks,["ping",...expected])
 let status;listener({action:"status"},null,x=>status=x);assert.equal(status.on,false);if(mode==="unsent")assert.match(status.note,/confirm/i);assert.equal(clicks,mode==="attachment"?0:mode?1:expected.length+1,mode)
}
Promise.all([demo([],[],"attachment"),demo(["RELAY: os"],["os"],"interruption"),demo([],[],"unsent"),demo(["os","cpu","ram","disk","uptime"].map(x=>"RELAY: "+x),["os","cpu","ram","disk","uptime"]),demo(["RELAY: cpu; dir"],[]),demo(["RELAY: os","RELAY: os"],["os"])]).then(()=>console.log("6 simulations passed"))
