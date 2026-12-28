# Dotfiles

My dotfiles for Arch Linux with Hyprland (using [Omarchy](https://omarchy.app)) and macOS.

## Setup

```bash
git clone https://github.com/leonardotrapani/dotfiles.git ~/dotfiles
cd ~/dotfiles
stow <package>  # symlink a package
```

### macOS

The macOS setup is separate from the Arch/Omarchy installer:

```bash
git clone git@github.com:LeonardoTrapani/dotfiles.git ~/dotfiles
cd ~/dotfiles
./macos/setup.sh --dry-run
./macos/setup.sh
./macos/verify.sh
```

It installs the terminal toolchain with Homebrew and links only the packages that
are compatible with macOS. Conflicting files are moved to
`~/.dotfiles-backups/<timestamp>/`. It does not change `~/.ssh` or 1Password.

## Stow Packages

Uses [GNU Stow](https://www.gnu.org/software/stow/) for symlink management. From the dotfiles directory:

```bash
stow <package>   # install
stow -D <package> # uninstall
```

| Package | Contents |
|---------|----------|
| `bash` | Shared .bashrc; hosts without Omarchy (macOS, Linux servers) get the portable Omarchy defaults |
| `bash-macos` | macOS login, Readline, and login-banner configuration |
| `git-macos` | macOS Git configuration |
| `ghostty-macos` | Ghostty configured to launch Homebrew Bash |
| `starship-macos` | Omarchy-derived minimal Starship prompt |
| `bin` | custom scripts (~/.local/bin) |
| `git` | git config |
| `herdr` | Herdr terminal workspace manager config |
| `hypr` | Hyprland config (monitors, bindings, autostart) |
| `mcp` | Shared MCP server config |
| `nvim` | Neovim config (kickstart-based) |
| `omarchy` | Omarchy branding/customization |
| `opencode` | OpenCode AI config + custom commands |
| `tmux` | tmux config + themes |
| `walker` | Walker launcher config |
| `waybar` | Waybar config + styling |

## Vim/Herdr navigation

Neovim installs [vim-herdr-navigation](https://github.com/paulbkim-dev/vim-herdr-navigation) through Lazy and links the same checkout into Herdr. In normal mode, `Ctrl+h/j/k/l` moves across Neovim splits and Herdr panes. Outside Herdr, navigation falls back to tmux.

## T3 Code themes

`t3/themes` holds the themes imported in the T3 Code desktop app, in the format of Settings → Appearance → Export theme file, syntax colors included. `t3/selection.json` records the theme and the light/dark pair picked in Settings.

- **Save:** after importing or changing themes in the app, run `t3/export-themes.sh` and commit.
- **Restore:** in T3 Code, Settings → Appearance → Choose files, select every file in `t3/themes`, then pick the themes named in `t3/selection.json`: `theme` first, then `light` and `dark`.

The app keeps these themes in its own browser storage, not in a config file, so there is nothing to stow.

## Agent history

Every coding agent keeps its conversations for at least 6 months, on every machine. Only these settings are needed; the other agents keep them until you delete them.

| Agent | Default | Setting | Where |
|-------|---------|---------|-------|
| Claude Code | deletes transcripts after 30 days | `"cleanupPeriodDays": 36500` | `agents/claude-settings.json`, linked into every `~/.claude*` |
| T3 Code | keeps conversations, drops usage statistics after 92 days | `"usageHistoryRetentionDays": 190` | `~/.t3/userdata/settings.json`, set by hand on each machine |

Keep `deleteOldToolCalls` off in T3 Code, and don't set `history.persistence = "none"` in Codex. Two short limits have no setting: OpenCode deletes the full copies of truncated tool outputs after 7 days, and Cursor deletes its agent transcript files after 30 days (its chats stay in its own database).

## AI sessions backup

Twice a month every machine archives its local agent sessions and uploads them to Google Drive, under `Sessioni AI/<YYYY-MM-DD>/`. The rclone remote `gdrive-crypt` encrypts them on the machine, because transcripts can contain secrets; without its password the archives cannot be read. dev-vps runs its own script from a systemd timer; on the Mac it is `macos/ai-sessions-backup/`:

| File | Role |
|------|------|
| `ai-sessions-backup.sh` | streams Claude Code, Codex, T3 Code, Antigravity, Gemini CLI, Cursor, OpenCode and Pi sessions into `ai-sessions-macbook-<date>.tar.zst` on Drive with a `MANIFEST.tsv`, then reads the archive back and compares it. Only `--dry-run` writes an archive locally, in `~/backups/ai-sessions/` |
| `com.leonardo.ai-sessions-backup.plist` | LaunchAgent template: day 1 and 16 at 03:30, run on wake if the Mac was asleep |
| `install.sh` | installs `zstd` and `rclone` with Homebrew, links the script into `~/.local/bin`, loads the LaunchAgent |

The script only reads the sessions. It copies SQLite databases with `sqlite3 .backup`, empties login tables and token keys in those copies, and never archives credential files (`.credentials.json`, `auth.json`, `.env`, OAuth tokens, `secrets/`, keys).

```bash
mkdir -p ~/.config/rclone && scp -p leo@dev-vps.tail5a2724.ts.net:.config/rclone/rclone.conf leo@dev-vps.tail5a2724.ts.net:.config/rclone/gdrive-crypt.password ~/.config/rclone/   # once: same Drive login and password as dev-vps
macos/ai-sessions-backup/install.sh            # add --test for a local --dry-run, which needs space for a full archive
launchctl kickstart gui/$(id -u)/com.leonardo.ai-sessions-backup   # first full run now
tail ~/Library/Logs/ai-sessions-backup.log
macos/ai-sessions-backup/install.sh --uninstall
```

To restore on a new machine, sign in to Drive as the remote `gdrive` with a client from the same Google Cloud project (`rclone-backup`, ID `rediredge`; other clients can't see these files), create `gdrive-crypt` (type `crypt`, remote `gdrive:`, `filename_encryption = off`, `directory_name_encryption = false`) with the saved password, then:

```bash
rclone cat "gdrive-crypt:Sessioni AI/<date>/<archive>.tar.zst" | zstd -d | tar -xf - -C <empty folder>
```

## Scripts

- `post-install.sh` - full setup (packages, tmux plugins, stow bin/opencode/mcp)
- `macos/setup.sh` - macOS/Homebrew setup with safe conflict backups
- `macos/verify.sh` - verify linked tools and GitHub SSH authentication
- `macos/ai-sessions-backup/install.sh` - twice-monthly backup of agent sessions to Google Drive
- `scripts/setup-nvim.sh` - nvim dependencies
- `preview` (in `bin`) - serve a worktree's dev server over tailnet HTTPS (Linux servers)
- `leftovers` (in `bin`) - read-only list of old dev servers, containers and untouched worktrees
- `heavy` (in `bin`) - line for big tests, checks and builds on a shared server; `tests/heavy.sh` tests it in isolation
- `scripts/setup-trezor.sh` - Trezor udev rules

## 1Password SSH

Go to 1Password settings -> Developer -> enable SSH agent
