import { chromium, test, expect } from '@playwright/test'

test('welcome is skippable and effects stay muted across reloads', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.addInitScript(() => {
    const start = OscillatorNode.prototype.start
    OscillatorNode.prototype.start = function (when) {
      document.documentElement.dataset.sounds = String(Number(document.documentElement.dataset.sounds || 0) + 1)
      start.call(this, when)
    }
  })
  await page.goto('/')
  await page.getByRole('button', { name: 'Enter camp' }).click()
  for (const sprite of ['hero', 'pet', 'monster']) {
    const mascot = page.locator('.' + sprite)
    await mascot.hover()
    const body = mascot.locator('g[data-reacting]')
    await expect(body).toHaveAttribute('data-reacting', 'true')
    await expect(body).toHaveAttribute('data-reacting', 'false')
    await expect(body).toHaveCSS('animation-name', sprite === 'pet' ? 'lq-hop' : 'lq-breathe')
  }
  await page.getByRole('button', { name: 'Greet companion' }).click()
  await page.getByRole('button', { name: 'Cheer for hero' }).click()
  await page.locator('.quest').first().click()
  await expect(page.locator('html')).toHaveAttribute('data-sounds', '4')
  await page.getByRole('button', { name: 'Settings' }).click()
  await page.getByRole('button', { name: 'Test sound' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-sounds', '5')
  await page.getByRole('checkbox', { name: 'Sound effects' }).uncheck()
  await expect(page.getByRole('button', { name: 'Test sound' })).toBeDisabled()
  await page.reload()
  await expect(page.locator('.welcome[data-auto=true]')).toBeVisible()
  await expect(page.locator('.quest')).toHaveCount(4)
  await expect(page.locator('.welcome')).toHaveCount(0)
  await page.locator('.quest').first().click()
  await expect(page.locator('.count')).toHaveText('0/4')
  await expect(page.locator('html')).not.toHaveAttribute('data-sounds')
})

test('animations default to On even with reduced motion and remember an explicit Off', async ({ page }) => {
  await page.setViewportSize({width:320,height:700})
  await page.goto('/')
  await page.getByRole('button', { name: 'Enter camp' }).click()
  await page.getByRole('button', { name: 'Settings' }).click()
  const replay = page.getByRole('button', { name: 'Replay intro' })
  const animations = page.getByRole('combobox', { name: 'Animations' })
  await expect(animations).toHaveValue('on')
  await expect(page.locator('dialog')).toBeInViewport()
  await replay.click()
  await expect(page.locator('.travelers')).toHaveCSS('animation-name', 'arrive')
  await expect(page.locator('.welcome')).toBeHidden()
  await page.reload()
  await page.getByRole('button', { name: 'Enter camp' }).click()
  await expect(page.locator('.hero g[data-reacting]')).toHaveCSS('animation-name', 'lq-breathe')
  for (const sprite of ['.hero', '.pet', '.fire', '.monster', '.chest']) {
    const active = await page.locator(sprite).evaluate(node => node.getAnimations({subtree: true})
      .filter(a => a.playState === 'running' && a.effect?.getTiming().iterations === Infinity).length)
    expect(active, sprite).toBeGreaterThan(1)
  }
  await page.getByRole('button', { name: 'Settings' }).click()
  await animations.selectOption('off')
  await expect(replay).toBeDisabled()
  await page.reload()
  await expect(page.locator('.hero g[data-reacting]')).toHaveCSS('animation-name', 'none')
  await expect(page.locator('.chest-coin')).toHaveCSS('animation-name', 'none')
  await expect(page.locator('.welcome')).toHaveCount(0)
  await page.getByRole('button', { name: 'Settings' }).click()
  await expect(animations).toHaveValue('off')
  await animations.selectOption('on')
  await expect(page.locator('.hero g[data-reacting]')).toHaveCSS('animation-name', 'lq-breathe')
})

test('installed app resumes with a fresh welcome above an unsaved quest', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.addInitScript(() => Object.defineProperty(navigator, 'standalone', { value: true }))
  await page.goto('/')
  const enter = page.getByRole('button', { name: 'Enter camp' })
  await enter.click()
  await page.getByText('Add quest').click()
  await page.getByLabel('Quest name').fill('Stargaze')
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, value: true })
    document.dispatchEvent(new Event('visibilitychange'))
    Reflect.deleteProperty(document, 'hidden')
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await enter.click()
  await expect(page.getByLabel('Quest name')).toHaveValue('Stargaze')
})

test('music loops offline after a tap, remembers mute and stays independent of effects', async ({ page, context }) => {
  await page.addInitScript(() => localStorage.setItem('motion', 'off'))
  await page.addInitScript(() => {
    const start = AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start = function (...args) {
      if (this.loop && this.buffer && this.buffer.duration > 60) {
        const data = document.documentElement.dataset
        data.musicStarts = String(Number(data.musicStarts || 0) + 1)
        data.music = 'playing'
        this.addEventListener('ended', () => { data.music = 'stopped' })
      }
      start.apply(this, args)
    }
  })
  await page.goto('/')
  await page.waitForFunction(() => !!navigator.serviceWorker.controller)
  await context.setOffline(true)
  await page.reload()
  const html = page.locator('html')
  const settings = page.getByRole('button', {name: 'Settings'})
  const music = page.getByRole('checkbox', { name: 'Background music' })
  await settings.click()
  await expect(html).toHaveAttribute('data-music', 'playing')
  await page.getByRole('checkbox', { name: 'Sound effects' }).uncheck()
  await expect(html).toHaveAttribute('data-music-starts', '1')
  await music.uncheck()
  await expect(html).toHaveAttribute('data-music', 'stopped')
  await page.reload()
  await settings.click()
  await expect(music).not.toBeChecked()
  await expect(html).not.toHaveAttribute('data-music')
  await music.check()
  await expect(html).toHaveAttribute('data-music', 'playing')
  await expect(page.getByRole('checkbox', { name: 'Sound effects' })).not.toBeChecked()
})

test('music and effects change independently, keep playing and remember their levels', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('motion', 'off'))
  await page.setViewportSize({width:320, height:700})
  await page.addInitScript(() => {
    const create = AudioContext.prototype.createGain
    const outputs: GainNode[] = []
    AudioContext.prototype.createGain = function () {
      const node = create.call(this)
      if (outputs.length < 2) outputs.push(node)
      return node
    }
    Object.assign(window, { outputs })
  })
  await page.goto('/')
  const settings = page.getByRole('button', { name: 'Settings' })
  const music = page.getByRole('slider', { name: 'Background music volume' })
  const effects = page.getByRole('slider', { name: 'Sound effects volume' })
  const mute = page.getByRole('checkbox', { name: 'Background music' })
  const mix = () => page.evaluate(() => {
    const { outputs } = window as typeof window & { outputs: GainNode[] }
    return outputs.map(node => Number(node.gain.value.toFixed(3)))
  })
  await settings.click()
  await expect.poll(mix).toEqual([0.32, 1])
  await music.fill('25')
  await expect.poll(mix).toEqual([0.2, 1])
  await effects.fill('35')
  await expect.poll(mix).toEqual([0.2, 0.5])
  await music.press('Home')
  await expect.poll(mix).toEqual([0, 0.5])
  await music.press('End')
  await expect.poll(mix).toEqual([0.8, 0.5])
  await music.fill('25')
  await mute.uncheck()
  await expect(music).toBeDisabled()
  await expect(effects).toBeEnabled()
  await mute.check()
  await page.reload()
  await settings.click()
  await expect(music).toHaveValue('25')
  await expect(effects).toHaveValue('35')
  await expect.poll(mix).toEqual([0.2, 0.5])
  expect(await page.locator('dialog').evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
  await page.screenshot({path:'output/playwright/volumes-small.png'})
})

test('guest customization, quest scheduling, completion and undo', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('motion', 'off'))
  const exceptions: string[] = []
  page.on('pageerror', error => exceptions.push(error.message))
  await page.goto('/')
  await page.getByRole('button', { name: 'Customize' }).click()
  await page.getByLabel('Hero name').fill('Vale')
  await page.getByRole('combobox', { name: 'Class' }).selectOption('Mage')
  await page.getByRole('combobox', { name: 'Companion' }).selectOption('Owl')
  await page.getByLabel('Practice coding').uncheck()
  await page.getByText('Start adventure').click()
  await expect(page.locator('h1')).toHaveText('Vale')
  await expect(page.locator('.quest')).toHaveCount(3)
  await page.reload()
  await expect(page.locator('h1')).toHaveText('Vale')
  await expect(page.locator('.role')).toHaveText('Mage')
  await page.getByRole('button', { name: 'Customize' }).click()
  await page.getByLabel('Hero name').fill('Vale II')
  await page.getByText('Save hero').click()
  await expect(page.locator('h1')).toHaveText('Vale II')
  await page.getByText('Add quest').click()
  await page.getByLabel('Quest name').fill('Water the garden')
  await page.getByText('Wellbeing', { exact: true }).click()
  await page.getByText('Create quest').click()
  const garden = page.getByRole('button', {name: /Water the garden/})
  await garden.dblclick()
  const xp = page.getByRole('progressbar', { name: 'Experience' })
  await expect(xp).toHaveAttribute('aria-valuenow','100')
  await expect(page.locator('.count')).toHaveText('1/4')
  await page.reload()
  await garden.click()
  await expect(xp).toHaveAttribute('aria-valuenow','0')
  await page.getByRole('button', {name:'Routines',exact:true}).click()
  await garden.click()
  await page.getByRole('button', {name:'Archive',exact:true}).click()
  await expect(garden).toHaveCount(0)
  await page.getByRole('button', {name:'Archived',exact:true}).click()
  await garden.click()
  await page.getByRole('button', {name:'Resume'}).click()
  await page.getByRole('button', {name:'Today',exact:true}).click()
  await expect(garden).toBeVisible()
  expect(exceptions).toEqual([])
})

test('Chrome accepts the app for installation in a regular profile', async ({ baseURL }) => {
  // Playwright's default private contexts disallow PWA installation.
  const context = await chromium.launchPersistentContext('.local/pwa', {
    channel: 'chrome', baseURL,
  })
  try {
    const page = context.pages()[0]
    await page.goto('/')
    await page.waitForFunction(() => !!navigator.serviceWorker.controller, undefined, { timeout: 15_000 })
    const chrome = await context.newCDPSession(page)
    const install = await chrome.send('Page.getInstallabilityErrors')
    expect(install.installabilityErrors).toEqual([])
  } finally {
    await context.close()
  }
})

test('PWA precaches, launches and persists progress offline', async ({ page, context }) => {
  await page.addInitScript(() => localStorage.setItem('motion', 'off'))
  await page.goto('/')
  await expect(page.locator('.quest')).toHaveCount(4)
  const title = await page.locator('.surprise strong').innerText()
  await page.evaluate(async () => { await navigator.serviceWorker.ready })
  await page.waitForFunction(() => !!navigator.serviceWorker.controller)
  await context.setOffline(true)
  await page.reload()
  await expect(page.locator('.surprise strong')).toHaveText(title)
  await page.locator('.surprise').click()
  await expect(page.locator('.surprise')).toHaveAttribute('aria-pressed','true')
  await page.reload()
  await expect(page.locator('.surprise')).toHaveAttribute('aria-pressed','true')
  await expect(page.locator('.count')).toHaveText('0/4')
  await expect(page.getByRole('progressbar', {name:'Experience'})).toHaveAttribute('aria-valuenow','150')
})

test('backup restore is validated before replacing progress', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('motion', 'off'))
  await page.goto('/')
  const settings = page.getByRole('button', {name:'Settings'})
  await settings.click()
  const download = page.waitForEvent('download')
  await page.getByText('Export save').click()
  const path = await (await download).path()
  await page.getByRole('button',{name:'Close'}).click()
  await page.locator('.quest').first().click()
  await expect(page.locator('.count')).toHaveText('1/4')
  await settings.click()
  const input = page.locator('input[type=file]')
  await input.setInputFiles({ name:'invalid.json', mimeType:'application/json', buffer:Buffer.from('{}') })
  await page.getByText('Restore save',{exact:true}).click()
  await expect(page.locator('dialog [role=status]')).toBeVisible()
  await expect(page.locator('.count')).toHaveText('1/4')
  await input.setInputFiles(path)
  await page.getByText('Restore save',{exact:true}).click()
  await expect(page.locator('.count')).toHaveText('0/4')
})

test('phone and desktop screens fit with four navigation destinations', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('motion', 'off'))
  await page.goto('/')
  for (const [width, height] of [[1440,920], [390,844], [320,700]]) {
    await page.setViewportSize({width,height})
    for (const name of ['Today','Routines','Hero','Boss']) {
      await page.getByRole('navigation').getByText(name,{exact:true}).click()
      await page.evaluate(async () => { await document.fonts.ready })
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
      if (name === 'Today') await page.screenshot({ path:'output/playwright/dashboard-' + width + '.png',fullPage:true })
    }
  }
})
