function createSnowbank() {
  const depths = new Float32Array(96)
  let ridge
  let hasSnow = false
  let width, height, limit

  function resize(w, h) {
    width = w
    height = h
    limit = Math.min(34, h * .045)
    ridge = null
  }

  function settle(flake) {
    if (!width || flake.y < height - limit - 1) return false
    const center = Math.round(flake.x / width * (depths.length - 1))
    const index = Math.max(0, Math.min(depths.length - 1, center))
    if (flake.y < height - limit * depths[index]) return false

    // Снег оседает и рядом с точкой падения. Чем выше сугроб, тем медленнее он растёт.
    hasSnow = true
    const radius = Math.max(3, 90 * depths.length / width)
    for (let i = 0; i < depths.length; i++) {
      const distance = (i - index) / radius
      if (Math.abs(distance) > 1) continue
      const peak = .76 + .14 * Math.sin(i * .29) + .09 * Math.cos(i * .72)
      const weight = (1 - distance ** 2) ** 2
      const deposit = (.08 + flake.size * .007) / 3
      depths[i] += (peak - depths[i]) * weight * deposit
    }
    ridge = null
    return true
  }

  function draw(ctx) {
    if (!hasSnow) return
    if (!ridge) {
      ridge = new Path2D()
      ridge.moveTo(0, height + 1 - limit * depths[0])
      const step = width / (depths.length - 1)
      for (let i = 0; i < depths.length - 1; i++) {
        const y = height + 1 - limit * depths[i]
        const nextY = height + 1 - limit * depths[i + 1]
        ridge.quadraticCurveTo(i * step, y, (i + .5) * step, (y + nextY) / 2)
      }
      ridge.lineTo(width, height + 1 - limit * depths.at(-1))
      ridge.lineTo(width + 2, height + 2)
      ridge.lineTo(-2, height + 2)
    }
    ctx.save()
    ctx.globalAlpha = 1
    const snow = ctx.createLinearGradient(0, height - limit, 0, height)
    snow.addColorStop(0, '#fffffffa')
    snow.addColorStop(.55, '#e1f4fff0')
    snow.addColorStop(1, '#80b9e395')
    ctx.fillStyle = snow
    ctx.fill(ridge)
    ctx.strokeStyle = '#ffffffed'
    ctx.lineWidth = 1.6
    ctx.stroke(ridge)
    ctx.restore()
  }
  return { resize, settle, draw }
}

function drawSpider(ctx, time, width, height) {
  const webWidth = Math.min(width * .35, height * .41, 250)
  const cycle = time % 16
  const progress = Math.min(1, cycle / 5, Math.max(0, (13 - cycle) / 4))
  const drop = .5 - .5 * Math.cos(progress * Math.PI)
  const climbing = cycle > 9 && cycle < 13
  const pull = climbing ? Math.sin(progress * Math.PI) * Math.sin(time * 10) : 0
  const length = webWidth * .12 + drop * Math.min(height * .32, 215) + 1.8 * pull
  const size = Math.min(1, webWidth / 145)

  ctx.save()
  ctx.globalAlpha = 1
  ctx.translate(webWidth * .28, webWidth * .13)
  ctx.rotate(.035 * Math.sin(time * 2.2))
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.lineTo(0, length)
  ctx.strokeStyle = '#29223852'
  ctx.lineWidth = 1.5
  ctx.stroke()
  ctx.strokeStyle = '#f6f1ffc9'
  ctx.lineWidth = .7
  ctx.stroke()

  ctx.translate(0, length)
  ctx.scale(size, size)
  ctx.rotate(.09 * Math.sin(time * 1.4))
  ctx.translate(0, 12)
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'

  // Задние лапки тянутся к нити, передние ощупывают пространство внизу.
  const stride = climbing ? time * 10 : time * 2.8
  const reach = 1.1 + 2.5 * Math.sin(progress * Math.PI)
  for (const side of [-1, 1]) {
    ctx.save()
    ctx.scale(side, 1)
    const bend = reach * Math.sin(stride + side * 1.6)
    const feel = reach * Math.cos(stride * .7 + side)
    drawLeg(ctx, 1, 12, -9, 10 + bend, -19, 3 + bend, -28)
    drawLeg(ctx, 3, 14, -3, 19, -10 + feel, 24 + bend, -12 + feel)
    drawLeg(ctx, 5, 14, 6, 21, 12 - bend, 25 + feel, 19 - bend)
    drawLeg(ctx, 7, 11, 14, 14 + feel, 25, 10 + feel, 33 + bend)
    drawLeg(ctx, 8, 4, 10, 4, 13, 2, 14 + feel * .3)
    ctx.restore()
  }

  const abdomen = ctx.createRadialGradient(-3, -8, .4, 0, -5, 10)
  abdomen.addColorStop(0, '#897367')
  abdomen.addColorStop(.38, '#493a36')
  abdomen.addColorStop(1, '#100e14')
  ctx.fillStyle = abdomen
  ctx.beginPath()
  ctx.ellipse(0, -5, 7.3, 9.2, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = '#cfb59a87'
  ctx.lineWidth = .65
  ctx.stroke()

  for (const side of [-1, 1]) {
    ctx.save()
    ctx.scale(side, 1)
    ctx.fillStyle = '#d7bd93b3'
    ctx.fill(new Path2D('M1 -11 Q6 -10 5 -6 L3 -8 L4 -4 L2 -6 L3 -2 L1 -4 L1 -8 Z'))
    ctx.restore()
  }
  const head = ctx.createRadialGradient(-1, 3, .5, 0, 5, 6)
  head.addColorStop(0, '#59433a')
  head.addColorStop(1, '#110f12')
  ctx.fillStyle = head
  ctx.beginPath()
  ctx.ellipse(0, 5, 4.7, 5.7, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#f1e0c3'
  for (const x of [-2.4, -.85, .85, 2.4]) {
    ctx.beginPath()
    ctx.arc(x, 8 - Math.abs(x) * .32, .42, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.restore()
}

function drawLeg(ctx, base, kneeX, kneeY, ankleX, ankleY, tipX, tipY) {
  ctx.beginPath()
  ctx.moveTo(2, base)
  ctx.lineTo(kneeX, kneeY)
  ctx.lineTo(ankleX, ankleY)
  ctx.lineTo(tipX, tipY)
  ctx.strokeStyle = '#dbc6aa80'
  ctx.lineWidth = 1.95
  ctx.stroke()
  ctx.strokeStyle = '#191418'
  ctx.lineWidth = 1
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(2, base)
  ctx.lineTo(kneeX, kneeY)
  ctx.strokeStyle = '#2c211d'
  ctx.lineWidth = 2.1
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(kneeX, kneeY)
  ctx.lineTo(ankleX, ankleY)
  ctx.lineWidth = 1.45
  ctx.stroke()
  ctx.strokeStyle = '#ac865d'
  ctx.lineWidth = .95
  ctx.setLineDash([1.2, 4.8])
  ctx.stroke()
  ctx.setLineDash([])
}
