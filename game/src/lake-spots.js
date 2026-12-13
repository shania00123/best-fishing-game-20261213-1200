// Three spots on Glasswater Lake and the weather that moves over them.
// Each spot repaints the whole scene and changes which fish live there.
export const SPOTS = [
  {
    name: 'Reed Shallows', unlockAt: 0, note: 'perch, pike and moon carp in the reeds',
    sky: ['#2c4a72', '#e88a5a', '#ffd9a0'], sun: '#fff0c0', sunX: 880,
    far: '#4a5f7e', near: '#2e4a3a', water: ['#3d8aa8', '#17506e', '#0c3049'],
    reed: '#3f7a44', dock: '#7a5a38',
  },
  {
    name: 'Sunken Bell Deep', unlockAt: 5, note: 'catfish and eels circle the drowned bell',
    sky: ['#1d3358', '#7a6aa8', '#e8b8c8'], sun: '#ffe8d8', sunX: 340,
    far: '#3c4a6e', near: '#22382e', water: ['#2e6e8e', '#123e5c', '#082238'],
    reed: '#2e5f3e', dock: '#6a4c30',
  },
  {
    name: 'Mistfall Mouth', unlockAt: 12, note: 'salmon run where the falls meet the lake',
    sky: ['#35506e', '#c8d4dc', '#fff2dc'], sun: '#fff8e0', sunX: 640,
    far: '#5a7086', near: '#33503e', water: ['#4a9aae', '#1d5c74', '#0e3850'],
    reed: '#477a4c', dock: '#82623c',
  },
];

export const WEATHERS = [
  { id: 'clear',  label: 'Clear dawn',  bite: 1.0,  note: 'fish rise to a clean cast' },
  { id: 'breeze', label: 'Lake breeze', bite: 0.9,  note: 'mid-water fish feed on the drift' },
  { id: 'rain',   label: 'Soft rain',   bite: 0.8,  note: 'shallow fish come up for the rings' },
  { id: 'mist',   label: 'Low mist',    bite: 1.15, note: 'rare fish move boldly in the mist' },
];

export function weatherAt(daySeconds, seed) {
  const slot = Math.floor(daySeconds / 45) + seed;
  return WEATHERS[Math.abs(slot) % WEATHERS.length];
}
