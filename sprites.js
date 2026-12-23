function createSprites(theme) {
  const draw = { winter: drawSnowflake, halloween: drawBat, valentine: drawHeart }[theme]
  const count = theme === 'halloween' ? 11 : 3

  return Array.from({ length: count }, (_, index) => {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 64
    const ctx = canvas.getContext('2d')
    ctx.translate(32, 32)
    draw(ctx, index)
    return canvas
  })
}

function drawBat(ctx, frame) {
  const tip = -20 + frame * 3.6
  ctx.fillStyle = '#281733'
  ctx.strokeStyle = '#ffae58'
  ctx.lineWidth = 1.6
  ctx.lineJoin = 'round'
  ctx.beginPath()
  for (const sign of [1, -1]) {
    ctx.moveTo(0, -4)
    ctx.lineTo(sign * 5, -10)
    ctx.lineTo(sign * 5, -2)
    ctx.quadraticCurveTo(sign * 15, tip - 5, sign * 30, tip)
    ctx.quadraticCurveTo(sign * 23, tip + 5, sign * 24, tip + 13)
    ctx.quadraticCurveTo(sign * 17, tip + 9, sign * 14, tip * .45 + 11)
    ctx.quadraticCurveTo(sign * 7, 4, 0, 15)
  }
  ctx.stroke()
  ctx.fill()
  ctx.fillStyle = '#ffcc65'
  for (const x of [-4, 1]) ctx.fillRect(x, 0, 3, 3)
}

function drawHeart(ctx, color) {
  const shape = new Path2D('M0 26 C-7 21 -28 6 -28 -9 C-28 -26 -9 -30 0 -15 C9 -30 28 -26 28 -9 C28 6 7 21 0 26Z')
  const pink = ctx.createRadialGradient(-7, -11, 2, 0, 0, 29)
  pink.addColorStop(0, ['#ffa4b5', '#ffe1b9', '#ffc2e4'][color])
  pink.addColorStop(.61, ['#ff4169', '#ff9677', '#ff73a9'][color])
  pink.addColorStop(.9, ['#bf154b', '#e85452', '#ce286c'][color])
  pink.addColorStop(1, '#ffbbca')
  ctx.fillStyle = pink
  ctx.fill(shape)
  ctx.strokeStyle = '#ffe4dca8'
  ctx.lineWidth = 1.4
  ctx.stroke(shape)
  ctx.fillStyle = '#fff7eee0'
  ctx.fill(new Path2D('M-24 -8 Q-22 -22 -12 -19 Q-9 -17 -15 -15 Q-19 -14 -21 -8 Q-23 -5 -24 -8'))
  ctx.fillStyle = '#fff6f585'
  ctx.fill(new Path2D('M7 -15 Q15 -25 22 -15 Q15 -18 7 -12Z'))
}

function drawSnowflake(ctx, kind) {
  if (kind === 0) {
    const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 32)
    glow.addColorStop(0, '#d2ebff')
    glow.addColorStop(.32, '#cdeaffed')
    glow.addColorStop(.55, '#b8dfffaa')
    glow.addColorStop(.72, '#91c5ef50')
    glow.addColorStop(1, '#82b9ea00')
    ctx.fillStyle = glow
    ctx.fillRect(-32, -32, 64, 64)
    return
  }

  ctx.lineCap = 'round'
  ctx.beginPath()
  for (let arm = 0; arm < 6; arm++) {
    ctx.moveTo(0, 0)
    ctx.lineTo(0, -26)
    for (const y of kind === 1 ? [14] : [9, 18]) {
      ctx.moveTo(-7, -y - 6)
      ctx.lineTo(0, -y)
      ctx.lineTo(7, -y - 6)
    }
    ctx.rotate(Math.PI / 3)
  }
  ctx.lineWidth = 7
  ctx.strokeStyle = '#639fd58a'
  ctx.stroke()
  ctx.lineWidth = 4
  ctx.strokeStyle = '#d9efff'
  ctx.stroke()
}
