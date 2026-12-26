const fs = require('fs');
const path = require('path');

const categories = [
  'captions',
  'text-styles',
  'masks',
  'transitions',
  'keyframes',
  'draw',
  'layers-25d',
  'overlays'
];

const colors = JSON.parse(fs.readFileSync('tokens/colors.json', 'utf8'));
const presets = {};

for (const cat of categories) {
  const dirPath = path.join(process.cwd(), cat);
  if (!fs.existsSync(dirPath)) continue;
  const files = fs.readdirSync(dirPath).filter(f => f.endsWith('.json'));
  presets[cat] = files.map(f => ({
    file: f,
    data: JSON.parse(fs.readFileSync(path.join(dirPath, f), 'utf8'))
  }));
}

// Optional real photo from repo (e.g. preview/sample.jpg or preview/sample.png)
let photoDataUri = '';
for (const ext of ['jpg', 'jpeg', 'png', 'webp']) {
  const p = path.join(process.cwd(), 'preview', `sample.${ext}`);
  if (fs.existsSync(p)) {
    const mime = ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg';
    photoDataUri = `data:${mime};base64,${fs.readFileSync(p).toString('base64')}`;
    break;
  }
}

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>vox-space-kit v1 — Real Photo Stage Preview</title>
<style>
  :root {
    --bg-void: ${colors.bg_void};
    --bg-panel: ${colors.bg_panel};
    --text-primary: ${colors.text_primary};
    --text-muted: ${colors.text_muted};
    --accent-cyan: ${colors.accent_cyan};
    --accent-amber: ${colors.accent_amber};
    --accent-alert: ${colors.accent_alert};
    --border-subtle: ${colors.border_subtle};
  }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    font-family: Inter, system-ui, sans-serif;
    background: var(--bg-void);
    color: var(--text-primary);
    padding: 14px;
  }
  .top { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; justify-content: space-between; margin-bottom: 12px; }
  h1 { font-size: 18px; margin: 0; }
  .controls { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; font-size: 12px; color: var(--text-muted); }
  .controls input, .controls select {
    background: var(--bg-panel); color: var(--text-primary);
    border: 1px solid var(--border-subtle); border-radius: 6px; padding: 4px 8px;
  }
  .tabs { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 14px; }
  .tab {
    background: var(--bg-panel); color: var(--text-muted); border: 1px solid var(--border-subtle);
    padding: 6px 10px; border-radius: 6px; cursor: pointer; font-size: 12px;
  }
  .tab.active { background: var(--accent-cyan); color: var(--bg-void); border-color: var(--accent-cyan); font-weight: 700; }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 14px; }
  .card { background: var(--bg-panel); border: 1px solid var(--border-subtle); border-radius: 10px; overflow: hidden; }

  .stage {
    position: relative;
    width: 100%;
    aspect-ratio: 16 / 9;
    overflow: hidden;
    background: #05070c;
  }
  .photo-layer {
    position: absolute; inset: 0;
    background-size: cover; background-position: center;
    transform-origin: center;
    animation: kf_settle 6s ease-in-out infinite alternate;
  }
  .photo-layer.kf-h-drift { animation: kf_hdrift 7s linear infinite alternate; }
  .photo-layer.kf-v-pan { animation: kf_vpan 6s ease-in-out infinite alternate; }
  .photo-layer.kf-orbit { animation: kf_orbit 8s ease-in-out infinite alternate; }
  .photo-layer.kf-dolly { animation: kf_dolly 5s ease-in-out infinite alternate; }
  .photo-layer.kf-pull { animation: kf_pull 5s ease-in-out infinite alternate; }
  .photo-layer.kf-breathe { animation: kf_breathe 4s ease-in-out infinite; }

  @keyframes kf_settle { 0% { transform: scale(1); } 100% { transform: scale(1.14); } }
  @keyframes kf_hdrift { 0% { transform: scale(1.12) translateX(-5%); } 100% { transform: scale(1.12) translateX(5%); } }
  @keyframes kf_vpan { 0% { transform: scale(1.14) translateY(-5%); } 100% { transform: scale(1.14) translateY(5%); } }
  @keyframes kf_orbit { 0% { transform: scale(1.12) rotate(-2.5deg); } 100% { transform: scale(1.15) rotate(2.5deg); } }
  @keyframes kf_dolly { 0% { transform: scale(1); } 100% { transform: scale(1.28); } }
  @keyframes kf_pull { 0% { transform: scale(1.2); } 100% { transform: scale(1); } }
  @keyframes kf_breathe { 0%,100% { transform: scale(1.03); } 50% { transform: scale(1.09); } }

  /* Mask overlays */
  .mask-layer { position: absolute; inset: 0; pointer-events: none; }
  .msk-reticle::before {
    content: ""; position: absolute; left: 50%; top: 50%; width: 110px; height: 110px;
    transform: translate(-50%, -50%); border-radius: 50%;
    border: 2px solid var(--accent-cyan);
    box-shadow: 0 0 0 999px rgba(6,8,13,0.62);
  }
  .msk-box::before {
    content: ""; position: absolute; left: 50%; top: 50%; width: 56%; height: 54%;
    transform: translate(-50%, -50%); border: 1.5px solid var(--text-primary);
    box-shadow: 0 0 0 999px rgba(6,8,13,0.62);
  }
  .msk-dim::before {
    content: ""; position: absolute; inset: 0;
    background: radial-gradient(circle at 50% 50%, transparent 24%, rgba(6,8,13,0.75) 72%);
  }
  .msk-split::before {
    content: ""; position: absolute; top: 0; bottom: 0; left: 50%; width: 2px;
    background: var(--accent-amber); box-shadow: -150px 0 0 rgba(6,8,13,0.45);
  }
  .msk-horizon::before {
    content: ""; position: absolute; left: 0; right: 0; bottom: 0; height: 38%;
    border-top: 1.5px solid var(--accent-cyan); background: rgba(6,8,13,0.55);
  }
  .msk-twin::before, .msk-twin::after {
    content: ""; position: absolute; top: 18%; bottom: 18%; width: 38%;
    border: 1px solid var(--border-subtle);
  }
  .msk-twin::before { left: 8%; }
  .msk-twin::after { right: 8%; }
  .msk-radar::before {
    content: ""; position: absolute; left: 50%; top: 50%; width: 120px; height: 120px;
    transform: translate(-50%, -50%); border-radius: 50%;
    border: 1.5px dashed var(--accent-cyan);
    box-shadow: 0 0 0 999px rgba(6,8,13,0.5);
  }

  /* Caption & Text styles on top of photo */
  .cap { position: absolute; z-index: 3; font-size: 13px; line-height: 1.25; }
  .cap-bottom { left: 8%; right: 8%; bottom: 9%; text-align: center; background: rgba(14,20,32,0.88); padding: 6px 10px; border-radius: 6px; border: 1px solid var(--border-subtle); }
  .cap-word { left: 50%; bottom: 14%; transform: translateX(-50%); background: rgba(6,8,13,0.85); padding: 5px 10px; border-bottom: 2px solid var(--accent-cyan); }
  .cap-pill { left: 6%; bottom: 12%; background: rgba(14,20,32,0.92); padding: 5px 12px; border-radius: 999px; border: 1px solid var(--border-subtle); }
  .cap-top { left: 0; right: 0; top: 0; background: rgba(6,8,13,0.85); padding: 5px 12px; border-bottom: 1px solid var(--accent-amber); font-size: 11px; }
  .cap-box { left: 50%; bottom: 16%; transform: translateX(-50%); background: rgba(14,20,32,0.94); padding: 7px 12px; border: 1px solid var(--accent-cyan); }
  .cap-quote { left: 10%; right: 10%; bottom: 12%; text-align: center; font-style: italic; color: var(--text-muted); text-shadow: 0 2px 8px #000; }
  .cap-ghost { left: 50%; bottom: 8%; transform: translateX(-50%); opacity: 0.75; text-shadow: 0 2px 10px #000; }

  .meta { padding: 10px 12px; }
  .id { font-family: monospace; color: var(--accent-cyan); font-size: 13px; font-weight: 700; }
  .desc { font-size: 11px; color: var(--text-muted); margin-top: 4px; }
</style>
</head>
<body>
  <div class="top">
    <h1>vox-space-kit v1 — Photo + Mask + Keyframe + Caption</h1>
    <div class="controls">
      <label>Caption: <input id="capText" value="Event Horizon ke paar kya hai?" /></label>
      <label>Accent:
        <select id="accentPick">
          <option value="#38BDF8">Cyan</option>
          <option value="#F59E0B">Amber</option>
          <option value="#EF4444">Alert Red</option>
        </select>
      </label>
      <label>Speed: <input id="speedPick" type="range" min="0.5" max="2" step="0.1" value="1" /></label>
    </div>
  </div>
  <div class="tabs" id="tabs"></div>
  <div class="grid" id="grid"></div>

<script>
const data = ${JSON.stringify(presets)};
const uploadedPhoto = ${JSON.stringify(photoDataUri)};

// Fallback realistic space SVG scene (used if preview/sample.jpg is not present)
const fallbackSvg = encodeURIComponent(\`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">
  <defs>
    <radialGradient id="neb" cx="65%" cy="38%" r="55%">
      <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.45"/>
      <stop offset="45%" stop-color="#1d4ed8" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="#05070c" stop-opacity="1"/>
    </radialGradient>
    <radialGradient id="planet" cx="35%" cy="35%" r="65%">
      <stop offset="0%" stop-color="#f59e0b"/>
      <stop offset="55%" stop-color="#7c2d12"/>
      <stop offset="100%" stop-color="#0b0f19"/>
    </radialGradient>
  </defs>
  <rect width="1280" height="720" fill="#05070c"/>
  <rect width="1280" height="720" fill="url(#neb)"/>
  <circle cx="920" cy="430" r="240" fill="url(#planet)"/>
  <ellipse cx="920" cy="430" rx="370" ry="62" fill="none" stroke="#bae6fd" stroke-opacity="0.35" stroke-width="5" transform="rotate(-14 920 430)"/>
  <g fill="#f8fafc" opacity="0.85">
    <circle cx="140" cy="110" r="1.5"/><circle cx="310" cy="220" r="2"/><circle cx="520" cy="95" r="1.2"/>
    <circle cx="760" cy="160" r="1.8"/><circle cx="1120" cy="130" r="1.5"/><circle cx="240" cy="540" r="2"/>
    <circle cx="480" cy="610" r="1.4"/><circle cx="1180" cy="580" r="1.8"/><circle cx="640" cy="340" r="1.2"/>
  </g>
</svg>\`);

const bgUrl = uploadedPhoto || ('url("data:image/svg+xml,' + fallbackSvg + '")');

const tabsEl = document.getElementById('tabs');
const gridEl = document.getElementById('grid');
let activeCat = Object.keys(data)[0];

function maskClass(id) {
  if (id.includes('reticle')) return 'msk-reticle';
  if (id.includes('box')) return 'msk-box';
  if (id.includes('dim')) return 'msk-dim';
  if (id.includes('split')) return 'msk-split';
  if (id.includes('horizon')) return 'msk-horizon';
  if (id.includes('twin')) return 'msk-twin';
  if (id.includes('radar')) return 'msk-radar';
  return 'msk-dim';
}

function kfClass(id) {
  if (id.includes('h_drift')) return 'kf-h-drift';
  if (id.includes('v_pan')) return 'kf-v-pan';
  if (id.includes('orbit')) return 'kf-orbit';
  if (id.includes('dolly')) return 'kf-dolly';
  if (id.includes('pull')) return 'kf-pull';
  if (id.includes('breathe')) return 'kf-breathe';
  return '';
}

function capClass(id) {
  if (id.includes('word')) return 'cap-word';
  if (id.includes('pill')) return 'cap-pill';
  if (id.includes('top')) return 'cap-top';
  if (id.includes('box')) return 'cap-box';
  if (id.includes('quote')) return 'cap-quote';
  if (id.includes('ghost')) return 'cap-ghost';
  return 'cap-bottom';
}

function render() {
  const capText = document.getElementById('capText').value || 'Space Telemetry';
  const accent = document.getElementById('accentPick').value;
  const speed = parseFloat(document.getElementById('speedPick').value || '1');
  document.documentElement.style.setProperty('--accent-cyan', accent);

  document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t.dataset.cat === activeCat));
  gridEl.innerHTML = '';

  (data[activeCat] || []).forEach(item => {
    const d = item.data;
    const mCls = activeCat === 'masks' ? maskClass(d.id) : 'msk-dim';
    const kCls = activeCat === 'keyframes' ? kfClass(d.id) : '';
    const cCls = activeCat === 'captions' ? capClass(d.id) : 'cap-bottom';
    const dur = (6 / speed).toFixed(1) + 's';

    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = \`
      <div class="stage">
        <div class="photo-layer \${kCls}" style="background-image: \${uploadedPhoto ? 'url(' + uploadedPhoto + ')' : 'url(&quot;data:image/svg+xml,' + fallbackSvg + '&quot;)'}; animation-duration: \${dur};"></div>
        <div class="mask-layer \${mCls}"></div>
        <div class="cap \${cCls}">\${capText}</div>
      </div>
      <div class="meta">
        <div class="id">\${d.id}</div>
        <div class="desc">\${d.layout || d.shape || d.mode || d.rig || d.effect || d.type || d.role || ''}</div>
      </div>
    \`;
    gridEl.appendChild(card);
  });
}

Object.keys(data).forEach(cat => {
  const btn = document.createElement('button');
  btn.className = 'tab' + (cat === activeCat ? ' active' : '');
  btn.dataset.cat = cat;
  btn.textContent = cat + ' (' + data[cat].length + ')';
  btn.onclick = () => { activeCat = cat; render(); };
  tabsEl.appendChild(btn);
});

['capText', 'accentPick', 'speedPick'].forEach(id => {
  document.getElementById(id).addEventListener('input', render);
});
render();
</script>
</body>
</html>`;

fs.writeFileSync('preview/gallery.html', html);
console.log('Generated preview/gallery.html');
