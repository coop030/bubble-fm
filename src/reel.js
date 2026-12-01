// Bubble FM Reel: one track a day, 9:16, as a seamless loop.
// A real-looking record spins half out of its sleeve (the album art) in front of the playful
// Bubble FM background: blurred bubbles behind, a few sharp ones and the heart in front.
// Text stays clear of Instagram's Reel buttons.
const R = require('./render');
const { vinylSvg, sleeveSvg } = require('./vinyl');

const RW = 1080;
const RH = 1920;
const { TAU, K, wave, slow, esc, rng, DEFS, HEART, SPARK, icon, glow, bubble, stickerText } = R;
// Whole turns per loop at about 33 rpm, so the loop joins up.
const TURNS = () => Math.max(1, Math.round((Number(process.env.VIDEO_SECONDS) || 15) * 33.33 / 60));

function reelScene(track) {
  const r = rng(track.title.length * 31 + (track.day || 0));
  const soft = (x, y, size, i) => ({ x, y, r: size, sway: 14, bob: 22, cx: 1 + (i % 2), cy: 1 + ((i + 1) % 2), ph: r() });
  return {
    back: [soft(150, 520, 70, 0), soft(930, 1240, 90, 1), soft(120, 1250, 40, 2), soft(880, 330, 36, 3), soft(560, 1180, 28, 4)],
    a: { x: 990, y: 700, r: 44, sway: 12, bob: 26, cx: 1, cy: 2, ph: r() },
    b: { x: 110, y: 1160, r: 30, sway: 10, bob: 18, cx: 2, cy: 1, ph: r() },
    heart: [90, 520],
    ph: r(),
  };
}

function reelStyle(track) {
  const st0 = R.PLAYLIST_STYLE[track.playlist];
  const space = R.SPACE_STYLE[track.playlist];
  const sp = R.spaceMix(track.day);
  return {
    ...st0,
    sp,
    space,
    blobs: st0.blobs.map(([col, x, y, rad, op], i) => [R.mixHex(col, space.blobs[i], sp), x, y * (RH / 1350), rad * 1.2, op * (1 - 0.25 * sp)]),
    labelTop: '#fff',
    labelLayers: [st0.shadow, '#4b1590'],
  };
}

function reelSvg(track, p = 0, scene = reelScene(track)) {
  R.resetGlow();
  const st = reelStyle(track);
  const { sp, space } = st;
  const shift = 4 * slow(p, 1, 0);
  const [s0, s1] = st.stops;
  const top = R.mixHex(R.hsl(s0[0] + shift, s0[1], s0[2]), space.stops[0], sp);
  const bottom = R.mixHex(R.hsl(s1[0] + shift, s1[1], s1[2]), space.stops[1], sp);
  const glows = st.blobs.map(([col, x, y, rad, op], i) => glow(col, x + 60 * slow(p, 2, i * 0.37), y + 60 * slow(p, 2, i * 0.37 + 0.25), rad, op)).join('');

  // Sleeve floats gently; the record breathes a little in and out of it while it spins.
  const fy = 10 * wave(p, 1, scene.ph);
  const tilt = -5 + 0.8 * wave(p, 1, scene.ph + 0.2);
  const out = 12 * wave(p, 1, scene.ph + 0.5);
  const art = track.coverDataUri;
  const record = vinylSvg({ id: 'rec', cx: 700 + out, cy: 860 + fy * 0.6, R: 340, rotation: 360 * TURNS() * p, artHref: art, holeColor: bottom });
  const sleeve = art
    ? sleeveSvg({ id: 'slv', x: 60, y: 540 + fy, size: 640, rotate: tilt, artHref: art })
    : '';

  const soft = scene.back.map((b) => `<g filter="url(#dof)" opacity="0.8">${R.floating(b, p).svg}</g>`).join('');
  const t = R.fit(track.title, 860, 60, 38, 0.56);
  const a = R.fit(track.artist, 860, 44, 30, 0.52);
  const dayStr = String(track.day).padStart(3, '0');
  const [hx, hy] = scene.heart;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${RW}" height="${RH}" viewBox="0 0 ${RW} ${RH}">
  <defs>${DEFS}
    <linearGradient id="reelBg" x1="0" y1="0" x2="${st.vertical ? 0 : 1}" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient>
    <filter id="dof" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9"/></filter>
  </defs>
  <rect width="${RW}" height="${RH}" fill="url(#reelBg)"/>
  ${glows}
  ${R.stars((track.day || 0) * 7 + 3, p, sp, 90, RW, RH)}
  ${R.planet(880, 1650, 40, sp)}
  ${soft}
  ${R.risers((track.day || 0) * 13 + 5, p, 5, RW, RH)}
  ${record}
  ${sleeve}
  ${R.floating(scene.a, p).svg}
  ${R.floating(scene.b, p).svg}
  ${icon(HEART, hx, hy + 12 * wave(p, 1, scene.ph), 100, st.heart, -12 + 6 * wave(p, 1, scene.ph + 0.1))}
  ${R.twinkle(SPARK, 1000, 1080, 60, '#fff6b0', p, scene.ph + 0.3)}
  ${R.twinkle(SPARK, 960, 470, 40, '#ffffff', p, scene.ph + 0.6)}

  <rect x="64" y="214" width="300" height="84" rx="42" fill="#ff7fc8"/>
  <rect x="64" y="200" width="300" height="84" rx="42" fill="#ffffff" opacity="0.92"/>
  <text x="214" y="258" text-anchor="middle" font-family="Bagel Fat One" font-size="44" fill="#5a1a9c">bubble fm</text>
  <rect x="${RW - 64 - 230}" y="200" width="230" height="84" rx="42" fill="#ffffff" opacity="0.92"/>
  <text x="${RW - 64 - 115}" y="256" text-anchor="middle" font-family="Fredoka" font-weight="700" font-size="40" fill="#5a1a9c">day ${dayStr}</text>
  ${stickerText(st.label, 64, 430, 104, { top: st.labelTop, layers: st.labelLayers, step: 7 })}

  <rect x="64" y="1358" width="${RW - 128}" height="190" rx="48" fill="${st.shadow}"/>
  <rect x="64" y="1340" width="${RW - 128}" height="190" rx="48" fill="#ffffff" opacity="0.95"/>
  <text x="112" y="1420" font-family="Fredoka" font-weight="700" font-size="${t.size}" fill="#3a1062">${esc(t.text)}</text>
  <text x="112" y="1484" font-family="Fredoka" font-weight="500" font-size="${a.size}" fill="#5a2a8a">${esc(a.text)}</text>
  ${stickerText('music to fall in love to', 72, 1630, 44, { family: 'Fredoka', weight: 700, layers: ['#5a1a9c'], step: 4 })}
</svg>`;
}

// Reel cover for the profile grid: the same day cover as before, so the grid carries on.
// The grid shows the middle 3:4 (1080x1440 from y 240); the cover fills that, the rest continues its gradient.
function gridCoverSvg(day, playlist) {
  const inner = R.coverSvg(day, 0, undefined, { label: playlist && R.PLAYLIST_STYLE[playlist].label }).replace('<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350">',
    '<svg x="-36" y="240" width="1152" height="1440" viewBox="0 0 1080 1350" preserveAspectRatio="none" overflow="visible">')
    // Stretch the cover's own background over the whole 9:16 so there is no seam above and below.
    .replace('<rect width="1080" height="1350" fill="url(#bg)"/>', '<rect x="-40" y="-230" width="1160" height="1810" fill="url(#bg)"/>');
  const c0 = R.driftColors(day, 0);
  const sp = R.spaceMix(day);
  const top = R.mixHex(c0.top, '#1b1650', sp);
  const bottom = R.mixHex(c0.bottom, '#060518', sp);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${RW}" height="${RH}" viewBox="0 0 ${RW} ${RH}">
  <rect width="${RW}" height="241" fill="${top}"/><rect y="1679" width="${RW}" height="241" fill="${bottom}"/>
  ${inner}
</svg>`;
}

// Returns { still (grid cover), frame (first video frame), video } for the day's track.
async function renderReel(track, { animate = true } = {}) {
  const scene = reelScene(track);
  const still = await R.toJpeg(gridCoverSvg(track.day, track.playlist), RW);
  const video = animate ? await R.toVideo((p) => reelSvg(track, p, scene), RW, RH) : null;
  return { still, video };
}

module.exports = { renderReel, reelSvg, gridCoverSvg, RW, RH };
