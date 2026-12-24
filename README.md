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
| `pi` | Pi agent config (`~/.pi/agent`) |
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

## Scripts

- `post-install.sh` - full setup (packages, tmux plugins, stow bin/opencode/pi)
- `macos/setup.sh` - macOS/Homebrew setup with safe conflict backups
- `macos/verify.sh` - verify linked tools and GitHub SSH authentication
- `scripts/setup-nvim.sh` - nvim dependencies
- `preview` (in `bin`) - serve a worktree's dev server over tailnet HTTPS (Linux servers)
- `leftovers` (in `bin`) - read-only list of old dev servers, containers and untouched worktrees
- `scripts/setup-trezor.sh` - Trezor udev rules

## 1Password SSH

Go to 1Password settings -> Developer -> enable SSH agent
