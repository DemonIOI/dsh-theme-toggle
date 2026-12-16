# dsh-theme-toggle

A quick appearance switcher for DeepSeek Harness: the sidebar account menu gets a row of
three icons at the top — **light**, **dark**, **system** theme. These are the same three
choices as in Settings → Appearance; the selection is shared and stored in the profile.

| Light theme | Dark theme |
|---|---|
| ![Light theme](docs/preview-light.png) | ![Dark theme](docs/preview-dark.png) |

## What it does

- Draws a `role="group"` of three `menuitemradio` buttons above the stock account menu
  items: sun, moon, and monitor. The option currently stored in the profile
  (`ui-theme.preference`) is highlighted.
- A click calls `ctx.theme.setTheme('light' | 'dark' | 'system')` — the native preference
  write. The interface is repainted immediately, and the choice survives a restart. The
  menu stays open.
- If the theme is changed elsewhere (for example in Settings → Appearance), the mark in
  the menu follows the `theme/change` event.
- Works in both light and dark schemes and with any active skin (DemonIOI Themes
  included): a skin is a token layer over the scheme, and the switcher does not remove it.

## How it works

DeepSeek Harness 0.3.0-rc.2 gives plugins no seat inside the account menu: its items are
hard-coded in `ui-settings-account/src/client/AccountMenu.tsx`, and `settings.launcher`
is a single-occupant slot held by that same package. `client.js` therefore inserts its
block into the `Menu` portal directly. It relies only on semantics and shell markers,
never on hashed class names:

- menu trigger: `button[aria-haspopup="menu"][aria-expanded="true"]` inside
  `[data-slot="settings.launcher"]`;
- the menu itself: `div[role="menu"]` → a direct child `[role="presentation"]` that
  contains `button[role="menuitem"]`;
- insertion as the first child of that container; `MutationObserver` plus
  `requestAnimationFrame` catch the menu opening and reopening, and `theme/change`
  updates the mark.

The native keyboard walk (`Menu` queries every `button:not(:disabled)` in the list)
picks up our buttons on its own: arrow keys, Enter and Space work; Escape and an
outside click close the menu as usual. The initial focus stays on “Settings” — the block
is inserted after the first frame.

## Limitations

- This is a DOM insertion into a foreign portal. If a future DSH release changes the
  `AccountMenu` / `Menu` markup, the block simply stops appearing; the stock menu and
  other plugins are unaffected. Re-check after a DSH upgrade.
- The theme preference is profile-wide: a click changes the theme in every window of
  this profile.
- The system theme stays available: pick it with the same three buttons.

## Installation

Install from GitHub into a profile:

```sh
dsh plugin --profile web add github:DemonIOI/dsh-theme-toggle
```

(Replace `web` with the profile you use; the Desktop app manages its own profile and
loads plugins added through its Plugins page.)

Or link it manually, as other local DSH plugins:

1. `~/.dsh/profiles/<profile>/node_modules/dsh-theme-toggle` → a junction to this folder;
2. in the profile `package.json` — `"dsh-theme-toggle": "link:<path to the folder>"` in
   `dependencies` and `"dsh-theme-toggle"` in `dsh.profile.bundles`;
3. restart the app.

Uninstall: remove the entry from `dependencies` and `bundles`, delete the junction,
restart.

## Verification

```powershell
node tools/smoke-theme-toggle.mjs
```

29 checks in jsdom: injected as the first child, three `menuitemradio`, `aria-checked`
following `preference`, click → `setTheme`, external `theme/change`, idempotency, cleanup
on unload, foreign and hidden menus untouched.

Live check on Desktop 0.3.0-rc.2 (UI Automation): picking Dark → `ui-theme.preference: dark`
in `cordis.patch.yml`, System → `system`, Light → `light`; arrows / Enter / Escape;
reopening the menu; reloading the page.

## Files

| File | Purpose |
|---|---|
| `client.js` | all logic: block injection, state, clicks, cleanup |
| `index.js` | empty host half (Loader row that carries the client module) |
| `cordis.patch.yml` | inserts the `theme-toggle` row into the profile |
| `package.json` | manifest, `dsh.client.inject` |
| `icon.svg` | package icon (half-disc “contrast”) |
| `docs/preview-*.png` | live screenshots from Desktop |
| `screenshots.json` | screenshot list for storefronts |

## License

MIT
