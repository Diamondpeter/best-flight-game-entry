// Lit cockpit instruments and HUD: artificial horizon, airspeed and
// altimeter dials, heading tape, throttle bar, ring counter and banners.
'use strict';
const Hud = (() => {
  function dial(ctx, x, y, r, label, drawFace) {
    ctx.save();
    ctx.fillStyle = 'rgba(12,20,28,0.88)';
    ctx.beginPath(); ctx.arc(x, y, r + 7, 0, 7); ctx.fill();
    ctx.strokeStyle = '#ffd23e'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(x, y, r + 7, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.clip();
    drawFace();
    ctx.restore();
    ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 12px Verdana'; ctx.textAlign = 'center';
    ctx.fillText(label, x, y + r + 24);
  }

  function needle(ctx, x, y, r, angle, colour) {
    ctx.strokeStyle = colour; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.lineTo(x + Math.sin(angle) * (r - 12), y - Math.cos(angle) * (r - 12)); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, 6, 0, 7); ctx.fill();
  }

  function drawInstruments(ctx, W, H, plane) {
    const y = H - 96;
    // artificial horizon
    dial(ctx, 118, y, 62, 'ATTITUDE', () => {
      ctx.save(); ctx.translate(118, y); ctx.rotate(-plane.bank * 0.6);
      ctx.fillStyle = '#3d8bc2'; ctx.fillRect(-90, -90 + plane.pitch * 60, 180, 90);
      ctx.fillStyle = '#8a6b45'; ctx.fillRect(-90, plane.pitch * 60, 180, 90);
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-90, plane.pitch * 60); ctx.lineTo(90, plane.pitch * 60); ctx.stroke();
      ctx.restore();
      ctx.strokeStyle = '#ffd23e'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(82, y); ctx.lineTo(106, y); ctx.lineTo(118, y + 8);
      ctx.lineTo(130, y); ctx.lineTo(154, y); ctx.stroke();
    });
    // airspeed
    dial(ctx, 268, y, 62, 'KNOTS', () => {
      ctx.fillStyle = '#14222e'; ctx.fillRect(268 - 62, y - 62, 124, 124);
      ctx.fillStyle = '#cfe8ff'; ctx.font = 'bold 15px Verdana'; ctx.textAlign = 'center';
      for (let v = 0; v <= 160; v += 40) {
        const a = -2.35 + (v / 160) * 4.7;
        ctx.fillText(String(v), 268 + Math.sin(a) * 42, y - Math.cos(a) * 42 + 5);
      }
      needle(ctx, 268, y, 62, -2.35 + Math.min(1, plane.speed / 160) * 4.7, '#ffd23e');
    });
    // altimeter
    dial(ctx, W - 118, y, 62, 'FEET', () => {
      ctx.fillStyle = '#14222e'; ctx.fillRect(W - 180, y - 62, 124, 124);
      ctx.fillStyle = '#cfe8ff'; ctx.font = 'bold 15px Verdana'; ctx.textAlign = 'center';
      for (let v = 0; v < 10; v++) {
        const a = v / 10 * Math.PI * 2;
        ctx.fillText(String(v), W - 118 + Math.sin(a) * 44, y - Math.cos(a) * 44 + 5);
      }
      needle(ctx, W - 118, y, 62, (plane.y * 3.28 % 1000) / 1000 * Math.PI * 2, '#ffd23e');
      needle(ctx, W - 118, y, 40, (plane.y * 3.28 % 10000) / 10000 * Math.PI * 2, '#ff8c42');
    });
    // digital readouts, big and readable in a thumbnail
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(10,22,32,0.72)';
    ctx.fillRect(W - 330, 64, 300, 118);
    ctx.strokeStyle = '#ffd23e'; ctx.lineWidth = 2; ctx.strokeRect(W - 330, 64, 300, 118);
    ctx.fillStyle = '#7dffb0'; ctx.font = 'bold 30px "Courier New",monospace';
    ctx.fillText('ALT ' + String(Math.round(plane.y * 3.28)).padStart(4, '0') + ' FT', W - 312, 102);
    ctx.fillText('SPD ' + String(Math.round(plane.speed)).padStart(3, '0') + ' KT', W - 312, 140);
    ctx.fillStyle = '#ffe9a8';
    ctx.fillText('HDG ' + String(Math.round(plane.heading)).padStart(3, '0') + '°', W - 312, 178 - 14);
    // heading tape across the top centre
    const tw = 420, tx = W / 2 - tw / 2;
    ctx.fillStyle = 'rgba(10,22,32,0.72)'; ctx.fillRect(tx, 18, tw, 44);
    ctx.strokeStyle = '#ffd23e'; ctx.strokeRect(tx, 18, tw, 44);
    ctx.font = 'bold 17px Verdana'; ctx.textAlign = 'center';
    for (let d = -60; d <= 60; d += 15) {
      const hdg = ((Math.round(plane.heading / 15) * 15 + d) % 360 + 360) % 360;
      const x = W / 2 + (d - (plane.heading % 15)) * 3.2;
      if (x < tx + 22 || x > tx + tw - 22) continue;
      ctx.fillStyle = hdg % 90 === 0 ? '#ffd23e' : '#cfe8ff';
      const label = hdg === 0 ? 'N' : hdg === 90 ? 'E' : hdg === 180 ? 'S' : hdg === 270 ? 'W' : String(Math.round(hdg / 10)).padStart(2, '0');
      ctx.fillText(label, x, 47);
    }
    ctx.fillStyle = '#ff8c42';
    ctx.beginPath(); ctx.moveTo(W / 2 - 9, 62); ctx.lineTo(W / 2 + 9, 62); ctx.lineTo(W / 2, 74); ctx.fill();
    // throttle bar
    ctx.fillStyle = 'rgba(10,22,32,0.72)'; ctx.fillRect(30, 120, 34, 210);
    ctx.strokeStyle = '#ffd23e'; ctx.strokeRect(30, 120, 34, 210);
    const th = plane.throttle * 198;
    const tg = ctx.createLinearGradient(0, 330, 0, 120);
    tg.addColorStop(0, '#38e05c'); tg.addColorStop(0.7, '#ffd23e'); tg.addColorStop(1, '#ff4040');
    ctx.fillStyle = tg; ctx.fillRect(36, 324 - th, 22, th);
    ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 12px Verdana';
    ctx.fillText('THR', 47, 350);
  }

  function drawScore(ctx, W, state) {
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(10,22,32,0.72)';
    ctx.fillRect(W / 2 - 190, 84, 380, 46);
    ctx.strokeStyle = '#ffd23e'; ctx.lineWidth = 2; ctx.strokeRect(W / 2 - 190, 84, 380, 46);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 25px Verdana';
    ctx.fillText(`RINGS ${state.ringsDone}/10   SCORE ${state.score}`, W / 2, 116);
    if (state.banner) {
      ctx.font = 'bold 44px Verdana';
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      const w = ctx.measureText(state.banner).width + 56;
      ctx.fillRect(W / 2 - w / 2, 168, w, 66);
      ctx.fillStyle = '#ffd23e';
      ctx.fillText(state.banner, W / 2, 216);
    }
    if (state.message) {
      ctx.font = 'bold 24px Verdana'; ctx.fillStyle = '#fff';
      ctx.shadowColor = '#000'; ctx.shadowBlur = 8;
      ctx.fillText(state.message, W / 2, 640);
      ctx.shadowBlur = 0;
    }
  }

  return { drawInstruments, drawScore };
})();
