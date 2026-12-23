const toggle = document.querySelector('#enabled')
const corners = document.querySelector('#corners')
const accumulate = document.querySelector('#accumulate')
const selector = document.querySelector('#theme')
for (const [id, theme] of Object.entries(holidayThemes())) {
  selector.add(new Option(theme.title, id))
}
const speed = document.querySelector('#speed')
const angle = document.querySelector('#angle')
const amount = document.querySelector('#amount')
const statusText = document.querySelector('[role="status"]')
const hint = statusText.textContent

function showValue(input, text) {
  document.getElementById(input.id + 'Value').value = text
  input.setAttribute('aria-valuetext', text)
}

function showValues() {
  const degrees = angle.valueAsNumber
  let direction = ''
  if (degrees < 0) direction = ' влево'
  if (degrees > 0) direction = ' вправо'

  const density = selector.value === 'winter'
    ? amount.value + '%'
    : amount.valueAsNumber || 'Авто'

  showValue(amount, density)
  showValue(angle, Math.abs(degrees) + '°' + direction)
  showValue(speed, speed.valueAsNumber.toLocaleString('ru-RU') + '×')
}

function setDisabled(disabled) {
  for (const control of [toggle, corners, accumulate, selector, speed, angle, amount]) {
    control.disabled = disabled
  }
}

function render(settings) {
  const { theme, config, enabled } = settings
  selector.value = theme
  document.body.dataset.theme = theme
  document.body.style.setProperty('--accent', config.color || '#124c51')
  document.querySelector('h1 span').textContent = config.icon
  document.querySelector('#effect').textContent = config.name
  toggle.setAttribute('aria-checked', String(enabled))
  toggle.querySelector('output').textContent = enabled ? 'Вкл' : 'Выкл'
  corners.setAttribute('aria-checked', String(settings.corners))
  corners.querySelector('output').textContent = settings.corners ? 'Вкл' : 'Выкл'
  accumulate.setAttribute('aria-checked', String(settings.accumulate))
  accumulate.querySelector('output').textContent = settings.accumulate ? 'Да' : 'Нет'

  document.querySelector('#amountLabel').textContent = config.label
  amount.max = config.max
  amount.step = config.step
  amount.value = settings.amount
  speed.value = settings.speed
  angle.value = settings.angle
  showValues()
}

let revision = 0

async function loadSettings() {
  const request = ++revision
  try {
    const saved = await chrome.storage.local.get()
    if (request !== revision) return
    render(getEffectSettings(saved))
    setDisabled(false)
    statusText.textContent = hint
  } catch {
    statusText.textContent = 'Не удалось прочитать настройки. Откройте меню ещё раз.'
  }
}

async function save(key, value) {
  const reload = key === 'theme' || key === 'enabled' || key === 'snowAccumulation' || key.endsWith('Corners')
  if (reload) setDisabled(true)
  try {
    await chrome.storage.local.set({ [key]: value })
    statusText.textContent = hint
  } catch {
    await loadSettings()
    statusText.textContent = 'Не удалось сохранить настройку. Попробуйте ещё раз.'
  }
}

toggle.addEventListener('click', () => save('enabled', toggle.getAttribute('aria-checked') !== 'true'))
accumulate.addEventListener('click', () => save('snowAccumulation', accumulate.getAttribute('aria-checked') !== 'true'))
corners.addEventListener('click', () => save(selector.value + 'Corners', corners.getAttribute('aria-checked') !== 'true'))
selector.addEventListener('change', () => save('theme', selector.value))

function bindSlider(input, key) {
  input.addEventListener('input', () => {
    showValues()
    save(key(), input.valueAsNumber)
  })
}

bindSlider(speed, () => selector.value + 'Speed')
bindSlider(amount, () => selector.value + 'Amount')
bindSlider(angle, () => 'snowAngle')

chrome.storage.local.onChanged.addListener(changes => {
  if (changes.theme || changes.enabled || changes.snowAccumulation || changes[selector.value + 'Corners']) loadSettings()
})
loadSettings()
