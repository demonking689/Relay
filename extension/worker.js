chrome.runtime.onMessage.addListener((m,s,reply)=>{
 if(!s.tab||s.frameId!==0||!s.url.startsWith("https://chatgpt.com/c/")||
 !["ping","os","cpu","ram","disk","uptime"].includes(m.check))return
 chrome.runtime.sendNativeMessage("local.relay.diagnostics",m.check)
 .then(reply,()=>reply("unavailable"))
 return true
})
