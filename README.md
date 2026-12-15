# Second Brain connector

The connector a company runs on its own account, so its people's Brains stay with the company. Your licence is all it
needs: it keeps the Brains itself until you connect your company's GitHub, and shows you each invitation link to pass
on until you turn email on. Each guide below starts from your licence:

| Guide | Where it runs |
|---|---|
| [`node/COMPUTER.md`](node/COMPUTER.md) | Your own computer, for you alone, with no host to set up. It moves to a host with one download |
| [`cloudflare/`](cloudflare/README.md) | Cloudflare Workers, the free plan is enough |
| [`vercel/`](vercel/README.md) | Vercel, on a Pro team |
| [`node/`](node/README.md) | Your own server or any cloud that runs containers |

A connector runs only with a company licence from Second Brain, and installs only releases signed with our key. The
computer app is in each release, one zip for each kind of computer.

See the [proprietary software notice](LICENSE.md) for how to find the Company Brain Software Licence that applies to
your order. The notice is also included in the release packages.

Each release is signed here, in this repository's [Release workflow](.github/workflows/release.yml), only after one of
our owners approves it. The signing code is in [`.release/`](.release/sign.mjs); our key never leaves that protected step.
