;(() => {
  // При установке worker может добавить скрипт одновременно с загрузкой страницы.
  const key = Symbol.for('holidays.initialized')
  if (globalThis[key]) return
  let effect
  let revision = 0
  let retries = 0
  let timer
  let storage

  function retry(error) {
    clearTimeout(timer)
    if (retries < 4) {
      timer = setTimeout(sync, 250 * 2 ** retries++)
      return
    }
    effect?.destroy()
    effect = null
    console.debug('Праздничные эффекты: хранилище недоступно', error)
  }

  async function sync() {
    const request = ++revision
    let saved
    try {
      const local = globalThis.chrome?.storage?.local
      if (!local) return retry('chrome.storage.local')
      if (!storage) {
        local.onChanged.addListener(sync)
        storage = local
      }
      saved = await storage.get()
    } catch (error) {
      if (request === revision) retry(error)
      return
    }
    if (request !== revision) return
    clearTimeout(timer)
    retries = 0

    const settings = getEffectSettings(saved)
    if (!settings.enabled || effect?.theme !== settings.theme) {
      effect?.destroy()
      effect = null
    }
    if (!settings.enabled) return

    if (effect) effect.update(settings)
    else effect = createEffect(settings)
  }

  globalThis[key] = true
  addEventListener('pageshow', event => {
    if (event.persisted) sync()
  })
  sync()
})()
