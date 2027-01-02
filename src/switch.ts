// The loft opens with VITE_LOFT=1 or ?v2. ?v1 always opens the original bedroom.
// Vite's own config reads this too, where there is no page address and no import.meta.env.
const query = new URLSearchParams(typeof location === 'undefined' ? '' : location.search)
export const v2 = !query.has('v1') && (query.has('v2') || import.meta.env?.VITE_LOFT === '1')
