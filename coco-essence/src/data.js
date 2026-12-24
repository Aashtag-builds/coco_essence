export const inr = (n) => `₹${Math.round(Number(n) || 0).toLocaleString('en-IN')}`;

export const SIZES = [
  { id: 'bento', label: 'Bento', radius: 0.92, height: 0.98 },
  { id: 'medium', label: '500g', radius: 1.12, height: 1.22 },
  { id: 'large', label: '1kg', radius: 1.32, height: 1.42 },
];

export const SPONGES = [
  { id: 'vanilla', label: 'Vanilla sponge', color: '#F3D7A1', crumb: '#E4C07E' },
  { id: 'cocoa', label: 'Cocoa sponge', color: '#6B3E2C', crumb: '#4E2C1C' },
  { id: 'espresso', label: 'Espresso sponge', color: '#C49262', crumb: '#A87448' },
];

export const FILLINGS = [
  { id: 'cream', label: 'Whipped cream', color: '#FFF6EA', dark: '#F0E0CC' },
  { id: 'caramel', label: 'Salted caramel', color: '#E39B45', dark: '#C47A28' },
  { id: 'mascarpone', label: 'Mascarpone', color: '#F6E7D2', dark: '#E4CFAA' },
  { id: 'mango', label: 'Mango cream', color: '#FFC857', dark: '#F0A22A' },
];

export const FROSTINGS = [
  { id: 'mascarpone', label: 'Mascarpone', color: '#F7EFE4', dark: '#E7D7C4' },
  { id: 'mango', label: 'Mango', color: '#FFD27A', dark: '#F0B040' },
  { id: 'cherry', label: 'Cherry cream', color: '#F8E4E6', dark: '#E7C6CB' },
  { id: 'fig', label: 'Fig crumb', color: '#E7C4A8', dark: '#C99570' },
  { id: 'ganache', label: 'Ganache', color: '#F3E6D6', dark: '#E4D0BA' },
  { id: 'cocoa', label: 'Cocoa cream', color: '#F6E7DC', dark: '#E4CFBE' },
  { id: 'vanilla', label: 'Vanilla buttercream', color: '#FFF4E4', dark: '#F0E0C8' },
];
