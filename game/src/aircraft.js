// The player's little bush plane, drawn from behind in chase view:
// cream fuselage, teal wings, spinning prop blur and a striped tail.
'use strict';
const Aircraft = (() => {
  function drawChasePlane(ctx, W, H, plane, t) {
    const cx = W / 2 + plane.bank * 60;
    const cy = H * 0.72 - plane.pitch * 90;
    const bank = plane.bank * 0.55;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(bank);
    // soft shadow blob is drawn on the ground in main; here the airframe
    // tailplane
    ctx.fillStyle = '#0e7c86';
    ctx.beginPath();
    ctx.moveTo(-118, 34); ctx.lineTo(-34, 22); ctx.lineTo(34, 22); ctx.lineTo(118, 34);
    ctx.lineTo(104, 52); ctx.lineTo(-104, 52); ctx.closePath(); ctx.fill();
    // main wing
    const wg = ctx.createLinearGradient(-330, 0, 330, 0);
    wg.addColorStop(0, '#0a5f68'); wg.addColorStop(0.5, '#14a3ad'); wg.addColorStop(1, '#0a5f68');
    ctx.fillStyle = wg;
    ctx.beginPath();
    ctx.moveTo(-338, -6); ctx.lineTo(-70, -30); ctx.lineTo(70, -30); ctx.lineTo(338, -6);
    ctx.lineTo(322, 22); ctx.lineTo(60, 4); ctx.lineTo(-60, 4); ctx.lineTo(-322, 22);
    ctx.closePath(); ctx.fill();
    // wing tips + nav lights
    ctx.fillStyle = '#ffd23e';
    ctx.fillRect(-338, -8, 26, 24); ctx.fillRect(312, -8, 26, 24);
    const blink = Math.sin(t * 6) > 0;
    ctx.fillStyle = blink ? '#ff4040' : '#7a1d1d';
    ctx.beginPath(); ctx.arc(-326, 4, 7, 0, 7); ctx.fill();
    ctx.fillStyle = blink ? '#38e05c' : '#145c26';
    ctx.beginPath(); ctx.arc(326, 4, 7, 0, 7); ctx.fill();
    // fuselage
    const fg = ctx.createLinearGradient(-52, 0, 52, 0);
    fg.addColorStop(0, '#d9c9a3'); fg.addColorStop(0.45, '#fff6dd'); fg.addColorStop(1, '#cbb98f');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.moveTo(0, -118);
    ctx.bezierCurveTo(40, -96, 50, -40, 44, 18);
    ctx.bezierCurveTo(38, 66, 18, 96, 0, 104);
    ctx.bezierCurveTo(-18, 96, -38, 66, -44, 18);
    ctx.bezierCurveTo(-50, -40, -40, -96, 0, -118);
    ctx.fill();
    // cheatline stripe
    ctx.strokeStyle = '#e4572e'; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(-45, -6); ctx.quadraticCurveTo(0, 8, 45, -6); ctx.stroke();
    // canopy glass with sky reflection
    const cg = ctx.createLinearGradient(0, -108, 0, -34);
    cg.addColorStop(0, '#bfe9ff'); cg.addColorStop(0.6, '#3d7ea6'); cg.addColorStop(1, '#1d4e68');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.moveTo(0, -110);
    ctx.bezierCurveTo(30, -94, 36, -58, 30, -36);
    ctx.lineTo(-30, -36);
    ctx.bezierCurveTo(-36, -58, -30, -94, 0, -110);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath(); ctx.ellipse(-11, -82, 8, 22, 0.35, 0, 7); ctx.fill();
    // vertical tail with stripes
    ctx.fillStyle = '#0e7c86';
    ctx.beginPath();
    ctx.moveTo(-7, 30); ctx.lineTo(-7, -34); ctx.quadraticCurveTo(0, -52, 10, -34);
    ctx.lineTo(12, 34); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffd23e'; ctx.fillRect(-7, -22, 19, 9);
    ctx.fillStyle = '#e4572e'; ctx.fillRect(-7, -9, 19, 9);
    // registration on the tail
    ctx.fillStyle = '#fff'; ctx.font = 'bold 15px Verdana'; ctx.textAlign = 'center';
    ctx.fillText('SKY-1', 2, 22);
    // fixed landing gear
    ctx.strokeStyle = '#333'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-26, 44); ctx.lineTo(-58, 92); ctx.moveTo(26, 44); ctx.lineTo(58, 92); ctx.stroke();
    for (const gx of [-62, 62]) {
      ctx.fillStyle = '#1c1c1c'; ctx.beginPath(); ctx.ellipse(gx, 100, 15, 21, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#cfd6da'; ctx.beginPath(); ctx.arc(gx, 100, 7, 0, 7); ctx.fill();
    }
    ctx.restore();
  }

  function drawGroundShadow(ctx, W, H, plane) {
    const p = World.project({ x: plane.x, y: 0, z: plane.z + 130 }, plane, W, H);
    if (!p) return;
    const s = Math.max(0.25, 1 - plane.y / 620);
    ctx.fillStyle = 'rgba(30,40,15,0.35)';
    ctx.beginPath(); ctx.ellipse(p.x, p.y, 150 * s, 20 * s, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(p.x, p.y, 46 * s, 30 * s, 0, 0, 7); ctx.fill();
  }

  return { drawChasePlane, drawGroundShadow };
})();
