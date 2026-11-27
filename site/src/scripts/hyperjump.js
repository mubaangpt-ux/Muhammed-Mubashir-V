export function createHyperjump() {
  const C = {
    N:          2200,
    FOCAL:       380,
    Z_FAR:      1600,
    Z_NEAR:        3,
    R_INNER:      22,     // sharper hole
    R_OUTER:     180,
    T_IDLE:     1000,
    T_ACCEL:    2000,
    T_HYPER:    1000,
    T_DECEL:    2200,
    T_FADE:     1200,
    V_SLOW:       15,
    V_FAST:     1650,
    BLUR_LO:    0.06,
    BLUR_HI:    0.90,
    COLS: [
      [255, 255, 255, 1.0], [147, 197, 253, 0.9],
      [59, 130, 246, 0.8], [219, 234, 254, 0.95]
    ],
    BG: [7, 9, 15]
  };
  let canvas, ctx, replay, W, H, cx, cy;
  let DPR = 1;
  let rafId = null, lastTs = 0, phaseStart = 0;
  let phase = "idle", curSpd = C.V_SLOW, expFactor = 1;
  let starCount = C.N, lowPowerMode = false, touchDeviceMode = false;

  const x3 = new Float32Array(C.N), y3 = new Float32Array(C.N), z3 = new Float32Array(C.N);
  const ci = new Uint8Array(C.N), bsz = new Float32Array(C.N);
  const psx = new Float32Array(C.N), psy = new Float32Array(C.N);
  const sr = new Float32Array(C.N);
  const tw = new Float32Array(C.N);

  function detectPerformanceProfile() {
    touchDeviceMode = matchMedia("(pointer: coarse)").matches;
    const connection = navigator.connection;
    lowPowerMode = Boolean(connection?.saveData) || ["slow-2g", "2g", "3g"].includes(connection?.effectiveType)
      || (navigator.deviceMemory || 8) <= 4 || (navigator.hardwareConcurrency || 8) <= 4;
    starCount = lowPowerMode ? 1180 : touchDeviceMode ? 1760 : C.N;
  }

  function initStar(i, randZ, random = Math.random) {
    const tunnel = random() < 0.75;
    const a = random() * 6.2831;
    const r = tunnel ? C.R_INNER + random() * (C.R_OUTER - C.R_INNER) : random() * (C.R_OUTER * 15);
    x3[i] = Math.cos(a) * r; y3[i] = Math.sin(a) * r;
    z3[i] = randZ ? random() * C.Z_FAR + C.Z_NEAR : C.Z_FAR * (0.8 + random() * 0.2);
    ci[i] = random() * C.COLS.length | 0;
    bsz[i] = (random() < 0.9 ? 0.4 + random() * 0.6 : 1.0 + random() * 1.5) * (tunnel ? 1 : 0.65);
    sr[i] = Math.max(0.35, bsz[i] * 0.6);
    tw[i] = random() * 6.2831;
    const psc = C.FOCAL / z3[i];
    const px = x3[i] * psc + (W / 2);
    const py = y3[i] * psc + (H / 2);
    psx[i] = px;
    psy[i] = py;
  }

  function resetIntroScene() {
    for (let i = 0; i < starCount; i++) initStar(i, true);
  }

  let bgCanvas = null;
  let starSpriteCache = new Map();

  function getStarSprite(colorIndex, radius, alpha) {
    const [r, g, b] = C.COLS[colorIndex];
    const bucketRadius = Math.max(0.35, Math.round(radius * 4) / 4);
    const bucketAlpha = Math.max(0.12, Math.round(alpha * 12) / 12);
    const key = `${colorIndex}:${bucketRadius}:${bucketAlpha}:${DPR}`;

    if (starSpriteCache.has(key)) return starSpriteCache.get(key);

    const glowRadius = Math.max(2.05, bucketRadius * (lowPowerMode ? 2.55 : 3.05));
    const logicalSize = Math.max(8, Math.ceil(glowRadius * 2 + 4));
    const sprite = document.createElement('canvas');
    sprite.width = Math.ceil(logicalSize * DPR);
    sprite.height = Math.ceil(logicalSize * DPR);

    const sCtx = sprite.getContext('2d');
    sCtx.setTransform(DPR, 0, 0, DPR, 0, 0);
    sCtx.imageSmoothingEnabled = true;
    const mid = logicalSize / 2;
    const gradient = sCtx.createRadialGradient(mid, mid, 0, mid, mid, glowRadius);
    gradient.addColorStop(0, `rgba(${r},${g},${b},${bucketAlpha})`);
    gradient.addColorStop(0.38, `rgba(${r},${g},${b},${bucketAlpha * 0.62})`);
    gradient.addColorStop(1, `rgba(${r},${g},${b},0)`);
    sCtx.fillStyle = gradient;
    sCtx.beginPath();
    sCtx.arc(mid, mid, glowRadius, 0, Math.PI * 2);
    sCtx.fill();

    sCtx.fillStyle = `rgba(${r},${g},${b},${Math.min(1, bucketAlpha * 1.08)})`;
    sCtx.beginPath();
    sCtx.arc(mid, mid, Math.max(0.55, bucketRadius), 0, Math.PI * 2);
    sCtx.fill();

    const payload = { canvas: sprite, size: logicalSize };
    starSpriteCache.set(key, payload);
    return payload;
  }

  function drawStarDot(x, y, colorIndex, radius, alpha) {
    const sprite = getStarSprite(colorIndex, radius, alpha);
    const offset = sprite.size * 0.5;
    ctx.drawImage(sprite.canvas, x - offset, y - offset, sprite.size, sprite.size);
  }

  function isVisibleInViewport(x, y, radius, extra = 0) {
    const margin = Math.max(18, radius * 8 + extra);
    return x >= -margin && x <= W + margin && y >= -margin && y <= H + margin;
  }

  function drawWarpStreak(x0, y0, x1, y1, colorIndex, radius, alpha, warpStrength) {
    const [r, g, b] = C.COLS[colorIndex];
    const dx = x1 - x0;
    const dy = y1 - y0;
    const len = Math.hypot(dx, dy);

    if (len < 1.4) {
      drawStarDot(x1, y1, colorIndex, radius, alpha);
      return;
    }

    const nx = dx / len;
    const ny = dy / len;
    if (lowPowerMode) {
      const tail = Math.min(len, lerp(5, 26, warpStrength) + radius * 4.2);
      const sx = x1 - nx * tail;
      const sy = y1 - ny * tail;

      ctx.save();
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.strokeStyle = `rgba(${r},${g},${b},${alpha * 0.24})`;
      ctx.lineWidth = Math.max(0.55, radius * 1.2);
      ctx.moveTo(sx, sy);
      ctx.lineTo(x1, y1);
      ctx.stroke();
      ctx.restore();

      drawStarDot(x1, y1, colorIndex, Math.max(radius, 0.36 + warpStrength * 0.28), Math.min(1, alpha));
      return;
    }

    const tail = Math.min(len, lerp(6, 46, warpStrength) + radius * 5.8);
    const sx0 = x1 - nx * tail;
    const sy0 = y1 - ny * tail;
    const innerTail = Math.min(tail * 0.74, tail - 2);
    const sx1 = x1 - nx * innerTail;
    const sy1 = y1 - ny * innerTail;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.strokeStyle = `rgba(${r},${g},${b},${alpha * 0.1})`;
    ctx.lineWidth = Math.max(0.8, radius * 2.1);
    ctx.moveTo(sx0, sy0);
    ctx.lineTo(x1, y1);
    ctx.stroke();

    ctx.beginPath();
    ctx.strokeStyle = `rgba(${r},${g},${b},${alpha * 0.28})`;
    ctx.lineWidth = Math.max(0.5, radius * 0.95);
    ctx.moveTo(sx1, sy1);
    ctx.lineTo(x1, y1);
    ctx.stroke();
    ctx.restore();

    drawStarDot(x1, y1, colorIndex, Math.max(radius, 0.38 + warpStrength * 0.36), Math.min(1, alpha * 1.02));
  }

  function prepareCachedBackdrop() {
    if (!bgCanvas) bgCanvas = document.createElement('canvas');
    bgCanvas.width = Math.round(W * DPR);
    bgCanvas.height = Math.round(H * DPR);
    const bCtx = bgCanvas.getContext('2d', { alpha: false });
    bCtx.setTransform(DPR, 0, 0, DPR, 0, 0);
    bCtx.imageSmoothingEnabled = true;

    bCtx.fillStyle = `rgb(${C.BG[0]},${C.BG[1]},${C.BG[2]})`;
    bCtx.fillRect(0, 0, W, H);

    const centerField = bCtx.createRadialGradient(cx, H * 0.42, 0, cx, H * 0.42, Math.max(W * 0.54, H * 0.84));
    centerField.addColorStop(0, 'rgba(16,54,138,0.52)');
    centerField.addColorStop(0.42, 'rgba(10,38,104,0.34)');
    centerField.addColorStop(0.72, 'rgba(6,20,64,0.18)');
    centerField.addColorStop(1, 'rgba(6,20,64,0)');
    bCtx.fillStyle = centerField;
    bCtx.fillRect(0, 0, W, H);

    const upperHalo = bCtx.createRadialGradient(cx, H * 0.12, 0, cx, H * 0.18, Math.max(W * 0.38, H * 0.42));
    upperHalo.addColorStop(0, 'rgba(37,99,235,0.22)');
    upperHalo.addColorStop(0.45, 'rgba(37,99,235,0.12)');
    upperHalo.addColorStop(1, 'rgba(37,99,235,0)');
    bCtx.fillStyle = upperHalo;
    bCtx.fillRect(0, 0, W, H);

    const leftVignette = bCtx.createLinearGradient(0, 0, W * 0.24, 0);
    leftVignette.addColorStop(0, 'rgba(0,0,0,0.96)');
    leftVignette.addColorStop(0.28, 'rgba(1,4,14,0.82)');
    leftVignette.addColorStop(1, 'rgba(1,4,14,0)');
    bCtx.fillStyle = leftVignette;
    bCtx.fillRect(0, 0, W, H);

    const rightVignette = bCtx.createLinearGradient(W, 0, W * 0.76, 0);
    rightVignette.addColorStop(0, 'rgba(0,0,0,0.96)');
    rightVignette.addColorStop(0.28, 'rgba(1,4,14,0.82)');
    rightVignette.addColorStop(1, 'rgba(1,4,14,0)');
    bCtx.fillStyle = rightVignette;
    bCtx.fillRect(0, 0, W, H);

    const verticalVignette = bCtx.createLinearGradient(0, 0, 0, H);
    verticalVignette.addColorStop(0, 'rgba(1,6,18,0.44)');
    verticalVignette.addColorStop(0.18, 'rgba(1,6,18,0.16)');
    verticalVignette.addColorStop(0.65, 'rgba(1,6,18,0)');
    verticalVignette.addColorStop(1, 'rgba(0,0,0,0.44)');
    bCtx.fillStyle = verticalVignette;
    bCtx.fillRect(0, 0, W, H);

    const bottomDepth = bCtx.createRadialGradient(cx, H * 1.02, 0, cx, H * 1.02, Math.max(W * 0.66, H * 0.56));
    bottomDepth.addColorStop(0, 'rgba(2,8,23,0.60)');
    bottomDepth.addColorStop(0.7, 'rgba(2,8,23,0.22)');
    bottomDepth.addColorStop(1, 'rgba(2,8,23,0)');
    bCtx.fillStyle = bottomDepth;
    bCtx.fillRect(0, 0, W, H);
  }

  function drawBackgroundBackdrop(alpha = 1) {
    if (!bgCanvas) prepareCachedBackdrop();
    if (alpha !== 1) {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.drawImage(bgCanvas, 0, 0);
      ctx.restore();
    } else {
      ctx.drawImage(bgCanvas, 0, 0);
    }
  }

  function resize() {
    detectPerformanceProfile();
    DPR = Math.min(window.devicePixelRatio || 1, touchDeviceMode || lowPowerMode ? 1.35 : 1.75);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    canvas.style.width = `${W}px`;
    canvas.style.height = `${H}px`;
    cx = W * 0.5; cy = H * 0.5;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = lowPowerMode ? 'medium' : 'high';
    starSpriteCache.clear();
    prepareCachedBackdrop();
    ctx.fillStyle = `rgb(${C.BG[0]},${C.BG[1]},${C.BG[2]})`; ctx.fillRect(0, 0, W, H);
  }

  const eIn = t => t * t * t * t * t, eOut = t => 1 - Math.pow(1 - t, 5);
  const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, lo, hi) => v < lo ? lo : v > hi ? hi : v;

  function frame(ts) {
    if (!lastTs) lastTs = ts;
    const dt = Math.min((ts - lastTs) / 1000, 0.05); lastTs = ts;
    const el = ts - phaseStart;

    if (phase === 'idle' && el > C.T_IDLE) { phase = 'accel'; phaseStart = ts; }
    else if (phase === 'accel' && el > C.T_ACCEL) { phase = 'hyper'; phaseStart = ts; }
    else if (phase === 'hyper' && el > C.T_HYPER) { phase = 'decel'; phaseStart = ts; }
    else if (phase === 'decel' && el > C.T_DECEL) { phase = 'done'; phaseStart = ts; }

    const accelT = clamp(el / C.T_ACCEL, 0, 1);
    const decelT = clamp(el / C.T_DECEL, 0, 1);
    const hyperPulse = phase === 'hyper' ? 0.94 + Math.sin(el * 0.018) * 0.06 : 1;
    const target = (phase === 'idle')
      ? C.V_SLOW
      : (phase === 'accel')
        ? lerp(C.V_SLOW, C.V_FAST, eIn(accelT))
        : (phase === 'hyper')
          ? C.V_FAST * hyperPulse
          : (phase === 'decel')
            ? lerp(C.V_FAST, C.V_SLOW, eOut(decelT))
            : 0;
    curSpd = lerp(curSpd, target, phase === 'hyper' ? 0.2 : 0.15);
    const t01 = clamp((curSpd - C.V_SLOW) / (C.V_FAST - C.V_SLOW), 0, 1);
    const driftX = Math.sin(ts * 0.00036) * lerp(0.4, 1.6, t01);
    const driftY = Math.cos(ts * 0.00042) * lerp(0.3, 1.2, t01);

    ctx.fillStyle = `rgba(${C.BG[0]},${C.BG[1]},${C.BG[2]},${1 - lerp(C.BLUR_LO, C.BLUR_HI, t01)})`; ctx.fillRect(0, 0, W, H);

    if (phase === 'decel' || phase === 'done') {
      const alpha = clamp(el / (phase === 'decel' ? C.T_DECEL : C.T_FADE), 0, 1);
      drawBackgroundBackdrop(alpha);
    }

    expFactor = (phase === 'decel' || phase === 'done') ? 1.0 + eOut(el / C.T_DECEL) * 6.0 : 1.0;
    const dz = curSpd * dt;

    for (let i = 0; i < starCount; i++) {
      if (phase !== 'done') {
        z3[i] -= dz; if (z3[i] < C.Z_NEAR) {
          initStar(i, false); const sc2 = C.FOCAL / z3[i]; psx[i] = cx + x3[i]*sc2*expFactor; psy[i] = cy + y3[i]*sc2*expFactor;
        }
      }
      const sc = C.FOCAL / z3[i], x = cx + driftX + x3[i]*sc*expFactor, y = cy + driftY + y3[i]*sc*expFactor;
      const p = 1 - z3[i] / C.Z_FAR, [r, g, b, ma] = C.COLS[ci[i]], twinkle = 0.94 + Math.sin(ts * 0.0022 + tw[i]) * (phase === 'hyper' ? 0.03 : 0.08), a = clamp(ma * twinkle * (0.15 + p * 0.85), 0, 1), s = bsz[i] * (0.6 + p * 1.82);
      const fillAlpha = a;
      sr[i] = Math.max(0.32, s * 0.45);
      const visible = isVisibleInViewport(x, y, sr[i], lowPowerMode ? 8 : 16);
      const useSimpleDot =
        lowPowerMode &&
        (
          p < 0.22 ||
          sr[i] < 0.52 ||
          fillAlpha < 0.24 ||
          (i & 1) === 1
        );
      if (visible && t01 > 0.05 && phase !== 'done' && !useSimpleDot) {
        drawWarpStreak(psx[i], psy[i], x, y, ci[i], sr[i], fillAlpha, t01);
      } else if (visible) {
        drawStarDot(x, y, ci[i], sr[i], fillAlpha);
      }
      psx[i] = x; psy[i] = y;
    }

    if (phase === 'done' && clamp(el / C.T_FADE, 0, 1) >= 1) {
      finishIntro(); return;
    }
    rafId = requestAnimationFrame(frame);
  }

  function finishIntro() {
    if (rafId === null) return;
    cancelAnimationFrame(rafId);
    rafId = null;
    canvas.style.display = "none";
    canvas.width = canvas.height = 1;
    bgCanvas = null;
    starSpriteCache.clear();
    document.body.classList.remove("hyperjump-active");
    setReplayState(false);
  }

  function setReplayState(playing) {
    document.querySelectorAll('header, main, footer').forEach((element) => {
      element.inert = playing;
    });
    if (!replay) return;
    const label = playing ? 'Skip intro' : 'Replay intro';
    replay.textContent = playing ? label : '⟳ Replay';
    replay.setAttribute('aria-label', label);
  }

  function startIntro() {
    canvas = document.getElementById('hj-canvas'); replay = document.getElementById('hj-replay');
    if (!canvas) return;
    ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;
    resize();

    canvas.style.display = 'block';
    document.body.classList.add('hyperjump-active');
    setReplayState(true);
    resetIntroScene();
    phase = 'idle'; phaseStart = lastTs = performance.now(); curSpd = C.V_SLOW;
    if (rafId) cancelAnimationFrame(rafId); rafId = requestAnimationFrame(frame);
  }

  window.addEventListener("resize", () => { if (rafId !== null) resize(); }, { passive: true });
  return {
    toggle() {
      if (rafId === null) startIntro();
      else finishIntro();
    },
    cancel: finishIntro,
  };
}
