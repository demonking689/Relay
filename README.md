<div align="center">

# Relay

**Give ChatGPT five Windows diagnostics without copying terminal output.**

![Version](https://img.shields.io/badge/version-0.1.1-087f75?style=flat-square) ![Browsers](https://img.shields.io/badge/Chrome-Edge-1265b4?style=flat-square) ![Platform](https://img.shields.io/badge/Windows-x64-374151?style=flat-square)

[**Download Relay for Windows ↓**](https://github.com/demonking689/Relay/raw/refs/heads/main/Relay-0.1.1.zip) · [Install](#install) · [Rust source](src/main.rs) · [Report a bug](https://github.com/demonking689/Relay/issues/new)

</div>

## What happens when you press Start?

Relay posts a diagnostic request in the current ChatGPT conversation. When ChatGPT asks for an allowed check, the extension passes its name to a local Rust helper. Relay sends the result back to the same chat. No separate API key is needed.

| Example request | Example reply |
| --- | --- |
| `RELAY: ram` | `Diagnostic result for ram: 7.7 GiB usable` |
| `RELAY: disk` | `Diagnostic result for disk: 42.0 GiB free on C` |

**The five checks** cover Windows version, CPU model, usable RAM, free space on C: and uptime. The helper rejects arbitrary commands. Each tab stops after five checks, five minutes, a repeated request or an unsupported reply.

> **Before starting** · Results are shared with ChatGPT and anyone who can access the conversation. Use a dedicated chat without attachments. Stop prevents future actions but cannot retract messages or cancel an active check.

## Install

1. Extract the Windows ZIP into a permanent folder. Review the unsigned helper and registration script. Run **Install.cmd** as a normal user.
2. Open `chrome://extensions` or `edge://extensions`. Enable **Developer mode**, choose **Load unpacked** and select the **extension** folder. Compare the ID with [id.txt](id.txt).
3. Pin Relay. Open an existing conversation at **chatgpt.com/c/** with an empty draft. Select **Start & share diagnostics** and stay on the page.
4. Reopen Relay to check progress or press **Stop Relay**. Refreshing also stops the session. Check for leftover draft text.

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| Helper unavailable | Run Install.cmd again after moving the folder. Registration uses an absolute path under your Windows user account. |
| No reply sent | Check for a draft, attachment or ongoing response. The page layout may have changed. |
| Windows flags the script | Review register.ps1 before deciding whether to unblock it. The build assumes Windows is on C:. |

To remove Relay, remove the browser extension, run **Uninstall.cmd**, then delete the extracted folder.

## Build and test

From the project root on Windows x64, with Rust and Node.js installed, run

~~~powershell
rustc -O -C strip=symbols src/main.rs -o relay.exe
node test.cjs
node simulate.cjs
~~~

The tests cover the native protocol and simulated conversations. Live ChatGPT compatibility remains unverified. If something breaks, [report the browser version and steps](https://github.com/demonking689/Relay/issues/new) without posting private chat content.

If Relay saved you some typing, star the project or explore [Stats Studio](https://github.com/demonking689/Stats-Studio-v0.1.0-) for desktop statistics.
