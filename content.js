;(() => {
  // При установке worker может добавить скрипт одновременно с загрузкой страницы.
  const key = Symbol.for('holidays.initialized')
  if (globalThis[key]) return
  globalThis[key] = true

  let effect
  let revision = 0

  async function sync() {
    const request = ++revision
    const saved = await chrome.storage.local.get()
    if (request !== revision) return

    const settings = getEffectSettings(saved)
    if (!settings.enabled || effect?.theme !== settings.theme) {
      effect?.destroy()
      effect = null
    }
    if (!settings.enabled) return

    if (effect) effect.update(settings)
    else effect = createEffect(settings)
  }

  chrome.storage.local.onChanged.addListener(sync)
  addEventListener('pageshow', event => {
    if (event.persisted) sync()
  })
  sync()
})()
