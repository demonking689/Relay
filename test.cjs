const assert=require("node:assert")
for(const q of ["ping","os","cpu","ram","disk","uptime","cpu;dir","cmd","disk\n","powershell"]){
 const b=Buffer.from(JSON.stringify(q)),h=Buffer.alloc(4);h.writeUInt32LE(b.length)
 const p=require("child_process").spawnSync("./relay.exe",[],{input:Buffer.concat([h,b])})
 if(p.error)throw p.error
 assert.equal(p.status,0)
 assert.equal(p.stdout.readUInt32LE(),p.stdout.length-4)
 const r=JSON.parse(p.stdout.subarray(4).toString())
 assert.ok(r.trim() && r!=="failed",q)
 if(q==="uptime")assert.match(r,/^\d+\.\d hours$/)
 console.log(q,"OK")
 assert.equal(r==="blocked",!["ping","os","cpu","ram","disk","uptime"].includes(q))
}
