// Savanna Skies world: rolling grassland, a river bend, acacia trees,
// distant blue hills, a dirt runway and a course of golden target rings.
'use strict';
const World = (() => {
  const rings = [];
  for (let i = 0; i < 10; i++) {
    rings.push({ x: Math.sin(i * 1.15) * 260, y: 150 + (i % 3) * 55, z: 700 + i * 650, r: 62, done: false });
  }
  const trees = [];
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 260; i++) {
    const tx = (rnd() - 0.5) * 2600, tz = rnd() * 7600;
    if (tz > 5400 && Math.abs(tx) < 460) continue; // keep the approach + strip clear
    trees.push({ x: tx, z: tz, s: 0.7 + rnd() * 0.9 });
  }
  const hills = [];
  for (let i = 0; i < 14; i++) hills.push({ x: (i - 7) * 420 + (rnd() - 0.5) * 160, z: 5200 + rnd() * 2600, h: 260 + rnd() * 320, w: 520 + rnd() * 420 });

  function project(p, cam, W, H) {
    const dz = p.z - cam.z;
    if (dz < 8) return null;
    const f = 620 / dz;
    return { x: W / 2 + (p.x - cam.x) * f, y: H * 0.58 - (p.y - cam.y) * f, f, dz };
  }

  function drawSky(ctx, W, H, t) {
    const g = ctx.createLinearGradient(0, 0, 0, H * 0.62);
    g.addColorStop(0, '#2e7fc2'); g.addColorStop(0.55, '#8fd0ee'); g.addColorStop(1, '#f6dfae');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H * 0.62);
    // sun with warm halo
    const sg = ctx.createRadialGradient(W * 0.8, H * 0.16, 8, W * 0.8, H * 0.16, 150);
    sg.addColorStop(0, 'rgba(255,244,190,0.95)'); sg.addColorStop(0.25, 'rgba(255,220,130,0.55)'); sg.addColorStop(1, 'rgba(255,220,130,0)');
    ctx.fillStyle = sg; ctx.fillRect(0, 0, W, H * 0.62);
    ctx.fillStyle = '#fff6cf'; ctx.beginPath(); ctx.arc(W * 0.8, H * 0.16, 34, 0, 7); ctx.fill();
    // drifting clouds
    ctx.fillStyle = 'rgba(255,255,255,0.88)';
    for (let i = 0; i < 9; i++) {
      const cx = ((i * 263 + t * (4 + i)) % (W + 320)) - 160, cy = 46 + (i % 4) * 44, s = 0.7 + (i % 3) * 0.35;
      for (const [ox, oy, r] of [[0, 0, 42], [38, 6, 32], [-40, 8, 30], [8, -14, 30]]) {
        ctx.beginPath(); ctx.ellipse(cx + ox * s, cy + oy * s, r * s, r * 0.42 * s, 0, 0, 7); ctx.fill();
      }
    }
  }

  function drawTerrain(ctx, W, H, cam) {
    const horizon = H * 0.58 + cam.pitch * 220;
    const g = ctx.createLinearGradient(0, horizon, 0, H);
    g.addColorStop(0, '#c9a85a'); g.addColorStop(0.35, '#9aa24a'); g.addColorStop(1, '#5d7a33');
    ctx.fillStyle = g; ctx.fillRect(0, horizon, W, H - horizon);
    // mown grass bands sweeping past, giving speed
    for (let i = 0; i < 26; i++) {
      const z = Math.floor(cam.z / 120) * 120 + i * 120;
      const a = project({ x: cam.x, y: 0, z }, cam, W, H);
      const b = project({ x: cam.x, y: 0, z: z + 120 }, cam, W, H);
      if (!a || !b) continue;
      ctx.fillStyle = (z / 120) % 2 ? 'rgba(255,235,160,0.13)' : 'rgba(40,70,20,0.13)';
      ctx.fillRect(0, b.y, W, Math.max(1, a.y - b.y));
    }
    // river bend on the left
    ctx.strokeStyle = 'rgba(70,150,200,0.75)'; ctx.lineCap = 'round';
    for (let i = 0; i < 22; i++) {
      const z = cam.z + 200 + i * 260;
      const p1 = project({ x: -620 + Math.sin(z * 0.0011) * 260, y: 0, z }, cam, W, H);
      const p2 = project({ x: -620 + Math.sin((z + 260) * 0.0011) * 260, y: 0, z: z + 260 }, cam, W, H);
      if (!p1 || !p2) continue;
      ctx.lineWidth = Math.max(1, 46 * p1.f);
      ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
    }
    // distant hills
    for (const h of hills) {
      if (h.z - cam.z < 2600) continue;
      const p = project({ x: h.x, y: 0, z: h.z }, cam, W, H);
      if (!p) continue;
      ctx.fillStyle = 'rgba(84,110,140,0.65)';
      ctx.beginPath();
      ctx.moveTo(p.x - h.w * p.f, horizon + 4);
      ctx.quadraticCurveTo(p.x, horizon - h.h * p.f, p.x + h.w * p.f, horizon + 4);
      ctx.fill();
    }
  }

  function drawRunway(ctx, W, H, cam) {
    const near = project({ x: 0, y: 0, z: 7350 }, cam, W, H);
    const far = project({ x: 0, y: 0, z: 8150 }, cam, W, H);
    if (!near || !far) return;
    const nw = 150 * near.f, fw = 150 * far.f;
    ctx.fillStyle = '#6e5133';
    ctx.beginPath();
    ctx.moveTo(near.x - nw, near.y); ctx.lineTo(near.x + nw, near.y);
    ctx.lineTo(far.x + fw, far.y); ctx.lineTo(far.x - fw, far.y); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#fff8e6'; ctx.lineWidth = Math.max(1, 3 * near.f);
    ctx.beginPath(); ctx.moveTo(near.x - nw, near.y); ctx.lineTo(far.x - fw, far.y);
    ctx.moveTo(near.x + nw, near.y); ctx.lineTo(far.x + fw, far.y); ctx.stroke();
    // threshold stripes + centreline dashes
    ctx.fillStyle = '#ffffff';
    for (let i = -3; i <= 3; i++) {
      const p = project({ x: i * 24, y: 0, z: 7380 }, cam, W, H);
      if (p) ctx.fillRect(p.x - 5 * p.f, p.y - 26 * p.f, 10 * p.f, 26 * p.f);
    }
    for (let z = 7450; z < 8100; z += 110) {
      const p = project({ x: 0, y: 0, z }, cam, W, H);
      if (p) ctx.fillRect(p.x - 3 * p.f, p.y - 34 * p.f, 6 * p.f, 34 * p.f);
    }
    // windsock + hangar beside the strip
    const sock = project({ x: 150, y: 0, z: 7420 }, cam, W, H);
    if (sock) {
      ctx.strokeStyle = '#eee'; ctx.lineWidth = Math.max(1, 3 * sock.f);
      ctx.beginPath(); ctx.moveTo(sock.x, sock.y); ctx.lineTo(sock.x, sock.y - 90 * sock.f); ctx.stroke();
      ctx.fillStyle = '#ff7a2f';
      ctx.beginPath(); ctx.moveTo(sock.x, sock.y - 90 * sock.f);
      ctx.lineTo(sock.x + 62 * sock.f, sock.y - 80 * sock.f); ctx.lineTo(sock.x, sock.y - 68 * sock.f); ctx.fill();
    }
    const hangar = project({ x: -230, y: 0, z: 7560 }, cam, W, H);
    if (hangar) {
      const w = 190 * hangar.f, h = 78 * hangar.f;
      ctx.fillStyle = '#b8c4cc'; ctx.fillRect(hangar.x - w / 2, hangar.y - h, w, h);
      ctx.fillStyle = '#7d8b94'; ctx.beginPath();
      ctx.moveTo(hangar.x - w / 2 - 8 * hangar.f, hangar.y - h);
      ctx.lineTo(hangar.x, hangar.y - h - 42 * hangar.f);
      ctx.lineTo(hangar.x + w / 2 + 8 * hangar.f, hangar.y - h); ctx.fill();
      ctx.fillStyle = '#42525c'; ctx.fillRect(hangar.x - w * 0.32, hangar.y - h * 0.78, w * 0.64, h * 0.78);
    }
  }

  function drawTrees(ctx, W, H, cam) {
    const sorted = trees.filter(t => t.z > cam.z + 230 && t.z < cam.z + 4200).sort((a, b) => b.z - a.z);
    for (const t of sorted) {
      const p = project({ x: t.x, y: 0, z: t.z }, cam, W, H);
      if (!p || p.x < -80 || p.x > W + 80) continue;
      const s = t.s * p.f;
      ctx.strokeStyle = '#5a4028'; ctx.lineWidth = Math.max(1, 7 * s);
      ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - 14 * s, p.y - 62 * s);
      ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + 16 * s, p.y - 66 * s); ctx.stroke();
      ctx.fillStyle = 'rgba(66,104,38,0.92)';
      ctx.beginPath(); ctx.ellipse(p.x, p.y - 78 * s, 58 * s, 17 * s, 0, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(96,138,50,0.9)';
      ctx.beginPath(); ctx.ellipse(p.x - 10 * s, p.y - 88 * s, 42 * s, 13 * s, 0, 0, 7); ctx.fill();
    }
  }

  function drawRings(ctx, W, H, cam, t, nextIdx) {
    const sorted = rings.map((r, i) => ({ r, i })).filter(o => o.r.z > cam.z - 40).sort((a, b) => b.r.z - a.r.z);
    for (const { r, i } of sorted) {
      const p = project(r, cam, W, H);
      if (!p) continue;
      const rad = r.r * p.f;
      const active = i === nextIdx;
      ctx.lineWidth = Math.max(2, 11 * p.f);
      ctx.strokeStyle = r.done ? 'rgba(120,220,140,0.85)' : active ? '#ffd23e' : 'rgba(255,170,60,0.75)';
      if (active) { ctx.shadowColor = '#ffd23e'; ctx.shadowBlur = 22 + Math.sin(t * 5) * 8; }
      ctx.beginPath(); ctx.arc(p.x, p.y, rad, 0, 7); ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.lineWidth = Math.max(1, 3 * p.f); ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.beginPath(); ctx.arc(p.x, p.y, rad * 0.86, 0, 7); ctx.stroke();
      if (active && rad > 16) {
        ctx.fillStyle = '#fff'; ctx.font = `bold ${Math.max(13, 30 * p.f)}px Verdana`;
        ctx.textAlign = 'center'; ctx.fillText(String(i + 1), p.x, p.y - rad - 12 * p.f);
      }
    }
  }

  return { rings, project, drawSky, drawTerrain, drawRunway, drawTrees, drawRings };
})();
