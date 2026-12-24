import React, { useEffect, useState } from 'react';
import BuilderCakeCanvas from './BuilderCakeCanvas.jsx';
import ThermalReceiptModal from './ThermalReceiptModal.jsx';
import { DEFAULT_MENU_ITEMS, loadMenuCatalog } from '../data/menuCatalog.js';

const ADDONS = [
  { id: 'none', label: 'None', price: 0 },
  { id: 'kunafa', label: 'Dubai Kunafa Pistachio (9 pcs)', price: 400 },
  { id: 'cookie-tin', label: 'Half n Half Cookie Tin (500g)', price: 750 },
  { id: 'brownies', label: 'Fudgy Confetti Brownies (9 pcs)', price: 400 },
  { id: 'cookie-dip', label: 'Cookie + Creamy Choc Dip', price: 300 },
];

const REVIEWS = [
  { text: 'The rich and unique flavours have a far more amazing taste than any high end dessert boutiques.', author: 'Verified Google Review', bg: '#FEF08A', rot: '-2deg' },
  { text: 'I needed a sugar-free cake for my family, and Coco Essence knocked it out of the park.', author: 'Verified Google Review', bg: '#FCE7F3', rot: '1.5deg' },
  { text: 'Her customised cakes are always perfect, and everything she makes is full of flavour and creativity.', author: 'Verified Google Review', bg: '#DCFCE7', rot: '-1.3deg' },
  { text: 'Best 100% eggless bakes in Janakpuri—the Half n Half cookie tin and tiramisu are addictive!', author: 'Delhi-NCR Customer', bg: '#FDE68A', rot: '1.8deg' },
];

function TreatIllustration({ item }) {
  return (
    <svg viewBox="0 0 90 72" style={{ width: 68, height: 54, display: 'block', margin: '0 auto' }}>
      <ellipse cx="45" cy="63" rx="35" ry="6" fill="#FFFFFF" stroke="#8C6249" strokeWidth="1.6" />
      <rect x="20" y="28" width="50" height="32" rx="7" fill={item.color || '#5C3A21'} stroke="#4A2E21" strokeWidth="1.8" />
      <path d="M20,34 Q28,45 35,36 Q45,48 55,36 Q62,44 70,34 L70,28 L20,28 Z" fill={item.accent || '#D97706'} />
      <circle cx="38" cy="24" r="4.5" fill="#E11D48" stroke="#4A2E21" strokeWidth="1.2" />
      <circle cx="50" cy="24" r="4.5" fill="#E11D48" stroke="#4A2E21" strokeWidth="1.2" />
    </svg>
  );
}

export default function Showcase() {
  const [items, setItems] = useState(DEFAULT_MENU_ITEMS || []);
  const [selectedIdx, setSelectedIdx] = useState(null);
  const [placardMode, setPlacardMode] = useState('info');
  const [modal, setModal] = useState(null);

  const [sliceCount, setSliceCount] = useState(2);
  const [isSpinning, setIsSpinning] = useState(true);
  const [weight, setWeight] = useState('500g');
  const [tier, setTier] = useState('Single Tier Round');
  const [dietary, setDietary] = useState('100% Eggless');
  const [addonId, setAddonId] = useState('none');
  const [glazeColor, setGlazeColor] = useState('#5C3A21');
  const [message, setMessage] = useState('');
  const [delivery, setDelivery] = useState('Janakpuri Pickup');
  const [date, setDate] = useState('');
  const [note, setNote] = useState('');
  const [receiptOpen, setReceiptOpen] = useState(false);

  useEffect(() => {
    if (loadMenuCatalog) {
      loadMenuCatalog()
        .then((data) => {
          if (Array.isArray(data) && data.length) setItems(data);
        })
        .catch(() => {});
    }
  }, []);

  const activeItem = selectedIdx !== null ? items[selectedIdx] : null;

  const openItem = (idx) => {
    setSelectedIdx(idx);
    setPlacardMode('info');
    setWeight('500g');
    setAddonId('none');
    setDietary('100% Eggless');
    setTier(items[idx]?.style || 'Single Tier Round');
    setGlazeColor(items[idx]?.color || '#5C3A21');
  };

  const handlePrev = () => openItem((selectedIdx - 1 + items.length) % items.length);
  const handleNext = () => openItem((selectedIdx + 1) % items.length);

  const weightMult = weight === '1kg' ? 1.8 : weight === '1.5kg' ? 2.6 : 1;
  const tierExtra = tier.includes('Two-Tier') ? 600 : 0;
  const dietExtra = dietary.includes('Sugar-Free') ? 150 : 0;
  const addonObj = ADDONS.find((a) => a.id === addonId) || ADDONS[0];
  const estimatedTotal = activeItem
    ? Math.round(Number(activeItem.price || 750) * weightMult) + tierExtra + dietExtra + addonObj.price
    : 750;

  const receiptOrder = activeItem
    ? {
        cakeName: activeItem.name,
        weight,
        tier,
        base: dietary,
        cream: (activeItem.fixed && activeItem.fixed[1]) || 'Signature Cream',
        addons: addonObj.id === 'none' ? 'None' : addonObj.label,
        message: message || 'None',
        delivery: date ? `${delivery} (${date})` : delivery,
        note,
        total: estimatedTotal,
      }
    : {};
    return (
    <div style={{ minHeight: '100vh', backgroundColor: '#FDF6EC', color: '#4A2E21', fontFamily: '"Plus Jakarta Sans", "Inter", sans-serif', overflowX: 'hidden' }}>
      <header style={{ maxWidth: 1120, margin: '0 auto', padding: '18px 20px 6px', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
        <div>
          {selectedIdx !== null ? (
            <button onClick={() => setSelectedIdx(null)} style={{ background: '#FFFDF9', border: '1.5px solid #8C6249', color: '#4A2E21', padding: '7px 14px', borderRadius: 999, fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>
              ← Back to Display Case
            </button>
          ) : (
            <span style={{ backgroundColor: '#EFE3D0', border: '1px solid #D8C3A5', padding: '5px 12px', borderRadius: 999, fontSize: 11.5, fontWeight: 700 }}>
              ★ 5.0 (36 Google Reviews) • Janakpuri
            </span>
          )}
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={() => setModal('how')} style={{ background: 'transparent', border: '1.5px solid #8C6249', color: '#4A2E21', padding: '7px 14px', borderRadius: 999, fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>
            How it works
          </button>
          <button onClick={() => setModal('series')} style={{ background: '#4A2E21', border: '1.5px solid #4A2E21', color: '#FAF3E8', padding: '7px 14px', borderRadius: 999, fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>
            Series & Workshops
          </button>
        </div>
      </header>

      <div style={{ textAlign: 'center', padding: '6px 16px 18px' }}>
        <h1 style={{ margin: 0, fontSize: 'clamp(28px, 5vw, 44px)', fontWeight: 800, letterSpacing: '0.14em', color: '#6E4C36' }}>
          ✦ COCO ESSENCE ✦
        </h1>
        <p style={{ margin: '5px 0 0', fontSize: 12, letterSpacing: '0.18em', fontWeight: 700, color: '#8C6249' }}>
          BY VRINDA • 100% EGGLESS BOUTIQUE BAKERY
        </p>
      </div>

      {selectedIdx === null ? (
        <main style={{ maxWidth: 820, margin: '0 auto', padding: '0 18px 46px' }}>
          <div style={{ position: 'relative', backgroundColor: '#FFFDF9', border: '7px solid #96765E', borderTopLeftRadius: 64, borderTopRightRadius: 64, borderBottomLeftRadius: 12, borderBottomRightRadius: 12, boxShadow: '0 20px 45px rgba(74, 46, 33, 0.14), inset 0 0 28px rgba(244, 233, 216, 0.7)', overflow: 'hidden', padding: '26px 18px 14px' }}>
            <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 5, background: 'linear-gradient(115deg, transparent 20%, rgba(255,255,255,0.62) 24%, rgba(255,255,255,0.62) 29%, transparent 33%, transparent 38%, rgba(255,255,255,0.42) 40%, rgba(255,255,255,0.42) 42%, transparent 45%)' }} />
            {[1, 2, 3].map((shelfNum) => {
              const shelfItems = items.filter((m) => Number(m.shelf) === shelfNum);
              return (
                <div key={shelfNum} style={{ marginBottom: shelfNum < 3 ? 18 : 4 }}>
                  <div style={{ display: 'grid', gridTemplateColumns: shelfNum === 3 ? 'repeat(auto-fit, minmax(110px, 1fr))' : 'repeat(4, 1fr)', gap: 10, alignItems: 'end', padding: '4px 6px 8px' }}>
                    {shelfItems.map((item) => {
                      const idx = items.findIndex((x) => x.id === item.id);
                      return (
                        <button key={item.id} onClick={() => openItem(idx)} style={{ background: 'transparent', border: 'none', borderRadius: 12, padding: '6px 4px', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                          <TreatIllustration item={item} />
                          <div style={{ marginTop: 5, backgroundColor: '#2B2623', color: '#FAF3E8', padding: '4px 8px', borderRadius: 5, fontSize: 10, fontWeight: 700, lineHeight: 1.2, textAlign: 'center', maxWidth: '100%' }}>
                            <div style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 104 }}>{item.name}</div>
                            <div style={{ color: '#FDE68A', fontSize: 9.5 }}>₹{item.price}</div>
                          </div>
                        </button>
                      );
                    })}
                    {shelfNum === 3 && (
                      <div style={{ border: '1.5px dashed #C7B299', borderRadius: 12, padding: '10px 6px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 84, backgroundColor: 'rgba(250, 243, 232, 0.7)' }}>
                        <span style={{ fontSize: 14 }}>✨</span>
                        <span style={{ fontSize: 10, fontWeight: 700, color: '#8C6249', textAlign: 'center', marginTop: 3 }}>More coming soon...</span>
                      </div>
                    )}
                  </div>
                  <div style={{ height: 9, backgroundColor: '#C49A76', borderRadius: 4, borderBottom: '2.5px solid #8C6249' }} />
                </div>
              );
            })}
          </div>
          <div style={{ height: 18, backgroundColor: '#E8CCA8', borderRadius: '0 0 14px 14px', borderTop: '2.5px solid #8C6249', margin: '0 8px' }} />
          <p style={{ textAlign: 'center', fontSize: 12, fontWeight: 700, color: '#8C6249', marginTop: 12 }}>
            Tap any creation inside the display case to slice in 3D, customize & print your receipt
          </p>
        </main>
      ) : (
        <main style={{ maxWidth: 1120, margin: '0 auto', padding: '8px 16px 52px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <button onClick={handlePrev} aria-label="Previous cake" style={{ width: 42, height: 42, flexShrink: 0, borderRadius: '50%', border: '2px solid #4A2E21', backgroundColor: '#FFFDF9', color: '#4A2E21', fontSize: 22, fontWeight: 700, cursor: 'pointer' }}>‹</button>
          <div style={{ flex: 1, display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 28 }}>
            <div style={{ flex: '1 1 320px', maxWidth: 460, textAlign: 'center' }}>
              <div style={{ width: '100%', height: 320, borderRadius: 24, overflow: 'hidden', backgroundColor: '#F5EDE0', border: '2px solid #E2D5C3' }}>
                <BuilderCakeCanvas sliceCount={sliceCount} isSpinning={isSpinning} glazeColor={glazeColor} selectedCake={activeItem} />
              </div>
              <div style={{ marginTop: 12, display: 'inline-flex', alignItems: 'center', gap: 10, backgroundColor: '#FFFDF9', border: '1.5px solid #8C6249', padding: '8px 16px', borderRadius: 999 }}>
                <button onClick={() => setIsSpinning((s) => !s)} style={{ background: 'transparent', border: 'none', fontWeight: 800, color: '#4A2E21', cursor: 'pointer', fontSize: 12 }}>{isSpinning ? '❚❚' : '▶'}</button>
                <span style={{ fontSize: 12, fontWeight: 700 }}>🔪 Slice it</span>
                <input type="range" min={0} max={8} value={sliceCount} onChange={(e) => setSliceCount(Number(e.target.value))} style={{ width: 120, accentColor: '#4A2E21', cursor: 'pointer' }} />
                <span style={{ fontSize: 11, fontWeight: 800, minWidth: 24 }}>{sliceCount}/8</span>
              </div>
              <div style={{ marginTop: 10 }}>
                <span style={{ display: 'inline-block', backgroundColor: '#EFE3D0', border: '1.5px solid #8C6249', padding: '6px 16px', borderRadius: 999, fontSize: 13.5, fontWeight: 800 }}>
                  {placardMode === 'info' ? `Price starts at ₹${activeItem.price}` : `Estimated Total: ₹${estimatedTotal}`}
                </span>
              </div>
            </div>
                        <div style={{ flex: '1 1 320px', maxWidth: 420 }}>
              <div style={{ backgroundColor: '#FFFDF9', border: '2.5px solid #4A2E21', borderRadius: 24, padding: '20px 22px', boxShadow: '0 14px 30px rgba(74, 46, 33, 0.09)' }}>
                <h2 style={{ margin: '0 0 2px', textAlign: 'center', fontSize: 20, fontWeight: 800 }}>{activeItem.name}</h2>
                <div style={{ textAlign: 'center', fontSize: 11.5, fontWeight: 700, color: '#8C6249', marginBottom: 14 }}>{activeItem.style} • 100% Eggless</div>

                {placardMode === 'info' && (
                  <>
                    <div style={{ fontSize: 14, fontWeight: 800, fontStyle: 'italic', marginBottom: 8 }}>Ingredients</div>
                    <ul style={{ margin: '0 0 12px', paddingLeft: 18, fontSize: 13, lineHeight: 1.7, fontWeight: 600 }}>
                      {(activeItem.fixed || ['100% Eggless Fresh Sponge', 'Signature Cream Layer']).map((line) => (
                        <li key={line}>{line}</li>
                      ))}
                    </ul>
                    <div style={{ borderTop: '1.5px dashed #C7B299', paddingTop: 10, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                      <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12.5, lineHeight: 1.65, color: '#5C3A21', fontWeight: 600 }}>
                        {(activeItem.customizable || ['Weight (500g / 1kg)', 'Sugar-Free Option', 'Add-On Boxes']).map((opt) => (
                          <li key={opt}>{opt}</li>
                        ))}
                      </ul>
                      <span style={{ borderLeft: '2px solid #4A2E21', paddingLeft: 8, fontSize: 11.5, fontWeight: 800, fontStyle: 'italic', color: '#8C6249' }}>
                        {'}'} customizable
                      </span>
                    </div>
                  </>
                )}

                {(placardMode === 'order' || placardMode === 'customize') && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxHeight: '52vh', overflowY: 'auto', paddingRight: 4 }}>
                    <div>
                      <div style={{ fontSize: 11.5, fontWeight: 800, marginBottom: 6 }}>Select Weight</div>
                      <div style={{ display: 'flex', gap: 8 }}>
                        {['500g', '1kg', '1.5kg'].map((w) => (
                          <button key={w} onClick={() => setWeight(w)} style={{ flex: 1, padding: '8px 6px', borderRadius: 999, fontSize: 12, fontWeight: 700, cursor: 'pointer', backgroundColor: weight === w ? '#4A2E21' : '#FAF3E8', color: weight === w ? '#FAF3E8' : '#4A2E21', border: '1.5px solid #4A2E21' }}>
                            {w}
                          </button>
                        ))}
                      </div>
                    </div>

                    {placardMode === 'customize' && (
                      <>
                        <div>
                          <div style={{ fontSize: 11.5, fontWeight: 800, marginBottom: 6 }}>Tiers & Format</div>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                            {['Single Tier Round', 'Two-Tier Celebration (+₹600)', 'Signature Dessert Tub'].map((t) => (
                              <button key={t} onClick={() => setTier(t)} style={{ padding: '6px 10px', borderRadius: 999, fontSize: 11, fontWeight: 700, cursor: 'pointer', backgroundColor: tier === t ? '#4A2E21' : '#FAF3E8', color: tier === t ? '#FAF3E8' : '#4A2E21', border: '1px solid #8C6249' }}>
                                {t}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div>
                          <div style={{ fontSize: 11.5, fontWeight: 800, marginBottom: 6 }}>Dietary Preference</div>
                          <div style={{ display: 'flex', gap: 8 }}>
                            {['100% Eggless', 'Sugar-Free (+₹150)'].map((d) => (
                              <button key={d} onClick={() => setDietary(d)} style={{ flex: 1, padding: '7px 8px', borderRadius: 999, fontSize: 11.5, fontWeight: 700, cursor: 'pointer', backgroundColor: dietary === d ? '#4A2E21' : '#FAF3E8', color: dietary === d ? '#FAF3E8' : '#4A2E21', border: '1px solid #8C6249' }}>
                                {d}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div>
                          <div style={{ fontSize: 11.5, fontWeight: 800, marginBottom: 6 }}>Glaze / Drip Color</div>
                          <div style={{ display: 'flex', gap: 8 }}>
                            {['#5C3A21', '#FFF8E7', '#FBBF24', '#F472B6', '#84CC16'].map((c) => (
                              <button key={c} onClick={() => setGlazeColor(c)} style={{ width: 26, height: 26, borderRadius: '50%', backgroundColor: c, cursor: 'pointer', border: glazeColor === c ? '3px solid #4A2E21' : '1.5px solid #8C6249' }} />
                            ))}
                          </div>
                        </div>

                        <div>
                          <div style={{ fontSize: 11.5, fontWeight: 800, marginBottom: 6 }}>Signature Add-On Box</div>
                          <select value={addonId} onChange={(e) => setAddonId(e.target.value)} style={{ width: '100%', padding: '8px 10px', borderRadius: 10, border: '1.5px solid #8C6249', backgroundColor: '#FAF3E8', fontSize: 12, fontWeight: 600 }}>
                            {ADDONS.map((a) => (
                              <option key={a.id} value={a.id}>
                                {a.label} {a.price > 0 ? `(+₹${a.price})` : ''}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div style={{ backgroundColor: '#FEF08A', padding: '10px 12px', borderRadius: 8, border: '1px dashed #8C6249' }}>
                          <div style={{ fontSize: 10.5, fontWeight: 800, marginBottom: 4 }}>DESIGN & THEME NOTE FOR VRINDA</div>
                          <textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Pastel theme, floral topper, less sweet..." style={{ width: '100%', border: 'none', background: 'transparent', fontSize: 12, resize: 'none', outline: 'none', color: '#3B231A' }} />
                        </div>
                      </>
                    )}

                    <div>
                      <div style={{ fontSize: 11.5, fontWeight: 800, marginBottom: 6 }}>Message & Delivery</div>
                      <input type="text" value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Cake inscription (e.g. Happy Birthday!)" style={{ width: '100%', boxSizing: 'border-box', padding: '8px 10px', borderRadius: 10, border: '1.5px solid #8C6249', backgroundColor: '#FAF3E8', fontSize: 12, marginBottom: 8 }} />
                      <div style={{ display: 'flex', gap: 6, marginBottom: 8 }}>
                        {['Janakpuri Pickup', 'Delhi-NCR Delivery'].map((del) => (
                          <button key={del} onClick={() => setDelivery(del)} style={{ flex: 1, padding: '7px 6px', borderRadius: 999, fontSize: 11, fontWeight: 700, cursor: 'pointer', backgroundColor: delivery === del ? '#4A2E21' : '#FAF3E8', color: delivery === del ? '#FAF3E8' : '#4A2E21', border: '1px solid #8C6249' }}>
                            {del}
                          </button>
                        ))}
                      </div>
                      <input type="date" value={date} onChange={(e) => setDate(e.target.value)} style={{ width: '100%', boxSizing: 'border-box', padding: '7px 10px', borderRadius: 10, border: '1.5px solid #8C6249', backgroundColor: '#FAF3E8', fontSize: 12 }} />
                    </div>
                  </div>
                )}
              </div>

              {placardMode === 'info' ? (
                <div style={{ display: 'flex', gap: 12, marginTop: 14 }}>
                  <button onClick={() => setPlacardMode('order')} style={{ flex: 1, backgroundColor: '#4A2E21', color: '#FAF3E8', border: '2px solid #4A2E21', borderRadius: 999, padding: '12px 16px', fontSize: 14, fontWeight: 800, cursor: 'pointer' }}>
                    Order
                  </button>
                  <button onClick={() => setPlacardMode('customize')} style={{ flex: 1, backgroundColor: '#FFFDF9', color: '#4A2E21', border: '2px solid #4A2E21', borderRadius: 999, padding: '12px 16px', fontSize: 14, fontWeight: 800, cursor: 'pointer' }}>
                    Customize
                  </button>
                </div>
              ) : (
                <div style={{ display: 'flex', gap: 12, marginTop: 14 }}>
                  <button onClick={() => setPlacardMode('info')} style={{ backgroundColor: '#FFFDF9', color: '#4A2E21', border: '2px solid #4A2E21', borderRadius: 999, padding: '12px 16px', fontSize: 13, fontWeight: 800, cursor: 'pointer' }}>
                    ← Back
                  </button>
                  <button onClick={() => setReceiptOpen(true)} style={{ flex: 1, backgroundColor: '#4A2E21', color: '#FAF3E8', border: '2px solid #4A2E21', borderRadius: 999, padding: '12px 16px', fontSize: 14, fontWeight: 800, cursor: 'pointer' }}>
                    Print Order (₹{estimatedTotal})
                  </button>
                </div>
              )}
            </div>
          </div>

          <button onClick={handleNext} aria-label="Next cake" style={{ width: 42, height: 42, flexShrink: 0, borderRadius: '50%', border: '2px solid #4A2E21', backgroundColor: '#FFFDF9', color: '#4A2E21', fontSize: 22, fontWeight: 700, cursor: 'pointer' }}>
            ›
          </button>
        </main>
      )}
      <div style={{ backgroundColor: '#F3E7D3', borderTop: '2px dashed #C7B299', padding: '44px 20px 48px' }}>
<div style={{ maxWidth: 1040, margin: '0 auto' }}>
<div style={{ textAlign: 'center', marginBottom: 28 }}>
<h3 style={{ margin: 0, fontSize: 22, fontWeight: 800 }}>Loved Across Janakpuri & Delhi-NCR
5.0 ★ Rating across 36 Google Reviews • 100% Eggless Home Kitchen
<div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 20, marginBottom: 34 }}>
{REVIEWS.map((rev, i) => (
<div key={i} style={{ backgroundColor: rev.bg, color: '#3B231A', padding: '22px 18px 18px', borderRadius: 4, boxShadow: '0 8px 18px rgba(74, 46, 33, 0.12)', transform: rotate(${rev.rot}), position: 'relative' }}>
<div style={{ width: 44, height: 12, backgroundColor: 'rgba(255,255,255,0.65)', position: 'absolute', top: -6, left: '50%', transform: 'translateX(-50%)' }} />
<div style={{ fontSize: 12, marginBottom: 8 }}>★★★★★
"{rev.text}"
<div style={{ fontSize: 11, fontWeight: 700, opacity: 0.75 }}>— {rev.author}

))}
<div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 10, paddingTop: 14, borderTop: '1px solid #D8C3A5' }}>
{[
['Instagram @coco_essence_', 'instagram.com'],
['Google Maps (5.0 ★)', 'google.com'],
['WhatsApp Direct', 'wa.me'],
['Magicpin Menu', 'magicpin.in'],
].map(([label, url]) => (
<a key={label} href={url} target="_blank" rel="noopener noreferrer" style={{ backgroundColor: '#FFFDF9', border: '1.5px solid #8C6249', color: '#4A2E21', textDecoration: 'none', padding: '8px 16px', borderRadius: 999, fontSize: 12, fontWeight: 700 }}>
{label} ↗

))}


{modal && (
<div onClick={() => setModal(null)} style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(43, 38, 35, 0.65)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, zIndex: 9999 }}>
<div onClick={(e) => e.stopPropagation()} style={{ backgroundColor: '#FFFDF9', border: '2px solid #8C6249', borderRadius: 20, maxWidth: 440, width: '100%', padding: 24 }}>
<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
<h3 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>
{modal === 'how' ? 'How Coco Essence Works' : 'Signature Series & Workshops'}

<button onClick={() => setModal(null)} style={{ background: 'transparent', border: '1px solid #8C6249', borderRadius: '50%', width: 30, height: 30, cursor: 'pointer' }}>✕

{modal === 'how' ? (
1. Pick from the Glass Case: Tap any 100% eggless bake on the shelves.
2. Slice & Customize: Inspect the 3D cake, pick Order or Customize.
3. Print Your Receipt: Generate an itemized thermal estimate slip.
4. Confirm on WhatsApp: Send your receipt to Vrinda (no upfront payment) to confirm your slot.
) : (
<div style={{ fontSize: 13.5, lineHeight: 1.6 }}>
• The Misu Series: Espresso, Alphonso Mango & Cherry/Litchi mascarpone tubs.
• Chai Ke Saath: Small-batch artisanal tea loaves & cookie tins.
• Janakpuri Baking Workshops: Hands-on 100% eggless baking sessions.
)}


)}
<ThermalReceiptModal isOpen={receiptOpen} onClose={() => setReceiptOpen(false)} order={receiptOrder} />

);
}

