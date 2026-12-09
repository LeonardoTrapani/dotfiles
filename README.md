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

`t3/themes` holds the themes imported in the T3 Code desktop app, as theme files T3 Code loads from `~/.t3/userdata/themes`. The light/dark pair picked in Settings is saved as one extra theme with both variants.

```bash
t3/export-themes.sh   # after importing themes in the app: save them here, then commit
t3/install-themes.sh  # copy them into ~/.t3/userdata/themes (macos/setup.sh runs this)
```

T3 Code ignores symlinked theme files, so they are copied rather than stowed. Theme files carry no syntax-highlighting colors: code blocks use T3 Code's default highlighting with these themes.

## Scripts

- `post-install.sh` - full setup (packages, tmux plugins, stow bin/opencode/pi)
- `macos/setup.sh` - macOS/Homebrew setup with safe conflict backups
- `macos/verify.sh` - verify linked tools and GitHub SSH authentication
- `scripts/setup-nvim.sh` - nvim dependencies
- `preview` (in `bin`) - serve a worktree's dev server over tailnet HTTPS (Linux servers)
- `scripts/setup-trezor.sh` - Trezor udev rules

## 1Password SSH

Go to 1Password settings -> Developer -> enable SSH agent
