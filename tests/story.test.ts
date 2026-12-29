import { it, expect, vi, afterEach } from 'vitest'
import { bindings, chapters, validate, type Binding } from '../src/room/objects'
import { load, reduce, initial, missing, save, type State } from '../src/experience/story'
const items = bindings('enamelArc')
const discover = (s: State, item: Binding) =>
  reduce(reduce(s, { type: 'visit', item }), { type: 'arrive', id: item.id })
const visit = (s: State, i: number) => reduce(discover(s, items[i]), { type: 'back' })
const start = () => reduce(initial(), { type: 'start', mode: 'story' })
afterEach(() => vi.unstubAllGlobals())
it('follows the first missing chapter in any order and counts repeats once', () => {
  const s = visit(visit(visit(start(), 3), 3), 0)
  expect(s.seen).toEqual(['horizon', 'firstLight'])
  expect(missing(s)).toBe('introduction')
  expect(visit(visit(s, 2), 1).ending).toBe(true)
})
it('accounts for an already lit lamp and an open journal when entering story', () => {
  const s = reduce(visit(initial(), 1), { type: 'start', mode: 'story' })
  expect(missing(s)).toBe('work')
  expect(s.lamp).toBe(true)
})
it('allows a free ending and clears discoveries but keeps preferences on replay', () => {
  const s = [3, 0, 1, 2, 5].reduce(visit, initial())
  expect(s.ending).toBe(false)
  const replay = reduce(reduce(s, { type: 'end' }), { type: 'replay' })
  expect(replay).toMatchObject({ seen: [], mode: 'story', ending: false, full: true, lamp: false })
})
it('does not stack inspections or count optional props', () => {
  const s = reduce(start(), { type: 'visit', item: items[4] })
  expect(reduce(s, { type: 'visit', item: items[3] })).toBe(s)
  expect(s.drawer).toBe(true)
  expect(s.seen).toHaveLength(0)
})
it('tolerates corrupt, future and unavailable storage', () => {
  for (const value of ['{', 'null', '{"seen":true}', '{"seen":["other"],"full":1}']) {
    vi.stubGlobal('localStorage', { getItem: () => value })
    expect(load().seen).toHaveLength(0)
    expect(load().full).toBe(false)
  }
  vi.stubGlobal('localStorage', {
    getItem() {
      throw Error()
    },
    setItem() {
      throw Error()
    },
  })
  expect(() => save(load())).not.toThrow()
})
it('restores progress after the layout and lamp change without saving camera or object IDs', () => {
  let stored = ''
  vi.stubGlobal('localStorage', {
    getItem: () => stored,
    setItem: (_: string, v: string) => (stored = v),
  })
  save(visit(visit(start(), 0), 2))
  validate(bindings('pleated'), 'Window')
  const s = initial()
  expect(s.focus).toBeNull()
  expect(s.seen).toEqual(['firstLight', 'work'])
  expect(stored).not.toContain('lamp')
})
it('supports swapping chapter bindings independently', () => {
  const copy = bindings('pleated')
  copy[4].discovery = copy[1].discovery
  delete copy[1].discovery
  validate(copy, 'Corner')
  expect(discover(start(), copy[4]).seen).toContain(chapters[1])
})
it('rejects bad layouts, duplicate IDs, orphans, cycles, bad variants, actions and unbound chapters', () => {
  expect(() => validate(items, 'invalid' as 'Window')).toThrow(/layout/)
  for (const patch of [
    { id: 'journal' },
    { parent: 'absent' },
    { parent: 'lamp' },
    { variant: 'bad' },
    { action: 'bad' },
    { discovery: undefined },
  ]) {
    const copy = bindings('pleated')
    Object.assign(copy[0], patch)
    expect(() => validate(copy as Binding[], 'Corner')).toThrow()
  }
})

it('cancelling a transition does not mark an unread page', () => {
  const s = reduce(reduce(start(), { type: 'visit', item: items[1] }), { type: 'back' })
  expect(reduce(s, { type: 'arrive', id: items[1].id }).seen).toEqual([])
})
