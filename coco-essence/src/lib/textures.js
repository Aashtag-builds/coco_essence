import * as THREE from 'three';

function canvasTex(draw, w = 256, h = 256) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}

export function creamTexture(color = '#F7EFE4', dark = '#E7D7C4') {
  return canvasTex((g, w, h) => {
    g.fillStyle = color;
    g.fillRect(0, 0, w, h);
    g.globalAlpha = 0.22;
    for (let i = 0; i < 90; i += 1) {
      g.fillStyle = i % 3 ? dark : '#FFFFFF';
      g.beginPath();
      g.ellipse((i * 47) % w, (i * 29) % h, 10 + (i % 5) * 4, 5 + (i % 3) * 2, i, 0, Math.PI * 2);
      g.fill();
    }
    g.globalAlpha = 1;
  });
}

export function spongeTexture(sponge) {
  const base = sponge?.color || '#F3D7A1';
  const crumb = sponge?.crumb || '#E4C07E';
  return canvasTex((g, w, h) => {
    g.fillStyle = base;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 240; i += 1) {
      const x = (i * 53) % w;
      const y = (i * 97) % h;
      g.fillStyle = i % 4 === 0 ? '#FFF8EC' : crumb;
      g.globalAlpha = 0.35 + (i % 5) * 0.08;
      g.beginPath();
      g.arc(x, y, 1.2 + (i % 4), 0, Math.PI * 2);
      g.fill();
    }
    g.globalAlpha = 1;
  });
}

export function fillingTexture(filling) {
  const color = filling?.color || '#FFF6EA';
  const dark = filling?.dark || '#F0E0CC';
  return canvasTex((g, w, h) => {
    g.fillStyle = color;
    g.fillRect(0, 0, w, h);
    g.fillStyle = dark;
    g.globalAlpha = 0.45;
    for (let y = 8; y < h; y += 14) g.fillRect(0, y, w, 3);
    g.globalAlpha = 1;
  }, 64, 128);
}
