function seasonalCount(config, area) {
  const factor = Math.min(1.65, Math.max(.45, area / 1200000))
  return Math.max(1, Math.round(config.auto * factor))
}

function createSeasonalParticle(theme, index, width, height) {
  const size = Math.random()
  const variant = Math.floor(Math.random() * 6)
  return {
    x: Math.random() * width,
    y: Math.random() * height,
    phase: Math.random() * Math.PI * 2,
    frequency: .7 + Math.random(),
    depth: size,
    variant,
    meteor: theme === 'space' && index % 40 === 12,
    age: Math.random()
  }
}

function drawSeasonal(ctx, theme, sprites, p, dt, wind, width, height) {
  const sway = Math.sin(p.phase)
  const depth = p.depth
  let size = 14 + depth * 22
  let rotation = .85 * sway
  let scaleX = 1
  let alpha = .5 + depth * .44

  switch (theme) {
    case 'space':
      if (p.meteor) {
        drawMeteor(ctx, p, dt, width, height)
        return
      }
      size = 5 + depth * 17
      alpha = .65 + .32 * sway
      p.x += dt * (2 + 5 * depth)
      rotation = p.phase * .1
      break
    case 'rain':
      size = 17 + 32 * depth
      rotation = .19
      p.y += dt * (235 + 360 * depth)
      p.x -= dt * (235 + 360 * depth) * Math.tan(rotation)
      break
    case 'sakura':
    case 'autumn':
      p.x += dt * (wind + 10 + 22 * sway)
      p.y += dt * (19 + 32 * depth + 6 * Math.cos(p.phase))
      rotation += p.phase * .64
      scaleX = .66 + .34 * Math.sin(p.phase * 1.6)
      if (theme === 'sakura') size *= .8
  }
  wrapParticle(p, width, height, size / 2)
  ctx.save()
  ctx.globalAlpha = alpha
  ctx.translate(p.x, p.y)
  ctx.rotate(rotation)
  ctx.scale(scaleX, 1)
  ctx.drawImage(sprites[p.variant], -size / 2, -size / 2, size, size)
  ctx.restore()
}

function wrapParticle(p, width, height, margin) {
  if (p.x < -margin) p.x = width + margin
  if (p.x > width + margin) p.x = -margin
  if (p.y < -margin) p.y = height + margin
  if (p.y > height + margin) p.y = -margin
}

function drawMeteor(ctx, p, dt, width, height) {
  p.age += dt / (5 + p.depth * 3)
  if (p.age >= 1) {
    p.age = 0
    p.x = Math.random() * width
    p.y = Math.random() * height
  }
  const progress = p.age * 6
  if (progress >= 1) return
  const x = p.x + 180 - progress * 360
  const y = p.y * .6 + progress * 155
  const tail = ctx.createLinearGradient(x, y, x + 110, y - 47)
  tail.addColorStop(0, '#fff')
  tail.addColorStop(.2, '#91caff')
  tail.addColorStop(1, '#ac99ff00')
  ctx.save()
  ctx.globalAlpha = Math.sin(progress * Math.PI)
  ctx.strokeStyle = tail
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(x, y)
  ctx.lineTo(x + 110, y - 47)
  ctx.stroke()
  ctx.restore()
}

function createSeasonalSprites(theme) {
  const paints = {
    sakura: drawPetal,
    autumn: drawLeaf,
    rain: drawDrop,
    space: drawStar
  }
  return Array.from({ length: 6 }, (_, index) => {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 80
    const ctx = canvas.getContext('2d')
    ctx.translate(40, 40)
    paints[theme](ctx, index)
    return canvas
  })
}

function drawPetal(ctx, index) {
  const pink = ctx.createLinearGradient(-18, -24, 10, 28)
  pink.addColorStop(0, '#fff3fa')
  pink.addColorStop(.58, index % 2 ? '#ffc0da' : '#ff9fc6')
  pink.addColorStop(1, '#e44a8d')
  ctx.fillStyle = pink
  const petal = new Path2D('M0 32 C-31 6 -28 -34 -6 -31 L0 -22 L6 -31 C29 -33 29 5 0 32')
  ctx.fill(petal)
  ctx.strokeStyle = '#db598779'
  ctx.stroke(petal)
  ctx.strokeStyle = '#fff9'
  ctx.stroke(new Path2D('M0 25 Q8 0 5 -14'))
}

function drawLeaf(ctx, index) {
  const gradient = ctx.createLinearGradient(-24, -23, 18, 30)
  gradient.addColorStop(0, ['#ffe174','#ffad47','#ef6541'][index % 3])
  gradient.addColorStop(1, ['#e67312','#a8331d','#872133'][index % 3])
  ctx.fillStyle = gradient
  ctx.fill(new Path2D('M0 -36 L8 -17 L20 -23 L16 -8 L31 -12 L26 0 L34 4 L11 17 L15 24 L0 21 L-16 25 L-12 17 L-33 5 L-26 0 L-31 -13 L-16 -8 L-21 -23 L-7 -17Z'))
  ctx.lineWidth = 2
  ctx.strokeStyle = '#883014ad'
  ctx.stroke(new Path2D('M2 36 L0 -26 M0 13 L23 -5 M0 13 L-24 -6 M0 0 L14 -15 M0 0 L-14 -15'))
}

function drawDrop(ctx) {
  const water = ctx.createLinearGradient(0,-38,0,35)
  water.addColorStop(0, '#92caf000')
  water.addColorStop(.8, '#5eafedcc')
  water.addColorStop(1, '#cbf4ff')
  ctx.fillStyle = water
  ctx.fill(new Path2D('M0 -40 Q-6 33 0 38 Q6 33 0 -40'))
}

function drawStar(ctx, index) {
  const glow = ctx.createRadialGradient(0,0,1,0,0,38)
  glow.addColorStop(0, '#fff')
  glow.addColorStop(.3, index % 2 ? '#8edbffbe' : '#cfacffad')
  glow.addColorStop(1, '#967aff00')
  ctx.fillStyle = glow
  ctx.fillRect(-40,-40,80,80)
  ctx.fillStyle = '#fffde9'
  ctx.fill(new Path2D('M0 -30 Q2 -2 23 0 Q2 2 0 30 Q-2 2 -23 0 Q-2 -2 0 -30'))
}

function drawBubble(ctx) {
  const rim = ctx.createRadialGradient(-4,-6,9,0,0,34)
  rim.addColorStop(0,'#befaff08')
  rim.addColorStop(.75,'#51b7ff42')
  rim.addColorStop(.92,'#93edf8be')
  rim.addColorStop(1,'#4c9ad8')
  ctx.fillStyle = rim
  ctx.beginPath()
  ctx.arc(0,0,34,0,Math.PI*2)
  ctx.fill()
  ctx.lineCap = 'round'
  ctx.lineWidth = 5
  ctx.strokeStyle = '#ffffffdf'
  ctx.stroke(new Path2D('M-25 -9 Q-22 -21 -9 -25'))
  ctx.strokeStyle = '#ffc9efaa'
  ctx.stroke(new Path2D('M7 27 Q20 25 24 15'))
}
