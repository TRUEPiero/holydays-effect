function holidayThemes() {
  return {
    winter: { title: 'Новый год', icon: '❄', name: 'Снег', label: 'Густота снега', max: 250, step: 5, initial: 100 },
    halloween: { title: 'Хэллоуин', icon: '🎃', name: 'Летучие мыши', label: 'Количество мышей', max: 50 },
    valentine: { title: 'День святого Валентина', icon: '💗', name: 'Сердечки', label: 'Количество сердечек', max: 120 },
    sakura: { title: 'Сакура', icon: '🌸', name: 'Лепестки', label: 'Количество лепестков', max: 130, auto: 38, color: '#893e65' },
    autumn: { title: 'Осень', icon: '🍂', name: 'Листопад', label: 'Количество листьев', max: 90, auto: 26, color: '#90421e' },
    rain: { title: 'Дождь', icon: '🌧️', name: 'Капли дождя', label: 'Количество капель', max: 400, auto: 145, color: '#34648a' },
    space: { title: 'Космос', icon: '🌌', name: 'Звёзды и метеоры', label: 'Количество звёзд', max: 240, auto: 95, color: '#49337e' }
  }
}

function getEffectSettings(saved) {
  const themes = holidayThemes()
  const theme = Object.hasOwn(themes, saved.theme) ? saved.theme : 'winter'
  const config = themes[theme]

  function readNumber(key, fallback, min, max) {
    const value = saved[key]
    return Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback
  }

  return {
    theme,
    config,
    enabled: saved.enabled === true,
    eventFrequency: ['off', 'normal', 'often'].includes(saved.eventFrequency) ? saved.eventFrequency : 'rare',
    animationMode: ['always', 'eco'].includes(saved.animationMode) ? saved.animationMode : 'auto',
    accumulate: theme === 'winter' && saved.snowAccumulation !== false,
    corners: saved[theme + 'Corners'] !== false,
    speed: readNumber(theme + 'Speed', 1, .25, 3),
    angle: theme === 'rain' ? readNumber('rainAngle', -11, -60, 60) : readNumber('snowAngle', 0, -60, 60),
    amount: Math.round(readNumber(theme + 'Amount', config.initial ?? 0, 0, config.max))
  }
}
