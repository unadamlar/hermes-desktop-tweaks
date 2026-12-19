// Unofficial UI tweaks for Hermes Desktop. Each feature returns its own cleanup.
const heading = '[data-slot="gateway-heading"]'
const group = '[data-slot="gateway-group"]'
const menu = '[data-slot="context-menu-content"]:is([aria-label="Chat actions"],[aria-label="Session actions"])[data-state="open"]'
const archive = '[data-slot="context-menu-item"]:not([data-disabled]):not([aria-disabled="true"]):has(.codicon-archive)'

function stylesheet(css) {
  const style = document.createElement('style')
  style.textContent = css
  document.head.append(style)
  return () => style.remove()
}

function hideLocal() {
  return stylesheet(`${group}:has(${heading}[aria-label="This device"]) { display: none !important; }`)
}

function archiveKey() {
  const cleanup = stylesheet(`${menu} ${archive}::after {
    content: 'A'; margin-inline-start: auto; padding-inline-start: 1rem; color: var(--ui-text-tertiary);
  }`)
  function onKey(event) {
    if (event.key.toLowerCase() !== 'a' || event.defaultPrevented || event.isComposing ||
        event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return
    const target = event.target
    if (!(target instanceof Element) || target.isContentEditable || target.closest('input,textarea,[role="textbox"]')) return
    const item = target.closest(menu)?.querySelector(archive)
    if (!item || item.textContent.trim() !== 'Archive' || !item.getClientRects().length) return
    event.preventDefault()
    event.stopImmediatePropagation()
    if (!event.repeat) item.click()
  }
  window.addEventListener('keydown', onKey, true)
  return () => {
    window.removeEventListener('keydown', onKey, true)
    cleanup()
  }
}

function openChat(machine, event) {
  const name = machine.querySelector(heading)?.ariaLabel
  const agents = [...machine.querySelectorAll('[data-slot="agent-group"]')]
  const agent = agents.find(row => row.ariaCurrent === 'true')
    ?? agents.find(row => row.ariaLabel === `${name} · ${name}`)
    ?? agents[0]
  const button = agent?.querySelector('.portal-agent-new')
  if (!button || button.disabled || button.ariaDisabled === 'true' || button.ariaBusy === 'true') return
  // Use the agent's own action so Hermes handles connection, project and tab routing.
  button.dispatchEvent(new MouseEvent('click', {
    bubbles: true, cancelable: true, ctrlKey: event.ctrlKey, metaKey: event.metaKey
  }))
}

function machinePlus() {
  const marker = '[data-hdt-chat]'
  const add = `${heading} .portal-device-add:not(${marker})`
  const cleanup = stylesheet(`${add}:has(+ ${marker}) { display: none !important; }`)
  function install(original) {
    const machine = original.closest(group)
    if (!machine || original.nextElementSibling?.matches(marker)) return
    // Keep the original tied to React for Shift-click, but don't inherit its tooltip.
    const chat = original.cloneNode(true)
    chat.dataset.hdtChat = ''
    chat.removeAttribute('id')
    chat.removeAttribute('aria-describedby')
    chat.removeAttribute('aria-disabled')
    chat.title = 'New chat · Shift-click for new agent'
    chat.ariaLabel = `New chat on ${machine.querySelector(heading).ariaLabel}`
    chat.disabled = original.disabled || original.ariaDisabled === 'true'
    chat.addEventListener('click', event => {
      if (original.disabled || original.ariaDisabled === 'true') return
      if (event.shiftKey) return original.click()
      // A folded machine unmounts its agent buttons.
      if (machine.dataset.open === 'false') {
        machine.querySelector('.portal-device-caret')?.click()
        requestAnimationFrame(() => { if (chat.isConnected) openChat(machine, event) })
      } else openChat(machine, event)
    })
    original.after(chat)
  }
  document.querySelectorAll(add).forEach(install)
  const observer = new MutationObserver(records => {
    for (const { target, addedNodes, removedNodes, type } of records) {
      if (type === 'attributes' && target.matches(add)) {
        const chat = target.nextElementSibling
        if (chat?.matches(marker)) chat.disabled = target.disabled || target.ariaDisabled === 'true'
      }
      for (const node of removedNodes) {
        if (node.nodeType === 1 && node.matches('.portal-device-add:not([data-hdt-chat])')) {
          target.querySelector(marker)?.remove()
        }
      }
      for (const node of addedNodes) {
        if (node.nodeType !== 1) continue
        if (node.matches(add)) install(node)
        else node.querySelectorAll(add).forEach(install)
      }
    }
  })
  observer.observe(document.body, { childList: true, subtree: true, attributeFilter: ['aria-disabled', 'disabled'] })
  return () => {
    observer.disconnect()
    document.querySelectorAll(marker).forEach(button => button.remove())
    cleanup()
  }
}

export default {
  id: 'hermes-desktop-tweaks',
  name: 'Hermes Desktop Tweaks',
  register(ctx) {
    function toggle(id, label, initial, enable) {
      let stop = ctx.storage.get(id, initial) ? enable() : null
      ctx.register({
        id, area: 'palette',
        data: {
          id: `hermes-desktop-tweaks.${id}`, label: `Desktop Tweaks: ${label}`,
          detail: () => stop ? 'On' : 'Off', detailVariant: 'state',
          run() {
            if (stop) { stop(); stop = null }
            else stop = enable()
            ctx.storage.set(id, Boolean(stop))
          }
        }
      })
      ctx.onDispose(() => stop?.())
    }
    toggle('machine-plus', 'Machine + starts a new chat', true, machinePlus)
    toggle('archive-key', 'A to archive in the chat menu', true, archiveKey)
    toggle('hide-local', 'Hide This device in Agents', false, hideLocal)
  }
}
