function createFlyby(theme, frequency, sprites) {
  if (frequency === 'off') return null
  const winter = theme === 'winter'
  const interval = { rare: 90, normal: 45, often: 15 }[frequency]
  const durations = {
    winter: [10, 14], halloween: [6, 9], valentine: [4, 6],
    sakura: [8, 11], autumn: [5, 7], rain: [1.8, 2.6], space: [6, 8]
  }
  const random = (min, max) => min + Math.random() * (max - min)
  const drawSleigh = winter ? createSleigh() : null
  let elapsed = -random(25, 55) * interval / 90
  let duration = 0
  let direction, altitude, startX

  return function advance(ctx, seconds, width, height) {
    elapsed += seconds
    if (elapsed < 0) return
    if (!duration) {
      direction = Math.random() < .5 ? 1 : -1
      altitude = winter ? random(.12, .32) : random(.42, .82)
      startX = random(.22, .78)
      duration = random(...durations[theme])
    }

    const progress = elapsed / duration
    if (progress >= 1) {
      elapsed = -random(interval, interval * 2)
      duration = 0
      return
    }

    const fade = Math.min(1, progress * 5, (1 - progress) * 5)
    ctx.save()
    ctx.globalAlpha = fade * .56
    if (direction === -1) {
      ctx.translate(width, 0)
      ctx.scale(-1, 1)
    }
    if (winter) {
      ctx.globalAlpha = fade * .48
      const x = progress * (width + 120) - 60
      const y = height * altitude - Math.sin(progress * Math.PI) * Math.min(36, height * .06)
      ctx.translate(x, y)
      const scale = Math.min(.82, width / 470)
      ctx.scale(scale, scale)
      ctx.rotate(-.08 * Math.cos(progress * Math.PI))
      drawSleigh(ctx, elapsed)
    } else if (theme === 'halloween') {
      ctx.globalAlpha = fade * .34
      const drift = Math.min(width * .32, 235) * (progress - .5)
      const rise = Math.min(height * .24, 155) * progress
      ctx.translate(width * startX + drift, height * altitude - rise + 6 * Math.sin(elapsed * 2))
      ctx.rotate(.1 * Math.sin(elapsed * 1.8))
      drawGhost(ctx, elapsed)
    } else if (theme === 'rain') {
      drawLightning(ctx, width, height, progress)
    } else if (theme === 'autumn') {
      ctx.translate(width * startX + (progress - .5) * 120, height * altitude - progress * 80)
      drawWhirlwind(ctx, sprites, progress)
    } else if (theme === 'space') {
      const travel = Math.min(width * .32, 360)
      const rise = Math.min(travel * .32, height * .2)
      const centerX = width * startX
      ctx.translate(centerX + travel * (progress - .5), height * altitude - rise * (progress - .5))
      drawSatellite(ctx, progress)
    } else {
      ctx.translate(progress * (width + 100) - 50, height * startX)
      if (theme === 'valentine') drawCupidArrow(ctx, sprites, progress)
      if (theme === 'sakura') drawButterfly(ctx, sprites, elapsed)
    }
    ctx.restore()
  }
}

function drawCupidArrow(ctx, hearts, progress) {
  ctx.translate(0, -35 * Math.sin(progress * Math.PI))
  ctx.rotate(-.16 * Math.cos(progress * Math.PI))
  ctx.lineWidth = 2
  ctx.strokeStyle = '#d59951'
  ctx.stroke(new Path2D('M-28 0 H23'))
  ctx.fillStyle = '#ec6085'
  ctx.fill(new Path2D('M-20 0 L-29 -6 H-36 L-28 0 L-36 6 H-29Z'))
  ctx.save()
  ctx.translate(25, 0)
  ctx.rotate(-Math.PI / 2)
  ctx.drawImage(hearts[0], -11, -11, 22, 22)
  ctx.restore()

  const opacity = ctx.globalAlpha
  for (let i = 0; i < 7; i++) {
    const age = (i + (progress * 32) % 1) / 7
    const size = 14 - 9 * age
    ctx.globalAlpha = opacity * (1 - age)
    ctx.drawImage(hearts[i % 3], -45 - age * 120, -6 + age * 17 * Math.sin(age * 10), size, size)
  }
}

function drawButterfly(ctx, petals, time) {
  ctx.translate(0, 24 * Math.sin(time * 1.5) + 7 * Math.sin(time * 3))
  for (let i = 0; i < 5; i++) {
    const age = (time * .45 + i / 5) % 1
    ctx.save()
    ctx.globalAlpha *= Math.sin(age * Math.PI)
    ctx.translate(-18 - age * 90, 45 * age - 26 * Math.sin(age * 5 + i))
    ctx.rotate(age * 6 + i)
    ctx.drawImage(petals[i], -9, -9, 18, 18)
    ctx.restore()
  }
  ctx.rotate(Math.PI / 2 + .22 * Math.cos(time * 1.5))
  const wing = new Path2D('M0 0 C-22 -32 -28 -6 -12 1 C-21 17 -6 21 0 5Z')
  const spread = .23 + .77 * Math.abs(Math.cos(time * 10))
  for (const side of [-1, 1]) {
    ctx.save()
    ctx.scale(spread * side, 1)
    const color = ctx.createLinearGradient(-18, -12, 0, 6)
    color.addColorStop(0, '#fff0f8')
    color.addColorStop(.58, '#ce95dc')
    color.addColorStop(1, '#8353a6')
    ctx.fillStyle = color
    ctx.strokeStyle = '#573653'
    ctx.fill(wing)
    ctx.stroke(wing)
    ctx.restore()
  }
  ctx.strokeStyle = '#492c47'
  ctx.lineWidth = 1.6
  ctx.stroke(new Path2D('M0 9 V-7 L-4 -12 M0 -7 L4 -12'))
}

function drawWhirlwind(ctx, leaves, progress) {
  const radius = 72 * Math.sin(progress * Math.PI)
  for (let i = 0; i < 13; i++) {
    const level = i / 13
    const phase = progress * (12 + 6 * level) + i * 2.4
    const x = radius * (.26 + level) * Math.cos(phase)
    const y = 52 - level * 126 + radius * .2 * Math.sin(phase)
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(phase * .8)
    ctx.scale(.68 + .3 * Math.sin(phase), 1)
    ctx.drawImage(leaves[i % leaves.length], -13, -13, 26, 26)
    ctx.restore()
  }
}

function drawLightning(ctx, width, height, progress) {
  const scale = Math.min(1, width / 720, height / 420)
  ctx.scale(scale, scale)
  ctx.translate(93, 18)
  ctx.globalAlpha *= Math.sin(progress * Math.PI) ** 2
  const light = ctx.createRadialGradient(0, 15, 0, 0, 15, 105)
  light.addColorStop(0, '#eef7ff')
  light.addColorStop(.45, '#a7bcff99')
  light.addColorStop(1, '#939dff00')
  ctx.fillStyle = light
  ctx.fillRect(-105, -90, 210, 210)
  ctx.shadowBlur = 6
  ctx.shadowColor = '#6973ed'
  ctx.strokeStyle = '#f6ffff'
  ctx.lineWidth = 1.5
  ctx.stroke(new Path2D('M0 0 L-6 14 L-2 17 L-19 34 L-8 32 L-14 45 L-10 48 L-27 74'))
  ctx.lineWidth = .7
  ctx.stroke(new Path2D('M-13 28 L-25 30 L-28 38 L-40 44 M-11 39 L1 46 L3 55'))
}

function drawSatellite(ctx, progress) {
  ctx.rotate(-.65 + progress * .54)
  ctx.fillStyle = '#93a7c7'
  ctx.fillRect(-12, -1, 24, 2)

  const panel = ctx.createLinearGradient(0, -6, 0, 6)
  panel.addColorStop(0, '#719fee')
  panel.addColorStop(1, '#293c84')
  ctx.lineWidth = .7
  for (const x of [-29, 10]) {
    ctx.fillStyle = panel
    ctx.fillRect(x, -6, 19, 12)
    ctx.strokeStyle = '#a4d5ff'
    ctx.strokeRect(x, -6, 19, 12)
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x + 19, 0)
    for (let i = 1; i < 4; i++) {
      ctx.moveTo(x + i * 4.75, -6)
      ctx.lineTo(x + i * 4.75, 6)
    }
    ctx.stroke()
  }

  const hull = ctx.createLinearGradient(-6, 0, 6, 0)
  hull.addColorStop(0, '#8e6740')
  hull.addColorStop(.4, '#ffe2a1')
  hull.addColorStop(1, '#bf843e')
  ctx.fillStyle = hull
  ctx.fillRect(-6, -8, 12, 16)
  ctx.fillStyle = '#b7cde4'
  ctx.fillRect(-6, 6, 12, 3)
  ctx.fillRect(-1, -12, 2, 5)
  ctx.rotate(.4)
  ctx.fill(new Path2D('M-11 -15 Q-5 -3 4 -15Z'))
  ctx.stroke(new Path2D('M-4 -11 L-4 -19'))

  const glint = Math.max(0, 1 - Math.abs(progress - .54) * 16)
  if (!glint) return
  ctx.rotate(-.4)
  ctx.translate(24, -5)
  ctx.scale(glint, glint)
  ctx.globalAlpha *= glint
  ctx.fillStyle = '#fff'
  ctx.shadowColor = '#acdcff'
  ctx.shadowBlur = 7
  ctx.fill(new Path2D('M0 -9 L1 -1 L8 0 L1 1 L0 9 L-1 1 L-8 0 L-1 -1Z'))
}

function createSleigh() {
  const sleigh = new Path2D('M-65 -6 Q-55 -4 -53 0 L-33 0 Q-29 1 -27 -5 Q-23 3 -32 8 L-55 8 Q-61 7 -65 -6')
  const runner = new Path2D('M-61 12 H-33 Q-24 12 -23 6 M-54 8 L-51 12 M-35 8 L-33 12')
  const driver = new Path2D('M-57 0 Q-59 -11 -50 -8 Q-48 -15 -43 -10 L-40 -6 L-42 -4 L-35 -1 L-38 1 Z')
  const deer = new Path2D('M-10 -2 L-14 -5 L-12 0 Q-11 5 -4 4 L5 3 Q9 2 10 -6 L15 -7 L12 -10 L8 -10 L5 -12 L6 -8 L3 -3 Q-4 -5 -10 -2')
  const antlers = new Path2D('M10 -10 Q6 -13 7 -18 M7 -14 L3 -16 M10 -10 L13 -16 M12 -14 L15 -15')
  return function draw(ctx, time) {
    ctx.fillStyle = '#687c98'
    ctx.strokeStyle = '#d8eaff'
    ctx.lineJoin = ctx.lineCap = 'round'
    ctx.lineWidth = 1.5
    ctx.stroke(sleigh)
    ctx.fill(sleigh)
    ctx.fill(driver)
    ctx.strokeStyle = '#91a5bd'
    ctx.lineWidth = 1.8
    ctx.stroke(runner)

    let previousX = -34
    let previousY = -2
    for (let i = 0; i < 3; i++) {
      const stride = time * 6 - i * .8
      const x = -9 + i * 31
      const y = 1.6 * Math.sin(stride) - i * 2
      ctx.beginPath()
      ctx.moveTo(previousX, previousY)
      ctx.quadraticCurveTo(x - 12, y + 6, x + 5, y)
      ctx.lineWidth = .95
      ctx.strokeStyle = '#98abc2'
      ctx.stroke()
      previousX = x + 5
      previousY = y

      ctx.save()
      ctx.translate(x, y)
      ctx.strokeStyle = '#d8eaff'
      ctx.stroke(deer)
      ctx.fill(deer)
      ctx.strokeStyle = '#879db6'
      ctx.lineWidth = 1.5
      ctx.stroke(antlers)
      for (const side of [-1, 1]) {
        const kick = side * Math.cos(stride)
        ctx.beginPath()
        ctx.moveTo(-8, 2)
        ctx.lineTo(-8 - kick * 4, 6)
        ctx.lineTo(-13 - kick * 5, 10 - kick * 2)
        ctx.moveTo(5, 2)
        ctx.lineTo(9 + kick * 3, 5)
        ctx.lineTo(10 + kick * 6, 9 - kick * 3)
        ctx.stroke()
      }
      ctx.restore()
    }
  }
}

function drawGhost(ctx, time) {
  const wave = 3 * Math.sin(time * 3)
  const mist = ctx.createLinearGradient(0, -16, 0, 18)
  mist.addColorStop(0, '#f4efff')
  mist.addColorStop(.65, '#b8aed9')
  mist.addColorStop(1, '#a99bc900')
  ctx.fillStyle = mist
  ctx.strokeStyle = '#77669eaa'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(-12, 0)
  ctx.bezierCurveTo(-11, -21, 12, -21, 12, 0)
  ctx.quadraticCurveTo(12, 9, 8 + wave, 15)
  ctx.quadraticCurveTo(4, 6, -2 + wave, 16)
  ctx.quadraticCurveTo(-5, 9, -17 + wave, 15)
  ctx.quadraticCurveTo(-13, 9, -12, 0)
  ctx.fill()
  ctx.stroke()
  ctx.fillStyle = '#54476f'
  for (const x of [-3, 5]) {
    ctx.beginPath()
    ctx.ellipse(x, -4, 1.6, 2.8, 0, 0, Math.PI * 2)
    ctx.fill()
  }
}
