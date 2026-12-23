function createSeasonalCorner(theme, side) {
  const canvas = document.createElement('canvas')
  canvas.width = 520
  canvas.height = 360
  canvas.style.cssText = `position:absolute;top:0;${side}:0;width:min(36vw,42vh,260px);height:auto`
  const ctx = canvas.getContext('2d')
  const right = side === 'right'
  ctx.setTransform(right ? -2 : 2, 0, 0, 2, right ? 520 : 0, 0)
  const colors = {
    sakura: '#ff8cb4', autumn: '#f88724',
    rain: '#94bfe1', space: '#8663ff'
  }
  const tint = colors[theme]
  const haze = ctx.createRadialGradient(0,0,0,0,0,190)
  haze.addColorStop(0, tint + '95')
  haze.addColorStop(.55, tint + '34')
  haze.addColorStop(1, tint + '00')
  ctx.fillStyle = haze
  ctx.fillRect(0,0,260,180)
  let seed = right ? 117 : 83
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647

  if (['autumn', 'sakura'].includes(theme)) {
    drawBranch(ctx, theme, random)
  } else if (theme === 'space') {
    for (let i = 0; i < 7; i++) {
      const x = random() * 175
      const y = random() * 95 * (1 - x / 180)
      const glow = ctx.createRadialGradient(x,y,0,x,y,60)
      glow.addColorStop(0, [tint,'#64cdff','#ffa1eb'][i%3] + '68')
      glow.addColorStop(1, tint + '00')
      ctx.fillStyle = glow
      ctx.fillRect(x-60,y-60,120,120)
    }
  } else if (theme === 'rain') {
    for (let i = 0; i < 65; i++) {
      ctx.save()
      const x = random() * 215
      ctx.translate(x, random() * 126 * (1 - x / 216))
      const size = .02 + random() ** 3 * .12
      ctx.scale(size,size * 1.24)
      drawBubble(ctx)
      ctx.restore()
    }
  }
  canvas.style.maskImage = `radial-gradient(ellipse 100% 100% at ${side} top, black 24%, #000b 58%, transparent)`
  return canvas
}

function drawBranch(ctx, theme, random) {
  ctx.strokeStyle = '#623c39'
  ctx.lineWidth = 3
  ctx.stroke(new Path2D('M0 10 Q68 45 179 6 L249 11 M9 15 Q45 65 15 150 M87 26 Q112 58 143 66'))
  for (let i = 0; i < 28; i++) {
    ctx.save()
    const t = random()
    if (i < 16) ctx.translate(190*t, 11+15*Math.sin(t*Math.PI))
    else if (i < 24) ctx.translate(10+16*Math.sin(t*Math.PI), 17+126*t)
    else ctx.translate(90+52*t, 29+38*t)
    ctx.rotate(random() * Math.PI)
    const scale = .26 + random() * .28
    ctx.scale(scale,scale)
    if (theme === 'sakura') {
      for (let j = 0; j < 5; j++) {
        ctx.rotate(Math.PI * .4)
        ctx.save()
        ctx.scale(.55,.55)
        ctx.translate(0,-29)
        drawPetal(ctx, i)
        ctx.restore()
      }
      ctx.fillStyle = '#f9ba3a'
      ctx.beginPath()
      ctx.arc(0,0,6,0,Math.PI*2)
      ctx.fill()
    } else {
      drawLeaf(ctx, i)
    }
    ctx.restore()
  }
}
