# Your Second Brain on your own computer

The quickest start: the connector runs on your computer, for you alone, with your licence and nothing else. There is
no host, no address and no account to set up. It is the same connector a company runs online, so when you want
colleagues in, or Second Brain in Claude and ChatGPT, you move it to a host with one download and keep your Brain,
your skills and your company's setup.

## What you need

- **Your licence.** It is in your purchase email: a long line of text.
- **A Mac or a Windows computer** with Claude (the Code tab) or ChatGPT (Codex), on a paid plan.
- **Node 22.13 or newer.** Your AI checks this in Step 1 and tells you if it is missing; it comes from
  [nodejs.org](https://nodejs.org).

## Step 1: Start it

In Claude (the Code tab) or ChatGPT (Codex), send this message:

```
Please start my Second Brain connector on this computer. It is a small program that answers only to this computer.

1. Check that Node 22.13 or newer is installed (node --version). If it is not, stop and tell me.
2. Make a folder called "second-brain-connector" in my home folder, if it is not there yet.
3. Download https://github.com/second-brain-factory/company-connector/archive/refs/heads/main.zip and copy start.mjs, server.mjs, version.json and package.json from its "node" folder into that folder. Leave the folder's "data" folder as it is: my records are in it.
4. In that folder, start "node start.mjs" so that it keeps running after this chat ends, and tell me the address it prints.

Do all of this yourself, and tell me briefly what you are doing. I only want to press Allow when your app asks.
```

It answers with an address such as `http://localhost:8080/admin`. To start it yourself instead, open Terminal (Mac)
or PowerShell (Windows) in that folder and run `node start.mjs`; it runs for as long as that window stays open.

After your computer restarts, send your AI: *start node start.mjs in the second-brain-connector folder in my home
folder, so that it keeps running, and tell me the address it prints*. Your records are in that folder's `data`
folder, so nothing is lost between starts.

## Step 2: Set it up

1. Open the address, paste your licence, type your name and email, and press **Continue**.
2. Press **Your own way in** at the bottom of the page and follow it: it gives you one message for your AI, which
   sets up the Second Brain app, and the address to paste when the app asks for your company's address.
3. Under **Company setup** on your page, fill in your Brain's name, your colour, what most of the work is and what
   never goes into an AI. If we prepared a Brain for you, add it under **Prepared Brain**.

## What it does here, and what needs a host

Only this computer reaches a connector that runs on it. You work with the Second Brain app; your Brain, the company
Brain, your skills, updates and the backup all work. Inviting people, email, and Second Brain inside Claude or
ChatGPT on the web need a connector online.

- **Updates:** your page shows each new version, and **Install now** installs it.
- **Backup:** press **Download the workspace** now and then, and keep the file as private as the licence.
- **Another port:** if it says port 8080 is in use, start it once with another, such as `PORT=8090 node start.mjs`
  (in PowerShell: `$env:PORT=8090; node start.mjs`). It keeps that port from then on.

## Move to a host

1. On your page, press **Download the workspace**.
2. Set up a connector online with the guide for [Cloudflare](https://github.com/second-brain-factory/company-connector/tree/main/cloudflare), [Vercel](https://github.com/second-brain-factory/company-connector/tree/main/vercel) or
   [your own server](https://github.com/second-brain-factory/company-connector/tree/main/node), up to and including **Become the owner**, with the same licence and your own email.
3. On its page, under **Restore from a download**, choose the file, tick **Replace what this workspace holds now**
   and press **Restore**.
4. Sign in again, and in the Second Brain app press **Sign out on this computer**, then sign in with your new address.

Your Brain, the company Brain and your company's setup are there. You can now invite people, turn email on and add
Second Brain to Claude or ChatGPT.
