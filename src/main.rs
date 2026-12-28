use std::{io::{self,Read,Write},process::Command,os::windows::process::CommandExt};
extern "system" { fn GetTickCount64() -> u64; }
fn execute(req:&[u8])->String {
 let script=match req {
 br#""ping""#=>return "ready".into(),
 br#""os""#=>"[Environment]::OSVersion.VersionString",
 br#""cpu""#=>r"(Get-ItemProperty 'HKLM:\HARDWARE\DESCRIPTION\System\CentralProcessor\0').ProcessorNameString",
 br#""ram""#=>"Add-Type -AssemblyName Microsoft.VisualBasic; '{0:N1} GiB usable' -f ((New-Object Microsoft.VisualBasic.Devices.ComputerInfo).TotalPhysicalMemory/1GB)",
 br#""disk""#=>"$d=[IO.DriveInfo]::new('C'); '{0:N1} GiB free on C' -f ($d.AvailableFreeSpace/1GB)",
 br#""uptime""#=>return format!("{:.1} hours",unsafe {GetTickCount64()} as f64/3600000.0),
 _=>return "blocked".into()
 };
 let out=Command::new(r"C:\Windows\System32\WindowsPowerShell\v1.0\powershell.exe").args(["-NoLogo","-NonInteractive","-NoProfile","-Command",&format!("$ErrorActionPreference='Stop'; {}",script)]).creation_flags(0x08000000).output();
 if let Ok(o)=out {if o.status.success() && o.stderr.is_empty() && !o.stdout.is_empty() {
 return String::from_utf8_lossy(&o.stdout).trim().chars().take(180).map(|c|if c.is_ascii_alphanumeric()||" .(),@+-:/_".contains(c){c}else{' '}).collect()
 }}
 "failed".into()
}
fn main()->io::Result<()> {
 let mut h=[0;4];io::stdin().read_exact(&mut h)?;
 let n=u32::from_le_bytes(h) as usize;if n>32{return Ok(())}
 let mut b=vec![0;n];io::stdin().read_exact(&mut b)?;
 let msg=format!("\"{}\"",execute(&b));
 let mut w=io::stdout().lock();w.write_all(&(msg.len() as u32).to_le_bytes())?;w.write_all(msg.as_bytes())
}

