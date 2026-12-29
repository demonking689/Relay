const {verifyHost,explain}=require("./extension/probe.js")
const assert=require("node:assert/strict")
const {spawnSync}=require("node:child_process")
function local(q){
 const body=Buffer.from(JSON.stringify(q)),head=Buffer.alloc(4)
 head.writeUInt32LE(body.length)
 const run=spawnSync("./relay.exe",[],{input:Buffer.concat([head,body])})
 assert.equal(run.status,0)
 assert.equal(run.stdout.readUInt32LE(),run.stdout.length-4)
 return JSON.parse(run.stdout.subarray(4))
}
async function test(){
 assert.match(await verifyHost(local),/^Connected/)
 assert.match(await verifyHost(()=>"mock"),/^Unexpected/)
 assert.match(await verifyHost(()=>"ready"),/failed/)
 assert.match(explain(Error("Specified native messaging host not found.")),/missing/)
 assert.match(explain(Error("Access forbidden")),/denied/)
 assert.match(explain(Error("timed out")),/Timed out/)
 console.log("6 connection checks passed")
}
test().catch(e=>{console.error(e);process.exitCode=1})
