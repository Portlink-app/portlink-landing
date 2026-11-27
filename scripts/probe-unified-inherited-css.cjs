// Read-only Playwright diagnostic. Run through playwright-cli run-code --filename.
// Never uses its results to suppress lint or issue a website-verify receipt.
// eslint-disable-next-line @typescript-eslint/no-unused-expressions -- Playwright CLI evaluates this function expression.
async page => {
  const origin = new URL(page.url()).origin
  if (new URL(origin).hostname !== '127.0.0.1') throw new Error('Open the assigned loopback preview first')
  const results = []
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 })
    for (const route of ['/', '/platform/', '/portlink/', '/embark/', '/wheelhouse/']) {
      const response = await page.goto(new URL(route, origin).href, { waitUntil: 'domcontentloaded' })
      await page.locator('[data-unified] h1').waitFor()
      await page.evaluate(() => document.fonts.ready)
      const inspect = () => page.evaluate(() => {
        const rules = []
        const unreadable = []
        const visible = el => {
          const rect = el.getBoundingClientRect()
          const style = getComputedStyle(el)
          return rect.width > 0 && rect.height > 0 && style.visibility !== 'hidden' && style.display !== 'none'
        }
        const walk = (list, href, active = true) => {
          for (const rule of list) {
            const applies = active && (rule.type !== CSSRule.MEDIA_RULE || matchMedia(rule.conditionText).matches)
            if (rule.selectorText && /\.(?:ds|pp|wh)-/.test(rule.selectorText)) {
              for (const property of ['font-family', 'background', 'background-image', 'box-shadow']) {
                const value = rule.style.getPropertyValue(property)
                if (!value || !/mono|gradient|shadow/.test(value + (property === 'box-shadow' ? 'shadow' : ''))) continue
                let matches = []
                try { matches = [...document.querySelectorAll(rule.selectorText)].filter(visible) }
                catch { unreadable.push(rule.selectorText) }
                rules.push({ href, selector: rule.selectorText, property, value, active: applies,
                  visibleMatches: matches.length,
                  consumers: matches.slice(0, 6).map(el => ({ tag: el.tagName, class: el.className,
                    text: el.textContent.trim().slice(0, 80), computed: getComputedStyle(el).getPropertyValue(property) })) })
              }
            }
            if (rule.cssRules) walk(rule.cssRules, href, applies)
          }
        }
        for (const sheet of document.styleSheets) {
          try { walk(sheet.cssRules, sheet.href) } catch (error) { unreadable.push(String(error)) }
        }
        const consent = document.querySelector('[aria-labelledby="consent-title"]')
        return { url: location.href, title: document.querySelector('h1').textContent,
          rules, unreadable,
          consent: consent ? { insideUnified: !!consent.closest('[data-unified]'),
            font: getComputedStyle(consent).fontFamily, color: getComputedStyle(consent).color,
            background: getComputedStyle(consent).backgroundColor } : null,
          controls: { h1Count: document.querySelectorAll('[data-unified] h1').length,
            missingSelectorCount: document.querySelectorAll('[data-tiller-scope-negative-control]').length } }
      })
      results.push({ width, route, state: 'initial', status: response.status(), ...await inspect() })
      await page.getByRole('button', { name: 'Cookie settings', exact: true }).click()
      await page.locator('#consent-title').waitFor()
      results.push({ width, route, state: 'cookie-settings', ...await inspect() })
      await page.getByRole('button', { name: 'Close without changing anything', exact: true }).click()
    }
  }
  return { kind: 'runtime-inheritance-diagnostic', qualifiedWebsite: false, results }
}
