function drawTalkMouth(cx, cy, mood = 'neutral') {
  const spd = (state.talkSpeed || 1.0);
  const t = performance.now() * 0.001 * spd;

  // Fast, crisp cartoon lip-sync (~9.5 syllable beats/sec at 1.0x) using discrete held visemes!
  // Pattern: natural conversational bursts with tiny M/B/P closures & short breath pauses
  const SEQ = [
    'AH','M','EE','OH','AH','IH','M','OO','EE','AH','IH','M',
    'M','M', // short natural breath pause
    'OH','AH','M','EE','AH','FV','IH','OH','M','AH','EE','M',
    'IH','AH','OH','M','EE','M','M'
  ];
  const step = Math.floor(t * 9.5) % SEQ.length;
  const v = SEQ[step];
  const isUpMood = (mood === 'happy' || mood === 'laugh' || mood === 'smirk' || mood === 'wink');
  const isDownMood = (mood === 'sad' || mood === 'angry');

  // Expose live mouth openness for subtle chin/head talk bounce
  const openMap = { M: 0, FV: 0.25, EE: 0.42, OO: 0.55, IH: 0.62, OH: 0.80, AH: 1.0 };
  window.__TALK_OPEN__ = openMap[v] || 0;

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const mx = cx;
  const my = cy + (isDownMood ? 3 : 0);

  if (v === 'M') {
    // Crisp closed consonant (M / B / P / breath)
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5.4;
    ctx.beginPath();
    if (isDownMood) {
      ctx.moveTo(mx - 18, my + 4); ctx.quadraticCurveTo(mx, my - 4, mx + 18, my + 4);
    } else if (isUpMood) {
      ctx.moveTo(mx - 19, my - 2); ctx.quadraticCurveTo(mx + 1, my + 9, mx + 19, my - 2);
    } else {
      ctx.moveTo(mx - 16, my + 1); ctx.quadraticCurveTo(mx, my + 3, mx + 16, my + 1);
    }
    ctx.stroke();
    ctx.restore();
    return;
  }

  if (v === 'FV') {
    // Quick F/V bite shape (compact flat pill showing clean top teeth)
    ctx.fillStyle = '#47151a';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4.6;
    ctx.beginPath();
    ctx.roundRect(mx - 16, my - 2, 32, 9, 5);
    ctx.fill();
    ctx.save(); ctx.clip();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(mx - 15, my - 3, 30, 6);
    ctx.restore();
    ctx.stroke();
    ctx.restore();
    return;
  }

  if (v === 'OO' || v === 'OH' || mood === 'shock') {
    // Snappy round 'OO' / 'OH' vowel
    const rx = (v === 'OO') ? 9.5 : 13.5;
    const ry = (v === 'OO') ? 10.5 : (mood === 'shock' ? 19 : 16.5);
    ctx.fillStyle = '#47151a';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4.8;
    ctx.beginPath();
    ctx.ellipse(mx, my + 3, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.save(); ctx.clip();
    ctx.fillStyle = '#e07a84';
    ctx.beginPath();
    ctx.ellipse(mx, my + ry * 0.72 + 2, rx * 0.78, ry * 0.48, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.stroke();
    ctx.restore();
    return;
  }

  // Crisp cartoon D-mouths: 'AH' (wide open), 'IH' (mid), 'EE' (wide grin + teeth)
  const w = (v === 'AH') ? 24 : (v === 'EE') ? 26 : 20;
  const h = (v === 'AH') ? (mood === 'laugh' ? 23 : 20) : (v === 'EE') ? 12 : 15;
  const topY = my - 3;
  const topCurve = isDownMood ? -h * 0.16 : (isUpMood ? h * 0.14 : 0);

  ctx.fillStyle = '#47151a';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4.8;
  ctx.beginPath();
  ctx.moveTo(mx - w, topY);
  ctx.quadraticCurveTo(mx, topY + topCurve, mx + w, topY);
  ctx.bezierCurveTo(mx + w * 0.94, topY + h * 1.15, mx + w * 0.45, topY + h * 1.28, mx, topY + h * 1.26);
  ctx.bezierCurveTo(mx - w * 0.45, topY + h * 1.28, mx - w * 0.94, topY + h * 1.15, mx - w, topY);
  ctx.closePath();
  ctx.fill();

  ctx.save();
  ctx.clip();
  // Clean warm rounded tongue
  ctx.fillStyle = '#e07a84';
  ctx.beginPath();
  ctx.ellipse(mx, topY + h * 1.05, w * 0.62, h * 0.48, 0, 0, Math.PI * 2);
  ctx.fill();
  // Crisp white upper teeth band (very clear on EE / IH / AH)
  ctx.fillStyle = '#faf8f4';
  ctx.beginPath();
  ctx.moveTo(mx - w, topY - 2);
  ctx.lineTo(mx + w, topY - 2);
  ctx.lineTo(mx + w, topY + (v === 'EE' ? 6.5 : 5.2));
  ctx.quadraticCurveTo(mx, topY + (v === 'EE' ? 8.0 : 6.4), mx - w, topY + (v === 'EE' ? 6.5 : 5.2));
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.stroke();

  if (isUpMood) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.arc(mx - w - 3, topY + 1, 3.0, -0.5, 0.9);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(mx + w + 3, topY + 1, 3.0, Math.PI - 0.9, Math.PI + 0.5);
    ctx.stroke();
  }
  ctx.restore();
}
