;(() => {
  // При установке worker может добавить скрипт одновременно с загрузкой страницы.
  const key = Symbol.for('holidays.initialized')
  if (globalThis[key]) return
  let effect
  let revision = 0
  let retries = 0
  let timer
  const runtime = globalThis.chrome?.runtime
  if (!runtime?.id || !runtime.onMessage) return

  function retry(error) {
    clearTimeout(timer)
    if (retries < 4) {
      timer = setTimeout(sync, 250 * 2 ** retries++)
      return
    }
    effect?.destroy()
    effect = null
    console.debug('Праздничные эффекты: настройки недоступны', error)
  }

  async function sync() {
    const request = ++revision
    clearTimeout(timer)
    try {
      const saved = await runtime.sendMessage({ type: 'getSettings' })
      if (request !== revision) return
      if (!saved) return retry('Нет ответа')
      applySettings(saved)
    } catch (error) {
      if (request === revision) retry(error)
    }
  }

  function applySettings(saved) {
    revision++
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

  runtime.onMessage.addListener(message => {
    if (message?.type === 'settingsChanged') applySettings(message.saved)
  })
  globalThis[key] = true
  addEventListener('pageshow', event => {
    if (event.persisted) sync()
  })
  sync()
})()
