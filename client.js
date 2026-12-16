/**
 * dsh-theme-toggle — client half.
 *
 * DSH 0.3.0-rc.2 has no slot inside the sidebar account menu: `AccountMenu.tsx`
 * builds its rows directly in ui-settings-account, and `settings.launcher` is
 * a single occupant slot. The popup itself is the shared Menu primitive,
 * portaled into `document.body`, and the shell marks its launcher slot with
 * `data-slot="settings.launcher"`. This half watches for that menu to open and
 * prepends the same three appearance choices Settings → Appearance offers
 * (light / dark / system), switching the real preference through
 * `ctx.theme.setTheme`.
 *
 * Anchors used: role="menu", the role="presentation" viewport that holds
 * button[role="menuitem"], aria-haspopup/aria-expanded on the launcher
 * trigger, and the shell's data-slot marker. No hashed class names and no
 * changes to the React tree; if that markup changes, the block simply stops
 * appearing and the stock menu keeps working.
 */
window.__ModuleLoader__.load({
  id: 'dsh-theme-toggle',
  factory() {
    /** Locale namespace of this plugin. */
    const NS = 'dsh-theme-toggle'
    /** Marker of the injected block (the buttons carry their mode separately). */
    const BLOCK_ATTR = 'data-dtt'
    /** Attribute on our own <style> node so disposal removes exactly it. */
    const STYLE_ATTR = 'data-dsh-page'
    /** The shell-owned marker of the account launcher slot. */
    const LAUNCHER = '[data-slot="settings.launcher"]'
    /** The three preferences the native Appearance control offers. */
    const MODES = ['light', 'dark', 'system']

    // Same 16px artwork as ui-primitives' IconLight/Dark/FollowsystemOutlineMedium
    // (medium weight = 1.3px stroke), inlined so the plugin imports no package.
    const ICON = {
      light: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="1.3" aria-hidden="true" focusable="false"><path vector-effect="non-scaling-stroke" d="M8.00007 11.8117C10.1052 11.8117 11.8117 10.1052 11.8117 8.00007C11.8117 5.89499 10.1052 4.18848 8.00007 4.18848C5.89499 4.18848 4.18848 5.89499 4.18848 8.00007C4.18848 10.1052 5.89499 11.8117 8.00007 11.8117Z" stroke="currentColor"></path><path vector-effect="non-scaling-stroke" d="M13.3899 8H15.1499" stroke="currentColor"></path><path vector-effect="non-scaling-stroke" d="M11.8115 11.8115L13.0556 13.0556" stroke="currentColor"></path><path vector-effect="non-scaling-stroke" d="M8 13.3901V15.1501" stroke="currentColor"></path><path vector-effect="non-scaling-stroke" d="M4.18868 11.8115L2.94458 13.0556" stroke="currentColor"></path><path vector-effect="non-scaling-stroke" d="M2.6101 8H0.850098" stroke="currentColor"></path><path vector-effect="non-scaling-stroke" d="M4.18868 4.18856L2.94458 2.94446" stroke="currentColor"></path><path vector-effect="non-scaling-stroke" d="M8 2.6101V0.850098" stroke="currentColor"></path><path vector-effect="non-scaling-stroke" d="M11.8115 4.18856L13.0556 2.94446" stroke="currentColor"></path></svg>',
      dark: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="1.3" aria-hidden="true" focusable="false"><path vector-effect="non-scaling-stroke" d="M14.1127 8.70663C14.2576 8.60602 14.4627 8.71355 14.4386 8.88834C14.2901 9.96567 13.8731 10.9912 13.2229 11.8692C12.479 12.8735 11.4613 13.6421 10.2917 14.0829C9.1222 14.5236 7.85038 14.6179 6.62865 14.3543C5.40692 14.0907 4.28709 13.4805 3.40332 12.5967C2.51955 11.7129 1.90931 10.5931 1.64572 9.37135C1.38212 8.14962 1.47635 6.87779 1.91711 5.70825C2.35787 4.5387 3.12647 3.52103 4.13083 2.77714C5.00878 2.12689 6.03433 1.70994 7.11166 1.5614C7.28645 1.5373 7.39397 1.74238 7.29337 1.88734C6.68703 2.76099 6.37885 3.81241 6.42313 4.88345C6.47392 6.11194 6.98471 7.27645 7.85413 8.14587C8.72355 9.01529 9.88805 9.52608 11.1166 9.57687C12.1876 9.62114 13.239 9.31296 14.1127 8.70663Z" stroke="currentColor"></path></svg>',
      system: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke-width="1.3" aria-hidden="true" focusable="false"><path vector-effect="non-scaling-stroke" d="M13.5 2.5H2.5C1.94772 2.5 1.5 2.94772 1.5 3.5V11.5C1.5 12.0523 1.94772 12.5 2.5 12.5H13.5C14.0523 12.5 14.5 12.0523 14.5 11.5V3.5C14.5 2.94772 14.0523 2.5 13.5 2.5Z" stroke="currentColor"></path><path vector-effect="non-scaling-stroke" d="M5 14.5H11" stroke="currentColor"></path></svg>',
    }

    /** User-facing copy for the three locales the client already ships. */
    const COPY = {
      ru: { appearance: 'Внешний вид', light: 'Светлая тема', dark: 'Тёмная тема', system: 'Системная тема' },
      en: { appearance: 'Appearance', light: 'Light theme', dark: 'Dark theme', system: 'System theme' },
      zh: { appearance: '外观', light: '浅色主题', dark: '深色主题', system: '跟随系统' },
    }

    const CSS = `
.dtt-block {
  flex: none;
  padding: 6px 8px 0;
}
.dtt-group {
  display: flex;
  gap: 6px;
}
.dtt-btn {
  flex: 1 1 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 30px;
  min-width: 0;
  margin: 0;
  padding: 0;
  border: 1px solid transparent;
  border-radius: var(--dsw-radius-sm, 8px);
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  font: inherit;
  cursor: pointer;
}
.dtt-btn:hover {
  background: var(--dsw-alias-interactive-bg-hover);
  color: var(--dsw-alias-label-primary);
}
.dtt-btn[aria-checked="true"] {
  background: var(--dsw-alias-appearance-selected-fill);
  border-color: var(--dsw-alias-appearance-selected-border);
  color: var(--dsw-alias-label-primary);
}
.dtt-btn:focus-visible {
  outline: 2px solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
  outline-offset: -2px;
}
.dtt-btn svg {
  display: block;
  width: 16px;
  height: 16px;
}
.dtt-sep {
  height: 0.5px;
  margin: 6px 8px 3px;
  background: var(--dsw-alias-border-l2);
}
`

    /**
     * Find the row container of the account menu while it is open: the launcher
     * trigger inside the shell's slot anchor reports aria-expanded="true", and
     * the Menu primitive portals its card to document.body with role="menu".
     * @returns the role="presentation" viewport that holds the menuitem rows, or null.
     */
    function accountViewport() {
      const launcher = document.querySelector(LAUNCHER)
      if (launcher === null) return null
      if (launcher.querySelector('button[aria-haspopup="menu"][aria-expanded="true"]') === null) return null
      for (const menu of document.querySelectorAll('[role="menu"]')) {
        if (menu.hasAttribute('aria-hidden')) continue
        for (const child of menu.children) {
          if (child.getAttribute('role') !== 'presentation') continue
          if (child.querySelector('button[role="menuitem"]') === null) continue
          return child
        }
      }
      return null
    }

    /**
     * Build the appearance block: an icon-only radio group of three menu choices
     * plus a hairline that separates it from the stock rows below.
     * @param t - locale lookup bound to this plugin's namespace.
     * @returns the detached block element.
     */
    function buildBlock(t) {
      const block = document.createElement('div')
      block.className = 'dtt-block'
      block.setAttribute(BLOCK_ATTR, 'appearance')
      block.setAttribute('role', 'presentation')

      const group = document.createElement('div')
      group.className = 'dtt-group'
      group.setAttribute('role', 'group')
      group.setAttribute('aria-label', t('appearance'))

      for (const mode of MODES) {
        const button = document.createElement('button')
        button.type = 'button'
        button.className = 'dtt-btn'
        button.setAttribute('role', 'menuitemradio')
        button.setAttribute('aria-checked', 'false')
        button.setAttribute('aria-label', t(mode))
        button.setAttribute('title', t(mode))
        button.setAttribute('data-dtt-mode', mode)
        button.innerHTML = ICON[mode]
        group.appendChild(button)
      }
      block.appendChild(group)

      const separator = document.createElement('div')
      separator.className = 'dtt-sep'
      separator.setAttribute('role', 'separator')
      block.appendChild(separator)
      return block
    }

    return {
      inject: ['theme', 'locale'],

      /**
       * Own the appearance block for the client's lifetime: inject it when the
       * account menu opens, mirror the theme preference, and clean everything up
       * when the plugin unloads.
       * @param ctx - client cordis context.
       */
      apply(ctx) {
        const t = ctx.locale.bind(NS)

        ctx.effect(() => ctx.locale.register(NS, COPY), 'dsh-theme-toggle: locale')

        ctx.effect(() => {
          const style = document.createElement('style')
          style.setAttribute(STYLE_ATTR, 'dsh-theme-toggle')
          style.textContent = CSS
          ;(document.head ?? document.documentElement).append(style)
          return () => { style.remove() }
        }, 'dsh-theme-toggle: appearance styles')

        ctx.effect(() => {
          let block = null
          let scheduled = false
          let disposed = false

          const readPreference = () => {
            const snapshot = ctx.theme.getTheme()
            return snapshot?.preference ?? snapshot?.active?.colorScheme ?? 'light'
          }

          /** Copy the current preference onto the buttons, keeping labels current. */
          const sync = () => {
            if (block === null) return
            const preference = readPreference()
            for (const button of block.querySelectorAll('button[data-dtt-mode]')) {
              const mode = button.getAttribute('data-dtt-mode')
              button.setAttribute('aria-checked', mode === preference ? 'true' : 'false')
              button.setAttribute('aria-label', t(mode))
              button.setAttribute('title', t(mode))
            }
            const group = block.firstElementChild
            if (group !== null) group.setAttribute('aria-label', t('appearance'))
          }

          const onClick = (event) => {
            const button = event.target instanceof Element ? event.target.closest('button[data-dtt-mode]') : null
            if (button === null || block === null || !block.contains(button)) return
            const mode = button.getAttribute('data-dtt-mode')
            if (mode === null || !MODES.includes(mode)) return
            try {
              ctx.theme.setTheme(mode)
            } catch (error) {
              console.warn('[dsh-theme-toggle] could not switch the theme', error)
            }
            sync()
          }

          /** Put the block at the top of the open account menu once, then only sync. */
          const refresh = () => {
            scheduled = false
            if (disposed) return
            if (block !== null && block.isConnected) {
              sync()
              return
            }
            block = null
            const viewport = accountViewport()
            if (viewport === null) return
            block = buildBlock(t)
            block.addEventListener('click', onClick)
            viewport.insertBefore(block, viewport.firstChild)
            sync()
          }

          const schedule = () => {
            if (scheduled || disposed) return
            scheduled = true
            const frame = window.requestAnimationFrame ?? ((run) => window.setTimeout(run, 0))
            frame(() => { refresh() })
          }

          const observer = new MutationObserver(schedule)
          if (document.body !== null) observer.observe(document.body, { childList: true, subtree: true })

          const stopTheme = typeof ctx.on === 'function' ? ctx.on('theme/change', sync) : () => {}
          schedule()

          return () => {
            disposed = true
            observer.disconnect()
            stopTheme()
            if (block !== null) {
              block.removeEventListener('click', onClick)
              block.remove()
              block = null
            }
          }
        }, 'dsh-theme-toggle: appearance control in the account menu')
      },
    }
  },
})
