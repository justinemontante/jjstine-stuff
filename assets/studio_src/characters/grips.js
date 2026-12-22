// JJ Stine Modular Hand / Grip & Held-Prop System (v16 Expanded)
// 3-layer cartoon grip realism: Back Palm -> Held Object (at wrist 0,0) -> Front Curled Fingers & Thumb!
// Unified dark shaded limb-matched palette across ALL 135 characters (NO white or tan bare hands).
// Automatically adapts to ALL poses/views (front, 3/4, side, side_left, back34, walk_fwd, walk_side, wave, pull).

const GRIP_DEFS = {
  fist:          { fingers: 3, thumb: 'across', desc: 'Closed fist / idle / brace / determination' },
  handle_wrap:   { fingers: 4, thumb: 'wrap',   desc: 'Tools: hacksaw, hammer, wrench, megaphone, mic, flashlight, pan' },
  pole_hold:     { fingers: 4, thumb: 'lock',   desc: 'Long shafts: red_flag, shovel, stick, umbrella, broom, stop_sign' },
  cup_hold:      { fingers: 3, thumb: 'side',   desc: 'Mugs, bowls & bottles: cup_coffee, bowl, bottle' },
  phone_hold:    { fingers: 3, thumb: 'screen', desc: 'Smartphone selfie/texting/inspection grip' },
  pinch:         { fingers: 2, thumb: 'pinch',  desc: 'Flat items: clipboard, notebook, money, key, fan' },
  steering_grip: { fingers: 4, thumb: 'hook',   desc: 'Hands locked on steering wheel rim' },
  open_palm:     { fingers: 4, thumb: 'out',    desc: 'Open wave / welcome / explain / present' },
  point:         { fingers: 1, thumb: 'tuck',   desc: 'Index finger pointing (accuse, direct, emphasize)' },
  thumbs_up:     { fingers: 1, thumb: 'up',     desc: 'Approve / "Ayos!" / "Sige!" / victory' },
  thumbs_down:   { fingers: 1, thumb: 'down',   desc: 'Disapprove / "Mali!" / "Huwag!" / boo' },
  peace:         { fingers: 2, thumb: 'tuck',   desc: 'Peace sign / V-sign / playful selfie / "Chill lang!"' },
  ok_sign:       { fingers: 3, thumb: 'circle', desc: 'OK / "Perfect!" / "Swak!" / chef kiss' },
  wave_open:     { fingers: 4, thumb: 'out',    desc: 'Friendly greeting / goodbye wave' },
  stop_palm:     { fingers: 4, thumb: 'lock',   desc: 'Halt / "Sandali!" / "Teka lang!" / warning' },
  shrug_palm:    { fingers: 4, thumb: 'out',    desc: '"Ewan ko!" / helpless / puzzled explanation' },
  finger_gun:    { fingers: 1, thumb: 'up',     desc: 'Playful cool wink / "Gotcha!" / "Ikaw ha!"' },
  claw_rage:     { fingers: 4, thumb: 'claw',   desc: 'Tense anger / frustration / grabbing air' },
  salute:        { fingers: 4, thumb: 'flat',   desc: 'Flat salute / "Opo Sir!" / respect' }
};

const HELD_PROPS = {
  none:           { grip: 'fist',          label: 'None (Bare Hand)' },
  phone:          { grip: 'phone_hold',    label: 'Smartphone (Cellphone)' },
  hacksaw:        { grip: 'handle_wrap',   label: 'Hacksaw (Lagari)' },
  red_flag:       { grip: 'pole_hold',     label: 'Red Flag (Bandera)' },
  wrench:         { grip: 'handle_wrap',   label: 'Wrench (Liyabe)' },
  hammer:         { grip: 'handle_wrap',   label: 'Hammer (Martilyo)' },
  cup_coffee:     { grip: 'cup_hold',      label: 'Coffee Mug (Kape)' },
  megaphone:      { grip: 'handle_wrap',   label: 'Megaphone (Mekapono)' },
  clipboard:      { grip: 'pinch',         label: 'Clipboard (Listahan)' },
  flashlight:     { grip: 'handle_wrap',   label: 'Flashlight (Plaslayt)' },
  mic:            { grip: 'handle_wrap',   label: 'Microphone (Mikropono)' },
  umbrella:       { grip: 'pole_hold',     label: 'Umbrella (Payong)' },
  stick:          { grip: 'pole_hold',     label: 'Wooden Stick (Baston)' },
  shovel:         { grip: 'pole_hold',     label: 'Shovel (Pala)' },
  steering_wheel: { grip: 'steering_grip', label: 'Steering Wheel (Manibela)' },
  broom:          { grip: 'pole_hold',     label: 'Walis Tambo (Broom)' },
  fan:            { grip: 'pinch',         label: 'Pamaypay (Hand Fan)' },
  bowl:           { grip: 'cup_hold',      label: 'Mangkok / Sabaw (Bowl)' },
  money:          { grip: 'pinch',         label: 'Pera / Bills (Cash)' },
  bottle:         { grip: 'cup_hold',      label: 'Bote / Tubig (Bottle)' },
  bag:            { grip: 'handle_wrap',   label: 'Bayong / Eco Bag' },
  notebook:       { grip: 'pinch',         label: 'Notebook / Resibo' },
  key:            { grip: 'pinch',         label: 'Susi (Key)' },
  stop_sign:      { grip: 'pole_hold',     label: 'Stop / Babala Sign' },
  pan:            { grip: 'handle_wrap',   label: 'Kawali (Frying Pan)' },
  lantern:        { grip: 'handle_wrap',   label: 'Gasera / Lantern' },
  bouquet:        { grip: 'handle_wrap',   label: 'Bulaklak (Bouquet)' }
};

function _jjSkinCol() {
  // Unified dark shaded limb-matched bare hand palette for ALL 135 characters
  return { fill: '#3e322e', hi: '#5a4841', sh: '#332a27' };
}

function _drawHeldPropGraphic(propKey, ink) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = ink;

  if (propKey === 'phone') {
    ctx.fillStyle = '#1e293b'; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.roundRect(-16, -54, 32, 58, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath(); ctx.roundRect(-12, -48, 24, 42, 3); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath(); ctx.moveTo(-10, -44); ctx.lineTo(6, -44); ctx.lineTo(-10, -16); ctx.closePath(); ctx.fill();
  } else if (propKey === 'hacksaw') {
    ctx.fillStyle = '#ea580c'; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.roundRect(-9, -16, 18, 34, 5); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = ink; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(0, -48); ctx.lineTo(94, -48); ctx.lineTo(94, -8); ctx.stroke();
    ctx.fillStyle = '#e2e8f0'; ctx.strokeStyle = ink; ctx.lineWidth = 2.5;
    ctx.fillRect(0, -13, 94, 7); ctx.strokeRect(0, -13, 94, 7);
  } else if (propKey === 'red_flag') {
    ctx.fillStyle = '#a16207'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(-5, -135, 10, 175, 4); ctx.fill(); ctx.stroke();
    const wave = Math.sin(((window.__CUR_T__ || 0) * 6.5)) * 7;
    ctx.fillStyle = '#dc2626'; ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(4, -130);
    ctx.quadraticCurveTo(38, -138 + wave, 76, -124 - wave * 0.6);
    ctx.lineTo(72, -78 - wave * 0.6);
    ctx.quadraticCurveTo(36, -90 + wave, 4, -80);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (propKey === 'wrench') {
    ctx.fillStyle = '#94a3b8'; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.roundRect(-7, -76, 14, 92, 5); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -82, 16, 0.35 * Math.PI, 2.15 * Math.PI); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1e293b';
    ctx.beginPath(); ctx.arc(0, -84, 7, 0, Math.PI * 2); ctx.fill();
  } else if (propKey === 'hammer') {
    ctx.fillStyle = '#b45309'; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.roundRect(-6, -82, 12, 108, 4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#475569';
    ctx.beginPath(); ctx.roundRect(-24, -100, 48, 22, 4); ctx.fill(); ctx.stroke();
  } else if (propKey === 'cup_coffee') {
    ctx.fillStyle = '#fef3c7'; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.roundRect(-18, -32, 36, 40, 6); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(20, -12, 9, -Math.PI * 0.5, Math.PI * 0.5); ctx.stroke();
    ctx.fillStyle = '#451a03';
    ctx.beginPath(); ctx.ellipse(0, -28, 13, 4.5, 0, 0, Math.PI * 2); ctx.fill();
    // Gentle rising steam
    const st = (window.__CUR_T__ || 0) * 2.5;
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2.4;
    for (const ox of [-6, 4]) {
      ctx.beginPath();
      ctx.moveTo(ox, -36);
      ctx.quadraticCurveTo(ox + Math.sin(st + ox) * 5, -48, ox - Math.sin(st + ox) * 4, -58);
      ctx.stroke();
    }
  } else if (propKey === 'megaphone') {
    ctx.fillStyle = '#f8fafc'; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.moveTo(4, -22); ctx.lineTo(54, -48); ctx.lineTo(54, 4); ctx.lineTo(4, -12); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#dc2626';
    ctx.beginPath(); ctx.ellipse(54, -22, 8, 26, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#334155';
    ctx.beginPath(); ctx.roundRect(-6, -14, 12, 32, 4); ctx.fill(); ctx.stroke();
  } else if (propKey === 'clipboard') {
    ctx.fillStyle = '#92400e'; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.roundRect(-26, -72, 52, 74, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f8fafc'; ctx.lineWidth = 2.5;
    ctx.fillRect(-20, -62, 40, 56); ctx.strokeRect(-20, -62, 40, 56);
    ctx.strokeStyle = '#64748b'; ctx.lineWidth = 2.2;
    for (const ly of [-50, -40, -30, -20]) { ctx.beginPath(); ctx.moveTo(-14, ly); ctx.lineTo(14, ly); ctx.stroke(); }
    ctx.fillStyle = '#64748b';
    ctx.fillRect(-10, -78, 20, 11);
  } else if (propKey === 'flashlight') {
    ctx.fillStyle = '#334155'; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.roundRect(-9, -46, 18, 60, 5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#facc15';
    ctx.beginPath(); ctx.moveTo(-11, -46); ctx.lineTo(11, -46); ctx.lineTo(16, -58); ctx.lineTo(-16, -58); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(254, 240, 138, 0.24)';
    ctx.beginPath(); ctx.moveTo(-14, -58); ctx.lineTo(-42, -125); ctx.lineTo(42, -125); ctx.lineTo(14, -58); ctx.closePath(); ctx.fill();
  } else if (propKey === 'mic') {
    ctx.fillStyle = '#1e293b'; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.roundRect(-7, -38, 14, 58, 5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#94a3b8';
    ctx.beginPath(); ctx.arc(0, -48, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else if (propKey === 'umbrella') {
    ctx.fillStyle = '#475569'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(-4, -122, 8, 148, 4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#2563eb'; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.arc(0, -104, 54, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (propKey === 'stick') {
    ctx.fillStyle = '#b45309'; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.roundRect(-5, -118, 10, 152, 4); ctx.fill(); ctx.stroke();
  } else if (propKey === 'shovel') {
    ctx.fillStyle = '#d6b47e'; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.roundRect(-6, -118, 12, 165, 4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#64748b';
    ctx.beginPath(); ctx.moveTo(-20, 44); ctx.lineTo(20, 44); ctx.lineTo(15, 86); ctx.quadraticCurveTo(0, 102, -15, 86); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (propKey === 'steering_wheel') {
    ctx.strokeStyle = ink; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.arc(0, -18, 34, 0.25 * Math.PI, 0.75 * Math.PI); ctx.stroke();
    ctx.strokeStyle = '#334155'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(0, -18, 34, 0.25 * Math.PI, 0.75 * Math.PI); ctx.stroke();
  } else if (propKey === 'broom') {
    // Pinoy walis tambo!
    ctx.fillStyle = '#b45309'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(-4.5, -124, 9, 178, 4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#dc2626';
    ctx.beginPath(); ctx.roundRect(-10, 44, 20, 14, 3); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#eab308'; ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(-10, 56); ctx.lineTo(10, 56);
    ctx.lineTo(34, 108); ctx.quadraticCurveTo(0, 118, -34, 108);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (propKey === 'fan') {
    // Pinoy pamaypay / abaniko!
    ctx.fillStyle = '#e5c687'; ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.arc(0, -8, 46, Math.PI * 1.12, Math.PI * 1.88);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#92400e'; ctx.lineWidth = 2.0;
    for (let a = -0.7; a <= 0.7; a += 0.28) {
      ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(Math.sin(a) * 44, -8 - Math.cos(a) * 44); ctx.stroke();
    }
  } else if (propKey === 'bowl') {
    // Mangkok ng sabaw / lugaw
    ctx.fillStyle = '#f8fafc'; ctx.lineWidth = 4.4;
    ctx.beginPath(); ctx.arc(0, -14, 30, 0, Math.PI); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath(); ctx.ellipse(0, -14, 26, 7, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#3b82f6'; ctx.lineWidth = 3.0;
    ctx.beginPath(); ctx.moveTo(-24, -4); ctx.quadraticCurveTo(0, 4, 24, -4); ctx.stroke();
  } else if (propKey === 'money') {
    // Stack of Pinoy bills!
    ctx.fillStyle = '#22c55e'; ctx.lineWidth = 4.0;
    for (let i = 0; i < 3; i++) {
      ctx.save(); ctx.translate(i * 4 - 4, -i * 5); ctx.rotate((i - 1) * 0.14);
      ctx.beginPath(); ctx.roundRect(-24, -36, 48, 26, 4); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath(); ctx.arc(0, -23, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#22c55e';
      ctx.restore();
    }
  } else if (propKey === 'bottle') {
    // Bote ng tubig / softdrink
    ctx.fillStyle = '#38bdf8'; ctx.lineWidth = 4.2;
    ctx.beginPath(); ctx.roundRect(-14, -52, 28, 62, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#0284c7';
    ctx.beginPath(); ctx.roundRect(-14, -28, 28, 18, 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ef4444';
    ctx.beginPath(); ctx.roundRect(-8, -62, 16, 12, 3); ctx.fill(); ctx.stroke();
  } else if (propKey === 'bag') {
    // Palengke eco bag / bayong
    ctx.strokeStyle = '#15803d'; ctx.lineWidth = 5.0;
    ctx.beginPath(); ctx.arc(0, 12, 16, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = '#22c55e'; ctx.strokeStyle = ink; ctx.lineWidth = 4.2;
    ctx.beginPath(); ctx.roundRect(-28, 12, 56, 54, 8); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#bbf7d0'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(-20, 34); ctx.lineTo(20, 34); ctx.stroke();
  } else if (propKey === 'notebook') {
    ctx.fillStyle = '#3b82f6'; ctx.lineWidth = 4.2;
    ctx.beginPath(); ctx.roundRect(-22, -58, 44, 60, 5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(-14, -48, 28, 14);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(-24, -50, 6, 46);
  } else if (propKey === 'key') {
    ctx.fillStyle = '#eab308'; ctx.lineWidth = 4.0;
    ctx.beginPath(); ctx.arc(0, -40, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1e293b';
    ctx.beginPath(); ctx.arc(0, -40, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#eab308';
    ctx.beginPath(); ctx.roundRect(-4, -28, 8, 40, 2); ctx.fill(); ctx.stroke();
    ctx.fillRect(4, -2, 10, 6); ctx.strokeRect(4, -2, 10, 6);
    ctx.fillRect(4, -12, 8, 5); ctx.strokeRect(4, -12, 8, 5);
  } else if (propKey === 'stop_sign') {
    ctx.fillStyle = '#64748b'; ctx.lineWidth = 4.0;
    ctx.beginPath(); ctx.roundRect(-4.5, -108, 9, 148, 4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#dc2626'; ctx.lineWidth = 4.5;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
      const px = Math.cos(a) * 32, py = -112 + Math.sin(a) * 32;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 16px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('STOP', 0, -107);
  } else if (propKey === 'pan') {
    // Classic Pinoy kawali
    ctx.fillStyle = '#334155'; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.roundRect(-6, -42, 12, 54, 4); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -68, 30, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#475569';
    ctx.beginPath(); ctx.arc(0, -68, 22, 0, Math.PI * 2); ctx.fill();
  } else if (propKey === 'lantern') {
    ctx.strokeStyle = '#334155'; ctx.lineWidth = 3.6;
    ctx.beginPath(); ctx.arc(0, 8, 12, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = '#475569'; ctx.lineWidth = 4.0;
    ctx.beginPath(); ctx.roundRect(-16, 12, 32, 10, 3); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(253, 224, 71, 0.85)';
    ctx.beginPath(); ctx.roundRect(-13, 22, 26, 30, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fef9c3';
    ctx.beginPath(); ctx.ellipse(0, 38, 6, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#475569';
    ctx.beginPath(); ctx.roundRect(-18, 50, 36, 10, 4); ctx.fill(); ctx.stroke();
  } else if (propKey === 'bouquet') {
    ctx.fillStyle = '#15803d'; ctx.lineWidth = 3.6;
    ctx.beginPath(); ctx.moveTo(-10, 8); ctx.lineTo(-22, -34); ctx.lineTo(22, -34); ctx.lineTo(10, 8); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath(); ctx.moveTo(-14, 10); ctx.lineTo(-20, -14); ctx.lineTo(20, -14); ctx.lineTo(14, 10); ctx.closePath(); ctx.fill(); ctx.stroke();
    for (const [fx, fy, fc] of [[-14, -40, '#f43f5e'], [0, -48, '#ec4899'], [14, -38, '#fb7185'], [-6, -28, '#facc15'], [8, -28, '#ef4444']]) {
      ctx.fillStyle = fc; ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.arc(fx, fy, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
  }
  ctx.restore();
}

function drawGripHand(x, y, angleDeg = 0, scale = 1.0, flip = false, grip = 'handle_wrap', propKey = 'none') {
  const sk = _jjSkinCol();
  const ink = (typeof INK === 'string') ? INK : '#332a27';
  const def = GRIP_DEFS[grip] || GRIP_DEFS.handle_wrap;

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angleDeg * Math.PI / 180);
  ctx.scale(flip ? -scale : scale, scale);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Layer 1: Back palm
  ctx.fillStyle = sk.sh;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 4.6;
  ctx.beginPath();
  ctx.arc(0, 0, 12.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Layer 2: Held Object physically centered at wrist grip pivot (0, 0)
  if (propKey && propKey !== 'none') {
    _drawHeldPropGraphic(propKey, ink);
  }

  // Layer 3: Front gesture fingers & thumb (unified dark shaded palette!)
  ctx.fillStyle = sk.fill;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 3.6;

  if (grip === 'point' || grip === 'finger_gun') {
    ctx.beginPath(); ctx.roundRect(-4, -24, 8.2, 24, 4); ctx.fill(); ctx.stroke();
    if (grip === 'finger_gun') {
      ctx.fillStyle = sk.hi;
      ctx.beginPath(); ctx.roundRect(-18, -9, 14, 7.2, 3.6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = sk.fill;
    }
    ctx.beginPath(); ctx.roundRect(-10, -2, 18, 13, 5); ctx.fill(); ctx.stroke();
  } else if (grip === 'thumbs_up' || grip === 'thumbs_down') {
    const sy = grip === 'thumbs_down' ? -1 : 1;
    ctx.save(); ctx.scale(1, sy);
    ctx.fillStyle = sk.hi;
    ctx.beginPath(); ctx.roundRect(-4.5, -24, 9, 20, 4.5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = sk.fill;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.roundRect(-10, -6 + i * 6.5, 19, 6.4, 3.2); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  } else if (grip === 'peace') {
    ctx.save(); ctx.rotate(-0.22); ctx.beginPath(); ctx.roundRect(-4, -25, 7.6, 22, 3.8); ctx.fill(); ctx.stroke(); ctx.restore();
    ctx.save(); ctx.rotate(0.24); ctx.beginPath(); ctx.roundRect(-3.6, -24, 7.6, 22, 3.8); ctx.fill(); ctx.stroke(); ctx.restore();
    ctx.beginPath(); ctx.roundRect(-10.5, -4, 21, 14, 5.5); ctx.fill(); ctx.stroke();
  } else if (grip === 'ok_sign') {
    for (const [fx, ang] of [[6, 0.25], [11, 0.45]]) {
      ctx.save(); ctx.translate(fx, -4); ctx.rotate(ang);
      ctx.beginPath(); ctx.roundRect(-3, -19, 6, 17, 3); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    ctx.strokeStyle = sk.hi; ctx.lineWidth = 5.5;
    ctx.beginPath(); ctx.arc(-4, -4, 7.5, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = ink; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.arc(-4, -4, 7.5, 0, Math.PI * 2); ctx.stroke();
  } else if (grip === 'open_palm' || grip === 'wave_open' || grip === 'shrug_palm' || grip === 'stop_palm') {
    ctx.beginPath(); ctx.arc(0, -1, 12.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    for (let i = -1.5; i <= 1.5; i += 1) {
      ctx.beginPath(); ctx.roundRect(i * 6.0 - 2.6, -22, 5.2, 15, 2.6); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = sk.hi;
    ctx.beginPath(); ctx.ellipse(-13, -1, 6.4, 4.2, -0.55, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else if (grip === 'salute') {
    ctx.beginPath(); ctx.roundRect(-10, -16, 22, 22, 6); ctx.fill(); ctx.stroke();
    for (let i = -1.5; i <= 1.5; i += 1) {
      ctx.beginPath(); ctx.roundRect(i * 4.8 - 2.2, -24, 4.4, 12, 2.2); ctx.fill(); ctx.stroke();
    }
  } else if (grip === 'claw_rage') {
    ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    for (let i = -1.5; i <= 1.5; i += 1) {
      ctx.beginPath();
      ctx.moveTo(i * 6.2, -8); ctx.quadraticCurveTo(i * 9.5, -24, i * 6.0, -28);
      ctx.strokeStyle = ink; ctx.lineWidth = 6.2; ctx.stroke();
      ctx.strokeStyle = sk.fill; ctx.lineWidth = 2.8; ctx.stroke();
    }
  } else {
    // Realistic wrapped knuckles across the handle/shaft (fist / handle_wrap / pole_hold / cup_hold / phone_hold / pinch / steering_grip)
    const n = def.fingers;
    const h = 6.2;
    const startY = -((n - 1) * h) * 0.5;
    for (let i = 0; i < n; i++) {
      ctx.beginPath();
      ctx.roundRect(-9.5, startY + i * h - 3.1, 19, 6.2, 3.1);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = sk.hi;
    ctx.beginPath();
    ctx.ellipse(6.5, -2, 6.2, 4.4, -0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

window.__JJ_GRIP_DEFS__ = GRIP_DEFS;
window.__JJ_HELD_PROPS__ = HELD_PROPS;
window.__JJ_DRAW_GRIP_HAND__ = drawGripHand;
