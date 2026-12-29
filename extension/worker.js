chrome.runtime.onMessage.addListener((m,s,reply)=>{
 if(!s.tab||s.frameId!==0||!/^https:\/\/(?:chatgpt\.com\/c\/[\w-]+|gemini\.google\.com\/(?:u\/\d+\/)?app(?:\/[\w-]+)?\/?)(?:[?#].*)?$/.test(s.url)||
 !["ping","os","cpu","ram","disk","uptime"].includes(m.check))return
 chrome.runtime.sendNativeMessage("local.relay.diagnostics",m.check)
 .then(reply,()=>reply("unavailable"))
 return true
})

chrome.commands?.onCommand.addListener(async (command,tab)=>{
 if(command!=="sample-test"||!tab?.id||!/^https:\/\/(?:gemini\.google\.com\/(?:u\/\d+\/)?app(?:\/[\w-]+)?\/?|chatgpt\.com\/c\/[\w-]+)(?:[?#].*)?$/.test(tab.url||""))return
 await chrome.scripting.executeScript({target:{tabId:tab.id},files:["relay.js"]})
 await chrome.tabs.sendMessage(tab.id,{action:"start",trial:true})
})
