import assert from 'node:assert/strict'
import {
  defaultPreferences, validatePreferences, encodePreferences, decodePreferences,
  preferenceKey, readPreferences, savePreferences, resetPreferences, PREFERENCE_MAX_AGE_MS,
  BRAND_KEY, defaultBrand, validateBrand, encodeBrand, decodeBrand, readBrand, saveBrand, resetBrand,
} from '../lib/acquisition-preferences.ts'

const now = 1_000_000_000
const input = { companyName: '  Northern Coast  ', brandColor: '#A45C20', audience: 'agent',
  workspaceId: 'other-tenant', bookings: [{ paid: true }], entitlement: 'admin', logo: 'data:payload' }
const expected = { companyName: 'Northern Coast', brandColor: '#a45c20', audience: 'agent' }
assert.deepEqual(validatePreferences(input), expected)
for (const product of ['platform', 'embark']) {
  assert.deepEqual(decodePreferences(product, encodePreferences(product, input, now), now), expected)
  assert.deepEqual(validatePreferences(defaultPreferences(product)), defaultPreferences(product))
}
for (const audience of ['cruise', 'agent', 'tour', 'operator']) {
  assert.equal(validatePreferences({ ...input, audience }).audience, audience)
}
for (const invalid of [null, [], 'text', {}, { ...input, audience: '__proto__' },
  { ...input, companyName: '<script>bad</script>' }, { ...input, companyName: 'a'.repeat(101) },
  { ...input, companyName: 'Name\u202e' }, { ...input, companyName: 'Name\nNext' },
  { ...input, brandColor: 'url(https://example.test)' }, { ...input, brandColor: '#12345' },
  { ...input, brandColor: '#ffffff00' }, { ...input, brandColor: 123 }]) {
  assert.equal(validatePreferences(invalid), null)
}
assert.equal(validatePreferences({ ...input, companyName: 'Cafe\u0301' }).companyName, 'Café')
const raw = encodePreferences('platform', input, now)
assert.equal(decodePreferences('embark', raw, now), null)
assert.equal(decodePreferences('platform', raw, now - 1), null)
assert.equal(decodePreferences('platform', raw, now + PREFERENCE_MAX_AGE_MS), null)
assert.deepEqual(decodePreferences('platform', raw, now + PREFERENCE_MAX_AGE_MS - 1), expected)
for (const invalid of ['{', 'null', '[]', 'x'.repeat(1025), raw.replace('"version":1', '"version":2')]) {
  assert.equal(decodePreferences('platform', invalid, now), null)
}
for (const invalidTime of [NaN, Infinity, -1, 0.5]) {
  assert.equal(encodePreferences('platform', input, invalidTime), null)
  assert.equal(decodePreferences('platform', raw, invalidTime), null)
}
const records = new Map()
const storage = () => ({
  getItem: key => records.get(key) ?? null,
  setItem: (key, value) => records.set(key, value),
  removeItem: key => records.delete(key),
})
assert.equal(savePreferences('platform', input, storage, now), true)
assert.equal(savePreferences('embark', defaultPreferences('embark'), storage, now), true)
assert.deepEqual(readPreferences('platform', storage, now), expected)
assert.deepEqual(readPreferences('embark', storage, now), defaultPreferences('embark'))
assert.equal(savePreferences('platform', { ...input, brandColor: 'invalid' }, storage, now), false)
assert.deepEqual(readPreferences('platform', storage, now), expected)
assert.equal(resetPreferences('platform', storage), true)
assert.equal(readPreferences('platform', storage, now), null)
assert.equal(records.has(preferenceKey('embark')), true)
assert.equal(records.size, 1)
const inaccessible = () => { throw new Error('Storage denied') }
const quota = () => ({ ...storage(), setItem: () => { throw new Error('Quota exceeded') } })
assert.equal(readPreferences('platform', inaccessible, now), null)
assert.equal(savePreferences('platform', input, inaccessible, now), false)
assert.equal(savePreferences('platform', input, quota, now), false)
assert.equal(resetPreferences('platform', inaccessible), false)

// Shared brand record (Your brand panel): same projection, one record for every route.
const brandInput = { companyName: '  Hurtigruten ', brandColor: '#C8102E', audience: 'agent', workspaceId: 'x', logo: 'data:x' }
const brandExpected = { companyName: 'Hurtigruten', brandColor: '#c8102e' }
assert.deepEqual(validateBrand(brandInput), brandExpected)
assert.deepEqual(validateBrand(defaultBrand()), defaultBrand())
for (const invalid of [null, [], {}, { companyName: '<b>x</b>', brandColor: '' }, { companyName: 'a'.repeat(101), brandColor: '' },
  { companyName: 'x', brandColor: 'red' }, { companyName: 'x', brandColor: '#fff' }, { companyName: 'Name\u202e', brandColor: '' }]) {
  assert.equal(validateBrand(invalid), null)
}
const brandRaw = encodeBrand(brandInput, now)
assert.deepEqual(JSON.parse(brandRaw).brand, brandExpected, 'only name and colour are stored')
assert.deepEqual(decodeBrand(brandRaw, now), brandExpected)
assert.equal(decodeBrand(brandRaw, now + PREFERENCE_MAX_AGE_MS), null)
assert.equal(decodeBrand(brandRaw, now - 1), null)
assert.equal(decodeBrand(raw, now), null, 'a product envelope is not a brand record')
assert.equal(decodePreferences('platform', brandRaw, now), null, 'a brand record is not a product envelope')
// Record v2 (brand contract): derived colours ride along for the pre-paint script only.
assert.equal(JSON.parse(brandRaw).version, 2)
assert.equal(JSON.parse(brandRaw).derived.ink.length, 7, 'derived set stored with the record')
const v1Raw = JSON.stringify({ version: 1, scope: 'brand', savedAt: now, brand: brandExpected })
assert.deepEqual(decodeBrand(v1Raw, now), brandExpected, 'a v1 record still reads (migrated on the next save)')
const tampered = JSON.parse(brandRaw); tampered.derived.ink = 'red;background:url(x)'
assert.deepEqual(decodeBrand(JSON.stringify(tampered), now), brandExpected, 'a tampered derived set never reaches React: reads re-derive')
for (const invalid of ['{', 'null', 'x'.repeat(1025), brandRaw.replace('"version":2', '"version":3'), brandRaw.replace('"scope":"brand"', '"scope":"other"')]) {
  assert.equal(decodeBrand(invalid, now), null)
}
{
  const store = new Map()
  const s = () => ({ getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, v), removeItem: k => store.delete(k) })
  // A pre-existing per-product name and colour is read once as the fallback ...
  assert.equal(savePreferences('embark', { companyName: 'Old Name', brandColor: '#0f766e', audience: 'operator' }, s, now), true)
  assert.deepEqual(readBrand(s, now), { companyName: 'Old Name', brandColor: '#0f766e' })
  // ... and blanked there when the shared record is saved, keeping its audience.
  assert.equal(saveBrand(brandInput, s, now), true)
  assert.deepEqual(readBrand(s, now), brandExpected)
  assert.deepEqual(readPreferences('embark', s, now), { companyName: '', brandColor: '', audience: 'operator' })
  assert.equal(saveBrand({ companyName: '<x>', brandColor: '' }, s, now), false)
  assert.deepEqual(readBrand(s, now), brandExpected, 'a rejected save changes nothing')
  // Reset leaves an empty record, so no name or colour is held anywhere and no legacy copy returns.
  assert.equal(resetBrand(s, now), true)
  assert.deepEqual(readBrand(s, now), defaultBrand())
  assert.equal([...store.values()].some(v => v.includes('Hurtigruten') || v.includes('Old Name') || v.includes('#c8102e')), false)
  assert.equal(store.has(BRAND_KEY), true)
  assert.equal(readBrand(inaccessible, now), null)
  assert.equal(saveBrand(brandInput, inaccessible, now), false)
  assert.equal(saveBrand(brandInput, quota, now), false)
  assert.equal(resetBrand(inaccessible, now), false)
}
console.log('check:acquisition-preferences clean: validation, isolation, expiry, reset and storage denial, for product preferences and the shared brand record; no network or tenant mutation.')
