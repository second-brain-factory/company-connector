# Your Second Brain on your own computer

The quickest start: the connector runs on your computer, for you alone, with your licence and nothing else. There is
no host, no address and no account to set up. It is the same connector a company runs online, so when you want
colleagues in, or Second Brain in Claude and ChatGPT, you move it to a host with one download and keep your Brain,
your skills and your company's setup.

## What you need

- **Your licence.** It is in your purchase email: a long line of text. Keep it private.
- **A Mac or a Windows computer with Claude Code or Codex:** Claude with its **Code** tab, or ChatGPT with **Codex**,
  on a paid plan.
- **Node 22.13 or newer, installed from [nodejs.org](https://nodejs.org).** Download the installer and run it. Check
  it: open Terminal (Mac) or PowerShell (Windows) and type `node --version`.

## Step 1: Start it

Open **Terminal** (Mac) or **PowerShell** (Windows), paste the command for your computer and press Enter. It prints
your address, such as `http://localhost:8080/admin`. Leave that window open: Second Brain runs while it is open.

Mac, in Terminal:

```
mkdir -p ~/second-brain-connector && cd ~/second-brain-connector && curl -fsSL https://github.com/second-brain-factory/company-connector/archive/refs/heads/main.zip -o connector.zip && unzip -qjo connector.zip 'company-connector-main/node/start.mjs' 'company-connector-main/node/server.mjs' 'company-connector-main/node/version.json' 'company-connector-main/node/package.json' && rm connector.zip && node start.mjs
```

Windows, in PowerShell:

```
$d = "$HOME\second-brain-connector"; New-Item -ItemType Directory -Force $d | Out-Null; Set-Location $d; Invoke-WebRequest -UseBasicParsing https://github.com/second-brain-factory/company-connector/archive/refs/heads/main.zip -OutFile connector.zip; Expand-Archive connector.zip -DestinationPath unzipped -Force; Copy-Item unzipped\company-connector-main\node\start.mjs, unzipped\company-connector-main\node\server.mjs, unzipped\company-connector-main\node\version.json, unzipped\company-connector-main\node\package.json -Destination . -Force; Remove-Item connector.zip, unzipped -Recurse -Force; node start.mjs
```

Claude and Codex are built not to download a program and keep it running for you, so you paste this one yourself.

## Step 2: Your licence

Open the address, paste your licence, type your name and email, and press **Continue**.

## Step 3: Set up the Second Brain app

On your page, press **Your own way in**. Under **Set up the Second Brain app**, copy the command for your computer,
paste it into Terminal or PowerShell and press Enter. It makes a **Second Brain** folder in your Documents. Then open
Claude (the **Code** tab) or Codex in that folder and type **/second-brain**. From then on you work there.

## Step 4: Your company

Under **Company setup** on your page, fill in your Brain's name, your colour, what most of the work is and what never
goes into an AI. If we prepared a Brain for you, add it under **Prepared Brain**.

## Every day

After your computer restarts, open Terminal (Mac) or PowerShell (Windows) and run this. Your records are in the
folder's `data` folder, so nothing is lost between starts.

Mac: `cd ~/second-brain-connector && node start.mjs`

Windows: `cd $HOME\second-brain-connector; node start.mjs`

## What it does here, and what needs a host

Only this computer reaches a connector that runs on it. You work with the Second Brain app; your Brain, the company
Brain, your skills, updates and the backup all work. Inviting people, email, and Second Brain inside Claude or
ChatGPT on the web need a connector online.

- **Updates:** your page shows each new version, and **Install now** installs it.
- **Backup:** press **Download the workspace** now and then, and keep the file as private as the licence.

## Move to a host

1. On your page, press **Download the workspace**.
2. Set up a connector online with the guide for [Cloudflare](https://github.com/second-brain-factory/company-connector/tree/main/cloudflare), [Vercel](https://github.com/second-brain-factory/company-connector/tree/main/vercel) or
   [your own server](https://github.com/second-brain-factory/company-connector/tree/main/node), up to and including **Become the owner**, with the same licence and your own email.
3. On its page, under **Restore from a download**, choose the file, tick **Replace what this workspace holds now**
   and press **Restore**.
4. Sign in again, and in the Second Brain app press **Sign out on this computer**, then sign in with your new address.

Your Brain, the company Brain and your company's setup are there. You can now invite people, turn email on and add
Second Brain to Claude or ChatGPT.

## If something goes wrong

- **Your AI says it can't download or run the program.** That is expected: paste the command from Step 1 into
  Terminal or PowerShell yourself.
- **`node` is not found, or the version is below 22.13.** Install Node from [nodejs.org](https://nodejs.org), open a
  new Terminal or PowerShell window and run the command again.
- **It says port 8080 is in use.** Start it once with another port: `PORT=8090 node start.mjs` (in PowerShell:
  `$env:PORT=8090; node start.mjs`). It keeps that port from then on.
