// Вкладки получают настройки через сообщения, даже если у них нет доступа к storage.
chrome.runtime.onMessage.addListener((message, sender, respond) => {
  if (message?.type !== 'getSettings' || sender.id !== chrome.runtime.id) return
  chrome.storage.local.get().then(respond, () => respond(null))
  return true
})

let revision = 0
chrome.storage.onChanged.addListener(async (_, area) => {
  if (area !== 'local') return
  const request = ++revision
  const [script] = chrome.runtime.getManifest().content_scripts
  const [saved, tabs] = await Promise.all([
    chrome.storage.local.get(),
    chrome.tabs.query({ url: script.matches })
  ])
  if (request !== revision) return

  for (const tab of tabs) {
    if (tab.discarded) continue
    // У закрытых и служебных вкладок нет получателя.
    chrome.tabs.sendMessage(tab.id, { type: 'settingsChanged', saved }).catch(() => {})
  }
})

// Вкладки, открытые до установки, не получают content scripts до перезагрузки.
chrome.runtime.onInstalled.addListener(async () => {
  const [script] = chrome.runtime.getManifest().content_scripts
  const tabs = await chrome.tabs.query({ url: script.matches })

  for (const tab of tabs) {
    if (tab.discarded) continue
    chrome.scripting.executeScript({ target: { tabId: tab.id }, files: script.js })
      .catch(error => console.debug('Не удалось подключить эффекты', tab.id, error.message))
  }
})
