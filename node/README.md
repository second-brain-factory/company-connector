# Your Second Brain connector on your own server or any cloud

The connector is where your people sign in to Second Brain and where their work is saved. Each person has their own
Brain (their notes, skills and results, kept as files), and everyone shares the company Brain. Your people reach them
through the connector, in Claude or ChatGPT or with the Second Brain app on their computer. The connector runs on your
company's own account, so your Brains never pass through Second Brain's servers.

Your licence is all the connector needs. Email and GitHub are parts you add from your page when you want them, and
nothing you set up before is done again.

## Before you start

One person sets it up and becomes the connector's owner. Before starting, they need:

- **Your company licence.** It is in your purchase email: a long line of text. If someone else bought it, ask them to
  forward that email. Keep it private: whoever holds it can set up a connector.
- **The work email you use for Claude or ChatGPT**, and the browser where you are signed in there. Use that browser for
  every step.
- **A server with Ubuntu or Debian**, your own or in a cloud such as Azure, AWS or Google Cloud, with a public IP address
  and ports 80 and 443 open. The connector is one small container with Node 22 inside. To try it on one computer first,
  with nothing to set, see [your own computer](https://github.com/second-brain-factory/company-connector/tree/main/node/COMPUTER.md).
- **Someone who may run a command on that server.** Give them Step 1 and Step 2 of this page. They tell you when the
  server says READY, and you go on from Step 3.
- **Your connector's address**: a name under your company's domain, such as `setup.yourcompany.com`. Any first part
  works, and you use the same address throughout. You also need someone who can change your domain's DNS: your IT
  team, or your domain provider's website.

## Step 1: Put the connector online

Do Step 2 first if you can: the server checks your address at the end, and says so when it does not point to it yet.

1. Put your own address at the end of this line, in place of `setup.yourcompany.com`:

   ```
   curl -fsSL https://raw.githubusercontent.com/second-brain-factory/company-connector/main/node/install.sh | sudo sh -s -- setup.yourcompany.com
   ```

2. Run it on the server, in a terminal or from your cloud's own page. In Azure, open the virtual machine, then
   **Operations > Run command > RunShellScript** (in German **Vorgänge > Befehl ausführen > RunShellScript**), paste the
   line and press **Run** (**Ausführen**). It takes a few minutes and shows its words when it ends.
3. Read its last line:
   - `READY. Open https://setup.yourcompany.com/admin`: go on to Step 3.
   - `NOT READY`, with what to do: do it, then run the same line again. It keeps your data and settings.

It installs Docker, starts the connector with a disk that lasts, and puts HTTPS in front of it. It makes the
connector's secret and keeps it in `/opt/company-brain/connector.env`: copy that value into your company's password
manager and never change it, because every sign-in depends on it. Run the same line again whenever you want the newest
version from the server itself.

### By hand, or with containers you already run

Only when the line above does not fit how your company runs its servers.

1. Get the newest version from [the connector's repository](https://github.com/second-brain-factory/company-connector): press **Code**, then **Download ZIP**, and
   use its `node` folder. In that folder, build the image, tagged with its version:

   ```
   docker build -t second-brain-connector:1.0.23 .
   ```

2. Put the settings in a file only IT can read, such as `connector.env`:

   ```
   CONNECTOR_SECRET=<64 letters and numbers, from your password manager or openssl rand -hex 32>
   CONNECTOR_BASE=https://setup.yourcompany.com
   ```

   Keep `CONNECTOR_SECRET` in your company's password manager and never change it: it locks the keys your connector
   holds, and every sign-in depends on it.
3. Start it, with a disk that lasts, so its records and updates survive a restart:

   ```
   docker run -d --name second-brain-connector --restart unless-stopped -p 127.0.0.1:8080:8080 \
     -v second-brain-data:/data --env-file connector.env second-brain-connector:1.0.23
   ```

   Run exactly one copy: stop the old one before starting a new one, never two at once on the same disk or database.
   It runs as the user `node`, logs one line per request to standard output, and `/health` answers
   `{"ok":true,…}`.
4. Put HTTPS in front of port 8080 with what your company already uses: a load balancer, Caddy or nginx. Your address
   must be reachable from the internet, because Claude, ChatGPT and your people's computers reach it from outside.
   Its requests and answers are plain HTTP, with no WebSockets or streaming; allow 30 seconds per request, and
   requests of up to 5 MB.
   If the proxy is on another machine, publish port 8080 to it rather than to `127.0.0.1`.
5. Allow it to reach `second-brain-factory.com` (your licence and new versions only) and its own address. Add
   `api.github.com` and `github.com` when your Brains go to GitHub, `api.resend.com` when email is on, and your
   Postgres database if you use one. Allow `api.github.com` for optional repository reads and
   `api.hubapi.com` only when you configure the desktop contact check. SharePoint checks use the
   employee’s own desktop connection.

| Setting | What it is |
|---|---|
| `CONNECTOR_SECRET` | 64 letters and numbers, required |
| `CONNECTOR_BASE` | Your connector's address, required |
| `PORT` | The port it listens on, 8080 unless set |
| `DATA_DIR` | Where it keeps its records and updates, `/data` in the image |
| `DATABASE_URL` | A Postgres database for the records, instead of the disk. Add `?sslmode=require` if it needs SSL |
| `RESEND_API_KEY`, `EMAIL_FROM` | Email set by IT instead of on the owner's page (see **Email** below) |
| `GITHUB_READ_REPOS`, `GITHUB_READ_TOKEN` | Optional list of repositories all members may read and a separate read-only secret |
| `HUBSPOT_SAMPLES` | Optional private JSON for the contact check. Follow **IT setup for a limited pilot** below. |

**A cloud with no disk that lasts** (Google Cloud Run, Azure Container Apps without a volume, AWS App Runner): set
`DATABASE_URL`, and keep exactly one copy running all the time with its CPU always on (on Cloud Run: minimum and
maximum instances 1, CPU always allocated), so its daily licence check runs. With `DATABASE_URL`, IT installs each
update, as below.

**Without Docker:** on a server with Node 22.13 or newer, run `node start.mjs` in the folder that holds
it, with the same settings and `DATA_DIR` set to a folder that lasts. Nothing needs installing first. Keep it running
with what your company uses for services, such as systemd.

**Your server's backup:** back up the `second-brain-data` disk, or the Postgres database, as you back up other
services. **Download the workspace** (below) is a second copy.

## Step 2: Point your address at it

Add one record where your domain's DNS is managed: an `A` record whose name is the first part of your address (such as
`setup`) and whose value is your server's or load balancer's IP address. If your cloud gives a host name instead, add a
`CNAME` with that host name as its value.

Where to add it: in Cloudflare, **DNS** then **Records**; in GoDaddy, **My Products** then **DNS**; in Namecheap,
**Domain List**, **Manage**, then **Advanced DNS**; in Microsoft 365, the **Domains** page of the admin centre; in
Squarespace Domains (which took over Google Domains), **DNS settings**. If your IT team manages DNS, send them the
record. It can take up to an hour. Your address works when it opens the Second Brain page in a browser.

## Step 3: Become the owner

1. Open your address with `/admin` at the end, such as `https://setup.yourcompany.com/admin`.
2. Paste your company licence, type your name and work email, choose how you yourself will work (in your chat, on
   your computer with the Second Brain app, or both), and press **Continue**.

The first person to do this becomes the owner, so do it as soon as your address opens. If you ever lose your sign-in,
the same page lets you in again with the licence and your email.

## Step 4: Follow your setup page

Your setup page opens by itself: `https://setup.yourcompany.com/setup`. It names one step at a time, with where to press
in Claude or ChatGPT, and goes on by itself when it sees that the step worked. It takes you from the file we prepared for
your company, if you have one, to your own dashboard and your first result.

- **In a company Claude, an owner of it turns on three switches and adds the connector once.** The page says which, and
  gives you the words to send if that is someone else.
- **Come back at any time.** The page remembers where you are, and your people have their own.
- **When something does not work**, open **Still stuck?** on the page. It gives you one line to send us, with what worked so
  far and nothing you wrote.

You are done when the page says **You are set up**.

## Your company's own part

Your setup page takes the file we prepared for you. You can also add it, or a newer one, on your owner page. If we
prepared your company Brain for you (your own skills, your company's name, look and rules, and what we already
know of each person's work, so nobody sets up from nothing), we sent it as a file of text. If we did not, set your
company up yourself under **Company setup** on the same page: your Brain's name, your colour, what most of the work is
and what never goes into an AI. An owner who works on a computer is asked the same once, while setting up, and it
reaches everyone from there.

1. Under **Prepared Brain**, paste all of the file's text and press **Check it**. Your connector takes it only if we
   signed it, for your licence.
2. The page lists its skills and every file, and which ones replace a file already in the company Brain. Press
   **Add to the company Brain**.

It goes into the company Brain in one change. Its live skills and your company's setup then reach everyone: in Claude
and ChatGPT at once, and on each computer at its next update. What we prepared for one person reaches only that
person. A newer prepared Brain is added the same way, and you can change the fields under **Company setup** whenever
you like.

### Choose tools and storage

Use this section when your connector offers **Team onboarding** and your members have the matching
desktop app. If either is missing, verify both versions with IT. A hosted chat page can offer the
company task without the desktop checklist. No one needs to provide their account password to you.

Open **Team onboarding → Where work belongs**. Only the owner can save these choices. An admin can manage
members and review suggestions. Employees sign in with their own work accounts and can see the chosen
tools under **Today** and **Settings** after **Team → Sync team**.

1. Check the current storage. Start with the company connector if you have no repository. Choose a private
   GitHub organisation under **Storage and privacy** if your team needs version history. Moving the Brain is
   a separate operation. Choosing GitHub as a source grants no storage access.
2. Keep the approved method and reusable definitions in the company Brain. Leave original documents in
   SharePoint or your document system. Keep contact and deal records in your CRM. Keep client questions,
   evidence, drafts and decisions in their case. Personal working preferences belong in personal Memory.
   Anyone proposing a reusable lesson must remove case details first and request review.
3. Choose the sources you want employees to check. Leave unconfirmed tools **Off**. A copy or manual entry
   has no automatic updates. These settings neither grant permissions nor revoke existing access.
4. Optionally add one shared term, its meaning, the required check, who is responsible and the approved
   source version. Review this before saving. A change requires people to recheck the rule after syncing.
5. Confirm who can see the settings and press **Save team setup**. If the page reports a change,
   reopen it and review the current values before saving. To withdraw a definition, clear all six fields.
   Once members sync again, a changed or withdrawn rule holds workflows tied to the old version.

For a small pilot, require just **Docs** and **Relationships**. Leave **Calendar** and **Tasks** off
and the trial unchecked. Today then counts four steps including Team and Memory. Keeping a trial
optional does not enable recurring work. Each routine still needs its own successful, reviewed trial.

### IT setup for a limited pilot

For your rehearsal, put only cleared material for one case in a fresh desktop folder. Background
connector samples cannot browse local files. Interactive assistants can still see other files in
their working folder. Confirm file access with two fictional cases before adding any client material.

Install the desktop and connector from the same approved build. On a test account, check the
signed-in identity at `/api/me` and the assignment version at `GET /api/builder/assignments`.
An older connector may support ordinary requests but lack signed assignments. In that case stop
before inviting reviewers and update both installations. Verify one assigned review with a second
test account and confirm that a different member cannot decide it. Checked desktop cases need
[Claude background work](../../../local-first/README.md#check-one-record-on-desktop).

For SharePoint, provision one approved file per employee on their desktop using the desktop guide.
Confirm the work account, site and folder with the document owner. This test checks file metadata.
Reading the document in a case requires separate access.

For HubSpot, have IT configure the optional **HUBSPOT_SAMPLES** secret on the connector host. Keep it
out of the Brain, invitation, desktop and browser. It contains JSON with the OAuth app’s `clientId`,
`clientSecret` and a `members` array. Use one entry per authorised member. All fields are strings.

| Field | Where to get it |
| --- | --- |
| `member` | Owner setup → What IT needs to check → HubSpot member IDs |
| `account` | Employee’s work email, identical in both systems |
| `portal`, `user` | Numeric HubSpot account and user IDs for this employee |
| `contact`, `link` | One approved numeric contact ID and its direct HTTPS record link in that account |
| `accessToken` | Short-lived OAuth token for this employee with contacts read only |

Use a separate read-only app with only `crm.objects.contacts.read` and the OAuth scope.
The connector checks [the OAuth account](https://developers.hubspot.com/docs/api-reference/legacy/authentication/manage-oauth-tokens)
and [one contact](https://developers.hubspot.com/docs/api-reference/legacy/crm/objects/contacts/guide).
IT must renew expired tokens in the host secret and remove mappings when access ends. The employee then
syncs Team and checks the contact again. This is a supervised check. There is no automatic token renewal,
full CRM import or write-back. If IT cannot provision this safely, select **Manual** or **Off**.

## Step 5: Invite your people

On your owner page, `https://setup.yourcompany.com/admin`:

1. Under **Invite someone**, type their name and work email, and choose how they work:
   - **In their chat (Claude or ChatGPT):** on a paid Claude or ChatGPT plan. Each vendor's own page says which
     plans can add a connector: [Claude: custom connectors](https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp)
     and [ChatGPT: plans](https://chatgpt.com/pricing). In a company Claude or ChatGPT workspace, its owner or admin
     adds the connector first; their page says how.
   - **On their computer (the Second Brain app):** on a Mac or a Windows computer.
   - **Both:** one Brain, reached from their chat and from their computer.
2. Choose **Member**, or **Admin** for someone who may also invite and remove people.
3. Press **Invite**. The page shows their invitation link once: send it to them yourself. It works once, for 14 days,
   and whoever opens it joins as them. With email on (see **Email** below), the invitation goes to their work email
   instead. When every seat is taken, the page says so.

They open it, press **Continue** and follow their own page: it shows how to add the connector to Claude or ChatGPT,
or the one message to send their own AI, which sets up the Second Brain app on their computer. Through the connector,
each person sees only their own Brain and the company Brain.

Each person in their chat then asks their AI to *check that my Second Brain can save*. It saves one small file to
their Brain and reads it back, and your page shows the result next to their name, for each app they connected:

- "saved and read back": their AI saves to their Brain directly.
- "saves go through the save link": their app did not let the AI save. The AI writes the text and gives them a
  link to a page of your connector, where they sign in, read it and press **Save**. The link works once, for 30
  minutes, only for them. In a company Claude or ChatGPT workspace, its admin can allow saving for the connector;
  the AI tries again every week and goes back to saving directly when it can.
- "saving not checked yet": they connected and have not asked yet.

On a personal ChatGPT plan, OpenAI may use what ChatGPT reads through a connector to train its models, unless
**Improve the model for everyone** is off in the person's ChatGPT settings.

### Check one employee before inviting the rest

1. Have the employee sign in from a fresh folder with their own account. Choose **Sync team** in
   **Team**. Compare active colleagues and role with your workspace. Pending invitations stay out.
2. On **Today**, open the next task. In **Memory**, read a company guide, confirm any shared term
   and open **What my AI uses**. Save one short preference. Leave **Use for my AI and Builder**
   selected to use it in new work, or clear it for a personal note. Choose **Save to my Memory**.
   Check with a second member that each person sees only their own preference in the dashboard.
   If your Brains move to GitHub, remind members that organisation owners can read those repositories.
3. Choose an assistant and open **Check in a fresh session**. Review any proposed project guide
   addition first. **Run check** shares just the selected preference and available team guidance.
   Check the source, rule and stop decision. If anything is missing, verify your settings, sync
   and repeat. Test the browser assistant separately. A match never approves a case.
4. For each required reader, compare **Open original** with the approved record before choosing
   **It matches**. Check the time of the read. A sample covers one record. Verify a separate account
   without access cannot retrieve it.
5. Reopen the desktop. Confirm the same member resumes and a different member cannot inherit the folder.
   Test the named reviewer in their own session before assigning real work. Stop if a review cannot
   be delivered through the matching connector.

In **Settings** the owner can open **Team setup**. An admin can open **Manage team**. Members can
review choices and sign in to their own tools. These roles never substitute for case approval.

## Email

Your connector starts with email off. You send each invitation link yourself, and a person who needs to sign in
again asks you: press **Sign-in link** next to their name and send them the link, which works once, for one day.
Only the owner makes these links, because whoever opens one is signed in as that person.

With email on, invitations and sign-in codes go to each person's own inbox, and everyone signs in again by
themselves. To turn it on:

1. Make a [Resend](https://resend.com) account (the free plan is enough), add your domain there and verify it
   (Resend shows the DNS records to add), and make an API key.
2. Under **Email** on your page, paste the key, type the sender, such as `Second Brain <brain@yourcompany.com>`, and
   press **Turn email on**. Your connector sends you a test email first, and email stays off if Resend refuses it.

**Turn email off** takes you back to links you send yourself. Your IT can set email on the host instead, with the
settings `RESEND_API_KEY` and `EMAIL_FROM` (on Cloudflare, both as secrets); your page then has nothing to set.

## GitHub

### Optional dashboard access to project repositories

Your connector can let people read issues, pull requests and files in selected project repositories.
Use this only for repositories that everyone using this connector may read. Set `GITHUB_READ_REPOS` on
your host to a comma-separated list such as `example/product,example/docs`. Store `GITHUB_READ_TOKEN`
in the host's secret settings. Give it read access only to those repositories and only to the contents,
issues and pull requests that people need. Keep it out of the dashboard, source files and messages.

The `github_search` and `github_read` tools stay unavailable when either setting is absent. Leave both
unset to keep this feature off. These settings are separate from the storage setup below.

### Using GitHub for storage

Your Brains start on your connector, as plain text. The **Brains** line on your page says where they are. Connected
to your company's own GitHub organisation, every save keeps its history, a Brain holds more, and each person's Brain
is a private repository your company owns. Connecting moves the Brains there while everyone keeps working.

1. Use a GitHub organisation kept for your Brains and the connector alone, where you are an owner. A free one is
   enough. The connector's App reaches every repository in it, and every owner of the organisation can open every
   Brain. Your people need no GitHub account.
2. Under **GitHub** on your page, type the organisation's name as it is in its github.com address
   (`github.com/<name>`), and press **Connect GitHub**, then **Continue to GitHub**.
3. GitHub shows the App it is about to make for your organisation. Press its green button to create it. The App
   belongs to your organisation, not to us.
4. Back on your connector's page, press **Install on GitHub**, choose **All repositories**, and press **Install**. The
   App makes a new private repository for each person, and GitHub lets an App reach new repositories only this way.

The page then moves the Brains and counts them as they go. You can leave it and come back.

## Every day

- **Suggestions:** your people suggest changes to the company Brain from their AI. Each one shows on your page:
  **Approve** puts it in the company Brain for everyone, **Decline** drops it. Admins can do this too.
- **Seats:** the **Licence** line on your page shows how many seats your licence has, how many are taken, and whether
  you take one. For more seats, contact us.
- **Someone leaves:** press **Remove** next to their name. Every app they connected stops at once, and their seat is
  free. Their Brain is kept: in GitHub as a repository of your organisation, or on your connector until you press
  **Delete their Brain** under **Brains of people who left**.
- **Verify removal on the device.** A disconnected computer must reconnect to learn about a removal.
  After it reports denied access, restart and check Memory and the assistant with a harmless test page.
  The desktop withdraws managed company copies, guides and sample results. Personal files and edited
  copies may remain. Follow your device policy for exports, downloaded files and external app sessions.

- **A lost laptop:** press **Sign out everywhere** next to their name. Every browser and app they connected stops.
  They keep their seat and their Brain, and sign in again.
- **Someone changes how they work:** choose **In their chat**, **On their computer** or both next to their name and
  press **Save**. Their Brain stays as it is, and their own page shows them how to start. Admins can do this for
  members.
- **You hand over:** press **Make owner** next to the person and confirm. They then manage the workspace, its
  updates and its backup, and you stay as an admin. Tick **I am leaving** to be removed at the same time. With email
  on, the person must have come in through their own inbox once: by an emailed invitation, a code or an emailed
  sign-in link. If they haven't, press **Email a sign-in link** next to their name first. With email off, hand over
  only when you know who opened the invitation you sent.

## Updates

Your page shows when a new version is ready. It starts on **Install when I approve**: you press **Install now**. With
**Install by themselves**, the connector installs each new version in its daily check.

Without `DATABASE_URL`, the connector downloads a new version, checks that it carries our release signature with the
keys built into the image, keeps it on the disk and starts it. The version before stays on the disk for going
back.

With `DATABASE_URL`, your page still shows each new version, but its **Install now** and **Go back** buttons point
here:

- **Update by hand:** IT runs the one line of Step 1 again. Without that line, IT builds the new version with its own
  tag, stops the running copy and starts the new image, as under **By hand** in Step 1. Your records stay in Postgres.
- **Go back by hand:** IT stops it and starts the image tagged with the version before.

- After an update that changes the connector's tools, each person refreshes them once in their app: in Claude, open
  the connector and press **Refresh tools list**; in ChatGPT, open it and press **Refresh**.
- Before it installs, the connector keeps a copy of your workspace's records. If the new version does not start,
  your connector keeps the version that ran, and your page says so. Nothing is lost.
- **Go back to version …** returns to the version before, with one press.
- The **Licence** line shows until when you get updates. After that date your connector keeps working on the version
  you have; to get newer ones, renew with us.

## Backup

Press **Download the workspace** now and then, and keep the files as private as the licence. With your Brains on
your connector, the download holds everything: the people, their roles, the settings and every Brain. A large
workspace comes as several files. With your Brains in GitHub, they are kept there with every earlier version, and
the download holds the workspace itself.

To move to a new connector: stop the old one and set up the new one with the same licence and your own email (Steps
1 to 3). Under **Restore from a download**, choose the file, tick **Replace what this workspace holds now** and press
**Restore**; with several files, add each one the same way, in any order. Everyone signs in again afterwards. With
the same `CONNECTOR_SECRET` and address as before, GitHub stays connected and email stays on. With a new secret,
connect GitHub again and turn email on again: the Brains stay as they are.

## If something goes wrong

| What you see | What to do |
|---|---|
| Today asks for a company sync | Open Team and choose **Sync team** from the original account. Do not edit the downloaded company settings. |
| A tool is visible but the employee cannot check a record | Verify the chosen account and access to the exact source. For SharePoint, check the assigned file. For HubSpot, check the member mapping and token expiry. |
| The employee can see the case but cannot assign the reviewer | Confirm both people are active and the connector supports the installed Builder. Leave the review pending. |
| Your address does not open the Second Brain page | Check the DNS record in Step 2. Give it up to an hour. |
| The **Address** line on your page is red: reaches another server | The DNS record points somewhere else. Change it to the value in Step 2. |
| "This is not a licence signed by Second Brain" | Copy the whole licence again from your purchase email, with nothing added. |
| A person's invitation "has been used or has ended" | Press **New invitation link** next to their name and send it to them. With email on, the button is **Email a new invitation**. |
| Someone can't sign in again | Press **Sign-in link** next to their name and send it to them. With email on, check they use the work email they were invited with and look in their spam folder for the code, or press **Email a sign-in link**. |
| Your organisation is not in GitHub's list, or GitHub says you can't create an App | You need to be an owner of the organisation. Ask its owner to make you one. |
| "The App was made under another account" | Make the App inside your organisation: type the organisation's name, not your own user name. |
| The **Brains** line says GitHub needs connecting again | The App your connector uses is no longer installed on your organisation, or this workspace was restored on another connector. Under **GitHub**, press **Install on GitHub** and install the App again. If that button is not there, or GitHub no longer shows the App, type your organisation's name and press the button under it. The Brains stay as they are. |
| Someone's AI says their Brain "is no longer in your company's GitHub organisation" | Its repository was deleted in GitHub. An owner of the organisation can restore it for 90 days: on github.com, open the organisation's **Settings**, then **Deleted repositories**, and press **Restore** next to it. GitHub can take up to an hour to list it there. Restored, it is their Brain again, as it was. |
| Your page says "The company Brain is missing" | Its repository, `company-brain`, was deleted in GitHub. Restore it the same way, within 90 days. If it cannot be restored, press **Start a new company Brain**: everyone's own Brain stays as it is, and you add your company setup and skills to the new one again. |
| Approving a suggestion says GitHub could not add it | GitHub did not take it as the company Brain is now, most often because the same file changed since it was suggested. Press **Decline**, and ask the person to suggest it again. |
| "More than a Brain kept on the connector holds" | Connect GitHub, which holds more: see **GitHub** above. |
| Claude or ChatGPT can't add or reach the connector, and your address opens in your browser | The address must open from the internet with no sign-in of your host in front of it. On Vercel, open **Settings**, then **Deployment Protection**, and check that **Vercel Authentication** does not cover your address. |
| A person's AI can't find a tool your connector has | They refresh the connector's tools in their app, as under **Updates**. |
| An update "did not start" | Nothing is needed: you are still on the version that ran. Try again later, or ask us. |
| The **Licence** line says "Withdrawn" | Your licence has ended, so your connector has stopped answering. Your Brains and your workspace are kept. Contact us: once your licence is active again, your connector works again within 12 hours, with nothing to set up again. |

When something here does not help, paste this page into Claude or ChatGPT and ask, or contact us as your purchase
email says.
