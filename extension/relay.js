if(!globalThis.relayLoaded){
 globalThis.relayLoaded=true
 const prompt="Diagnose my Windows PC. Ask for one check per reply, using exactly one plain line like RELAY: os with no formatting. Available checks in order: os, cpu, ram, disk, uptime. After each result ask for the next unused check. After all five give a short summary and practical advice."
 const last=()=>Array.from(document.querySelectorAll('[data-message-author-role]')).at(-1)
 const busy=()=>document.querySelector('[data-testid="stop-button"],.result-streaming')
 const sleep=ms=>new Promise(r=>setTimeout(r,ms))
 let session=null,note="Ready. Only new replies will be processed."
 function stop(reason){session=null;note=reason}
 function valid(s){
  if(session!==s)return false
  if(location.href!==s.url||Date.now()>s.end){stop("Chat changed or session expired.");return false}
  return true
 }
 const latestUser=()=>Array.from(document.querySelectorAll('[data-message-author-role="user"]')).at(-1)
 const attached=()=>document.querySelector('[data-testid*="remove-file"],button[aria-label*="Remove attachment"],[data-testid*="attachment-preview"],input[type="file"][data-uploading]')
 function unchanged(s){
  if(latestUser()!==s.user||last()!==s.tail||attached())throw Error("Chat or attachments changed. Review the draft.")
 }
 async function send(s,text){
  if(!valid(s))return
  unchanged(s)
  const box=document.querySelector("#prompt-textarea")
  if(!box?.isContentEditable||box.innerText.trim()||busy()||document.querySelector('[data-testid*="remove-file"],button[aria-label*="Remove attachment"]'))throw Error("Wait for the reply and clear drafts or attachments.")
  box.focus()
  if(!document.execCommand("insertText",false,text))throw Error("Could not insert message.")
  for(let i=0;i<30;i++){
   await sleep(100)
   if(!valid(s))return
   unchanged(s)
   if(box!==document.querySelector("#prompt-textarea")||box.innerText.trim()!==text||busy())throw Error("Draft changed. Review before sending.")
   const btn=document.querySelector('button[data-testid="send-button"],button#composer-submit-button')
   if(btn&&!btn.disabled){
    btn.click()
    for(let retry=0;retry<80;retry++){
     if(!valid(s))return
     const user=latestUser()
     if(user&&user!==s.user&&user.innerText.trim()===text){s.user=user;return}
     await sleep(125)
    }
    throw Error("Could not confirm message in chat. Check it before restarting.")
   }
  }
  throw Error("Send unavailable. Check your draft.")
 }
 async function run(s){
  async function check(name){
   const value=await chrome.runtime.sendMessage({check:name})
   if(!value||value==="unavailable")throw Error("Helper unavailable. Run Install.cmd and reopen Relay.")
   if(["failed","blocked"].includes(value))throw Error("Check failed: "+name)
   return value
  }
  await check("ping")
  let outgoing=prompt
  const used=new Set()
  while(valid(s)){
   const previous=last()
   await send(s,outgoing)
   let stable="",since=0
   while(valid(s)){
    await sleep(400)
    if(!valid(s))return
    const el=last()
    if(!el||el===previous||el.dataset.messageAuthorRole!=="assistant"||busy()){stable="";continue}
    const messages=Array.from(document.querySelectorAll('[data-message-author-role="user"]'))
    if(messages.at(-1)!==s.user||messages.at(-1)?.innerText.trim()!==outgoing)throw Error("Conversation changed.")
    const text=(el.querySelector(".markdown")||el).innerText.trim()
    if(!text||text!==stable){stable=text;since=Date.now();continue}
    if(Date.now()-since<1800)continue
    const name=/^RELAY: (os|cpu|ram|disk|uptime)$/.exec(text)?.[1]
    if(!name||used.has(name)){stop("Stopped after "+used.size+" checks. No new supported request.");return}
    s.tail=el
    used.add(name)
    note="Checking "+name+" ("+used.size+"/5)"
    outgoing="Diagnostic result for "+name+": "+await check(name)
    break
   }
   if(used.size===5){
    await send(s,outgoing)
    if(valid(s))stop("Complete. Five results appeared in chat.")
    return
   }
  }
 }
 chrome.runtime.onMessage.addListener(({action},sender,reply)=>{
  if(action==="stop")stop("Stopped.")
  if(action==="start"&&!session){
   const s=session={user:latestUser(),tail:last(),url:location.href,end:Date.now()+300000}
   note="Listening in this chat."
   run(s).catch(e=>{if(session===s)stop(e.message)})
  }
  reply({on:!!session,note})
 })
 addEventListener("pagehide",()=>stop("Page closed."))
}
