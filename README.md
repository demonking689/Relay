# Relay · Windows diagnostics for Gemini and ChatGPT

**Ask for five Windows checks from your browser.** A Chromium extension talks to a small Rust helper on your PC. No separate AI API key is needed.

[Download Relay 0.3.0 for Windows x64](https://github.com/demonking689/Relay/raw/refs/heads/main/Relay-0.3.0.zip) · [Report a problem](https://github.com/demonking689/Relay/issues/new) · [Rust source](src/main.rs)

## Start here

1. Extract the ZIP into a permanent folder. Review the unsigned executable and registration script. Run **Install-Brave.cmd** for Brave only or **Install.cmd** for Brave, Chrome and Edge. Use your normal Windows account. Windows must be installed on C:.
2. Open **brave://extensions**, **chrome://extensions** or **edge://extensions**. Enable Developer mode, choose **Load unpacked**, select the extension folder and check the ID against id.txt. Pin Relay. When upgrading, reload the extension and refresh your chat.
3. Open Relay and click **Check Windows connection**. It checks the native helper and requests the Windows version from PowerShell. The result stays in the popup.
4. Open an empty English-language [Gemini chat](https://gemini.google.com/app) or an existing ChatGPT conversation. Clear drafts and attachments. Start with fictional data.

| Mode | What happens |
| --- | --- |
| Local connection test | Checks the Windows helper without posting a message |
| Sample (default) | Sends a prompt and fictional results. Works even if the helper is missing. Ctrl+Shift+Y starts this test if available. |
| Live | Uncheck the sample box and select Start to share actual diagnostic results with your chatbot |

## What gets shared?

The five allowed requests are **os**, **cpu**, **ram**, **disk** and **uptime**. Live results contain the Windows version, CPU model, usable RAM, free space on C: and uptime. The chatbot provider and anyone with access to the conversation can see the results. Use only where permitted. Arbitrary shell commands are rejected.

Relay expects a single plain line like **RELAY: cpu**. It stops after five checks, five minutes, a repeated request or an unsupported response. A website change can interrupt automation. Reopen the popup to stop. Check for leftover drafts. Stop cannot retract messages or cancel an active check.

## Troubleshooting

- **Helper missing** — run the installer again after moving the folder. Registration uses an absolute path under your Windows account.
- **Access denied** — check the extension ID and Windows permissions. Sample success alone does not confirm the native connection.
- **PowerShell check failed** — check that Windows PowerShell is available. A successful ping only confirms the helper answered.
- **Remove Relay** — remove the extension and run Uninstall.cmd to remove Relay registration for all three browsers before deleting files.

## Build and verify

From the project root on Windows x64 with Rust and Node.js installed, run

~~~powershell
rustc -O -C strip=symbols src/main.rs -o relay.exe
node test.cjs
node simulate.cjs
node worker-test.cjs
node probe-test.cjs
~~~

The Gemini sample loop was tested in Brave during development. Full browser-to-helper operation and live ChatGPT compatibility are still unverified. Share reproducible steps without private chat logs when reporting issues.
