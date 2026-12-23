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
