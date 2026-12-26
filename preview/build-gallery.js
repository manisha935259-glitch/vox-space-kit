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

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>vox-space-kit v1 Preview</title>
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
  body {
    margin: 0;
    font-family: Inter, system-ui, sans-serif;
    background: var(--bg-void);
    color: var(--text-primary);
    padding: 16px;
  }
  h1 { font-size: 20px; margin: 0 0 8px; }
  .tabs { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 16px; }
  .tab {
    background: var(--bg-panel);
    color: var(--text-muted);
    border: 1px solid var(--border-subtle);
    padding: 6px 10px;
    border-radius: 6px;
    cursor: pointer;
    font-size: 13px;
  }
  .tab.active { color: var(--bg-void); background: var(--accent-cyan); border-color: var(--accent-cyan); font-weight: 600; }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 14px; }
  .card {
    background: var(--bg-panel);
    border: 1px solid var(--border-subtle);
    border-radius: 10px;
    overflow: hidden;
  }
  .stage {
    height: 150px;
    background: radial-gradient(circle at 30% 30%, #162238, var(--bg-void));
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
  }
  .meta { padding: 10px 12px; font-size: 12px; }
  .id { font-family: monospace; color: var(--accent-cyan); font-size: 13px; font-weight: bold; }
  .json { color: var(--text-muted); margin-top: 6px; font-family: monospace; font-size: 11px; white-space: pre-wrap; max-height: 90px; overflow: auto; }
  /* Basic visual previews */
  .cap-box { background: rgba(14,20,32,0.9); border: 1px solid var(--border-subtle); padding: 6px 12px; border-radius: 4px; font-size: 14px; }
  .mask-reticle { width: 80px; height: 80px; border: 2px solid var(--accent-cyan); border-radius: 50%; box-shadow: 0 0 0 200px rgba(6,8,13,0.65); }
  .mask-box { width: 110px; height: 70px; border: 1px solid var(--border-subtle); box-shadow: 0 0 0 200px rgba(6,8,13,0.65); }
  .draw-line { width: 120px; height: 3px; background: var(--accent-amber); animation: slideIn 1.8s infinite ease-in-out; }
  .zoom-demo { width: 70px; height: 70px; background: var(--accent-cyan); opacity: 0.25; border: 1px solid var(--accent-cyan); animation: zoomDemo 2.4s infinite ease-in-out; }
  @keyframes slideIn { 0% { width: 10px; opacity: 0.4; } 100% { width: 120px; opacity: 1; } }
  @keyframes zoomDemo { 0% { transform: scale(0.9); } 50% { transform: scale(1.18); } 100% { transform: scale(0.9); } }
</style>
</head>
<body>
  <h1>vox-space-kit v1 — Visual Preview</h1>
  <div class="tabs" id="tabs"></div>
  <div class="grid" id="grid"></div>

<script>
const data = ${JSON.stringify(presets)};
const tabsEl = document.getElementById('tabs');
const gridEl = document.getElementById('grid');

function renderCategory(cat) {
  document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t.dataset.cat === cat));
  gridEl.innerHTML = '';
  (data[cat] || []).forEach(item => {
    const d = item.data;
    let demo = '<div class="cap-box">' + d.id + '</div>';
    if (cat === 'masks') demo = d.shape?.includes('circle') || d.shape?.includes('radar') ? '<div class="mask-reticle"></div>' : '<div class="mask-box"></div>';
    if (cat === 'draw') demo = '<div class="draw-line"></div>';
    if (cat === 'keyframes' || cat === 'layers-25d') demo = '<div class="zoom-demo"></div>';
    if (cat === 'overlays') demo = '<div style="width:100%;height:100%;opacity:' + (d.overrides?.opacity ?? 0.3) + ';background:repeating-linear-gradient(0deg, rgba(255,255,255,0.2) 0px, transparent 2px, transparent 4px);"></div>';

    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = \`
      <div class="stage">\${demo}</div>
      <div class="meta">
        <div class="id">\${d.id} (\${d.v || 'v1'})</div>
        <div class="json">\${JSON.stringify(d, null, 2)}</div>
      </div>
    \`;
    gridEl.appendChild(card);
  });
}

Object.keys(data).forEach((cat, idx) => {
  const btn = document.createElement('button');
  btn.className = 'tab' + (idx === 0 ? ' active' : '');
  btn.dataset.cat = cat;
  btn.textContent = cat + ' (' + data[cat].length + ')';
  btn.onclick = () => renderCategory(cat);
  tabsEl.appendChild(btn);
});

const first = Object.keys(data)[0];
if (first) renderCategory(first);
</script>
</body>
</html>`;

fs.writeFileSync('preview/gallery.html', html);
console.log('Generated preview/gallery.html');
