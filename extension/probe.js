async function verifyHost(send){
 const ping=await send("ping")
 if(ping!=="ready")return "Unexpected response. Check the installed helper version."
 const os=await send("os")
 if(typeof os!=="string"||!/^Microsoft Windows NT [0-9.]+$/.test(os))
  return "Helper answered, but the PowerShell Windows version check failed."
 return "Connected. PowerShell returned "+os+" (local only)."
}
function explain(error){
 const message=String(error?.message||error)
 if(/not found|not registered/i.test(message))return "Helper missing. Run Install-Brave.cmd for Brave or Install.cmd for Chrome and Edge."
 if(/forbidden|denied/i.test(message))return "Access denied. Compare the extension ID with id.txt and check registration."
 if(/timed out/i.test(message))return "Timed out. Check that Windows PowerShell can start."
 return "Cannot start the helper. Check the install folder and run the installer again."
}
if(typeof document!=="undefined"){
 const probe=document.querySelector("#probe"), result=document.querySelector("#result")
 probe.onclick=async()=>{
  probe.disabled=true
  result.textContent="Checking the helper and PowerShell locally..."
  let timer
  try{
   result.textContent=await Promise.race([
    verifyHost(name=>chrome.runtime.sendNativeMessage("local.relay.diagnostics",name)),
    new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error("timed out")),15000)})
   ])
  }catch(error){result.textContent=explain(error)}
  finally{clearTimeout(timer);probe.disabled=false}
 }
}
if(typeof module!=="undefined")module.exports={verifyHost,explain}
