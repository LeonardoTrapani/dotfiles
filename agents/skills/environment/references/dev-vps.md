# dev-vps

Contabo VPS on Ubuntu 24.04, reachable only through the tailnet (ufw drops everything else; SSH is key-only). User `leo`, with passwordless sudo and lingering on, so user units keep running after logout. Do routine upkeep without asking, and report what failed.

## Toolchain

- **System:** git, `gh`, tmux, jq, Node, build tools from apt; Tailscale; unattended upgrades.
- **CLI tools** through mise (`~/.config/mise/config.toml`): neovim, ripgrep, fd, fzf, bat, eza, starship, zoxide, delta, git-lfs, herdr, uv, tmuxp, bun 1.4.5 (pinned to match `packageManager` in `dual`), node 26 (the `engines` floor in `dual`; apt's `/usr/bin/node` is older).
- **GNU Stow** built into `~/.local`.
- **npm globals** in `~/.npm-global`: Claude Code, Codex, `hunkdiff` (the `hunk` Git pager), `@posthog/cli`.
- **Service CLIs:** `acli` and `glab` in `~/.local/bin`, the AWS CLI in `~/.local/aws-cli`, the 1Password CLI from its apt repository.
- **1Password:** `~/.local/bin/op`, a machine-local wrapper outside the dotfiles, loads the service account token from `~/.config/op/service-account-token` (mode 0600) and runs `/usr/bin/op`.
- **Project CLIs:** `~/.local/bin/vp`, a machine-local wrapper outside the dotfiles, runs the nearest `node_modules/.bin/vp` from the current directory up; `vpx`, `vpr` and `tsrs` are symlinks to it. So `vp test run <files>` works as `AGENTS.md` in `dual` writes it. `~/.local/bin/pnpm`, also machine-local, loads `~/.bash_env` and runs the mise shim.
- **Heavy-job queue:** both wrappers run the command through `heavy --if-heavy` (from the `bin` package). It queues only in projects that opted in with `heavy --add <dir>` (`~/.config/heavy/projects`, worktrees included), and only big jobs: `vp test|check|lint|staged|build`, `vp run <build/check/lint/test… task>`, `tsrs`, `pnpm test|check|typecheck|build…`, but not watchers, `vp run --dry-run <task>`, or tests, checks and lints that name one to three files. `dual`'s commit hook calls `node_modules/.bin/vp` directly, so it never queues; it takes about a second. A job starts at once in a free slot (one per 6 CPUs, or `~/.config/heavy/slots`), and up to twice as many run while at least 25% of the CPU is idle and 20% of memory is available; the rest wait in order, and each is woken when the one before it leaves the line. Each job is a systemd scope in `app-heavy.slice`, which gets the same CPU share as `t3code.service` when both want it, and stops after 90 minutes unless it has `--max` or `HEAVY_MAX`. `heavy --status` shows the projects, the running jobs with the cores they use, and the queue; `~/.cache/heavy/log.tsv` lists finished jobs (start, seconds waited, seconds run, CPU seconds, exit code, slot, directory, command). Each job's leftover processes stop when it ends; containers are not part of it. `HEAVY_SLOTS=0` turns it off.
  - **What it cannot catch:** `heavy` only sees commands started through it. A direct path, `npx`, a script's own `node_modules/.bin`, or a `PATH` with that folder first never reaches it, and there is no machine-wide hook. `heavy --doctor` shows, for the shell it runs in, whether `vp`, `vpr`, `tsrs` and `pnpm` reach their wrappers, and exits 1 if not; `heavy --if-heavy <path or launcher> ...` sends one command through the same rules. A shell string (`bash -c '...'`), an `npx` option with a value, or an unknown tool counts as not heavy: use `heavy <command>`.
  - **How long people wait:** `heavy --report [days]` (7 by default) totals waiting and running time from the log, with waits over 10 minutes and results by kind, and no paths or commands. Jobs that overlapped are added up, and jobs cancelled in line are not in the log.
  - **CPU limit, off by default:** `HEAVY_CPUS=8`, or `8` in `~/.config/heavy/cpus`, gives each queued job a systemd `CPUQuota` of that many CPUs. It applies even on an idle machine and never to commands that skip the line. It caps CPU time, not the number of workers: a program that does not read the quota starts as many as before, each slower.
  - **Tests:** `tests/heavy.sh` in the dotfiles, with its own queue and stand-ins for systemd.
- **Docker:** `leo` is in the `docker` group, and the drop-in `/etc/systemd/system/docker.socket.d/leo-acl.conf` also grants `leo` the socket by ACL, because T3's user manager keeps the groups it started with. Agents call `docker` directly, never through `sg docker`. The `testcontainers-reap.timer` user unit runs `testcontainers-reap` (from the `bin` package) hourly: it removes Testcontainers containers over 3 hours old whose run lost its Ryuk reaper, which otherwise stay up health-checked every 250 ms.
- **MCP servers:** `dual` and `executor`, registered in user scope for `claude-a` and `claude-b` and in `~/.codex/config.toml`, each signed in with OAuth.
- **Agents:** Codex, and Claude Code as two accounts through the `claude-a` and `claude-b` wrappers (`CLAUDE_CONFIG_DIR` is `~/.claude-a` or `~/.claude-b`).
- **PATH:** `~/.profile` puts `~/.local/bin`, `~/.npm-global/bin` and the mise shims on `PATH` before it sources `~/.bashrc`, so agent shells and the prompt both find the tools.

## Dotfiles

`~/dotfiles` stays on `main`; every installed config is a symlink into it, so a change reaches this machine as a merged PR followed by `git -C ~/dotfiles pull`. Never edit an installed path or switch `~/dotfiles` off `main`: both change every thread's configuration.

- **Stowed** with `stow --no-folding`: `bash`, `git`, `nvim`, `tmux`, `bin`, `mcp`, `herdr`, `starship-macos`, plus `~/.inputrc` from `bash-macos`.
- **Agents:** `agents/setup.sh` links `AGENTS.md`, `claude-settings.json` and the skills into `~/.claude`, `~/.claude-a`, `~/.claude-b`, `~/.codex`, `~/.gemini` and any T3 Antigravity provider dir under `~/.t3/userdata/providers/antigravity/`. Rerun it after adding a skill.
- **Check** for links a harness replaced with a file, and writes through a link: `find ~/.bashrc ~/.claude*/settings.json ~/.claude*/CLAUDE.md ~/.codex/AGENTS.md ~/.gemini/AGENTS.md ~/.t3/userdata/providers/antigravity/*/AGENTS.md -maxdepth 0 ! -type l` and `git -C ~/dotfiles status --short`.

## T3

The T3 server is the `t3code.service` user unit on `100.98.212.117:3773`. The Mac and the phone pair with it by IP; there is no T3 Connect.

## Datapizza VPN

An OpenVPN split tunnel, the system unit `openvpn-client@datapizza`, routes only Datapizza services such as `git.datapizza.tech` through `tun0`. It signs in with the user's own Google SSO.

dev-vps shares the tunnel with the tailnet as a subnet router: it advertises every `/32` route the VPN pushes on `tun0`, with IPv4 forwarding on (`/etc/sysctl.d/99-tailscale-subnet-router.conf`), so the Mac and the phone reach Datapizza services through it without their own VPN. When the VPN pushes different routes, advertise them again and ask the user to approve the new ones at https://login.tailscale.com/admin/machines:

```bash
sudo tailscale set --advertise-routes="$(ip -4 route show dev tun0 | awk '$1 !~ /^172\.31\.80\./ {r=$1; if (r !~ /\//) r=r"/32"; print r}' | paste -sd,)"
```

When `git.datapizza.tech` stops answering, run `vpn-login-url` (`/usr/local/bin`; it re-runs itself under sudo). It prints the unit's state and any pending login link; give the user that link right away, because it expires after about 3 minutes. With no link pending and the tunnel down, ask the user before `sudo systemctl restart openvpn-client@datapizza`, because the profile allows one session and the restart disconnects the Mac. Then run `vpn-login-url` again for the new link.

## Webhooks

Webhooks need a public URL. Funnel publishes one port of 443, 8443 or 10000 on the internet, so expose only the webhook path: `tailscale funnel --bg --https=<port> --set-path <path> http://127.0.0.1:<app port><path>`. Remove it with `... --set-path <path> off` when done.

## Leftovers

`leftovers [days]` lists dev servers, browsers and containers running for more than 3 days and counts untouched worktrees; `--worktrees` names them and marks unsaved work. It only reads: show the user the list and ask before stopping or deleting anything.

## Update

`sudo apt-get update && sudo apt-get upgrade -y`, `mise up`, `npm update -g`, then `git -C ~/dotfiles pull`. Update T3 only with no run active.

## Set up again

On a fresh Ubuntu with Tailscale and the `leo` user:

1. As root: `echo 'leo ALL=(ALL) NOPASSWD:ALL' > /etc/sudoers.d/99-leo-nopasswd && chmod 0440 /etc/sudoers.d/99-leo-nopasswd && visudo -c`, then `tailscale set --operator=leo` so `preview` and Funnel run without sudo, and `loginctl enable-linger leo`.
2. `sudo apt-get install -y git gh tmux jq nodejs npm build-essential unzip stow`, then [glab](https://gitlab.com/gitlab-org/cli/-/releases) into `~/.local/bin`, `curl -fsSL https://mise.run | sh` and `mise use -g` with the tools above. Install Docker, `sudo usermod -aG docker leo`, `sudo apt-get install -y acl`, add the docker.socket drop-in from [Toolchain](#toolchain) and run `sudo systemctl daemon-reload`, then create the `vp` and `pnpm` wrappers (both through `heavy --if-heavy`), the `vp` symlinks, and the hourly `testcontainers-reap` user timer (`Type=oneshot` service, `OnCalendar=hourly`).
3. `npm config set prefix ~/.npm-global`, `npm install -g @anthropic-ai/claude-code @openai/codex hunkdiff`, and the `claude-a` and `claude-b` wrappers in `~/.local/bin`: each sets `CLAUDE_CONFIG_DIR` and execs `~/.npm-global/bin/claude`.
4. Clone `~/dotfiles`, back up the conflicting files, stow the packages above, run `agents/setup.sh`, and order `~/.profile` as in [Toolchain](#toolchain).
5. `nvim --headless "+Lazy! sync" +qa`, then `herdr plugin link ~/.local/share/nvim/lazy/vim-herdr-navigation` and `git lfs install --skip-repo`.
6. T3 as the `t3code.service` user unit, paired by IP. The VPN unit, its web-login hook and `vpn-login-url` live only on this machine, outside the dotfiles: copy them from a backup of `/etc/openvpn/client`, `/etc/systemd/system/openvpn-client@datapizza.service.d`, `/usr/local/sbin/openvpn-dpz-weblogin` and `/usr/local/bin/vpn-login-url`.
7. Sign-ins, each link shown to the user: `gh auth login`, `glab auth login --hostname git.datapizza.tech`, `codex login --device-auth`, `claude-a auth login`, `claude-b auth login`.
8. Service sign-ins. The user runs the interactive ones in a terminal: the service account token into `~/.config/op/service-account-token` with `read -rs` (recreate the `op` wrapper from [Toolchain](#toolchain) first: `[ -z "${OP_SERVICE_ACCOUNT_TOKEN:-}" ] && [ -r <token file> ] && export OP_SERVICE_ACCOUNT_TOKEN=$(cat <token file>); exec /usr/bin/op "$@"`), a Jira API token piped into `acli jira auth login --site datapizza.atlassian.net --email leonardo@datapizza.tech --token`, `posthog-cli login`, and `mcp login --no-browser dual` and `executor` for `claude-a`, `claude-b` and `codex` (register the servers first with `claude mcp add --transport http --scope user` and in `~/.codex/config.toml`). AWS needs the Mac's `~/.aws/config`, then `aws sso login --sso-session datapizza --use-device-code --no-browser`.
