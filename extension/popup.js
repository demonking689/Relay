const button=document.querySelector("button"), info=document.querySelector("#status")
async function init(){
 const [tab]=await chrome.tabs.query({currentWindow:true,active:true})
 if(!/^https:\/\/chatgpt\.com\/c\/[\w-]+/.test(tab.url||"")) throw Error("Open an existing conversation on chatgpt.com first.")
 await chrome.scripting.executeScript({target:{tabId:tab.id},files:["relay.js"]})
 const request=action=>chrome.tabs.sendMessage(tab.id,{action})
 function paint(s){
  info.textContent=s.note
  button.textContent=s.on?"Stop Relay":"Start & share diagnostics"
  button.className=s.on?"stop":""
  button.disabled=false
  button.onclick=async()=>{
   button.disabled=true
   try{paint(await request(s.on?"stop":"start"))}catch{info.textContent="Reopen Relay."}
  }
 }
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

