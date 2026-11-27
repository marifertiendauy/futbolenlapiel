// Interactive 3D Rotating Technical Football Geodesic Wireframe for Fútbol en la Piel
export function initSpecsCanvas(canvas: HTMLCanvasElement | null): () => void {
  if (!canvas) return () => {};
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let angle = 0;
  const targetSpeed = 0.007;
  let hoverBoost = 0;
  let rafId = 0;

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.floor(canvas.clientWidth * dpr);
    const h = Math.floor(canvas.clientHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
  };

  const onEnter = () => {
    hoverBoost = 0.016;
  };
  const onLeave = () => {
    hoverBoost = 0;
  };

  const parent = canvas.parentElement;
  parent?.addEventListener('pointerenter', onEnter);
  parent?.addEventListener('pointerleave', onLeave);
  window.addEventListener('resize', resize, { passive: true });
  resize();

  const latitudes = [-0.75, -0.42, 0, 0.42, 0.75];

  const draw = () => {
    resize();
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const isDark = document.documentElement.getAttribute('data-theme') !== 'light';
    const strokeMain = isDark
      ? 'rgba(241, 245, 248, 0.22)'
      : 'rgba(18, 24, 32, 0.18)';
    const strokeAccent = isDark
      ? 'rgba(90, 180, 240, 0.82)'
      : 'rgba(14, 107, 168, 0.78)';

    const cx = w * 0.72;
    const cy = h * 0.42;
    const radius = Math.min(w, h) * 0.34;
    const tilt = 0.34;

    if (!prefersReduced) {
      angle += targetSpeed + hoverBoost;
    }

    ctx.lineWidth = Math.max(1.2, w / 420);

    // Outer sphere contour
    ctx.beginPath();
    ctx.strokeStyle = strokeAccent;
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();

    // Latitude rings
    for (let i = 0; i < latitudes.length; i++) {
      const lat = latitudes[i];
      const r = Math.sqrt(Math.max(0, 1 - lat * lat)) * radius;
      const py = cy + lat * radius * Math.cos(tilt);
      ctx.beginPath();
      ctx.strokeStyle = i === 2 ? strokeAccent : strokeMain;
      ctx.ellipse(cx, py, r, r * Math.sin(tilt), 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Rotating longitude meridians
    const meridians = 10;
    const steps = 28;
    for (let m = 0; m < meridians; m++) {
      const phi = angle + (m * Math.PI) / meridians;
      ctx.beginPath();
      ctx.strokeStyle = m % 2 === 0 ? strokeAccent : strokeMain;
      for (let s = 0; s <= steps; s++) {
        const theta = (s / steps) * Math.PI * 2;
        const x0 = Math.sin(theta) * Math.cos(phi);
        const y0 = Math.cos(theta);
        const z0 = Math.sin(theta) * Math.sin(phi);

        const yRot = y0 * Math.cos(tilt) - z0 * Math.sin(tilt);
        const px = cx + x0 * radius;
        const py = cy + yRot * radius;
        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }

    if (!prefersReduced) {
      rafId = requestAnimationFrame(draw);
    }
  };

  rafId = requestAnimationFrame(draw);

  return () => {
    cancelAnimationFrame(rafId);
    parent?.removeEventListener('pointerenter', onEnter);
    parent?.removeEventListener('pointerleave', onLeave);
    window.removeEventListener('resize', resize);
  };
}
