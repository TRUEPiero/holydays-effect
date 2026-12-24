function createOverlay(theme, seasonal) {
  const host = document.createElement('div')
  host.style.cssText = `
    all: initial !important;
    position: fixed !important;
    inset: 0 !important;
    z-index: 2147483647 !important;
    pointer-events: none !important;
    overflow: hidden !important;
  `
  const root = host.attachShadow({ mode: 'closed' })
  const canvas = document.createElement('canvas')
  root.append(canvas)
  const corners = document.createElement('div')
  root.append(corners)

  for (const side of ['left', 'right']) {
    if (seasonal) {
      corners.append(createSeasonalCorner(theme, side))
      continue
    }
    const corner = document.createElement('div')
    corner.style.cssText = `position:absolute;top:0;${side}:0;width:min(35vw,41vh,250px);aspect-ratio:250/190`
    const origin = `ellipse 100% 100% at ${side} top`
    if (theme === 'valentine') {
      const colors = side === 'right' ? '#ffad87c4, #ff86a779' : '#ff749abf, #ffaf8985'
      corner.style.background = `radial-gradient(${origin}, ${colors} 40%, #ffb1b637 75%, #ffbad200)`
    } else if (theme === 'halloween') {
      const offset = side === 'right' ? '88%' : '12%'
      corner.style.background = `url("${chrome.runtime.getURL('assets/corners.png')}") ${offset} 89% / 252% 248% no-repeat`
      corner.style.transform = 'scaleY(-1)'
      corner.style.maskImage = `radial-gradient(ellipse 100% 100% at ${side} bottom, #0009, #000e 38%, black 70%, transparent)`
    } else {
      corner.style.background = `
        radial-gradient(${origin}, #228dff99, #43adff66 33%, #66cdff21 68%, #99e4ff00),
        url("${chrome.runtime.getURL('assets/ice.png')}") ${side} top / 220% 135% no-repeat`
    }
    if (theme !== 'halloween') {
      // Два градиента вытягивают свечение вдоль краёв окна.
      corner.style.width = 'min(41vw, 56vh, 336px)'
      corner.style.maskImage = ['100% 32%', '30% 100%'].map(size =>
        `radial-gradient(ellipse ${size} at ${side} top, #000 4%, #000b 38%, #0003 75%, transparent)`
      ).join(',')
      corner.style.opacity = theme === 'valentine' ? '.95' : '.68'
    }
    corners.append(corner)
  }
  document.documentElement.append(host)
  return { host, canvas, corners }
}

function particleCount({ theme, amount, config }, area) {
  // У снега количество задано в процентах. Для остальных тем ноль означает «Авто».
  if (theme === 'winter') return Math.round(Math.min(260, 32 + area / 7900) * amount / 100)
  if (amount > 0) return amount
  if (config.auto) return seasonalCount(config, area)
  if (theme === 'halloween') return Math.min(24, Math.round(4 + area / 105000))
  return Math.min(64, Math.round(10 + area / 35000))
}

function createEffect(settings) {
  const { theme } = settings
  const seasonal = settings.config.auto !== undefined
  const { host, canvas, corners } = createOverlay(theme, seasonal)
  corners.hidden = !settings.corners
  const ctx = canvas.getContext('2d')
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const sprites = seasonal ? createSeasonalSprites(theme) : createSprites(theme)
  const particles = []
  let flyby = createFlyby(theme, settings.eventFrequency, sprites)
  let snowbank = settings.accumulate ? createSnowbank() : null
  const random = (min, max) => min + Math.random() * (max - min)

  let frame, last, width, height, scale
  let time = 0
  let slope = Math.tan(settings.angle * Math.PI / 180)

  function createParticle() {
    if (seasonal) return createSeasonalParticle(theme, particles.length, width, height)
    const depth = Math.random()
    const position = { x: random(0, width), y: random(0, height) }
    const phase = random(0, 2 * Math.PI)

    if (theme === 'halloween') {
      return {
        ...position, phase,
        size: 24 + depth * 26,
        speed: random(42, 84),
        direction: Math.random() < .5 ? -1 : 1,
        frequency: random(.8, 1.6),
        alpha: .62 + depth * .34
      }
    }

    if (theme === 'valentine') {
      return {
        ...position, phase,
        size: 10 + depth * 20,
        speed: random(18, 40),
        frequency: random(.8, 1.6),
        alpha: .4 + depth * .34,
        image: sprites[Math.floor(random(0, sprites.length))]
      }
    }

    const crystal = depth > .84 && Math.random() < .58
    return {
      ...position, phase,
      image: sprites[crystal ? Math.floor(random(1, 3)) : 0],
      size: crystal ? random(13, 23) : 3 + 9 * depth ** 3,
      alpha: .36 + depth * .53,
      speed: random(13, 26) + 37 * depth ** 2,
      drift: .45 + depth,
      frequency: random(.55, 1.45),
      angle: random(0, Math.PI),
      spin: crystal ? random(-.65, .65) : 0
    }
  }

  function drawSnowflake(flake, dt, wind) {
    const fall = dt * flake.speed * (1 + .14 * Math.cos(flake.phase * 2))
    flake.x += fall * slope + dt * flake.drift * (wind + 10 * Math.sin(flake.phase))
    flake.y += fall
    if (snowbank ? snowbank.settle(flake) : flake.y > height + 12) {
      flake.y = -12
      flake.x = random(0, width)
      return
    }
    if (flake.x > width + 12) flake.x = -12
    if (flake.x < -12) flake.x = width + 12
    ctx.globalAlpha = flake.alpha * (.9 + .1 * Math.sin(flake.phase * 1.7))
    const half = flake.size / 2
    if (flake.spin) {
      flake.angle += dt * (flake.spin + .22 * Math.sin(flake.phase))
      ctx.save()
      ctx.translate(flake.x, flake.y)
      ctx.rotate(flake.angle)
      ctx.drawImage(flake.image, -half, -half, flake.size, flake.size)
      ctx.restore()
    } else {
      ctx.drawImage(flake.image, flake.x - half, flake.y - half, flake.size, flake.size)
    }
  }

  function drawFlyingParticle(particle, dt) {
    const { phase, size, speed, direction } = particle
    const bat = theme === 'halloween'
    const sway = Math.sin(phase)

    if (bat) {
      particle.x += dt * speed * direction
      particle.y += dt * 38 * Math.cos(phase)
    } else {
      particle.x += dt * 18 * sway
      particle.y -= dt * speed
    }

    if (particle.x < -size || particle.x > width + size) {
      particle.x = particle.x < 0 ? width + size : -size
      if (bat) particle.y = random(0, height)
    }
    if (particle.y < -size) particle.y = height + size
    if (particle.y > height + size) particle.y = -size

    ctx.save()
    ctx.globalAlpha = particle.alpha
    ctx.translate(particle.x, particle.y)
    let image = particle.image
    if (bat) {
      const wingFrame = Math.round(5 + 5 * Math.sin(phase * 12))
      image = sprites[wingFrame]
      ctx.rotate(.28 * direction * Math.cos(phase))
    } else {
      const pulse = 1 + .055 * Math.sin(phase * 3)
      ctx.scale(pulse, pulse)
      ctx.rotate(.35 * sway)
    }
    ctx.drawImage(image, -size / 2, -size / 2, size, size)
    ctx.restore()
  }

  const drawParticle = theme === 'winter' ? drawSnowflake : drawFlyingParticle

  const ecoInterval = 1000 / 30
  let nextFrame = 0

  function animate(now) {
    frame = requestAnimationFrame(animate)
    if (settings.animationMode === 'eco') {
      if (now < nextFrame) return
      // Сохраняем ритм при частоте экрана, не кратной 30 Гц.
      nextFrame += (1 + Math.floor((now - nextFrame) / ecoInterval)) * ecoInterval
    }
    draw(now)
  }

  function draw(now) {
    const seconds = Math.max(0, (now - last) / 1000)
    const dt = Math.min(seconds, .05) * settings.speed
    last = now
    time += dt
    // При дробном масштабе размер холста округляется вверх до целых пикселей.
    ctx.resetTransform()
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.setTransform(scale, 0, 0, scale, 0, 0)
    if (flyby && particles.length && (settings.animationMode !== 'auto' || !motion.matches)) {
      flyby(ctx, seconds, width, height)
    }

    const wind = 8 * Math.sin(time * .37) + 4 * Math.sin(time * .83)
    for (const particle of particles) {
      particle.phase += dt * particle.frequency
      if (seasonal) drawSeasonal(ctx, settings, sprites, particle, dt, wind, width, height)
      else drawParticle(particle, dt, wind)
    }
    if (snowbank && particles.length) snowbank.draw(ctx)
    if (theme === 'halloween' && settings.corners) drawSpider(ctx, time, width, height)
  }

  function refresh() {
    cancelAnimationFrame(frame)
    if (document.hidden) return

    const pixelRatio = Math.min(devicePixelRatio, 2)
    if (width !== innerWidth || height !== innerHeight || scale !== pixelRatio) {
      width = innerWidth
      height = innerHeight
      snowbank?.resize(width, height)
      scale = pixelRatio
      canvas.style.width = width + 'px'
      canvas.style.height = height + 'px'
      canvas.width = Math.ceil(width * scale)
      canvas.height = Math.ceil(height * scale)
      for (const particle of particles) {
        if (particle.x > width) particle.x = random(0, width)
        if (particle.y > height) particle.y = random(0, height)
      }
    }

    const count = particleCount(settings, width * height)
    while (particles.length < count) particles.push(createParticle())
    particles.length = count
    last = performance.now()
    draw(last)
    const paused = settings.animationMode === 'auto' && motion.matches
    if (!paused && particles.length) {
      nextFrame = last + ecoInterval
      frame = requestAnimationFrame(animate)
    }
  }

  function update(next) {
    if (settings.eventFrequency !== next.eventFrequency) {
      flyby = createFlyby(theme, next.eventFrequency, sprites)
    }
    const resetSnow = settings.accumulate !== next.accumulate
    if (resetSnow) {
      snowbank = next.accumulate ? createSnowbank() : null
      snowbank?.resize(width, height)
    }
    const rainTurned = theme === 'rain' && settings.angle !== next.angle
    const redraw = resetSnow || (rainTurned && settings.animationMode === 'auto' && motion.matches) || settings.amount !== next.amount ||
      settings.corners !== next.corners || settings.animationMode !== next.animationMode
    settings = next
    corners.hidden = !settings.corners
    slope = Math.tan(settings.angle * Math.PI / 180)
    if (redraw) refresh()
  }

  function destroy() {
    cancelAnimationFrame(frame)
    removeEventListener('resize', refresh)
    document.removeEventListener('visibilitychange', refresh)
    motion.removeEventListener('change', refresh)
    host.remove()
  }

  addEventListener('resize', refresh)
  document.addEventListener('visibilitychange', refresh)
  motion.addEventListener('change', refresh)
  refresh()
  return { theme, update, destroy }
}

