import { useEffect, useRef, useState } from 'react';
import { inr } from '../data.js';

const INK = '#111111';
const PAPER = '#FFFFFF';
const MONO = "'Courier Prime', ui-monospace, 'Courier New', monospace";
const BARS = [3, 1, 2, 1, 4, 1, 1, 3, 2, 1, 1, 4, 2, 1, 3, 1, 2, 3, 1, 2, 1, 4, 1, 2, 3, 1, 1, 2, 1, 3];
const WA_NUMBER = '919711558203';

const stamp = () =>
  new Date()
    .toLocaleString('en-US', { month: 'short', day: '2-digit', year: 'numeric', hour: 'numeric', minute: '2-digit' })
    .replace(/,/g, '')
    .toUpperCase();

const first = (list, fallback) => list.map((v) => (v == null ? '' : String(v)).trim()).find(Boolean) || fallback;

const DASH = '-'.repeat(30);

function InkCake() {
  return (
    <svg viewBox="0 0 160 160" width="118" height="118" aria-hidden="true" style={{ display: 'block', margin: '4px auto 6px' }}>
      <defs>
        <pattern id="tr-stipple" width="5" height="5" patternUnits="userSpaceOnUse">
          <circle cx="1.2" cy="1.2" r="0.8" fill={INK} />
          <circle cx="3.8" cy="3.6" r="0.6" fill={INK} />
        </pattern>
      </defs>
      <path d="M14 132 L44 114 H146 L116 132 Z" fill={PAPER} stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M40 114 V76 C40 58 58 48 80 48 C102 48 120 58 120 76 V114 Z" fill={PAPER} stroke={INK} strokeWidth="2.8" strokeLinejoin="round" />
      <ellipse cx="80" cy="74" rx="40" ry="12" fill={PAPER} stroke={INK} strokeWidth="2.4" />
      <path d="M40 76 C48 86 56 79 63 85 C67 94 73 93 76 83 C84 90 94 90 100 81 C108 89 114 87 120 76" fill="none" stroke={INK} strokeWidth="3.2" strokeLinecap="round" />
      <path d="M52 94 V103 M68 96 V106 M90 96 V105 M106 93 V102" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
      <path d="M46 88 C60 98 100 100 114 88 V104 H46 Z" fill="url(#tr-stipple)" />
      <circle cx="64" cy="44" r="9" fill={PAPER} stroke={INK} strokeWidth="2.2" />
      <circle cx="80" cy="37" r="9" fill={PAPER} stroke={INK} strokeWidth="2.2" />
      <circle cx="96" cy="44" r="9" fill={PAPER} stroke={INK} strokeWidth="2.2" />
      <path d="M80 28 V14" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
      <path d="M80 14 C85 9 91 10 91 10 C89 16 83 17 80 14" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function drawLeaders(g, x1, x2, y) {
  g.beginPath();
  for (let x = x1; x < x2; x += 9) {
    g.moveTo(x + 1.5, y - 4);
    g.arc(x, y - 4, 1.5, 0, Math.PI * 2);
  }
  g.fill();
}

function saveReceipt({ name, weight, rows, total, when }) {
  const W = 680;
  const H = 1200;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d');
  g.fillStyle = PAPER;
  g.fillRect(0, 0, W, H);
  g.fillStyle = INK;
  g.strokeStyle = INK;
  g.textAlign = 'center';
  g.font = `bold 40px ${MONO}`;
  g.fillText('COCO', W / 2, 72);
  g.fillText('ESSENCE', W / 2, 114);
  g.font = `20px ${MONO}`;
  g.fillText('BY VRINDA • 100% EGGLESS • JANAKPURI', W / 2, 148);
  g.fillText(when, W / 2, 174);

  g.textAlign = 'left';
  g.font = `20px ${MONO}`;
  g.fillText('-'.repeat(38), 60, 204);

  g.lineWidth = 3;
  g.strokeRect(240, 220, 200, 200);
  g.beginPath();
  g.moveTo(300, 380);
  g.lineTo(300, 320);
  g.quadraticCurveTo(300, 284, 360, 284);
  g.quadraticCurveTo(420, 284, 420, 320);
  g.lineTo(420, 380);
  g.stroke();
  g.beginPath();
  g.moveTo(300, 322);
  g.quadraticCurveTo(316, 336, 332, 326);
  g.quadraticCurveTo(348, 342, 362, 326);
  g.quadraticCurveTo(380, 340, 398, 324);
  g.quadraticCurveTo(410, 332, 420, 322);
  g.stroke();
  g.beginPath();
  g.arc(340, 278, 9, 0, Math.PI * 2);
  g.moveTo(364, 270);
  g.arc(356, 270, 8, 0, Math.PI * 2);
  g.moveTo(372, 278);
  g.arc(372, 278, 8, 0, Math.PI * 2);
  g.stroke();
  for (let i = 0; i < 80; i++) {
    g.beginPath();
    g.arc(310 + ((i * 41) % 100), 334 + ((i * 19) % 34), 1.4, 0, Math.PI * 2);
    g.fill();
  }

  g.textAlign = 'center';
  g.font = `bold 26px ${MONO}`;
  g.fillText(name.toUpperCase(), W / 2, 452);
  g.font = `18px ${MONO}`;
  g.fillText(weight.toUpperCase(), W / 2, 478);

  g.textAlign = 'left';
  g.font = `18px ${MONO}`;
  g.fillText('-'.repeat(38), 60, 504);
  g.font = `bold 16px ${MONO}`;
  g.fillText('INGREDIENTS', 60, 532);
  let y = 562;
  g.font = `17px ${MONO}`;
  rows.forEach(([k, v]) => {
    g.textAlign = 'left';
    g.fillText(k, 60, y);
    const kw = g.measureText(k).width;
    g.textAlign = 'right';
    g.fillText(String(v).toUpperCase(), W - 60, y);
    const vw = g.measureText(String(v).toUpperCase()).width;
    drawLeaders(g, 60 + kw + 10, W - 60 - vw - 12, y);
    y += 30;
  });
  y -= 4;
  g.textAlign = 'left';
  g.font = `18px ${MONO}`;
  g.fillText('-'.repeat(38), 60, y + 8);
  g.font = `bold 22px ${MONO}`;
  g.fillText('TOTAL', 60, y + 40);
  const tv = `FROM ${inr(total)}`;
  const tw = g.measureText(tv).width;
  g.textAlign = 'right';
  g.fillText(tv, W - 60, y + 40);
  drawLeaders(g, 60 + g.measureText('TOTAL').width + 10, W - 60 - tw - 12, y + 40);
  y += 58;
  g.textAlign = 'left';
  g.font = `18px ${MONO}`;
  g.fillText('-'.repeat(38), 60, y);
  g.textAlign = 'center';
  g.font = `bold 18px ${MONO}`;
  g.fillText('THANK YOU!', W / 2, y + 30);
  g.font = `17px ${MONO}`;
  g.fillText('ORDER AT LEAST 48 HOURS AHEAD.', W / 2, y + 56);
  g.fillText('JANAKPURI PICKUP OR DELHI-NCR DELIVERY.', W / 2, y + 80);
  let bx = 180;
  BARS.forEach((w, i) => {
    if (i % 2 === 0) g.fillRect(bx, y + 100, w * 3, 58);
    bx += w * 3 + 5;
  });
  g.font = `16px ${MONO}`;
  g.fillText('DESIGN CE8240', W / 2, y + 184);

  const a = document.createElement('a');
  a.href = c.toDataURL('image/png');
  a.download = 'coco-essence-receipt.png';
  document.body.appendChild(a);
  a.click();
  a.remove();
}

export default function ThermalReceiptModal({ isOpen = true, onClose, order, ...rest }) {
  const o = order || rest;
  const [phase, setPhase] = useState('printing');
  const [fit, setFit] = useState(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const stageRef = useRef(null);
  const feedRef = useRef(null);
  const when = useRef(stamp());
  const ing = o.ingredients || {};
  const name = o.cakeName || o.name || 'Signature Cake';
  const weight = String(o.weight || o.size || '500g').toUpperCase();
  const note = first([o.note, ing.NOTE], '');
  const rows = [
    ['CAKE BASE', first([o.base, ing.BASE, ing['CAKE BASE']], 'Signature Bake • 100% Eggless')],
    ['CREAM', first([o.cream, ing.CREAM], 'Whipped Mascarpone')],
    ['ADD-ONS', first([o.addons, ing.ADDONS, ing['ADD-ONS'], ing['ADD-ON']], 'None')],
    ['DELIVERY', first([o.delivery, ing.DELIVERY, ing.FULFILLMENT], 'Janakpuri Pickup')],
    ...(note ? [['NOTE', note]] : []),
  ];
  const total = o.total ?? 0;
  const waText =
    o.summary ||
    [
      'Hello Vrinda! Order from Coco Essence:',
      '',
      `${name.toUpperCase()} — ${weight}`,
      ...rows.map(([k, v]) => `• ${k}: ${v}`),
      '',
      `Estimated total: ${inr(total)}`,
      'No upfront payment — Vrinda confirms slot & final quote.',
    ].join('\n');
  const printing = phase === 'printing';

  useEffect(() => {
    if (!isOpen) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) return undefined;
    setPhase('printing');
    setFit(null);
    setTilt({ rx: 0, ry: 0 });
    const t = setTimeout(() => setPhase('done'), 3200);
    return () => clearTimeout(t);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || phase !== 'done') return undefined;
    const measure = () => {
      const stage = stageRef.current;
      const feed = feedRef.current;
      if (!stage || !feed) return;
      const h = feed.offsetHeight;
      if (!h) return;
      const avail = Math.min(stage.clientHeight - 6, window.innerHeight * 0.72);
      const s = Math.min(1, avail / h);
      setFit({ s, h: Math.ceil(h * s) });
    };
    measure();
    const t = setTimeout(measure, 350);
    window.addEventListener('resize', measure);
    return () => {
      clearTimeout(t);
      window.removeEventListener('resize', measure);
    };
  }, [isOpen, phase]);

  if (!isOpen) return null;

  const tiltOn = (e) => {
    if (printing) return;
    const el = feedRef.current;
    if (!el) return;
    const p = e.touches ? e.touches[0] : e;
    if (!p) return;
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const nx = Math.max(-1, Math.min(1, ((p.clientX - r.left) / r.width) * 2 - 1));
    const ny = Math.max(-1, Math.min(1, ((p.clientY - r.top) / r.height) * 2 - 1));
    setTilt({ rx: -ny * 8, ry: nx * 10 });
  };
  const tiltOff = () => setTilt({ rx: 0, ry: 0 });

  const feedStyle = printing
    ? undefined
    : { transform: `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) scale(${fit ? fit.s : 1})` };

  return (
    <div
      className={`tr${printing ? '' : ' is-done'}`}
      role="dialog"
      aria-modal="true"
      aria-label="Order receipt"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Courier+Prime:wght@400;700&display=swap');
        .tr{position:fixed;inset:0;z-index:100;display:flex;flex-direction:column;align-items:center;padding:0 16px;background:rgba(0,0,0,0.85);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);color:#fff;font-family:${MONO};overflow:hidden}
        .tr-top{width:100%;max-width:760px;flex:none;display:flex;justify-content:space-between;align-items:center;padding:16px 4px 10px}
        .tr-print{display:inline-flex;align-items:center;gap:9px;font-size:10px;font-weight:700;letter-spacing:.32em}
        .tr-print::after{content:'';width:6px;height:6px;border-radius:50%;background:#fff;animation:trBlink 1s steps(2,start) infinite}
        @keyframes trBlink{to{opacity:.15}}
        .tr-x{min-width:40px;height:34px;padding:0 14px;border:1px solid rgba(255,255,255,.4);border-radius:999px;background:rgba(20,20,20,.4);color:#fff;font-family:${MONO};font-size:10px;font-weight:700;letter-spacing:.18em;cursor:pointer}
        .tr-x:hover{border-color:#fff;background:rgba(255,255,255,.12)}
        .tr-stage{flex:1;min-height:0;width:100%;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;overflow:hidden;padding:0 10px}
        .tr-stage.is-done{justify-content:center;overflow:visible}
        .tr-fit{width:100%;flex:none;display:flex;justify-content:center;align-items:center}
        .tr-feed{width:340px;max-width:100%;transform-origin:center center;will-change:transform;animation:trFeed 3.2s cubic-bezier(.45,.05,.25,1) both}
        .tr-feed.is-fit{animation:none;transition:transform .22s ease}
        @keyframes trFeed{from{transform:translateY(100%)}to{transform:translateY(0)}}
        .tr-zag{height:10px}
        .tr-zag--top{background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='10'%3E%3Cpath d='M0 10 L8 0 L16 10 Z' fill='%23FFFFFF'/%3E%3C/svg%3E") 0 0/16px 10px repeat-x}
        .tr-zag--bottom{background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='10'%3E%3Cpath d='M0 0 L8 10 L16 0 Z' fill='%23FFFFFF'/%3E%3C/svg%3E") 0 0/16px 10px repeat-x}
        .tr-paper{background:${PAPER};color:${INK};padding:14px 16px 16px;font-family:${MONO};font-size:11px;line-height:1.42;letter-spacing:.02em;box-shadow:0 26px 54px rgba(0,0,0,.6)}
        .tr-logo{display:flex;flex-direction:column;align-items:center;font-size:17px;font-weight:700;line-height:1.1;letter-spacing:.18em}
        .tr-logo span:last-child{padding-left:.18em}
        .tr-center{text-align:center}
        .tr-sub{margin-top:4px;font-size:8px;font-weight:700;letter-spacing:.08em;text-transform:uppercase}
        .tr-time{font-size:8.5px;font-weight:700;letter-spacing:.06em}
        .tr-dash{margin:5px 0 4px;text-align:center;font-size:9px;line-height:1;letter-spacing:.02em;white-space:nowrap;overflow:hidden}
        .tr-name{text-align:center;font-size:12.5px;font-weight:700;line-height:1.25;letter-spacing:.04em;text-transform:uppercase;overflow-wrap:anywhere}
        .tr-weight{text-align:center;font-size:9.5px;font-weight:700;letter-spacing:.14em}
        .tr-sec{margin:1px 0 2px;font-size:8.5px;font-weight:700;letter-spacing:.14em}
        .tr-row{display:flex;align-items:baseline;gap:4px;padding:1px 0;font-size:9.5px;line-height:1.35}
        .tr-k{flex:none;white-space:nowrap;font-weight:700;letter-spacing:.02em}
        .tr-dots{flex:1;min-width:10px;border-bottom:1px dotted ${INK};transform:translateY(-3px)}
        .tr-v{flex:0 1 auto;max-width:58%;text-align:right;text-transform:uppercase;overflow-wrap:anywhere}
        .tr-total{display:flex;align-items:baseline;gap:4px;font-size:10.5px;font-weight:700;line-height:1.3}
        .tr-foot{margin:3px 0 0;text-align:center;font-size:8px;font-weight:700;line-height:1.55;letter-spacing:.03em;text-transform:uppercase}
        .tr-bar{display:flex;justify-content:center;gap:2px;height:28px;margin:7px auto 3px}
        .tr-bar span{display:block;height:100%;background:${INK}}
        .tr-code{text-align:center;font-size:7.5px;font-weight:700;letter-spacing:.22em}
        .tr-slot{flex:none;width:100%;max-width:400px;height:38px;display:flex;align-items:center;justify-content:space-between;padding:0 20px;border-radius:9px 9px 5px 5px;background:linear-gradient(180deg,#2c2c2c,#191919 55%,#0c0c0c);border:1px solid rgba(255,255,255,.22);box-shadow:0 12px 26px rgba(0,0,0,.65),inset 0 1px 0 rgba(255,255,255,.1);position:relative;z-index:3;font-size:9px;font-weight:700;letter-spacing:.28em}
        .tr-slot::after{content:'';position:absolute;left:16px;right:16px;bottom:5px;height:3px;border-radius:999px;background:#000}
        .tr-slot em{width:7px;height:7px;border-radius:50%;background:#4ade80;box-shadow:0 0 10px #4ade80}
        .tr-actions{flex:none;display:flex;align-items:center;justify-content:center;gap:10px;padding:14px 0 20px;animation:trIn .3s ease both}
        @keyframes trIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
        .tr-pill{min-height:42px;display:inline-flex;align-items:center;justify-content:center;padding:10px 22px;border-radius:999px;border:1px solid rgba(255,255,255,.34);background:rgba(28,28,28,.72);color:#fff;font-family:${MONO};font-size:12px;font-weight:700;letter-spacing:.06em;text-decoration:none;cursor:pointer;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);transition:background .2s ease,border-color .2s ease,transform .2s ease}
        .tr-pill:hover{border-color:#fff;background:rgba(255,255,255,.14);transform:translateY(-1px)}
        .tr-round{width:42px;height:42px;padding:0;display:grid;place-items:center;border-radius:50%;border:1px solid rgba(255,255,255,.34);background:rgba(28,28,28,.72);color:#fff;font-family:${MONO};font-size:15px;cursor:pointer;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}
        .tr-round:hover{border-color:#fff;background:rgba(255,255,255,.14)}
        @media(max-width:380px){.tr-feed{width:100%}.tr-paper{padding:12px 13px 14px}}
      `}</style>

      {printing && (
        <div className="tr-top">
          <span className="tr-print">PRINTING</span>
          <button type="button" className="tr-x" aria-label="Skip printing" onClick={() => setPhase('done')}>
            SKIP
          </button>
        </div>
      )}

      <div className={`tr-stage${printing ? '' : ' is-done'}`} ref={stageRef}>
        <div className="tr-fit" style={!printing && fit ? { height: fit.h } : undefined}>
          <div
            ref={feedRef}
            className={`tr-feed${printing ? '' : ' is-fit'}`}
            style={feedStyle}
            onMouseMove={tiltOn}
            onMouseLeave={tiltOff}
            onTouchMove={tiltOn}
            onTouchEnd={tiltOff}
          >
            <div className="tr-zag tr-zag--top" aria-hidden="true" />
            <div className="tr-paper">
              <div className="tr-logo">
                <span>COCO</span>
                <span>ESSENCE</span>
              </div>
              <div className="tr-center tr-sub">BY VRINDA • 100% EGGLESS • JANAKPURI</div>
              <div className="tr-center tr-time">{when.current}</div>
              <div className="tr-dash" aria-hidden="true">{DASH}</div>

              <InkCake />
              <div className="tr-name">{name}</div>
              <div className="tr-weight">{weight}</div>
              <div className="tr-dash" aria-hidden="true">{DASH}</div>

              <div className="tr-sec">INGREDIENTS</div>
              {rows.map(([k, v]) => (
                <div className="tr-row" key={k}>
                  <span className="tr-k">{k}</span>
                  <span className="tr-dots" aria-hidden="true" />
                  <span className="tr-v">{v}</span>
                </div>
              ))}
              <div className="tr-dash" aria-hidden="true">{DASH}</div>
              <div className="tr-total">
                <span className="tr-k">TOTAL</span>
                <span className="tr-dots" aria-hidden="true" />
                <span className="tr-v">FROM {inr(total)}</span>
              </div>
              <div className="tr-dash" aria-hidden="true">{DASH}</div>

              <p className="tr-foot">THANK YOU! ORDER AT LEAST 48 HOURS AHEAD. JANAKPURI PICKUP OR DELHI-NCR DELIVERY.</p>

              <div className="tr-bar" aria-hidden="true">
                {BARS.map((w, i) => (i % 2 === 0 ? <span key={i} style={{ width: w * 2 }} /> : null))}
              </div>
              <div className="tr-code">DESIGN CE8240</div>
            </div>
            <div className="tr-zag tr-zag--bottom" aria-hidden="true" />
          </div>
        </div>
      </div>

      {printing && (
        <div className="tr-slot">
          <span>COCO ESSENCE</span>
          <em aria-hidden="true" />
        </div>
      )}

      {!printing && (
        <div className="tr-actions">
          <button type="button" className="tr-round" onClick={onClose} aria-label="Close receipt">
            ↺
          </button>
          <button
            type="button"
            className="tr-pill"
            onClick={() => saveReceipt({ name, weight, rows, total, when: when.current })}
          >
            ↓ Save
          </button>
          <a
            className="tr-pill"
            href={`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(waText)}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            ↑ Share
          </a>
        </div>
      )}
    </div>
  );
}
