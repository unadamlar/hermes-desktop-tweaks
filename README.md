# Hermes Desktop Tweaks

Start a chat from the **+** beside a machine, archive a chat with **right-click → A**, and optionally hide **This device** in the Agents sidebar.

An unofficial, desktop-only plugin for the English Hermes Desktop interface. No build, agent plugin, API key or background service required.

## Install

1. In Hermes Desktop, open **Capabilities → Plugins → Install from Git**.
2. Enter `https://github.com/unadamlar/hermes-desktop-tweaks` and review the Desktop component before installing.
3. Open the command palette with **Ctrl+K** or **Cmd+K** and search for **Desktop Tweaks**. Each action toggles one feature. The palette shows its current state.

If you prefer a manual install, copy [plugin.js](plugin.js) to `~/.hermes/desktop-plugins/hermes-desktop-tweaks/plugin.js` (under your Hermes home if customized). Run **Reload desktop plugins** from the palette if needed. Use one installation method, not both.

## Controls

| Tweak | Default | What it does |
| --- | --- | --- |
| Machine + starts a new chat | On | Click the machine’s **+** to start a chat. **Ctrl/Cmd-click** requests a new tab. **Shift-click** keeps the original New agent action. |
| A to archive in the chat menu | On | Right-click a chat, then press **A**. Only the enabled **Archive** command in the focused context menu is eligible. It never selects Delete or Unarchive. |
| Hide This device in Agents | Off | Hides the sidebar group labelled **This device**. It does not stop or disable a local gateway. Toggle it again to restore the group. |

The machine button uses the selected agent on that machine, then an agent named after the machine, then the first listed agent. A collapsed machine expands first. If there are no listed agents, use **Shift-click** to create one. Filters can change which agents are listed.

## Compatibility and privacy

- Targets the redesigned sidebar in Hermes Desktop **v1.0.7**. The archive key also recognizes the classic English **Session actions** menu. Other languages and layouts may not match.
- This is an independent Git install, not a Marketplace listing or a Nous Research product. It relies on internal UI selectors that may change between releases. If a Hermes update breaks a tweak, turn it off in the palette or disable the plugin under **Capabilities → Plugins**.
- Desktop plugins run with the app’s privileges. Review the [single source file](plugin.js) before installing. It handles UI events locally, uses Hermes’s existing buttons and stores only the feature switches through plugin storage. It makes no network requests of its own.
- Install separately on each computer. Connecting to a remote agent does not install or update plugins on another desktop. To update a Git install, review the new source and reinstall from the same repository with **Force reinstall**. For a manual install, replace only `plugin.js`.
