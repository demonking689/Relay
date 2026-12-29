const button=document.querySelector("#toggle"), info=document.querySelector("#status")
async function init(){
 const [tab]=await chrome.tabs.query({currentWindow:true,active:true})
 if(!/^https:\/\/(?:chatgpt\.com\/c\/[\w-]+|gemini\.google\.com\/(?:u\/\d+\/)?app(?:\/[\w-]+)?\/?)(?:[?#].*)?$/.test(tab.url||"")) throw Error("Open a Gemini chat or an existing ChatGPT conversation.")
 await chrome.scripting.executeScript({target:{tabId:tab.id},files:["relay.js"]})
 const request=action=>chrome.tabs.sendMessage(tab.id,{action,trial:document.querySelector("#trial").checked})
 function paint(s){
  if(s.on) document.querySelector("#trial").checked=s.trial
  info.textContent=(s.on?(s.trial?"Sample / ":"Live / "):"")+s.note
  button.textContent=s.on?"Stop Relay":document.querySelector("#trial").checked?"Test with sample data":"Start & share diagnostics"
  document.querySelector("#trial").disabled=s.on
  button.className=s.on?"stop":""
  button.disabled=false
  button.onclick=async()=>{
   button.disabled=true
   try{paint(await request(s.on?"stop":"start"))}catch{info.textContent="Reopen Relay."}
  }
 }
 document.querySelector("#trial").onchange=async()=>paint(await request("status"))
 paint(await request("status"))
 const refresh=setInterval(async()=>{
  if(button.disabled)return
  try{
   const state=await request("status")
   if(!button.disabled)paint(state)
  }catch{
   clearInterval(refresh)
   button.disabled=true
   info.textContent="Tab changed. Reopen Relay."
  }
 },800)
}
init().catch(e=>info.textContent=e.message)

