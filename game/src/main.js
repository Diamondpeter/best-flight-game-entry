// Savanna Skies — Ring Run. Fly a bush plane through ten golden rings
// over grassland and a river, then land on the dirt strip. Keyboard and
// mouse steering, engine sound from WebAudio, three camera moods.
'use strict';
(() => {
  const canvas = document.getElementById('sky');
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  const params = new URLSearchParams(location.search);
  const shot = params.get('shot');

  const plane = { x: 0, y: 170, z: 0, speed: 92, throttle: 0.72, bank: 0, pitch: 0, heading: 0 };
  const state = { ringsDone: 0, score: 0, banner: '', message: '', over: false, started: false };
  const keys = {};
  let mouseX = 0, mouseY = 0, camMode = 0;
  let bannerUntil = 0;

  // Screenshot poses: the same scene the player flies, parked at telling
  // moments so the cover shows rings, runway and instruments at a glance.
  if (shot === 'ring') { plane.z = 1080; plane.x = World.rings[1].x * 0.55; plane.y = 205; plane.speed = 104; state.ringsDone = 1; state.score = 250; }
  if (shot === 'runway') { plane.z = 5980; plane.x = -170; plane.y = 150; plane.speed = 78; state.ringsDone = 10; state.score = 2500; state.banner = 'FINAL APPROACH'; for (const r of World.rings) r.done = true; }
  if (shot === 'cockpit') { plane.z = 2400; plane.x = -90; plane.y = 260; plane.speed = 118; plane.bank = 0.45; plane.heading = 348; state.ringsDone = 4; state.score = 1000; camMode = 1; }
  if (shot) state.started = true;

  addEventListener('keydown', e => { keys[e.key.toLowerCase()] = true; if (e.key.toLowerCase() === 'c') camMode = (camMode + 1) % 2; state.started = true; });
  addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });
  canvas.addEventListener('mousemove', e => {
    mouseX = (e.clientX / innerWidth - 0.5) * 2;
    mouseY = (e.clientY / innerHeight - 0.5) * 2;
  });
  canvas.addEventListener('click', () => { state.started = true; startEngine(); });

  // Gentle engine hum, created only after a user gesture.
  let audio = null;
  function startEngine() {
    if (audio) return;
    try {
      audio = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audio.createOscillator(), gain = audio.createGain();
      osc.type = 'sawtooth'; osc.frequency.value = 72; gain.gain.value = 0.035;
      const filter = audio.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 420;
      osc.connect(filter).connect(gain).connect(audio.destination); osc.start();
      audio._osc = osc;
    } catch (e) { /* silent skies are fine */ }
  }

  function banner(text, now) { state.banner = text; bannerUntil = now + 2.4; }

  function update(dt, now) {
    if (!state.started || state.over || shot) return;
    const left = keys['arrowleft'] || keys['a'], right = keys['arrowright'] || keys['d'];
    const up = keys['arrowup'] || keys['w'], down = keys['arrowdown'] || keys['s'];
    plane.bank += (((right ? 1 : 0) - (left ? 1 : 0)) + mouseX * 0.7 - plane.bank) * Math.min(1, dt * 3.2);
    plane.pitch += (((up ? 1 : 0) - (down ? 1 : 0)) - mouseY * 0.55 - plane.pitch) * Math.min(1, dt * 3.2);
    if (keys['shift']) plane.throttle = Math.min(1, plane.throttle + dt * 0.55);
    if (keys[' ']) plane.throttle = Math.max(0.18, plane.throttle - dt * 0.8);
    const targetSpeed = 42 + plane.throttle * 96 - plane.pitch * 16;
    plane.speed += (targetSpeed - plane.speed) * Math.min(1, dt * 0.9);
    plane.x += plane.bank * plane.speed * dt * 1.55;
    plane.y += plane.pitch * plane.speed * dt * 0.62;
    plane.z += plane.speed * dt * 4.6;
    plane.heading = ((plane.bank * 26) % 360 + 360) % 360;
    plane.x = Math.max(-900, Math.min(900, plane.x));
    plane.y = Math.max(14, Math.min(520, plane.y));
    if (audio && audio._osc) audio._osc.frequency.value = 52 + plane.throttle * 58;

    // Ring capture: crossing the ring plane near its centre scores.
    const ring = World.rings[state.ringsDone];
    if (ring && plane.z >= ring.z) {
      const dist = Math.hypot(plane.x - ring.x, plane.y - ring.y);
      if (dist < ring.r) {
        ring.done = true;
        const points = dist < 22 ? 400 : 250;
        state.score += points;
        banner(dist < 22 ? `BULLSEYE +${points}` : `RING ${state.ringsDone + 1} +${points}`, now);
      } else {
        banner('RING MISSED', now);
      }
      state.ringsDone++;
      if (state.ringsDone >= 10) state.message = 'All rings flown — land on the dirt strip ahead!';
    }
    // Landing: gentle touchdown on the strip wins the run.
    if (plane.z > 7350 && plane.y <= 26) {
      state.over = true;
      const bonus = Math.abs(plane.x) < 80 && plane.speed < 95 ? 1000 : 350;
      state.score += bonus;
      banner(`LANDED! +${bonus}`, now);
      state.message = `Run complete — final score ${state.score}. Refresh to fly again.`;
    }
    if (plane.z > 8300 && !state.over) {
      state.over = true;
      banner('OVERSHOT THE STRIP', now);
      state.message = `Final score ${state.score}. Refresh to fly again.`;
    }
    if (state.banner && now > bannerUntil && shot !== 'runway') state.banner = '';
  }

  function drawCockpitFrame() {
    // Dashboard silhouette for the cockpit camera: glareshield, pillars,
    // a lit radio stack and the nose ahead over the savanna.
    ctx.fillStyle = '#16222c';
    ctx.beginPath();
    ctx.moveTo(0, H); ctx.lineTo(0, H - 150); ctx.quadraticCurveTo(W / 2, H - 238, W, H - 150);
    ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#0a141c'; ctx.lineWidth = 46;
    ctx.beginPath(); ctx.moveTo(28, H - 120); ctx.lineTo(150, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(W - 28, H - 120); ctx.lineTo(W - 150, 0); ctx.stroke();
    ctx.fillStyle = '#0e7c86';
    ctx.beginPath(); ctx.ellipse(W / 2, H - 168, 190, 42, 0, Math.PI, 0); ctx.fill();
    // radio stack with glowing frequencies
    ctx.fillStyle = '#0a141c'; ctx.fillRect(W / 2 - 92, H - 196, 184, 74);
    ctx.strokeStyle = '#ffd23e'; ctx.lineWidth = 2; ctx.strokeRect(W / 2 - 92, H - 196, 184, 74);
    ctx.fillStyle = '#7dffb0'; ctx.font = 'bold 25px "Courier New",monospace'; ctx.textAlign = 'center';
    ctx.fillText('118.70  124.10', W / 2, H - 164);
    ctx.fillStyle = '#ffb35c'; ctx.font = 'bold 17px Verdana';
    ctx.fillText('SAVANNA TOWER', W / 2, H - 138);
    // yoke
    ctx.strokeStyle = '#2c3e4c'; ctx.lineWidth = 17; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(W / 2 - 105, H - 58); ctx.quadraticCurveTo(W / 2, H - 112, W / 2 + 105, H - 58); ctx.stroke();
    ctx.fillStyle = '#ffd23e'; ctx.beginPath(); ctx.arc(W / 2, H - 86, 17, 0, 7); ctx.fill();
  }

  function draw(now) {
    const cam = { x: plane.x * 0.82, y: plane.y, z: plane.z, pitch: plane.pitch };
    World.drawSky(ctx, W, H, now);
    World.drawTerrain(ctx, W, H, cam);
    World.drawRunway(ctx, W, H, cam);
    World.drawTrees(ctx, W, H, cam);
    World.drawRings(ctx, W, H, cam, now, state.ringsDone);
    Aircraft.drawGroundShadow(ctx, W, H, plane);
    if (camMode === 1) drawCockpitFrame();
    else Aircraft.drawChasePlane(ctx, W, H, plane, now);
    Hud.drawInstruments(ctx, W, H, plane);
    Hud.drawScore(ctx, W, state);
    if (!state.started) {
      ctx.fillStyle = 'rgba(8,20,30,0.55)'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#ffd23e'; ctx.font = 'bold 58px Verdana'; ctx.textAlign = 'center';
      ctx.fillText('SAVANNA SKIES', W / 2, H / 2 - 40);
      ctx.fillStyle = '#fff'; ctx.font = '26px Verdana';
      ctx.fillText('Fly ten golden rings, then land on the dirt strip.', W / 2, H / 2 + 8);
      ctx.fillText('Click or press a key to take off — arrows/WASD + mouse steer.', W / 2, H / 2 + 48);
    }
  }

  let last = performance.now() / 1000;
  function frame() {
    const now = performance.now() / 1000;
    update(Math.min(0.05, now - last), now);
    last = now;
    draw(now);
    requestAnimationFrame(frame);
  }
  frame();
})();
