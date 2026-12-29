if(!globalThis.relayLoaded){
 globalThis.relayLoaded=true
 const prompt="Diagnose my Windows PC. Ask for one check per reply, using exactly one plain line like RELAY: os with no formatting. Available checks in order: os, cpu, ram, disk, uptime. After each result ask for the next unused check. After all five give a short summary and practical advice."
 const gem=location.href.startsWith("https://gemini.google.com/")
 const composer=()=>document.querySelector(gem?'rich-textarea [contenteditable="true"],.ql-editor[contenteditable="true"]':"#prompt-textarea")
 const clean=t=>t.replace(/[\u200B-\u200D\uFEFF]/g,"").replace(/\s+/g," ").trim()
 const userText=u=>{
  if(!gem||!u)return u?.innerText.trim()
  const body=u.querySelector?.(".query-text-line")||u.querySelector?.(".query-text")||u.querySelector?.(".user-query-content")||u
  const full=clean(body.textContent||body.innerText).replace(/^You said\s*:?\s*/i,"")
  const parts=full.split("?")
  if(parts.length===2&&parts[0].length>40&&parts[1].trim().startsWith(parts[0].trim()))return parts[1].trim()
  return full
 }
 const gemUsers=()=>{
  for(const selector of ["user-query","user-query-content",".query-text"]){
   const nodes=Array.from(document.querySelectorAll(selector))
   if(nodes.length)return nodes
  }
  return []
 }
 const sameUser=s=>gem&&s.sent?gemUsers().length===s.count&&userText(latestUser())===s.sent:latestUser()===s.user
 const last=()=>Array.from(document.querySelectorAll(gem?'model-response, .model-response-text, message-content':'[data-message-author-role]')).at(-1)
 const busy=()=>document.querySelector('button[aria-label="Stop response"],button[aria-label="Stop generating"],[data-testid="stop-button"],.result-streaming')
 const sleep=ms=>new Promise(r=>setTimeout(r,ms))
 let session=null,note="Ready. Only new replies will be processed."
 function stop(reason){session=null;note=reason}
 function valid(s){
  if(session!==s)return false
  if(gem&&s.pending&&/\/app\/?$/.test(s.url)&&location.href.startsWith(s.url.replace(/\/$/,"")+"/")&&/\/app\/[\w-]+$/.test(location.href)&&userText(latestUser())===s.pending){
   s.url=location.href;s.pending=null
  }
  if(location.href!==s.url||Date.now()>s.end){stop("Chat changed or session expired.");return false}
  return true
 }
 const latestUser=()=>(gem?gemUsers():Array.from(document.querySelectorAll('[data-message-author-role="user"]'))).at(-1)
 const attached=()=>document.querySelector('input-area-v2 button[aria-label*="Remove"],input-area-v2 .file-preview,[data-testid*="remove-file"],button[aria-label*="Remove attachment"],[data-testid*="attachment-preview"],input[type="file"][data-uploading]')
 function unchanged(s){
  if(!sameUser(s)||last()!==s.tail||attached())throw Error("Chat or attachments changed. Review the draft.")
 }
 async function send(s,text){
  if(!valid(s))return
  unchanged(s)
  const box=composer()
  if(!box?.isContentEditable||box.innerText.trim()||busy()||document.querySelector('[data-testid*="remove-file"],button[aria-label*="Remove attachment"]'))throw Error("Wait for the reply and clear drafts or attachments.")
  box.focus()
  if(!document.execCommand("insertText",false,text))throw Error("Could not insert message.")
  for(let i=0;i<30;i++){
   await sleep(100)
   if(!valid(s))return
   unchanged(s)
   if(box!==composer()||box.innerText.trim()!==text||busy())throw Error("Draft changed. Review before sending.")
   const btn=document.querySelector(gem?'button[aria-label="Send message"],button.send-button:not(.stop):not([aria-label*="Stop"])':'button[data-testid="send-button"],button#composer-submit-button')
   if(btn&&!btn.disabled){
    s.pending=text
    btn.click()
    for(let retry=0;retry<80;retry++){
     if(!valid(s))return
     const user=latestUser()
     if(user&&user!==s.user&&userText(user)===text){s.user=user;s.sent=text;s.count=gem?gemUsers().length:0;return}
     await sleep(125)
    }
    throw Error("Could not confirm message in chat. Check it before restarting."+(gem?" User elements: "+gemUsers().length+", length: "+userText(latestUser())?.length+"/"+text.length+", replies: "+document.querySelectorAll("model-response").length:""))
   }
  }
  throw Error("Send unavailable. Check your draft.")
 }
 async function run(s){
  async function check(name){
   if(s.trial&&name!=="ping")return "Fictional sample "+({os:"Windows 11",cpu:"Example CPU",ram:"8 GiB",disk:"50 GiB",uptime:"2 hours"})[name]
   const value=await chrome.runtime.sendMessage({check:name})
   if(!value||value==="unavailable"||(name==="ping"&&value!=="ready"))throw Error("Helper unavailable. Run Install.cmd and reopen Relay.")
   if(["failed","blocked"].includes(value))throw Error("Check failed: "+name)
   return value
  }
  let offline=false
  try{await check("ping")}catch(e){if(!s.trial)throw e;offline=true;note="Sample only. Native helper unavailable."}
  let outgoing=gem?"Ask me for PC data. Say ONLY RELAY: os. After each answer ask likewise for cpu, ram, disk, uptime.":prompt
  if(s.trial&&gem)outgoing="Ask for mock data. Say ONLY \"RELAY: os\". After each answer ask likewise for cpu, ram, disk, uptime."
  if(s.trial&&!gem)outgoing="Simulation using fictional results. "+prompt
  const used=new Set()
  while(valid(s)){
   const previous=last()
   await send(s,outgoing)
   let stable="",since=0
   while(valid(s)){
    await sleep(400)
    if(!valid(s))return
    const el=last()
    if(!el||el===previous||!gem&&el.dataset.messageAuthorRole!=="assistant"||busy()){stable="";continue}
    const messages=(gem?gemUsers():Array.from(document.querySelectorAll('[data-message-author-role="user"]')))
    if(!sameUser(s)||userText(messages.at(-1))!==outgoing)throw Error("Conversation changed."+(gem?" Count "+messages.length+"/"+s.count+" length "+userText(messages.at(-1))?.length+"/"+outgoing.length:""))
    const text=(el.querySelector(gem?"message-content .markdown, .model-response-text .markdown, message-content":".markdown")||el).innerText.trim()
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
    if(valid(s))stop(offline?"Five samples sent. Helper unavailable.":"Complete. Five results appeared in chat.")
    return
   }
  }
 }
 chrome.runtime.onMessage.addListener(({action,trial},sender,reply)=>{
  if(action==="stop")stop("Stopped.")
  if(action==="start"&&!session){
   const s=session={trial:trial===true,user:latestUser(),tail:last(),url:location.href,end:Date.now()+300000}
   note="Listening in this chat."
   run(s).catch(e=>{if(session===s)stop(e.message)})
  }
  reply({on:!!session,note,trial:session?.trial})
 })
 addEventListener("pagehide",()=>stop("Page closed."))
}



