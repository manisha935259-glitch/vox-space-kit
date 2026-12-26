const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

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

const outDir = path.join('preview', '_frames');
fs.mkdirSync(outDir, { recursive: true });

const samplePath = ['jpg', 'jpeg', 'png', 'webp']
  .map(ext => path.join('preview', `sample.${ext}`))
  .find(p => fs.existsSync(p));

const sampleLines = {
  captions: 'Event Horizon ke paar kya hai?',
  'text-styles': 'CHAPTER 01 // GRAVITY WELL',
  masks: 'TARGET LOCKED: SINGULARITY',
  transitions: 'CUT -> TELEMETRY SHIFT',
  keyframes: 'CAMERA MOTION RIG',
  draw: 'ORBITAL VECTOR TRACE',
  'layers-25d': 'PARALLAX DEPTH PLANE',
  overlays: 'OPTICAL SENSOR OVERLAY'
};

const esc = s => String(s).replace(/:/g, '\\:').replace(/'/g, "\\'");

const segments = [];
let idx = 0;

for (const cat of categories) {
  const dir = path.join(process.cwd(), cat);
  if (!fs.existsSync(dir)) continue;

  const files = fs.readdirSync(dir).filter(f => f.endsWith('.json')).sort();
  for (const file of files) {
    const preset = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'));
    const id = preset.id || file.replace('.json', '');
    const dur = 2.5;
    const segPath = path.join(outDir, `seg_${String(idx).padStart(3, '0')}.mp4`);

    const bgInput = samplePath
      ? `-loop 1 -i "${samplePath}"`
      : `-f lavfi -i color=c=0x06080d:s=1280x720`;

    // Category-aware motion + mask/overlay feel via FFmpeg filters
    const zoomExpr =
      cat === 'keyframes' && id.includes('pull')
        ? "zoom='1.20-0.20*on/(25*2.5)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)'"
        : cat === 'keyframes' && id.includes('dolly')
          ? "zoom='1+0.28*on/(25*2.5)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)'"
          : "zoom='1+0.12*on/(25*2.5)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)'";

    const capY =
      id.includes('top') ? '48' : id.includes('word') ? '545' : '615';

    const overlayFilter =
      cat === 'masks' && (id.includes('reticle') || id.includes('radar'))
        ? `drawbox=x=540:y=260:w=200:h=200:color=0x38BDF8@0.85:t=3,`
        : cat === 'masks'
          ? `drawbox=x=320:y=160:w=640:h=400:color=0xF59E0B@0.7:t=2,`
          : cat === 'overlays' && id.includes('vignette')
            ? `vignette=PI/4,`
            : '';

    const vf = [
      `scale=1920:1080`,
      `zoompan=${zoomExpr}:d=${Math.round(dur * 25)}:s=1280x720:fps=25`,
      overlayFilter,
      `drawbox=x=0:y=${Number(capY) - 14}:w=1280:h=64:color=0x0E1420@0.82:t=fill`,
      `drawtext=text='${esc(cat.toUpperCase())}  |  ${esc(id)}':x=36:y=28:fontsize=24:fontcolor=0x38BDF8:box=1:boxcolor=0x06080d@0.75:boxborderw=8`,
      `drawtext=text='${esc(sampleLines[cat] || id)}':x=(w-text_w)/2:y=${capY}:fontsize=32:fontcolor=0xF3F6FA`
    ]
      .filter(Boolean)
      .join(',');

    execSync(
      `ffmpeg -y ${bgInput} -t ${dur} -vf "${vf}" -c:v libx264 -pix_fmt yuv420p -r 25 "${segPath}"`,
      { stdio: 'ignore' }
    );

    segments.push(`file '${path.resolve(segPath)}'`);
    idx++;
  }
}

const listFile = path.join(outDir, 'list.txt');
fs.writeFileSync(listFile, segments.join('\n'));

const finalMp4 = path.join('preview', 'vox-kit-showcase.mp4');
execSync(`ffmpeg -y -f concat -safe 0 -i "${listFile}" -c copy "${finalMp4}"`, {
  stdio: 'inherit'
});

console.log(`Rendered ${idx} presets into ${finalMp4}`);
