function createSeasonalCorner(theme, side) {
  if (theme === 'sakura' || theme === 'autumn') return createBranch(theme, side)

  const canvas = document.createElement('canvas')
  canvas.width = 520
  canvas.height = 360
  canvas.style.cssText = `position:absolute;top:0;${side}:0;width:min(36vw,42vh,260px);height:auto`
  const ctx = canvas.getContext('2d')
  const right = side === 'right'
  ctx.setTransform(right ? -2 : 2, 0, 0, 2, right ? 520 : 0, 0)
  const tint = theme === 'rain' ? '#94bfe1' : '#8663ff'
  const haze = ctx.createRadialGradient(0,0,0,0,0,190)
  haze.addColorStop(0, tint + '95')
  haze.addColorStop(.55, tint + '34')
  haze.addColorStop(1, tint + '00')
  ctx.fillStyle = haze
  ctx.fillRect(0,0,260,180)
  let seed = right ? 117 : 83
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647

  if (theme === 'space') {
    for (let i = 0; i < 7; i++) {
      const x = random() * 175
      const y = random() * 95 * (1 - x / 180)
      const glow = ctx.createRadialGradient(x,y,0,x,y,60)
      glow.addColorStop(0, [tint,'#64cdff','#ffa1eb'][i%3] + '68')
      glow.addColorStop(1, tint + '00')
      ctx.fillStyle = glow
      ctx.fillRect(x-60,y-60,120,120)
    }
  } else {
    drawClouds(ctx, random)
  }
  canvas.style.maskImage = `radial-gradient(ellipse 100% 100% at ${side} top, black 24%, #000b 58%, transparent)`
  return canvas
}

function createBranch(theme, side) {
  const branch = document.createElement('div')
  const autumn = theme === 'autumn'
  const edge = autumn ? 'bottom' : 'top'
  const image = chrome.runtime.getURL('assets/branches.png')
  branch.style.cssText = `
    position: absolute;
    top: 0;
    ${side}: 0;
    width: min(36vw, 40vh, 224px);
    aspect-ratio: 1.24;
    background: url("${image}") ${side} ${edge} / 200% 234% no-repeat;
    transform: scaleY(${autumn ? -1 : 1});
    opacity: .84;
    mask-image: radial-gradient(ellipse 104% 105% at ${side} ${edge}, black 38%, #000c 73%, transparent);
  `
  return branch
}

function drawClouds(ctx, random) {
  // Несколько слоёв разной плотности. Рисуем только при создании угла.
  function mist(x, y, width, height, color) {
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(width, height)
    const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 1)
    glow.addColorStop(0, color + 'b0')
    glow.addColorStop(.55, color + '65')
    glow.addColorStop(1, color + '00')
    ctx.fillStyle = glow
    ctx.fillRect(-1, -1, 2, 2)
    ctx.restore()
  }

  mist(48, 14, 215, 83, '#6888aa')
  mist(3, 60, 69, 111, '#8aabc8')
  for (let layer = 0; layer < 3; layer++) {
    const base = 54 - layer * 24
    for (let x = -15; x < 264; x += 16 + random() * 18) {
      const y = base - x * .19 + 24 * random()
      const radius = (27 + random() * 40) * (1 - x / 535)
      mist(x, y, radius * 1.12, radius * .93, '#c3d8e9')
      mist(x, y - 14, radius * 1.32, radius, '#455f80')
    }
  }
  ctx.globalAlpha = .38
  for (let i = 0; i < 38; i++) {
    const x = random() * 220
    mist(x, random() * 82 - x * .16, 16 + random() * 32, 11 + random() * 21, '#d6eaff')
  }
}
