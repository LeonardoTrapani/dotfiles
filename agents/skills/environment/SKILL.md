---
name: environment
description: Use before the first command of a session, a preview link, a video, a voice-over, a resource-heavy run, a step on another machine, machine maintenance, and before a step that needs an account, a secret, a dashboard or an external service.
---

Run `hostname` first. Two machines share this configuration from `~/dotfiles`, both in one tailnet; from the Mac use full names (`<name>.tail5a2724.ts.net`) or IPs.

- **`dev-vps`** (`100.98.212.117`): always-on Ubuntu VPS where most agent work runs. Setup and upkeep: [references/dev-vps.md](references/dev-vps.md).
- **Mac** (`macbook-pro-di-leonardo`): the user's laptop, with 1Password, Chrome and the GPU.

Agents do not SSH between them: for a step only the other machine can do, give the user the command to run there.

## Access

Check what you already have before asking.

- **GitHub** `gh`, **Jira** `acli`, **PostHog** `posthog-cli`: signed in.
- **GitLab** (`git.datapizza.tech`) `glab`: answers only through the Datapizza VPN on `dev-vps`. When it stops answering, follow [Datapizza VPN](references/dev-vps.md#datapizza-vpn), or from the Mac ask the user to run `vpn-login-url` on `dev-vps`. Never connect the VPN from the Mac.
- **AWS** `aws`: profiles `dualos-dev`, `dualos-prod`, `datapizza-prod`. Expired token: `aws sso login --sso-session datapizza --use-device-code --no-browser`, then give the user the link.
- **1Password** `op`: read a secret in the same command that uses it. On `dev-vps` it sees only shared vaults, never Personal.
- **Anything else**: search the **Executor** MCP. A secret the user must type: `request_secret`.
- **Mac only**: open dashboards behind the user's login yourself in Chrome from the main thread. Stay read-only unless asked. Report missing computer access. Videos and voice-overs: read [references/video.md](references/video.md) first.

## Previews

- **Mac**: links are `http://localhost:<port>`, never `127.0.0.1`.
- **`dev-vps`**: from the worktree root, `preview '<dev command> --host $HOST --port $PORT'` prints the tailnet link; `preview log`, `preview stop`. One per worktree, never as a background task. Webhooks: [references/dev-vps.md](references/dev-vps.md#webhooks).

Share a link only after its pages, assets and API calls load.

## Browser

Use the T3 browser, or the browser tool you drive best when it is unavailable.

## Searches

Never run `find` or `grep -r` on `/` or a home folder: name the folder, or give `find` a `-maxdepth 4`.

## Resources

`dev-vps` is shared with other threads, so in projects that opted in (`heavy --status` lists them) big tests, checks and builds wait in line while the machine is busy. Everywhere else, just run commands.

- Run `vp`, `tsrs` and `pnpm` by name: they queue on their own. Through `npx`, `bunx`, `node_modules/.bin` or a `PATH` that puts it first, they skip the line and slow everyone down. For another Bun version, add only its `bin` folder to `PATH`.
- When you need a specific copy, put `heavy --if-heavy` before it: `heavy --if-heavy node_modules/.bin/vp check`. It also works before `npx`, `bunx`, `env A=b`, `timeout 300`, `vitest` and `tsc`, and a run on one to three files still starts at once. Run any other heavy command as `heavy <command>`, which always queues.
- After changing `PATH`, run `heavy --doctor`: it says whether these commands still queue from your shell.
- Start a big command once, in the background with the longest timeout your tool allows, then do other work until you are told it ended. Waiting is not a hang: don't poll it, restart it or check resources.
- Put a time limit inside, or the wait counts too: `heavy timeout 300 vp test run <file>`, never `timeout 300 vp ...`.
- A job stops after 90 minutes with exit code 124. For a batch, put `heavy` on each step rather than around the whole script; for one long job, `heavy --max 2h <command>`.
- When the user asks to add a project to the heavy queue, run `heavy --add <dir>`; `heavy --remove <dir>` takes it out.

Stop only processes this thread started.
