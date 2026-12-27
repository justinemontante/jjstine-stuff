const canvas = document.getElementById('normandy-c');
const ctx = canvas.getContext('2d');
const W = canvas.width;
const H = canvas.height;

const state = {
  pose: 'front',
  expr: 'auto',
  bg: 'studio',
  anim: true,
  rim: true,
  grit: true,
  gogglesDown: false,
  frontSleeves: false,
  showGloves: false,
  handGesture: 'none',
  heldProp: 'none',
  handSide: 'right',
  autoTalk: false,
  talkSpeed: 1.0,
  laughStyle: 'belly',
  extraLean: 0,
  zoom: 0.90,
  turnDeg: 0,
  flip: false,
  speed: 1.75,
  headPitch: 0,
  bow: 0,
  eyeLookY: 0,
  walkStyle: 'march',
  character: 'sergeant',
  bodyBuild: 'payat',
  legStyle: 'long',
  legScale: 1.75,
  refShoes: false,
  bakePhase: null
};

{{CHAR_ROSTER_BLOCK}}
function getPinoySpec() { return PINOY_ROSTER[state.character] || null; }
function _isSkirtShape(ov) { return !!ov && (ov.shape === 'skirt' || ov.shape === 'skirt_round'); }
function tracePinoyTorsoPath(viewShift = 0) {
  const ov = PINOY_BODY_OVERRIDES[state.character] || PINOY_ROSTER[state.character];
  // Toon look: IISANG 'oblong' (Mang Lito) na hugis para sa LAHAT ng lalaki (12 core roles + lahat ng hindi-palda sa roster).
  // Ang mga babae (skirt / skirt_round) ay nananatili sa sarili nilang hugis.
  const _toon = TOON_ON();
  if (!ov && !_toon) return false;
  const _shape = (_toon && !_isSkirtShape(ov)) ? 'oblong' : ov.shape;
  const s = viewShift; // slight horizontal asymmetry on 3/4 side view
  ctx.beginPath();
  if (_shape === 'oblong') {
    // Smooth egg/oblong pill torso (matches image_64547e.png: narrow top, zero side bulge, deep rounded U-bottom!)
    ctx.moveTo(-76 + s, -116);
    ctx.quadraticCurveTo(0 + s, -142, 76 + s, -116);
    ctx.bezierCurveTo(96 + s, -58, 114 + s, 28, 108 + s, 94);
    ctx.bezierCurveTo(100 + s, 148, 56 + s, 166, 0 + s, 166);
    ctx.bezierCurveTo(-56 + s, 166, -100 + s, 148, -108 + s, 94);
    ctx.bezierCurveTo(-114 + s, 28, -96 + s, -58, -76 + s, -116);
  } else if (_shape === 'skirt' || _shape === 'skirt_round') {
    // Feminine cinched waist + flared A-line palda / dress skirt!
    const waistW = _shape === 'skirt_round' ? 108 : 88;
    const hemW = _shape === 'skirt_round' ? 148 : 142;
    const shW = _shape === 'skirt_round' ? 96 : 84;
    ctx.moveTo(-shW + s, -106);
    ctx.quadraticCurveTo(0 + s, -134, shW + s, -106);
    ctx.bezierCurveTo(shW + 18 + s, -48, waistW + s, -4, waistW - 4 + s, 32);
    ctx.bezierCurveTo(waistW + 22 + s, 72, hemW + s, 108, hemW - 8 + s, 134);
    ctx.quadraticCurveTo(0 + s, 174, -(hemW - 8) + s, 134);
    ctx.bezierCurveTo(-hemW + s, 108, -(waistW + 22) + s, 72, -(waistW - 4) + s, 32);
    ctx.bezierCurveTo(-waistW + s, -4, -(shW + 18) + s, -48, -shW + s, -106);
  } else {
    // Smooth tapered oblong pill (zero side bulge, deep rounded U-bottom!)
    ctx.moveTo(-72 + s, -116);
    ctx.quadraticCurveTo(0 + s, -140, 72 + s, -116);
    ctx.bezierCurveTo(92 + s, -56, 108 + s, 30, 102 + s, 94);
    ctx.bezierCurveTo(96 + s, 146, 54 + s, 164, 0 + s, 164);
    ctx.bezierCurveTo(-54 + s, 164, -96 + s, 146, -102 + s, 94);
    ctx.bezierCurveTo(-108 + s, 30, -92 + s, -56, -72 + s, -116);
  }
  ctx.closePath();
  return true;
}
function getBodyCfg() {
  const legDef = LEG_PRESETS[state.legStyle] || 1.00;
  const legLen = Math.max(0.85, Math.min(1.75, typeof state.legScale === 'number' ? state.legScale : legDef));
  if (isPinoyCast()) {
    const ov = PINOY_BODY_OVERRIDES[state.character] || PINOY_ROSTER[state.character] || { torsoW: 1.0, torsoH: 1.0, legMul: 1.0 };
    const finalLeg = legLen * ov.legMul;
    // Toon look: pare-parehong torso size para sa mga lalaking adult (bata at babae = sarili nilang sukat)
    if (TOON_ON() && !_isSkirtShape(ov) && !ov.isKid) return { torsoW: 1.0, torsoH: 1.0, legLen: finalLeg, extraLegY: 186 * (finalLeg - 1.0) };
    return { torsoW: ov.torsoW, torsoH: ov.torsoH, legLen: finalLeg, extraLegY: 186 * (finalLeg - 1.0) };
  }
  const p = BODY_PRESETS[state.bodyBuild] || BODY_PRESETS.mataba;
  return { torsoW: p.torsoW, torsoH: p.torsoH, legLen, extraLegY: 186 * (legLen - 1.0) };
}
function getEffZoom() {
  const { legLen } = getBodyCfg();
  const autoHeadroom = legLen > 1.04 ? (1.0 / (1.0 + (legLen - 1.0) * 0.34)) : 1.0;
  return state.zoom * autoHeadroom;
}

// Wire UI
function bindActive(selector, onPick) {
  const btns = document.querySelectorAll(selector);
  btns.forEach(b => b.addEventListener('click', () => {
    btns.forEach(x => x.classList.remove('active'));
    b.classList.add('active');
    onPick(b);
  }));
}
const CHAR_TITLES = {
  sergeant:    { dot: '#34c77b', name: 'Normandy Sergeant' },
  pnp:         { dot: '#3b82f6', name: 'Philippine Police (PNP)' },
  farmer:      { dot: '#eab308', name: 'Magsasaka (Farmer)' },
  driver:      { dot: '#ef4444', name: 'Jeepney Driver (PUV)' },
  engineer:    { dot: '#facc15', name: 'Site Engineer' },
  doctor:      { dot: '#14b8a6', name: 'Doktor (Medical)' },
  chef:        { dot: '#f97316', name: 'Chef / Kusinero' },
  firefighter: { dot: '#dc2626', name: 'Bumbero (Firefighter)' },
  rider:       { dot: '#10b981', name: 'Delivery Rider' },
  teacher:     { dot: '#60a5fa', name: 'Teacher / Guro' },
  barista:     { dot: '#a16207', name: 'Barista (Cafe)' },
  tanod:       { dot: '#f59e0b', name: 'Barangay Tanod' }
};
Object.assign(CHAR_TITLES, {"lolo_enteng":{"dot":"#2b3035","name":"Lolo Enteng"},"lolo_ambo":{"dot":"#a0727b","name":"Lolo Ambo"},"lolo_tasyo":{"dot":"#ab9082","name":"Lolo Tasyo"},"lolo_isko":{"dot":"#2f3d4f","name":"Lolo Isko"},"lolo_pepe":{"dot":"#9e634e","name":"Lolo Pepe"},"lolo_ponso":{"dot":"#576880","name":"Lolo Ponso"},"lolo_igme":{"dot":"#594f47","name":"Lolo Igme"},"lolo_seling":{"dot":"#583035","name":"Lolo Seling"},"lolo_berting":{"dot":"#b08b49","name":"Lolo Berting"},"lolo_gorio":{"dot":"#8e9c89","name":"Lolo Gorio"},"lolo_nestor":{"dot":"#855749","name":"Lolo Nestor"},"lolo_arturo":{"dot":"#c8bcae","name":"Lolo Arturo"},"lolo_kiko":{"dot":"#483c4f","name":"Lolo Kiko"},"lolo_domeng":{"dot":"#374659","name":"Lolo Domeng"},"lola_basyang":{"dot":"#3a4a3e","name":"Lola Basyang"},"lola_maring":{"dot":"#3e595e","name":"Lola Maring"},"lola_puring":{"dot":"#735841","name":"Lola Puring"},"lola_sisa":{"dot":"#677485","name":"Lola Sisa"},"lola_caring":{"dot":"#2b3035","name":"Lola Caring"},"lola_osang":{"dot":"#a0727b","name":"Lola Osang"},"lola_tuding":{"dot":"#ab9082","name":"Lola Tuding"},"lola_remedios":{"dot":"#2f3d4f","name":"Lola Remedios"},"lola_conching":{"dot":"#9e634e","name":"Lola Conching"},"lola_belen":{"dot":"#576880","name":"Lola Belen"},"lola_trining":{"dot":"#594f47","name":"Lola Trining"},"lola_loleng":{"dot":"#583035","name":"Lola Loleng"},"lola_felisa":{"dot":"#b08b49","name":"Lola Felisa"},"lola_dory":{"dot":"#8e9c89","name":"Lola Dory"},"mang_tomas":{"dot":"#855749","name":"Mang Tomas"},"mang_rudy":{"dot":"#c8bcae","name":"Mang Rudy"},"mang_eddie":{"dot":"#483c4f","name":"Mang Eddie"},"mang_celso":{"dot":"#374659","name":"Mang Celso"},"mang_ronnie":{"dot":"#3a4a3e","name":"Mang Ronnie"},"mang_danny":{"dot":"#3e595e","name":"Mang Danny"},"mang_efren":{"dot":"#735841","name":"Mang Efren"},"mang_junior":{"dot":"#677485","name":"Mang Junior"},"mang_lito":{"dot":"#2b3035","name":"Mang Lito"},"mang_boy":{"dot":"#a0727b","name":"Mang Boy"},"mang_nardo":{"dot":"#ab9082","name":"Mang Nardo"},"mang_oscar":{"dot":"#2f3d4f","name":"Mang Oscar"},"mang_rey":{"dot":"#9e634e","name":"Mang Rey"},"mang_ben":{"dot":"#576880","name":"Mang Ben"},"mang_gary":{"dot":"#594f47","name":"Mang Gary"},"mang_vic":{"dot":"#583035","name":"Mang Vic"},"aling_marites":{"dot":"#b08b49","name":"Aling Marites"},"aling_corazon":{"dot":"#8e9c89","name":"Aling Corazon"},"aling_susan":{"dot":"#855749","name":"Aling Susan"},"aling_tess":{"dot":"#c8bcae","name":"Aling Tess"},"aling_lorna":{"dot":"#483c4f","name":"Aling Lorna"},"aling_melly":{"dot":"#374659","name":"Aling Melly"},"aling_baby":{"dot":"#3a4a3e","name":"Aling Baby"},"aling_nora":{"dot":"#3e595e","name":"Aling Nora"},"aling_linda":{"dot":"#735841","name":"Aling Linda"},"aling_grace":{"dot":"#677485","name":"Aling Grace"},"aling_fe":{"dot":"#2b3035","name":"Aling Fe"},"aling_edna":{"dot":"#a0727b","name":"Aling Edna"},"aling_vicky":{"dot":"#ab9082","name":"Aling Vicky"},"aling_alma":{"dot":"#2f3d4f","name":"Aling Alma"},"aling_beth":{"dot":"#9e634e","name":"Aling Beth"},"aling_chona":{"dot":"#576880","name":"Aling Chona"},"farm_pilo":{"dot":"#594f47","name":"Mang Pilo (Magsasaka)"},"farm_julio":{"dot":"#583035","name":"Mang Julio (Magsasaka)"},"farm_dante":{"dot":"#b08b49","name":"Mang Dante (Magsasaka)"},"farm_ernesto":{"dot":"#8e9c89","name":"Mang Ernesto (Magsasaka)"},"farm_fidel":{"dot":"#855749","name":"Mang Fidel (Magsasaka)"},"farm_raul":{"dot":"#c8bcae","name":"Mang Raul (Magsasaka)"},"farm_elena":{"dot":"#483c4f","name":"Aling Elena (Magsasaka)"},"farm_irma":{"dot":"#374659","name":"Aling Irma (Magsasaka)"},"farm_mely":{"dot":"#3a4a3e","name":"Aling Mely (Magsasaka)"},"farm_andres":{"dot":"#3e595e","name":"Mang Andres (Magsasaka)"},"farm_gardo":{"dot":"#735841","name":"Mang Gardo (Magsasaka)"},"farm_simeon":{"dot":"#677485","name":"Mang Simeon (Magsasaka)"},"fish_tonio":{"dot":"#2b3035","name":"Mang Tonio (Mangingisda)"},"fish_romy":{"dot":"#a0727b","name":"Mang Romy (Mangingisda)"},"fish_marlon":{"dot":"#ab9082","name":"Mang Marlon (Mangingisda)"},"fish_joey":{"dot":"#2f3d4f","name":"Mang Joey (Mangingisda)"},"fish_cris":{"dot":"#9e634e","name":"Mang Cris (Mangingisda)"},"fish_rico":{"dot":"#576880","name":"Mang Rico (Mangingisda)"},"fish_bading":{"dot":"#594f47","name":"Mang Bading (Mangingisda)"},"fish_fred":{"dot":"#583035","name":"Mang Fred (Mangingisda)"},"fish_cora":{"dot":"#b08b49","name":"Aling Cora (Mangingisda)"},"fish_delia":{"dot":"#8e9c89","name":"Aling Delia (Mangingisda)"},"fish_arnel":{"dot":"#855749","name":"Mang Arnel (Mangingisda)"},"fish_sonny":{"dot":"#c8bcae","name":"Mang Sonny (Mangingisda)"},"youth_paolo":{"dot":"#483c4f","name":"Kuya Paolo"},"youth_jomar":{"dot":"#374659","name":"Kuya Jomar"},"youth_lance":{"dot":"#3a4a3e","name":"Kuya Lance"},"youth_kevin":{"dot":"#3e595e","name":"Kuya Kevin"},"youth_mark":{"dot":"#735841","name":"Kuya Mark"},"youth_nico":{"dot":"#677485","name":"Kuya Nico"},"youth_ryan":{"dot":"#2b3035","name":"Kuya Ryan"},"youth_bea":{"dot":"#a0727b","name":"Ate Bea"},"youth_joy":{"dot":"#ab9082","name":"Ate Joy"},"youth_kim":{"dot":"#2f3d4f","name":"Ate Kim"},"youth_claire":{"dot":"#9e634e","name":"Ate Claire"},"youth_nicole":{"dot":"#576880","name":"Ate Nicole"},"youth_tricia":{"dot":"#594f47","name":"Ate Tricia"},"youth_angel":{"dot":"#583035","name":"Ate Angel"},"kid_dodong":{"dot":"#b08b49","name":"Dodong"},"kid_biboy":{"dot":"#8e9c89","name":"Biboy"},"kid_popoy":{"dot":"#855749","name":"Popoy"},"kid_botchok":{"dot":"#c8bcae","name":"Botchok"},"kid_junjun":{"dot":"#483c4f","name":"Junjun"},"kid_macmac":{"dot":"#374659","name":"Macmac"},"kid_kulot":{"dot":"#3a4a3e","name":"Kulot"},"kid_inday":{"dot":"#3e595e","name":"Inday"},"kid_nene":{"dot":"#735841","name":"Nene"},"kid_chichay":{"dot":"#677485","name":"Chichay"},"kid_tisay":{"dot":"#2b3035","name":"Tisay"},"kid_pipay":{"dot":"#a0727b","name":"Pipay"},"kid_girlie":{"dot":"#ab9082","name":"Girlie"},"kid_maya":{"dot":"#2f3d4f","name":"Maya"}});

const selCharEl = document.getElementById('sel-character');
if (selCharEl) {
  selCharEl.addEventListener('change', e => {
    state.character = e.target.value;
    const ttl = document.getElementById('studio-title');
    const info = CHAR_TITLES[state.character] || CHAR_TITLES.sergeant;
    if (ttl) {
      ttl.innerHTML = `<span class="dot" style="background:${info.dot};box-shadow:0 0 10px ${info.dot};"></span> ${info.name} · 2D Canvas Studio`;
    }
    const PINOY_DEFAULT_EXPR = {
      kanor: 'smirk', berto: 'happy', carding: 'deadpan',
      nena: 'laugh', rosa: 'wink', lolo: 'happy',
      lola: 'happy', kuya: 'smirk', ate: 'happy',
      totoy: 'laugh', neneng: 'happy'
    };
    const _defExpr = PINOY_DEFAULT_EXPR[state.character] || (PINOY_ROSTER[state.character] && PINOY_ROSTER[state.character].expr);
    if (_defExpr) {
      state.expr = _defExpr;
      document.querySelectorAll('[data-expr]').forEach(b => {
        b.classList.toggle('active', b.dataset.expr === state.expr);
      });
    }
  });
}
function isPNP() { return state.character === 'pnp'; }
function isFarmer() { return state.character === 'farmer'; }
function isDriver() { return state.character === 'driver'; }
function isEngineer() { return state.character === 'engineer'; }
function isDoctor() { return state.character === 'doctor'; }
function isChef() { return state.character === 'chef'; }
function isFirefighter() { return state.character === 'firefighter'; }
function isRider() { return state.character === 'rider'; }
function isTeacher() { return state.character === 'teacher'; }
function isBarista() { return state.character === 'barista'; }
function isTanod() { return state.character === 'tanod'; }
function isKanor() { return state.character === 'kanor'; }
function isBerto() { return state.character === 'berto'; }
function isCarding() { return state.character === 'carding'; }
function isNena() { return state.character === 'nena'; }
function isRosa() { return state.character === 'rosa'; }
function isLolo() { return state.character === 'lolo'; }
function isLola() { return state.character === 'lola'; }
function isKuya() { return state.character === 'kuya'; }
function isAte() { return state.character === 'ate'; }
function isTotoy() { return state.character === 'totoy'; }
function isNeneng() { return state.character === 'neneng'; }
function isPinoyCast() { return isKanor() || isBerto() || isCarding() || isNena() || isRosa() || isLolo() || isLola() || isKuya() || isAte() || isTotoy() || isNeneng() || !!PINOY_ROSTER[state.character]; }
function isKid() { return isTotoy() || isNeneng() || !!(PINOY_ROSTER[state.character] && PINOY_ROSTER[state.character].isKid); }
function isCustomRole() { return isDriver() || isEngineer() || isDoctor() || isChef() || isFirefighter() || isRider() || isTeacher() || isBarista() || isTanod() || isPinoyCast(); }
function isMoreno() { return isPNP() || isFarmer() || isCustomRole(); }
function getTorsoStops() {
  if (PINOY_ROSTER[state.character]) return PINOY_ROSTER[state.character].top;
  if (isPNP()) return ['#9cc0da', '#79a1bf', '#5c83a3', '#3f607b', '#2d465b'];
  if (isFarmer()) return ['#e0947d', '#c7775f', '#a85b46', '#824333', '#613024'];
  if (isDriver()) return ['#7ec4eb', '#4ba0cf', '#327ca8', '#22587a', '#163d57'];
  if (isEngineer()) return ['#94a3b8', '#64748b', '#475569', '#334155', '#1e293b'];
  if (isDoctor()) return ['#ffffff', '#f1f5f9', '#e2e8f0', '#cbd5e1', '#94a3b8'];
  if (isChef()) return ['#ffffff', '#f8fafc', '#e5e7eb', '#cbd5e1', '#94a3b8'];
  if (isFirefighter()) return ['#4b5563', '#374151', '#1f2937', '#111827', '#090d14'];
  if (isRider()) return ['#34d399', '#10b981', '#059669', '#047857', '#064e3b'];
  if (isTeacher()) return ['#e0f2fe', '#bae6fd', '#7dd3fc', '#38bdf8', '#0284c7'];
  if (isBarista()) return ['#fef3c7', '#fde68a', '#e5cfa0', '#c4a878', '#967b50'];
  if (isTanod()) return ['#4ade80', '#22c55e', '#15803d', '#166534', '#052e16'];
  if (isKanor()) return ['#7dd3fc', '#38bdf8', '#0284c7', '#0369a1', '#0c4a6e'];
  if (isBerto()) return ['#fdba74', '#fb923c', '#ea580c', '#c2410c', '#7c2d12'];
  if (isCarding()) return ['#93c5fd', '#3b82f6', '#1d4ed8', '#1e40af', '#172554'];
  if (isNena()) return ['#f9a8d4', '#f472b6', '#db2777', '#be185d', '#831843'];
  if (isRosa()) return ['#fde047', '#facc15', '#eab308', '#ca8a04', '#854d0e'];
  if (isLolo()) return ['#fef9c3', '#fef08a', '#e5e0c2', '#c8c2a0', '#969070'];
  if (isLola()) return ['#d8b4fe', '#c084fc', '#a855f7', '#7e22ce', '#581c87'];
  if (isKuya()) return ['#5eead4', '#2dd4bf', '#14b8a6', '#0f766e', '#134e4a'];
  if (isAte()) return ['#ffffff', '#f8fafc', '#e2e8f0', '#93c5fd', '#1e3a8a'];
  if (isTotoy()) return ['#fca5a5', '#ef4444', '#dc2626', '#b91c1c', '#7f1d1d'];
  if (isNeneng()) return ['#a7f3d0', '#6ee7b7', '#34d399', '#10b981', '#047857'];
  return ['#d2d9bc', '#c3cbab', '#b1ba98', '#98a17e', '#848d6c'];
}
function getBeltStops() {
  if (PINOY_ROSTER[state.character]) return PINOY_ROSTER[state.character].belt;
  if (isPNP()) return ['#34465e', '#223144', '#141e2b'];
  if (isFarmer()) return ['#9c7548', '#785630', '#4f371d'];
  if (isDriver()) return ['#475569', '#2b323d', '#15181e'];
  if (isEngineer()) return ['#855834', '#633f22', '#3d2512'];
  if (isDoctor()) return ['#2dd4bf', '#0d9488', '#115e59'];
  if (isChef()) return ['#334155', '#1e293b', '#0f172a'];
  if (isFirefighter()) return ['#374151', '#1f2937', '#0f172a'];
  if (isRider()) return ['#334155', '#1e293b', '#0f172a'];
  if (isTeacher()) return ['#785233', '#5c3d24', '#3b2514'];
  if (isBarista()) return ['#78350f', '#451a03', '#290f02'];
  if (isTanod()) return ['#334155', '#1e293b', '#0f172a'];
  if (isKanor()) return ['#1e3a5f', '#172554', '#0f172a'];
  if (isBerto()) return ['#92400e', '#78350f', '#451a03'];
  if (isCarding()) return ['#991b1b', '#7f1d1d', '#450a0a'];
  if (isNena()) return ['#f472b6', '#db2777', '#9d174d'];
  if (isRosa()) return ['#dc2626', '#b91c1c', '#7f1d1d'];
  if (isLolo()) return ['#78350f', '#57534e', '#292524'];
  if (isLola()) return ['#9333ea', '#7e22ce', '#581c87'];
  if (isKuya()) return ['#0f766e', '#115e59', '#042f2e'];
  if (isAte()) return ['#1e3a8a', '#172554', '#0f172a'];
  if (isTotoy()) return ['#1d4ed8', '#1e40af', '#172554'];
  if (isNeneng()) return ['#f472b6', '#ec4899', '#be185d'];
  return ['#a4ad88', '#909974', '#78805e'];
}
function getBootStops() {
  if (PINOY_ROSTER[state.character]) return PINOY_ROSTER[state.character].boot;
  if (isPNP()) return ['#4a4f5a', '#2b2f38', '#15181e'];
  if (isFarmer()) return ['#5c4938', '#3e3024', '#241b13'];
  if (isDriver()) return ['#e5e7eb', '#9ca3af', '#374151'];
  if (isEngineer()) return ['#c28748', '#996229', '#5c3814'];
  if (isDoctor()) return ['#f8fafc', '#cbd5e1', '#64748b'];
  if (isChef()) return ['#3f3f46', '#27272a', '#09090b'];
  if (isFirefighter()) return ['#334155', '#1e293b', '#090d14'];
  if (isRider()) return ['#10b981', '#1f2937', '#090d14'];
  if (isTeacher()) return ['#5c4033', '#3e2723', '#1f1310'];
  if (isBarista()) return ['#57534e', '#292524', '#1c1917'];
  if (isTanod()) return ['#3f3f46', '#27272a', '#09090b'];
  if (isKanor()) return ['#9ca3af', '#4b5563', '#1f2937'];
  if (isBerto()) return ['#785233', '#52361f', '#2e1d10'];
  if (isCarding()) return ['#38bdf8', '#0284c7', '#0c4a6e'];
  if (isNena()) return ['#f9a8d4', '#ec4899', '#9d174d'];
  if (isRosa()) return ['#facc15', '#ca8a04', '#713f12'];
  if (isLolo()) return ['#57534e', '#44403c', '#1c1917'];
  if (isLola()) return ['#c084fc', '#9333ea', '#581c87'];
  if (isKuya()) return ['#f8fafc', '#2dd4bf', '#0f766e'];
  if (isAte()) return ['#1e293b', '#0f172a', '#020617'];
  if (isTotoy()) return ['#60a5fa', '#2563eb', '#1e3a8a'];
  if (isNeneng()) return ['#fbcfe8', '#f472b6', '#9d174d'];
  return ['#967255', '#78593f', '#4c3827'];
}
function getSkinStops() {
  if (PINOY_ROSTER[state.character]) return PINOY_ROSTER[state.character].skin;
  if (isPNP()) return ['#e8bd97', '#d8a67c', '#b47b52'];
  if (isFarmer()) return ['#dfae84', '#c99366', '#a46c43'];
  if (isDriver()) return ['#e3b38a', '#cc966a', '#a66e45'];
  if (isEngineer()) return ['#eab990', '#d6a074', '#b0764a'];
  if (isDoctor()) return ['#f0c6a2', '#dda980', '#b87f54'];
  if (isChef()) return ['#e8bb94', '#d4a176', '#ae7549'];
  if (isFirefighter()) return ['#dfae84', '#c99366', '#a46c43'];
  if (isRider()) return ['#e3b38a', '#cc966a', '#a66e45'];
  if (isTeacher()) return ['#f0c6a2', '#dda980', '#b87f54'];
  if (isBarista()) return ['#ecc09a', '#d6a47a', '#b27b50'];
  if (isTanod()) return ['#dfae84', '#c99366', '#a46c43'];
  if (isKanor()) return ['#dca87d', '#c38c60', '#9c673f'];
  if (isBerto()) return ['#c99063', '#b0764a', '#875431'];
  if (isCarding()) return ['#bd8457', '#a26a40', '#794a29'];
  if (isNena()) return ['#ecc09a', '#d6a47a', '#b27b50'];
  if (isRosa()) return ['#e5b68f', '#ce996d', '#a67047'];
  if (isLolo()) return ['#ecc6a5', '#d5a882', '#ae805c'];
  if (isLola()) return ['#eac19e', '#d2a17b', '#ab7956'];
  if (isKuya()) return ['#e0ae82', '#c89163', '#a06a41'];
  if (isAte()) return ['#f4cfb0', '#e1b28b', '#bc8961'];
  if (isTotoy()) return ['#ecc09a', '#d6a47a', '#b27b50'];
  if (isNeneng()) return ['#f6d5b8', '#e3b892', '#be8e67'];
  return ['#fcfdf9', '#f5f6f2', '#d3d5e3'];
}

// === EXTRA ROLE HEADWEAR & OUTFIT HELPERS ===
function drawDriverCap(isSide = false, isBack = false) {
  // Red & white Filipino Jeepney / PUV driver baseball cap
  const cg = ctx.createLinearGradient(-110, -135, 110, -35);
  cg.addColorStop(0.0, '#ef4444');
  cg.addColorStop(0.55, '#dc2626');
  cg.addColorStop(1.0, '#991b1b');
  ctx.fillStyle = cg;
  ctx.strokeStyle = INK; ctx.lineWidth = 11.5; ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-124, -44);
  ctx.quadraticCurveTo(-128, -138, 0, -142);
  ctx.quadraticCurveTo(128, -138, 124, -44);
  ctx.quadraticCurveTo(0, -32, -124, -44);
  ctx.closePath(); ctx.fill(); ctx.stroke();

  if (!isBack) {
    // Crisp white front trucker panel
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.beginPath();
    const px = isSide ? 40 : 0;
    ctx.moveTo(px - (isSide ? 42 : 66), -50);
    ctx.quadraticCurveTo(px, -136, px + (isSide ? 54 : 66), -50);
    ctx.quadraticCurveTo(px, -40, px - (isSide ? 42 : 66), -50);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Small red steering-wheel emblem
    const bx = isSide ? 46 : 0, by = -84;
    ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 4.2;
    ctx.beginPath(); ctx.arc(bx, by, 13, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(bx - 12, by); ctx.lineTo(bx + 12, by); ctx.moveTo(bx, by); ctx.lineTo(bx, by + 12); ctx.stroke();

    // Curved red visor bill
    const vX = isSide ? 32 : 0;
    ctx.fillStyle = '#b91c1c';
    ctx.strokeStyle = INK; ctx.lineWidth = 8.5;
    ctx.beginPath();
    ctx.moveTo(isSide ? -68 : -118, -42);
    ctx.quadraticCurveTo(vX, -10, isSide ? 152 : 118, -42);
    ctx.quadraticCurveTo(vX, -50, isSide ? -68 : -118, -42);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  } else {
    // Snapback plastic strap arc at back
    ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = INK; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.roundRect(-44, -64, 88, 16, 6); ctx.fill(); ctx.stroke();
  }

  // Top button
  ctx.fillStyle = '#991b1b'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(0, -142, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  if (state.rim) {
    ctx.strokeStyle = 'rgba(255, 232, 220, 0.48)'; ctx.lineWidth = 5.2;
    ctx.beginPath(); ctx.moveTo(-98, -88); ctx.quadraticCurveTo(-50, -130, 12, -132); ctx.stroke();
  }
}

function drawHardHat(isSide = false, isBack = false) {
  // Bright yellow civil/site engineer safety hard hat with crown crest ridge
  const hg = ctx.createLinearGradient(-110, -148, 110, -34);
  hg.addColorStop(0.0, '#fef08a');
  hg.addColorStop(0.42, '#facc15');
  hg.addColorStop(0.82, '#eab308');
  hg.addColorStop(1.0, '#b45309');

  // Hard hat dome
  ctx.fillStyle = hg;
  ctx.strokeStyle = INK; ctx.lineWidth = 11.5; ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-128, -46);
  ctx.quadraticCurveTo(-130, -148, 0, -152);
  ctx.quadraticCurveTo(130, -148, 128, -46);
  ctx.quadraticCurveTo(0, -34, -128, -46);
  ctx.closePath(); ctx.fill(); ctx.stroke();

  // Center raised safety crest rib
  ctx.fillStyle = '#eab308';
  ctx.strokeStyle = INK; ctx.lineWidth = 6.5;
  const rx = isSide ? 18 : 0;
  ctx.beginPath();
  ctx.moveTo(rx - 20, -68);
  ctx.quadraticCurveTo(rx - 18, -154, rx, -156);
  ctx.quadraticCurveTo(rx + 18, -154, rx + 20, -68);
  ctx.quadraticCurveTo(rx, -60, rx - 20, -68);
  ctx.closePath(); ctx.fill(); ctx.stroke();

  // Molded brim wrapping around (extended front visor!)
  ctx.fillStyle = '#ca8a04';
  ctx.strokeStyle = INK; ctx.lineWidth = 8.5;
  ctx.beginPath();
  if (!isBack) {
    const vX = isSide ? 24 : 0;
    ctx.moveTo(isSide ? -136 : -140, -44);
    ctx.quadraticCurveTo(vX, -14, isSide ? 156 : 140, -44);
    ctx.quadraticCurveTo(vX, -58, isSide ? -136 : -140, -44);
  } else {
    ctx.ellipse(0, -44, 136, 16, 0, 0, Math.PI * 2);
  }
  ctx.closePath(); ctx.fill(); ctx.stroke();

  // Small blue/white engineer logo sticker on front
  if (!isBack) {
    const sx = isSide ? 58 : 0, sy = -90;
    ctx.fillStyle = '#0284c7'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.roundRect(sx - 15, sy - 11, 30, 22, 4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#facc15';
    ctx.beginPath(); ctx.moveTo(sx, sy - 7); ctx.lineTo(sx + 8, sy + 6); ctx.lineTo(sx - 8, sy + 6); ctx.closePath(); ctx.fill();
  }

  if (state.rim) {
    ctx.strokeStyle = 'rgba(255, 255, 230, 0.72)'; ctx.lineWidth = 5.5;
    ctx.beginPath(); ctx.moveTo(-98, -86); ctx.quadraticCurveTo(-52, -138, -6, -142); ctx.stroke();
  }
}

function drawDoctorHeadwear(isSide = false, isBack = false) {
  // Neat styled dark hair + medical forehead mirror headband
  ctx.fillStyle = '#1e2028';
  ctx.strokeStyle = INK; ctx.lineWidth = 11; ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-116, -42);
  ctx.quadraticCurveTo(-124, -124, 0, -126);
  ctx.quadraticCurveTo(124, -124, 116, -42);
  ctx.quadraticCurveTo(38, -58, 0, -48);
  ctx.quadraticCurveTo(-48, -60, -116, -42);
  ctx.closePath(); ctx.fill(); ctx.stroke();

  // Clean subtle hair shine
  ctx.strokeStyle = 'rgba(200, 215, 240, 0.28)'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-78, -94); ctx.quadraticCurveTo(-22, -116, 42, -104); ctx.stroke();

  // Black elastic headband + shiny silver ENT doctor mirror
  ctx.fillStyle = '#111827'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.roundRect(-118, -66, 236, 16, 6); ctx.fill(); ctx.stroke();

  if (!isBack) {
    const mx = isSide ? 66 : 0, my = -58;
    ctx.fillStyle = '#e2e8f0'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(mx, my, 20, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#94a3b8';
    ctx.beginPath(); ctx.arc(mx, my, 12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath(); ctx.arc(mx, my, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(mx, my, 15, Math.PI * 1.15, Math.PI * 1.55); ctx.stroke();
  }
}

function drawChefToque(isSide = false, isBack = false) {
  // Tall puffy pleated white chef hat (toque)
  const hg = ctx.createLinearGradient(-110, -195, 110, -35);
  hg.addColorStop(0.0, '#ffffff');
  hg.addColorStop(0.65, '#f1f5f9');
  hg.addColorStop(1.0, '#cbd5e1');

  // Puffy cloud crown
  ctx.fillStyle = hg; ctx.strokeStyle = INK; ctx.lineWidth = 11; ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-102, -78);
  ctx.bezierCurveTo(-152, -138, -98, -198, -42, -182);
  ctx.bezierCurveTo(-16, -214, 34, -212, 54, -182);
  ctx.bezierCurveTo(106, -198, 152, -134, 102, -78);
  ctx.closePath(); ctx.fill(); ctx.stroke();

  // Vertical pleat crease lines inside puffy crown
  ctx.strokeStyle = 'rgba(100, 116, 139, 0.38)'; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
  for (const px of [-66, -28, 14, 52]) {
    ctx.beginPath(); ctx.moveTo(px * 0.85, -86); ctx.quadraticCurveTo(px * 1.1, -134, px, -172); ctx.stroke();
  }

  // Crisp cylindrical headband
  ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = INK; ctx.lineWidth = 8.5;
  ctx.beginPath();
  ctx.moveTo(-110, -40);
  ctx.lineTo(-104, -84);
  ctx.quadraticCurveTo(0, -72, 104, -84);
  ctx.lineTo(110, -40);
  ctx.quadraticCurveTo(0, -26, -110, -40);
  ctx.closePath(); ctx.fill(); ctx.stroke();

  if (state.rim) {
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-88, -118); ctx.quadraticCurveTo(-76, -156, -42, -166); ctx.stroke();
  }
}

function drawFireHelmet(isSide = false, isBack = false) {
  // Classic bright red firefighter helmet with wide rear brim & gold front shield
  const fg = ctx.createLinearGradient(-110, -155, 110, -35);
  fg.addColorStop(0.0, '#f87171');
  fg.addColorStop(0.42, '#dc2626');
  fg.addColorStop(1.0, '#7f1d1d');

  // Wide curved rear protective brim
  ctx.fillStyle = '#991b1b'; ctx.strokeStyle = INK; ctx.lineWidth = 11; ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.ellipse(isSide ? -26 : 0, -44, isSide ? 156 : 150, 22, 0, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();

  // Main helmet dome
  ctx.fillStyle = fg;
  ctx.beginPath();
  ctx.moveTo(-124, -46);
  ctx.quadraticCurveTo(-126, -148, 0, -152);
  ctx.quadraticCurveTo(126, -148, 124, -46);
  ctx.quadraticCurveTo(0, -34, -124, -46);
  ctx.closePath(); ctx.fill(); ctx.stroke();

  // Top black/gold ridge crest
  ctx.fillStyle = '#1f2937'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-18, -68); ctx.quadraticCurveTo(0, -164, 18, -68); ctx.closePath(); ctx.fill(); ctx.stroke();

  if (!isBack) {
    // Classic tall gold shield emblem on front
    const sx = isSide ? 48 : 0, sy = -98;
    ctx.fillStyle = '#facc15'; ctx.strokeStyle = '#713f12'; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(sx, sy - 38);
    ctx.quadraticCurveTo(sx + 26, sy - 28, sx + 24, sy + 6);
    ctx.lineTo(sx, sy + 24);
    ctx.lineTo(sx - 24, sy + 6);
    ctx.quadraticCurveTo(sx - 26, sy - 28, sx, sy - 38);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Red inner cross/number emblem
    ctx.fillStyle = '#dc2626';
    ctx.beginPath(); ctx.arc(sx, sy - 4, 8.5, 0, Math.PI * 2); ctx.fill();
  }

  // Yellow reflective side strips
  ctx.fillStyle = '#fef08a';
  for (const s of [-1, 1]) {
    if (!isSide || s < 0) ctx.fillRect(s * 96 - 10, -70, 20, 12);
  }
}

function drawRiderHelmet(isSide = false, isBack = false) {
  // Sleek green/black delivery rider motorcycle helmet with shiny tinted visor
  const rg = ctx.createLinearGradient(-115, -150, 115, -35);
  rg.addColorStop(0.0, '#6ee7b7');
  rg.addColorStop(0.4, '#10b981');
  rg.addColorStop(0.85, '#047857');
  rg.addColorStop(1.0, '#064e3b');
  ctx.fillStyle = rg;
  ctx.strokeStyle = INK; ctx.lineWidth = 11.5; ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-124, -40);
  ctx.quadraticCurveTo(-132, -148, 0, -152);
  ctx.quadraticCurveTo(132, -148, 124, -40);
  ctx.quadraticCurveTo(0, -28, -124, -40);
  ctx.closePath(); ctx.fill(); ctx.stroke();

  // Center black racing stripe
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(-16, -150, 32, 82);

  if (!isBack) {
    // Shiny curved dark visor shield
    const vx = isSide ? 48 : 0;
    ctx.fillStyle = '#0f172a'; ctx.strokeStyle = INK; ctx.lineWidth = 7.5;
    ctx.beginPath();
    ctx.moveTo(isSide ? -10 : -112, -52);
    ctx.quadraticCurveTo(vx, -10, isSide ? 128 : 112, -52);
    ctx.lineTo(isSide ? 122 : 108, -84);
    ctx.quadraticCurveTo(vx, -68, isSide ? -14 : -108, -84);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Diagonal glass glare across visor
    ctx.strokeStyle = 'rgba(209, 250, 229, 0.58)'; ctx.lineWidth = 6.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(vx - 54, -74); ctx.lineTo(vx - 14, -44); ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(vx - 30, -76); ctx.lineTo(vx + 6, -46); ctx.stroke();
  }
  if (state.rim) {
    ctx.strokeStyle = 'rgba(236, 253, 245, 0.65)'; ctx.lineWidth = 5.5;
    ctx.beginPath(); ctx.moveTo(-98, -86); ctx.quadraticCurveTo(-50, -138, -8, -140); ctx.stroke();
  }
}

function drawTeacherHeadwear(isSide = false, isBack = false) {
  // Neat styled dark hair + sleek classic eyeglasses
  ctx.fillStyle = '#1e2028';
  ctx.strokeStyle = INK; ctx.lineWidth = 11; ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-116, -42);
  ctx.quadraticCurveTo(-124, -128, 0, -130);
  ctx.quadraticCurveTo(124, -128, 116, -42);
  ctx.quadraticCurveTo(38, -62, -16, -50);
  ctx.quadraticCurveTo(-60, -64, -116, -42);
  ctx.closePath(); ctx.fill(); ctx.stroke();

  ctx.strokeStyle = 'rgba(200, 215, 240, 0.30)'; ctx.lineWidth = 4.5;
  ctx.beginPath(); ctx.moveTo(-78, -98); ctx.quadraticCurveTo(-20, -118, 44, -104); ctx.stroke();

  if (!isBack) {
    // Classic rounded spectacles sitting gently across the brow area (synced with pitch!)
    const ex = isSide ? 36 : 0;
    const ey = 32 - (state.headPitch || 0) * 0.45;
    ctx.strokeStyle = '#3b2416'; ctx.lineWidth = 5.5;
    ctx.fillStyle = 'rgba(224, 242, 254, 0.22)';
    if (isSide) {
      ctx.beginPath(); ctx.arc(ex + 12, ey, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(ex - 10, ey - 2); ctx.lineTo(-96, ey - 6); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.arc(ex - 30, ey, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(ex + 30, ey, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(ex - 8, ey - 2); ctx.lineTo(ex + 8, ey - 2); ctx.stroke();
    }
  }
}

function drawBaristaCap(isSide = false, isBack = false) {
  // Warm espresso knit beanie / cafe flat cap
  const bg = ctx.createLinearGradient(-115, -145, 115, -35);
  bg.addColorStop(0.0, '#a16207');
  bg.addColorStop(0.55, '#78350f');
  bg.addColorStop(1.0, '#451a03');
  ctx.fillStyle = bg;
  ctx.strokeStyle = INK; ctx.lineWidth = 11.5; ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-124, -44);
  ctx.quadraticCurveTo(-132, -138, 0, -142);
  ctx.quadraticCurveTo(132, -138, 124, -44);
  ctx.quadraticCurveTo(0, -32, -124, -44);
  ctx.closePath(); ctx.fill(); ctx.stroke();

  // Ribbed folded beanie cuff
  ctx.fillStyle = '#5c280b';
  ctx.beginPath();
  ctx.roundRect(-128, -68, 256, 30, 12);
  ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(28, 14, 6, 0.45)'; ctx.lineWidth = 2.6;
  for (let rx = -104; rx <= 104; rx += 16) {
    ctx.beginPath(); ctx.moveTo(rx, -65); ctx.lineTo(rx, -41); ctx.stroke();
  }
  if (!isBack) {
    // Small coffee bean patch on cuff
    const px = isSide ? 48 : -44;
    ctx.fillStyle = '#fef3c7'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(px - 16, -63, 32, 18, 4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#451a03';
    ctx.beginPath(); ctx.ellipse(px, -54, 7, 4.5, 0.3, 0, Math.PI * 2); ctx.fill();
  }
  if (state.rim) {
    ctx.strokeStyle = 'rgba(254, 243, 199, 0.42)'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-98, -88); ctx.quadraticCurveTo(-50, -130, 10, -132); ctx.stroke();
  }
}

function drawTanodCap(isSide = false, isBack = false) {
  // Classic Barangay Tanod dark-green / gold visor cap
  const tg = ctx.createLinearGradient(-115, -140, 115, -35);
  tg.addColorStop(0.0, '#22c55e');
  tg.addColorStop(0.55, '#15803d');
  tg.addColorStop(1.0, '#052e16');
  ctx.fillStyle = tg;
  ctx.strokeStyle = INK; ctx.lineWidth = 11.5; ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-124, -44);
  ctx.quadraticCurveTo(-128, -138, 0, -142);
  ctx.quadraticCurveTo(128, -138, 124, -44);
  ctx.quadraticCurveTo(0, -32, -124, -44);
  ctx.closePath(); ctx.fill(); ctx.stroke();

  if (!isBack) {
    const vX = isSide ? 32 : 0;
    ctx.fillStyle = '#14532d'; ctx.strokeStyle = INK; ctx.lineWidth = 8.5;
    ctx.beginPath();
    ctx.moveTo(isSide ? -68 : -118, -42);
    ctx.quadraticCurveTo(vX, -10, isSide ? 150 : 118, -42);
    ctx.quadraticCurveTo(vX, -48, isSide ? -68 : -118, -42);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Gold TANOD badge patch
    ctx.fillStyle = '#facc15'; ctx.strokeStyle = INK; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.roundRect((isSide ? 42 : 0) - 34, -98, 68, 28, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#14532d'; ctx.font = '900 13px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('TANOD', isSide ? 42 : 0, -79);
  }
  if (state.rim) {
    ctx.strokeStyle = 'rgba(220, 252, 231, 0.48)'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-98, -88); ctx.quadraticCurveTo(-50, -130, 12, -132); ctx.stroke();
  }
}

function drawFarmerSashAndPants(curveBow = 0, view = 'front') {
  // Lower dark denim/maong work pants + woven abaca/rope waist sash (replaces military belt & tunic hem!)
  const yW = 48;
  const pg = ctx.createLinearGradient(-136, yW, 136, 162);
  pg.addColorStop(0.0, '#4f6278');
  pg.addColorStop(0.55, '#3a4a5e');
  pg.addColorStop(1.0, '#25303e');
  ctx.fillStyle = pg;
  ctx.beginPath();
  ctx.moveTo(-144, yW);
  ctx.quadraticCurveTo(0, yW + curveBow, 148, yW - curveBow * 0.15);
  ctx.lineTo(148, 166);
  ctx.lineTo(-144, 166);
  ctx.closePath();
  ctx.fill();

  // Subtle stitched work-pants seam + denim patch
  ctx.strokeStyle = 'rgba(220, 232, 248, 0.25)'; ctx.lineWidth = 2.4; ctx.setLineDash([5, 5]);
  if (view === 'front' || view === 'back') {
    ctx.beginPath(); ctx.moveTo(0, yW + 10); ctx.lineTo(0, 162); ctx.stroke();
  }
  ctx.setLineDash([]);

  if (view === 'front') {
    ctx.fillStyle = '#5e738c'; ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 2.8;
    ctx.fillRect(-94, 98, 42, 34); ctx.strokeRect(-94, 98, 42, 34);
    ctx.strokeStyle = 'rgba(241, 245, 249, 0.55)'; ctx.lineWidth = 1.8; ctx.setLineDash([4, 3]);
    ctx.strokeRect(-89, 103, 32, 24);
    ctx.setLineDash([]);
  } else if (view === 'back') {
    for (const bx of [-86, 40]) {
      ctx.fillStyle = '#334254'; ctx.strokeStyle = INK; ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.moveTo(bx, 74); ctx.lineTo(bx + 46, 74); ctx.lineTo(bx + 46, 110);
      ctx.lineTo(bx + 23, 122); ctx.lineTo(bx, 110); ctx.closePath();
      ctx.fill(); ctx.stroke();
    }
  }

  // Woven beige/brown waist sash (tali) + knotted ends (no steel buckle!)
  ctx.fillStyle = 'rgba(16, 18, 12, 0.32)';
  ctx.beginPath();
  ctx.moveTo(-144, yW + 12); ctx.quadraticCurveTo(0, yW + 18 + curveBow, 148, yW + 10 - curveBow * 0.15);
  ctx.lineTo(148, yW + 22 - curveBow * 0.15); ctx.quadraticCurveTo(0, yW + 28 + curveBow, -144, yW + 22);
  ctx.closePath(); ctx.fill();

  const sg = ctx.createLinearGradient(-136, 0, 136, 0);
  sg.addColorStop(0.0, '#c89b60'); sg.addColorStop(0.5, '#a67a42'); sg.addColorStop(1.0, '#735027');
  ctx.fillStyle = sg; ctx.strokeStyle = INK; ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.moveTo(-144, yW - 8); ctx.quadraticCurveTo(0, yW - 4 + curveBow, 148, yW - 10 - curveBow * 0.15);
  ctx.lineTo(148, yW + 12 - curveBow * 0.15); ctx.quadraticCurveTo(0, yW + 16 + curveBow, -144, yW + 12);
  ctx.closePath(); ctx.fill(); ctx.stroke();

  ctx.strokeStyle = 'rgba(62, 38, 14, 0.38)'; ctx.lineWidth = 2.2;
  for (let rx = -120; rx <= 120; rx += 22) {
    ctx.beginPath(); ctx.moveTo(rx, yW - 6); ctx.lineTo(rx - 8, yW + 10); ctx.stroke();
  }

  if (view === 'front' || view === 'back') {
    const kx = view === 'front' ? 24 : 0;
    const ky = yW + 2;
    ctx.fillStyle = '#b4874e'; ctx.strokeStyle = INK; ctx.lineWidth = 3.8;
    ctx.beginPath(); ctx.moveTo(kx - 4, ky + 6); ctx.lineTo(kx - 16, ky + 42); ctx.lineTo(kx - 2, ky + 38); ctx.lineTo(kx + 4, ky + 8); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(kx + 4, ky + 6); ctx.lineTo(kx + 20, ky + 36); ctx.lineTo(kx + 6, ky + 42); ctx.lineTo(kx - 2, ky + 8); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(kx, ky, 15, 12, 0.12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
}

function drawFarmerTowel(xOff = 0, isBack = false) {
  // Iconic white "Good Morning" cotton towel (bimpo) with thin red stripes draped on left shoulder
  ctx.save();
  ctx.translate(xOff, 0);
  ctx.fillStyle = 'rgba(20, 14, 10, 0.24)';
  ctx.beginPath();
  ctx.moveTo(-102, -108); ctx.lineTo(-64, -120); ctx.lineTo(-56, isBack ? -26 : -14); ctx.lineTo(-96, isBack ? -20 : -8);
  ctx.closePath(); ctx.fill();

  ctx.fillStyle = '#f8f6f0'; ctx.strokeStyle = INK; ctx.lineWidth = 3.6; ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-106, -106); ctx.lineTo(-66, -122); ctx.lineTo(-58, isBack ? -30 : -18);
  ctx.quadraticCurveTo(-80, isBack ? -22 : -10, -100, isBack ? -26 : -14);
  ctx.closePath(); ctx.fill(); ctx.stroke();

  ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 2.6;
  const sy = isBack ? -40 : -28;
  ctx.beginPath(); ctx.moveTo(-98, sy); ctx.lineTo(-60, sy - 3); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-99, sy + 7); ctx.lineTo(-59, sy + 4); ctx.stroke();
  ctx.restore();
}

function drawSalakot(isSide = false, isBack = false) {
  // Traditional Filipino conical bamboo salakot (clean, zero-jitter vector weave)
  if (!isBack) {
    // Subtle dark chin strap cord tucked under brim
    ctx.strokeStyle = '#3b2817'; ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(isSide ? -42 : -82, -46);
    ctx.quadraticCurveTo(isSide ? 16 : 0, -18, isSide ? 68 : 82, -46);
    ctx.stroke();
  }

  // Underside brim shadow ellipse
  ctx.fillStyle = '#6c4922';
  ctx.strokeStyle = INK; ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.ellipse(0, -46, isSide ? 156 : 162, 24, 0, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();

  // Main golden woven bamboo cone
  const sg = ctx.createLinearGradient(-120, -150, 120, -34);
  sg.addColorStop(0.0, '#f7dd92');
  sg.addColorStop(0.45, '#dda952');
  sg.addColorStop(1.0, '#a37126');
  ctx.fillStyle = sg;
  ctx.strokeStyle = INK; ctx.lineWidth = 11.5; ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-162, -46);
  ctx.quadraticCurveTo(-78, -98, 0, -152);
  ctx.quadraticCurveTo(78, -98, 162, -46);
  ctx.quadraticCurveTo(0, -24, -162, -46);
  ctx.closePath(); ctx.fill(); ctx.stroke();

  // Radial bamboo rib lines
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-158, -46);
  ctx.quadraticCurveTo(-76, -96, 0, -149);
  ctx.quadraticCurveTo(76, -96, 158, -46);
  ctx.quadraticCurveTo(0, -26, -158, -46);
  ctx.closePath();
  ctx.clip();

  ctx.strokeStyle = 'rgba(104, 68, 22, 0.42)'; ctx.lineWidth = 2.6;
  for (const bx of [-126, -86, -44, 0, 44, 86, 126]) {
    ctx.beginPath();
    ctx.moveTo(0, -148);
    ctx.quadraticCurveTo(bx * 0.56, -92, bx, -34);
    ctx.stroke();
  }
  // Concentric woven horizontal bands
  ctx.strokeStyle = 'rgba(92, 58, 18, 0.36)'; ctx.lineWidth = 2.4;
  for (const [ry, rw, rh] of [[-126, 38, 8], [-102, 74, 12], [-76, 114, 16], [-52, 152, 19]]) {
    ctx.beginPath();
    ctx.moveTo(-rw, ry);
    ctx.quadraticCurveTo(0, ry + rh, rw, ry);
    ctx.stroke();
  }
  ctx.restore();

  // Dark woven brim trim along front bottom arc
  ctx.strokeStyle = '#6c4820'; ctx.lineWidth = 5.5; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-154, -46); ctx.quadraticCurveTo(0, -27, 154, -46);
  ctx.stroke();

  // Woven top crown cap / finial button
  ctx.fillStyle = '#8b5e27'; ctx.strokeStyle = INK; ctx.lineWidth = 5.5;
  ctx.beginPath();
  ctx.ellipse(0, -148, 21, 10, 0, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();

  if (state.rim) {
    ctx.strokeStyle = 'rgba(255, 246, 206, 0.52)'; ctx.lineWidth = 5.2;
    ctx.beginPath();
    ctx.moveTo(-116, -64); ctx.quadraticCurveTo(-56, -112, -8, -140);
    ctx.stroke();
  }
}
function drawPnpCap(isSide = false, isBack = false) {
  // Authentic Philippine National Police (PNP) dark navy patrol cap with shiny visor & gold badge!
  const cg = ctx.createLinearGradient(-90, -138, 90, -30);
  cg.addColorStop(0.0, '#2a4161');
  cg.addColorStop(0.55, '#1b2d47');
  cg.addColorStop(1.0, '#111d2f');
  ctx.fillStyle = cg;
  ctx.strokeStyle = INK; ctx.lineWidth = 11.5; ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-124, -44);
  ctx.quadraticCurveTo(-132, -138, 0, -142);
  ctx.quadraticCurveTo(132, -138, 124, -44);
  ctx.quadraticCurveTo(0, -32, -124, -44);
  ctx.closePath(); ctx.fill(); ctx.stroke();

  // Dark navy band + crisp gold stripe above brim
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.moveTo(-124, -62); ctx.quadraticCurveTo(0, -48, 124, -62);
  ctx.lineTo(124, -44); ctx.quadraticCurveTo(0, -30, -124, -44);
  ctx.closePath(); ctx.fill(); ctx.stroke();

  ctx.strokeStyle = '#facc15'; ctx.lineWidth = 4.2;
  ctx.beginPath(); ctx.moveTo(-120, -61); ctx.quadraticCurveTo(0, -47, 120, -61); ctx.stroke();

  if (!isBack) {
    // Shiny black peaked visor bill
    const vX = isSide ? 28 : 0;
    ctx.fillStyle = '#0d1118';
    ctx.strokeStyle = INK; ctx.lineWidth = 8.5;
    ctx.beginPath();
    ctx.moveTo(isSide ? -70 : -118, -42);
    ctx.quadraticCurveTo(vX, -14, isSide ? 148 : 118, -42);
    ctx.quadraticCurveTo(vX, -48, isSide ? -70 : -118, -42);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Subtle specular sheen on visor
    ctx.strokeStyle = 'rgba(210, 228, 255, 0.35)'; ctx.lineWidth = 3.8;
    ctx.beginPath(); ctx.moveTo(vX - 42, -39); ctx.quadraticCurveTo(vX, -29, vX + 48, -38); ctx.stroke();

    // Gold PNP Shield Badge at front center of cap!
    const bx = isSide ? 36 : 0, by = -94;
    ctx.fillStyle = '#eab308'; ctx.strokeStyle = '#713f12'; ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(bx, by - 20);
    ctx.lineTo(bx + 18, by - 12);
    ctx.lineTo(bx + 15, by + 10);
    ctx.lineTo(bx, by + 22);
    ctx.lineTo(bx - 15, by + 10);
    ctx.lineTo(bx - 18, by - 12);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Inner blue star dot
    ctx.fillStyle = '#1e3a8a';
    ctx.beginPath(); ctx.arc(bx, by + 1, 5.5, 0, Math.PI * 2); ctx.fill();
  }

  if (state.rim) {
    ctx.strokeStyle = 'rgba(215, 232, 255, 0.42)'; ctx.lineWidth = 5.5;
    ctx.beginPath(); ctx.moveTo(-98, -88); ctx.quadraticCurveTo(-48, -134, 34, -128); ctx.stroke();
  }
}
document.getElementById('pose-front').addEventListener('click', e => {
  document.querySelectorAll('#pose-front,#pose-pull,#pose-wave,#pose-side,#pose-side-left,#pose-back34,#pose-back34-look,#pose-back34-look-left,#pose-back34-left,#pose-walk-back34,#pose-walk-back34-right,#pose-walk-back34-left,#pose-hunch,#pose-walk-fwd,#pose-walk-back,#pose-walk-side,#pose-kneel-front,#pose-kneel-right,#pose-kneel-left,#pose-kneel-back,#pose-kneel-stand-front,#pose-kneel-stand-back,#pose-kneel-stand-right,#pose-kneel-stand-left,#pose-video').forEach(x => x.classList.remove('active'));
  e.target.classList.add('active');
  state.pose = 'front';
});
document.getElementById('pose-pull').addEventListener('click', e => {
  document.querySelectorAll('#pose-front,#pose-pull,#pose-wave,#pose-side,#pose-side-left,#pose-back34,#pose-back34-look,#pose-back34-look-left,#pose-back34-left,#pose-walk-back34,#pose-walk-back34-right,#pose-walk-back34-left,#pose-hunch,#pose-walk-fwd,#pose-walk-back,#pose-walk-side,#pose-kneel-front,#pose-kneel-right,#pose-kneel-left,#pose-kneel-back,#pose-kneel-stand-front,#pose-kneel-stand-back,#pose-kneel-stand-right,#pose-kneel-stand-left,#pose-video').forEach(x => x.classList.remove('active'));
  e.target.classList.add('active');
  state.pose = 'pull';
});
document.getElementById('pose-wave').addEventListener('click', e => {
  document.querySelectorAll('#pose-front,#pose-pull,#pose-wave,#pose-side,#pose-side-left,#pose-back34,#pose-back34-look,#pose-back34-look-left,#pose-back34-left,#pose-walk-back34,#pose-walk-back34-right,#pose-walk-back34-left,#pose-hunch,#pose-walk-fwd,#pose-walk-back,#pose-walk-side,#pose-kneel-front,#pose-kneel-right,#pose-kneel-left,#pose-kneel-back,#pose-kneel-stand-front,#pose-kneel-stand-back,#pose-kneel-stand-right,#pose-kneel-stand-left,#pose-video').forEach(x => x.classList.remove('active'));
  e.target.classList.add('active');
  state.pose = 'wave';
});
document.getElementById('pose-side-left').addEventListener('click', e => {
  document.querySelectorAll('#pose-front,#pose-pull,#pose-wave,#pose-side,#pose-side-left,#pose-back34,#pose-back34-look,#pose-back34-look-left,#pose-back34-left,#pose-walk-back34,#pose-walk-back34-right,#pose-walk-back34-left,#pose-hunch,#pose-walk-fwd,#pose-walk-back,#pose-walk-side,#pose-kneel-front,#pose-kneel-right,#pose-kneel-left,#pose-kneel-back,#pose-kneel-stand-front,#pose-kneel-stand-back,#pose-kneel-stand-right,#pose-kneel-stand-left,#pose-video').forEach(x => x.classList.remove('active'));
  e.target.classList.add('active');
  state.pose = 'side_left';
});
['pose-profile', 'pose-profile-left'].forEach(id => document.getElementById(id)?.addEventListener('click', () => {
  document.getElementById('pose-side').click();
  document.getElementById('pose-side').classList.remove('active');
  document.getElementById(id).classList.add('active');
  state.pose = id === 'pose-profile' ? 'profile' : 'profile_left';
}));
document.addEventListener('click', e => {
  if (e.target.id && e.target.id.startsWith('pose-') && !e.target.id.startsWith('pose-profile')) document.querySelectorAll('#pose-profile,#pose-profile-left').forEach(x => x.classList.remove('active'));
});
document.getElementById('pose-back34').addEventListener('click', e => {
  document.querySelectorAll('#pose-front,#pose-pull,#pose-wave,#pose-side,#pose-side-left,#pose-back34,#pose-back34-look,#pose-back34-look-left,#pose-back34-left,#pose-walk-back34,#pose-walk-back34-right,#pose-walk-back34-left,#pose-hunch,#pose-walk-fwd,#pose-walk-back,#pose-walk-side,#pose-kneel-front,#pose-kneel-right,#pose-kneel-left,#pose-kneel-back,#pose-kneel-stand-front,#pose-kneel-stand-back,#pose-kneel-stand-right,#pose-kneel-stand-left,#pose-video').forEach(x => x.classList.remove('active'));
  e.target.classList.add('active');
  state.pose = 'back34';
});
document.getElementById('pose-back34-look').addEventListener('click', e => {
  document.querySelectorAll('#pose-front,#pose-pull,#pose-wave,#pose-side,#pose-side-left,#pose-back34,#pose-back34-look,#pose-back34-look-left,#pose-back34-left,#pose-walk-back34,#pose-walk-back34-right,#pose-walk-back34-left,#pose-hunch,#pose-walk-fwd,#pose-walk-back,#pose-walk-side,#pose-kneel-front,#pose-kneel-right,#pose-kneel-left,#pose-kneel-back,#pose-kneel-stand-front,#pose-kneel-stand-back,#pose-kneel-stand-right,#pose-kneel-stand-left,#pose-video').forEach(x => x.classList.remove('active'));
  e.target.classList.add('active');
  state.pose = 'back34_look';
});
document.getElementById('pose-back34-look-left').addEventListener('click', e => {
  document.querySelectorAll('#pose-front,#pose-pull,#pose-wave,#pose-side,#pose-side-left,#pose-back34,#pose-back34-look,#pose-back34-look-left,#pose-back34-left,#pose-walk-back34,#pose-walk-back34-right,#pose-walk-back34-left,#pose-hunch,#pose-walk-fwd,#pose-walk-back,#pose-walk-side,#pose-kneel-front,#pose-kneel-right,#pose-kneel-left,#pose-kneel-back,#pose-kneel-stand-front,#pose-kneel-stand-back,#pose-kneel-stand-right,#pose-kneel-stand-left,#pose-video').forEach(x => x.classList.remove('active'));
  e.target.classList.add('active');
  state.pose = 'back34_look_left';
});
document.getElementById('pose-back34-left').addEventListener('click', e => {
  document.querySelectorAll('#pose-front,#pose-pull,#pose-wave,#pose-side,#pose-side-left,#pose-back34,#pose-back34-look,#pose-back34-look-left,#pose-back34-left,#pose-walk-back34,#pose-walk-back34-right,#pose-walk-back34-left,#pose-hunch,#pose-walk-fwd,#pose-walk-back,#pose-walk-side,#pose-kneel-front,#pose-kneel-right,#pose-kneel-left,#pose-kneel-back,#pose-kneel-stand-front,#pose-kneel-stand-back,#pose-kneel-stand-right,#pose-kneel-stand-left,#pose-video').forEach(x => x.classList.remove('active'));
  e.target.classList.add('active');
  state.pose = 'back34_left';
});
document.getElementById('pose-walk-back34').addEventListener('click', e => {
  document.querySelectorAll('#pose-front,#pose-pull,#pose-wave,#pose-side,#pose-side-left,#pose-back34,#pose-back34-look,#pose-back34-look-left,#pose-back34-left,#pose-walk-back34,#pose-walk-back34-right,#pose-walk-back34-left,#pose-hunch,#pose-walk-fwd,#pose-walk-back,#pose-walk-side,#pose-kneel-front,#pose-kneel-right,#pose-kneel-left,#pose-kneel-back,#pose-kneel-stand-front,#pose-kneel-stand-back,#pose-kneel-stand-right,#pose-kneel-stand-left,#pose-video').forEach(x => x.classList.remove('active'));
  e.target.classList.add('active');
  state.pose = 'walk_back34';
});
document.getElementById('pose-walk-back34-right').addEventListener('click', e => {
  document.querySelectorAll('#pose-front,#pose-pull,#pose-wave,#pose-side,#pose-side-left,#pose-back34,#pose-back34-look,#pose-back34-look-left,#pose-back34-left,#pose-walk-back34,#pose-walk-back34-right,#pose-walk-back34-left,#pose-hunch,#pose-walk-fwd,#pose-walk-back,#pose-walk-side,#pose-kneel-front,#pose-kneel-right,#pose-kneel-left,#pose-kneel-back,#pose-kneel-stand-front,#pose-kneel-stand-back,#pose-kneel-stand-right,#pose-kneel-stand-left,#pose-video').forEach(x => x.classList.remove('active'));
  e.target.classList.add('active');
  state.pose = 'walk_back34_right';
});
document.getElementById('pose-walk-back34-left').addEventListener('click', e => {
  document.querySelectorAll('#pose-front,#pose-pull,#pose-wave,#pose-side,#pose-side-left,#pose-back34,#pose-back34-look,#pose-back34-look-left,#pose-back34-left,#pose-walk-back34,#pose-walk-back34-right,#pose-walk-back34-left,#pose-hunch,#pose-walk-fwd,#pose-walk-back,#pose-walk-side,#pose-kneel-front,#pose-kneel-right,#pose-kneel-left,#pose-kneel-back,#pose-kneel-stand-front,#pose-kneel-stand-back,#pose-kneel-stand-right,#pose-kneel-stand-left,#pose-video').forEach(x => x.classList.remove('active'));
  e.target.classList.add('active');
  state.pose = 'walk_back34_left';
});
document.getElementById('pose-hunch').addEventListener('click', e => {
  document.querySelectorAll('#pose-front,#pose-pull,#pose-wave,#pose-side,#pose-side-left,#pose-back34,#pose-back34-look,#pose-back34-look-left,#pose-back34-left,#pose-walk-back34,#pose-walk-back34-right,#pose-walk-back34-left,#pose-hunch,#pose-walk-fwd,#pose-walk-back,#pose-walk-side,#pose-kneel-front,#pose-kneel-right,#pose-kneel-left,#pose-kneel-back,#pose-kneel-stand-front,#pose-kneel-stand-back,#pose-kneel-stand-right,#pose-kneel-stand-left,#pose-video').forEach(x => x.classList.remove('active'));
  e.target.classList.add('active');
  state.pose = 'hunch';
});
const rngBowEl = document.getElementById('rng-bow');
if (rngBowEl) {
  rngBowEl.addEventListener('input', e => {
    state.bow = +e.target.value;
    const lbl = document.getElementById('val-bow');
    if (lbl) lbl.textContent = `${state.bow}°`;
  });
}
document.querySelectorAll('.bow-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const b = +btn.dataset.bow;
    state.bow = b;
    if (rngBowEl) rngBowEl.value = String(b);
    const lbl = document.getElementById('val-bow');
    if (lbl) lbl.textContent = `${b}°`;
  });
});
document.getElementById('pose-side').addEventListener('click', e => {
  document.querySelectorAll('#pose-front,#pose-pull,#pose-wave,#pose-side,#pose-side-left,#pose-back34,#pose-back34-look,#pose-back34-look-left,#pose-back34-left,#pose-walk-back34,#pose-walk-back34-right,#pose-walk-back34-left,#pose-hunch,#pose-walk-fwd,#pose-walk-back,#pose-walk-side,#pose-kneel-front,#pose-kneel-right,#pose-kneel-left,#pose-kneel-back,#pose-kneel-stand-front,#pose-kneel-stand-back,#pose-kneel-stand-right,#pose-kneel-stand-left,#pose-video').forEach(x => x.classList.remove('active'));
  e.target.classList.add('active');
  state.pose = 'side';
});
document.getElementById('pose-walk-fwd').addEventListener('click', e => {
  document.querySelectorAll('#pose-front,#pose-pull,#pose-wave,#pose-side,#pose-side-left,#pose-back34,#pose-back34-look,#pose-back34-look-left,#pose-back34-left,#pose-walk-back34,#pose-walk-back34-right,#pose-walk-back34-left,#pose-hunch,#pose-walk-fwd,#pose-walk-back,#pose-walk-side,#pose-kneel-front,#pose-kneel-right,#pose-kneel-left,#pose-kneel-back,#pose-kneel-stand-front,#pose-kneel-stand-back,#pose-kneel-stand-right,#pose-kneel-stand-left,#pose-video').forEach(x => x.classList.remove('active'));
  e.target.classList.add('active');
  state.pose = 'walk_fwd';
});
document.getElementById('pose-walk-back').addEventListener('click', e => {
  document.querySelectorAll('#pose-front,#pose-pull,#pose-wave,#pose-side,#pose-side-left,#pose-back34,#pose-back34-look,#pose-back34-look-left,#pose-back34-left,#pose-walk-back34,#pose-walk-back34-right,#pose-walk-back34-left,#pose-hunch,#pose-walk-fwd,#pose-walk-back,#pose-walk-side,#pose-kneel-front,#pose-kneel-right,#pose-kneel-left,#pose-kneel-back,#pose-kneel-stand-front,#pose-kneel-stand-back,#pose-kneel-stand-right,#pose-kneel-stand-left,#pose-video').forEach(x => x.classList.remove('active'));
  e.target.classList.add('active');
  state.pose = 'walk_back';
});
document.getElementById('pose-walk-side').addEventListener('click', e => {
  document.querySelectorAll('#pose-front,#pose-pull,#pose-wave,#pose-side,#pose-side-left,#pose-back34,#pose-back34-look,#pose-back34-look-left,#pose-back34-left,#pose-walk-back34,#pose-walk-back34-right,#pose-walk-back34-left,#pose-hunch,#pose-walk-fwd,#pose-walk-back,#pose-walk-side,#pose-kneel-front,#pose-kneel-right,#pose-kneel-left,#pose-kneel-back,#pose-kneel-stand-front,#pose-kneel-stand-back,#pose-kneel-stand-right,#pose-kneel-stand-left,#pose-video').forEach(x => x.classList.remove('active'));
  e.target.classList.add('active');
  state.pose = 'walk_side';
});
const chkFlipEl = document.getElementById('chk-flip');
if (chkFlipEl) chkFlipEl.addEventListener('change', e => { state.flip = e.target.checked; });
document.getElementById('pose-kneel-front').addEventListener('click', e => {
  document.querySelectorAll('#pose-front,#pose-pull,#pose-wave,#pose-side,#pose-side-left,#pose-back34,#pose-back34-look,#pose-back34-look-left,#pose-back34-left,#pose-walk-back34,#pose-walk-back34-right,#pose-walk-back34-left,#pose-hunch,#pose-walk-fwd,#pose-walk-back,#pose-walk-side,#pose-kneel-front,#pose-kneel-right,#pose-kneel-left,#pose-kneel-back,#pose-kneel-stand-front,#pose-kneel-stand-back,#pose-kneel-stand-right,#pose-kneel-stand-left,#pose-video').forEach(x => x.classList.remove('active'));
  e.target.classList.add('active');
  state.pose = 'kneel_front';
});
document.getElementById('pose-kneel-right').addEventListener('click', e => {
  document.querySelectorAll('#pose-front,#pose-pull,#pose-wave,#pose-side,#pose-side-left,#pose-back34,#pose-back34-look,#pose-back34-look-left,#pose-back34-left,#pose-walk-back34,#pose-walk-back34-right,#pose-walk-back34-left,#pose-hunch,#pose-walk-fwd,#pose-walk-back,#pose-walk-side,#pose-kneel-front,#pose-kneel-right,#pose-kneel-left,#pose-kneel-back,#pose-kneel-stand-front,#pose-kneel-stand-back,#pose-kneel-stand-right,#pose-kneel-stand-left,#pose-video').forEach(x => x.classList.remove('active'));
  e.target.classList.add('active');
  state.pose = 'kneel_right';
});
document.getElementById('pose-kneel-left').addEventListener('click', e => {
  document.querySelectorAll('#pose-front,#pose-pull,#pose-wave,#pose-side,#pose-side-left,#pose-back34,#pose-back34-look,#pose-back34-look-left,#pose-back34-left,#pose-walk-back34,#pose-walk-back34-right,#pose-walk-back34-left,#pose-hunch,#pose-walk-fwd,#pose-walk-back,#pose-walk-side,#pose-kneel-front,#pose-kneel-right,#pose-kneel-left,#pose-kneel-back,#pose-kneel-stand-front,#pose-kneel-stand-back,#pose-kneel-stand-right,#pose-kneel-stand-left,#pose-video').forEach(x => x.classList.remove('active'));
  e.target.classList.add('active');
  state.pose = 'kneel_left';
});
document.getElementById('pose-kneel-back').addEventListener('click', e => {
  document.querySelectorAll('#pose-front,#pose-pull,#pose-wave,#pose-side,#pose-side-left,#pose-back34,#pose-back34-look,#pose-back34-look-left,#pose-back34-left,#pose-walk-back34,#pose-walk-back34-right,#pose-walk-back34-left,#pose-hunch,#pose-walk-fwd,#pose-walk-back,#pose-walk-side,#pose-kneel-front,#pose-kneel-right,#pose-kneel-left,#pose-kneel-back,#pose-kneel-stand-front,#pose-kneel-stand-back,#pose-kneel-stand-right,#pose-kneel-stand-left,#pose-video').forEach(x => x.classList.remove('active'));
  e.target.classList.add('active');
  state.pose = 'kneel_back';
});
document.getElementById('pose-kneel-stand-right').addEventListener('click', e => {
  document.querySelectorAll('#pose-front,#pose-pull,#pose-wave,#pose-side,#pose-side-left,#pose-back34,#pose-back34-look,#pose-back34-look-left,#pose-back34-left,#pose-walk-back34,#pose-walk-back34-right,#pose-walk-back34-left,#pose-hunch,#pose-walk-fwd,#pose-walk-back,#pose-walk-side,#pose-kneel-front,#pose-kneel-right,#pose-kneel-left,#pose-kneel-back,#pose-kneel-stand-front,#pose-kneel-stand-back,#pose-kneel-stand-right,#pose-kneel-stand-left,#pose-video').forEach(x => x.classList.remove('active'));
  e.target.classList.add('active');
  state.pose = 'kneel_stand_right';
});
document.getElementById('pose-kneel-stand-left').addEventListener('click', e => {
  document.querySelectorAll('#pose-front,#pose-pull,#pose-wave,#pose-side,#pose-side-left,#pose-back34,#pose-back34-look,#pose-back34-look-left,#pose-back34-left,#pose-walk-back34,#pose-walk-back34-right,#pose-walk-back34-left,#pose-hunch,#pose-walk-fwd,#pose-walk-back,#pose-walk-side,#pose-kneel-front,#pose-kneel-right,#pose-kneel-left,#pose-kneel-back,#pose-kneel-stand-front,#pose-kneel-stand-back,#pose-kneel-stand-right,#pose-kneel-stand-left,#pose-video').forEach(x => x.classList.remove('active'));
  e.target.classList.add('active');
  state.pose = 'kneel_stand_left';
});
document.getElementById('pose-kneel-stand-front').addEventListener('click', e => {
  document.querySelectorAll('#pose-front,#pose-pull,#pose-wave,#pose-side,#pose-side-left,#pose-back34,#pose-back34-look,#pose-back34-look-left,#pose-back34-left,#pose-walk-back34,#pose-walk-back34-right,#pose-walk-back34-left,#pose-hunch,#pose-walk-fwd,#pose-walk-back,#pose-walk-side,#pose-kneel-front,#pose-kneel-right,#pose-kneel-left,#pose-kneel-back,#pose-kneel-stand-front,#pose-kneel-stand-back,#pose-kneel-stand-right,#pose-kneel-stand-left,#pose-video').forEach(x => x.classList.remove('active'));
  e.target.classList.add('active');
  state.pose = 'kneel_stand_front';
});
document.getElementById('pose-kneel-stand-back').addEventListener('click', e => {
  document.querySelectorAll('#pose-front,#pose-pull,#pose-wave,#pose-side,#pose-side-left,#pose-back34,#pose-back34-look,#pose-back34-look-left,#pose-back34-left,#pose-walk-back34,#pose-walk-back34-right,#pose-walk-back34-left,#pose-hunch,#pose-walk-fwd,#pose-walk-back,#pose-walk-side,#pose-kneel-front,#pose-kneel-right,#pose-kneel-left,#pose-kneel-back,#pose-kneel-stand-front,#pose-kneel-stand-back,#pose-kneel-stand-right,#pose-kneel-stand-left,#pose-video').forEach(x => x.classList.remove('active'));
  e.target.classList.add('active');
  state.pose = 'kneel_stand_back';
});
document.getElementById('pose-video').addEventListener('click', e => {
  document.querySelectorAll('#pose-front,#pose-pull,#pose-wave,#pose-side,#pose-side-left,#pose-back34,#pose-back34-look,#pose-back34-look-left,#pose-back34-left,#pose-walk-back34,#pose-walk-back34-right,#pose-walk-back34-left,#pose-hunch,#pose-walk-fwd,#pose-walk-back,#pose-walk-side,#pose-kneel-front,#pose-kneel-right,#pose-kneel-left,#pose-kneel-back,#pose-kneel-stand-front,#pose-kneel-stand-back,#pose-kneel-stand-right,#pose-kneel-stand-left,#pose-video').forEach(x => x.classList.remove('active'));
  e.target.classList.add('active');
  state.pose = 'video';
});
bindActive('.expr-btn', b => state.expr = b.dataset.expr);
bindActive('.bg-btn', b => state.bg = b.dataset.bg);
bindActive('.laugh-btn', b => {
  state.laughStyle = b.dataset.laugh || 'belly';
  state.expr = 'laugh';
  document.querySelectorAll('.expr-btn').forEach(btn => btn.classList.toggle('active', btn.dataset.expr === 'laugh'));
});
bindActive('.build-btn', b => {
  state.bodyBuild = b.dataset.build || 'mataba';
});
bindActive('.leg-btn', b => {
  const ls = b.dataset.leg || 'normal';
  state.legStyle = ls;
  const targetLen = LEG_PRESETS[ls] || 1.00;
  state.legScale = targetLen;
  const rl = document.getElementById('rng-leglen');
  const vl = document.getElementById('val-leglen');
  if (rl) rl.value = targetLen.toFixed(2);
  if (vl) vl.textContent = targetLen.toFixed(2) + '×';
});
const _rngLeg = document.getElementById('rng-leglen');
const _valLeg = document.getElementById('val-leglen');
if (_rngLeg) {
  _rngLeg.addEventListener('input', e => {
    const v = parseFloat(e.target.value) || 1.0;
    state.legScale = v;
    state.legStyle = v >= 1.28 ? 'long' : 'normal';
    document.querySelectorAll('.leg-btn').forEach(btn => btn.classList.toggle('active', btn.dataset.leg === state.legStyle));
    if (_valLeg) _valLeg.textContent = v.toFixed(2) + '×';
  });
}
document.getElementById('chk-anim').addEventListener('change', e => state.anim = e.target.checked);
document.getElementById('chk-rim').addEventListener('change', e => state.rim = e.target.checked);
document.getElementById('chk-grit').addEventListener('change', e => state.grit = e.target.checked);
document.getElementById('chk-goggles').addEventListener('change', e => state.gogglesDown = e.target.checked);
const _chkFS = document.getElementById('chk-front-sleeves');
if (_chkFS) _chkFS.addEventListener('change', e => state.frontSleeves = e.target.checked);
const _chkGloves = document.getElementById('chk-gloves');
if (_chkGloves) _chkGloves.addEventListener('change', e => state.showGloves = e.target.checked);
const _selHG = document.getElementById('sel-hand-gesture');
if (_selHG) _selHG.addEventListener('change', e => { state.handGesture = e.target.value || 'none'; });
const _selHP = document.getElementById('sel-held-prop');
if (_selHP) _selHP.addEventListener('change', e => { state.heldProp = e.target.value || 'none'; });
bindActive('.hand-side-btn', b => { state.handSide = b.dataset.hside || 'right'; });
const _chkTalk = document.getElementById('chk-talk');
const _btnTalk = document.getElementById('btn-talk-toggle');
function syncTalkUI() {
  if (_chkTalk) _chkTalk.checked = !!state.autoTalk;
  if (_btnTalk) {
    _btnTalk.classList.toggle('active', !!state.autoTalk);
    _btnTalk.innerHTML = state.autoTalk ? '&#128483; Talk: On' : '&#128483; Talk: Off';
  }
}
if (_chkTalk) _chkTalk.addEventListener('change', e => { state.autoTalk = e.target.checked; syncTalkUI(); });
if (_btnTalk) _btnTalk.addEventListener('click', () => { state.autoTalk = !state.autoTalk; syncTalkUI(); });
const _rngTalk = document.getElementById('rng-talk-spd');
const _valTalk = document.getElementById('val-talk-spd');
if (_rngTalk) _rngTalk.addEventListener('input', e => {
  state.talkSpeed = parseFloat(e.target.value) || 1.0;
  if (_valTalk) _valTalk.textContent = state.talkSpeed.toFixed(1) + '×';
});
document.getElementById('rng-lean').addEventListener('input', e => {
  state.extraLean = parseFloat(e.target.value);
  document.getElementById('val-lean').textContent = state.extraLean + '°';
});
document.getElementById('rng-zoom').addEventListener('input', e => {
  state.zoom = parseFloat(e.target.value);
  document.getElementById('val-zoom').textContent = state.zoom.toFixed(2) + 'x';
});
function formatTurnLabel(deg) {
  if (deg <= 12) return `Front (${deg}°)`;
  if (deg < 70) return `3/4 Front (${deg}°)`;
  if (deg <= 110) return `Side (${deg}°)`;
  if (deg < 168) return `3/4 Back (${deg}°)`;
  return `Back (${deg}°)`;
}
const rngTurnEl = document.getElementById('rng-turn');
if (rngTurnEl) {
  rngTurnEl.addEventListener('input', e => {
    state.turnDeg = +e.target.value;
    const lbl = document.getElementById('val-turn');
    if (lbl) lbl.textContent = formatTurnLabel(state.turnDeg);
    if (state.pose !== 'front' && state.pose !== 'wave' && state.pose !== 'side') {
      state.pose = 'front';
      document.querySelectorAll('#pose-front,#pose-pull,#pose-wave,#pose-side,#pose-side-left,#pose-back34,#pose-back34-look,#pose-back34-look-left,#pose-back34-left,#pose-walk-back34,#pose-walk-back34-right,#pose-walk-back34-left,#pose-hunch,#pose-walk-fwd,#pose-walk-back,#pose-walk-side,#pose-kneel-front,#pose-kneel-right,#pose-kneel-left,#pose-kneel-back,#pose-kneel-stand-front,#pose-kneel-stand-back,#pose-kneel-stand-right,#pose-kneel-stand-left,#pose-video').forEach(x => x.classList.toggle('active', x.id === 'pose-front'));
    }
  });
}
document.querySelectorAll('.angle-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const deg = +btn.dataset.ang;
    state.turnDeg = deg;
    if (rngTurnEl) rngTurnEl.value = String(deg);
    const lbl = document.getElementById('val-turn');
    if (lbl) lbl.textContent = formatTurnLabel(deg);
    state.pose = 'front';
    document.querySelectorAll('#pose-front,#pose-pull,#pose-wave,#pose-side,#pose-side-left,#pose-back34,#pose-back34-look,#pose-back34-look-left,#pose-back34-left,#pose-walk-back34,#pose-walk-back34-right,#pose-walk-back34-left,#pose-hunch,#pose-walk-fwd,#pose-walk-back,#pose-walk-side,#pose-kneel-front,#pose-kneel-right,#pose-kneel-left,#pose-kneel-back,#pose-kneel-stand-front,#pose-kneel-stand-back,#pose-kneel-stand-right,#pose-kneel-stand-left,#pose-video').forEach(x => x.classList.toggle('active', x.id === 'pose-front'));
  });
});
const rngPitchEl = document.getElementById('rng-head-pitch');
if (rngPitchEl) {
  rngPitchEl.addEventListener('input', e => {
    state.headPitch = +e.target.value;
    const lbl = document.getElementById('val-pitch');
    if (lbl) lbl.textContent = `${state.headPitch}°`;
  });
}
document.querySelectorAll('.pitch-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const p = +btn.dataset.pitch;
    state.headPitch = p;
    if (rngPitchEl) rngPitchEl.value = String(p);
    const lbl = document.getElementById('val-pitch');
    if (lbl) lbl.textContent = `${p}°`;
  });
});
const rngEyeEl = document.getElementById('rng-eye-y');
if (rngEyeEl) {
  rngEyeEl.addEventListener('input', e => {
    state.eyeLookY = +e.target.value;
    const lbl = document.getElementById('val-eyey');
    if (lbl) lbl.textContent = String(state.eyeLookY);
  });
}
document.querySelectorAll('.wstyle-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.wstyle-btn').forEach(x => x.classList.remove('active'));
    btn.classList.add('active');
    state.walkStyle = btn.dataset.wstyle;
    const lbl = document.getElementById('val-wstyle');
    if (lbl) lbl.textContent = btn.textContent;
  });
});
function getWalkCfg() {
  let base;
  switch (state.walkStyle) {
    case 'wide':  base = { speedMul: 0.78, stanceX: 82, strideLen: 82, bob: 26, lift: 46, crouchY: 22, lean: 3,  armSwing: 36, kneeSpread: 48 }; break;
    case 'brisk': base = { speedMul: 1.85, stanceX: 54, strideLen: 66, bob: 22, lift: 38, crouchY: 0,  lean: 15, armSwing: 44, kneeSpread: 38 }; break;
    case 'sneak': base = { speedMul: 0.55, stanceX: 60, strideLen: 26, bob: 6,  lift: 18, crouchY: 48, lean: 24, armSwing: 8,  kneeSpread: 16 }; break;
    default:      base = { speedMul: 1.00, stanceX: 58, strideLen: 50, bob: 14, lift: 28, crouchY: 0,  lean: 6,  armSwing: 20, kneeSpread: 26 }; break;
  }
  return Object.assign(base, {
    stride: base.strideLen,
    armFwd: base.armSwing,
    armNear: base.armSwing,
    armLift: base.lift * 0.45,
    armDeg: base.armSwing * 0.9
  });
}
document.getElementById('rng-speed').addEventListener('input', e => {
  state.speed = parseFloat(e.target.value);
  document.getElementById('val-speed').textContent = state.speed.toFixed(2) + 'x';
});

const INK = '#332a27';
const RIM_COL = '#fff7e0';
// === Cartoon-Short look (reference style): walang ilong, walang puting glow sa kamay/paa, makapal na side line sa katawan ===
// I-set ang window.__TOON_STYLE__ = false para ibalik ang lumang look.
const TOON_ON = () => window.__TOON_STYLE__ !== false;

function drawBackdrop(t) {
  // Expose live state for the Three.js 3D background stage
  window.__STUDIO_STATE__ = {
    bg: state.bg,
    char: state.char || 'sergeant',
    pose: state.pose,
    turnDeg: state.turnDeg || 0,
    anim: !!state.anim,
    zoom: getEffZoom(),
    mood: (document.getElementById('sel-mood')?.value || 'day'),
    time: t
  };
  ctx.clearRect(0, 0, W, H);
  // In real Three.js 3D mode, keep the 2D character canvas transparent (alpha cutout)
  if (window.__THREE_BG_ACTIVE__) return;

  // Fallback 2D backdrop when Three.js stage is toggled off or unavailable offline
  if (state.bg === 'grid') {
    const s = 28;
    for (let y = 0; y < H; y += s) {
      for (let x = 0; x < W; x += s) {
        ctx.fillStyle = ((x / s + y / s) % 2 === 0) ? '#252932' : '#1d2028';
        ctx.fillRect(x, y, s, s);
      }
    }
    return;
  }
  const g = ctx.createLinearGradient(0, 0, 0, H);
  if (state.bg === 'studio') {
    g.addColorStop(0, '#181e29');
    g.addColorStop(0.65, '#2b3342');
    g.addColorStop(1, '#1a202c');
  } else {
    g.addColorStop(0, '#3a4a38');
    g.addColorStop(0.6, '#4f5e42');
    g.addColorStop(1, '#2f2419');
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}
function drawLimb(pts, width, drawRim = true, rimOffset = -1) {
  const w = width * 0.72; // Slightly slimmer stylized stick arms & legs
  const _bc = getBodyCfg();
  // Keep bare far-arm shoulders attached to narrow torsos (shoulder y in [-85, -18])
  if (!window.__SKIP_ARM_SCALE__ && pts.length >= 2 && _bc.torsoW < 0.99 && pts[0][1] <= -18 && pts[0][1] >= -85 && Math.abs(pts[0][0]) >= 25) {
    const _sdx = pts[0][0] * (_bc.torsoW - 1.0);
    pts = pts.map((p, idx) => {
      const wgt = 1.0 - (idx / (pts.length - 1)) * 0.55;
      return [p[0] + _sdx * wgt, p[1]];
    });
  }
  // Detect standing/walking leg paths (top point near hip y>=130, bottom near ankle y>=280) and stretch cleanly
  if (!window.__SKIP_LEG_STRETCH__ && pts.length >= 2 && pts[0][1] >= 120 && pts[pts.length - 1][1] >= 255) {
    const _hipScaleX = 1.0 + (_bc.torsoW - 1.0) * 0.55;
    pts = pts.map((p, idx) => {
      const frac = idx / (pts.length - 1); // 0 = hip, 0.5 = knee, 1 = ankle
      const nx = idx === 0 ? p[0] * _hipScaleX : p[0] * (1.0 + (_hipScaleX - 1.0) * (1.0 - frac));
      const ny = p[1] - _bc.extraLegY * (1.0 - frac);
      return [nx, ny];
    });
  }
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  // Optional warm rim highlight tracing lit edge
  if (state.rim && drawRim && !TOON_ON()) {
    ctx.strokeStyle = RIM_COL;
    ctx.lineWidth = w + 4.2;
    ctx.beginPath();
    ctx.moveTo(pts[0][0] + rimOffset * 2.0, pts[0][1] - 1);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0] + rimOffset * 2.0, pts[i][1] - 1);
    ctx.stroke();
  }
  // Core stick limb
  ctx.strokeStyle = INK;
  ctx.lineWidth = w;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.stroke();
  ctx.restore();
}


function drawCurvedLimb(x0, y0, cx, cy, x1, y1, width, rimOffset = -1) {
  const _bc = getBodyCfg();
  const sArm = (!window.__SKIP_ARM_SCALE__ && _bc.armLen) ? _bc.armLen : 1;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = INK;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo(cx, cy * (0.45 + 0.55 * sArm), x1, y0 + (y1 - y0) * sArm);
  ctx.stroke();

  if (state.rim && !TOON_ON()) {
    ctx.strokeStyle = 'rgba(255, 250, 214, 0.78)';
    ctx.lineWidth = Math.max(1.8, width * 0.16);
    ctx.beginPath();
    ctx.moveTo(x0 + rimOffset * (width * 0.24), y0 + 2);
    ctx.quadraticCurveTo(cx + rimOffset * (width * 0.22), cy * (0.45 + 0.55 * sArm), x1 + rimOffset * (width * 0.20), y0 + (y1 - y0) * sArm - 2);
    ctx.stroke();
  }
  ctx.restore();
}

// Barefoot replacement (state.barefoot = true): warm skin foot with small toe hints, same ground contact
function drawBareFoot(x, y, dir = 1, angleDeg = 0) {
  const skin = getSkinStops();
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const frontish = angleDeg < 90;
  ctx.fillStyle = skin[0];
  ctx.strokeStyle = INK;
  ctx.lineWidth = 5;
  if (frontish) {
    ctx.beginPath(); ctx.ellipse(3, 12, 19, 10.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = skin[2];
    for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.arc(7 + i * 8, 20, 3.1, 0, Math.PI * 2); ctx.fill(); }
  } else {
    ctx.beginPath(); ctx.ellipse(8, 13, 24, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = skin[2];
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(22 + i * 4.4, 20, 2.7, 0, Math.PI * 2); ctx.fill(); }
  }
  ctx.restore();
}

// Reference-video style: clear dark rounded shoe on a thin black stick leg (state.refShoes = true)
function drawReferenceShoe(x, y, dir = 1, angleDeg = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const a = ((angleDeg % 360) + 360) % 360;
  const shoe = '#262832';
  const shoeMid = '#1a1c23';
  const sole = '#0f1015';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 5;
  if (a >= 120) {
    ctx.fillStyle = shoeMid;
    ctx.beginPath(); ctx.ellipse(-2, 12, 19, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = sole;
    ctx.beginPath(); ctx.ellipse(-2, 20, 18, 5, 0, 0, Math.PI * 2); ctx.fill();
  } else if (a >= 55) {
    ctx.fillStyle = shoe;
    ctx.beginPath();
    ctx.moveTo(-23, 4);
    ctx.quadraticCurveTo(-24, -6, -9, -8);
    ctx.lineTo(9, -8);
    ctx.quadraticCurveTo(30, -6, 36, 9);
    ctx.quadraticCurveTo(38, 19, 24, 21);
    ctx.lineTo(-15, 21);
    ctx.quadraticCurveTo(-24, 19, -23, 4);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = shoeMid;
    ctx.beginPath(); ctx.ellipse(-7, 2, 11, 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = sole; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-18, 21); ctx.lineTo(28, 21); ctx.stroke();
  } else {
    ctx.fillStyle = shoe;
    ctx.beginPath(); ctx.ellipse(1, 11, 20, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = shoeMid;
    ctx.beginPath(); ctx.ellipse(1, 7, 15, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = sole;
    ctx.beginPath(); ctx.ellipse(1, 20, 18, 4.5, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawReplaceFoot(x, y, dir = 1, angleDeg = 0) {
  if (state.refShoes) return drawReferenceShoe(x, y, dir, angleDeg);
  if (state.barefoot) return drawBareFoot(x, y, dir, angleDeg);
}

function drawBoot(x, y, dir = 1, rotDeg = 0, view = 'side') {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotDeg * Math.PI / 180);

  if (state.refShoes || state.barefoot) { ctx.restore(); drawReplaceFoot(x, y, dir, view === 'front' ? 0 : 90); return; }

  if (view === 'front') {
    // Consistent Front-Facing combat boot (top -31, bottom +21, width ~48, outline 7.5)
    ctx.scale(dir, 1);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // Rounded rubber sole underneath (bottom at +21 to match side & back!)
    ctx.fillStyle = '#25211c';
    ctx.strokeStyle = INK; ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.roundRect(-24, 9, 48, 12, 5);
    ctx.fill(); ctx.stroke();

    // Rounded leather boot body & toe dome
    const g = ctx.createLinearGradient(-22, -31, 24, 14);
    const _bt = getBootStops();
    g.addColorStop(0.0, _bt[0]); g.addColorStop(0.45, _bt[1]); g.addColorStop(1.0, _bt[2]);
    ctx.fillStyle = g;
    ctx.strokeStyle = INK; ctx.lineWidth = 7.5;
    ctx.beginPath();
    ctx.moveTo(-18, -31);
    ctx.lineTo(18, -31);
    ctx.lineTo(20, -10);
    ctx.quadraticCurveTo(26, 2, 22, 11);
    ctx.quadraticCurveTo(0, 15, -22, 11);
    ctx.quadraticCurveTo(-26, 2, -20, -10);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Inner ankle collar seam
    ctx.strokeStyle = 'rgba(20, 16, 12, 0.55)'; ctx.lineWidth = 2.8;
    ctx.beginPath(); ctx.moveTo(-14, -22); ctx.quadraticCurveTo(0, -18, 14, -22); ctx.stroke();

    // 3 stitched lace bars across front instep
    ctx.strokeStyle = 'rgba(32, 24, 16, 0.72)'; ctx.lineWidth = 2.6;
    for (const ly of [-13, -7, -1]) {
      ctx.beginPath(); ctx.moveTo(-8, ly); ctx.lineTo(8, ly); ctx.stroke();
    }

    // Sunlit leather toe-dome glare
    if (state.rim && !TOON_ON()) {
      ctx.strokeStyle = 'rgba(255, 238, 210, 0.45)'; ctx.lineWidth = 3.6;
      ctx.beginPath(); ctx.moveTo(-12, 2); ctx.quadraticCurveTo(-3, -2, 8, 1); ctx.stroke();
    }
    ctx.restore();
    return;
  }

  // Consistent Side-Profile combat boot (top -31, bottom +21, width -22..+38, outline 7.5 — matches front & back!)
  ctx.scale(dir, 1);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const g = ctx.createLinearGradient(-24, -31, 38, 20);
  const _bt = getBootStops();
  g.addColorStop(0.0, _bt[0]); g.addColorStop(0.45, _bt[1]); g.addColorStop(1.0, _bt[2]);

  ctx.fillStyle = g;
  ctx.strokeStyle = INK; ctx.lineWidth = 7.5;
  ctx.beginPath();
  ctx.moveTo(-20, -31);
  ctx.lineTo(12, -31);
  ctx.lineTo(15, -10);
  ctx.quadraticCurveTo(35, -8, 38, 8);
  ctx.lineTo(38, 14);
  ctx.lineTo(-22, 14);
  ctx.quadraticCurveTo(-24, 0, -20, -31);
  ctx.closePath();
  ctx.fill(); ctx.stroke();

  // Dark rubber lugged sole matching front & back height (bottom at +21)
  ctx.fillStyle = '#25211c';
  ctx.strokeStyle = INK; ctx.lineWidth = 5.4;
  ctx.beginPath();
  ctx.roundRect(-24, 10, 64, 11, 5);
  ctx.fill(); ctx.stroke();

  // Stitched ankle cuff seam + subtle lace ticks
  ctx.strokeStyle = 'rgba(20, 16, 12, 0.50)'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(-16, -21); ctx.lineTo(10, -21); ctx.stroke();
  ctx.strokeStyle = 'rgba(28, 20, 14, 0.72)'; ctx.lineWidth = 2.5;
  for (let i = 0; i < 3; i++) {
    const lx = 10 + i * 4.5, ly = -15 + i * 5.2;
    ctx.beginPath(); ctx.moveTo(lx - 3.5, ly + 1.5); ctx.lineTo(lx + 4.5, ly - 1); ctx.stroke();
  }
  // Leather toe-box sunlit rim glare
  if (state.rim && !TOON_ON()) {
    ctx.strokeStyle = 'rgba(255, 240, 212, 0.44)'; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(16, -3); ctx.quadraticCurveTo(28, -2, 32, 5); ctx.stroke();
  }
  ctx.restore();
}

function drawWeldingGlove(x, y, angleDeg = 0, scale = 1.0, flip = false, grip = 'fist') {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angleDeg * Math.PI / 180);
  ctx.scale(flip ? -scale : scale, scale);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (state.showGloves === false) {
    // Route to expanded 3-layer gesture/held-prop renderer when a custom gesture or prop is active!
    const _hg = state.handGesture || 'none';
    const _hp = state.heldProp || 'none';
    const _hs = state.handSide || 'right';
    const _sideOk = _hs === 'both' || (_hs === 'right' && x >= 0) || (_hs === 'left' && x < 0);
    if ((_hg !== 'none' || _hp !== 'none') && _sideOk && typeof window.__JJ_DRAW_GRIP_HAND__ === 'function') {
      const _propDef = window.__JJ_HELD_PROPS__ && window.__JJ_HELD_PROPS__[_hp];
      const _effGrip = _hg !== 'none' ? _hg : ((_propDef && _propDef.grip) || grip || 'handle_wrap');
      const _upright = _hp !== 'none' || ['thumbs_up','thumbs_down','peace','ok_sign','wave_open','open_palm','stop_palm','shrug_palm','salute','claw_rage'].includes(_effGrip);
      const _uprightAng = _upright ? 0 : angleDeg;
      const _gScale = _hp === 'none' ? scale * 1.24 : scale * 1.08;
      const _outX = x + (_hp === 'none' ? (x >= 0 ? 4 : -4) : 0);
      ctx.restore();
      window.__JJ_DRAW_GRIP_HAND__(_outX, y, _uprightAng, _gScale, flip || (x < 0 && _hp === 'none'), _effGrip, _hp);
      return;
    }
    // Unified dark shaded limb-matched rounded hand ball for ALL 135 characters (zero white or tan bare hands!)
    const hg = ctx.createRadialGradient(-5, -5, 2, 1, 2, 18);
    hg.addColorStop(0.0, '#5a4841');
    hg.addColorStop(0.55, '#3e322e');
    hg.addColorStop(1.0, INK);
    ctx.fillStyle = hg;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5.0;
    ctx.beginPath();
    ctx.arc(0, 0, 15.0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    return;
  }

  // Soft cuff base gradient (compact rounded leather welding gauntlet)
  const cuffGrad = ctx.createLinearGradient(-32, -16, 4, 16);
  cuffGrad.addColorStop(0.0, isMoreno() ? '#e4b48c' : '#d9af72');
  cuffGrad.addColorStop(0.55, isMoreno() ? '#cf9b70' : '#b8884c');
  cuffGrad.addColorStop(1.0, isMoreno() ? '#a67048' : '#855d30');

  // Exact flared trapezoid gauntlet cuff matching reference (wide at forearm, tapered at wrist!)
  ctx.fillStyle = cuffGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 5.4;
  ctx.beginPath();
  ctx.moveTo(-32, -21);
  ctx.lineTo(-4, -12);
  ctx.lineTo(-4, 12);
  ctx.lineTo(-32, 21);
  ctx.quadraticCurveTo(-36, 0, -32, -21);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Warm rim highlight on top edge of cuff
  if (state.rim && !TOON_ON()) {
    ctx.strokeStyle = 'rgba(255, 244, 210, 0.50)';
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.moveTo(-25, -9.5);
    ctx.lineTo(-8, -8.5);
    ctx.stroke();
  }

  // Subtle dark cuff stitch seam
  ctx.strokeStyle = 'rgba(38, 24, 12, 0.48)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-22, -10);
  ctx.lineTo(-22, 10);
  ctx.stroke();

  // Hand palm / fingers matched to pose ('fist', 'grip', 'open', 'point')
  const handGrad = ctx.createLinearGradient(-6, -18, 28, 18);
  handGrad.addColorStop(0.0, isMoreno() ? '#e4b48c' : '#dfb577');
  handGrad.addColorStop(1.0, isMoreno() ? '#a67048' : '#9e703c');
  ctx.fillStyle = handGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 5.4;

  if (grip === 'point') {
    // Pointing hand with sleek index finger
    ctx.beginPath();
    ctx.moveTo(-6, -12);
    ctx.lineTo(28, -9);
    ctx.quadraticCurveTo(36, -6, 35, 0);
    ctx.quadraticCurveTo(34, 5, 22, 4);
    ctx.lineTo(14, 13);
    ctx.quadraticCurveTo(0, 16, -6, 12);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    // Tucked thumb bump
    ctx.beginPath();
    ctx.ellipse(2, -11, 9, 6.5, -0.35, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
  } else if (grip === 'open') {
    // Expressive rounded open palm (wave / present)
    ctx.beginPath();
    ctx.ellipse(10, 0, 19, 17, -0.08, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    // Compact curved fingers arc + thumb
    ctx.beginPath();
    ctx.ellipse(2, -14, 9, 6, -0.55, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(38, 24, 12, 0.45)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(14, -10); ctx.lineTo(21, -9);
    ctx.moveTo(16, -2); ctx.lineTo(24, -2);
    ctx.moveTo(14, 6); ctx.lineTo(22, 7);
    ctx.stroke();
  } else {
    // Clean compact fist / gripping glove (matches Normandy Sergeant!)
    ctx.beginPath();
    ctx.roundRect(-6, -14, 30, 28, 12);
    ctx.fill(); ctx.stroke();
    // Tucked rounded thumb wrapping gently across palm
    ctx.fillStyle = '#d3a86b';
    ctx.beginPath();
    ctx.ellipse(6, -10, 10, 6.5, -0.22, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    // Crisp curled finger crease lines
    ctx.strokeStyle = 'rgba(38, 24, 12, 0.52)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(10, -4); ctx.lineTo(19, -4);
    ctx.moveTo(11, 3); ctx.lineTo(19, 3);
    ctx.moveTo(10, 9); ctx.lineTo(17, 9);
    ctx.stroke();
  }

  ctx.restore();
}

function getCuffCenter(x, y, rotDeg = 0, scale = 1.0) {
  const r = rotDeg * Math.PI / 180;
  return [x + Math.cos(r) * 26 * scale, y + Math.sin(r) * 26 * scale];
}


function _hexLuminance(hex) {
  const c = (hex || '#808080').replace('#', '');
  const r = parseInt(c.slice(0, 2), 16) || 128;
  const g = parseInt(c.slice(2, 4), 16) || 128;
  const b = parseInt(c.slice(4, 6), 16) || 128;
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}

function drawRoleDepthRim(geo) {
  // Dynamically traces the EXACT active torso contour (front / side / back / 3/4 turning / side-to-back)
  // AND adapts bevel/rim intensity to the character's actual palette luminance!
  const g = geo || { nlx: -56, nrx: 56, tlx: -116, trx: 116, lcpx: -140, lcpy: 12, rcpx: 140, rcpy: 12, blx: -118, bly: 126, brx: 118, bry: 126 };
  const stops = getTorsoStops();
  const lum = _hexLuminance(stops[2]);
  const isLight = lum > 0.72;
  const isDark = lum < 0.28;

  // Bottom hem rounded underside ambient occlusion shadow
  const hemAO = ctx.createLinearGradient(0, 108, 0, 168);
  hemAO.addColorStop(0, 'rgba(16, 18, 24, 0)');
  hemAO.addColorStop(1, isLight ? 'rgba(71, 85, 105, 0.10)' : 'rgba(43, 35, 32, 0.15)');
  ctx.fillStyle = hemAO;
  ctx.fillRect(-150, 108, 300, 62);

  // Subtle curved cloth folds centered inside the active contour
  const cxMid = (g.lcpx + g.rcpx) * 0.25;
  const fAlpha = isLight ? 0.18 : (isDark ? 0.44 : 0.30);
  drawFoldPair(g.lcpx * 0.76, 14, cxMid - 42, 24, cxMid - 14, 12, fAlpha, 4.0);
  drawFoldPair(g.rcpx * 0.76, 12, cxMid + 42, 24, cxMid + 14, 13, fAlpha, 4.0);

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Inner shadow bevel RIGHT inside the right black outline (gives rounded 3D cylinder thickness!)
  ctx.strokeStyle = isLight ? 'rgba(71, 85, 105, 0.12)' : 'rgba(43, 35, 32, 0.14)';
  ctx.lineWidth = 7.0;
  ctx.beginPath();
  ctx.moveTo(g.nrx - 3, -125);
  ctx.lineTo(g.trx - 5, -99);
  ctx.quadraticCurveTo(g.rcpx - 6, g.rcpy, g.brx - 5, g.bry - 4);
  ctx.stroke();

  if (TOON_ON()) {
    // Toon look: walang puting rim sa katawan (ang makapal na outline ay nasa torso path mismo)
  } else if (state.rim) {
    // Warm sunlit left inner rim line strictly following the live black outline
    const leftRim = isLight
      ? 'rgba(255, 255, 255, 0.90)'
      : isDark
        ? 'rgba(255, 246, 214, 0.58)'
        : 'rgba(255, 248, 212, 0.52)';
    // Cool bounce-light right inner rim line strictly following the live black outline
    const rightRim = isLight
      ? 'rgba(148, 163, 184, 0.40)'
      : isDark
        ? 'rgba(147, 197, 253, 0.38)'
        : 'rgba(182, 206, 224, 0.26)';

    ctx.strokeStyle = leftRim;
    ctx.lineWidth = 5.8;
    ctx.beginPath();
    ctx.moveTo(g.nlx + 2, -125);
    ctx.lineTo(g.tlx + 7, -99);
    ctx.quadraticCurveTo(g.lcpx + 9, g.lcpy, g.blx + 7, g.bly - 5);
    ctx.stroke();

    ctx.strokeStyle = rightRim;
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(g.nrx - 2, -125);
    ctx.lineTo(g.trx - 7, -99);
    ctx.quadraticCurveTo(g.rcpx - 9, g.rcpy, g.brx - 7, g.bry - 5);
    ctx.stroke();
  }
  ctx.restore();
}

function _drawCurvedBand(yTop, h, bow, fill, stroke, lineW = 4.0) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(-240, yTop);
  ctx.quadraticCurveTo(0, yTop + bow, 240, yTop - bow * 0.15);
  ctx.lineTo(240, yTop + h - bow * 0.15);
  ctx.quadraticCurveTo(0, yTop + h + bow, -240, yTop + h);
  ctx.closePath();
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineW;
    ctx.stroke();
  }
}

function drawRoleTorso(view = 'front', curveBow = 0, turnK = null) {
  // Dynamic cylindrical clothing rotation (matches Pedro reference videos!):
  // 0° Front -> shiftX=0, sx=1.00 | 45° 3/4 -> shiftX=+26, sx=0.93 | 90° Side -> shiftX=+52, sx=0.86
  // Front shirt designs (buttons, collar, scarf, ID lanyard, vest V-neck, pocket, buckle) stay
  // CLEARLY VISIBLE along the facing front edge of the torso instead of freezing at center or disappearing!
  const _isBack = (view === 'back');
  const _tk = _isBack ? 0 : (turnK !== null ? Math.max(0, Math.min(1, turnK)) : (view === 'side' ? 1 : 0));
  const _effView = _isBack ? 'back' : 'front';
  const _shiftX = _tk * 52;
  const _sx = 1 - _tk * 0.14;
  ctx.save();
  if (!_isBack && _tk > 0.001) {
    ctx.translate(_shiftX, 0);
    ctx.scale(_sx, 1);
  }
  const _origView = view;
  view = _effView;
  (() => {
  const yW = 48;
  // === 1. JEEPNEY DRIVER ===
  if (isDriver()) {
    const pg = ctx.createLinearGradient(-136, yW, 136, 166);
    pg.addColorStop(0.0, '#475569'); pg.addColorStop(0.55, '#334155'); pg.addColorStop(1.0, '#1e293b');
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.moveTo(-240, yW); ctx.quadraticCurveTo(0, yW + curveBow, 240, yW - curveBow * 0.15);
    ctx.lineTo(240, 170); ctx.lineTo(-240, 170); ctx.closePath(); ctx.fill();

    // Curved red & yellow racing chest stripe wrapping the cylinder
    _drawCurvedBand(-46, 22, curveBow * 0.65, '#dc2626', INK, 3.0);
    _drawCurvedBand(-28, 6, curveBow * 0.65, '#facc15', null);

    if (view === 'front') {
      ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = INK; ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.moveTo(-36, -124); ctx.lineTo(0, -72); ctx.lineTo(36, -124); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.moveTo(-24, -122); ctx.lineTo(0, -24); ctx.lineTo(24, -122); ctx.stroke();
      ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = INK; ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.roundRect(-18, -26, 36, 46, 5); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#2563eb'; ctx.fillRect(-14, -22, 28, 10);
      ctx.fillStyle = '#475569'; ctx.fillRect(-11, -7, 22, 18);
      drawFarmerTowel(-4, false);
    } else if (view === 'back') {
      ctx.fillStyle = '#f8fafc'; ctx.font = '900 32px system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('TODA', 0, 12);
      drawFarmerTowel(0, true);
    } else {
      drawFarmerTowel(10, false);
    }

    // Cast shadow under belt + curved leather belt
    _drawCurvedBand(yW + 8, 9, curveBow, 'rgba(12, 14, 20, 0.36)', null);
    const bg = ctx.createLinearGradient(-136, 0, 136, 0);
    bg.addColorStop(0, '#475569'); bg.addColorStop(0.5, '#1e293b'); bg.addColorStop(1, '#0f172a');
    _drawCurvedBand(yW - 14, 24, curveBow, bg, INK, 4.2);
    if (view === 'front') {
      ctx.fillStyle = '#cbd5e1'; ctx.strokeStyle = INK; ctx.lineWidth = 3.8;
      ctx.fillRect(-18, yW - 17 + curveBow * 0.45, 36, 30); ctx.strokeRect(-18, yW - 17 + curveBow * 0.45, 36, 30);
    }
    return;
  }

  // === 2. SITE ENGINEER ===
  if (isEngineer()) {
    const pg = ctx.createLinearGradient(-136, yW, 136, 166);
    pg.addColorStop(0.0, '#78716c'); pg.addColorStop(0.55, '#57534e'); pg.addColorStop(1.0, '#292524');
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.moveTo(-240, yW); ctx.quadraticCurveTo(0, yW + curveBow, 240, yW - curveBow * 0.15);
    ctx.lineTo(240, 170); ctx.lineTo(-240, 170); ctx.closePath(); ctx.fill();

    const vg = ctx.createLinearGradient(-136, -120, 136, yW);
    vg.addColorStop(0.0, '#fb923c'); vg.addColorStop(0.55, '#f97316'); vg.addColorStop(1.0, '#c2410c');
    ctx.fillStyle = vg; ctx.strokeStyle = INK; ctx.lineWidth = 4.2;
    if (view === 'front') {
      ctx.beginPath();
      ctx.moveTo(-240, -112); ctx.lineTo(-42, -128); ctx.lineTo(-12, -26);
      ctx.lineTo(12, -26); ctx.lineTo(42, -128); ctx.lineTo(240, -112);
      ctx.lineTo(240, yW - 8); ctx.quadraticCurveTo(0, yW - 8 + curveBow, -240, yW - 8); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(0, -28); ctx.lineTo(0, yW - 8 + curveBow * 0.5); ctx.stroke();
      ctx.fillStyle = '#facc15'; ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
      ctx.fillRect(46, -68, 9, 34); ctx.strokeRect(46, -68, 9, 34);
      ctx.fillStyle = '#ea580c'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
      ctx.fillRect(-86, -42, 46, 38); ctx.strokeRect(-86, -42, 46, 38);
      ctx.fillRect(36, -42, 46, 38); ctx.strokeRect(36, -42, 46, 38);
      ctx.fillStyle = '#f8fafc'; ctx.fillRect(-80, -36, 34, 20);
    } else {
      ctx.beginPath();
      ctx.moveTo(-240, -128); ctx.lineTo(240, -128);
      ctx.lineTo(240, yW - 8); ctx.quadraticCurveTo(0, yW - 8 + curveBow, -240, yW - 8); ctx.closePath();
      ctx.fill(); ctx.stroke();
      if (view === 'back') {
        ctx.fillStyle = '#0f172a'; ctx.font = '900 28px system-ui, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('ENG.', 0, -26);
      }
    }

    // Curved glowing neon-lime / silver reflective vest strip
    _drawCurvedBand(2, 16, curveBow * 0.72, '#e2e8f0', '#a3e635', 5.0);
    if (view === 'front' || view === 'back') {
      ctx.fillStyle = '#e2e8f0'; ctx.strokeStyle = '#a3e635'; ctx.lineWidth = 4.5;
      ctx.fillRect(-72, -122, 16, 130); ctx.strokeRect(-72, -122, 16, 130);
      ctx.fillRect(56, -122, 16, 130); ctx.strokeRect(56, -122, 16, 130);
    }

    // Cast shadow + curved heavy leather tool belt + brass buckle
    _drawCurvedBand(yW + 16, 9, curveBow, 'rgba(12, 14, 20, 0.38)', null);
    const bg = ctx.createLinearGradient(-136, 0, 136, 0);
    bg.addColorStop(0, '#9a6539'); bg.addColorStop(0.5, '#6b4423'); bg.addColorStop(1, '#3d2512');
    _drawCurvedBand(yW - 10, 28, curveBow, bg, INK, 4.2);
    if (view === 'front') {
      ctx.fillStyle = '#facc15'; ctx.strokeStyle = INK; ctx.lineWidth = 3.8;
      ctx.fillRect(-20, yW - 13 + curveBow * 0.45, 40, 34); ctx.strokeRect(-20, yW - 13 + curveBow * 0.45, 40, 34);
      ctx.fillStyle = '#784820'; ctx.beginPath(); ctx.roundRect(54, yW - 2 + curveBow * 0.35, 54, 62, 10); ctx.fill(); ctx.stroke();
    }
    return;
  }

  // === 3. DOCTOR ===
  if (isDoctor()) {
    if (view === 'front') {
      ctx.fillStyle = '#0d9488'; ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(-48, -128); ctx.lineTo(48, -128); ctx.lineTo(28, 168); ctx.lineTo(-28, 168);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f1f5f9'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-48, -128); ctx.lineTo(-14, -46); ctx.lineTo(-42, -32); ctx.lineTo(-68, -96); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(48, -128); ctx.lineTo(14, -46); ctx.lineTo(42, -32); ctx.lineTo(68, -96); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#94a3b8';
      for (const by of [-16, 26, 70]) {
        ctx.beginPath(); ctx.arc(-44, by, 5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 2.8;
      ctx.fillRect(42, -48, 48, 52); ctx.strokeRect(42, -48, 48, 52);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(62, -32, 8, 22); ctx.fillRect(55, -25, 22, 8);
      ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 7.5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-48, -118); ctx.quadraticCurveTo(-56, -12, -26, 12); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(48, -118); ctx.quadraticCurveTo(56, -12, 26, 28); ctx.stroke();
      ctx.fillStyle = '#cbd5e1'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(26, 36, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#475569'; ctx.beginPath(); ctx.arc(26, 36, 7, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.strokeStyle = 'rgba(71,85,105,0.45)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, yW + 10); ctx.lineTo(0, 168); ctx.stroke();
      _drawCurvedBand(yW + 12, 7, curveBow, 'rgba(51, 65, 85, 0.20)', null);
      _drawCurvedBand(yW - 8, 22, curveBow, '#e2e8f0', INK, 3.5);
    }
    return;
  }

  // === 4. CHEF / KUSINERO ===
  if (isChef()) {
    if (view === 'front') {
      ctx.fillStyle = '#dc2626'; ctx.strokeStyle = INK; ctx.lineWidth = 3.8;
      ctx.beginPath(); ctx.moveTo(-54, -120); ctx.quadraticCurveTo(0, -82, 54, -120); ctx.lineTo(38, -94); ctx.quadraticCurveTo(0, -68, -38, -94); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-8, -88); ctx.lineTo(-22, -48); ctx.lineTo(-2, -44); ctx.lineTo(4, -84); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(71,85,105,0.45)'; ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.moveTo(-26, -72); ctx.lineTo(-26, yW); ctx.stroke();
      ctx.fillStyle = '#1e293b';
      for (const by of [-44, -16, 12]) {
        ctx.beginPath(); ctx.arc(-14, by, 5.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(24, by, 5.5, 0, Math.PI * 2); ctx.fill();
      }
    }
    const apY = yW - 6;
    ctx.fillStyle = '#1f2937';
    ctx.beginPath();
    ctx.moveTo(-240, apY); ctx.quadraticCurveTo(0, apY + curveBow, 240, apY - curveBow * 0.15);
    ctx.lineTo(240, 172); ctx.lineTo(-240, 172); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.clip();
    ctx.fillStyle = '#f8fafc';
    const sq = 22;
    for (let y = apY; y < 174; y += sq) {
      for (let x = -230; x < 230; x += sq) {
        if (((Math.floor((x + 148) / sq) + Math.floor((y - apY) / sq)) % 2) === 0) {
          ctx.fillRect(x, y, sq, sq);
        }
      }
    }
    ctx.restore();
    // Curved apron waist band + subtle drop shadow
    _drawCurvedBand(apY + 12, 8, curveBow, 'rgba(12, 14, 20, 0.34)', null);
    _drawCurvedBand(apY - 8, 22, curveBow, '#111827', INK, 4.0);
    return;
  }

  // === 5. FIREFIGHTER / BUMBERO ===
  if (isFirefighter()) {
    // Curved high-vis neon lime + silver reflective turnout coat stripes
    _drawCurvedBand(-12, 20, curveBow * 0.72, '#e2e8f0', '#bef264', 6.0);
    _drawCurvedBand(116, 20, curveBow * 0.90, '#e2e8f0', '#bef264', 6.0);

    if (view === 'front') {
      ctx.fillStyle = '#111827'; ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
      ctx.fillRect(-18, -118, 36, 170); ctx.strokeRect(-18, -118, 36, 170);
      ctx.fillStyle = '#facc15';
      for (const cy of [-68, -28, 12]) {
        ctx.fillRect(-12, cy, 24, 10);
      }
      ctx.fillStyle = '#dc2626'; ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(-58, -124); ctx.quadraticCurveTo(0, -96, 58, -124); ctx.lineTo(48, -104); ctx.quadraticCurveTo(0, -76, -48, -104); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (view === 'back') {
      ctx.fillStyle = '#facc15'; ctx.font = '900 32px system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('BFP', 0, -48);
    }

    _drawCurvedBand(yW + 14, 9, curveBow, 'rgba(0, 0, 0, 0.45)', null);
    const bg = ctx.createLinearGradient(-136, 0, 136, 0);
    bg.addColorStop(0, '#374151'); bg.addColorStop(0.5, '#111827'); bg.addColorStop(1, '#090d14');
    _drawCurvedBand(yW - 10, 26, curveBow, bg, INK, 4.2);
    if (view === 'front') {
      ctx.fillStyle = '#eab308'; ctx.strokeStyle = INK; ctx.lineWidth = 3.8;
      ctx.fillRect(-20, yW - 13 + curveBow * 0.45, 40, 32); ctx.strokeRect(-20, yW - 13 + curveBow * 0.45, 40, 32);
    }
    return;
  }

  // === 6. DELIVERY RIDER ===
  if (isRider()) {
    // Dark moto pants lower half
    ctx.fillStyle = '#1e293b';
    ctx.beginPath(); ctx.moveTo(-240, yW); ctx.quadraticCurveTo(0, yW + curveBow, 240, yW - curveBow * 0.15);
    ctx.lineTo(240, 170); ctx.lineTo(-240, 170); ctx.closePath(); ctx.fill();
    // Curved dark shoulder panel + reflective moto strip
    _drawCurvedBand(-126, 46, curveBow * 0.35, '#0f172a', INK, 3.0);
    _drawCurvedBand(-18, 14, curveBow * 0.72, '#e2e8f0', '#6ee7b7', 4.5);
    if (view === 'front') {
      // Center jacket zipper + ID badge
      ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.moveTo(0, -120); ctx.lineTo(0, yW - 4 + curveBow * 0.45); ctx.stroke();
      ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = INK; ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.roundRect(32, -62, 54, 24, 5); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#059669'; ctx.font = '900 11px system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('RIDER', 59, -46);
    } else if (view === 'back') {
      ctx.fillStyle = '#f8fafc'; ctx.font = '900 30px system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('EXPRESS', 0, -34);
    }
    _drawCurvedBand(yW + 10, 8, curveBow, 'rgba(0, 0, 0, 0.36)', null);
    _drawCurvedBand(yW - 10, 22, curveBow, '#0f172a', INK, 4.0);
    return;
  }

  // === 7. TEACHER / GURO ===
  if (isTeacher()) {
    // Dark brown/charcoal slacks lower half
    ctx.fillStyle = '#334155';
    ctx.beginPath(); ctx.moveTo(-240, yW); ctx.quadraticCurveTo(0, yW + curveBow, 240, yW - curveBow * 0.15);
    ctx.lineTo(240, 170); ctx.lineTo(-240, 170); ctx.closePath(); ctx.fill();
    if (view === 'front') {
      // Crisp collared polo placket + red lanyard ID + chest pocket with red pen
      ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = INK; ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.moveTo(-48, -124); ctx.lineTo(-10, -82); ctx.lineTo(0, -104); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(48, -124); ctx.lineTo(10, -82); ctx.lineTo(0, -104); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#e0f2fe'; ctx.fillRect(-10, -96, 20, yW + 84); ctx.strokeRect(-10, -96, 20, yW + 84);
      ctx.fillStyle = '#0369a1';
      for (const by of [-62, -26, 10]) { ctx.beginPath(); ctx.arc(0, by, 4, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = '#dc2626'; ctx.fillRect(46, -68, 7, 26); ctx.strokeRect(46, -68, 7, 26);
      ctx.fillStyle = '#bae6fd'; ctx.fillRect(34, -48, 48, 44); ctx.strokeRect(34, -48, 48, 44);
      // School ID lanyard
      ctx.strokeStyle = '#2563eb'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-26, -122); ctx.lineTo(-22, -24); ctx.lineTo(20, -122); ctx.stroke();
      ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = INK; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.roundRect(-38, -26, 32, 42, 4); ctx.fill(); ctx.stroke();
    }
    _drawCurvedBand(yW + 10, 8, curveBow, 'rgba(12, 14, 20, 0.30)', null);
    _drawCurvedBand(yW - 10, 22, curveBow, '#5c3d24', INK, 4.0);
    if (view === 'front') {
      ctx.fillStyle = '#eab308'; ctx.strokeStyle = INK; ctx.lineWidth = 3.4;
      ctx.fillRect(-16, yW - 13 + curveBow * 0.45, 32, 28); ctx.strokeRect(-16, yW - 13 + curveBow * 0.45, 32, 28);
    }
    return;
  }

  // === 8. BARISTA ===
  if (isBarista()) {
    // Warm brown full-bib canvas cafe apron over cream shirt
    if (view === 'front') {
      ctx.strokeStyle = '#451a03'; ctx.lineWidth = 10; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-54, -122); ctx.lineTo(-54, -42); ctx.moveTo(54, -122); ctx.lineTo(54, -42); ctx.stroke();
      const ag = ctx.createLinearGradient(-100, -50, 100, 166);
      ag.addColorStop(0.0, '#78350f'); ag.addColorStop(0.6, '#5c280b'); ag.addColorStop(1.0, '#3b1806');
      ctx.fillStyle = ag; ctx.strokeStyle = INK; ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(-78, -56); ctx.lineTo(78, -56); ctx.lineTo(118, 168); ctx.lineTo(-118, 168);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Apron pocket + tiny notepad
      ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = INK; ctx.lineWidth = 2.6;
      ctx.fillRect(14, -4, 34, 42); ctx.strokeRect(14, -4, 34, 42);
      ctx.fillStyle = '#451a03'; ctx.fillRect(-52, 8, 98, 48); ctx.strokeRect(-52, 8, 98, 48);
      // Coffee cup icon on bib
      ctx.fillStyle = '#fef3c7'; ctx.strokeStyle = INK; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.roundRect(-16, -40, 32, 24, 5); ctx.fill(); ctx.stroke();
    } else {
      ctx.fillStyle = '#292524';
      ctx.beginPath(); ctx.moveTo(-240, yW); ctx.quadraticCurveTo(0, yW + curveBow, 240, yW - curveBow * 0.15);
      ctx.lineTo(240, 170); ctx.lineTo(-240, 170); ctx.closePath(); ctx.fill();
      if (view === 'back') {
        ctx.fillStyle = '#fef3c7'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(0, yW); ctx.lineTo(-18, yW + 44); ctx.lineTo(-4, yW + 44); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, yW); ctx.lineTo(18, yW + 44); ctx.lineTo(4, yW + 44); ctx.closePath(); ctx.fill(); ctx.stroke();
      }
    }
    _drawCurvedBand(yW + 10, 7, curveBow, 'rgba(0, 0, 0, 0.30)', null);
    _drawCurvedBand(yW - 8, 18, curveBow, '#451a03', INK, 3.8);
    return;
  }

  // === 9. BARANGAY TANOD ===
  if (isTanod()) {
    ctx.fillStyle = '#1e293b';
    ctx.beginPath(); ctx.moveTo(-240, yW); ctx.quadraticCurveTo(0, yW + curveBow, 240, yW - curveBow * 0.15);
    ctx.lineTo(240, 170); ctx.lineTo(-240, 170); ctx.closePath(); ctx.fill();
    // Bright yellow safety vest stripe + green torso
    _drawCurvedBand(0, 18, curveBow * 0.72, '#facc15', INK, 3.5);
    if (view === 'front') {
      ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = INK; ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.moveTo(-40, -124); ctx.lineTo(0, -70); ctx.lineTo(40, -124); ctx.closePath(); ctx.fill(); ctx.stroke();
      // Gold star badge on chest
      ctx.fillStyle = '#facc15'; ctx.strokeStyle = '#713f12'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(-52, -52, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Walkie-talkie radio clip on right chest
      ctx.fillStyle = '#111827'; ctx.strokeStyle = INK; ctx.lineWidth = 2.8;
      ctx.fillRect(42, -74, 24, 42); ctx.strokeRect(42, -74, 24, 42);
      ctx.fillRect(56, -98, 6, 26); ctx.strokeRect(56, -98, 6, 26);
    } else if (view === 'back') {
      ctx.fillStyle = '#facc15'; ctx.font = '900 32px system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('TANOD', 0, -40);
    }
    _drawCurvedBand(yW + 10, 8, curveBow, 'rgba(0, 0, 0, 0.36)', null);
    _drawCurvedBand(yW - 10, 22, curveBow, '#0f172a', INK, 4.0);
    return;
  }

  // === 10. PINOY BARRIO CAST (11 Unique Outfits) ===
  if (isPinoyCast()) {
    const _drawBottom = (topC, botC) => {
      const pg = ctx.createLinearGradient(-136, yW, 136, 166);
      pg.addColorStop(0.0, topC); pg.addColorStop(1.0, botC);
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.moveTo(-240, yW); ctx.quadraticCurveTo(0, yW + curveBow, 240, yW - curveBow * 0.15);
      ctx.lineTo(240, 182); ctx.lineTo(-240, 182); ctx.closePath(); ctx.fill();
    };
    const _drawBelt = (col, buckleCol = '#e2e8f0', hasBuckle = true) => {
      _drawCurvedBand(yW + 10, 8, curveBow, 'rgba(12, 14, 20, 0.32)', null);
      _drawCurvedBand(yW - 10, 20, curveBow, col, INK, 3.8);
      if (hasBuckle && view === 'front') {
        ctx.fillStyle = buckleCol; ctx.strokeStyle = INK; ctx.lineWidth = 3.2;
        ctx.fillRect(-16, yW - 13 + curveBow * 0.45, 32, 24);
        ctx.strokeRect(-16, yW - 13 + curveBow * 0.45, 32, 24);
      }
    };

    const _rsp = getPinoySpec();
    if (_rsp) {
      _drawBottom(_rsp.bot[0], _rsp.bot[1]);
      if (_rsp.shirt === 'polo_stripe') {
        ctx.fillStyle = 'rgba(255,255,255,0.20)';
        for (let x = -112; x <= 112; x += 28) ctx.fillRect(x, -126, 9, yW + 126);
        if (view === 'front') {
          ctx.fillStyle = 'rgba(255,255,255,0.82)'; ctx.strokeStyle = INK; ctx.lineWidth = 2.8;
          ctx.beginPath(); ctx.moveTo(-38, -124); ctx.lineTo(0, -82); ctx.lineTo(38, -124); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = 'rgba(0,0,0,0.16)'; ctx.fillRect(34, -66, 38, 34); ctx.strokeRect(34, -66, 38, 34);
        }
      } else if (_rsp.shirt === 'plaid') {
        ctx.strokeStyle = 'rgba(0,0,0,0.24)'; ctx.lineWidth = 7;
        for (let x = -112; x <= 112; x += 34) { ctx.beginPath(); ctx.moveTo(x, -126); ctx.lineTo(x, yW); ctx.stroke(); }
        for (let y = -100; y <= yW - 10; y += 30) { ctx.beginPath(); ctx.moveTo(-240, y); ctx.quadraticCurveTo(0, y + curveBow * 0.55, 240, y); ctx.stroke(); }
        if (view === 'front') {
          ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.strokeStyle = INK; ctx.lineWidth = 2.6;
          ctx.fillRect(-82, -46, 42, 38); ctx.strokeRect(-82, -46, 42, 38);
        }
      } else if (_rsp.shirt === 'stripe_horiz') {
        for (let y = -102; y <= yW - 12; y += 26) _drawCurvedBand(y, 10, curveBow * 0.65, 'rgba(255,255,255,0.34)', null);
      } else if (_rsp.shirt === 'barong') {
        if (view === 'front') {
          ctx.fillStyle = 'rgba(255,250,235,0.72)'; ctx.strokeStyle = 'rgba(130,96,45,0.65)'; ctx.lineWidth = 2.4;
          ctx.beginPath(); ctx.roundRect(-30, -122, 60, 148, 6); ctx.fill(); ctx.stroke();
          for (const my of [-84, -52, -20, 12]) {
            ctx.fillStyle = '#a67c46';
            ctx.beginPath(); ctx.moveTo(0, my - 7); ctx.lineTo(10, my); ctx.lineTo(0, my + 7); ctx.lineTo(-10, my); ctx.closePath(); ctx.fill();
          }
        }
      } else if (_rsp.shirt === 'apron' && view === 'front') {
        ctx.fillStyle = '#f2efe9'; ctx.strokeStyle = INK; ctx.lineWidth = 3.0;
        ctx.beginPath(); ctx.roundRect(-58, -74, 116, 92, 10); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.roundRect(-88, 16, 176, 122, 16); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(0,0,0,0.06)'; ctx.beginPath(); ctx.roundRect(-40, 48, 80, 48, 8); ctx.fill(); ctx.stroke();
      } else if (_rsp.shirt === 'polka') {
        ctx.fillStyle = 'rgba(255,255,255,0.48)';
        for (let r = -98; r <= 24; r += 30) {
          for (let c = -104; c <= 104; c += 34) {
            ctx.beginPath(); ctx.arc(c + ((r / 30) % 2) * 14, r, 5.2, 0, Math.PI * 2); ctx.fill();
          }
        }
      } else if (_rsp.shirt === 'floral') {
        for (const [dx, dy] of [[-86,-82],[-54,-38],[-78,10],[82,-72],[58,-30],[78,16],[-18,-92],[28,-76]]) {
          ctx.fillStyle = 'rgba(255,255,255,0.58)'; ctx.beginPath(); ctx.arc(dx, dy, 6.5, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#e5c165'; ctx.beginPath(); ctx.arc(dx, dy, 2.6, 0, Math.PI * 2); ctx.fill();
        }
      } else if (_rsp.shirt === 'jersey' && (view === 'front' || view === 'back')) {
        _drawCurvedBand(-114, 9, curveBow * 0.6, 'rgba(255,255,255,0.75)', null);
        const jnum = String((Math.abs(_rsp.name.charCodeAt(0) * 7 + _rsp.name.length * 3) % 89) + 10);
        ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = INK; ctx.lineWidth = 4.0;
        ctx.font = '900 66px system-ui, sans-serif'; ctx.textAlign = 'center';
        ctx.strokeText(jnum, 0, -10); ctx.fillText(jnum, 0, -10);
      } else if (_rsp.shirt === 'sailor' && (view === 'front' || view === 'back')) {
        ctx.fillStyle = _rsp.bot[0]; ctx.strokeStyle = INK; ctx.lineWidth = 2.8;
        ctx.beginPath(); ctx.moveTo(-94, -124); ctx.lineTo(-38, -56); ctx.lineTo(0, -74); ctx.lineTo(38, -56); ctx.lineTo(94, -124); ctx.closePath(); ctx.fill(); ctx.stroke();
        if (view === 'front') {
          ctx.fillStyle = _rsp.acc; ctx.beginPath(); ctx.arc(0, -70, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
      } else if (_rsp.shirt === 'vest' && view === 'front') {
        ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.strokeStyle = INK; ctx.lineWidth = 2.8;
        ctx.beginPath(); ctx.moveTo(-110, -122); ctx.lineTo(-24, -122); ctx.lineTo(-8, yW); ctx.lineTo(-132, yW); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(110, -122); ctx.lineTo(24, -122); ctx.lineTo(8, yW); ctx.lineTo(132, yW); ctx.closePath(); ctx.fill(); ctx.stroke();
      } else if (_rsp.shirt === 'pinafore' && view === 'front') {
        ctx.fillStyle = '#f5f3ef'; ctx.strokeStyle = INK; ctx.lineWidth = 2.8;
        ctx.beginPath(); ctx.moveTo(-44, -124); ctx.quadraticCurveTo(0, -86, 44, -124); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = _rsp.acc;
        ctx.fillRect(-48, -124, 22, 68); ctx.strokeRect(-48, -124, 22, 68);
        ctx.fillRect(26, -124, 22, 68); ctx.strokeRect(26, -124, 22, 68);
        ctx.fillStyle = '#f3dfa2';
        ctx.beginPath(); ctx.arc(-37, -58, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(37, -58, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      } else if (_rsp.shirt === 'hoodie' && view === 'front') {
        ctx.fillStyle = 'rgba(0,0,0,0.16)'; ctx.strokeStyle = INK; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.roundRect(-52, -16, 104, 48, 12); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,0.68)'; ctx.lineWidth = 3.0;
        ctx.beginPath(); ctx.moveTo(-18, -118); ctx.lineTo(-18, -68); ctx.moveTo(18, -118); ctx.lineTo(18, -68); ctx.stroke();
      } else if (_rsp.shirt === 'croptop') {
        // Trendy Filipino Crop Top: natural midriff band + high-waist skirt/pants!
        const skinMid = _rsp.skin[1] || '#cb9f73';
        _drawCurvedBand(14, 38, curveBow * 0.6, skinMid, null);
        _drawCurvedBand(14, 4, curveBow * 0.6, 'rgba(0,0,0,0.16)', null);
        if (view === 'front') {
          ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.strokeStyle = INK; ctx.lineWidth = 2.6;
          ctx.beginPath(); ctx.moveTo(-42, -124); ctx.quadraticCurveTo(0, -82, 42, -124); ctx.closePath(); ctx.fill(); ctx.stroke();
          // Tiny belly button detail on midriff
          ctx.fillStyle = 'rgba(82, 46, 28, 0.45)';
          ctx.beginPath(); ctx.ellipse(0, 34, 3.2, 4.5, 0, 0, Math.PI * 2); ctx.fill();
        }
        _drawCurvedBand(yW + 2, 10, curveBow, _rsp.bot[0], INK, 2.4);
      } else if (_rsp.shirt === 'bistida') {
        // Classic Filipino Bistida sundress: matching bodice & flared skirt with waist ribbon + blossoms
        _drawBottom(_rsp.top[1], _rsp.top[3]);
        if (view === 'front') {
          ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
          ctx.beginPath(); ctx.moveTo(-48, -124); ctx.quadraticCurveTo(0, -78, 48, -124); ctx.closePath(); ctx.fill(); ctx.stroke();
          for (const [dx, dy] of [[-74,82],[-28,112],[34,88],[78,114],[0,68],[-54,-38],[54,-34]]) {
            ctx.fillStyle = 'rgba(255,255,255,0.72)'; ctx.beginPath(); ctx.arc(dx, dy, 6.2, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#f2c95f'; ctx.beginPath(); ctx.arc(dx, dy, 2.5, 0, Math.PI * 2); ctx.fill();
          }
          // Cute waist ribbon bow
          ctx.fillStyle = _rsp.acc; ctx.strokeStyle = INK; ctx.lineWidth = 2.6;
          ctx.beginPath(); ctx.ellipse(-18, yW - 2, 16, 9, -0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.ellipse(18, yW - 2, 16, 9, 0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.arc(0, yW - 2, 6.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
        _drawCurvedBand(144, 12, curveBow * 0.5, 'rgba(255,255,255,0.55)', null);
      } else if (_rsp.shirt === 'kimona') {
        // Modern Filipiniana Kimona blouse + woven patadyong skirt!
        ctx.fillStyle = 'rgba(255, 250, 240, 0.52)';
        ctx.fillRect(-240, -124, 480, yW + 124);
        // Checkered patadyong skirt weave
        ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 6;
        for (let x = -140; x <= 140; x += 28) { ctx.beginPath(); ctx.moveTo(x, yW); ctx.lineTo(x, 180); ctx.stroke(); }
        if (view === 'front') {
          ctx.fillStyle = _rsp.acc; ctx.strokeStyle = INK; ctx.lineWidth = 2.6;
          ctx.beginPath(); ctx.moveTo(-40, -122); ctx.lineTo(0, -76); ctx.lineTo(40, -122); ctx.stroke();
          // Small embroidered floral trim on chest
          ctx.fillStyle = 'rgba(255,255,255,0.85)';
          for (const ex of [-44, -22, 0, 22, 44]) {
            ctx.beginPath(); ctx.arc(ex, -42, 4.2, 0, Math.PI * 2); ctx.fill();
          }
        }
      } else if (_rsp.shirt === 'wrap_dress') {
        // Breezy tropical wrap dress with diagonal V-neck + waist tie
        _drawBottom(_rsp.top[1], _rsp.top[3]);
        if (view === 'front') {
          ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 4.0;
          ctx.beginPath(); ctx.moveTo(-42, -124); ctx.lineTo(28, yW - 4); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(42, -124); ctx.lineTo(-4, -44); ctx.stroke();
          ctx.fillStyle = _rsp.acc; ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
          ctx.beginPath(); ctx.ellipse(42, yW + 2, 16, 8, 0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(38, yW + 6); ctx.lineTo(52, yW + 38); ctx.stroke();
        }
      } else if (_rsp.shirt === 'overall') {
        // Cute denim/linen overall over crisp white tee
        ctx.fillStyle = '#faf8f4'; ctx.fillRect(-240, -126, 480, 174);
        ctx.fillStyle = _rsp.bot[0]; ctx.strokeStyle = INK; ctx.lineWidth = 2.8;
        if (view === 'front') {
          ctx.beginPath(); ctx.roundRect(-62, -62, 124, 114, 10); ctx.fill(); ctx.stroke();
          ctx.fillRect(-52, -124, 22, 66); ctx.strokeRect(-52, -124, 22, 66);
          ctx.fillRect(30, -124, 22, 66); ctx.strokeRect(30, -124, 22, 66);
          ctx.fillStyle = '#e8c468';
          ctx.beginPath(); ctx.arc(-41, -56, 6.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.arc(41, -56, 6.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 2.2;
          ctx.beginPath(); ctx.roundRect(-34, -34, 68, 42, 6); ctx.stroke();
        }
      } else if (_rsp.shirt === 'sando_open') {
        // Relaxed open overshirt layered over crisp white sando!
        if (view === 'front') {
          ctx.fillStyle = '#f9f8f5'; ctx.strokeStyle = INK; ctx.lineWidth = 2.8;
          ctx.beginPath(); ctx.roundRect(-42, -126, 84, yW + 126, 4); ctx.fill(); ctx.stroke();
          ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 2.4;
          ctx.beginPath(); ctx.moveTo(-42, -88); ctx.lineTo(-42, yW); ctx.moveTo(42, -88); ctx.lineTo(42, yW); ctx.stroke();
          ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
          ctx.fillRect(58, -56, 36, 34); ctx.strokeRect(58, -56, 36, 34);
        }
      } else if (_rsp.shirt === 'camisa' || _rsp.shirt === 'polo_barong') {
        // Classic Pinoy Camisa de Chino / Polo Barong with neat vertical placket
        if (view === 'front') {
          ctx.fillStyle = _rsp.shirt === 'polo_barong' ? 'rgba(255,252,240,0.65)' : 'rgba(255,255,255,0.32)';
          ctx.strokeStyle = _rsp.shirt === 'polo_barong' ? 'rgba(155,118,62,0.65)' : INK;
          ctx.lineWidth = 2.4;
          ctx.beginPath(); ctx.roundRect(-24, -122, 48, 128, 6); ctx.fill(); ctx.stroke();
          for (const by of [-94, -68, -42, -16]) {
            ctx.fillStyle = '#e6dec8'; ctx.beginPath(); ctx.arc(0, by, 4.0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          }
          if (_rsp.shirt === 'polo_barong') {
            ctx.fillStyle = '#b58d50';
            for (const my of [-80, -48]) {
              ctx.beginPath(); ctx.moveTo(-42, my - 6); ctx.lineTo(-32, my); ctx.lineTo(-42, my + 6); ctx.lineTo(-52, my); ctx.closePath(); ctx.fill();
              ctx.beginPath(); ctx.moveTo(42, my - 6); ctx.lineTo(52, my); ctx.lineTo(42, my + 6); ctx.lineTo(32, my); ctx.closePath(); ctx.fill();
            }
          }
        }
      } else if ((_rsp.shirt === 'henley' || _rsp.shirt === 'plain_collar' || _rsp.shirt === 'tunic') && view === 'front') {
        ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.strokeStyle = INK; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.moveTo(-34, -124); ctx.lineTo(0, -84); ctx.lineTo(34, -124); ctx.closePath(); ctx.fill(); ctx.stroke();
        for (const by of [-62, -32, -2]) {
          ctx.fillStyle = 'rgba(248,250,252,0.85)'; ctx.beginPath(); ctx.arc(0, by, 4.0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
      }
      // Subtle pleated skirt lines for skirted roster characters
      if ((_rsp.shape === 'skirt' || _rsp.shape === 'skirt_round') && (view === 'front' || view === 'back')) {
        ctx.strokeStyle = 'rgba(0,0,0,0.22)'; ctx.lineWidth = 2.5;
        for (const px of [-58, -24, 24, 58]) {
          ctx.beginPath(); ctx.moveTo(px * 0.72, yW + 14); ctx.lineTo(px * 1.15, 166); ctx.stroke();
        }
      }
      _drawBelt(_rsp.belt[0], '#d4c9b8', _rsp.shape === 'oblong' || _rsp.shape === 'taper');
      return;
    }
    const _rspC = getPinoySpec();
    if (_rspC) {
      if (_rspC.cheek === 'blush' || _rspC.cheek === 'blush_soft') {
        ctx.fillStyle = _rspC.cheek === 'blush' ? 'rgba(235, 132, 158, 0.40)' : 'rgba(225, 140, 148, 0.28)';
        ctx.beginPath(); ctx.ellipse(_fx - 52, 22, 16, 10, 0, 0, Math.PI * 2); ctx.fill();
        if (!isSide) { ctx.beginPath(); ctx.ellipse(_fx + 52, 22, 16, 10, 0, 0, Math.PI * 2); ctx.fill(); }
      } else if (_rspC.cheek === 'age_lines') {
        ctx.strokeStyle = 'rgba(102, 72, 52, 0.40)'; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(_fx - 26, -34); ctx.quadraticCurveTo(_fx, -40, _fx + 26, -34); ctx.stroke();
        for (const s of [-1, 1]) {
          if (isSide && s === -1) continue;
          ctx.beginPath(); ctx.moveTo(_fx + s * 52, -4); ctx.lineTo(_fx + s * 62, -8); ctx.moveTo(_fx + s * 52, 4); ctx.lineTo(_fx + s * 61, 8); ctx.stroke();
        }
      } else if (_rspC.cheek === 'mole_cheek') {
        ctx.fillStyle = '#292524'; ctx.beginPath(); ctx.arc(_fx + 32, 34, 3.0, 0, Math.PI * 2); ctx.fill();
      } else if (_rspC.cheek === 'mole_eye') {
        ctx.fillStyle = '#292524'; ctx.beginPath(); ctx.arc(_fx - 28, 12, 2.5, 0, Math.PI * 2); ctx.fill();
      } else if (_rspC.cheek === 'bandaid') {
        ctx.save(); ctx.translate(_fx + 44, 22); ctx.rotate(-0.25);
        ctx.fillStyle = '#e8d49c'; ctx.strokeStyle = '#7c5d2f'; ctx.lineWidth = 2.0;
        ctx.beginPath(); ctx.roundRect(-16, -7, 32, 14, 5); ctx.fill(); ctx.stroke();
        ctx.restore();
      } else if (_rspC.cheek === 'freckles') {
        ctx.fillStyle = 'rgba(145, 92, 58, 0.48)';
        for (const [fx, fy] of [[-46,16],[-36,20],[-52,22],[46,16],[36,20],[52,22]]) {
          ctx.beginPath(); ctx.arc(_fx + fx, fy, 2.2, 0, Math.PI * 2); ctx.fill();
        }
      }
      if (_rspC.fh === 'stubble') {
        ctx.fillStyle = 'rgba(38, 40, 46, 0.36)';
        for (const [dx, dy] of [[-48,46],[-32,58],[-14,68],[8,68],[28,60],[44,48],[-22,52],[0,58],[22,52]]) {
          ctx.beginPath(); ctx.arc(_fx + dx, dy, 2.1, 0, Math.PI * 2); ctx.fill();
        }
      }
    } else if (isKanor()) {
      // Mang Kanor: Vertical sky-blue polo stripes + open collar + chest pocket + khaki pants
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      for (let x = -110; x <= 110; x += 28) {
        ctx.fillRect(x, -124, 9, yW + 124);
      }
      _drawBottom('#78716c', '#44403c');
      if (view === 'front') {
        ctx.fillStyle = '#e0f2fe'; ctx.strokeStyle = INK; ctx.lineWidth = 3.2;
        ctx.beginPath(); ctx.moveTo(-42, -126); ctx.lineTo(0, -76); ctx.lineTo(42, -126); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#0369a1';
        ctx.beginPath(); ctx.moveTo(-22, -124); ctx.lineTo(0, -86); ctx.lineTo(22, -124); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#0284c7'; ctx.strokeStyle = INK; ctx.lineWidth = 2.8;
        ctx.fillRect(36, -68, 42, 36); ctx.strokeRect(36, -68, 42, 36);
        for (const by of [-52, -16, 18]) {
          ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.arc(0, by, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
      }
      _drawBelt('#451a03', '#fbbf24');
    } else if (isBerto()) {
      // Mang Berto: Orange plaid flannel check + carpenter tool pocket with pencil + jeans
      ctx.strokeStyle = 'rgba(124, 45, 18, 0.42)'; ctx.lineWidth = 7;
      for (let x = -112; x <= 112; x += 34) {
        ctx.beginPath(); ctx.moveTo(x, -124); ctx.lineTo(x, yW); ctx.stroke();
      }
      for (let y = -100; y <= yW - 10; y += 30) {
        ctx.beginPath(); ctx.moveTo(-240, y); ctx.quadraticCurveTo(0, y + curveBow * 0.55, 240, y); ctx.stroke();
      }
      _drawBottom('#334155', '#1e293b');
      if (view === 'front') {
        ctx.fillStyle = '#9a3412'; ctx.strokeStyle = INK; ctx.lineWidth = 3.0;
        ctx.fillRect(-84, -44, 46, 40); ctx.strokeRect(-84, -44, 46, 40);
        // Carpenter pencil tucked into pocket
        ctx.fillStyle = '#facc15'; ctx.fillRect(-72, -62, 8, 22); ctx.strokeRect(-72, -62, 8, 22);
        ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.moveTo(-42, -124); ctx.lineTo(0, -82); ctx.lineTo(42, -124); ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      _drawBelt('#292524', '#d97706');
    } else if (isCarding()) {
      // Mang Carding: Navy & white horizontal fisherman stripes + dark shorts
      for (let y = -106; y <= yW - 12; y += 26) {
        _drawCurvedBand(y, 12, curveBow * 0.65, '#f8fafc', null);
      }
      _drawBottom('#1e293b', '#0f172a');
      if (view === 'front') {
        ctx.fillStyle = '#0f172a'; ctx.strokeStyle = INK; ctx.lineWidth = 3.2;
        ctx.beginPath(); ctx.moveTo(-34, -126); ctx.lineTo(0, -86); ctx.lineTo(34, -126); ctx.closePath(); ctx.fill(); ctx.stroke();
        // Rope lanyard knot
        ctx.strokeStyle = '#fde68a'; ctx.lineWidth = 4.0;
        ctx.beginPath(); ctx.moveTo(-16, -122); ctx.lineTo(0, -56); ctx.lineTo(16, -122); ctx.stroke();
        ctx.fillStyle = '#d97706'; ctx.beginPath(); ctx.arc(0, -56, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      _drawBelt('#991b1b', '#e2e8f0', false);
    } else if (isNena()) {
      // Aling Nena: Floral pink duster + crisp white sari-sari apron with barya pocket
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      const dots = [[-96,-88],[-64,-42],[-88,8],[92,-76],[66,-34],[88,16],[-24,-96],[34,-82]];
      for (const [dx, dy] of dots) {
        ctx.beginPath(); ctx.arc(dx, dy, 7.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(dx, dy, 3.0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      }
      if (view === 'front') {
        // White apron bib + waist skirt
        ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = INK; ctx.lineWidth = 3.4;
        ctx.beginPath(); ctx.roundRect(-62, -76, 124, 96, 10); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.roundRect(-94, 16, 188, 124, 18); ctx.fill(); ctx.stroke();
        // Barya coin pocket
        ctx.fillStyle = '#fce7f3'; ctx.beginPath(); ctx.roundRect(-42, 46, 84, 52, 8); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#ec4899'; ctx.lineWidth = 3.0;
        ctx.beginPath(); ctx.moveTo(-36, 56); ctx.lineTo(36, 56); ctx.stroke();
      } else if (view === 'back') {
        // Tied apron bow in back
        ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = INK; ctx.lineWidth = 3.2;
        ctx.beginPath(); ctx.ellipse(-24, yW - 2, 22, 12, -0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(24, yW - 2, 22, 12, 0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, yW - 2, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      _drawBelt('#f8fafc', '#ec4899', false);
    } else if (isRosa()) {
      // Aling Rosa: Polka-dot yellow blouse + woven palengke belt bag
      ctx.fillStyle = 'rgba(255,255,255,0.68)';
      for (let r = -98; r <= 24; r += 30) {
        for (let c = -104; c <= 104; c += 34) {
          ctx.beginPath(); ctx.arc(c + ((r / 30) % 2) * 14, r, 5.5, 0, Math.PI * 2); ctx.fill();
        }
      }
      _drawBottom('#0f766e', '#115e59');
      if (view === 'front') {
        ctx.fillStyle = '#fef9c3'; ctx.strokeStyle = INK; ctx.lineWidth = 3.2;
        ctx.beginPath(); ctx.moveTo(-54, -124); ctx.quadraticCurveTo(0, -76, 54, -124); ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      _drawBelt('#991b1b', '#facc15', false);
      if (view === 'front') {
        // Woven market pouch (sukbit/belt bag)
        ctx.fillStyle = '#b45309'; ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.roundRect(-48, yW - 6, 96, 42, 12); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.moveTo(-36, yW + 10); ctx.lineTo(36, yW + 10); ctx.stroke();
      }
    } else if (isLolo()) {
      // Lolo Poldo: Cream Barong Tagalog with vertical embroidered callado panel
      _drawBottom('#3f3f46', '#18181b');
      if (view === 'front') {
        ctx.fillStyle = '#fefce8'; ctx.strokeStyle = '#b45309'; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.roundRect(-34, -122, 68, 152, 6); ctx.fill(); ctx.stroke();
        // Embroidery diamond motifs
        ctx.fillStyle = '#d97706';
        for (const my of [-86, -54, -22, 10]) {
          ctx.beginPath(); ctx.moveTo(0, my - 9); ctx.lineTo(12, my); ctx.lineTo(0, my + 9); ctx.lineTo(-12, my); ctx.closePath(); ctx.fill();
        }
        ctx.strokeStyle = INK; ctx.lineWidth = 3.0;
        ctx.beginPath(); ctx.moveTo(-40, -124); ctx.lineTo(0, -90); ctx.lineTo(40, -124); ctx.stroke();
      }
      _drawBelt('#451a03', '#d97706');
    } else if (isLola()) {
      // Lola Ising: Lavender blouse with embroidered white lace pañuelo collar + pearl beads
      _drawBottom('#581c87', '#3b0764');
      if (view === 'front' || view === 'back') {
        ctx.fillStyle = '#faf5ff'; ctx.strokeStyle = INK; ctx.lineWidth = 3.0;
        ctx.beginPath();
        ctx.moveTo(-98, -124); ctx.quadraticCurveTo(-50, -68, 0, -60);
        ctx.quadraticCurveTo(50, -68, 98, -124);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        if (view === 'front') {
          ctx.fillStyle = '#fef08a'; ctx.strokeStyle = '#a16207'; ctx.lineWidth = 1.8;
          for (const px of [-36, -24, -12, 0, 12, 24, 36]) {
            const py = -88 + Math.abs(px) * -0.45 + 16;
            ctx.beginPath(); ctx.arc(px, py, 5.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          }
        }
      }
      _drawBelt('#6b21a8', '#e9d5ff', false);
    } else if (isKuya()) {
      // Kuya Jun: Teal basketball jersey #07 with white trim
      _drawBottom('#0f172a', '#020617');
      _drawCurvedBand(-114, 10, curveBow * 0.6, '#f8fafc', null);
      if (view === 'front' || view === 'back') {
        ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = INK; ctx.lineWidth = 4.5;
        ctx.font = '900 72px system-ui, sans-serif'; ctx.textAlign = 'center';
        ctx.strokeText('07', 0, -10);
        ctx.fillText('07', 0, -10);
      }
      _drawBelt('#f8fafc', '#0f766e', false);
    } else if (isAte()) {
      // Ate May: Crisp white & navy sailor-collar blouse + red ribbon tie
      _drawBottom('#1e3a8a', '#172554');
      if (view === 'front' || view === 'back') {
        ctx.fillStyle = '#1e3a8a'; ctx.strokeStyle = INK; ctx.lineWidth = 3.2;
        ctx.beginPath(); ctx.moveTo(-102, -124); ctx.lineTo(-42, -52); ctx.lineTo(0, -72);
        ctx.lineTo(42, -52); ctx.lineTo(102, -124); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 3.0;
        ctx.beginPath(); ctx.moveTo(-88, -122); ctx.lineTo(-38, -62); ctx.lineTo(0, -80); ctx.lineTo(38, -62); ctx.lineTo(88, -122); ctx.stroke();
        if (view === 'front') {
          // Red sailor ribbon bow
          ctx.fillStyle = '#ef4444'; ctx.strokeStyle = INK; ctx.lineWidth = 3.0;
          ctx.beginPath(); ctx.moveTo(0, -74); ctx.lineTo(-26, -42); ctx.lineTo(-10, -40); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(0, -74); ctx.lineTo(26, -42); ctx.lineTo(10, -40); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.arc(0, -70, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
      }
      if (view === 'front' || view === 'back') {
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.35)'; ctx.lineWidth = 2.8;
        for (const px of [-62, -26, 26, 62]) {
          ctx.beginPath(); ctx.moveTo(px * 0.72, yW + 14); ctx.lineTo(px * 1.15, 166); ctx.stroke();
        }
      }
      _drawBelt('#1e40af', '#f8fafc', false);
    } else if (isTotoy()) {
      // Totoy: Sporty red-blue diagonal stripe tee + yellow star badge + denim shorts
      ctx.save();
      ctx.beginPath(); ctx.rect(-240, -126, 480, yW + 126); ctx.clip();
      ctx.fillStyle = '#2563eb';
      ctx.beginPath(); ctx.moveTo(-240, -10); ctx.lineTo(240, -126); ctx.lineTo(240, -62); ctx.lineTo(-240, 52); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath(); ctx.moveTo(-240, -22); ctx.lineTo(240, -138); ctx.lineTo(240, -126); ctx.lineTo(-240, -10); ctx.closePath(); ctx.fill();
      ctx.restore();
      _drawBottom('#1d4ed8', '#1e3a8a');
      if (view === 'front') {
        ctx.fillStyle = '#facc15'; ctx.strokeStyle = INK; ctx.lineWidth = 2.8;
        ctx.beginPath();
        for (let i = 0; i < 5; i++) {
          const a = -Math.PI / 2 + i * Math.PI * 2 / 5;
          const b = a + Math.PI / 5;
          const r1 = 20, r2 = 8;
          if (i === 0) ctx.moveTo(46 + Math.cos(a) * r1, -34 + Math.sin(a) * r1);
          else ctx.lineTo(46 + Math.cos(a) * r1, -34 + Math.sin(a) * r1);
          ctx.lineTo(46 + Math.cos(b) * r2, -34 + Math.sin(b) * r2);
        }
        ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      _drawBelt('#f8fafc', '#2563eb', false);
    } else if (isNeneng()) {
      // Neneng: Mint-green pinafore dress + white buttons + daisy flower + white hem
      _drawCurvedBand(142, 16, curveBow * 0.5, '#f8fafc', INK, 3.0);
      if (view === 'front') {
        ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = INK; ctx.lineWidth = 3.0;
        ctx.beginPath(); ctx.moveTo(-46, -124); ctx.quadraticCurveTo(0, -86, 46, -124); ctx.closePath(); ctx.fill(); ctx.stroke();
        // Pinafore straps + wooden buttons
        ctx.fillStyle = '#10b981';
        ctx.fillRect(-52, -124, 24, 72); ctx.strokeRect(-52, -124, 24, 72);
        ctx.fillRect(28, -124, 24, 72); ctx.strokeRect(28, -124, 24, 72);
        ctx.fillStyle = '#fde68a';
        ctx.beginPath(); ctx.arc(-40, -56, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(40, -56, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Cute daisy flower on waist
        ctx.fillStyle = '#ffffff'; ctx.lineWidth = 2.0;
        for (let i = 0; i < 6; i++) {
          const a = i * Math.PI / 3;
          ctx.beginPath(); ctx.arc(Math.cos(a) * 10, 4 + Math.sin(a) * 10, 6.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
        ctx.fillStyle = '#facc15';
        ctx.beginPath(); ctx.arc(0, 4, 6.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      _drawBelt('#f8fafc', '#10b981', false);
    }
    return;
  }

  })();
  ctx.restore();
}
function drawChevronSleeve(x, y, rotDeg = 0, scale = 1.0, verticalPoint = true) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotDeg * Math.PI / 180);
  ctx.scale(scale, scale);

  // Compact, short open-shoulder sleeve cap (never rides up to the neck/bandana!)
  const g = ctx.createLinearGradient(0, -22, 0, 22);
  const _ts = getTorsoStops();
  g.addColorStop(0.0, _ts[0]);
  g.addColorStop(0.32, _ts[1]);
  g.addColorStop(0.72, _ts[2]);
  g.addColorStop(1.0, _ts[4]);

  // Shorter, slimmer sleeve body: shoulder base (-18) -> tapered cuff (24)
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-18, -20);
  ctx.lineTo(24, -18);
  ctx.lineTo(24, 18);
  ctx.lineTo(-18, 20);
  ctx.quadraticCurveTo(-24, 0, -18, -20);
  ctx.closePath();
  ctx.fill();

  // Thin crisp outer side strokes (leaves shoulder end gently open/blended!)
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4.4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-17, -20); ctx.lineTo(24, -18);
  ctx.moveTo(-17, 20); ctx.lineTo(24, 18);
  ctx.stroke();

  // Subtle rim highlight along top side
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-17, -19); ctx.lineTo(22, -16.5); ctx.lineTo(22, 16.5); ctx.lineTo(-17, 19);
  ctx.closePath();
  ctx.clip();
  ctx.strokeStyle = 'rgba(255, 250, 220, 0.34)';
  ctx.lineWidth = 2.8;
  ctx.beginPath(); ctx.moveTo(-15, -14); ctx.lineTo(18, -13); ctx.stroke();

  if (isFarmer() || isCustomRole()) {
    // Clean rolled-up work-shirt cuff seam for Magsasaka (no military chevrons)
    ctx.strokeStyle = 'rgba(42, 22, 14, 0.45)';
    ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.moveTo(10, -18); ctx.quadraticCurveTo(15, 0, 10, 18); ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 226, 206, 0.34)';
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(6, -17); ctx.quadraticCurveTo(11, 0, 6, 17); ctx.stroke();
  } else {
    // Compact stacked chevrons fitted cleanly inside the short sleeve cap
    const col = isPNP() ? '#facc15' : '#f2ebd0';
    for (let i = 0; i < 3; i++) {
      const ox = -9 + i * 8.5;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 6.2;
      ctx.lineCap = 'butt';
      ctx.lineJoin = 'miter';
      ctx.beginPath();
      ctx.moveTo(ox + 6.5, -19); ctx.lineTo(ox - 4, 0); ctx.lineTo(ox + 6.5, 19);
      ctx.stroke();

      ctx.strokeStyle = col;
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.moveTo(ox + 6.5, -19); ctx.lineTo(ox - 4, 0); ctx.lineTo(ox + 6.5, 19);
      ctx.stroke();
    }
  }
  ctx.restore();

  // Compact oval cuff opening at bottom
  ctx.fillStyle = isPNP() ? '#233547' : isFarmer() ? '#42281e' : isDriver() ? '#1e4a69' : isEngineer() ? '#334155' : (isDoctor() || isChef()) ? '#cbd5e1' : isFirefighter() ? '#111827' : isRider() ? '#065f46' : isTeacher() ? '#0369a1' : isBarista() ? '#78350f' : isTanod() ? '#166534' : '#7a8261';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.ellipse(24, 0, 6.8, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

// Draws the chevron sleeve FIRST, then launches the stick arm straight out of the EXACT center of the dark cuff ellipse!
function drawSleeveArm(sx, sy, rotDeg, scale, verticalPoint, midPt, handPt, armWidth, rimSide, gloveFn) {
  const _tw = getBodyCfg().torsoW;
  const _sx = sx * _tw;
  const _dx = _sx - sx;
  const _mid = midPt ? [midPt[0] + _dx * 0.68, midPt[1]] : midPt;
  const _hand = handPt ? [handPt[0] + _dx * 0.42, handPt[1]] : handPt;
  const _isFrontArm = Math.abs(sx) >= 80;
  const _showSleeve = !!state.frontSleeves; // Sleek bare stick arms on ALL views & ALL characters by default!
  if (_showSleeve) {
    const [cx, cy] = getCuffCenter(_sx, sy, rotDeg, scale);
    drawChevronSleeve(_sx, sy, rotDeg, scale, verticalPoint);
    drawLimb([[cx, cy], _mid, _hand], armWidth, true, rimSide);
  } else if (_isFrontArm) {
    // Attach bare front stick arms directly onto the outer dark torso outline (y ≈ -40 -> x ≈ ±126 * torsoW)
    const _edgeX = Math.sign(sx) * 126 * _tw;
    const _edgeY = sy - 10;
    const _outerMid = _mid ? [_mid[0] + Math.sign(sx) * 8 * _tw, _mid[1]] : _mid;
    const _outerHand = _hand ? [_hand[0] + Math.sign(sx) * 10 * _tw, _hand[1]] : _hand;
    drawLimb([[_edgeX, _edgeY], _outerMid, _outerHand], armWidth, true, rimSide);
    if (gloveFn) {
      ctx.save();
      ctx.translate(_dx * 0.42 + Math.sign(sx) * 10 * _tw, 0);
      gloveFn();
      ctx.restore();
    }
    return;
  } else {
    // Side / 3-4 / walk_side: clean bare curved stick arm straight from shoulder (no sleeve cap!)
    drawLimb([[_sx, sy], _mid, _hand], armWidth, true, rimSide);
  }
  if (gloveFn) {
    ctx.save();
    ctx.translate(_dx * 0.42, 0);
    gloveFn();
    ctx.restore();
  }
}

function drawGoggles(cx, cy, radius = 28, gap = 58) {
  for (const side of [-1, 1]) {
    const gx = cx + side * (gap * 0.5);
    // Dark rubber housing
    ctx.fillStyle = '#2b2f2c';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.ellipse(gx, cy, radius + 8, radius + 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Emerald radial glass lens
    const lg = ctx.createRadialGradient(gx - 6, cy - 8, 2, gx, cy, radius);
    lg.addColorStop(0, '#5ef0a1');
    lg.addColorStop(0.38, '#1fa660');
    lg.addColorStop(0.78, '#0c4729');
    lg.addColorStop(1, '#072415');
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.ellipse(gx, cy, radius, radius * 0.88, 0, 0, Math.PI * 2);
    ctx.fill();
    // Specular highlight dot
    if (!TOON_ON()) {
    ctx.fillStyle = 'rgba(255,255,255,0.82)';
    ctx.beginPath();
    ctx.ellipse(gx - 9, cy - 10, 7, 4.5, -0.4, 0, Math.PI * 2);
    ctx.fill();
    }
  }
}

function drawHeadAngle(hx, hy, tiltDeg, expr, angleDeg = 0) {
  // Smooth continuous head turn from 0° (Front) -> 45° (3/4) -> 90° (Side) -> 135° (3/4 Back) -> 180° (Back)
  const a = Math.max(0, Math.min(180, angleDeg));
  if (a >= 108) {
    const yaw = a >= 166 ? 0 : Math.max(0, 0.62 * (1 - (a - 108) / 58));
    drawBackHead(hx, hy, tiltDeg, yaw);
    return;
  }
  if (a <= 4) { drawHead(hx, hy, tiltDeg, expr, false); return; }
  if (a >= 82) { drawHead(hx, hy, tiltDeg, expr, true); return; }
  // Smooth 3/4 sphere turn: features lead toward the facing direction (eX -> +34 at 90°)
  const k = a / 90;
  ctx.save();
  ctx.translate(hx + k * 8, hy);
  ctx.rotate(tiltDeg * Math.PI / 180);
  const squeeze = 1 - Math.sin(k * Math.PI) * 0.04;
  ctx.scale(squeeze, 1);
  drawHead(0, 0, 0, expr, k >= 0.48);
  ctx.restore();
}


{{CHAR_LIPSYNC_BLOCK}}

function drawRosterHeadwear(sp, isSide = false, isBack = false, yaw = 0) {
  const yw = Math.max(0, Math.min(1, yaw || 0));
  const turnK = yw <= 0.10 ? 0 : Math.min(1, (yw - 0.10) / 0.90);
  const turnEase = (1 - Math.exp(-3.0 * turnK)) / (1 - Math.exp(-3.0));
  const hShift = isSide ? 12 : (isBack ? yw * 14 : 0);
  const shift = isSide ? 10 : (isBack ? yw * 12 : 0);

  // Dynamic back-of-head fill clipped to head oval so EVERY Pinoy character shows their OWN
  // hair color (sp.hcol) and angle-shifted cheek reveal on 3/4 back turns (NO skin gap at crown!)
  const drawBackClippedHair = (topY, faceDrop, backDrop, napeY, tuftAmp = 7) => {
    const tY = isBack ? -108 : topY; // Cover full back crown solidly when viewed from behind!
    const leftEdge = -118;
    const rightEdge = 118 - turnEase * 164;
    const midX = (leftEdge + rightEdge) * 0.5;
    const w = rightEdge - leftEdge;
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, 0, 111, 93, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = sp.hcol;
    ctx.beginPath();
    if (isBack) {
      // Hair covers the entire crown/forehead cap (y < -48), curving back below the temple to reveal the cheek!
      ctx.moveTo(leftEdge, -108);
      ctx.lineTo(118, -108);
      ctx.lineTo(118, -46);
      ctx.lineTo(rightEdge + turnEase * 16, -46);
      ctx.quadraticCurveTo(rightEdge + turnEase * 22, (-46 + faceDrop) * 0.45, rightEdge, faceDrop);
    } else {
      ctx.moveTo(leftEdge, tY);
      ctx.lineTo(rightEdge + turnEase * 16, tY);
      ctx.quadraticCurveTo(rightEdge + turnEase * 22, (tY + faceDrop) * 0.35, rightEdge, faceDrop);
    }
    ctx.quadraticCurveTo(rightEdge - w * 0.08, faceDrop + 14, rightEdge - w * 0.22, napeY - 6);
    ctx.quadraticCurveTo(rightEdge - w * 0.29, napeY + tuftAmp, midX + w * 0.16, napeY);
    ctx.quadraticCurveTo(midX + w * 0.06, napeY + tuftAmp + 2, midX, napeY + 2);
    ctx.quadraticCurveTo(midX - w * 0.07, napeY + tuftAmp + 2, midX - w * 0.18, napeY - 1);
    ctx.quadraticCurveTo(leftEdge + w * 0.28, napeY + tuftAmp - 1, leftEdge + w * 0.20, napeY - 6);
    ctx.quadraticCurveTo(leftEdge + w * 0.07, backDrop + 12, leftEdge, backDrop);
    ctx.closePath();
    ctx.fill();
    if (state.rim !== false) {
      ctx.strokeStyle = 'rgba(255,255,255,0.16)';
      ctx.lineWidth = 4.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(leftEdge + w * 0.22, -62);
      ctx.quadraticCurveTo(midX - w * 0.08, -76, midX + w * 0.16, -60);
      ctx.stroke();
    }
    ctx.restore();
  };

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.fillStyle = sp.hcol;
  ctx.strokeStyle = INK; ctx.lineWidth = 7.8;

  // 12 genuinely distinct hairstyles, all dynamic with angle (front / side / 3/4 back / full back)!
  if (sp.hair === 'bald_sides') {
    // Smooth bald dome with organic curved horseshoe fringe wrapping sides & nape only (shifts with yaw!)
    if (isBack) {
      ctx.save();
      ctx.beginPath(); ctx.ellipse(0, 0, 111, 93, 0, 0, Math.PI * 2); ctx.clip();
      const rightEdge = 116 - turnEase * 124;
      const midX = (-116 + rightEdge) * 0.5;
      ctx.fillStyle = sp.hcol; ctx.strokeStyle = INK; ctx.lineWidth = 5.5;
      ctx.beginPath();
      ctx.moveTo(-118, -28);
      ctx.bezierCurveTo(-84, 8, rightEdge - 36, 8, rightEdge, -28);
      ctx.quadraticCurveTo(rightEdge + 8, 22, rightEdge - 10, 56);
      ctx.quadraticCurveTo(midX, 82, -108, 56);
      ctx.quadraticCurveTo(-124, 22, -118, -28);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
    } else {
      for (const s of [-1, 1]) {
        if (isSide && s === 1) continue;
        ctx.beginPath();
        ctx.ellipse(isSide ? -96 : s * 98, -22, 22, 34, s * 0.22, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
      }
    }
  } else if (sp.hair === 'receding') {
    // High forehead hairline with subtle M-shaped temple notch + thinner lower nape fringe
    if (isBack) {
      ctx.save();
      ctx.beginPath(); ctx.ellipse(0, 0, 111, 93, 0, 0, Math.PI * 2); ctx.clip();
      const rightEdge = 116 - turnEase * 136;
      const midX = (-116 + rightEdge) * 0.5;
      ctx.fillStyle = sp.hcol; ctx.strokeStyle = INK; ctx.lineWidth = 5.0;
      ctx.beginPath();
      ctx.moveTo(-118, -56);
      ctx.quadraticCurveTo(midX, -22, rightEdge, -56);
      ctx.quadraticCurveTo(rightEdge + 10, 18, rightEdge - 12, 62);
      ctx.quadraticCurveTo(midX, 80, -106, 62);
      ctx.quadraticCurveTo(-126, 18, -118, -56);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
    } else {
      for (const s of [-1, 1]) {
        if (isSide && s === 1) continue;
        ctx.beginPath(); ctx.ellipse(isSide ? -94 : s * 96, -22, 20, 32, s * 0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      ctx.beginPath();
      if (isSide) {
        ctx.moveTo(-112, -48); ctx.quadraticCurveTo(-86, -124, 18, -112);
        ctx.quadraticCurveTo(-24, -84, -64, -56); ctx.closePath();
      } else {
        ctx.moveTo(-98, -62); ctx.quadraticCurveTo(-56, -122, 0, -114);
        ctx.quadraticCurveTo(56, -122, 98, -62);
        ctx.quadraticCurveTo(46, -86, 0, -68);
        ctx.quadraticCurveTo(-46, -86, -98, -62); ctx.closePath();
      }
      ctx.fill(); ctx.stroke();
    }
  } else if (sp.hair === 'bun' || sp.hair === 'low_bun') {
    const isLow = sp.hair === 'low_bun';
    const bx = isBack ? -yw * 58 : (isSide ? -92 : 0);
    const by = isLow ? (isBack ? 26 + yw * 8 : (isSide ? 18 : -44)) : (isBack ? -104 + yw * 10 : (isSide ? -96 : -136));
    const drawBun = () => {
      ctx.fillStyle = sp.hcol; ctx.strokeStyle = INK; ctx.lineWidth = 7.4;
      ctx.beginPath(); ctx.arc(bx, by, isLow ? 31 : 35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = sp.acc; ctx.lineWidth = 3.8;
      ctx.beginPath(); ctx.ellipse(bx, by + (isLow ? -18 : 22), 20, 8.5, isBack ? -yw * 0.25 : 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = sp.hcol; ctx.lineWidth = 7.8;
    };
    if (isBack) {
      if (isLow) {
        drawBackClippedHair(-108, 48, 56, 70, 5);
        drawBun();
      } else {
        drawBun();
        drawBackClippedHair(-108, 48, 56, 70, 5);
      }
    } else {
      if (isLow && !isSide) drawBun();
      ctx.beginPath();
      ctx.moveTo(-114, -24); ctx.quadraticCurveTo(-116, -126, 0, -128);
      ctx.quadraticCurveTo(116, -126, 114, -24);
      ctx.quadraticCurveTo(isSide ? -10 : 0, -52, -114, -24);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      if (!isLow || isSide) drawBun();
    }
  } else if (sp.hair === 'pigtails') {
    const drawPigtail = (px, py, sc, tilt) => {
      ctx.save(); ctx.translate(px, py); ctx.rotate(tilt); ctx.scale(sc, sc);
      ctx.fillStyle = sp.hcol; ctx.strokeStyle = INK; ctx.lineWidth = 7.2;
      ctx.beginPath(); ctx.ellipse(0, 0, 27, 42, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = sp.acc; ctx.lineWidth = 3.6;
      ctx.beginPath(); ctx.ellipse(-10, -24, 17, 9.5, 0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
    };
    if (isBack) {
      drawPigtail(116 - yw * 20, -28 + yw * 4, 1 - yw * 0.16, 0.28);
      drawBackClippedHair(-108, 50, 58, 72, 6);
      drawPigtail(-116 - yw * 6, -28, 1.0, -0.28);
    } else if (isSide) {
      drawPigtail(72, -32, 0.72, 0.22);
      ctx.fillStyle = sp.hcol; ctx.strokeStyle = INK; ctx.lineWidth = 7.8;
      ctx.beginPath(); ctx.moveTo(-114, -24); ctx.quadraticCurveTo(-114, -126, 0, -128); ctx.quadraticCurveTo(114, -126, 114, -24); ctx.quadraticCurveTo(10, -50, -114, -24); ctx.closePath(); ctx.fill(); ctx.stroke();
      drawPigtail(-102, -30, 1.0, -0.34);
    } else {
      drawPigtail(-122, -32, 1.0, 0.26);
      drawPigtail(122, -32, 1.0, -0.26);
      ctx.fillStyle = sp.hcol; ctx.strokeStyle = INK; ctx.lineWidth = 7.8;
      ctx.beginPath(); ctx.moveTo(-114, -24); ctx.quadraticCurveTo(-114, -126, 0, -128); ctx.quadraticCurveTo(114, -126, 114, -24); ctx.quadraticCurveTo(36, -54, 0, -40); ctx.quadraticCurveTo(-36, -54, -114, -24); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
  } else if (sp.hair === 'long_sleek') {
    // Flowing shoulder-length hair extending cleanly BELOW head oval in back & sides (seamless in back!)
    ctx.fillStyle = sp.hcol; ctx.strokeStyle = INK; ctx.lineWidth = 7.8;
    if (isBack) {
      const drRight = 114 - turnEase * 96;
      ctx.beginPath();
      ctx.moveTo(-114, -46);
      ctx.quadraticCurveTo(-124, 40, -108, 108);
      ctx.quadraticCurveTo((-108 + drRight) * 0.5, 124, drRight - 6, 108);
      ctx.quadraticCurveTo(drRight + 8, 40, drRight, -46);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      drawBackClippedHair(-108, 56, 76, 86, 4);
    } else {
      for (const s of [-1, 1]) {
        if (isSide && s === 1) continue;
        ctx.beginPath();
        const lx = isSide ? -114 : s * 90 - 22;
        ctx.roundRect(lx, -38, isSide ? 66 : 44, 122, 22);
        ctx.fill(); ctx.stroke();
      }
      ctx.fillStyle = sp.hcol; ctx.strokeStyle = INK; ctx.lineWidth = 7.8;
      ctx.beginPath(); ctx.moveTo(-114, -20); ctx.quadraticCurveTo(-116, -126, 0, -128); ctx.quadraticCurveTo(116, -126, 114, -20); ctx.quadraticCurveTo(0, -52, -114, -20); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
  } else if (sp.hair === 'bob') {
    // Rounded inward-curving bell bob framing jaw/nape (seamless in back!)
    ctx.fillStyle = sp.hcol; ctx.strokeStyle = INK; ctx.lineWidth = 7.8;
    if (isBack) {
      const brRight = 114 - turnEase * 100;
      ctx.beginPath();
      ctx.moveTo(-116, -46);
      ctx.quadraticCurveTo(-128, 16, -98, 62);
      ctx.quadraticCurveTo((-98 + brRight) * 0.5, 76, brRight - 14, 62);
      ctx.quadraticCurveTo(brRight + 12, 16, brRight, -46);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      drawBackClippedHair(-108, 52, 62, 74, 3);
    } else {
      for (const s of [-1, 1]) {
        if (isSide && s === 1) continue;
        ctx.beginPath();
        const bx0 = isSide ? -116 : s * 94 - 22;
        ctx.moveTo(bx0, -40);
        ctx.quadraticCurveTo(bx0 + (isSide ? -12 : s * 8), 16, bx0 + (isSide ? 10 : 12), 46);
        ctx.lineTo(bx0 + (isSide ? 64 : 38), 42);
        ctx.lineTo(bx0 + (isSide ? 60 : 40), -40);
        ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      ctx.fillStyle = sp.hcol; ctx.strokeStyle = INK; ctx.lineWidth = 7.8;
      ctx.beginPath(); ctx.moveTo(-114, -22); ctx.quadraticCurveTo(-116, -126, 0, -128); ctx.quadraticCurveTo(116, -126, 114, -22); ctx.quadraticCurveTo(0, -50, -114, -22); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
  } else if (sp.hair === 'wavy') {
    // Distinct soft S-wave layered locks (NO longer identical to curly, seamless in back!)
    ctx.fillStyle = sp.hcol; ctx.strokeStyle = INK; ctx.lineWidth = 7.6;
    if (isBack) {
      const wr = 114 - turnEase * 96;
      ctx.beginPath();
      ctx.moveTo(-112, -46);
      ctx.bezierCurveTo(-132, -4, -102, 24, -118, 62);
      ctx.quadraticCurveTo(-98, 92, -64, 82);
      ctx.quadraticCurveTo((-64 + wr) * 0.5, 96, wr - 18, 80);
      ctx.bezierCurveTo(wr + 10, 40, wr - 8, 4, wr, -46);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      drawBackClippedHair(-108, 54, 68, 82, 8);
    } else {
      for (const s of [-1, 1]) {
        if (isSide && s === 1) continue;
        ctx.beginPath();
        const wx = isSide ? -92 : s * 96;
        ctx.moveTo(wx - 16, -46);
        ctx.bezierCurveTo(wx - 34, -8, wx - 4, 24, wx - 22, 62);
        ctx.quadraticCurveTo(wx, 82, wx + 22, 62);
        ctx.bezierCurveTo(wx + 32, 24, wx + 18, -8, wx + 20, -46);
        ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      ctx.fillStyle = sp.hcol; ctx.strokeStyle = INK; ctx.lineWidth = 7.8;
      ctx.beginPath();
      ctx.moveTo(-116, -24);
      ctx.bezierCurveTo(-116, -112, -48, -138, 0, -124);
      ctx.bezierCurveTo(48, -138, 116, -112, 116, -24);
      ctx.quadraticCurveTo(38, -56, 0, -44);
      ctx.quadraticCurveTo(-38, -56, -116, -24);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
  } else if (sp.hair === 'curly') {
    // Tight bouncy curl cluster framing top & back (solid crown fill, zero skin gap!)
    if (isBack) {
      drawBackClippedHair(-108, 50, 62, 76, 10);
      const puffs = [
        [-96, -64, 34], [-58, -102, 38], [0, -114, 42],
        [58 - turnEase * 36, -100, 38], [94 - turnEase * 68, -58, 34],
        [-102, -4, 28], [-82, 42, 26], [-24, 62, 28], [32 - turnEase * 48, 56, 28]
      ];
      ctx.fillStyle = sp.hcol; ctx.strokeStyle = INK; ctx.lineWidth = 7.2;
      for (const [cx, cy, r] of puffs) {
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      // Solid inner fill pass so no dark outline rings clutter the middle of the curls!
      ctx.fillStyle = sp.hcol;
      for (const [cx, cy, r] of puffs) {
        ctx.beginPath(); ctx.arc(cx, cy, r - 3.5, 0, Math.PI * 2); ctx.fill();
      }
    } else {
      const puffs = [[-92, -62, 34], [-54, -102, 38], [0, -114, 40], [54, -102, 38], [92, -62, 34]];
      ctx.fillStyle = sp.hcol; ctx.strokeStyle = INK; ctx.lineWidth = 7.4;
      for (const [cx, cy, r] of puffs) {
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      ctx.beginPath(); ctx.moveTo(-112, -24); ctx.quadraticCurveTo(0, -58, 112, -24); ctx.quadraticCurveTo(0, -116, -112, -24); ctx.closePath(); ctx.fill();
    }
  } else if (sp.hair === 'spiky') {
    const spShift = isBack ? -yw * 14 : (isSide ? 14 : 0);
    ctx.fillStyle = sp.hcol; ctx.strokeStyle = INK; ctx.lineWidth = 7.8;
    ctx.beginPath();
    ctx.moveTo(-116, -24);
    ctx.quadraticCurveTo(-118, -108, -60 + spShift * 0.5, -138);
    ctx.lineTo(-28 + spShift * 0.6, -118);
    ctx.lineTo(0 + spShift * 0.7, -148);
    ctx.lineTo(28 + spShift * 0.6, -118);
    ctx.lineTo(62 + spShift * 0.5, -138);
    ctx.quadraticCurveTo(118, -108, 114, -24);
    ctx.quadraticCurveTo(0, -52, -116, -24);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    if (isBack) drawBackClippedHair(-108, 48, 56, 72, 12);
  } else if (sp.hair === 'parted') {
    // Classic side-parted hair with sweeping curve that shifts with angle
    const px = isBack ? -36 - yw * 24 : (isSide ? -12 : -36);
    if (isBack) {
      drawBackClippedHair(-108, 50, 58, 72, 6);
    } else {
      ctx.fillStyle = sp.hcol; ctx.strokeStyle = INK; ctx.lineWidth = 7.8;
      ctx.beginPath();
      ctx.moveTo(-114, -24);
      ctx.quadraticCurveTo(-114, -124, 0, -126);
      ctx.quadraticCurveTo(114, -124, 114, -24);
      ctx.quadraticCurveTo(0, -54, -114, -24);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.26)'; ctx.lineWidth = 3.6;
    ctx.beginPath(); ctx.moveTo(px, -118); ctx.quadraticCurveTo(px + 10, -88, px + 18, -56); ctx.stroke();
  } else {
    // short_neat: crisp rounded crop with gentle nape curve
    if (isBack) {
      drawBackClippedHair(-108, 50, 56, 70, 5);
    } else {
      ctx.fillStyle = sp.hcol; ctx.strokeStyle = INK; ctx.lineWidth = 7.8;
      ctx.beginPath();
      ctx.moveTo(-114, -24); ctx.quadraticCurveTo(-114, -124, 0, -126);
      ctx.quadraticCurveTo(114, -124, 114, -24); ctx.quadraticCurveTo(0, -54, -114, -24);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
  }

  // Headwear overlay (dynamic shift with angle!)
  if (sp.hat === 'buri' || sp.hat === 'salakot') {
    const isSal = sp.hat === 'salakot';
    ctx.fillStyle = isSal ? '#c8a96e' : '#dec07c';
    ctx.strokeStyle = INK; ctx.lineWidth = 8.0;
    ctx.beginPath(); ctx.ellipse(shift * 0.4, -46, isSal ? 162 : 148, 22, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath();
    if (isSal) {
      ctx.moveTo(-132, -48); ctx.lineTo(hShift * 0.4, -148); ctx.lineTo(132, -48);
    } else {
      ctx.moveTo(-84, -48); ctx.quadraticCurveTo(-82, -138, hShift * 0.3, -140); ctx.quadraticCurveTo(82, -138, 84, -48);
    }
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = sp.acc;
    ctx.beginPath(); ctx.roundRect(-84, -66, 168, 16, 5); ctx.fill(); ctx.stroke();
  } else if (sp.hat === 'bandana') {
    ctx.fillStyle = sp.acc; ctx.strokeStyle = INK; ctx.lineWidth = 8.0;
    ctx.beginPath(); ctx.moveTo(-114, -34); ctx.quadraticCurveTo(-110, -128, hShift * 0.3, -130); ctx.quadraticCurveTo(110, -128, 114, -34); ctx.quadraticCurveTo(0, -18, -114, -34); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.36)'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(-102, -52); ctx.quadraticCurveTo(0, -36, 102, -52); ctx.stroke();
  } else if (sp.hat === 'ballcap' || sp.hat === 'cap_back') {
    const rev = sp.hat === 'cap_back';
    ctx.fillStyle = sp.acc; ctx.strokeStyle = INK; ctx.lineWidth = 8.0;
    ctx.beginPath(); ctx.moveTo(-110, -40); ctx.quadraticCurveTo(-108, -132, hShift * 0.3, -134); ctx.quadraticCurveTo(108, -132, 110, -40); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath();
    if (isBack) {
      ctx.ellipse(rev ? -yw * 48 : yw * 56, -42, 60 - yw * 10, 14, rev ? -0.1 * yw : 0.12 * yw, 0, Math.PI * 2);
    } else if (rev) {
      ctx.ellipse(-70, -44, 38, 12, -0.18, 0, Math.PI * 2);
    } else {
      ctx.ellipse(isSide ? 86 : 58, -42, 48, 13, 0.14, 0, Math.PI * 2);
    }
    ctx.fill(); ctx.stroke();
  } else if (sp.hat === 'beanie') {
    ctx.fillStyle = sp.acc; ctx.strokeStyle = INK; ctx.lineWidth = 8.0;
    ctx.beginPath(); ctx.moveTo(-112, -38); ctx.quadraticCurveTo(-110, -142, hShift * 0.3, -146); ctx.quadraticCurveTo(110, -142, 112, -38); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(-116, -54, 232, 24, 10); ctx.fill(); ctx.stroke();
  } else if (sp.hat === 'bucket') {
    ctx.fillStyle = sp.acc; ctx.strokeStyle = INK; ctx.lineWidth = 7.8;
    ctx.beginPath(); ctx.ellipse(shift * 0.3, -44, 136, 20, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-90, -44); ctx.lineTo(-76, -124); ctx.quadraticCurveTo(hShift * 0.3, -138, 76, -124); ctx.lineTo(90, -44); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (sp.hat === 'headband') {
    ctx.fillStyle = sp.acc; ctx.strokeStyle = INK; ctx.lineWidth = 5.5;
    ctx.beginPath(); ctx.moveTo(-114, -52); ctx.quadraticCurveTo(0, -74, 114, -52); ctx.lineTo(112, -36); ctx.quadraticCurveTo(0, -56, -112, -36); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (sp.hat === 'clip' && !isBack) {
    ctx.fillStyle = sp.acc; ctx.strokeStyle = INK; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.roundRect(isSide ? -26 : 42, -54, 24, 9, 4); ctx.fill(); ctx.stroke();
  }

  // Glasses (clean subtle lenses!)
  if (sp.glasses && sp.glasses !== 'none' && !isBack) {
    const gx = isSide ? 34 : 0;
    ctx.strokeStyle = sp.glasses === 'reading' ? '#5c4033' : '#2d3138';
    ctx.lineWidth = 4.0;
    ctx.fillStyle = 'rgba(226, 232, 240, 0.22)';
    for (const s of [-1, 1]) {
      if (sp.glasses === 'square') {
        ctx.beginPath(); ctx.roundRect(gx + s * 28 - 20, -22, 40, 32, 6); ctx.fill(); ctx.stroke();
      } else if (sp.glasses === 'reading') {
        ctx.beginPath(); ctx.ellipse(gx + s * 28, -2, 20, 13, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      } else {
        ctx.beginPath(); ctx.arc(gx + s * 28, -5, 20, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
    }
    ctx.beginPath(); ctx.moveTo(gx - 8, -5); ctx.lineTo(gx + 8, -5); ctx.stroke();
  }
  ctx.restore();
}
function drawPinoyHeadwear(isSide = false, isBack = false, yaw = 0) {
  const _rsp = getPinoySpec();
  if (_rsp) { drawRosterHeadwear(_rsp, isSide, isBack, yaw); return; }
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const yw = Math.max(0, Math.min(1, yaw || 0));
  const turnK = yw <= 0.10 ? 0 : Math.min(1, (yw - 0.10) / 0.90);
  const turnEase = (1 - Math.exp(-3.0 * turnK)) / (1 - Math.exp(-3.0));
  const shift = isSide ? 10 : (isBack ? yw * 12 : 0);
  const fillCoreBackHair = (col, topY = -108, napeY = 72) => {
    if (!isBack) return;
    const tY = -108;
    const leftEdge = -118;
    const rightEdge = 118 - turnEase * 164;
    const midX = (leftEdge + rightEdge) * 0.5;
    const w = rightEdge - leftEdge;
    ctx.save();
    ctx.beginPath(); ctx.ellipse(0, 0, 111, 93, 0, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(leftEdge, -108);
    ctx.lineTo(118, -108);
    ctx.lineTo(118, -46);
    ctx.lineTo(rightEdge + turnEase * 16, -46);
    ctx.quadraticCurveTo(rightEdge + turnEase * 22, (-46 + 50) * 0.45, rightEdge, 50);
    ctx.quadraticCurveTo(rightEdge - w * 0.16, napeY - 4, midX, napeY + 2);
    ctx.quadraticCurveTo(leftEdge + w * 0.16, napeY - 4, leftEdge, 56);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  };

  if (isKanor()) {
    // Mang Kanor: bald dome with receding side hair & thick black mustache (NO hat!)
    ctx.fillStyle = '#1d1d22';
    ctx.strokeStyle = INK; ctx.lineWidth = 6.5;
    if (isBack) {
      ctx.save();
      ctx.beginPath(); ctx.ellipse(0, 0, 111, 93, 0, 0, Math.PI * 2); ctx.clip();
      const re = 114 - turnEase * 120;
      ctx.beginPath();
      ctx.moveTo(-116, -24); ctx.quadraticCurveTo((-116 + re) * 0.5, 16, re, -24);
      ctx.lineTo(re, 62); ctx.quadraticCurveTo((-116 + re) * 0.5, 86, -116, 60);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
    } else {
      for (const s of [-1, 1]) {
        if (isSide && s === 1) continue;
        ctx.beginPath();
        ctx.ellipse(isSide ? -96 : s * 96, -24, 24, 34, s * 0.25, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
      }
      // Mustache rendered dynamically with mouth/pitch in drawHead() for clean lip-sync!
    }
  } else if (isBerto()) {
    fillCoreBackHair('#27201a', -48, 68);
    // Mang Berto: Woven golden Buri straw hat (sumbrerong buri)
    const hg = ctx.createLinearGradient(-120, -150, 120, -35);
    hg.addColorStop(0, '#f8e1a0'); hg.addColorStop(0.55, '#dfb864'); hg.addColorStop(1, '#a98135');
    ctx.fillStyle = hg; ctx.strokeStyle = INK; ctx.lineWidth = 10.5;
    // Wide brim
    ctx.beginPath();
    ctx.ellipse(shift * 0.4, -46, 152, 24, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    // Rounded crown
    ctx.beginPath();
    ctx.moveTo(-88, -48);
    ctx.quadraticCurveTo(-84, -142, 0, -144);
    ctx.quadraticCurveTo(84, -142, 88, -48);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Dark woven ribbon band
    ctx.fillStyle = '#6d3b1a';
    ctx.beginPath();
    ctx.roundRect(-88, -68, 176, 18, 6);
    ctx.fill(); ctx.stroke();
  } else if (isCarding()) {
    fillCoreBackHair('#202226', -46, 66);
    // Mang Carding: Red fisherman bandana with back knot tails!
    const bg = ctx.createLinearGradient(-115, -135, 115, -30);
    bg.addColorStop(0, '#ef4444'); bg.addColorStop(0.55, '#dc2626'); bg.addColorStop(1, '#991b1b');
    ctx.fillStyle = bg; ctx.strokeStyle = INK; ctx.lineWidth = 10.5;
    ctx.beginPath();
    ctx.moveTo(-116, -34);
    ctx.quadraticCurveTo(-112, -130, 0, -132);
    ctx.quadraticCurveTo(112, -130, 116, -34);
    ctx.quadraticCurveTo(0, -18, -116, -34);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Folded white/cream stripe motif
    ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 4.0;
    ctx.beginPath(); ctx.moveTo(-104, -52); ctx.quadraticCurveTo(0, -36, 104, -52); ctx.stroke();
    if (isBack || isSide) {
      const kx = isBack ? -yw * 64 : -112;
      ctx.fillStyle = '#dc2626'; ctx.strokeStyle = INK; ctx.lineWidth = 5.5;
      ctx.beginPath(); ctx.ellipse(kx, -34, 16, 12, 0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(kx - 4, -26); ctx.lineTo(kx - 20, 16); ctx.lineTo(kx - 2, 10); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(kx + 4, -26); ctx.lineTo(kx + 22, 18); ctx.lineTo(kx + 4, 10); ctx.closePath();
      ctx.fill(); ctx.stroke();
    }
  } else if (isNena()) {
    fillCoreBackHair('#1b1a20', -52, 74);
    // Aling Nena: Dark hair + classic high neat bun (pusod) + pink hair tie!
    ctx.fillStyle = '#1b1a20'; ctx.strokeStyle = INK; ctx.lineWidth = 8.5;
    // Pusod bun
    const bx = isBack ? -yw * 58 : (isSide ? -88 : 0);
    const by = isBack ? -104 + yw * 10 : (isSide ? -98 : -138);
    ctx.beginPath(); ctx.arc(bx, by, 38, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Pink scrunchie ring
    ctx.fillStyle = '#ec4899'; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.ellipse(bx, by + 24, 24, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Hair cap
    ctx.fillStyle = '#1b1a20'; ctx.lineWidth = 10.5;
    ctx.beginPath();
    ctx.moveTo(-116, -24);
    ctx.quadraticCurveTo(-118, -128, 0, -130);
    ctx.quadraticCurveTo(118, -128, 116, -24);
    ctx.quadraticCurveTo(0, -48, -116, -24);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (isRosa()) {
    fillCoreBackHair('#1c1917', -52, 82);
    // Aling Rosa: Voluminous dark hair + bright red/gold headband!
    ctx.fillStyle = '#1c1917'; ctx.strokeStyle = INK; ctx.lineWidth = 8.5;
    ctx.beginPath();
    ctx.moveTo(-124, -10);
    ctx.quadraticCurveTo(-128, -132, 0, -136);
    ctx.quadraticCurveTo(128, -132, 124, -10);
    ctx.quadraticCurveTo(0, -52, -124, -10);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Bright red headband
    ctx.fillStyle = '#ef4444'; ctx.lineWidth = 6.0;
    ctx.beginPath();
    ctx.moveTo(-116, -54); ctx.quadraticCurveTo(0, -76, 116, -54);
    ctx.lineTo(114, -36); ctx.quadraticCurveTo(0, -56, -114, -36);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    if (!isBack) {
      ctx.fillStyle = '#fde047';
      ctx.beginPath(); ctx.arc(shift, -58, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
  } else if (isLolo()) {
    fillCoreBackHair('#d1d5db', -50, 70);
    // Lolo Poldo: Silver-gray hair (NO hat!) + round glasses!
    ctx.fillStyle = '#d1d5db'; ctx.strokeStyle = INK; ctx.lineWidth = 8.0;
    ctx.beginPath();
    ctx.moveTo(-114, -26);
    ctx.quadraticCurveTo(-114, -124, 0, -126);
    ctx.quadraticCurveTo(114, -124, 114, -26);
    ctx.quadraticCurveTo(0, -54, -114, -26);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    if (!isBack) {
      const gx = isSide ? 36 : 0;
      ctx.strokeStyle = '#92400e'; ctx.lineWidth = 4.2;
      ctx.fillStyle = 'rgba(224,242,254,0.28)';
      for (const s of [-1, 1]) {
        ctx.beginPath(); ctx.arc(gx + s * 28, -4, 21, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      ctx.beginPath(); ctx.moveTo(gx - 7, -4); ctx.lineTo(gx + 7, -4); ctx.stroke();
    }
  } else if (isLola()) {
    fillCoreBackHair('#e5e7eb', -52, 72);
    // Lola Ising: Silver-white hair + classic pusod bun + gold clip!
    ctx.fillStyle = '#e5e7eb'; ctx.strokeStyle = INK; ctx.lineWidth = 8.0;
    const bx = isBack ? -yw * 58 : (isSide ? -90 : 0);
    const by = isBack ? -102 + yw * 10 : (isSide ? -96 : -136);
    ctx.beginPath(); ctx.arc(bx, by, 34, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#e5e7eb';
    ctx.beginPath();
    ctx.moveTo(-114, -24);
    ctx.quadraticCurveTo(-116, -124, 0, -126);
    ctx.quadraticCurveTo(116, -124, 114, -24);
    ctx.quadraticCurveTo(0, -50, -114, -24);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Gold hairpin
    ctx.strokeStyle = '#d97706'; ctx.lineWidth = 5.0;
    ctx.beginPath(); ctx.moveTo(bx - 30, by + 10); ctx.lineTo(bx + 32, by - 12); ctx.stroke();
  } else if (isKuya()) {
    fillCoreBackHair('#18181b', -50, 74);
    // Kuya Jun: Messy stylish black hair (NO hat!)
    ctx.fillStyle = '#18181b'; ctx.strokeStyle = INK; ctx.lineWidth = 8.5;
    ctx.beginPath();
    ctx.moveTo(-116, -24);
    ctx.quadraticCurveTo(-118, -116, -50, -138);
    ctx.lineTo(-22, -124); ctx.lineTo(6, -144); ctx.lineTo(34, -124); ctx.lineTo(64, -138);
    ctx.quadraticCurveTo(118, -116, 116, -24);
    ctx.quadraticCurveTo(0, -52, -116, -24);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (isAte()) {
    // Ate May: Long sleek dark hair + red hair clip!
    ctx.fillStyle = '#18181b'; ctx.strokeStyle = INK; ctx.lineWidth = 8.5;
    if (isBack) {
      const drRight = 114 - turnEase * 96;
      ctx.beginPath();
      ctx.moveTo(-114, -46);
      ctx.quadraticCurveTo(-124, 42, -108, 112);
      ctx.quadraticCurveTo((-108 + drRight) * 0.5, 128, drRight - 6, 112);
      ctx.quadraticCurveTo(drRight + 8, 42, drRight, -46);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      fillCoreBackHair('#18181b', -52, 86);
    } else {
      for (const s of [-1, 1]) {
        if (isSide && s === 1) continue;
        ctx.beginPath();
        ctx.roundRect(isSide ? -114 : s * 88 - 24, -40, isSide ? 66 : 48, 118, 22);
        ctx.fill(); ctx.stroke();
      }
    }
    ctx.beginPath();
    ctx.moveTo(-116, -20);
    ctx.quadraticCurveTo(-118, -126, 0, -130);
    ctx.quadraticCurveTo(118, -126, 116, -20);
    ctx.quadraticCurveTo(0, -54, -116, -20);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    if (!isBack) {
      ctx.fillStyle = '#ef4444'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.roundRect(isSide ? -28 : 42, -52, 24, 9, 4); ctx.fill(); ctx.stroke();
    }
  } else if (isTotoy()) {
    fillCoreBackHair('#18181b', -50, 72);
    // Totoy (Kid Boy): spiky black hair + backwards blue cap!
    ctx.fillStyle = '#18181b'; ctx.strokeStyle = INK; ctx.lineWidth = 7.5;
    ctx.beginPath();
    ctx.moveTo(-112, -24); ctx.lineTo(-92, -62); ctx.lineTo(-68, -36);
    ctx.lineTo(68, -36); ctx.lineTo(92, -62); ctx.lineTo(112, -24);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Backwards blue ballcap
    const cg = ctx.createLinearGradient(-100, -135, 100, -40);
    cg.addColorStop(0, '#60a5fa'); cg.addColorStop(0.55, '#2563eb'); cg.addColorStop(1, '#1e3a8a');
    ctx.fillStyle = cg; ctx.lineWidth = 8.5;
    ctx.beginPath();
    ctx.moveTo(-110, -42);
    ctx.quadraticCurveTo(-108, -134, 0, -136);
    ctx.quadraticCurveTo(108, -134, 110, -42);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Backwards visor sticking out behind!
    ctx.fillStyle = '#1d4ed8';
    ctx.beginPath();
    if (isBack) {
      ctx.ellipse(-yw * 48, -44, 62 - yw * 10, 16, -0.1 * yw, 0, Math.PI * 2);
    } else if (isSide) {
      ctx.moveTo(-88, -50); ctx.lineTo(-148, -36); ctx.lineTo(-140, -24); ctx.lineTo(-88, -38);
    } else {
      ctx.ellipse(-74, -46, 38, 12, -0.2, 0, Math.PI * 2);
    }
    ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (isNeneng()) {
    // Neneng (Kid Girl): cute twin pigtails with pink ribbons!
    const drawNenePig = (px, py, sc, tilt) => {
      ctx.save(); ctx.translate(px, py); ctx.rotate(tilt); ctx.scale(sc, sc);
      ctx.fillStyle = '#18181b'; ctx.strokeStyle = INK; ctx.lineWidth = 7.5;
      ctx.beginPath(); ctx.ellipse(0, 0, 30, 44, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f472b6'; ctx.lineWidth = 4.0;
      ctx.beginPath(); ctx.ellipse(-10, -26, 18, 10, 0.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
    };
    if (isBack) {
      drawNenePig(124 - yw * 20, -34 + yw * 4, 1 - yw * 0.16, 0.28);
      fillCoreBackHair('#18181b', -52, 74);
      drawNenePig(-124 - yw * 6, -34, 1.0, -0.28);
    } else if (isSide) {
      drawNenePig(72, -34, 0.72, 0.22);
      drawNenePig(-106, -32, 1.0, -0.34);
    } else {
      drawNenePig(-124, -34, 1.0, 0.28);
      drawNenePig(124, -34, 1.0, -0.28);
    }
    // Cute bangs hair dome
    ctx.fillStyle = '#18181b'; ctx.strokeStyle = INK; ctx.lineWidth = 7.5;
    ctx.beginPath();
    ctx.moveTo(-114, -22);
    ctx.quadraticCurveTo(-116, -124, 0, -126);
    ctx.quadraticCurveTo(116, -124, 114, -22);
    ctx.quadraticCurveTo(40, -54, 0, -40);
    ctx.quadraticCurveTo(-40, -54, -114, -22);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}
function strokeAsymTorso(c, traceFn, color, thinW = 4.2, thickW = 20, offX = -10, offY = 6) {
  // Asymmetrical torso outer contour (matches reference bold left+bottom / thin right silhouette):
  // Shifted thick stroke stays tucked inside the right edge, creating bold left+bottom contour that tapers smoothly.
  // Automatically mirrors when flipped left via ctx.scale(-1, 1).
  c.save();
  c.translate(offX, offY);
  traceFn();
  c.strokeStyle = color;
  c.lineWidth = thickW;
  c.lineJoin = 'round';
  c.lineCap = 'round';
  c.stroke();
  c.restore();
  traceFn();
  c.fill();
  c.strokeStyle = color;
  c.lineWidth = thinW;
  c.lineJoin = 'round';
  c.lineCap = 'round';
  c.stroke();
}
function drawAsymHeadContour(c, cx, cy, rx, ry, color, minW = 2.6, maxW = 19.0, inset = 1.5, steps = 96) {
  // Asymmetrical tapered outer contour in local right-facing coordinates:
  // Back/left side (theta = PI) gets thick bold line; front/right side (theta = 0) tapers to very thin delicate line.
  // Automatically mirrors when the character is flipped left via ctx.scale(-1, 1).
  const outer = [];
  const inner = [];
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * Math.PI * 2;
    const ct = Math.cos(t);
    const st = Math.sin(t);
    const ex = cx + rx * ct;
    const ey = cy + ry * st;
    // True outward unit normal to the ellipse
    const dnx = ry * ct;
    const dny = rx * st;
    const nlen = Math.hypot(dnx, dny) || 1;
    const nx = dnx / nlen;
    const ny = dny / nlen;
    // Smooth taper: 0 at front-right (0 rad), 1 at back-left (PI rad)
    const back = (1 - ct) * 0.5;
    const w = minW + (maxW - minW) * Math.pow(back, 1.35);
    outer.push([ex + nx * w, ey + ny * w]);
    inner.push([ex - nx * inset, ey - ny * inset]);
  }
  c.save();
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(outer[0][0], outer[0][1]);
  for (let i = 1; i < outer.length; i++) c.lineTo(outer[i][0], outer[i][1]);
  c.closePath();
  c.moveTo(inner[inner.length - 1][0], inner[inner.length - 1][1]);
  for (let i = inner.length - 2; i >= 0; i--) c.lineTo(inner[i][0], inner[i][1]);
  c.closePath();
  c.fill('evenodd');
  c.restore();
}
function drawHead(hx, hy, tiltDeg, expr, isSide = false) {
  let _lBounceY = 0, _lShakeX = 0, _lTilt = 0;
  if (expr === 'laugh') {
    const _lt = performance.now() * 0.001;
    const _ls = state.laughStyle || 'belly';
    if (_ls === 'belly') {
      _lBounceY = -Math.abs(Math.sin(_lt * 10.5)) * 11;
      _lTilt = Math.sin(_lt * 5.25) * 6.5 - 4;
    } else if (_ls === 'chuckle') {
      _lBounceY = -Math.abs(Math.sin(_lt * 14.5)) * 5.5;
      _lTilt = Math.sin(_lt * 7.25) * 2.5;
    } else if (_ls === 'wheeze') {
      _lShakeX = Math.sin(_lt * 26.0) * 4.2;
      _lBounceY = -Math.abs(Math.sin(_lt * 16.0)) * 7.5;
      _lTilt = Math.sin(_lt * 13.0) * 5.5;
    }
  }
  ctx.save();
  ctx.translate(hx + _lShakeX, hy - (getBodyCfg().torsoH - 1.0) * 128 + _lBounceY);
  ctx.rotate((tiltDeg + _lTilt) * Math.PI / 180);

  // Ears removed across all characters for clean minimalist oval head silhouette

  // Head circle / slightly squashed oval with cool ivory -> pale gray-lavender shadow
  const fg = ctx.createRadialGradient(-48, -32, 18, 26, 26, 155);
  const _sk = getSkinStops();
  fg.addColorStop(0, _sk[0]);
  fg.addColorStop(0.58, _sk[1]);
  fg.addColorStop(1, _sk[2]);
  ctx.fillStyle = fg;
  ctx.beginPath();
  ctx.ellipse(0, 0, 114, 96, 0, 0, Math.PI * 2);
  ctx.fill();
  drawAsymHeadContour(ctx, 0, 0, 114, 96, INK, 2.6, 19.0);

  // Clip interior head details
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(0, 0, 108, 90, 0, 0, Math.PI * 2);
  ctx.clip();

  // Soft 2D-in-3D volume polish: bottom-right ambient shadow + top-left subtle rim sheen
  const _headShade = ctx.createRadialGradient(-34, -36, 26, 22, 24, 138);
  _headShade.addColorStop(0.0, 'rgba(255, 252, 242, 0.22)');
  _headShade.addColorStop(0.62, 'rgba(255, 252, 242, 0.0)');
  _headShade.addColorStop(1.0, 'rgba(43, 35, 32, 0.08)');
  ctx.fillStyle = _headShade;
  ctx.fillRect(-118, -100, 236, 200);
  if (state.rim !== false) {
    ctx.strokeStyle = 'rgba(255, 250, 236, 0.55)';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.ellipse(-2, -1, 102, 84, 0, Math.PI * 1.08, Math.PI * 1.62);
    ctx.stroke();
  }

  // Side hair block tucked under helmet (Sergeant / uniformed roles only — Pinoy cast renders its own hair!)
  if (!isPinoyCast()) {
    ctx.fillStyle = '#202127';
    if (isSide) {
      ctx.beginPath();
      ctx.moveTo(-115, -45); ctx.lineTo(-42, -45); ctx.lineTo(-56, -8); ctx.lineTo(-115, 2);
      ctx.closePath(); ctx.fill();
    } else {
      ctx.beginPath();
      ctx.moveTo(-115, -46); ctx.lineTo(-68, -46); ctx.lineTo(-82, -16); ctx.lineTo(-115, -16);
      ctx.closePath(); ctx.fill();
    }
  }

  // Custom Pinoy facial hair, blush, age lines, freckles & band-aid
  if (isPinoyCast()) {
    const _fx = isSide ? 28 : 0;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (isKanor()) {
      // Light Tito chin stubble dots
      ctx.fillStyle = 'rgba(28, 28, 34, 0.34)';
      for (const [dx, dy] of [[-42,58],[-22,68],[0,72],[22,68],[42,58],[-30,52],[0,60],[30,52]]) {
        ctx.beginPath(); ctx.arc(_fx + dx, dy, 2.0, 0, Math.PI * 2); ctx.fill();
      }
    } else if (isBerto()) {
      // Goatee & mustache rendered dynamically with mouth/talk motion in drawHead()
    } else if (isCarding()) {
      // Weathered fisherman jaw stubble
      ctx.fillStyle = 'rgba(40, 44, 52, 0.45)';
      for (const [dx, dy] of [[-58,42],[-46,56],[-30,66],[-12,74],[8,74],[28,68],[46,58],[58,44],[-44,44],[-24,58],[0,64],[24,58],[44,44],[-66,30],[66,30]]) {
        ctx.beginPath(); ctx.arc(_fx + dx, dy, 2.4, 0, Math.PI * 2); ctx.fill();
      }
    } else if (isLolo()) {
      // White mustache & goatee rendered dynamically with mouth/talk motion in drawHead()
      // Gentle eye laugh lines
      ctx.strokeStyle = 'rgba(110, 74, 48, 0.45)'; ctx.lineWidth = 2.4;
      for (const s of [-1, 1]) {
        if (isSide && s === -1) continue;
        ctx.beginPath(); ctx.moveTo(_fx + s * 54, -8); ctx.lineTo(_fx + s * 66, -12);
        ctx.moveTo(_fx + s * 54, 0); ctx.lineTo(_fx + s * 65, 4); ctx.stroke();
      }
    } else if (isNena()) {
      // Warm rosy cheeks
      ctx.fillStyle = 'rgba(244, 114, 182, 0.36)';
      ctx.beginPath(); ctx.ellipse(_fx - 54, 22, 18, 10, 0, 0, Math.PI * 2); ctx.fill();
      if (!isSide) { ctx.beginPath(); ctx.ellipse(_fx + 54, 22, 18, 10, 0, 0, Math.PI * 2); ctx.fill(); }
    } else if (isRosa()) {
      // Rosy blush + charming beauty mark (nunal)
      ctx.fillStyle = 'rgba(251, 113, 133, 0.38)';
      ctx.beginPath(); ctx.ellipse(_fx - 52, 22, 18, 10, 0, 0, Math.PI * 2); ctx.fill();
      if (!isSide) { ctx.beginPath(); ctx.ellipse(_fx + 52, 22, 18, 10, 0, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = '#292524';
      ctx.beginPath(); ctx.arc(_fx + 32, 34, 3.2, 0, Math.PI * 2); ctx.fill();
    } else if (isLola()) {
      // Soft rosy cheeks + gentle smile/forehead lines
      ctx.fillStyle = 'rgba(244, 114, 182, 0.30)';
      ctx.beginPath(); ctx.ellipse(_fx - 52, 24, 16, 9, 0, 0, Math.PI * 2); ctx.fill();
      if (!isSide) { ctx.beginPath(); ctx.ellipse(_fx + 52, 24, 16, 9, 0, 0, Math.PI * 2); ctx.fill(); }
      ctx.strokeStyle = 'rgba(110, 74, 48, 0.42)'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(_fx - 26, -34); ctx.quadraticCurveTo(_fx, -40, _fx + 26, -34); ctx.stroke();
      for (const s of [-1, 1]) {
        if (isSide && s === -1) continue;
        ctx.beginPath(); ctx.moveTo(_fx + s * 52, 2); ctx.lineTo(_fx + s * 62, 6); ctx.stroke();
      }
    } else if (isAte()) {
      // Soft peach blush + tiny beauty mark under left eye
      ctx.fillStyle = 'rgba(251, 146, 60, 0.25)';
      ctx.beginPath(); ctx.ellipse(_fx - 48, 22, 16, 9, 0, 0, Math.PI * 2); ctx.fill();
      if (!isSide) { ctx.beginPath(); ctx.ellipse(_fx + 48, 22, 16, 9, 0, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = '#1f2937';
      ctx.beginPath(); ctx.arc(_fx - 28, 12, 2.4, 0, Math.PI * 2); ctx.fill();
    } else if (isTotoy()) {
      // Playful cheek band-aid!
      ctx.save();
      ctx.translate(_fx + 46, 22);
      ctx.rotate(-0.28);
      ctx.fillStyle = '#fde68a'; ctx.strokeStyle = '#92400e'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.roundRect(-18, -8, 36, 16, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(-6, -6, 12, 12);
      ctx.restore();
    } else if (isNeneng()) {
      // Bright cute circular blush cheeks!
      ctx.fillStyle = 'rgba(244, 114, 182, 0.48)';
      ctx.beginPath(); ctx.ellipse(_fx - 54, 20, 18, 12, 0, 0, Math.PI * 2); ctx.fill();
      if (!isSide) { ctx.beginPath(); ctx.ellipse(_fx + 54, 20, 18, 12, 0, 0, Math.PI * 2); ctx.fill(); }
    }
    ctx.restore();
  }

  // Subtle stubble dots & left cheek scuff marks (non-Pinoy military/default characters)
  if (state.grit && !isPinoyCast()) {
    ctx.fillStyle = 'rgba(65, 68, 78, 0.42)';
    const dots = [
      [-64, 42], [-48, 56], [-32, 66], [-12, 72], [10, 74], [34, 68], [56, 56], [70, 40],
      [-52, 34], [-28, 54], [2, 60], [28, 54], [52, 42], [-74, 24], [-40, 68], [18, 66]
    ];
    for (const [dx, dy] of dots) {
      ctx.beginPath(); ctx.arc(dx, dy, 2.2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(85, 88, 98, 0.35)';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-82, 8); ctx.lineTo(-68, 58);
    ctx.moveTo(-66, 22); ctx.lineTo(-56, 62);
    ctx.stroke();
  }

  // Head Pitch (Look Up/Down) & independent Eye Gaze vertical parallax
  // Clamped so eyes/brows ALWAYS stay clearly visible below the helmet brim even from high/top-down cameras!
  const _hpClamped = Math.max(-22, Math.min(22, state.headPitch || 0));
  const pitchY = Math.max(-10, Math.min(18, -_hpClamped * 0.62));
  const gazeY = Math.max(-5, Math.min(5, -(state.eyeLookY || 0) * 0.55));
  ctx.save();
  if (/^profile/.test(state.pose)) { ctx.beginPath(); ctx.rect(34, -140, 72, 148); ctx.rect(-4, 8, 110, 132); ctx.clip(); ctx.translate(36, 0); }
  ctx.translate(0, pitchY + gazeY * 0.65);

  // Facial Expression (keep natural asymmetric expression dynamic when flipped left/right!)
  const eX = isSide ? 34 : 0;
  const _isMirroredFace = (ctx.getTransform && ctx.getTransform().a < 0);
  ctx.save();
  if (_isMirroredFace && !isSide) {
    // Front/3-4 face mirrored: keep smirk, brows, sweat & eye shine naturally un-mirrored
    ctx.scale(-1, 1);
  } else if (_isMirroredFace && isSide) {
    // Left side profile: keep nose/gaze pointing left, break sterile symmetry with subtle dynamic shift
    ctx.translate(eX - 2, -1);
    ctx.rotate(-0.025);
    ctx.translate(-eX, 0);
  }
  ctx.strokeStyle = INK;
  ctx.fillStyle = INK;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (expr === 'strain') {
    // Angry strained brows + > < eyes
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(eX - 42, -32); ctx.lineTo(eX - 8, -18);
    ctx.moveTo(eX + 42, -32); ctx.lineTo(eX + 8, -18);
    ctx.stroke();
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    ctx.moveTo(eX - 48, -14); ctx.lineTo(eX - 20, -2); ctx.lineTo(eX - 48, 10);
    ctx.moveTo(eX + 48, -14); ctx.lineTo(eX + 20, -2); ctx.lineTo(eX + 48, 10);
    ctx.stroke();
    // Nose (walang ilong sa toon style)
    if (!TOON_ON()) {
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(eX - 2, -8); ctx.quadraticCurveTo(eX + 10, 8, eX + 2, 16); ctx.quadraticCurveTo(eX + 12, 24, eX - 4, 24);
    ctx.stroke();
    }
    // Gritted teeth oval
    ctx.fillStyle = '#ffffff';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.ellipse(eX, 50, 38, 15, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(eX - 36, 50); ctx.lineTo(eX + 36, 50);
    for (const tx of [-20, -6, 8, 22]) {
      ctx.moveTo(eX + tx, 36); ctx.lineTo(eX + tx, 64);
    }
    ctx.stroke();
  } else if (expr === 'shock') {
    for (const s of [-1, 1]) {
      ctx.fillStyle = '#ffffff';
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.ellipse(eX + s * 28, -4, 24, 26, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = INK;
      ctx.beginPath(); ctx.arc(eX + s * 28 + 3, -6, 4.5, 0, Math.PI * 2); ctx.fill();
    }
    if (!TOON_ON()) {
      ctx.lineWidth = 5.5;
      ctx.beginPath();
      ctx.moveTo(eX, -6); ctx.quadraticCurveTo(eX + 12, 10, eX + 2, 18); ctx.quadraticCurveTo(eX + 12, 24, eX - 4, 24);
      ctx.stroke();
    }
    ctx.fillStyle = '#3b1014';
    ctx.lineWidth = 6;
    if (state.autoTalk) { drawTalkMouth(eX, 48, 'shock'); } else { ctx.beginPath(); ctx.ellipse(eX, 52, 16, 20, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
  } else if (expr === 'happy') {
    for (const s of [-1, 1]) {
      ctx.fillStyle = INK;
      ctx.beginPath(); ctx.ellipse(eX + s * 28, -8, 8.5, 9.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(eX + s * 28 - 2.5, -11, 2.8, 0, Math.PI * 2); ctx.fill();
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(eX + s * 44, -24); ctx.quadraticCurveTo(eX + s * 28, -34, eX + s * 12, -24); ctx.stroke();
    }
    // Rosy warm cheeks
    ctx.fillStyle = 'rgba(244, 114, 128, 0.28)';
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(eX + s * 52, 20, 14, 8, 0, 0, Math.PI * 2); ctx.fill(); }
    if (!TOON_ON()) {
      ctx.lineWidth = 5.5;
      ctx.beginPath(); ctx.moveTo(eX - 2, -6); ctx.quadraticCurveTo(eX + 10, 10, eX + 2, 18); ctx.stroke();
    }
    if (state.autoTalk) { drawTalkMouth(eX, 46, 'happy'); }
    else {
      ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(eX - 28, 38); ctx.quadraticCurveTo(eX, 68, eX + 28, 38); ctx.stroke();
    }
  } else if (expr === 'laugh') {
    const _lt = performance.now() * 0.001;
    const _ls = state.laughStyle || 'belly';
    const _pulse = Math.sin(_lt * (_ls === 'chuckle' ? 14.5 : _ls === 'wheeze' ? 16.0 : 10.5)) * 0.5 + 0.5;

    // Eyes per laugh style
    ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (_ls === 'wheeze') {
      // Tight squeezed > < eyes + flying comic tears!
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(eX + s * 46, -14); ctx.lineTo(eX + s * 16, -2); ctx.lineTo(eX + s * 46, 10);
        ctx.stroke();
        const tProg = (_lt * 2.8 + (s > 0 ? 0.5 : 0)) % 1.0;
        const tx = eX + s * (50 + tProg * 36);
        const ty = -2 - Math.sin(tProg * Math.PI) * 14 + tProg * 28;
        ctx.save();
        ctx.globalAlpha = 1.0 - tProg * 0.85;
        ctx.fillStyle = '#38bdf8'; ctx.strokeStyle = INK; ctx.lineWidth = 3.2;
        ctx.beginPath(); ctx.ellipse(tx, ty, 7.5, 5, s * 0.45, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.restore();
      }
    } else {
      // Happy curved ^ ^ laughing eyes (bouncing slightly with breath)
      const eyeLift = _pulse * (_ls === 'belly' ? 5 : 2.5);
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(eX + s * 46, -2 - eyeLift * 0.4);
        ctx.quadraticCurveTo(eX + s * 28, -24 - eyeLift, eX + s * 10, -2 - eyeLift * 0.4);
        ctx.stroke();
      }
    }

    // Rosy warm laugh cheeks
    ctx.fillStyle = 'rgba(244, 114, 128, 0.34)';
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(eX + s * 54, 18, 15, 8.5, 0, 0, Math.PI * 2); ctx.fill(); }

    // Nose (walang ilong sa toon style)
    if (!TOON_ON()) {
    ctx.strokeStyle = INK; ctx.lineWidth = 5.5;
    ctx.beginPath(); ctx.moveTo(eX, -2); ctx.quadraticCurveTo(eX + 10, 10, eX + 2, 16); ctx.stroke();
    }

    // Dynamic animated laughing mouth
    if (state.autoTalk) {
      drawTalkMouth(eX, 44, 'laugh');
    } else if (_ls === 'chuckle') {
      // Cute bouncy giggle grin
      const mh = 10 + _pulse * 12;
      ctx.fillStyle = '#3b1014'; ctx.strokeStyle = INK; ctx.lineWidth = 5.8;
      ctx.beginPath();
      ctx.moveTo(eX - 24, 38); ctx.quadraticCurveTo(eX, 44, eX + 24, 38);
      ctx.quadraticCurveTo(eX + 18, 38 + mh, eX, 38 + mh);
      ctx.quadraticCurveTo(eX - 18, 38 + mh, eX - 24, 38);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    } else {
      // Belly / Wheeze big animated open laugh mouth with white teeth strip & bouncing tongue!
      const mh = (_ls === 'wheeze' ? 28 : 24) + _pulse * 18;
      const mw = (_ls === 'wheeze' ? 38 : 34) + _pulse * 6;
      ctx.fillStyle = '#3b1014'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(eX - mw, 34);
      ctx.lineTo(eX + mw, 34);
      ctx.quadraticCurveTo(eX + mw * 0.78, 36 + mh, eX, 36 + mh);
      ctx.quadraticCurveTo(eX - mw * 0.78, 36 + mh, eX - mw, 34);
      ctx.closePath(); ctx.fill();
      ctx.save(); ctx.clip();
      // White upper teeth strip
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(eX - mw, 30, mw * 2, 11);
      // Bouncy pink tongue
      ctx.fillStyle = '#e06c75';
      ctx.beginPath(); ctx.ellipse(eX, 36 + mh - 4 - _pulse * 2, mw * 0.56, 9 + _pulse * 4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      ctx.stroke();
    }
  } else if (expr === 'angry') {
    ctx.lineWidth = 8;
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(eX + s * 48, -30); ctx.lineTo(eX + s * 10, -14); ctx.stroke();
      ctx.fillStyle = INK;
      ctx.beginPath(); ctx.ellipse(eX + s * 28, -4, 9.5, 7, -s * 0.2, 0, Math.PI * 2); ctx.fill();
    }
    if (!TOON_ON()) {
      ctx.lineWidth = 5.5;
      ctx.beginPath(); ctx.moveTo(eX - 2, -6); ctx.quadraticCurveTo(eX + 10, 10, eX + 2, 18); ctx.stroke();
    }
    if (state.autoTalk) { drawTalkMouth(eX, 50, 'angry'); }
    else {
      ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(eX - 26, 56); ctx.quadraticCurveTo(eX, 34, eX + 26, 56); ctx.stroke();
    }
  } else if (expr === 'sad') {
    ctx.lineWidth = 6.5;
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(eX + s * 46, -12); ctx.lineTo(eX + s * 12, -26); ctx.stroke();
      ctx.fillStyle = INK;
      ctx.beginPath(); ctx.ellipse(eX + s * 28, -2, 7.5, 9, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#bae6fd';
      ctx.beginPath(); ctx.arc(eX + s * 28 + 2.5, -5, 3, 0, Math.PI * 2); ctx.fill();
    }
    if (!TOON_ON()) {
      ctx.lineWidth = 5.5;
      ctx.beginPath(); ctx.moveTo(eX, -6); ctx.quadraticCurveTo(eX + 10, 10, eX + 2, 18); ctx.stroke();
    }
    if (state.autoTalk) { drawTalkMouth(eX, 50, 'sad'); }
    else {
      ctx.lineWidth = 6.5;
      ctx.beginPath(); ctx.moveTo(eX - 24, 56); ctx.quadraticCurveTo(eX, 38, eX + 24, 56); ctx.stroke();
    }
  } else if (expr === 'wink') {
    // Left eye winking curve, right eye bright open!
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(eX - 44, -6); ctx.quadraticCurveTo(eX - 28, -18, eX - 12, -6); ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath(); ctx.ellipse(eX + 28, -6, 8.5, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(eX + 26, -9, 2.8, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 6.5;
    ctx.beginPath(); ctx.moveTo(eX + 12, -24); ctx.quadraticCurveTo(eX + 28, -32, eX + 46, -22); ctx.stroke();
    if (!TOON_ON()) {
      ctx.lineWidth = 5.5;
      ctx.beginPath(); ctx.moveTo(eX, -6); ctx.quadraticCurveTo(eX + 10, 10, eX + 2, 18); ctx.stroke();
    }
    if (state.autoTalk) { drawTalkMouth(eX, 46, 'wink'); }
    else {
      ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(eX - 22, 46); ctx.quadraticCurveTo(eX + 6, 62, eX + 30, 38); ctx.stroke();
    }
  } else if (expr === 'nervous') {
    ctx.lineWidth = 6;
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(eX + s * 46, -16); ctx.lineTo(eX + s * 12, -28); ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.ellipse(eX + s * 28, -4, 15, 16, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = INK;
      ctx.beginPath(); ctx.arc(eX + s * 28 + 3, -4, 4.2, 0, Math.PI * 2); ctx.fill();
    }
    // Blue comic sweat drop on temple
    ctx.fillStyle = '#38bdf8'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(eX - 78, -28);
    ctx.quadraticCurveTo(eX - 66, -4, eX - 78, 0);
    ctx.quadraticCurveTo(eX - 90, -4, eX - 78, -28);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    if (!TOON_ON()) {
      ctx.lineWidth = 5.5;
      ctx.beginPath(); ctx.moveTo(eX, -6); ctx.quadraticCurveTo(eX + 10, 10, eX + 2, 18); ctx.stroke();
    }
    if (state.autoTalk) { drawTalkMouth(eX, 48, 'nervous'); }
    else {
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(eX - 26, 48);
      ctx.quadraticCurveTo(eX - 13, 38, eX, 48);
      ctx.quadraticCurveTo(eX + 13, 58, eX + 26, 48);
      ctx.stroke();
    }
  } else if (expr === 'deadpan') {
    for (const s of [-1, 1]) {
      ctx.fillStyle = INK;
      ctx.beginPath(); ctx.arc(eX + s * 28, -6, 6.5, 0, Math.PI * 2); ctx.fill();
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(eX + s * 46, -16); ctx.lineTo(eX + s * 10, -14); ctx.stroke();
    }
    if (!TOON_ON()) {
      ctx.lineWidth = 5.5;
      ctx.beginPath(); ctx.moveTo(eX, -4); ctx.quadraticCurveTo(eX + 10, 10, eX, 18); ctx.stroke();
    }
    ctx.lineWidth = 6.5;
    if (state.autoTalk) { drawTalkMouth(eX, 48, 'neutral'); } else { ctx.beginPath(); ctx.moveTo(eX - 24, 48); ctx.lineTo(eX + 24, 48); ctx.stroke(); }
  } else if (expr === 'furious') {
    // Super galit / rage veins + gritted teeth!
    ctx.lineWidth = 8.5;
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(eX + s * 52, -34); ctx.lineTo(eX + s * 8, -10); ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.lineWidth = 4.2;
      ctx.beginPath(); ctx.ellipse(eX + s * 28, -2, 13, 10, -s * 0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#dc2626';
      ctx.beginPath(); ctx.arc(eX + s * 28, -2, 5.2, 0, Math.PI * 2); ctx.fill();
    }
    // Red anime anger vein pop on cheek-temple (inside safe clip!)
    ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 4.6;
    ctx.beginPath();
    ctx.moveTo(eX + 58, -22); ctx.quadraticCurveTo(eX + 64, -14, eX + 56, -8);
    ctx.moveTo(eX + 74, -22); ctx.quadraticCurveTo(eX + 68, -14, eX + 76, -8);
    ctx.stroke();
    ctx.strokeStyle = INK; ctx.fillStyle = '#ffffff'; ctx.lineWidth = 5.5;
    if (state.autoTalk) { drawTalkMouth(eX, 48, 'angry'); } else {
      ctx.beginPath(); ctx.roundRect(eX - 32, 34, 64, 24, 8); ctx.fill(); ctx.stroke();
      ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(eX - 30, 46); ctx.lineTo(eX + 30, 46);
      for (const tx of [-16, 0, 16]) { ctx.moveTo(eX + tx, 34); ctx.lineTo(eX + tx, 58); }
      ctx.stroke();
    }
  } else if (expr === 'crying') {
    // Pouring cartoon tears + sobbing open mouth
    ctx.lineWidth = 6.5;
    for (const s of [-1, 1]) {
      ctx.fillStyle = 'rgba(56, 189, 248, 0.72)';
      ctx.fillRect(eX + s * 28 - 9, 2, 18, 56);
      ctx.beginPath(); ctx.moveTo(eX + s * 46, -10); ctx.lineTo(eX + s * 10, -22); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(eX + s * 44, -2); ctx.quadraticCurveTo(eX + s * 28, -14, eX + s * 12, -2); ctx.stroke();
    }
    ctx.fillStyle = '#3b1014'; ctx.lineWidth = 5.5;
    if (state.autoTalk) { drawTalkMouth(eX, 48, 'sad'); } else {
      ctx.beginPath(); ctx.moveTo(eX - 24, 58); ctx.quadraticCurveTo(eX, 30, eX + 24, 58); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
  } else if (expr === 'scared') {
    // Wide trembling pupils + vertical gloom lines + tiny wavy mouth
    ctx.strokeStyle = 'rgba(51, 65, 85, 0.35)'; ctx.lineWidth = 3.2;
    for (const gx of [-62, -48, 48, 62]) { ctx.beginPath(); ctx.moveTo(eX + gx, -44); ctx.lineTo(eX + gx, -12); ctx.stroke(); }
    ctx.strokeStyle = INK;
    for (const s of [-1, 1]) {
      ctx.fillStyle = '#ffffff'; ctx.lineWidth = 4.6;
      ctx.beginPath(); ctx.ellipse(eX + s * 28, -4, 18, 22, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = INK;
      ctx.beginPath(); ctx.arc(eX + s * 28, -4, 3.6, 0, Math.PI * 2); ctx.fill();
      ctx.lineWidth = 5.5;
      ctx.beginPath(); ctx.moveTo(eX + s * 46, -24); ctx.lineTo(eX + s * 12, -32); ctx.stroke();
    }
    ctx.lineWidth = 5.5;
    if (state.autoTalk) { drawTalkMouth(eX, 50, 'nervous'); } else {
      ctx.beginPath(); ctx.moveTo(eX - 22, 50); ctx.quadraticCurveTo(eX - 11, 42, eX, 50); ctx.quadraticCurveTo(eX + 11, 58, eX + 22, 50); ctx.stroke();
    }
  } else if (expr === 'panicked') {
    // Taranta: uneven giant eyes + screaming mouth + sweat drops
    for (const s of [-1, 1]) {
      ctx.fillStyle = '#ffffff'; ctx.lineWidth = 4.8;
      ctx.beginPath(); ctx.ellipse(eX + s * 28, -4, 21 + (s > 0 ? 3 : 0), 23, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = INK;
      ctx.beginPath(); ctx.arc(eX + s * 28, -2, 3.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#38bdf8'; ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.arc(eX + s * 74, -20, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = '#3b1014'; ctx.lineWidth = 5.8;
    if (state.autoTalk) { drawTalkMouth(eX, 46, 'shock'); } else {
      ctx.beginPath(); ctx.ellipse(eX, 48, 28, 22, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
  } else if (expr === 'confused') {
    // Litong-lito: mismatched brows + floating "?" + tilted flat mouth
    ctx.lineWidth = 6.5;
    ctx.beginPath(); ctx.moveTo(eX - 44, -26); ctx.quadraticCurveTo(eX - 28, -36, eX - 12, -20); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(eX + 12, -16); ctx.lineTo(eX + 44, -18); ctx.stroke();
    for (const s of [-1, 1]) {
      ctx.fillStyle = INK;
      ctx.beginPath(); ctx.arc(eX + s * 28, -5, s > 0 ? 6.5 : 8.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#f59e0b'; ctx.strokeStyle = INK; ctx.lineWidth = 3.2;
    ctx.font = '900 38px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.strokeText('?', eX + 72, 16); ctx.fillText('?', eX + 72, 16);
    ctx.strokeStyle = INK; ctx.lineWidth = 6;
    if (state.autoTalk) { drawTalkMouth(eX, 48, 'neutral'); } else {
      ctx.beginPath(); ctx.moveTo(eX - 20, 52); ctx.quadraticCurveTo(eX, 44, eX + 20, 46); ctx.stroke();
    }
  } else if (expr === 'thinking') {
    // Nag-iisip: eyes looking up-right + slight smirk/flat mouth
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(eX - 44, -22); ctx.lineTo(eX - 12, -20); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(eX + 12, -26); ctx.quadraticCurveTo(eX + 28, -34, eX + 46, -24); ctx.stroke();
    for (const s of [-1, 1]) {
      ctx.fillStyle = '#ffffff'; ctx.lineWidth = 3.8;
      ctx.beginPath(); ctx.arc(eX + s * 28, -6, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = INK;
      ctx.beginPath(); ctx.arc(eX + s * 28 + 4, -10, 5.2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.lineWidth = 6;
    if (state.autoTalk) { drawTalkMouth(eX, 48, 'neutral'); } else {
      ctx.beginPath(); ctx.moveTo(eX - 14, 48); ctx.lineTo(eX + 22, 44); ctx.stroke();
    }
  } else if (expr === 'suspicious') {
    // Duda / side-eye narrowed squint
    ctx.lineWidth = 7;
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(eX + s * 46, -16); ctx.lineTo(eX + s * 10, -14); ctx.stroke();
      ctx.fillStyle = INK;
      ctx.beginPath(); ctx.ellipse(eX + s * 28 + 4, -6, 10, 4.5, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.lineWidth = 6;
    if (state.autoTalk) { drawTalkMouth(eX, 48, 'smirk'); } else {
      ctx.beginPath(); ctx.moveTo(eX - 18, 50); ctx.quadraticCurveTo(eX + 6, 46, eX + 26, 40); ctx.stroke();
    }
  } else if (expr === 'proud') {
    // Maangas / Proud: closed confident smiling eyes + big grin + golden sparkle
    ctx.lineWidth = 7;
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(eX + s * 44, -6); ctx.quadraticCurveTo(eX + s * 28, -22, eX + s * 12, -6); ctx.stroke();
    }
    ctx.fillStyle = '#facc15';
    ctx.beginPath(); ctx.arc(eX + 68, -24, 7, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 7;
    if (state.autoTalk) { drawTalkMouth(eX, 44, 'happy'); } else {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.moveTo(eX - 30, 36); ctx.lineTo(eX + 30, 36); ctx.quadraticCurveTo(eX, 66, eX - 30, 36); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
  } else if (expr === 'excited') {
    // Sabik: big twinkling star eyes + huge happy mouth
    for (const s of [-1, 1]) {
      ctx.fillStyle = '#facc15'; ctx.strokeStyle = INK; ctx.lineWidth = 3.6;
      const sx = eX + s * 28, sy = -6;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const r = i % 2 === 0 ? 15 : 6.5;
        const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
        if (i === 0) ctx.moveTo(sx + Math.cos(a) * r, sy + Math.sin(a) * r);
        else ctx.lineTo(sx + Math.cos(a) * r, sy + Math.sin(a) * r);
      }
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = '#3b1014'; ctx.strokeStyle = INK; ctx.lineWidth = 5.8;
    if (state.autoTalk) { drawTalkMouth(eX, 44, 'happy'); } else {
      ctx.beginPath(); ctx.moveTo(eX - 32, 34); ctx.lineTo(eX + 32, 34); ctx.quadraticCurveTo(eX, 72, eX - 32, 34); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
  } else if (expr === 'inlove') {
    // Kilig: pink heart eyes + rosy blush + sweet smile
    for (const s of [-1, 1]) {
      const hx = eX + s * 28, hy = -4;
      ctx.fillStyle = '#ec4899'; ctx.strokeStyle = INK; ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.moveTo(hx, hy + 14);
      ctx.bezierCurveTo(hx - 20, hy, hx - 18, hy - 20, hx, hy - 8);
      ctx.bezierCurveTo(hx + 18, hy - 20, hx + 20, hy, hx, hy + 14);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(244, 114, 182, 0.36)';
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(eX + s * 54, 22, 16, 9, 0, 0, Math.PI * 2); ctx.fill(); }
    ctx.strokeStyle = INK; ctx.lineWidth = 6.5;
    if (state.autoTalk) { drawTalkMouth(eX, 44, 'happy'); } else {
      ctx.beginPath(); ctx.moveTo(eX - 24, 42); ctx.quadraticCurveTo(eX, 66, eX + 24, 42); ctx.stroke();
    }
  } else if (expr === 'shy') {
    // Nahihiya: looking down-side + strong blush + tiny cute smile
    ctx.fillStyle = 'rgba(251, 113, 133, 0.42)';
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(eX + s * 50, 20, 18, 10, 0, 0, Math.PI * 2); ctx.fill(); }
    for (const s of [-1, 1]) {
      ctx.fillStyle = INK;
      ctx.beginPath(); ctx.arc(eX + s * 28 + 5, -2, 7.2, 0, Math.PI * 2); ctx.fill();
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(eX + s * 42, -18); ctx.quadraticCurveTo(eX + s * 28, -26, eX + s * 14, -20); ctx.stroke();
    }
    ctx.lineWidth = 5.5;
    if (state.autoTalk) { drawTalkMouth(eX, 46, 'happy'); } else {
      ctx.beginPath(); ctx.moveTo(eX - 16, 46); ctx.quadraticCurveTo(eX - 6, 56, eX, 48); ctx.quadraticCurveTo(eX + 6, 56, eX + 16, 46); ctx.stroke();
    }
  } else if (expr === 'relieved') {
    // Nakahinga nang maluwag: soft closed arc eyes + gentle sigh smile + sweat drop
    ctx.lineWidth = 6;
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(eX + s * 42, -8); ctx.quadraticCurveTo(eX + s * 28, 2, eX + s * 14, -8); ctx.stroke();
    }
    ctx.fillStyle = '#38bdf8'; ctx.strokeStyle = INK; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.moveTo(eX + 74, -26); ctx.quadraticCurveTo(eX + 84, -8, eX + 74, 0); ctx.quadraticCurveTo(eX + 64, -8, eX + 74, -26); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = 6;
    if (state.autoTalk) { drawTalkMouth(eX, 46, 'happy'); } else {
      ctx.beginPath(); ctx.moveTo(eX - 20, 44); ctx.quadraticCurveTo(eX, 58, eX + 20, 44); ctx.stroke();
    }
  } else if (expr === 'disgusted') {
    // Nandidiri / cringe: tight squint + tongue-out squiggle
    ctx.lineWidth = 6.5;
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(eX + s * 46, -12); ctx.lineTo(eX + s * 18, -2); ctx.lineTo(eX + s * 46, 6); ctx.stroke();
    }
    if (state.autoTalk) { drawTalkMouth(eX, 48, 'angry'); } else {
      ctx.beginPath(); ctx.moveTo(eX - 24, 48); ctx.quadraticCurveTo(eX - 10, 38, eX, 48); ctx.quadraticCurveTo(eX + 10, 58, eX + 24, 48); ctx.stroke();
      ctx.fillStyle = '#fb7185'; ctx.lineWidth = 4.2;
      ctx.beginPath(); ctx.ellipse(eX + 6, 58, 10, 11, 0.15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
  } else if (expr === 'sleepy') {
    // Antok: droopy half-closed lids + tiny yawn + Zz
    ctx.lineWidth = 6;
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(eX + s * 44, -6); ctx.quadraticCurveTo(eX + s * 28, 4, eX + s * 12, -6); ctx.stroke();
    }
    ctx.fillStyle = '#3b82f6'; ctx.font = '900 26px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('Z', eX + 64, 10);
    ctx.font = '900 18px system-ui, sans-serif'; ctx.fillText('z', eX + 78, -6);
    ctx.fillStyle = '#3b1014'; ctx.strokeStyle = INK; ctx.lineWidth = 5;
    if (state.autoTalk) { drawTalkMouth(eX, 48, 'neutral'); } else {
      ctx.beginPath(); ctx.ellipse(eX, 48, 10, 14, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
  } else if (expr === 'dizzy') {
    // Hilo: spiral @ @ eyes + wavy mouth
    ctx.lineWidth = 4.6;
    for (const s of [-1, 1]) {
      const cx = eX + s * 28, cy = -6;
      ctx.beginPath();
      for (let a = 0; a < Math.PI * 4.5; a += 0.25) {
        const r = a * 1.45;
        const px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r;
        if (a === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
    ctx.lineWidth = 5.5;
    if (state.autoTalk) { drawTalkMouth(eX, 48, 'nervous'); } else {
      ctx.beginPath(); ctx.moveTo(eX - 24, 48); ctx.quadraticCurveTo(eX - 12, 38, eX, 48); ctx.quadraticCurveTo(eX + 12, 58, eX + 24, 48); ctx.stroke();
    }
  } else {
    // Classic confident SMIRK (image_eecdbc.png)
    for (const s of [-1, 1]) {
      ctx.fillStyle = INK;
      ctx.beginPath(); ctx.ellipse(eX + s * 28, -10, 9.5, 7.5, s * 0.25, 0, Math.PI * 2); ctx.fill();
      ctx.lineWidth = 7.5;
      ctx.beginPath();
      ctx.moveTo(eX + s * 46, -24 + (s > 0 ? -2 : 0));
      ctx.lineTo(eX + s * 12, -16);
      ctx.stroke();
    }
    // Signature curved S-nose (walang ilong sa toon style)
    if (!TOON_ON()) {
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(eX - 2, -10);
    ctx.quadraticCurveTo(eX + 10, 8, eX + 2, 16);
    ctx.quadraticCurveTo(eX + 14, 24, eX - 2, 26);
    ctx.stroke();
    }
    // Confident smirk smile (or auto lip-sync when talking!)
    if (state.autoTalk) {
      drawTalkMouth(eX, 46, 'smirk');
    } else {
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(eX - 22, 46);
      ctx.quadraticCurveTo(eX + 6, 56, eX + 34, 38);
      ctx.stroke();
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(eX + 30, 32); ctx.lineTo(eX + 39, 41);
      ctx.stroke();
    }
  }

  // Sweat drop during strain
  if (expr === 'strain') {
    ctx.fillStyle = '#e0f2fe';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(92, -32);
    ctx.quadraticCurveTo(104, -12, 92, -4);
    ctx.quadraticCurveTo(80, -12, 92, -32);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
  }

  // Dynamic lip-synced Pinoy mustaches & goatees (always aligned to eX & moves with mouth!)
  if (isPinoyCast()) {
    const _talkOpen = state.autoTalk ? (window.__TALK_OPEN__ || 0) : 0;
    const _stacheLift = -_talkOpen * 4.5;
    const _chinDrop = _talkOpen * 8.0;
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    const _rspF = getPinoySpec();
    if (_rspF && _rspF.fh && _rspF.fh !== 'none' && _rspF.fh !== 'stubble') {
      const isW = _rspF.fh.endsWith('_white');
      const fCol = isW ? '#eceff2' : '#231f1b';
      const fStr = isW ? '#6b7280' : INK;
      // Mustache (for mustache, goatee, full_beard)
      ctx.save();
      ctx.translate(0, _stacheLift * 0.9);
      ctx.fillStyle = fCol; ctx.strokeStyle = fStr; ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(eX - 32, 30); ctx.quadraticCurveTo(eX - 12, 17, eX, 24);
      ctx.quadraticCurveTo(eX + 12, 17, eX + 32, 30);
      ctx.quadraticCurveTo(eX + 14, 38, eX, 31);
      ctx.quadraticCurveTo(eX - 14, 38, eX - 32, 30);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
      if (_rspF.fh.startsWith('goatee')) {
        ctx.save();
        ctx.translate(0, _chinDrop * 0.9);
        ctx.fillStyle = fCol; ctx.strokeStyle = fStr; ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.moveTo(eX - 20, 66); ctx.quadraticCurveTo(eX, 92, eX + 20, 66);
        ctx.quadraticCurveTo(eX, 74, eX - 20, 66);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();
      } else if (_rspF.fh.startsWith('full_beard')) {
        ctx.save();
        ctx.translate(0, _chinDrop * 0.8);
        ctx.fillStyle = fCol; ctx.strokeStyle = fStr; ctx.lineWidth = 3.0;
        ctx.beginPath();
        ctx.moveTo(eX - 52, 46); ctx.quadraticCurveTo(eX - 46, 98, eX, 102);
        ctx.quadraticCurveTo(eX + 46, 98, eX + 52, 46);
        ctx.quadraticCurveTo(eX + 24, 70, eX, 70);
        ctx.quadraticCurveTo(eX - 24, 70, eX - 52, 46);
        ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();
      }
    } else if (isKanor()) {
      // Mang Kanor: thick Tito bigote that lifts smoothly when talking
      ctx.translate(0, _stacheLift);
      ctx.fillStyle = '#1a1a1f';
      ctx.strokeStyle = INK; ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(eX - 34, 31);
      ctx.quadraticCurveTo(eX - 13, 17, eX, 24);
      ctx.quadraticCurveTo(eX + 13, 17, eX + 34, 31);
      ctx.quadraticCurveTo(eX + 15, 39, eX, 31);
      ctx.quadraticCurveTo(eX - 15, 39, eX - 34, 31);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (isBerto()) {
      // Mang Berto: rugged mustache lifts slightly + goatee drops cleanly with jaw
      ctx.save();
      ctx.translate(0, _stacheLift * 0.85);
      ctx.fillStyle = '#27201a'; ctx.strokeStyle = INK; ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.moveTo(eX - 28, 30);
      ctx.quadraticCurveTo(eX, 18, eX + 28, 30);
      ctx.quadraticCurveTo(eX, 36, eX - 28, 30);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
      ctx.save();
      ctx.translate(0, _chinDrop);
      ctx.fillStyle = '#27201a'; ctx.strokeStyle = INK; ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.moveTo(eX - 22, 66);
      ctx.quadraticCurveTo(eX, 94, eX + 22, 66);
      ctx.quadraticCurveTo(eX, 74, eX - 22, 66);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
    } else if (isLolo()) {
      // Lolo Poldo: friendly white mustache lifts + white goatee drops smoothly with jaw
      ctx.save();
      ctx.translate(0, _stacheLift * 0.9);
      ctx.fillStyle = '#f3f4f6'; ctx.strokeStyle = '#6b7280'; ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(eX - 34, 30);
      ctx.quadraticCurveTo(eX - 12, 17, eX, 24);
      ctx.quadraticCurveTo(eX + 12, 17, eX + 34, 30);
      ctx.quadraticCurveTo(eX + 14, 38, eX, 31);
      ctx.quadraticCurveTo(eX - 14, 38, eX - 34, 30);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
      ctx.save();
      ctx.translate(0, _chinDrop * 0.9);
      ctx.fillStyle = '#f3f4f6'; ctx.strokeStyle = '#6b7280'; ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(eX - 18, 66);
      ctx.quadraticCurveTo(eX, 90, eX + 18, 66);
      ctx.quadraticCurveTo(eX, 73, eX - 18, 66);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  ctx.restore(); // end dynamic non-symmetric facial expression transform
  // If goggles are flipped DOWN, render across eyes!
  if (state.gogglesDown) {
    ctx.fillStyle = '#1f2320';
    ctx.fillRect(-120, -24, 240, 26);
    drawGoggles(eX, -10, 29, 64);
  }
  ctx.restore();

  ctx.restore(); // end pitch/gaze translate before helmet
  // ---- HELMET (Two-tone olive crown + weave rings + black strap) ----
  ctx.save();
  ctx.translate(0, Math.max(-12, Math.min(10, -_hpClamped * 0.50)));
  if (isPNP()) { drawPnpCap(isSide, false); ctx.restore(); ctx.restore(); return; }
  if (isFarmer()) { drawSalakot(isSide, false); ctx.restore(); ctx.restore(); return; }
  if (isDriver()) { drawDriverCap(isSide, false); ctx.restore(); ctx.restore(); return; }
  if (isEngineer()) { drawHardHat(isSide, false); ctx.restore(); ctx.restore(); return; }
  if (isDoctor()) { drawDoctorHeadwear(isSide, false); ctx.restore(); ctx.restore(); return; }
  if (isChef()) { drawChefToque(isSide, false); ctx.restore(); ctx.restore(); return; }
  if (isFirefighter()) { drawFireHelmet(isSide, false); ctx.restore(); ctx.restore(); return; }
  if (isRider()) { drawRiderHelmet(isSide, false); ctx.restore(); ctx.restore(); return; }
  if (isTeacher()) { drawTeacherHeadwear(isSide, false); ctx.restore(); ctx.restore(); return; }
  if (isBarista()) { drawBaristaCap(isSide, false); ctx.restore(); ctx.restore(); return; }
  if (isTanod()) { drawTanodCap(isSide, false); ctx.restore(); ctx.restore(); return; }
  if (isPinoyCast()) { drawPinoyHeadwear(isSide, false); ctx.restore(); ctx.restore(); return; }
  const hg = ctx.createLinearGradient(-90, -128, 90, -22);
  hg.addColorStop(0, '#9fa681');
  hg.addColorStop(0.45, '#818767');
  hg.addColorStop(1, '#585d46');
  ctx.fillStyle = hg;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(-124, -46);
  ctx.quadraticCurveTo(-124, -130, 0, -130);
  ctx.quadraticCurveTo(124, -130, 124, -46);
  ctx.quadraticCurveTo(0, -34, -124, -46);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Tier-2 thin horizontal weave / ridge lines on helmet crown
  ctx.strokeStyle = 'rgba(42, 46, 30, 0.38)';
  ctx.lineWidth = 2.4;
  for (const ry of [-114, -102, -90, -78]) {
    ctx.beginPath();
    ctx.moveTo(-88 + Math.abs(ry + 85) * 1.1, ry);
    ctx.quadraticCurveTo(0, ry - 5, 88 - Math.abs(ry + 85) * 1.1, ry);
    ctx.stroke();
  }

  // Lower olive helmet rim band
  ctx.fillStyle = '#737959';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 10.5;
  ctx.beginPath();
  ctx.roundRect(-126, -54, 252, 24, 10);
  ctx.fill(); ctx.stroke();

  // Thin vertical stitch ticks along brim
  ctx.strokeStyle = 'rgba(30, 32, 22, 0.45)';
  ctx.lineWidth = 2.2;
  for (let sx = -108; sx <= 108; sx += 18) {
    ctx.beginPath(); ctx.moveTo(sx, -50); ctx.lineTo(sx, -34); ctx.stroke();
  }

  // Black elastic goggle strap wrapped around helmet
  ctx.fillStyle = '#232629';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.roundRect(-128, -82, 256, 28, 12);
  ctx.fill(); ctx.stroke();
  // Subtle leather/brown strap accent stripe
  ctx.strokeStyle = '#6b5342';
  ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.moveTo(-118, -68); ctx.lineTo(118, -68); ctx.stroke();

  // Mounted emerald goggles (UP on helmet if not pulled down)
  if (!state.gogglesDown) {
    if (isSide) {
      drawGoggles(82, -74, 24, 0);
    } else {
      drawGoggles(0, -76, 30, 68);
    }
  }
  ctx.restore(); // end helmet pitch
  ctx.restore();
}

function drawFoldPair(x0, y0, cx, cy, x1, y1, depth = 0.42, w = 4.5) {
  // Deep shadow crease
  ctx.strokeStyle = `rgba(51, 42, 39, ${depth * 0.35})`;
  ctx.lineWidth = w;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo(cx, cy, x1, y1);
  ctx.stroke();
  // Adjacent lit cloth ridge for genuine 3D fold volume
  ctx.strokeStyle = `rgba(220, 228, 190, ${depth * 0.55})`;
  ctx.lineWidth = Math.max(1.8, w * 0.48);
  ctx.beginPath();
  ctx.moveTo(x0, y0 - w * 0.72);
  ctx.quadraticCurveTo(cx, cy - w * 0.72, x1, y1 - w * 0.72);
  ctx.stroke();
}

function drawFrontTorso() {
  const __bc = getBodyCfg();
  ctx.save();
  ctx.scale(__bc.torsoW, __bc.torsoH);
  (function() {
  // Heavy cylindrical olive-drab wool base gradient (rounded volume!)
  const tg = ctx.createLinearGradient(-136, -30, 136, 40);
  const _ts = getTorsoStops();
  tg.addColorStop(0.0, _ts[0]);
  tg.addColorStop(0.24, _ts[1]);
  tg.addColorStop(0.56, _ts[2]);
  tg.addColorStop(0.84, _ts[3]);
  tg.addColorStop(1.0, _ts[4]);

  ctx.fillStyle = tg;
  ctx.strokeStyle = INK;
  ctx.lineWidth = (TOON_ON() ? 12.5 : 10.5); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const _torsoTrace = () => { if (!tracePinoyTorsoPath(0)) {
    const _s = 0;
    ctx.beginPath();
    ctx.moveTo(-76 + _s, -116);
    ctx.quadraticCurveTo(0 + _s, -142, 76 + _s, -116);
    ctx.bezierCurveTo(96 + _s, -58, 114 + _s, 28, 108 + _s, 94);
    ctx.bezierCurveTo(100 + _s, 148, 56 + _s, 166, 0 + _s, 166);
    ctx.bezierCurveTo(-56 + _s, 166, -100 + _s, 148, -108 + _s, 94);
    ctx.bezierCurveTo(-114 + _s, 28, -96 + _s, -58, -76 + _s, -116);
    ctx.closePath();
  } };
  strokeAsymTorso(ctx, _torsoTrace, INK, 4.2, 20, -10, 6);

  ctx.save();
  ctx.clip();

  // Soft radial chest bulge highlight + inner edge depth (sells rounded pill volume!)
  const chestGlow = ctx.createRadialGradient(-46, -42, 14, -18, -14, 152);
  chestGlow.addColorStop(0, 'rgba(255, 250, 232, 0.34)');
  chestGlow.addColorStop(0.55, 'rgba(255, 250, 232, 0.08)');
  chestGlow.addColorStop(1, 'rgba(43, 35, 32, 0.06)');
  ctx.fillStyle = chestGlow;
  ctx.fillRect(-148, -140, 296, 316);

  // Soft chin contact shadow right beneath the head (anchors head to torso with no neck!)
  const chinShade = ctx.createRadialGradient(0, -132, 18, 0, -118, 112);
  chinShade.addColorStop(0, 'rgba(43, 35, 32, 0.12)');
  chinShade.addColorStop(1, 'rgba(24, 16, 14, 0.0)');
  ctx.fillStyle = chinShade;
  ctx.fillRect(-130, -142, 260, 110);

  // Subtle top-left rim sheen on torso shoulder
  if (state.rim !== false) {
    ctx.strokeStyle = 'rgba(255, 250, 236, 0.42)';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-104, 102);
    ctx.quadraticCurveTo(-124, -10, -78, -112);
    ctx.stroke();
  }

  // Subtle heavy woven wool texture cross-grain
  ctx.strokeStyle = 'rgba(51, 42, 39, 0.04)';
  ctx.lineWidth = 1.6;
  for (let y = -124; y < 170; y += 11) {
    ctx.beginPath(); ctx.moveTo(-145, y); ctx.lineTo(145, y - 6); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255, 250, 225, 0.06)';
  for (let x = -130; x < 130; x += 18) {
    ctx.beginPath(); ctx.moveTo(x, -124); ctx.lineTo(x + 12, 170); ctx.stroke();
  }

  // Deep head/chin ambient occlusion cast shadow across upper chest & shoulders
  const chinAO = ctx.createRadialGradient(0, -130, 38, 0, -108, 132);
  chinAO.addColorStop(0, 'rgba(43, 35, 32, 0.16)');
  chinAO.addColorStop(1, 'rgba(18, 20, 14, 0)');
  ctx.fillStyle = chinAO;
  ctx.fillRect(-140, -130, 280, 96);

  // Bottom hem rounded underside shadow
  const hemAO = ctx.createLinearGradient(0, 108, 0, 168);
  hemAO.addColorStop(0, 'rgba(16, 18, 12, 0)');
  hemAO.addColorStop(1, 'rgba(43, 35, 32, 0.14)');
  ctx.fillStyle = hemAO;
  ctx.fillRect(-140, 108, 280, 62);

  // Natural curved clothing folds (shoulders, armpits & belly gathering above belt!)
  drawFoldPair(-112, -82, -78, -62, -52, -70, 0.34, 4.0);
  drawFoldPair(112, -78, 82, -58, 56, -68, 0.38, 4.2);
  drawFoldPair(-108, 12, -62, 22, -20, 10, 0.42, 4.6);
  drawFoldPair(108, 10, 62, 22, 22, 11, 0.46, 4.8);
  drawFoldPair(-96, 68, -50, 82, -16, 70, 0.36, 4.2);
  drawFoldPair(98, 66, 54, 80, 18, 68, 0.40, 4.4);

  if (isCustomRole()) { drawRoleTorso('front', 0); drawRoleDepthRim({ nlx:-56, nrx:56, tlx:-116, trx:116, lcpx:-140, lcpy:12, rcpx:140, rcpy:12, blx:-118, bly:126, brx:118, bry:126 }); ctx.restore(); return; }
  if (isFarmer()) {
    drawFarmerSashAndPants(0, 'front');
    ctx.fillStyle = '#9c4f3c'; ctx.strokeStyle = INK; ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.moveTo(-48, -124); ctx.quadraticCurveTo(0, -104, 48, -124);
    ctx.lineTo(42, -108); ctx.quadraticCurveTo(0, -88, -42, -108);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#b4654f'; ctx.strokeStyle = 'rgba(34, 18, 12, 0.72)'; ctx.lineWidth = 2.8;
    ctx.fillRect(-11, -102, 22, 74); ctx.strokeRect(-11, -102, 22, 74);
    ctx.fillStyle = '#f5e6d3';
    for (const by of [-86, -64, -42]) {
      ctx.beginPath(); ctx.arc(0, by, 4.2, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#3b2416'; ctx.lineWidth = 1.6; ctx.stroke();
    }
    ctx.fillStyle = '#dc2626'; ctx.strokeStyle = INK; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(-22, -98); ctx.lineTo(-36, -56); ctx.lineTo(-18, -52); ctx.lineTo(-8, -92); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-54, -118); ctx.quadraticCurveTo(0, -90, 54, -118); ctx.lineTo(42, -100); ctx.quadraticCurveTo(0, -78, -42, -100); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#b86a54'; ctx.strokeStyle = 'rgba(38, 20, 14, 0.78)'; ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(36, -54); ctx.lineTo(84, -54); ctx.lineTo(84, -18);
    ctx.quadraticCurveTo(60, -2, 36, -18); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 232, 214, 0.55)'; ctx.lineWidth = 1.8; ctx.setLineDash([4, 3]);
    ctx.beginPath(); ctx.moveTo(41, -48); ctx.lineTo(79, -48); ctx.stroke();
    ctx.setLineDash([]);
    drawFarmerTowel(0, false);
    if (state.grit) {
      ctx.fillStyle = 'rgba(56, 36, 22, 0.25)';
      for (const [gx, gy, r] of [[-58, -16, 4.2], [-22, 82, 4.5], [48, 12, 3.6], [64, 108, 4.0]]) {
        ctx.beginPath(); ctx.arc(gx, gy, r, 0, Math.PI * 2); ctx.fill();
      }
    }
    if (state.rim) {
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.strokeStyle = 'rgba(255, 242, 214, 0.42)'; ctx.lineWidth = 5.6;
      ctx.beginPath(); ctx.moveTo(-54, -125); ctx.lineTo(-109, -99); ctx.quadraticCurveTo(-131, 12, -111, 120); ctx.stroke();
      ctx.strokeStyle = 'rgba(182, 206, 224, 0.20)'; ctx.lineWidth = 4.0;
      ctx.beginPath(); ctx.moveTo(54, -125); ctx.lineTo(109, -99); ctx.quadraticCurveTo(131, 14, 111, 120); ctx.stroke();
    }
    ctx.restore();
    return;
  }

  // V-collar lapels with drop shadows underneath
  ctx.fillStyle = 'rgba(18, 20, 14, 0.32)';
  ctx.beginPath();
  ctx.moveTo(-60, -124); ctx.lineTo(-8, -74); ctx.lineTo(8, -74); ctx.lineTo(60, -124);
  ctx.closePath(); ctx.fill();

  ctx.strokeStyle = INK;
  ctx.lineWidth = 4.2;
  ctx.fillStyle = isPNP() ? '#79a1bf' : (isFarmer() ? '#c7775f' : '#828a67');
  ctx.beginPath();
  ctx.moveTo(-58, -124); ctx.lineTo(-12, -82); ctx.lineTo(0, -106); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = isPNP() ? '#5c83a3' : (isFarmer() ? '#a85b46' : '#6f7757');
  ctx.beginPath();
  ctx.moveTo(58, -124); ctx.lineTo(12, -82); ctx.lineTo(0, -106); ctx.closePath(); ctx.fill(); ctx.stroke();

  // Center button placket + subtle shadow edge + buttons
  ctx.fillStyle = 'rgba(18, 20, 14, 0.16)';
  ctx.fillRect(-10, -92, 30, 252);
  ctx.strokeStyle = 'rgba(26, 28, 20, 0.70)';
  ctx.lineWidth = 3;
  ctx.fillStyle = isPNP() ? '#6c92b0' : (isFarmer() ? '#b4654f' : '#858d6a');
  ctx.fillRect(-14, -92, 28, 252);
  ctx.strokeRect(-14, -92, 28, 252);
  ctx.fillStyle = '#2c2f27';
  for (const by of [-62, -24, 16, 66, 108]) {
    ctx.beginPath(); ctx.arc(0, by, 4.8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.beginPath(); ctx.arc(-1.4, by - 1.4, 1.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2c2f27';
  }

  // Two raised chest pockets with drop shadows underneath body & flap!
  for (const sx of [28]) {
    // Cast shadow under pocket
    ctx.fillStyle = 'rgba(18, 20, 12, 0.28)';
    ctx.fillRect(sx + 4, -50, 52, 54);
    // Pocket pouch gradient
    const pg = ctx.createLinearGradient(sx, -56, sx + 52, -2);
    pg.addColorStop(0, isPNP() ? '#7ca3c0' : (isFarmer() ? '#cf7f67' : '#969e79'));
    pg.addColorStop(1, isPNP() ? '#4f738f' : (isFarmer() ? '#944d3b' : '#6f7757'));
    ctx.fillStyle = pg;
    ctx.strokeStyle = 'rgba(26, 28, 20, 0.78)';
    ctx.lineWidth = 3;
    ctx.fillRect(sx, -56, 52, 54);
    ctx.strokeRect(sx, -56, 52, 54);
    // Shadow directly under pointed flap
    ctx.fillStyle = 'rgba(18, 20, 12, 0.24)';
    ctx.beginPath();
    ctx.moveTo(sx, -38); ctx.lineTo(sx + 52, -38); ctx.lineTo(sx + 26, -24); ctx.closePath(); ctx.fill();
    // Pointed flap
    ctx.beginPath();
    ctx.moveTo(sx - 2, -56); ctx.lineTo(sx + 54, -56); ctx.lineTo(sx + 54, -40);
    ctx.lineTo(sx + 26, -31); ctx.lineTo(sx - 2, -40); ctx.closePath();
    ctx.fillStyle = isPNP() ? '#668fae' : (isFarmer() ? '#b4654f' : '#858d69'); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#2b2d24';
    ctx.beginPath(); ctx.arc(sx + 26, -42, 3.2, 0, Math.PI * 2); ctx.fill();
  }

  if (isPNP()) {
    // Sloped dark navy shoulder epaulets hugging the natural shoulder line
    ctx.fillStyle = '#1e293b'; ctx.strokeStyle = INK; ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-110, -103); ctx.lineTo(-66, -119); ctx.lineTo(-61, -108); ctx.lineTo(-104, -92);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(110, -103); ctx.lineTo(66, -119); ctx.lineTo(61, -108); ctx.lineTo(104, -92);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Gold PNP Shield Badge on left chest + Dark Navy Nameplate on right chest!
    ctx.fillStyle = '#eab308'; ctx.strokeStyle = '#713f12'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-58, -90); ctx.lineTo(-42, -84); ctx.lineTo(-45, -66); ctx.lineTo(-58, -56); ctx.lineTo(-71, -66); ctx.lineTo(-74, -84); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1e3a8a'; ctx.beginPath(); ctx.arc(-58, -74, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0f172a'; ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 2;
    ctx.fillRect(30, -82, 52, 16); ctx.strokeRect(30, -82, 52, 16);
    ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 9px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('DELA CRUZ', 56, -71);
  }

  // Waist belt with soft shadow above/below + curved 3D shading + metallic buckle
  ctx.fillStyle = 'rgba(16, 18, 12, 0.34)';
  ctx.fillRect(-140, 48, 280, 10);
  const bg = ctx.createLinearGradient(-136, 0, 136, 0);
  const _bs = getBeltStops();
  bg.addColorStop(0, _bs[0]); bg.addColorStop(0.5, _bs[1]); bg.addColorStop(1, _bs[2]);
  ctx.fillStyle = bg;
  ctx.strokeStyle = INK; ctx.lineWidth = 4.2;
  ctx.fillRect(-140, 26, 280, 24); ctx.strokeRect(-140, 26, 280, 24);
  // Subtle belt loops
  for (const lx of [-86, 86]) {
    ctx.fillStyle = isPNP() ? '#223144' : (isFarmer() ? '#6e4c28' : '#737b58');
    ctx.fillRect(lx - 5, 22, 10, 32);
    ctx.strokeRect(lx - 5, 22, 10, 32);
  }
  // Metallic buckle with highlight glint
  ctx.fillStyle = '#b6bec9';
  ctx.fillRect(-18, 23, 36, 30); ctx.strokeRect(-18, 23, 36, 30);
  ctx.fillStyle = '#64748b';
  ctx.fillRect(-10, 29, 20, 18); ctx.strokeRect(-10, 29, 20, 18);
  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(-14, 27); ctx.lineTo(12, 27); ctx.stroke();

  // Lower flared coat pocket flaps & deep diagonal creases
  drawFoldPair(-104, 62, -46, 94, -48, 152, 0.44, 3.8);
  drawFoldPair(104, 60, 46, 94, 48, 152, 0.48, 3.8);

  if (state.grit) {
    ctx.fillStyle = 'rgba(48, 38, 26, 0.30)';
    for (const [gx, gy, r] of [[-18, -68, 4.2], [12, -52, 3.4], [-34, 92, 5.2], [22, 118, 4.0], [-58, -22, 3.2], [74, 82, 3.6]]) {
      ctx.beginPath(); ctx.arc(gx, gy, r, 0, Math.PI * 2); ctx.fill();
    }
  }

  // Sunlit left inner rim highlight + faint right bounce-light edge
  if (state.rim) {
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(255, 248, 212, 0.46)';
    ctx.lineWidth = 6.0;
    ctx.beginPath();
    ctx.moveTo(-54, -125);
    ctx.lineTo(-109, -99);
    ctx.quadraticCurveTo(-131, 12, -111, 120);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(182, 206, 224, 0.24)';
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(54, -125);
    ctx.lineTo(109, -99);
    ctx.quadraticCurveTo(131, 14, 111, 120);
    ctx.stroke();
  }
  ctx.restore();
})();
  ctx.restore();
}

function drawPullTorso(isSideProfile = false) {
  const __bc = getBodyCfg();
  ctx.save();
  ctx.scale(__bc.torsoW, __bc.torsoH);
  (function() {
  // Deep barrel-shaped cylindrical gradient wrapping front-to-back!
  const tg = ctx.createLinearGradient(-122, -40, 138, 50);
  const _ts = getTorsoStops();
  tg.addColorStop(0.0, _ts[0]);
  tg.addColorStop(0.28, _ts[1]);
  tg.addColorStop(0.62, _ts[2]);
  tg.addColorStop(0.88, _ts[3]);
  tg.addColorStop(1.0, _ts[4]);

  ctx.fillStyle = tg;
  ctx.strokeStyle = INK;
  ctx.lineWidth = (TOON_ON() ? 12.5 : 10.5); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const _torsoTrace = () => { if (!tracePinoyTorsoPath(-6)) {
    const _s = -6;
    ctx.beginPath();
    ctx.moveTo(-76 + _s, -116);
    ctx.quadraticCurveTo(0 + _s, -142, 76 + _s, -116);
    ctx.bezierCurveTo(96 + _s, -58, 114 + _s, 28, 108 + _s, 94);
    ctx.bezierCurveTo(100 + _s, 148, 56 + _s, 166, 0 + _s, 166);
    ctx.bezierCurveTo(-56 + _s, 166, -100 + _s, 148, -108 + _s, 94);
    ctx.bezierCurveTo(-114 + _s, 28, -96 + _s, -58, -76 + _s, -116);
    ctx.closePath();
  } };
  strokeAsymTorso(ctx, _torsoTrace, INK, 4.2, 20, -10, 6);

  ctx.save();
  ctx.clip();

  // Radial sunlit chest/shoulder dome highlight
  const dome = ctx.createRadialGradient(-34, -46, 10, -18, -28, 148);
  dome.addColorStop(0, 'rgba(245, 248, 214, 0.28)');
  dome.addColorStop(1, 'rgba(245, 248, 214, 0)');
  ctx.fillStyle = dome;
  ctx.fillRect(-130, -138, 290, 308);

  // Subtle heavy woven wool texture curving along barrel shape
  ctx.strokeStyle = 'rgba(34, 38, 24, 0.14)';
  ctx.lineWidth = 1.9;
  for (let y = -128; y < 156; y += 13) {
    ctx.beginPath(); ctx.moveTo(-130, y); ctx.quadraticCurveTo(10, y + 18, 146, y - 6); ctx.stroke();
  }

  // Head/chin ambient occlusion shadow on top of tunic
  const chinAO = ctx.createRadialGradient(-6, -130, 34, -2, -108, 126);
  chinAO.addColorStop(0, 'rgba(43, 35, 32, 0.16)');
  chinAO.addColorStop(1, 'rgba(18, 20, 12, 0)');
  ctx.fillStyle = chinAO;
  ctx.fillRect(-130, -130, 280, 96);

  if (isCustomRole()) { drawRoleTorso('side', 12, 1.0); drawRoleDepthRim({ nlx:-42, nrx:36, tlx:-102, trx:86, lcpx:-126, lcpy:10, rcpx:152, rcpy:8, blx:-108, bly:128, brx:116, bry:132 }); ctx.restore(); return; }
  if (isFarmer()) {
    drawFarmerSashAndPants(12, 'side');
    ctx.fillStyle = '#b86a54'; ctx.strokeStyle = 'rgba(38, 20, 14, 0.78)'; ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(42, -54); ctx.lineTo(86, -54); ctx.lineTo(86, -20);
    ctx.quadraticCurveTo(64, -4, 42, -20); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#dc2626'; ctx.strokeStyle = INK; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.moveTo(-40, -118); ctx.quadraticCurveTo(18, -86, 68, -112); ctx.lineTo(54, -92); ctx.quadraticCurveTo(10, -70, -32, -98); ctx.closePath(); ctx.fill(); ctx.stroke();
    drawFarmerTowel(10, false);
    ctx.restore();
    return;
  }

  // Pedro-style rotated front placket + buttons + collar along the facing front edge!
  if (isSideProfile) {
    ctx.save();
    ctx.translate(54, 0);
    ctx.scale(0.82, 1);
    // Collar V-lapels
    ctx.fillStyle = isPNP() ? '#79a1bf' : '#828a67';
    ctx.strokeStyle = INK; ctx.lineWidth = 3.8;
    ctx.beginPath(); ctx.moveTo(-42, -124); ctx.lineTo(-4, -84); ctx.lineTo(6, -104); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = isPNP() ? '#5c83a3' : '#6f7757';
    ctx.beginPath(); ctx.moveTo(42, -124); ctx.lineTo(14, -84); ctx.lineTo(6, -104); ctx.closePath(); ctx.fill(); ctx.stroke();
    // Button placket & buttons
    ctx.fillStyle = isPNP() ? '#6c92b0' : '#858d6a';
    ctx.strokeStyle = 'rgba(26, 28, 20, 0.72)'; ctx.lineWidth = 2.8;
    ctx.fillRect(-10, -90, 22, 248); ctx.strokeRect(-10, -90, 22, 248);
    ctx.fillStyle = '#2c2f27';
    for (const by of [-62, -24, 16, 66, 108]) {
      ctx.beginPath(); ctx.arc(1, by, 4.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.beginPath(); ctx.arc(-0.4, by - 1.4, 1.4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#2c2f27';
    }
    ctx.restore();
  }

  // Side chest pocket + flap (visible on rounded 3/4 side silhouette!)
  ctx.fillStyle = 'rgba(18, 20, 12, 0.26)';
  ctx.fillRect(42, -52, 48, 52);
  ctx.fillStyle = isPNP() ? '#6c92b0' : (isFarmer() ? '#b4654f' : '#858d69');
  ctx.strokeStyle = 'rgba(26, 28, 20, 0.72)';
  ctx.lineWidth = 2.8;
  ctx.fillRect(38, -56, 48, 50);
  ctx.strokeRect(38, -56, 48, 50);
  ctx.beginPath();
  ctx.moveTo(36, -56); ctx.lineTo(88, -56); ctx.lineTo(88, -42); ctx.lineTo(62, -33); ctx.lineTo(36, -42); ctx.closePath();
  ctx.fillStyle = isPNP() ? '#5c83a3' : (isFarmer() ? '#944d3b' : '#7b8360'); ctx.fill(); ctx.stroke();

  // Dynamic curved clothing folds following the leaning barrel torso!
  drawFoldPair(-96, -56, -24, -44, 34, -64, 0.36, 4.2);
  drawFoldPair(-108, 8, -28, 24, 52, 8, 0.46, 4.8);
  drawFoldPair(-102, 74, -24, 96, 62, 74, 0.42, 4.6);
  drawFoldPair(-92, 108, -16, 124, 68, 104, 0.36, 4.0);

  // Bottom hem rounded underside shadow
  const hemAO = ctx.createLinearGradient(0, 108, 0, 166);
  hemAO.addColorStop(0, 'rgba(16, 18, 12, 0)');
  hemAO.addColorStop(1, 'rgba(43, 35, 32, 0.15)');
  ctx.fillStyle = hemAO;
  ctx.fillRect(-130, 108, 280, 62);

  // Curved waist belt + shadow underneath + side buckle/loop!
  ctx.fillStyle = 'rgba(14, 16, 10, 0.38)';
  ctx.beginPath();
  ctx.moveTo(-130, 56); ctx.quadraticCurveTo(20, 86, 145, 48);
  ctx.lineTo(145, 62); ctx.quadraticCurveTo(20, 100, -130, 68);
  ctx.closePath(); ctx.fill();

  const bg = ctx.createLinearGradient(-120, 0, 140, 0);
  const _bs = getBeltStops();
  bg.addColorStop(0, _bs[0]); bg.addColorStop(0.55, _bs[1]); bg.addColorStop(1, _bs[2]);
  ctx.fillStyle = bg;
  ctx.strokeStyle = INK; ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(-130, 32); ctx.quadraticCurveTo(20, 56, 145, 22);
  ctx.lineTo(145, 48); ctx.quadraticCurveTo(20, 82, -130, 58);
  ctx.closePath(); ctx.fill(); ctx.stroke();

  // Side belt loop & buckle edge
  ctx.fillStyle = '#9ca3af';
  ctx.fillRect(68, 24, 16, 26); ctx.strokeRect(68, 24, 16, 26);

  if (state.grit) {
    ctx.fillStyle = 'rgba(48, 38, 26, 0.28)';
    for (const [gx, gy, r] of [[-42, -14, 4.0], [-12, 82, 4.6], [28, 108, 3.8], [58, -16, 3.4]]) {
      ctx.beginPath(); ctx.arc(gx, gy, r, 0, Math.PI * 2); ctx.fill();
    }
  }

  // Sunlit left back rim highlight + cool far-chest bounce sliver (follows sloped shoulders!)
  if (state.rim) {
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(255, 248, 212, 0.46)';
    ctx.lineWidth = 6.0;
    ctx.beginPath();
    ctx.moveTo(-40, -125);
    ctx.lineTo(-95, -99);
    ctx.quadraticCurveTo(-117, 10, -101, 123);
    ctx.stroke();

    if (isSideProfile) {
      ctx.strokeStyle = 'rgba(182, 206, 224, 0.26)';
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(34, -125);
      ctx.lineTo(79, -99);
      ctx.quadraticCurveTo(143, 8, 109, 127);
      ctx.stroke();
    }
  }
  ctx.restore();
})();
  ctx.restore();
}




function drawFootShadow(x, y, liftAmt = 0, w = 38) {
  const s = Math.max(0.45, 1 - liftAmt * 0.45);
  ctx.save();
  ctx.fillStyle = `rgba(14, 16, 10, ${0.42 * s})`;
  ctx.beginPath();
  ctx.ellipse(x, y, w * s, 9.5 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBootAngle(x, y, dir = 1, rotDeg = 0, angleDeg = 0, liftAmt = 0, scale = 1.0) {
  // Continuous 0° (Front) -> 45° (3/4 Front) -> 90° (Side) -> 135° (3/4 Back) -> 180° (Back) combat boot!
  const a = Math.max(0, Math.min(180, angleDeg));
  if (a <= 4) { drawBoot(x, y, dir, rotDeg, 'front'); return; }
  if (a >= 176) { drawBackBoot(x, y, liftAmt, scale); return; }
  if (Math.abs(a - 90) <= 5) { drawBoot(x, y, dir, rotDeg, 'side'); return; }

  const lerp = (u, v, k) => u + (v - u) * k;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotDeg * Math.PI / 180);
  ctx.scale(dir * scale, scale);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (state.refShoes || state.barefoot) { ctx.restore(); drawReplaceFoot(x, y, dir, a); return; }

  if (a < 90) {
    // Smooth 0° (Front) -> 45° (3/4 Front) -> 90° (Side) — matches front & side boot height/width exactly!
    const k = a / 90;
    const toeX = lerp(22, 38, k);
    const heelX = lerp(-22, -22, k);
    const soleL = lerp(-24, -24, k), soleR = lerp(24, 40, k);
    const cuffL = lerp(-18, -20, k), cuffR = lerp(18, 12, k);

    const g = ctx.createLinearGradient(heelX, -31, toeX, 20);
    const _bt = getBootStops();
    g.addColorStop(0.0, _bt[0]); g.addColorStop(0.45, _bt[1]); g.addColorStop(1.0, _bt[2]);
    ctx.fillStyle = g;
    ctx.strokeStyle = INK; ctx.lineWidth = 7.5;
    ctx.beginPath();
    ctx.moveTo(cuffL, -31); ctx.lineTo(cuffR, -31);
    ctx.lineTo(lerp(20, 15, k), -10);
    ctx.quadraticCurveTo(lerp(26, 35, k), lerp(2, -8, k), toeX, 8);
    ctx.lineTo(toeX, 14); ctx.lineTo(heelX, 14);
    ctx.quadraticCurveTo(lerp(-26, -24, k), 2, lerp(-20, -20, k), -10);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Rubber sole matching front/side/back (bottom at +21)
    ctx.fillStyle = '#25211c'; ctx.strokeStyle = INK; ctx.lineWidth = 5.4;
    ctx.beginPath();
    ctx.roundRect(soleL, 10, soleR - soleL, 11, 5);
    ctx.fill(); ctx.stroke();

    // Stitched cuff + laces sliding horizontally across the rounded toe!
    ctx.strokeStyle = 'rgba(20, 16, 12, 0.52)'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(cuffL + 4, -21); ctx.lineTo(cuffR - 2, -21); ctx.stroke();
    const laceShift = lerp(0, 10, k);
    ctx.strokeStyle = 'rgba(30, 22, 14, 0.72)'; ctx.lineWidth = 2.5;
    for (let i = 0; i < 3; i++) {
      const ly = -14 + i * 5.5;
      ctx.beginPath();
      ctx.moveTo(laceShift - lerp(7, 3, k) + i * lerp(0, 3.5, k), ly);
      ctx.lineTo(laceShift + lerp(7, 5, k) + i * lerp(0, 3.5, k), ly - k * 1.5);
      ctx.stroke();
    }
    if (state.rim) {
      ctx.strokeStyle = 'rgba(255, 240, 212, 0.44)'; ctx.lineWidth = 3.4;
      ctx.beginPath(); ctx.moveTo(lerp(-12, 16, k), lerp(2, -3, k)); ctx.quadraticCurveTo(lerp(-3, 28, k), -2, lerp(8, 32, k), lerp(1, 5, k)); ctx.stroke();
    }
  } else {
    // Smooth 90° (Side) -> 135° (3/4 Back) -> 180° (Back) — matches side & back boot height/width exactly!
    const k = (a - 90) / 90;
    const toeX = lerp(38, 22, k);
    const heelX = lerp(-22, -22, k);
    const cuffL = lerp(-20, -20, k), cuffR = lerp(12, 20, k);
    const toeY = lerp(10, 12, k);
    const heelY = lerp(14, 14, k);

    // Pull tab peeking at the back of the ankle cuff
    const seamX = lerp(-16, 0, k);
    ctx.fillStyle = '#2b251f';
    ctx.strokeStyle = INK; ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.roundRect(seamX - 5, -38, 10, 9, 3);
    ctx.fill(); ctx.stroke();

    // Main leather boot body: rounded heel cup facing us, angled toe pointing away-right/left
    const g = ctx.createLinearGradient(heelX, -31, toeX, 18);
    const _bt = getBootStops();
    g.addColorStop(0.0, _bt[0]);
    g.addColorStop(0.55, _bt[1]);
    g.addColorStop(1.0, _bt[2]);
    ctx.fillStyle = g;
    ctx.strokeStyle = INK; ctx.lineWidth = 7.4;
    ctx.beginPath();
    ctx.moveTo(cuffL, -31);
    ctx.lineTo(cuffR, -31);
    ctx.quadraticCurveTo(lerp(18, 22, k), -14, lerp(30, 22, k), -6);
    ctx.quadraticCurveTo(lerp(40, 25, k), -1, toeX, toeY - 2);
    ctx.lineTo(toeX, toeY + 2);
    ctx.lineTo(heelX, heelY);
    ctx.quadraticCurveTo(lerp(-24, -24, k), 4, cuffL, -31);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Curved vertical back heel seam + subtle ankle collar stitch
    ctx.strokeStyle = 'rgba(22, 18, 12, 0.58)'; ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(seamX, -26);
    ctx.quadraticCurveTo(seamX - (1 - k) * 2, -6, seamX, 11);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(20, 16, 12, 0.36)'; ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(cuffL + 4, -21);
    ctx.lineTo(cuffR - 4, -21);
    ctx.stroke();

    // Dark thick rubber lugged sole matched to diagonal 3/4 stance
    const soleH = 11 + liftAmt * 5;
    ctx.fillStyle = '#25211c'; ctx.strokeStyle = INK; ctx.lineWidth = 5.2;
    ctx.beginPath();
    ctx.roundRect(heelX - 2, 10 + liftAmt * 2, (toeX - heelX) + 5, soleH, 5);
    ctx.fill(); ctx.stroke();
    // Subtle tread grooves when foot lifts during walk
    if (liftAmt > 0.16) {
      ctx.strokeStyle = 'rgba(98, 90, 80, 0.58)'; ctx.lineWidth = 2.2;
      const midY = 10 + liftAmt * 2 + soleH * 0.52;
      ctx.beginPath();
      ctx.moveTo(heelX + 5, midY);
      ctx.lineTo(toeX - 4, midY);
      ctx.stroke();
    }
    if (state.rim) {
      ctx.strokeStyle = 'rgba(255, 240, 212, 0.34)'; ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.moveTo(cuffL + 6, -24);
      ctx.quadraticCurveTo(seamX - 6, -10, heelX + 6, 4);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawBackBoot(x, y, liftAmt = 0, scale = 1.0) {
  // Back-view combat boot showing rounded heel cup, vertical seam + pull tab, and lugged rubber sole!
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (state.refShoes || state.barefoot) { ctx.restore(); drawReplaceFoot(x, y, 1, 180); return; }

  const bg = ctx.createLinearGradient(-22, -31, 22, 18);
  const _bt = getBootStops();
  bg.addColorStop(0.0, _bt[0]); bg.addColorStop(0.6, _bt[1]); bg.addColorStop(1.0, _bt[2]);
  ctx.fillStyle = bg;
  ctx.strokeStyle = INK; ctx.lineWidth = 7.5;
  ctx.beginPath();
  ctx.roundRect(-22, -31, 44, 43, 10);
  ctx.fill(); ctx.stroke();

  // Center back stitched heel seam + pull tab loop
  ctx.strokeStyle = 'rgba(22, 18, 12, 0.65)'; ctx.lineWidth = 2.8;
  ctx.beginPath(); ctx.moveTo(0, -25); ctx.lineTo(0, 8); ctx.stroke();
  ctx.fillStyle = '#2b251f';
  ctx.fillRect(-5, -37, 10, 8);

  // Dark thick rubber heel sole matching front & side (bottom at +21)
  ctx.fillStyle = '#25211c';
  ctx.strokeStyle = INK; ctx.lineWidth = 5.4;
  ctx.beginPath();
  ctx.roundRect(-24, 10 + liftAmt * 2, 48, 11 + liftAmt * 5, 5);
  ctx.fill(); ctx.stroke();
  // Subtle tread grooves when lifted
  if (liftAmt > 0.2) {
    ctx.strokeStyle = 'rgba(90, 82, 74, 0.55)'; ctx.lineWidth = 2.2;
    for (const ty of [14, 18]) {
      ctx.beginPath(); ctx.moveTo(-16, ty + liftAmt * 2); ctx.lineTo(16, ty + liftAmt * 2); ctx.stroke();
    }
  }
  if (state.rim) {
    ctx.strokeStyle = 'rgba(255, 232, 200, 0.28)'; ctx.lineWidth = 3.0;
    ctx.beginPath(); ctx.moveTo(-15, -24); ctx.lineTo(-4, -24); ctx.stroke();
  }
  ctx.restore();
}

function drawKneelSoleBoot(x, y, tiltDeg = 0, scale = 1.0) {
  // Bottom-of-boot sole & tread facing straight at the camera (for kneeling back view matching image_3de200.jpg!)
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tiltDeg * Math.PI / 180);
  ctx.scale(scale, scale);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (state.refShoes || state.barefoot) { ctx.restore(); drawReplaceFoot(x, y, 1, 0); return; }

  // Warm brown leather boot heel/upper wrap peeking cleanly behind the sole rim
  const _bt = getBootStops();
  const lg = ctx.createLinearGradient(-22, -36, 22, 16);
  lg.addColorStop(0, _bt[0]);
  lg.addColorStop(0.55, _bt[1]);
  lg.addColorStop(1, _bt[2]);
  ctx.fillStyle = lg;
  ctx.strokeStyle = INK; ctx.lineWidth = 6.0;
  ctx.beginPath();
  ctx.roundRect(-23, -36, 46, 54, 15);
  ctx.fill(); ctx.stroke();

  // Main upright rubber sole facing camera (wider rounded forefoot + clean narrow arch + sturdy heel)
  ctx.fillStyle = '#25211c';
  ctx.strokeStyle = INK; ctx.lineWidth = 5.6;
  ctx.beginPath();
  ctx.moveTo(-17, -25);
  ctx.quadraticCurveTo(0, -33, 17, -25);
  ctx.quadraticCurveTo(22, -13, 16, -2);
  ctx.quadraticCurveTo(12, 5, 15, 14);
  ctx.quadraticCurveTo(17, 25, 0, 26);
  ctx.quadraticCurveTo(-17, 25, -15, 14);
  ctx.quadraticCurveTo(-12, 5, -16, -2);
  ctx.quadraticCurveTo(-22, -13, -17, -25);
  ctx.closePath();
  ctx.fill(); ctx.stroke();

  // Crisp rubber lug tread grooves across forefoot & heel
  ctx.strokeStyle = 'rgba(130, 120, 108, 0.78)';
  ctx.lineWidth = 2.8;
  for (const gy of [-19, -12, -5]) {
    ctx.beginPath();
    ctx.moveTo(-11, gy);
    ctx.lineTo(11, gy);
    ctx.stroke();
  }
  for (const gy of [10, 17]) {
    ctx.beginPath();
    ctx.moveTo(-9, gy);
    ctx.lineTo(9, gy);
    ctx.stroke();
  }
  // Arch recess highlight
  ctx.fillStyle = 'rgba(10, 10, 12, 0.45)';
  ctx.beginPath();
  ctx.ellipse(0, 3, 10, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
function drawBackHead(hx, hy, tiltDeg = 0, yaw = 0) {
  ctx.save();
  ctx.translate(hx, hy);
  ctx.rotate(tiltDeg * Math.PI / 180);

  const ywRaw = Math.max(-1, Math.min(1, yaw));
  const mirrorLeft = ywRaw < 0;
  // Canonical RIGHT-facing back-head coordinates (yw >= 0):
  //   - Back of head / hair / thick contour on LEFT (-X)
  //   - Peeking face / cheek lines / thin contour on RIGHT (+X)
  // For yaw < 0 (back34_left, walk_back34_left, back34_look_left), mirror the whole
  // back head so contour, hair, cheek, sideburn, and cap match the mirrored torso.
  if (mirrorLeft) ctx.scale(-1, 1);
  const yw = Math.abs(ywRaw);
  const yAbs = yw;

  // Ears removed across all characters

  // Lower neck/head base circle
  const hg = ctx.createRadialGradient(-36 + yw * 18, -20, 14, 24 + yw * 12, 28, 150);
  const _sk = getSkinStops();
  hg.addColorStop(0, _sk[0]);
  hg.addColorStop(0.65, _sk[1]);
  hg.addColorStop(1, _sk[2]);
  ctx.fillStyle = hg;
  ctx.beginPath();
  ctx.ellipse(0, 0, 114, 96, 0, 0, Math.PI * 2);
  ctx.fill();
  drawAsymHeadContour(ctx, 0, 0, 114, 96, INK, 2.6, 19.0);

  // Detailed textured dark back hair covering down to the nape (matches image_64b9dd.jpg ref!)
  const hairShift = yw * 28;
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(0, 0, 111, 93, 0, 0, Math.PI * 2);
  ctx.clip();

  // Subtle vertical cheek sketch lines on the peeking face side during 3/4 back turns
  if (yAbs > 0.14) {
    const cheekSign = 1;
    const cxBase = cheekSign * 78;
    ctx.save();
    ctx.strokeStyle = 'rgba(110, 96, 86, 0.36)';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cxBase, -6); ctx.lineTo(cxBase + cheekSign * 4, 24); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cxBase - cheekSign * 11, 0); ctx.lineTo(cxBase - cheekSign * 7, 28); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cxBase - cheekSign * 21, 10); ctx.lineTo(cxBase - cheekSign * 18, 30); ctx.stroke();
    ctx.restore();
  }

  // Solid silky charcoal-black hair block wrapping lower down to cover the nape/batok
  // Skip for Pinoy cast so each character draws their OWN distinct hair style & color in drawPinoyHeadwear()!
  if (!isPinoyCast()) {
  const hairG = ctx.createRadialGradient(-22 + hairShift * 0.4, -14, 16, 10 + hairShift * 0.3, 18, 134);
  hairG.addColorStop(0.0, '#2a2d35');
  hairG.addColorStop(0.45, '#191b20');
  hairG.addColorStop(1.0, '#0f1014');
  ctx.fillStyle = hairG;

  const _turnK = yw <= 0.10 ? 0 : Math.min(1, (yw - 0.10) / 0.90);
  const _turnEase = (1 - Math.exp(-3.0 * _turnK)) / (1 - Math.exp(-3.0));
  const leftEdge = -118;
  const rightEdge = 118 - _turnEase * 164; // 118 (full back) -> ~23 (0.34 3/4 back) -> -46 (profile)
  const midX = (leftEdge + rightEdge) * 0.5;
  const w = rightEdge - leftEdge;
  const faceSideDrop = 58 - _turnEase * 24;
  const backSideDrop = 62;
  const napeBase = 80;
  const tuftAmp = 9;
  ctx.beginPath();
  ctx.moveTo(leftEdge, -48);
  ctx.lineTo(rightEdge + _turnEase * 16, -48);
  // Soft rounded curve down the temple/cheek (replaces sharp vertical straight cut on 3/4 back!)
  ctx.quadraticCurveTo(rightEdge + _turnEase * 22, -4, rightEdge, faceSideDrop);
  // Sweeping lower nape contour with soft organic feathered tufts covering the batok
  ctx.quadraticCurveTo(rightEdge - w * 0.08, faceSideDrop + 16, rightEdge - w * 0.22, napeBase - 6);
  ctx.quadraticCurveTo(rightEdge - w * 0.29, napeBase + tuftAmp, midX + w * 0.16, napeBase);
  ctx.quadraticCurveTo(midX + w * 0.06, napeBase + tuftAmp + 2, midX, napeBase + 2);
  ctx.quadraticCurveTo(midX - w * 0.07, napeBase + tuftAmp + 2, midX - w * 0.18, napeBase - 1);
  ctx.quadraticCurveTo(leftEdge + w * 0.28, napeBase + tuftAmp - 1, leftEdge + w * 0.20, napeBase - 6);
  ctx.quadraticCurveTo(leftEdge + w * 0.07, backSideDrop + 14, leftEdge, backSideDrop);
  ctx.closePath();
  ctx.fill();

  // Subtle curved sideburn/temple wedge on the peeking cheek side during 3/4 turns
  if (yAbs > 0.14) {
    const sgn = 1;
    ctx.fillStyle = '#15171c';
    ctx.beginPath();
    ctx.moveTo(sgn * 114, -44);
    ctx.lineTo(sgn * 66, -44);
    ctx.lineTo(sgn * 74, -8);
    ctx.lineTo(sgn * 114, -4);
    ctx.closePath();
    ctx.fill();
  }

  // Soft curved top-hair sheen arc (subtle illustrated polish, zero vertical stripes!)
  if (state.rim !== false) {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(leftEdge + w * 0.18, -28);
    ctx.quadraticCurveTo(midX - w * 0.12, -34, midX + w * 0.08, -26);
    ctx.stroke();
  }
  }
  ctx.restore();

  if (isPNP()) { drawPnpCap(false, true); ctx.restore(); return; }
  if (isFarmer()) { drawSalakot(false, true); ctx.restore(); return; }
  if (isDriver()) { drawDriverCap(false, true); ctx.restore(); return; }
  if (isEngineer()) { drawHardHat(false, true); ctx.restore(); return; }
  if (isDoctor()) { drawDoctorHeadwear(false, true); ctx.restore(); return; }
  if (isChef()) { drawChefToque(false, true); ctx.restore(); return; }
  if (isFirefighter()) { drawFireHelmet(false, true); ctx.restore(); return; }
  if (isRider()) { drawRiderHelmet(false, true); ctx.restore(); return; }
  if (isTeacher()) { drawTeacherHeadwear(false, true); ctx.restore(); return; }
  if (isBarista()) { drawBaristaCap(false, true); ctx.restore(); return; }
  if (isTanod()) { drawTanodCap(false, true); ctx.restore(); return; }
  if (isPinoyCast()) { drawPinoyHeadwear(false, true, yw); ctx.restore(); return; }

  // Detailed olive helmet / cap back dome with ribbed weaving, double strap band, and stitched cuff (matches image_6466b1.jpg!)
  const hShift = yw * 14;

  // Tiny peek of the green headlamp housing around the far edge on 3/4 back turns
  if (yAbs > 0.25) {
    const gs = 1;
    ctx.save();
    ctx.fillStyle = '#0e8f52';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.ellipse(gs * 116, -66, 12, 16, gs * 0.14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Main olive dome
  const domeG = ctx.createLinearGradient(-16 + hShift, -142, 16 + hShift, -24);
  domeG.addColorStop(0.0, '#969f7a');
  domeG.addColorStop(0.45, '#727b59');
  domeG.addColorStop(1.0, '#464d36');
  const _capTrace = () => {
    ctx.beginPath();
    ctx.moveTo(-124, -40 + yw * 3);
    ctx.quadraticCurveTo(-128 + hShift * 0.35, -138, hShift * 0.5, -144);
    ctx.quadraticCurveTo(128 + hShift * 0.35, -138, 124, -40 - yw * 3);
    ctx.quadraticCurveTo(hShift, -22, -124, -40 + yw * 3);
    ctx.closePath();
  };
  ctx.fillStyle = domeG;
  _capTrace();
  ctx.fill();

  // Horizontal ribbed/woven cap seams clipped inside dome
  ctx.save();
  _capTrace();
  ctx.clip();
  ctx.strokeStyle = 'rgba(38, 42, 28, 0.32)';
  ctx.lineWidth = 2.4;
  for (let ry = -126; ry <= -62; ry += 11) {
    ctx.beginPath();
    ctx.moveTo(-132, ry + yw * 2);
    ctx.quadraticCurveTo(hShift * 0.6, ry + 10, 132, ry - yw * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(244, 248, 224, 0.18)';
  ctx.lineWidth = 1.6;
  for (let ry = -122; ry <= -64; ry += 11) {
    ctx.beginPath();
    ctx.moveTo(-132, ry + yw * 2);
    ctx.quadraticCurveTo(hShift * 0.6, ry + 10, 132, ry - yw * 2);
    ctx.stroke();
  }
  ctx.restore();

  // Crisp outer cap dome contour
  ctx.strokeStyle = INK;
  ctx.lineWidth = 11.5;
  ctx.lineJoin = 'round';
  _capTrace();
  ctx.stroke();

  // Dark horizontal strap band around back of cap
  ctx.fillStyle = '#262922';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.moveTo(-125, -72 + yw * 3);
  ctx.quadraticCurveTo(hShift, -58, 125, -72 - yw * 3);
  ctx.lineTo(126, -53 - yw * 3);
  ctx.quadraticCurveTo(hShift, -38, -126, -53 + yw * 3);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Stitched olive lower cuff/brim band right beneath the strap
  const cuffG = ctx.createLinearGradient(-10, -56, 10, -24);
  cuffG.addColorStop(0.0, '#788160');
  cuffG.addColorStop(1.0, '#4f563e');
  ctx.fillStyle = cuffG;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(-126, -53 + yw * 3);
  ctx.quadraticCurveTo(hShift, -38, 126, -53 - yw * 3);
  ctx.lineTo(123, -34 - yw * 3);
  ctx.quadraticCurveTo(hShift, -18, -123, -34 + yw * 3);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Fine vertical stitch ticks curving along the lower cap cuff
  ctx.strokeStyle = 'rgba(28, 31, 22, 0.55)';
  ctx.lineWidth = 2.0;
  for (let i = -9; i <= 9; i++) {
    const t = i / 10;
    const x = t * 116;
    const curveY = (1 - t * t) * 14;
    const yawY = -t * yw * 3;
    ctx.beginPath();
    ctx.moveTo(x, -51 + curveY + yawY);
    ctx.lineTo(x * 0.985, -35 + curveY + yawY);
    ctx.stroke();
  }

  // Sunlit top-left rim sheen on cap crown
  if (state.rim) {
    ctx.strokeStyle = 'rgba(255, 252, 224, 0.48)';
    ctx.lineWidth = 5.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-98 + hShift * 0.4, -92);
    ctx.quadraticCurveTo(-46 + hShift * 0.4, -134, 34 + hShift * 0.4, -128);
    ctx.stroke();
  }
  ctx.restore();
}

function drawBackTorso(clothLag = 0) {
  const __bc = getBodyCfg();
  ctx.save();
  ctx.scale(__bc.torsoW, __bc.torsoH);
  (function() {
  const tg = ctx.createLinearGradient(-132, -35, 136, 44);
  const _ts = getTorsoStops();
  tg.addColorStop(0.0, _ts[0]);
  tg.addColorStop(0.32, _ts[1]);
  tg.addColorStop(0.68, _ts[2]);
  tg.addColorStop(1.0, _ts[4]);

  ctx.fillStyle = tg;
  ctx.strokeStyle = INK; ctx.lineWidth = (TOON_ON() ? 12.5 : 10.5); ctx.lineJoin = 'round';
  const _torsoTrace = () => { if (!tracePinoyTorsoPath(0)) {
    const _s = 0;
    ctx.beginPath();
    ctx.moveTo(-76 + _s, -116);
    ctx.quadraticCurveTo(0 + _s, -142, 76 + _s, -116);
    ctx.bezierCurveTo(96 + _s, -58, 114 + _s, 28, 108 + _s, 94);
    ctx.bezierCurveTo(100 + _s, 148, 56 + _s, 166, 0 + _s, 166);
    ctx.bezierCurveTo(-56 + _s, 166, -100 + _s, 148, -108 + _s, 94);
    ctx.bezierCurveTo(-114 + _s, 28, -96 + _s, -58, -76 + _s, -116);
    ctx.closePath();
  } };
  strokeAsymTorso(ctx, _torsoTrace, INK, 4.2, 20, -10, 6);

  ctx.save();
  ctx.clip();

  // Soft back ambient occlusion under helmet
  const neckAO = ctx.createRadialGradient(0, -130, 38, 0, -108, 128);
  neckAO.addColorStop(0, 'rgba(43, 35, 32, 0.16)');
  neckAO.addColorStop(1, 'rgba(18, 20, 14, 0)');
  ctx.fillStyle = neckAO; ctx.fillRect(-140, -130, 280, 96);

  if (isCustomRole()) { drawRoleTorso('back', 0); drawRoleDepthRim({ nlx:-56, nrx:56, tlx:-114, trx:114, lcpx:-138, lcpy:12, rcpx:138, rcpy:12, blx:-114, bly:126, brx:114, bry:126 }); ctx.restore(); return; }
  if (isFarmer()) {
    drawFarmerSashAndPants(0, 'back');
    ctx.strokeStyle = 'rgba(42, 22, 16, 0.32)'; ctx.lineWidth = 3.0;
    ctx.beginPath(); ctx.moveTo(-124, -68); ctx.quadraticCurveTo(0, -56, 124, -68); ctx.stroke();
    drawFoldPair(-96, -18, -44, -6 + clothLag * 0.25, -14, -14, 0.32, 3.8);
    drawFoldPair(96, -16, 44, -4 + clothLag * 0.25, 14, -14, 0.34, 3.8);
    ctx.fillStyle = '#dc2626'; ctx.strokeStyle = INK; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.moveTo(-48, -112); ctx.quadraticCurveTo(0, -86, 48, -112); ctx.lineTo(36, -96); ctx.quadraticCurveTo(0, -76, -36, -96); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-6, -86); ctx.lineTo(-20, -60); ctx.lineTo(-4, -56); ctx.lineTo(0, -82); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(6, -86); ctx.lineTo(22, -62); ctx.lineTo(6, -56); ctx.lineTo(0, -82); ctx.closePath(); ctx.fill(); ctx.stroke();
    drawFarmerTowel(0, true);
    ctx.restore();
    return;
  }

  // Subtle shoulder yoke + seam line
  ctx.fillStyle = 'rgba(20, 24, 16, 0.14)';
  ctx.fillRect(-130, -124, 260, 56);
  ctx.strokeStyle = 'rgba(26, 28, 20, 0.65)'; ctx.lineWidth = 3.2;
  ctx.beginPath(); ctx.moveTo(-128, -68); ctx.quadraticCurveTo(0, -56, 128, -68); ctx.stroke();

  // Center back vertical seam
  ctx.beginPath(); ctx.moveTo(0 + clothLag * 0.18, -64); ctx.lineTo(0, 162); ctx.stroke();
  if (isPNP()) {
    ctx.save();
    ctx.fillStyle = '#0f172a';
    ctx.font = '900 44px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PNP', clothLag * 0.1, -18);
    ctx.restore();
  }

  // Subtle back folds following movement
  drawFoldPair(-104, -18, -56, -6 + clothLag * 0.25, -18, -14, 0.36, 4.0);
  drawFoldPair(104, -16, 54, -4 + clothLag * 0.25, 18, -14, 0.38, 4.0);
  drawFoldPair(-96, 76, -42, 92 + clothLag * 0.3, -16, 142, 0.38, 4.2);
  drawFoldPair(96, 76, 42, 92 + clothLag * 0.3, 16, 142, 0.40, 4.2);

  // Horizontal back belt + cast shadow + belt loops
  ctx.fillStyle = 'rgba(43, 35, 32, 0.14)';
  ctx.fillRect(-140, 48, 280, 11);
  const bg = ctx.createLinearGradient(-136, 0, 136, 0);
  const _bs = getBeltStops(); bg.addColorStop(0, _bs[0]); bg.addColorStop(0.5, _bs[1]); bg.addColorStop(1, _bs[2]);
  ctx.fillStyle = bg; ctx.strokeStyle = INK; ctx.lineWidth = 4.2;
  ctx.fillRect(-140, 26, 280, 24); ctx.strokeRect(-140, 26, 280, 24);
  for (const lx of [-84, 0, 84]) {
    ctx.fillStyle = isPNP() ? '#223144' : (isFarmer() ? '#6e4c28' : '#6f7755');
    ctx.fillRect(lx - 6, 22, 12, 32); ctx.strokeRect(lx - 6, 22, 12, 32);
  }

  // Bottom hem shadow
  const hemAO = ctx.createLinearGradient(0, 108, 0, 168);
  hemAO.addColorStop(0, 'rgba(16, 18, 12, 0)');
  hemAO.addColorStop(1, 'rgba(43, 35, 32, 0.14)');
  ctx.fillStyle = hemAO; ctx.fillRect(-140, 108, 280, 62);

  if (state.rim) {
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(255, 248, 212, 0.42)'; ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-54, -125);
    ctx.lineTo(-107, -99);
    ctx.quadraticCurveTo(-129, 12, -107, 120);
    ctx.stroke();
  }
  ctx.restore();
})();
  ctx.restore();
}

function drawShovel(x, y, rotDeg = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotDeg * Math.PI / 180);

  // Wooden shaft handle
  ctx.fillStyle = '#d6b47e';
  ctx.strokeStyle = INK; ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(-8, -125, 16, 240, 6);
  ctx.fill(); ctx.stroke();
  // Lit wood stripe
  ctx.strokeStyle = 'rgba(255, 248, 220, 0.45)'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(-3, -118); ctx.lineTo(-3, 105); ctx.stroke();

  // Metal socket collar
  ctx.fillStyle = '#5c6470'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
  ctx.fillRect(-11, 102, 22, 28); ctx.strokeRect(-11, 102, 22, 28);

  // Iron spade blade with edge highlight
  const sg = ctx.createLinearGradient(-28, 130, 28, 200);
  sg.addColorStop(0, '#808896'); sg.addColorStop(1, '#3b424d');
  ctx.fillStyle = sg; ctx.strokeStyle = INK; ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-26, 128); ctx.lineTo(26, 128); ctx.lineTo(22, 186);
  ctx.quadraticCurveTo(0, 212, -22, 186); ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.42)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-18, 134); ctx.lineTo(-16, 182); ctx.stroke();
  ctx.restore();
}

function drawDynamite(x, y, rotDeg = 0, t = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotDeg * Math.PI / 180);

  // 3 red TNT sticks wrapped with black tape
  for (const dy of [-11, 0, 11]) {
    ctx.fillStyle = '#dc2626';
    ctx.strokeStyle = INK; ctx.lineWidth = 4.2;
    ctx.beginPath(); ctx.roundRect(-28, dy - 6, 56, 12, 4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255, 220, 210, 0.35)';
    ctx.fillRect(-24, dy - 4, 48, 3);
  }
  ctx.fillStyle = '#1f2329'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
  ctx.fillRect(-12, -18, 9, 36); ctx.fillRect(6, -18, 9, 36);

  // Burning fuse + pulsing bright spark
  ctx.strokeStyle = '#efe5c8'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(28, 0); ctx.quadraticCurveTo(42, -6, 48, -18); ctx.stroke();
  const pulse = 1 + Math.sin(t * 24) * 0.25;
  ctx.fillStyle = '#facc15';
  ctx.beginPath(); ctx.arc(48, -18, 9 * pulse, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fffbeb';
  ctx.beginPath(); ctx.arc(48, -18, 4.5 * pulse, 0, Math.PI * 2); ctx.fill();

  // Tiny rising smoke puff
  const drift = (t * 26) % 24;
  ctx.fillStyle = `rgba(210, 214, 222, ${0.55 * (1 - drift / 24)})`;
  ctx.beginPath(); ctx.arc(48 + Math.sin(t * 6) * 5, -26 - drift, 6 + drift * 0.25, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}


function drawSideToBackTorso(backT, clothLag = 0) {
  const __bc = getBodyCfg();
  ctx.save();
  ctx.scale(__bc.torsoW, __bc.torsoH);
  (function() {
  // Smooth 2.5D pivot from 3/4 Side (backT=0) -> Full Back View (backT=1) with NO flat card flipping!
  const k = Math.max(0, Math.min(1, backT));
  const lerp = (a, b) => a + (b - a) * k;
  const tlx = lerp(-102, -114), trx = lerp(86, 114);
  const rcpx = lerp(152, 138), lcpx = lerp(-126, -138);

  const tg = ctx.createLinearGradient(-136, -35, 140, 46);
  const _ts = getTorsoStops();
  tg.addColorStop(0.0, _ts[0]);
  tg.addColorStop(0.32, _ts[1]);
  tg.addColorStop(0.68, _ts[2]);
  tg.addColorStop(1.0, _ts[4]);

  ctx.fillStyle = tg;
  ctx.strokeStyle = INK; ctx.lineWidth = (TOON_ON() ? 12.5 : 10.5); ctx.lineJoin = 'round';
  const _torsoTrace = () => { if (!tracePinoyTorsoPath(lerp(-6, 0))) {
    const _s = lerp(-6, 0);
    ctx.beginPath();
    ctx.moveTo(-76 + _s, -116);
    ctx.quadraticCurveTo(0 + _s, -142, 76 + _s, -116);
    ctx.bezierCurveTo(96 + _s, -58, 114 + _s, 28, 108 + _s, 94);
    ctx.bezierCurveTo(100 + _s, 148, 56 + _s, 166, 0 + _s, 166);
    ctx.bezierCurveTo(-56 + _s, 166, -100 + _s, 148, -108 + _s, 94);
    ctx.bezierCurveTo(-114 + _s, 28, -96 + _s, -58, -76 + _s, -116);
    ctx.closePath();
  } };
  strokeAsymTorso(ctx, _torsoTrace, INK, 4.2, 20, -10, 6);

  ctx.save(); ctx.clip();
  // Neck/chin AO shadow
  const neckAO = ctx.createRadialGradient(lerp(-6, 0), -130, 36, 0, -108, 128);
  neckAO.addColorStop(0, 'rgba(43, 35, 32, 0.16)');
  neckAO.addColorStop(1, 'rgba(18, 20, 14, 0)');
  ctx.fillStyle = neckAO; ctx.fillRect(-145, -130, 290, 96);

  // Back shoulder yoke smoothly slides across into full back view
  ctx.globalAlpha = Math.min(1, k * 1.25);
  ctx.fillStyle = 'rgba(20, 24, 16, 0.14)';
  ctx.fillRect(-130, -124, 260, 56);
  ctx.strokeStyle = 'rgba(26, 28, 20, 0.65)'; ctx.lineWidth = 3.2;
  ctx.beginPath(); ctx.moveTo(-128, -68); ctx.quadraticCurveTo(0, -56, 128, -68); ctx.stroke();
  // Center back seam slides smoothly from left edge (-88) -> center (0)!
  const seamX = lerp(-86, 0) + clothLag * 0.18;
  ctx.beginPath(); ctx.moveTo(seamX, -64); ctx.lineTo(seamX, 162); ctx.stroke();
  ctx.globalAlpha = 1;

  // (Clean back view: no stray pocket box)

  // Dynamic curved folds sliding across the back
  drawFoldPair(-104, lerp(8, -16), lerp(-28, -56), lerp(24, -4) + clothLag * 0.25, lerp(52, -18), lerp(8, -14), 0.40, 4.2);
  drawFoldPair(-98, lerp(74, 76), lerp(-24, -42), lerp(96, 92) + clothLag * 0.3, lerp(62, -16), lerp(74, 142), 0.40, 4.2);
  if (k > 0.25) {
    ctx.globalAlpha = Math.min(1, (k - 0.25) * 1.35);
    drawFoldPair(104, -16, 54, -4 + clothLag * 0.25, 18, -14, 0.38, 4.0);
    drawFoldPair(96, 76, 42, 92 + clothLag * 0.3, 16, 142, 0.40, 4.2);
    ctx.globalAlpha = 1;
  }

  if (isCustomRole()) { drawRoleTorso('back', lerp(10, 0)); drawRoleDepthRim({ nlx:lerp(-42,-56), nrx:lerp(36,56), tlx:tlx, trx:trx, lcpx:lcpx, lcpy:10, rcpx:rcpx, rcpy:10, blx:lerp(-108,-114), bly:lerp(128,126), brx:lerp(116,114), bry:lerp(132,126) }); ctx.restore(); return; }
  if (isFarmer()) {
    drawFarmerSashAndPants(lerp(10, 0), 'back');
    drawFarmerTowel(lerp(6, 0), true);
    ctx.restore();
    return;
  }

  // Curved side belt smoothly straightens into horizontal back belt
  const bLY = lerp(32, 26), bCY = lerp(56, 26), bRY = lerp(22, 26);
  const bBLY = lerp(58, 50), bBCY = lerp(82, 50), bBRY = lerp(48, 50);
  ctx.fillStyle = 'rgba(43, 35, 32, 0.14)';
  ctx.beginPath(); ctx.moveTo(-140, bBLY); ctx.quadraticCurveTo(lerp(20, 0), bBCY + 11, 148, bBRY);
  ctx.lineTo(148, bBRY + 11); ctx.quadraticCurveTo(lerp(20, 0), bBCY + 22, -140, bBLY + 10); ctx.closePath(); ctx.fill();

  const bg = ctx.createLinearGradient(-136, 0, 140, 0);
  const _bs = getBeltStops(); bg.addColorStop(0, _bs[0]); bg.addColorStop(0.55, _bs[1]); bg.addColorStop(1, _bs[2]);
  ctx.fillStyle = bg; ctx.strokeStyle = INK; ctx.lineWidth = 4.3;
  ctx.beginPath(); ctx.moveTo(-140, bLY); ctx.quadraticCurveTo(lerp(20, 0), bCY, 148, bRY);
  ctx.lineTo(148, bBRY); ctx.quadraticCurveTo(lerp(20, 0), bBCY, -140, bBLY); ctx.closePath(); ctx.fill(); ctx.stroke();

  // Back belt loops slide into place
  for (const lx of [lerp(-116, -84), lerp(-22, 0), lerp(68, 84)]) {
    ctx.fillStyle = isPNP() ? '#223144' : (isFarmer() ? '#6e4c28' : '#6f7755');
    ctx.fillRect(lx - 5, lerp(30, 22), 10, 32); ctx.strokeRect(lx - 5, lerp(30, 22), 10, 32);
  }

  // Bottom hem shadow
  const hemAO = ctx.createLinearGradient(0, 108, 0, 168);
  hemAO.addColorStop(0, 'rgba(16, 18, 12, 0)');
  hemAO.addColorStop(1, 'rgba(43, 35, 32, 0.14)');
  ctx.fillStyle = hemAO; ctx.fillRect(-145, 108, 300, 62);

  if (state.rim) {
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(255, 248, 212, 0.44)'; ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(lerp(-40, -54), -125);
    ctx.lineTo(tlx + 7, -99);
    ctx.quadraticCurveTo(lcpx + 9, 10, lerp(-101, -107), 120);
    ctx.stroke();
  }
  ctx.restore();
})();
  ctx.restore();
}

function drawTurningTorso(turn, clothLag = 0) {
  const __bc = getBodyCfg();
  ctx.save();
  ctx.scale(__bc.torsoW, __bc.torsoH);
  (function() {
  // TRUE 2.5D cylinder projection: ALL front marks share the EXACT same angle theta!
  // -> Button placket, V-collar, and belt buckle NEVER drift out of sync!
  // -> Right chest pocket (viewer's right, phi = +0.52 rad) ALWAYS stays to the RIGHT of the placket!
  const k = Math.max(0, Math.min(1, turn));
  const lerp = (a, b) => a + (b - a) * k;
  const theta = k * 0.54; // 0° (Front) -> Pedro-style 90° side sweet spot (buttons/buckle/pocket stay visible on front edge!)
  const R = 118;
  const proj = (phi) => {
    const a = phi + theta;
    return { x: R * Math.sin(a), c: Math.cos(a) };
  };
  const foldShift = clothLag * 0.65;

  const tlx = lerp(-116, -102), trx = lerp(116, 86);
  const rcpx = lerp(140, 152), rcpy = lerp(12, 8);
  const brx = lerp(118, 116), bry = lerp(126, 132);
  const bcy = lerp(168, 166);
  const blx = lerp(-118, -108), bly = lerp(126, 128);
  const lcpx = lerp(-140, -126), lcpy = lerp(12, 10);

  const tg = ctx.createLinearGradient(-136, -35, 144, 48);
  const _ts = getTorsoStops();
  tg.addColorStop(0.0, _ts[0]);
  tg.addColorStop(lerp(0.24, 0.28), _ts[1]);
  tg.addColorStop(lerp(0.56, 0.62), _ts[2]);
  tg.addColorStop(lerp(0.84, 0.88), _ts[3]);
  tg.addColorStop(1.0, _ts[4]);

  const _turnTrace = () => { if (!tracePinoyTorsoPath(lerp(0, -6))) {
    const _s = lerp(0, -6);
    ctx.beginPath();
    ctx.moveTo(-76 + _s, -116);
    ctx.quadraticCurveTo(0 + _s, -142, 76 + _s, -116);
    ctx.bezierCurveTo(96 + _s, -58, 114 + _s, 28, 108 + _s, 94);
    ctx.bezierCurveTo(100 + _s, 148, 56 + _s, 166, 0 + _s, 166);
    ctx.bezierCurveTo(-56 + _s, 166, -100 + _s, 148, -108 + _s, 94);
    ctx.bezierCurveTo(-114 + _s, 28, -96 + _s, -58, -76 + _s, -116);
    ctx.closePath();
  } };
  ctx.fillStyle = tg;
  strokeAsymTorso(ctx, _turnTrace, INK, 4.2, 20, -10, 6);
  _turnTrace();

  ctx.save(); ctx.clip();

  // Moving sunlit chest dome highlight
  const glowX = lerp(-44, -22);
  const chestGlow = ctx.createRadialGradient(glowX, -46, 12, glowX + 20, -24, 148);
  chestGlow.addColorStop(0, 'rgba(244, 248, 214, 0.28)');
  chestGlow.addColorStop(1, 'rgba(244, 248, 214, 0)');
  ctx.fillStyle = chestGlow; ctx.fillRect(-150, -135, 310, 310);

  // Woven wool cross-grain curving with turn
  const grainBow = lerp(0, 16) + foldShift * 0.28;
  ctx.strokeStyle = 'rgba(34, 38, 24, 0.12)'; ctx.lineWidth = 1.7;
  for (let y = -120; y < 166; y += 12) {
    ctx.beginPath(); ctx.moveTo(-148, y); ctx.quadraticCurveTo(proj(0).x * 0.4, y + grainBow, 152, y - 4); ctx.stroke();
  }

  // Chin ambient occlusion shadow
  const chinAO = ctx.createRadialGradient(proj(0).x * 0.3, -130, 36, proj(0).x * 0.3, -108, 130);
  chinAO.addColorStop(0, 'rgba(43, 35, 32, 0.16)');
  chinAO.addColorStop(1, 'rgba(18, 20, 14, 0)');
  ctx.fillStyle = chinAO; ctx.fillRect(-145, -130, 290, 96);

  // Dynamic curved clothing folds following torso rotation
  const ctr = proj(0);
  drawFoldPair(-108, lerp(-82, -56), -42 + ctr.x * 0.4, lerp(-62, -44) + foldShift * 0.25, ctr.x - 16, lerp(-70, -64), 0.36, 4.2);
  drawFoldPair(-108, lerp(12, 8), -38 + ctr.x * 0.5, lerp(22, 24) + foldShift * 0.35, ctr.x - 12, lerp(10, 8), 0.44, 4.6);
  drawFoldPair(-98, lerp(68, 74), -36 + ctr.x * 0.45, lerp(82, 94) + foldShift * 0.4, ctr.x - 10, lerp(70, 74), 0.40, 4.3);
  if (ctr.c > 0.25) {
    drawFoldPair(ctr.x + 18, 68, ctr.x + 56, 80 + foldShift * 0.3, 118, 66, 0.38 * ctr.c, 4.1);
  }

  if (isCustomRole()) { drawRoleTorso('front', lerp(0, 14), k); drawRoleDepthRim({ nlx:lerp(-56,-42), nrx:lerp(56,36), tlx:tlx, trx:trx, lcpx:lcpx, lcpy:lcpy, rcpx:rcpx, rcpy:rcpy, blx:blx, bly:bly, brx:brx, bry:bry }); ctx.restore(); return; }
  if (isFarmer()) {
    drawFarmerSashAndPants(lerp(0, 14), ctr.c > 0.28 ? 'front' : 'side');
    if (ctr.c > 0.16) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, (ctr.c - 0.16) / 0.30));
      ctx.translate(ctr.x, 0);
      ctx.scale(Math.max(0.20, ctr.c), 1);
      ctx.fillStyle = '#9c4f3c'; ctx.strokeStyle = INK; ctx.lineWidth = 3.8;
      ctx.beginPath(); ctx.moveTo(-48, -124); ctx.quadraticCurveTo(0, -104, 48, -124); ctx.lineTo(42, -108); ctx.quadraticCurveTo(0, -88, -42, -108); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#b4654f'; ctx.strokeStyle = 'rgba(34, 18, 12, 0.72)'; ctx.lineWidth = 2.8;
      ctx.fillRect(-11, -102, 22, 74); ctx.strokeRect(-11, -102, 22, 74);
      ctx.fillStyle = '#f5e6d3';
      for (const by of [-86, -64, -42]) {
        ctx.beginPath(); ctx.arc(0, by, 4.2, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#3b2416'; ctx.lineWidth = 1.6; ctx.stroke();
      }
      ctx.fillStyle = '#dc2626'; ctx.strokeStyle = INK; ctx.lineWidth = 3.4;
      ctx.beginPath(); ctx.moveTo(-18, -98); ctx.lineTo(-34, -56); ctx.lineTo(-14, -52); ctx.lineTo(-2, -92); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-54, -118); ctx.quadraticCurveTo(0, -84, 54, -118); ctx.lineTo(42, -96); ctx.quadraticCurveTo(0, -70, -42, -96); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    const rpF = proj(0.50);
    if (rpF.c > 0.08) {
      ctx.save();
      ctx.translate(rpF.x, 0);
      ctx.scale(Math.max(0.18, rpF.c), 1);
      ctx.globalAlpha = Math.min(1, rpF.c * 1.4);
      ctx.fillStyle = '#b86a54'; ctx.strokeStyle = 'rgba(38, 20, 14, 0.78)'; ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.moveTo(-24, -54); ctx.lineTo(24, -54); ctx.lineTo(24, -18); ctx.quadraticCurveTo(0, -2, -24, -18); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 232, 214, 0.55)'; ctx.lineWidth = 1.8; ctx.setLineDash([4, 3]);
      ctx.beginPath(); ctx.moveTo(-19, -48); ctx.lineTo(19, -48); ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }
    drawFarmerTowel(ctr.x * 0.28, false);
    ctx.restore();
    return;
  }

  // Center V-collar lapels (LOCKED to phi = 0!)
  if (ctr.c > 0.16) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, (ctr.c - 0.16) / 0.30));
    ctx.translate(ctr.x, 0);
    ctx.scale(Math.max(0.18, ctr.c), 1);
    ctx.fillStyle = 'rgba(18, 20, 14, 0.32)';
    ctx.beginPath(); ctx.moveTo(-60, -124); ctx.lineTo(-8, -74); ctx.lineTo(8, -74); ctx.lineTo(60, -124); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 4.0;
    ctx.fillStyle = isPNP() ? '#79a1bf' : (isFarmer() ? '#c7775f' : '#828a67');
    ctx.beginPath(); ctx.moveTo(-58, -124); ctx.lineTo(-12, -82); ctx.lineTo(0, -106); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = isPNP() ? '#5c83a3' : (isFarmer() ? '#a85b46' : '#6f7757');
    ctx.beginPath(); ctx.moveTo(58, -124); ctx.lineTo(12, -82); ctx.lineTo(0, -106); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  // Center button placket (LOCKED to phi = 0!)
  if (ctr.c > 0.16) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, (ctr.c - 0.16) / 0.30));
    ctx.translate(ctr.x, 0);
    ctx.scale(Math.max(0.22, ctr.c), 1);
    ctx.fillStyle = 'rgba(18, 20, 14, 0.16)'; ctx.fillRect(-10, -92, 30, 252);
    ctx.strokeStyle = 'rgba(26, 28, 20, 0.70)'; ctx.lineWidth = 3;
    ctx.fillStyle = isPNP() ? '#6c92b0' : (isFarmer() ? '#b4654f' : '#858d6a'); ctx.fillRect(-14, -92, 28, 252); ctx.strokeRect(-14, -92, 28, 252);
    ctx.fillStyle = '#2c2f27';
    for (const by of [-62, -24, 16, 66, 108]) {
      ctx.beginPath(); ctx.arc(0, by, 4.8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.beginPath(); ctx.arc(-1.4, by - 1.4, 1.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#2c2f27';
    }
    ctx.restore();
  }

  // RIGHT CHEST POCKET (viewer's right, phi = +0.50 rad) -> ALWAYS stays cleanly to the RIGHT of the button placket!
  const rp = proj(0.50);
  if (rp.c > 0.08) {
    ctx.save();
    ctx.translate(rp.x, 0);
    ctx.scale(Math.max(0.16, rp.c), 1);
    ctx.globalAlpha = Math.min(1, rp.c * 1.4);
    ctx.fillStyle = 'rgba(18, 20, 12, 0.26)'; ctx.fillRect(-22, -50, 52, 54);
    const ppg = ctx.createLinearGradient(-26, -56, 26, -2);
    ppg.addColorStop(0, isPNP() ? '#7ca3c0' : (isFarmer() ? '#cf7f67' : '#969e79')); ppg.addColorStop(1, isPNP() ? '#4f738f' : (isFarmer() ? '#944d3b' : '#6f7757'));
    ctx.fillStyle = ppg; ctx.strokeStyle = 'rgba(26, 28, 20, 0.78)'; ctx.lineWidth = 3;
    ctx.fillRect(-26, -56, 52, 54); ctx.strokeRect(-26, -56, 52, 54);
    ctx.fillStyle = 'rgba(18, 20, 12, 0.24)';
    ctx.beginPath(); ctx.moveTo(-26, -38); ctx.lineTo(26, -38); ctx.lineTo(0, -24); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-28, -56); ctx.lineTo(28, -56); ctx.lineTo(28, -40); ctx.lineTo(0, -31); ctx.lineTo(-28, -40); ctx.closePath();
    ctx.fillStyle = isPNP() ? '#668fae' : (isFarmer() ? '#b4654f' : '#858d69'); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#2b2d24'; ctx.beginPath(); ctx.arc(0, -42, 3.2, 0, Math.PI * 2); ctx.fill();
    if (isPNP()) {
      ctx.fillStyle = '#0f172a'; ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 2;
      ctx.fillRect(-26, -82, 52, 16); ctx.strokeRect(-26, -82, 52, 16);
      ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 9px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('DELA CRUZ', 0, -71);
    }
    ctx.restore();
  }
  if (isPNP()) {
    const lpB = proj(-0.50);
    if (lpB.c > 0.14) {
      ctx.save();
      ctx.translate(lpB.x, 0);
      ctx.scale(Math.max(0.2, lpB.c), 1);
      ctx.globalAlpha = Math.min(1, lpB.c * 1.4);
      ctx.fillStyle = '#eab308'; ctx.strokeStyle = '#713f12'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, -90); ctx.lineTo(16, -84); ctx.lineTo(13, -66); ctx.lineTo(0, -56); ctx.lineTo(-13, -66); ctx.lineTo(-16, -84); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#1e3a8a'; ctx.beginPath(); ctx.arc(0, -74, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }

  // Bottom hem rounded underside shadow
  const hemAO = ctx.createLinearGradient(0, 108, 0, 168);
  hemAO.addColorStop(0, 'rgba(16, 18, 12, 0)'); hemAO.addColorStop(1, 'rgba(43, 35, 32, 0.14)');
  ctx.fillStyle = hemAO; ctx.fillRect(-145, 108, 300, 62);

  // Curved waist belt wrapping around the EXACT same cylinder!
  const bBow = lerp(0, 14);
  const bLY = 26, bCY = 26 + bBow, bRY = 26 - bBow * 0.2;
  const bBLY = 50, bBCY = 50 + bBow, bBRY = 50 - bBow * 0.2;
  ctx.fillStyle = 'rgba(43, 35, 32, 0.14)';
  ctx.beginPath(); ctx.moveTo(-142, bBLY); ctx.quadraticCurveTo(0, bBCY + 10, 150, bBRY);
  ctx.lineTo(150, bBRY + 11); ctx.quadraticCurveTo(0, bBCY + 21, -142, bBLY + 10); ctx.closePath(); ctx.fill();

  const bg = ctx.createLinearGradient(-136, 0, 140, 0);
  const _bs = getBeltStops(); bg.addColorStop(0, _bs[0]); bg.addColorStop(0.55, _bs[1]); bg.addColorStop(1, _bs[2]);
  ctx.fillStyle = bg; ctx.strokeStyle = INK; ctx.lineWidth = 4.3;
  ctx.beginPath(); ctx.moveTo(-142, bLY); ctx.quadraticCurveTo(0, bCY, 150, bRY);
  ctx.lineTo(150, bBRY); ctx.quadraticCurveTo(0, bBCY, -142, bBLY); ctx.closePath(); ctx.fill(); ctx.stroke();

  // Compute exact vertical belt center Y at any x along quadratic curve
  const beltYAt = (x) => {
    const tCurve = Math.max(0, Math.min(1, (x + 142) / 292));
    return (1 - tCurve) * (1 - tCurve) * bLY + 2 * (1 - tCurve) * tCurve * bCY + tCurve * tCurve * bRY;
  };

  // Belt loops locked to cylinder angles phi = -0.82 and +0.82
  for (const phiL of [-0.82, 0.82]) {
    const lp = proj(phiL);
    if (lp.c > 0.1) {
      const ly = beltYAt(lp.x) - 4;
      ctx.save(); ctx.translate(lp.x, ly); ctx.scale(Math.max(0.25, lp.c), 1);
      ctx.fillStyle = isPNP() ? '#223144' : (isFarmer() ? '#6e4c28' : '#737b58'); ctx.strokeStyle = INK; ctx.lineWidth = 4.0;
      ctx.fillRect(-5, 0, 10, 32); ctx.strokeRect(-5, 0, 10, 32);
      ctx.restore();
    }
  }

  // METALLIC BELT BUCKLE -> LOCKED DIRECTLY UNDERNEATH THE BUTTON PLACKET (phi = 0)!
  if (ctr.c > 0.16) {
    const bky = beltYAt(ctr.x) - 3;
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, (ctr.c - 0.16) / 0.30));
    ctx.translate(ctr.x, bky);
    ctx.scale(Math.max(0.25, ctr.c), 1);
    ctx.fillStyle = '#b6bec9'; ctx.strokeStyle = INK; ctx.lineWidth = 4.2;
    ctx.fillRect(-18, 0, 36, 30); ctx.strokeRect(-18, 0, 36, 30);
    ctx.fillStyle = '#64748b'; ctx.fillRect(-10, 6, 20, 18); ctx.strokeRect(-10, 6, 20, 18);
    ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(-14, 4); ctx.lineTo(12, 4); ctx.stroke();
    ctx.restore();
  }

  if (state.grit) {
    ctx.fillStyle = 'rgba(48, 38, 26, 0.28)';
    for (const [gx, gy, r] of [[-18 + k * 24, -68, 4.0], [-34 + k * 18, 92, 4.8], [22 + k * 12, 114, 3.8]]) {
      ctx.beginPath(); ctx.arc(gx, gy, r, 0, Math.PI * 2); ctx.fill();
    }
  }

  if (state.rim) {
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(255, 248, 212, 0.46)'; ctx.lineWidth = 6.0;
    ctx.beginPath();
    ctx.moveTo(lerp(-54, -40), -125);
    ctx.lineTo(tlx + 7, -99);
    ctx.quadraticCurveTo(lcpx + 9, lcpy, blx + 7, bly - 5);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(182, 206, 224, 0.26)'; ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(lerp(54, 34), -125);
    ctx.lineTo(trx - 7, -99);
    ctx.quadraticCurveTo(rcpx - 9, rcpy, brx - 7, bry - 5);
    ctx.stroke();
  }
  ctx.restore();
})();
  ctx.restore();
}

let _lastNow = 0;
let _sideWalkPhase = 1.5;
let _walkCyclePhase = 0.8;
function render(now) {
  const t = now * 0.001;
  window.__CUR_T__ = t;
  const dt = _lastNow ? Math.min(0.05, Math.max(0, t - _lastNow)) : 0.016;
  _lastNow = t;
  const _wcNow = getWalkCfg();
  if (state.anim) {
    _sideWalkPhase += dt * (state.speed || 0.75) * _wcNow.speedMul;
    _walkCyclePhase += dt * (state.speed || 0.75) * 4.5 * _wcNow.speedMul;
  }
  drawBackdrop(t);

  const bakeP = (typeof state.bakePhase === 'number' && Number.isFinite(state.bakePhase)) ? state.bakePhase : null;
  const animOn = state.anim;
  const expr = state.expr === 'auto'
    ? (state.pose === 'pull' ? 'strain' : state.pose === 'wave' ? 'smirk' : 'smirk')
    : state.expr;

  ctx.save();
  ctx.translate(W * 0.5, 515);
  const _ez = getEffZoom();
  const _exLegY = getBodyCfg().extraLegY;
  window.__NORM_FOOT_Y__ = 515 + 360 * _ez;
  ctx.scale(_ez * (state.flip ? -1 : 1), _ez);

  if (state.pose === 'pull') {
    const tug = animOn ? Math.sin(t * 7.5) * 0.5 + 0.5 : 0.6;
    const leanDeg = -22 + state.extraLean - tug * 4.5;
    const shiftX = -tug * 14 - 45;
    const shiftY = tug * 8;

    // Grounded oak root stub on right edge to pull on!
    ctx.save();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 34;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(310, -24);
    ctx.quadraticCurveTo(220, -76, 165, -96 - tug * 6);
    ctx.stroke();
    ctx.strokeStyle = '#6c4223';
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.moveTo(310, -24);
    ctx.quadraticCurveTo(220, -76, 165, -96 - tug * 6);
    ctx.stroke();
    ctx.restore();

    // Braced stick legs planted on ground
    drawLimb([[shiftX - 24, 155], [shiftX - 18, 255], [-85, 315]], 16, true, -1);
    drawLimb([[shiftX + 38, 152], [shiftX + 68, 250], [32, 315]], 16, true, -1);
    drawBoot(-88, 318, 1, -6);
    drawBoot(28, 318, 1, 2);

    // Leaning body group
    ctx.save();
    ctx.translate(shiftX, 30 + shiftY - _exLegY);
    ctx.rotate(leanDeg * Math.PI / 180);

    // Far arm reaching up to grab root
    drawLimb([[52, -78], [135, -110], [220, -148]], 14, true, -1);
    drawWeldingGlove(222, -148, -28, 0.94, false, 'grip');

    drawPullTorso();



    // Near arm emerges strictly from DEAD CENTER of the chevron sleeve opening!
    drawSleeveArm(18, -46, -24, 1.05, true, [148, -76], [234, -110], 15, -1, () => drawWeldingGlove(238, -112, -22, 0.98, false, 'grip'));

    drawHead(-8, -196, 8 + (animOn ? Math.sin(t * 7.5) * 2.5 : 0), expr, true);
    ctx.restore();
  } else if (/^(side|profile)(_left)?$/.test(state.pose)) {
    if (/_left$/.test(state.pose)) { ctx.save(); ctx.scale(-1, 1); }
    const breath = animOn ? Math.sin(t * 2.6) : 0;
    const sway = animOn ? Math.sin(t * 1.4) * 2.0 : 0;
    const leanDeg = 4 + state.extraLean + sway;
    const bobY = breath * 5;
    const _btw = getBodyCfg().torsoW;

    // Consistent grounded side stance stick legs + uniform combat boots
    drawLimb([[-20, 158], [-24, 256], [-28, 322]], 16, true, -1);
    drawLimb([[18, 158], [26, 256], [30, 322]], 16, true, -1);
    drawBoot(-28, 326, 1, -2);
    drawBoot(30, 326, 1, 2);

    ctx.save();
    ctx.translate(-4, 28 + bobY - _exLegY);
    ctx.rotate(leanDeg * Math.PI / 180);

    ctx.save(); if (/^profile/.test(state.pose)) ctx.scale(0.66, 1);
    // Far RIGHT arm peeking cleanly behind lower-right edge (matching live 90° reference!)
    drawCurvedLimb(62 * _btw, -34, 98 * _btw, 46, 134 * _btw, 114, 15, -1);
    drawWeldingGlove(134 * _btw, 116, 62, 0.94, false, 'fist');

    drawPullTorso(true);

    // Near LEFT arm: smooth graceful J-curve sweeping from shoulder down near lower hem
    drawCurvedLimb(-56 * _btw, -74, -74 * _btw, 66, 4 * _btw, 128, 15, -1);
    drawWeldingGlove(4 * _btw, 130, 68, 0.96, false, 'fist');

    ctx.restore();
    drawHead(4, -196, -sway * 0.6 + (animOn ? Math.cos(t * 2.0) * 1.5 : 0), expr, true);
    if (/^profile/.test(state.pose)) {
      const nose = new Path2D('M106 -208 Q136 -196 132 -186 Q124 -178 108 -182');
      ctx.fillStyle = '#f7f5f8'; ctx.fill(nose); ctx.strokeStyle = '#2a201d'; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.stroke(nose);
    }
    ctx.restore();
    if (/_left$/.test(state.pose)) ctx.restore();
  } else if (state.pose === 'back34') {
    // 3/4 Back — RIGHT HAND (Kitang Kamay): crisp back angle (backT=0.78), smooth Bezier curved RIGHT arm in front!
    const breath = animOn ? Math.sin(t * 2.5) : 0;
    const sway = animOn ? Math.sin(t * 1.4) * 1.6 : 0;
    const armSway = animOn ? Math.sin(t * 2.0) * 2.8 : 0;
    const bobY = breath * 4.2;
    const _btw = getBodyCfg().torsoW;

    drawFootShadow(-12, 338, 0.04, 38);
    drawFootShadow(34, 348, 0, 42);
    // Far LEFT leg & angled right-pointing 3/4-back boot first
    drawLimb([[-18, 158], [-16, 246], [-20, 320]], 16, true, -1);
    drawBootAngle(-17, 325, 1, 0, 112, 0.0, 0.94);
    // Near RIGHT leg & angled right-pointing 3/4-back boot on top
    drawLimb([[24, 158], [28, 250], [26, 328]], 16, true, -1);
    drawBootAngle(29, 333, 1, 0, 112, 0, 1.0);

    ctx.save();
    ctx.translate(0, 28 + bobY - _exLegY);
    ctx.rotate((state.extraLean + sway) * Math.PI / 180);

    // Far LEFT arm peeking cleanly OUTSIDE thick bold left torso border (-128) so hand is never hidden!
    const _lEdge = -114 * _btw;
    drawCurvedLimb(_lEdge + 22, -54, _lEdge - 10, 26, _lEdge - 16, 98 + armSway * 0.3, 14, -1);
    drawWeldingGlove(_lEdge - 16, 100 + armSway * 0.3, 96, 0.84, false, 'fist');

    // Crisp 3/4 Back Torso (cleaner back-view angle!)
    drawSideToBackTorso(0.78, sway * 1.2);

    // Foreground RIGHT arm: clean gentle curve hugging right side of oblong torso (matching image_64b9dd.jpg!)
    const _rShoulderX = 56 * _btw;
    const _rCtrlX = 86 * _btw + armSway * 0.3;
    const _rHandX = 98 * _btw + armSway * 0.65;
    drawCurvedLimb(_rShoulderX, -58, _rCtrlX, 28, _rHandX, 102, 15, -1);
    drawWeldingGlove(_rHandX, 104, 70, 0.92, false, 'fist');

    drawBackHead(10, -198, -sway * 0.5 + (animOn ? Math.cos(t * 2.0) * 1.2 : 0), 0.34);
    ctx.restore();
  } else if (state.pose === 'back34_look') {
    // 3/4 Back — Look Back (Lumingon sa Likod): animated smooth glance over the shoulder!
    // Keeps the crisp grounded back34 stance while torso subtly twists open and head turns
    // smoothly from back-view (drawBackHead) to side/3/4 front face (drawHead) with a natural mid-turn dip & blink.
    const smooth = (u) => {
      const c = Math.max(0, Math.min(1, u));
      return c * c * (3 - 2 * c);
    };
    const cycSpeed = animOn ? (0.28 + Math.min(state.speed || 1, 2.0) * 0.14) : 0;
    const cyc = animOn ? ((t * cycSpeed) % 1) : 0.52; // pause looking back if Animate is unchecked!

    let lookT = 0;
    if (cyc < 0.16) lookT = 0;
    else if (cyc < 0.34) lookT = smooth((cyc - 0.16) / 0.18);
    else if (cyc < 0.70) lookT = 1;
    else if (cyc < 0.88) lookT = 1 - smooth((cyc - 0.70) / 0.18);
    else lookT = 0;

    // Gentle breathing + shoulder twist follow-through
    const breath = animOn ? Math.sin(t * 2.5) : 0;
    const sway = (animOn ? Math.sin(t * 1.4) * 1.3 : 0) + lookT * 2.6;
    const armSway = animOn ? Math.sin(t * 2.0) * 2.4 : 0;
    const laughBounce = (lookT > 0.52 && animOn) ? Math.abs(Math.sin(t * 9.5)) * -6.5 * (lookT - 0.52) / 0.48 : 0;
    const bobY = breath * 4.0 - Math.sin(lookT * Math.PI) * 3.5 + laughBounce;
    const _btw = getBodyCfg().torsoW;

    // Firmly grounded back34 feet (exact clean stance)
    drawFootShadow(-12, 338, 0.04, 38);
    drawFootShadow(34, 348, 0, 42);
    drawLimb([[-18, 158], [-16, 246], [-20, 320]], 16, true, -1);
    drawBootAngle(-17, 325, 1, 0, 112, 0.0, 0.94);
    drawLimb([[24, 158], [28, 250], [26, 328]], 16, true, -1);
    drawBootAngle(29, 333, 1, 0, 112, 0, 1.0);

    ctx.save();
    ctx.translate(0, 28 + bobY - _exLegY);
    ctx.rotate((state.extraLean + sway) * Math.PI / 180);

    // Far LEFT arm peeking cleanly outside bold left torso border (-128)
    const _lEdge = -114 * _btw;
    drawCurvedLimb(_lEdge + 22, -54, _lEdge - 10, 26, _lEdge - 16, 98 + armSway * 0.3 + lookT * 4, 15, -1);
    drawWeldingGlove(_lEdge - 16, 100 + armSway * 0.3 + lookT * 4, 96, 0.86, false, 'fist');

    // Torso subtly opens toward viewer as character looks over right shoulder
    drawSideToBackTorso(0.78 - lookT * 0.14, sway * 1.15);

    // Foreground RIGHT arm hugging smooth oblong pill torso cleanly
    const _rShoulderX = (56 + lookT * 5) * _btw;
    const _rCtrlX = (86 + lookT * 5) * _btw + armSway * 0.3;
    const _rHandX = (98 + lookT * 6) * _btw + armSway * 0.65;
    drawCurvedLimb(_rShoulderX, -58, _rCtrlX, 28, _rHandX, 102 - lookT * 4, 16, -1);
    drawWeldingGlove(_rHandX, 104 - lookT * 4, 70, 0.92, false, 'fist');

    // Smooth seamless head turn: back-of-head (yaw rotates right) -> profile squash & blink -> looking back face!
    const midDip = Math.exp(-Math.pow((lookT - 0.48) / 0.11, 2)); // smooth squash at swap frame
    const headScaleX = 1 - midDip * 0.16;
    const headY = -198 + midDip * 4;
    const headTilt = -sway * 0.45 - lookT * 4.0 + (animOn ? Math.cos(t * 2.0) * 1.0 : 0);

    ctx.save();
    ctx.translate(10 + lookT * 4, headY);
    ctx.scale(headScaleX, 1 + midDip * 0.03);
    if (lookT < 0.48) {
      // Back view smoothly turning RIGHT toward over-the-shoulder profile
      const yawTurn = 0.34 + (lookT / 0.48) * 0.66;
      drawBackHead(0, 0, headTilt, yawTurn);
    } else {
      // Revealed face turning RIGHT (no flip!) with Belly Laugh!
      const showFaceT = (lookT - 0.48) / 0.52;
      const isBlinkingTurn = midDip > 0.42;
      const _prevLaugh = state.laughStyle;
      state.laughStyle = _prevLaugh || 'belly';
      drawHead(0, 0, headTilt, isBlinkingTurn ? 'blink' : (state.expr && state.expr !== 'smirk' ? state.expr : 'laugh'), showFaceT < 0.60);
      state.laughStyle = _prevLaugh;
    }
    ctx.restore();

    ctx.restore();
  } else if (state.pose === 'back34_look_left') {
    // 3/4 Back Left — Look Back (Lumingon sa Kaliwa): exact mirror of back34_look!
    // Back faces LEFT, head turns LEFT with Belly Laugh & joyful shoulder bounce!
    const smooth = (u) => {
      const c = Math.max(0, Math.min(1, u));
      return c * c * (3 - 2 * c);
    };
    const cycSpeed = animOn ? (0.28 + Math.min(state.speed || 1, 2.0) * 0.14) : 0;
    const cyc = animOn ? ((t * cycSpeed) % 1) : 0.52;

    let lookT = 0;
    if (cyc < 0.16) lookT = 0;
    else if (cyc < 0.34) lookT = smooth((cyc - 0.16) / 0.18);
    else if (cyc < 0.70) lookT = 1;
    else if (cyc < 0.88) lookT = 1 - smooth((cyc - 0.70) / 0.18);
    else lookT = 0;

    const breath = animOn ? Math.sin(t * 2.5) : 0;
    const sway = (animOn ? Math.sin(t * 1.4) * 1.3 : 0) - lookT * 2.6;
    const armSway = animOn ? Math.sin(t * 2.0) * 2.4 : 0;
    const laughBounce = (lookT > 0.52 && animOn) ? Math.abs(Math.sin(t * 9.5)) * -6.5 * (lookT - 0.52) / 0.48 : 0;
    const bobY = breath * 4.0 - Math.sin(lookT * Math.PI) * 3.5 + laughBounce;
    const _btw = getBodyCfg().torsoW;

    // Grounded back34_left feet
    drawFootShadow(12, 338, 0.04, 38);
    drawFootShadow(-34, 348, 0, 42);
    drawLimb([[18, 158], [16, 246], [20, 320]], 16, true, -1);
    drawBootAngle(17, 325, -1, 0, 112, 0.0, 0.94);
    drawLimb([[-24, 158], [-28, 250], [-26, 328]], 16, true, -1);
    drawBootAngle(-29, 333, -1, 0, 112, 0, 1.0);

    ctx.save();
    ctx.translate(0, 28 + bobY - _exLegY);
    ctx.rotate((state.extraLean + sway) * Math.PI / 180);

    // Far RIGHT arm peeking cleanly outside right torso border
    const _rEdge = 114 * _btw;
    drawCurvedLimb(_rEdge - 22, -54, _rEdge + 10, 26, _rEdge + 16, 98 + armSway * 0.3 + lookT * 4, 15, -1);
    drawWeldingGlove(_rEdge + 16, 100 + armSway * 0.3 + lookT * 4, 84, 0.86, false, 'fist');

    // Mirrored 3/4 Back Torso opening slightly toward left
    ctx.save();
    ctx.scale(-1, 1);
    drawSideToBackTorso(0.78 - lookT * 0.14, -sway * 1.15);
    ctx.restore();

    // Foreground LEFT arm hugging smooth oblong pill torso cleanly
    const _lShoulderX = (-56 - lookT * 5) * _btw;
    const _lCtrlX = (-86 - lookT * 5) * _btw - armSway * 0.3;
    const _lHandX = (-98 - lookT * 6) * _btw - armSway * 0.65;
    drawCurvedLimb(_lShoulderX, -58, _lCtrlX, 28, _lHandX, 102 - lookT * 4, 16, -1);
    drawWeldingGlove(_lHandX, 104 - lookT * 4, 110, 0.92, false, 'fist');

    // Smooth seamless head turn LEFT: back-of-head -> blink dip -> LEFT-facing Belly Laugh!
    const midDip = Math.exp(-Math.pow((lookT - 0.48) / 0.11, 2));
    const headScaleX = 1 - midDip * 0.16;
    const headY = -198 + midDip * 4;
    const headTilt = -sway * 0.45 + lookT * 4.0 + (animOn ? Math.cos(t * 2.0) * 1.0 : 0);

    ctx.save();
    ctx.translate(-10 - lookT * 4, headY);
    ctx.scale(headScaleX, 1 + midDip * 0.03);
    if (lookT < 0.48) {
      const yawTurn = -0.34 - (lookT / 0.48) * 0.66;
      drawBackHead(0, 0, headTilt, yawTurn);
    } else {
      const showFaceT = (lookT - 0.48) / 0.52;
      const isBlinkingTurn = midDip > 0.42;
      const _prevLaugh = state.laughStyle;
      state.laughStyle = _prevLaugh || 'belly';
      ctx.scale(-1, 1);
      drawHead(0, 0, -headTilt, isBlinkingTurn ? 'blink' : (state.expr && state.expr !== 'smirk' ? state.expr : 'laugh'), showFaceT < 0.60);
      state.laughStyle = _prevLaugh;
    }
    ctx.restore();

    ctx.restore();
  } else if (state.pose === 'back34_left') {
    // 3/4 Back — LEFT HAND (napihit pakaliwa, matching image_0a7d7a.jpg!)
    const breath = animOn ? Math.sin(t * 2.5) : 0;
    const sway = animOn ? Math.sin(t * 1.4) * 1.6 : 0;
    const armSway = animOn ? Math.sin(t * 2.0) * 2.8 : 0;
    const bobY = breath * 4.2;
    const _btw = getBodyCfg().torsoW;

    drawFootShadow(12, 338, 0.04, 38);
    drawFootShadow(-34, 348, 0, 42);
    // Far RIGHT leg & angled left-pointing 3/4-back boot first
    drawLimb([[18, 158], [16, 246], [20, 320]], 16, true, -1);
    drawBootAngle(17, 325, -1, 0, 112, 0.0, 0.94);
    // Near LEFT leg & angled left-pointing 3/4-back boot on top
    drawLimb([[-24, 158], [-28, 250], [-26, 328]], 16, true, -1);
    drawBootAngle(-29, 333, -1, 0, 112, 0, 1.0);

    ctx.save();
    ctx.translate(0, 28 + bobY - _exLegY);
    ctx.rotate((state.extraLean + sway) * Math.PI / 180);

    // Far RIGHT arm peeking cleanly OUTSIDE right torso border so hand matches mirrored 3/4 back!
    const _rEdge = 114 * _btw;
    drawCurvedLimb(_rEdge - 22, -54, _rEdge + 10, 26, _rEdge + 16, 98 + armSway * 0.3, 14, -1);
    drawWeldingGlove(_rEdge + 16, 100 + armSway * 0.3, 84, 0.84, false, 'fist');

    // Pivoted 3/4 Back Torso (napihit pakaliwa!)
    ctx.save();
    ctx.scale(-1, 1);
    drawSideToBackTorso(0.78, -sway * 1.2);
    ctx.restore();

    // Foreground LEFT arm: clean gentle curve hugging left side of oblong torso (matching image_64b9dd.jpg!)
    const _lShoulderX = -56 * _btw;
    const _lCtrlX = -86 * _btw - armSway * 0.3;
    const _lHandX = -98 * _btw - armSway * 0.65;
    drawCurvedLimb(_lShoulderX, -58, _lCtrlX, 28, _lHandX, 102, 15, -1);
    drawWeldingGlove(_lHandX, 104, 110, 0.92, false, 'fist');

    drawBackHead(-10, -198, -sway * 0.5 + (animOn ? Math.cos(t * 2.0) * 1.2 : 0), -0.34);
    ctx.restore();
  } else if (state.pose === 'walk_back34') {
    // Back Walk / March (Patalikod): steady military march cadence!
    // Calm upper body (no frantic left-right torso snapping), synced contra-motion arms,
    // locked parallel foot tracks (one straight-away direction), and high visible marching knee/boot lifts!
    const wc = getWalkCfg();
    const sp = (bakeP != null ? bakeP * Math.PI * 2 : _walkCyclePhase) * 0.58;
    const stepL = Math.sin(sp), stepR = Math.sin(sp + Math.PI);
    const liftL = Math.max(0, Math.sin(sp));
    const liftR = Math.max(0, Math.sin(sp + Math.PI));
    const marchLiftL = Math.pow(liftL, 0.72);
    const marchLiftR = Math.pow(liftR, 0.72);
    const bobY = -Math.max(marchLiftL, marchLiftR) * 10 + wc.crouchY * 0.5;
    const sway = (marchLiftR - marchLiftL) * 2.2;
    const _btw = getBodyCfg().torsoW;

    // Steady parallel marching tracks (ZERO sideways foot wobble, ONE direction!)
    const baseGap = 32;
    const liftPx = 68; // tall, unmistakable march lift even with long legs!
    const lHipX = -baseGap;
    const rHipX =  baseGap;
    const lFootX = -baseGap;
    const rFootX =  baseGap;
    const lFootY = 330 - marchLiftL * liftPx;
    const rFootY = 330 - marchLiftR * liftPx;
    const lScale = 1 - marchLiftL * 0.14;
    const rScale = 1 - marchLiftR * 0.14;

    // Strong crisp marching knee lift with subtle outward pop (reads clearly from behind!)
    const lKneeX = -baseGap - marchLiftL * 10;
    const rKneeX =  baseGap + marchLiftR * 10;
    const lKneeY = 246 + bobY * 0.45 - marchLiftL * 44;
    const rKneeY = 246 + bobY * 0.45 - marchLiftR * 44;

    drawFootShadow(lFootX, 344, marchLiftL, 38);
    drawFootShadow(rFootX, 344, marchLiftR, 38);
    drawLimb([[lHipX, 158 + bobY], [lKneeX, lKneeY], [lFootX, lFootY - 4]], 16, true, -1);
    drawLimb([[rHipX, 158 + bobY], [rKneeX, rKneeY], [rFootX, rFootY - 4]], 16, true, -1);
    drawBackBoot(lFootX, lFootY + 4, marchLiftL * 1.35, lScale);
    drawBackBoot(rFootX, rFootY + 4, marchLiftR * 1.35, rScale);

    ctx.save();
    ctx.translate(0, 28 + bobY - _exLegY);
    ctx.rotate((state.extraLean + sway) * Math.PI / 180);

    // Contra-motion marching arms synced 1:1 to feet (placed cleanly outside thick bold torso contour!)
    const _sideEdge = 122 * _btw;
    const lArmLift = marchLiftR * 28;
    const rArmLift = marchLiftL * 28;

    drawCurvedLimb(-_sideEdge + 26, -54, -_sideEdge - 6 - marchLiftR * 8, 28, -_sideEdge - 10 - marchLiftR * 10, 102 - lArmLift, 14, -1);
    drawWeldingGlove(-_sideEdge - 10 - marchLiftR * 10, 104 - lArmLift, 96, 0.90, false, 'fist');

    drawCurvedLimb(_sideEdge - 26, -54, _sideEdge + 6 + marchLiftL * 8, 28, _sideEdge + 10 + marchLiftL * 10, 102 - rArmLift, 14, -1);
    drawWeldingGlove(_sideEdge + 10 + marchLiftL * 10, 104 - rArmLift, 84, 0.90, false, 'fist');

    // Solid calm back torso with subtle cloth lag (no frantic snapping!)
    drawBackTorso(sway * 1.2);
    drawBackHead(0, -198, -sway * 0.45, sway * 0.04);
    ctx.restore();
  } else if (state.pose === 'walk_back34_right') {
    // 3/4 Back Walk — RIGHT (Kunyari papuntang kanan diagonally away!):
    // Natural wider hip stance (no pinched knees!), depth-sorted legs, diagonal 3/4-back boots pointing right,
    // and subtle 3/4 back-right head turn matching the walking direction!
    const wc = getWalkCfg();
    const sp = bakeP != null ? bakeP * Math.PI * 2 : _walkCyclePhase;
    const stepL = Math.sin(sp), stepR = Math.sin(sp + Math.PI);
    const liftL = Math.max(0, Math.cos(sp)), liftR = Math.max(0, Math.cos(sp + Math.PI));
    const bobY = -Math.abs(Math.cos(sp)) * (wc.bob * 0.90) + wc.crouchY;
    const sway = 2.6 + stepL * 2.0;
    const _btw = getBodyCfg().torsoW;

    // Closer slim hip stance with subtle ground-plane depth (left/far leg slightly higher & smaller)
    const baseGap = 24;
    const shiftX = 14;
    const lHipX = -baseGap + shiftX * 0.6;
    const rHipX =  baseGap + shiftX * 0.6;
    const lFootX = -baseGap + shiftX + stepL * (wc.strideLen * 0.24);
    const rFootX =  baseGap + shiftX + stepR * (wc.strideLen * 0.24);
    const lFootY = 322 - liftL * (wc.lift * 0.95);
    const rFootY = 332 - liftR * (wc.lift * 0.95);
    const lScale = (1 - liftL * 0.06) * 0.94;
    const rScale = (1 - liftR * 0.06) * 1.00;

    // Subtle forward-right knee bend driving forward during swing phase
    const lKneeX = (lHipX + lFootX) * 0.5 + 6 + liftL * 10;
    const rKneeX = (rHipX + rFootX) * 0.5 + 5 + liftR * 10;
    const lKneeY = 240 + bobY * 0.45 - liftL * 18;
    const rKneeY = 246 + bobY * 0.45 - liftR * 20;

    // Shadows centered beneath the angled right-pointing boots
    drawFootShadow(lFootX + 6, 338, liftL, 40);
    drawFootShadow(rFootX + 6, 348, liftR, 42);
    // Far LEFT leg & forward-planted right-pointing 3/4-back boot first
    drawLimb([[lHipX, 156 + bobY], [lKneeX, lKneeY], [lFootX, lFootY - 6]], 16, true, -1);
    drawBootAngle(lFootX + 3, lFootY + 2, 1, liftL * 6, 112, liftL, lScale);
    // Near RIGHT leg & forward-planted right-pointing 3/4-back boot on top
    drawLimb([[rHipX, 158 + bobY], [rKneeX, rKneeY], [rFootX, rFootY - 6]], 16, true, -1);
    drawBootAngle(rFootX + 3, rFootY + 2, 1, liftR * 6, 112, liftR, rScale);

    ctx.save();
    ctx.translate(0, 28 + bobY - _exLegY);
    ctx.rotate((state.extraLean + sway) * Math.PI / 180);
    ctx.scale(1 + Math.abs(stepL) * 0.015, 1 - Math.abs(stepL) * 0.020);

    // Far LEFT arm swinging in contra-motion behind left edge (raised to torso hem!)
    const _lEdge = -106 * _btw;
    const lSwingX = stepR * (wc.armSwing * 0.55);
    const lSwingY = Math.abs(stepR) * 8;
    const _lOut = -114 * _btw;
    drawCurvedLimb(_lOut + 22, -54, _lOut - 10 + lSwingX * 0.4, 26, _lOut - 16 + lSwingX, 98 - lSwingY, 15, -1);
    drawWeldingGlove(_lOut - 16 + lSwingX, 100 - lSwingY, 96 - stepR * 12, 0.86, false, 'fist');

    // Crisp right-angled 3/4 Back Torso
    drawSideToBackTorso(0.72, -stepL * 7);

    // Foreground RIGHT arm hugging oblong torso cleanly
    const rSwingX = stepL * (wc.armSwing * 0.72);
    const rSwingY = Math.abs(stepL) * 9;
    const rShX = 56 * _btw;
    const rCtrlX = 86 * _btw + rSwingX * 0.4;
    const rHandX = 98 * _btw + rSwingX;
    const rHandY = 102 - rSwingY;
    drawCurvedLimb(rShX, -58, rCtrlX, 28, rHandX, rHandY, 16, -1);
    drawWeldingGlove(rHandX, rHandY + 2, 70 - stepL * 14, 0.92, false, 'fist');

    // Subtle 3/4 back-right head turn matching torso & walking direction
    drawBackHead(10, -198, -sway * 0.45, 0.34);
    ctx.restore();
  } else if (state.pose === 'walk_back34_left') {
    // 3/4 Back Walk — LEFT (Kunyari papuntang kaliwa diagonally away!):
    // Exact mirror of walk_back34_right: wider natural hip stance, depth-sorted legs, diagonal 3/4-back boots!
    const wc = getWalkCfg();
    const sp = bakeP != null ? bakeP * Math.PI * 2 : _walkCyclePhase;
    const stepL = Math.sin(sp), stepR = Math.sin(sp + Math.PI);
    const liftL = Math.max(0, Math.cos(sp)), liftR = Math.max(0, Math.cos(sp + Math.PI));
    const bobY = -Math.abs(Math.cos(sp)) * (wc.bob * 0.90) + wc.crouchY;
    const sway = -2.6 + stepL * 2.0;
    const _btw = getBodyCfg().torsoW;

    // Closer slim hip stance with subtle ground-plane depth (right/far leg slightly higher & smaller)
    // IMPORTANT: For LEFT walk (-X), negate stepL/stepR so lifted swing foot moves LEFT (forward)
    // and planted stance foot pushes RIGHT (backward) — fixes moonwalk / pabaliktad!
    const baseGap = 24;
    const shiftX = -14;
    const lHipX = -baseGap + shiftX * 0.6;
    const rHipX =  baseGap + shiftX * 0.6;
    const lFootX = -baseGap + shiftX - stepL * (wc.strideLen * 0.28);
    const rFootX =  baseGap + shiftX - stepR * (wc.strideLen * 0.28);
    const lFootY = 332 - liftL * (wc.lift * 0.95);
    const rFootY = 322 - liftR * (wc.lift * 0.95);
    const lScale = (1 - liftL * 0.06) * 1.00;
    const rScale = (1 - liftR * 0.06) * 0.94;

    // Knee bends forward-left naturally during swing phase (no backward knee bow)
    const lKneeX = (lHipX + lFootX) * 0.5 - 6 - liftL * 10;
    const rKneeX = (rHipX + rFootX) * 0.5 - 5 - liftR * 10;
    const lKneeY = 246 + bobY * 0.45 - liftL * 20;
    const rKneeY = 240 + bobY * 0.45 - liftR * 18;

    drawFootShadow(rFootX - 6, 338, liftR, 40);
    drawFootShadow(lFootX - 6, 348, liftL, 42);
    // Far RIGHT leg & forward-left boot first
    drawLimb([[rHipX, 156 + bobY], [rKneeX, rKneeY], [rFootX, rFootY - 6]], 16, true, -1);
    drawBootAngle(rFootX - 3, rFootY + 2, -1, -stepR * liftR * 8, 112, liftR, rScale);
    // Near LEFT leg & forward-left boot on top
    drawLimb([[lHipX, 158 + bobY], [lKneeX, lKneeY], [lFootX, lFootY - 6]], 16, true, -1);
    drawBootAngle(lFootX - 3, lFootY + 2, -1, -stepL * liftL * 8, 112, liftL, lScale);

    ctx.save();
    ctx.translate(0, 28 + bobY - _exLegY);
    ctx.rotate((state.extraLean + sway) * Math.PI / 180);
    ctx.scale(1 + Math.abs(stepL) * 0.015, 1 - Math.abs(stepL) * 0.020);

    // Far RIGHT arm swinging in contra-motion behind right edge (opposes -stepR right leg!)
    const _rEdge = 106 * _btw;
    const rSwingX = -stepL * (wc.armSwing * 0.55);
    const rSwingY = Math.abs(stepL) * 8;
    const _rOut = 114 * _btw;
    drawCurvedLimb(_rOut - 22, -54, _rOut + 10 + rSwingX * 0.4, 26, _rOut + 16 + rSwingX, 98 - rSwingY, 15, -1);
    drawWeldingGlove(_rOut + 16 + rSwingX, 100 - rSwingY, 84 + stepL * 12, 0.86, false, 'fist');

    // Crisp left-angled 3/4 Back Torso (mirror!)
    ctx.save();
    ctx.scale(-1, 1);
    drawSideToBackTorso(0.72, -stepL * 7);
    ctx.restore();

    // Foreground LEFT arm hugging oblong torso cleanly
    const lSwingX = stepL * (wc.armSwing * 0.72);
    const lSwingY = Math.abs(stepL) * 9;
    const lShX = -56 * _btw;
    const lCtrlX = -86 * _btw + lSwingX * 0.4;
    const lHandX = -98 * _btw + lSwingX;
    const lHandY = 102 - lSwingY;
    drawCurvedLimb(lShX, -58, lCtrlX, 28, lHandX, lHandY, 16, -1);
    drawWeldingGlove(lHandX, lHandY + 2, 110 - stepL * 14, 0.92, false, 'fist');

    drawBackHead(-10, -198, -sway * 0.45, -0.34);
    ctx.restore();
  } else if (state.pose === 'hunch') {
    // 3/4 High-Angle Weld Hunch / Bow pose (matches image_fa364d / fa366b / fa3688!)
    const breath = animOn ? Math.sin(t * 2.6) : 0;
    const bowK = (state.bow || 0) / 30;
    const crouchY = 26 + Math.max(0, bowK) * 14 + breath * 3.5;

    // Grounded contact shadows for bent-knee athletic squat
    drawFootShadow(-56, 344, 0, 42);
    drawFootShadow(58, 344, 0, 42);

    // Bent-knee squat stick legs (never straight!)
    drawLimb([[-42, 162 + crouchY], [-74, 246 + crouchY * 0.4], [-58, 324]], 16, true, -1);
    drawLimb([[34, 160 + crouchY], [22, 246 + crouchY * 0.4], [52, 324]], 16, true, -1);
    drawBootAngle(-58, 328, 1, -4, 62);
    drawBootAngle(52, 328, 1, 2, 74);

    ctx.save();
    ctx.translate(-4, 22 + crouchY - _exLegY);
    ctx.rotate((9 + state.extraLean + (state.bow || 0) * 0.25 + breath * 1.2) * Math.PI / 180);
    // Crisp uniform outlines (no non-uniform squashing!)

    // Far arm reaching forward-up in clenched glove
    drawLimb([[48, -68], [86, -42], [108, -76]], 14, true, -1);
    drawWeldingGlove(110, -80, -35, 0.94, false, 'fist');



    // True cylinder-synced 3/4 torso (~46° turn!)
    drawTurningTorso(0.52, breath * 3);

    // Near chevron sleeve pointing down-forward with tan welding glove hanging by thigh
    drawSleeveArm(-12, -46, 88, 1.02, true, [-6, 52], [2, 158], 15, -1, () =>
      drawWeldingGlove(66, 114, 34, 1.02, false, 'fist')
    );

    // Head dropped closer to shoulders, slightly larger (camera closer!), tilted forward + goggles DOWN + gritted teeth!
    const oldGog = state.gogglesDown;
    const oldPitch = state.headPitch;
    state.gogglesDown = true;
    state.headPitch = state.headPitch || -16;
    ctx.save();
    ctx.translate(10, -166 + Math.max(0, bowK) * 14);
    ctx.rotate((14 + breath * 1.4) * Math.PI / 180);
    const hSc = 1.09 + Math.max(0, bowK) * 0.05;
    ctx.scale(hSc, hSc);
    drawHeadAngle(0, 0, 0, state.expr === 'auto' ? 'strain' : expr, 42);
    ctx.restore();
    state.gogglesDown = oldGog;
    state.headPitch = oldPitch;

    ctx.restore();
  } else if (state.pose === 'walk_fwd') {
    // Improved Forward Walk (Pauna): heel-to-toe foot lift, per-foot ground shadows, crisp knee bend!
    const wc = getWalkCfg();
    const sp = bakeP != null ? bakeP * Math.PI * 2 : _walkCyclePhase;
    const stepL = Math.sin(sp), stepR = Math.sin(sp + Math.PI);
    const liftL = Math.max(0, Math.cos(sp)), liftR = Math.max(0, Math.cos(sp + Math.PI));
    const bobY = -Math.abs(Math.cos(sp)) * wc.bob + wc.crouchY;
    const sway = stepL * (state.walkStyle === 'wide' ? 6.5 : 4.5);
    const lxY = 330 - liftL * wc.lift + stepL * 14;
    const rxY = 330 - liftR * wc.lift + stepR * 14;
    const lxS = 1 + Math.max(0, stepL) * 0.14, rxS = 1 + Math.max(0, stepR) * 0.14;

    drawFootShadow(-58, 344, liftL, 42);
    drawFootShadow(58, 344, liftR, 42);

    // Legs with distinct knee-bend outward arc when lifting forward
    drawLimb([[-50, 156 + bobY], [-56 - liftL * 12, 244 + bobY * 0.4 - liftL * 16], [-58, lxY - 4]], 16, true, -1);
    drawLimb([[50, 156 + bobY], [56 + liftR * 12, 244 + bobY * 0.4 - liftR * 16], [58, rxY - 4]], 16, true, -1);
    ctx.save(); ctx.translate(-58, lxY); ctx.scale(lxS, lxS); drawBoot(0, 0, -1, liftL * -8, 'front'); ctx.restore();
    ctx.save(); ctx.translate(58, rxY); ctx.scale(rxS, rxS); drawBoot(0, 0, 1, liftR * -8, 'front'); ctx.restore();

    ctx.save();
    const _btw = getBodyCfg().torsoW;
    ctx.translate(0, 28 + bobY - _exLegY); ctx.rotate((state.extraLean + sway) * Math.PI / 180);
    ctx.scale(1 + Math.abs(stepL) * 0.02, 1 - Math.abs(stepL) * 0.025);
    drawFrontTorso();
    // Smooth torsoW-scaled J-curved contra-motion arms (no floating on Payat!)
    drawCurvedLimb(-88 * _btw, -66, (-118 + stepR * 10) * _btw, 32, (-114 + stepR * 14) * _btw, 122 - stepR * 18, 15, -1);
    drawWeldingGlove((-114 + stepR * 14) * _btw, 124 - stepR * 18, 96 - stepR * 12, 0.96, false, 'fist');
    drawCurvedLimb(88 * _btw, -66, (118 - stepL * 10) * _btw, 32, (114 - stepL * 14) * _btw, 122 - stepL * 18, 15, -1);
    drawWeldingGlove((114 - stepL * 14) * _btw, 124 - stepL * 18, 84 + stepL * 12, 0.96, false, 'fist');
    drawHead(0, -198, -sway * 0.85, state.expr === 'auto' ? 'smirk' : expr, false);
    ctx.restore();
  } else if (state.pose === 'walk_back') {
    // Walk Backward (Paatras): smooth curved alternating contra-motion arms + clean back-facing boots!
    const wc = getWalkCfg();
    const sp = bakeP != null ? bakeP * Math.PI * 2 : _walkCyclePhase;
    const stepL = Math.sin(sp), stepR = Math.sin(sp + Math.PI);
    const liftL = Math.max(0, Math.cos(sp)), liftR = Math.max(0, Math.cos(sp + Math.PI));
    const bobY = -Math.abs(Math.cos(sp)) * (wc.bob * 0.92) + wc.crouchY;
    const sway = stepL * 3.8;
    const lxY = 330 - liftL * (wc.lift * 0.88), rxY = 330 - liftR * (wc.lift * 0.88);
    const lxS = 1 - liftL * 0.08, rxS = 1 - liftR * 0.08;
    const _btw = getBodyCfg().torsoW;

    drawFootShadow(-52, 342, liftL, 38);
    drawFootShadow(52, 342, liftR, 38);

    drawLimb([[-46, 156 + bobY], [-50, 244 + bobY * 0.45 - liftL * 14], [-52, lxY - 6]], 16, true, -1);
    drawLimb([[46, 156 + bobY], [50, 244 + bobY * 0.45 - liftR * 14], [52, rxY - 6]], 16, true, -1);
    drawBackBoot(-52, lxY, liftL, lxS);
    drawBackBoot(52, rxY, liftR, rxS);

    ctx.save();
    ctx.translate(0, 28 + bobY - _exLegY); ctx.rotate((state.extraLean + sway) * Math.PI / 180);
    ctx.scale(1 + Math.abs(stepL) * 0.018, 1 - Math.abs(stepL) * 0.022);

    const _edgeX = 110 * _btw;
    const lY = 102 + stepR * (wc.armSwing * 0.50);
    const rY = 102 + stepL * (wc.armSwing * 0.50);
    const _wbOut = 122 * _btw;

    // Receding arm cleanly outside thick bold torso border
    if (stepR >= 0) {
      drawCurvedLimb(_wbOut - 26, -54, _wbOut + 6, 26, _wbOut + 10, rY, 15, -1);
      drawWeldingGlove(_wbOut + 10, rY + 2, 86, 0.88, false, 'fist');
    } else {
      drawCurvedLimb(-_wbOut + 26, -54, -_wbOut - 6, 26, -_wbOut - 10, lY, 15, -1);
      drawWeldingGlove(-_wbOut - 10, lY + 2, 94, 0.88, false, 'fist');
    }

    drawBackTorso(-stepL * 10);

    // Foreground arm hugging smooth oblong torso cleanly
    if (stepR >= 0) {
      drawCurvedLimb(-56 * _btw, -58, -86 * _btw, 28, -98 * _btw, lY, 16, -1);
      drawWeldingGlove(-98 * _btw, lY + 2, 102, 0.92, false, 'fist');
    } else {
      drawCurvedLimb(56 * _btw, -58, 86 * _btw, 28, 98 * _btw, rY, 16, -1);
      drawWeldingGlove(98 * _btw, rY + 2, 78, 0.92, false, 'fist');
    }

    drawBackHead(0, -198, -sway * 0.7);
    ctx.restore();
  } else if (state.pose === 'walk_side') {
    // Side Walk BOTH directions (Right -> smooth turn -> Left -> smooth turn) synced smoothly to Walk / Step Style!
    const wc = getWalkCfg();
    const cyc = bakeP != null ? bakeP * 8.4 : (_sideWalkPhase % 8.4);
    const goingLeft = cyc >= 4.2;
    const localU = (cyc % 4.2) / 4.2;
    const turnFade = Math.min(1, Math.min(localU / 0.14, (1 - localU) / 0.14));
    const walkU = Math.max(0, Math.min(1, (localU - 0.1) / 0.8));
    const easeU = walkU * walkU * (3 - 2 * walkU);
    const walkX = goingLeft ? (90 - easeU * 180) : (-90 + easeU * 180);
    const stride = walkU * Math.PI * 4;
    const stepL = Math.sin(stride), stepR = Math.sin(stride + Math.PI);
    const liftL = Math.max(0, Math.cos(stride)), liftR = Math.max(0, Math.cos(stride + Math.PI));
    const walkBob = -Math.abs(Math.cos(stride)) * wc.bob + wc.crouchY;
    const clothLag = -stepL * 10 + Math.sin(stride - 0.8) * 6;
    const sideLean = wc.lean;
    const armSwing = wc.armSwing;
    const kneeSpread = wc.kneeSpread;
    const footLift = wc.lift;

    ctx.save();
    ctx.scale(goingLeft ? -1 : 1, 1);
    const fx = goingLeft ? -walkX : walkX;
    const lx = fx + stepL * wc.strideLen, ly = 322 - liftL * footLift;
    const rx = fx + stepR * wc.strideLen, ry = 322 - liftR * footLift;
    drawFootShadow(lx, 338, liftL, 38);
    drawFootShadow(rx, 338, liftR, 38);
    drawLimb([[fx - 10, 152 + walkBob], [fx + stepL * kneeSpread + liftL * 10, 238 + walkBob * 0.4], [lx, ly]], 16, true, -1);
    drawLimb([[fx + 12, 152 + walkBob], [fx + stepR * kneeSpread + liftR * 10, 238 + walkBob * 0.4], [rx, ry]], 16, true, -1);
    drawBoot(lx, ly + 4, 1, stepL * -14);
    drawBoot(rx, ry + 4, 1, stepR * -14);

    ctx.save();
    const _btw = getBodyCfg().torsoW;
    ctx.translate(fx, 24 + walkBob - _exLegY); ctx.rotate((sideLean + state.extraLean + stepL * (state.walkStyle === 'brisk' ? 5.2 : 3.8)) * Math.PI / 180);
    ctx.scale(1.0 + Math.abs(Math.sin(stride)) * 0.02 * turnFade, 1.0 - Math.abs(Math.sin(stride)) * 0.025 * turnFade);
    // Far arm: smooth curved contra-motion swing peeking cleanly past lower-right torso edge
    const fSwingX = -stepR * (armSwing * 1.15);
    const fSwingY = Math.abs(stepR) * 14;
    const fEndX = 128 * _btw + fSwingX;
    const fEndY = 114 - fSwingY;
    drawCurvedLimb(60 * _btw, -38, 96 * _btw + fSwingX * 0.45, 44, fEndX, fEndY, 15, -1);
    drawWeldingGlove(fEndX, fEndY + 2, 66 - stepR * 16, 0.94, false, 'fist');
    drawPullTorso(true);

    // Near arm: graceful J-curve sweeping down near hem with natural contra-motion swing
    const nSwingX = -stepL * (armSwing * 1.45);
    const nSwingY = Math.abs(stepL) * 16;
    const nEndX = 4 * _btw + nSwingX;
    const nEndY = 128 - nSwingY;
    drawCurvedLimb(-52 * _btw, -72, -68 * _btw + nSwingX * 0.35, 62, nEndX, nEndY, 15, -1);
    drawWeldingGlove(nEndX, nEndY + 2, 72 - stepL * 18, 0.96, false, 'fist');
    drawHead(6, -196, -stepL * 4.2, state.expr === 'auto' ? 'deadpan' : expr, true);
    ctx.restore();
    ctx.restore();
  } else if (state.pose === 'kneel_front') {
    // Kneel — Front (Nakaluhod Harap): TRUE foreshortened 2D perspective math!
    // Lower legs & boots recede straight BACK behind the grounded knees (higher Y, smaller scale, drawn FIRST),
    // while short vertical thighs end directly at firmly grounded rounded knees on the floor line (y = 336)!
    const breath = animOn ? Math.sin(t * 2.4) : 0;
    const bobY = breath * 3.0;
    const sway = animOn ? Math.sin(t * 1.4) * 1.2 : 0;
    const hipY = 232 + bobY;
    const kneeY = 336;
    const _btw = getBodyCfg().torsoW;

    // Ground shadows: smaller receding shadows behind, strong wide shadows right under both knees!
    drawFootShadow(-66, 336, 0.25, 24);
    drawFootShadow(66, 336, 0.25, 24);
    drawFootShadow(-36, 346, 0.0, 40);
    drawFootShadow(36, 346, 0.0, 40);

    // 1. Receding tucked boots behind knees (foreshortened: smaller & higher up in perspective!)
    ctx.save();
    ctx.translate(-70, 312);
    ctx.scale(0.72, 0.72);
    drawBoot(0, 0, -1, 10, 'side');
    ctx.restore();
    ctx.save();
    ctx.translate(70, 312);
    ctx.scale(0.72, 0.72);
    drawBoot(0, 0, 1, -10, 'side');
    ctx.restore();

    // 2. Clean V-shaped kneeling stance (no white knee circles!):
    // Short thighs angle slightly outward to grounded knees, shins tuck cleanly back behind them
    window.__SKIP_LEG_STRETCH__ = true;
    drawLimb([[-42, kneeY - 2], [-62, 314]], 13, false, -1);
    drawLimb([[42, kneeY - 2], [62, 314]], 13, false, -1);
    drawLimb([[-30, hipY], [-42, kneeY]], 17, true, -1);
    drawLimb([[30, hipY], [42, kneeY]], 17, true, -1);
    window.__SKIP_LEG_STRETCH__ = false;

    // 4. Lowered upright torso & head resting directly over the knees
    ctx.save();
    ctx.translate(0, 102 + bobY);
    ctx.rotate((state.extraLean + sway) * Math.PI / 180);
    drawFrontTorso(sway * 0.6);
    const _side = 108 * _btw;
    drawCurvedLimb(-_side + 2, -48, -_side - 18, 52, -_side - 4, 146, 15, -1);
    drawWeldingGlove(-_side - 4, 148, 88, 0.92, false, 'fist');
    drawCurvedLimb(_side - 2, -48, _side + 18, 52, _side + 4, 146, 15, -1);
    drawWeldingGlove(_side + 4, 148, 92, 0.92, false, 'fist');
    drawHead(0, -198, -sway * 0.4, state.expr || 'smirk', false);
    ctx.restore();

  } else if (state.pose === 'kneel_right') {
    // Kneel — One Knee Right (Isang Tuhod Kanan):
    // __SKIP_LEG_STRETCH__ disables standing stretch so back knee ACTUALLY sits 100% FLAT on y = 338!
    // Extended flat shin back along the floor (-96, 338) + braced toe-down boot (+118°),
    // clean short 90° front leg below hem (72, 266 -> 326) + flat planted front boot, horizontal forearm!
    const breath = animOn ? Math.sin(t * 2.4) : 0;
    const bobY = breath * 2.4;
    const leanDeg = 2 + (animOn ? Math.sin(t * 1.3) * 0.8 : 0) + state.extraLean;
    const hipX = -6, hipY = 232 + bobY;

    drawFootShadow(-126, 348, 0.0, 26);
    drawFootShadow(-52, 348, 0.0, 56);
    drawFootShadow(-10, 348, 0.0, 40);
    drawFootShadow(76, 348, 0.0, 44);

    window.__SKIP_LEG_STRETCH__ = true;
    // Back LEFT leg: hip -> knee 100% FLAT on floor (-10, 338) -> long flat shin on floor (-96, 338)!
    drawLimb([[hipX - 4, hipY], [-10, 338], [-96, 338]], 16, true, -1);
    drawBoot(-118, 314, 1, 118, 'side');

    // Front RIGHT leg: short 90° bend emerging below shirt hem -> vertical shin -> flat planted boot!
    drawLimb([[hipX + 18, hipY + 4], [72, 266 + bobY * 0.25], [72, 326]], 16, true, -1);
    drawBoot(78, 330, 1, 0, 'side');
    window.__SKIP_LEG_STRETCH__ = false;

    ctx.save();
    ctx.translate(hipX, 102 + bobY);
    ctx.rotate(leanDeg * Math.PI / 180);
    drawCurvedLimb(-6, -42, -26, 34, -22, 126 + bobY * 0.3, 14, -1);
    drawWeldingGlove(-22, 128 + bobY * 0.3, 96, 0.88, false, 'fist');
    drawSideToBackTorso(0.0, leanDeg * 0.3);
    drawHead(4, -198, -leanDeg * 0.3, state.expr || 'smirk', true);
    drawCurvedLimb(6, -40, 12, 86, 98, 92 - bobY * 0.2, 15, -1);
    drawWeldingGlove(102, 92 - bobY * 0.2, 0, 0.94, false, 'fist');
    ctx.restore();

  } else if (state.pose === 'kneel_left') {
    // Kneel — One Knee Left (Isang Tuhod Kaliwa): exact mirror with knee 100% FLAT on floor (y = 338)!
    const breath = animOn ? Math.sin(t * 2.4) : 0;
    const bobY = breath * 2.4;
    const leanDeg = 2 + (animOn ? Math.sin(t * 1.3) * 0.8 : 0) - state.extraLean;
    ctx.save();
    ctx.scale(-1, 1);

    const hipX = -6, hipY = 232 + bobY;
    drawFootShadow(-126, 348, 0.0, 26);
    drawFootShadow(-52, 348, 0.0, 56);
    drawFootShadow(-10, 348, 0.0, 40);
    drawFootShadow(76, 348, 0.0, 44);

    window.__SKIP_LEG_STRETCH__ = true;
    drawLimb([[hipX - 4, hipY], [-10, 338], [-96, 338]], 16, true, -1);
    drawBoot(-118, 314, 1, 118, 'side');

    drawLimb([[hipX + 18, hipY + 4], [72, 266 + bobY * 0.25], [72, 326]], 16, true, -1);
    drawBoot(78, 330, 1, 0, 'side');
    window.__SKIP_LEG_STRETCH__ = false;

    ctx.save();
    ctx.translate(hipX, 102 + bobY);
    ctx.rotate(leanDeg * Math.PI / 180);
    drawCurvedLimb(-6, -42, -26, 34, -22, 126 + bobY * 0.3, 14, -1);
    drawWeldingGlove(-22, 128 + bobY * 0.3, 96, 0.88, false, 'fist');
    drawSideToBackTorso(0.0, leanDeg * 0.3);
    drawHead(4, -198, -leanDeg * 0.3, state.expr || 'smirk', true);
    drawCurvedLimb(6, -40, 12, 86, 98, 92 - bobY * 0.2, 15, -1);
    drawWeldingGlove(102, 92 - bobY * 0.2, 0, 0.94, false, 'fist');
    ctx.restore();
    ctx.restore();

  } else if (state.pose === 'kneel_stand_right' || state.pose === 'kneel_stand_left') {
    // Smooth Animated Kneel -> Stand Up (Luhod -> Tayo) with TRUE floor-locked kneeling knee!
    const isLeft = state.pose === 'kneel_stand_left';
    const smooth = (u) => { const c = Math.max(0, Math.min(1, u)); return c * c * (3 - 2 * c); };
    const lerp = (a, b, k) => a + (b - a) * k;

    const cycSpeed = animOn ? (0.20 + Math.min(state.speed || 1, 2.0) * 0.11) : 0;
    const cyc = animOn ? ((t * cycSpeed) % 1) : 0.62;
    let riseT = 0;
    if (cyc < 0.14) riseT = 0;
    else if (cyc < 0.44) riseT = smooth((cyc - 0.14) / 0.30);
    else if (cyc < 0.72) riseT = 1;
    else if (cyc < 0.96) riseT = 1 - smooth((cyc - 0.72) / 0.24);
    else riseT = 0;

    const pushArc = Math.sin(riseT * Math.PI);
    const breath = animOn ? Math.sin(t * 2.4) * 2.4 : 0;
    const bobY = breath * (0.6 + riseT * 0.4);

    const standHipY = 158 - _exLegY;
    const torsoX = lerp(-6, 0, riseT);
    const torsoY = lerp(102, 28 - _exLegY, riseT) + bobY;
    const hipX = lerp(-6, 0, riseT);
    const hipY = lerp(232, standHipY, riseT) + bobY;
    const leanDeg = lerp(2, 0, riseT) + pushArc * 5 + (isLeft ? -state.extraLean : state.extraLean);

    const bkKneeX = lerp(-10, -18, riseT);
    const bkKneeY = lerp(338, (standHipY + 328) * 0.5, riseT);
    const bkAnkX = lerp(-96, -18, riseT);
    const bkAnkY = lerp(338, 326, riseT);
    const bkBootX = lerp(-118, -14, riseT);
    const bkBootY = lerp(314, 330, riseT);
    const bkBootRot = lerp(118, 0, Math.pow(riseT, 0.72));

    const frKneeX = lerp(72, 22, riseT);
    const frKneeY = lerp(266, (standHipY + 328) * 0.5, riseT);
    const frAnkX = lerp(72, 22, riseT);
    const frBootX = lerp(78, 26, riseT);

    ctx.save();
    if (isLeft) ctx.scale(-1, 1);

    drawFootShadow(lerp(-126, -14, riseT), 348, pushArc * 0.14 * (1 - riseT * 0.4), lerp(26, 42, riseT));
    drawFootShadow(bkKneeX, 348, riseT * 0.9, 44 * (1 - riseT));
    drawFootShadow(frBootX, 348, 0.0, 44);

    window.__SKIP_LEG_STRETCH__ = true;
    drawLimb([[hipX - 4, hipY], [bkKneeX, bkKneeY], [bkAnkX, bkAnkY]], 16, true, -1);
    drawBoot(bkBootX, bkBootY, 1, bkBootRot, 'side');

    drawLimb([[hipX + 18, hipY + 4], [frKneeX, frKneeY], [frAnkX, 326]], 16, true, -1);
    drawBoot(frBootX, 330, 1, 0, 'side');
    window.__SKIP_LEG_STRETCH__ = false;

    ctx.save();
    ctx.translate(torsoX, torsoY);
    ctx.rotate(leanDeg * Math.PI / 180);
    drawCurvedLimb(-6, -42, lerp(-26, -14, riseT), lerp(34, 48, riseT), lerp(-22, -8, riseT), lerp(126, 152, riseT), 14, -1);
    drawWeldingGlove(lerp(-22, -8, riseT), lerp(128, 154, riseT), lerp(96, 88, riseT), 0.88, false, 'fist');
    drawSideToBackTorso(0.0, leanDeg * 0.3);
    drawHead(lerp(4, 0, riseT), -198, -leanDeg * 0.3, state.expr || 'smirk', true);
    drawCurvedLimb(6, -40, lerp(12, 14, riseT) + pushArc * 6, lerp(86, 54, riseT), lerp(98, 8, riseT) + pushArc * 6, lerp(92, 154, riseT), 15, -1);
    drawWeldingGlove(lerp(102, 10, riseT) + pushArc * 6, lerp(92, 156, riseT), lerp(0, 88, riseT), 0.94, false, 'fist');
    ctx.restore();

    ctx.restore();

  } else if (state.pose === 'kneel_back') {
    // Kneel — 3/4 Back (Nakaluhod Patalikod): EXACT perspective match to image_3de200.jpg!
    // Grounded knees further forward under hips, angled shins splayed outward gently toward viewer,
    // and FULL rubber boot soles/treads facing straight back toward the camera!
    const breath = animOn ? Math.sin(t * 2.4) : 0;
    const bobY = breath * 3.0;
    const sway = animOn ? Math.sin(t * 1.4) * 1.2 : 0;
    const hipY = 228 + bobY;
    const _btw = getBodyCfg().torsoW;

    // Ground shadows matching crisp V-shape kneeling stance
    drawFootShadow(-34, 322, 0.0, 34);
    drawFootShadow(34, 322, 0.0, 34);
    drawFootShadow(-64, 350, 0.06, 32);
    drawFootShadow(64, 350, 0.06, 32);

    // 1. Thighs slightly angled inward to grounded knees (forms the V point!)
    window.__SKIP_LEG_STRETCH__ = true;
    drawLimb([[-38, hipY], [-32, 310]], 17, true, -1);
    drawLimb([[38, hipY], [32, 310]], 17, true, -1);

    // 2. Foreshortened shins flaring clearly outward in a V toward the viewer
    drawLimb([[-32, 310], [-64, 328]], 16, true, -1);
    drawLimb([[32, 310], [64, 328]], 16, true, -1);
    window.__SKIP_LEG_STRETCH__ = false;

    // 3. Sleek rubber boot soles/treads splayed cleanly in V-shape!
    drawKneelSoleBoot(-64, 326, -18, 0.94);
    drawKneelSoleBoot(64, 326, 18, 0.94);

    // 4. Lowered upright back torso & head
    ctx.save();
    ctx.translate(0, 102 + bobY);
    ctx.rotate((state.extraLean + sway) * Math.PI / 180);
    drawBackTorso(sway * 0.9);
    const _side = 108 * _btw;
    drawCurvedLimb(-_side + 2, -48, -_side - 18, 52, -_side - 4, 144, 15, -1);
    drawWeldingGlove(-_side - 4, 146, 92, 0.90, false, 'fist');
    drawCurvedLimb(_side - 2, -48, _side + 18, 52, _side + 4, 144, 15, -1);
    drawWeldingGlove(_side + 4, 146, 88, 0.90, false, 'fist');
    drawBackHead(0, -198, -sway * 0.45, sway * 0.08);
    ctx.restore();

  } else if (state.pose === 'kneel_stand_front') {
    // [ANIMATE] Kneel -> Stand Front (Luhod -> Tayo Harap):
    // Clean z-order: tucked boots behind knees when kneeling, legs FIRST & boots ON TOP when standing!
    // Both arms clearly visible outside the torso edges (no disappearing behind shirt!).
    const smooth = (u) => { const c = Math.max(0, Math.min(1, u)); return c * c * (3 - 2 * c); };
    const lerp = (a, b, k) => a + (b - a) * k;

    const cycSpeed = animOn ? (0.20 + Math.min(state.speed || 1, 2.0) * 0.11) : 0;
    const cyc = animOn ? ((t * cycSpeed) % 1) : 0.62;
    let riseT = 0;
    if (cyc < 0.15) riseT = 0;
    else if (cyc < 0.45) riseT = smooth((cyc - 0.15) / 0.30);
    else if (cyc < 0.72) riseT = 1;
    else if (cyc < 0.96) riseT = 1 - smooth((cyc - 0.72) / 0.24);
    else riseT = 0;

    const pushArc = Math.sin(riseT * Math.PI);
    const breath = animOn ? Math.sin(t * 2.4) * 2.6 : 0;
    const sway = animOn ? Math.sin(t * 1.4) * 1.2 : 0;
    const bobY = breath * (0.6 + riseT * 0.4) - pushArc * 4;
    const standHipY = 158 - _exLegY;
    const torsoY = lerp(102, 28 - _exLegY, riseT) + bobY;
    const hipY = lerp(232, standHipY, riseT) + bobY;
    const _btw = getBodyCfg().torsoW;

    const bootScale = lerp(0.72, 1.0, riseT);
    const bootX = lerp(70, 56, riseT);
    const bootY = lerp(312, 330, riseT);
    const bootRot = lerp(10, 0, riseT);
    const kneeX = lerp(42, 54, riseT);
    const kneeY = lerp(336, (standHipY + 328) * 0.5, riseT);
    const hipSpread = lerp(30, 52, riseT);

    drawFootShadow(-bootX, 348, (1 - riseT) * 0.2, lerp(26, 44, riseT));
    drawFootShadow(bootX, 348, (1 - riseT) * 0.2, lerp(26, 44, riseT));
    drawFootShadow(-kneeX, 346, riseT * 0.9, 40 * (1 - riseT));
    drawFootShadow(kneeX, 346, riseT * 0.9, 40 * (1 - riseT));

    if (riseT < 0.55) {
      // Kneeling: tucked receding boots drawn BEHIND knees
      ctx.save(); ctx.translate(-bootX, bootY); ctx.scale(bootScale, bootScale);
      drawBoot(0, 0, -1, bootRot, 'side'); ctx.restore();
      ctx.save(); ctx.translate(bootX, bootY); ctx.scale(bootScale, bootScale);
      drawBoot(0, 0, 1, -bootRot, 'side'); ctx.restore();

      window.__SKIP_LEG_STRETCH__ = true;
      drawLimb([[-kneeX, kneeY - 2], [-bootX + 6, bootY + 2]], 13, false, -1);
      drawLimb([[kneeX, kneeY - 2], [bootX - 6, bootY + 2]], 13, false, -1);
      drawLimb([[-hipSpread, hipY], [-kneeX, kneeY]], 17, true, -1);
      drawLimb([[hipSpread, hipY], [kneeX, kneeY]], 17, true, -1);
      window.__SKIP_LEG_STRETCH__ = false;
    } else {
      // Standing: legs FIRST, clean front boots ON TOP so ankles enter boot cuff cleanly!
      window.__SKIP_LEG_STRETCH__ = true;
      drawLimb([[-hipSpread, hipY], [-kneeX, kneeY], [-bootX, bootY - 6]], 16, true, -1);
      drawLimb([[hipSpread, hipY], [kneeX, kneeY], [bootX, bootY - 6]], 16, true, -1);
      window.__SKIP_LEG_STRETCH__ = false;
      drawBoot(-bootX, bootY, -1, 0, 'front');
      drawBoot(bootX, bootY, 1, 0, 'front');
    }

    ctx.save();
    ctx.translate(0, torsoY);
    ctx.rotate((state.extraLean + sway) * Math.PI / 180);
    drawFrontTorso(sway * 0.6);
    // Draw arms cleanly visible along both sides of torso (never hidden behind shirt!)
    const _side = 108 * _btw;
    drawCurvedLimb(-_side + 2, -48, -_side - 18 - pushArc * 8, 52, -_side - 4 - pushArc * 4, lerp(146, 154, riseT), 15, -1);
    drawWeldingGlove(-_side - 4 - pushArc * 4, lerp(148, 156, riseT), 88, 0.92, false, 'fist');
    drawCurvedLimb(_side - 2, -48, _side + 18 + pushArc * 8, 52, _side + 4 + pushArc * 4, lerp(146, 154, riseT), 15, -1);
    drawWeldingGlove(_side + 4 + pushArc * 4, lerp(148, 156, riseT), 92, 0.92, false, 'fist');
    drawHead(0, -198, -sway * 0.4, state.expr || 'smirk', false);
    ctx.restore();

  } else if (state.pose === 'kneel_stand_back') {
    // [ANIMATE] Kneel -> Stand Back (Luhod -> Tayo Patalikod):
    // Clean z-order: legs FIRST, sole treads / standing heel boots cleanly ON TOP,
    // both arms clearly visible outside the torso edges!
    const smooth = (u) => { const c = Math.max(0, Math.min(1, u)); return c * c * (3 - 2 * c); };
    const lerp = (a, b, k) => a + (b - a) * k;

    const cycSpeed = animOn ? (0.20 + Math.min(state.speed || 1, 2.0) * 0.11) : 0;
    const cyc = animOn ? ((t * cycSpeed) % 1) : 0.62;
    let riseT = 0;
    if (cyc < 0.15) riseT = 0;
    else if (cyc < 0.45) riseT = smooth((cyc - 0.15) / 0.30);
    else if (cyc < 0.72) riseT = 1;
    else if (cyc < 0.96) riseT = 1 - smooth((cyc - 0.72) / 0.24);
    else riseT = 0;

    const pushArc = Math.sin(riseT * Math.PI);
    const breath = animOn ? Math.sin(t * 2.4) * 2.6 : 0;
    const sway = animOn ? Math.sin(t * 1.4) * 1.2 : 0;
    const bobY = breath * (0.6 + riseT * 0.4) - pushArc * 4;
    const standHipY = 158 - _exLegY;
    const torsoY = lerp(102, 28 - _exLegY, riseT) + bobY;
    const hipY = lerp(228, standHipY, riseT) + bobY;
    const _btw = getBodyCfg().torsoW;

    const kneeX = lerp(32, 46, riseT);
    const kneeY = lerp(310, (standHipY + 328) * 0.5, riseT);
    const footX = lerp(64, 48, riseT);
    const footY = lerp(328, 330, riseT);
    const soleTilt = lerp(18, 0, riseT);

    drawFootShadow(-kneeX, 326, riseT * 0.9, 34 * (1 - riseT));
    drawFootShadow(kneeX, 326, riseT * 0.9, 34 * (1 - riseT));
    drawFootShadow(-footX, 348, (1 - riseT) * 0.06, lerp(32, 42, riseT));
    drawFootShadow(footX, 348, (1 - riseT) * 0.06, lerp(32, 42, riseT));

    window.__SKIP_LEG_STRETCH__ = true;
    drawLimb([[-38, hipY], [-kneeX, kneeY], [-footX, footY - 4]], 16, true, -1);
    drawLimb([[38, hipY], [kneeX, kneeY], [footX, footY - 4]], 16, true, -1);
    window.__SKIP_LEG_STRETCH__ = false;

    if (riseT < 0.55) {
      drawKneelSoleBoot(-footX, footY - 2, -soleTilt, lerp(0.94, 0.98, riseT));
      drawKneelSoleBoot(footX, footY - 2, soleTilt, lerp(0.94, 0.98, riseT));
    } else {
      drawBackBoot(-footX, footY + 4, (1 - riseT) * 0.35, 1.0);
      drawBackBoot(footX, footY + 4, (1 - riseT) * 0.35, 1.0);
    }

    ctx.save();
    ctx.translate(0, torsoY);
    ctx.rotate((state.extraLean + sway) * Math.PI / 180);
    drawBackTorso(sway * 0.9);
    // Visible arms outside back torso edges
    const _side = 108 * _btw;
    drawCurvedLimb(-_side + 2, -48, -_side - 18 - pushArc * 8, 52, -_side - 4 - pushArc * 4, lerp(144, 152, riseT), 15, -1);
    drawWeldingGlove(-_side - 4 - pushArc * 4, lerp(146, 154, riseT), 92, 0.90, false, 'fist');
    drawCurvedLimb(_side - 2, -48, _side + 18 + pushArc * 8, 52, _side + 4 + pushArc * 4, lerp(144, 152, riseT), 15, -1);
    drawWeldingGlove(_side + 4 + pushArc * 4, lerp(146, 154, riseT), 88, 0.90, false, 'fist');
    drawBackHead(0, -198, -sway * 0.45, sway * 0.08);
    ctx.restore();

  } else if (state.pose === 'video') {
    // CLEAN 19.6s ALL-DIRECTION LOCOMOTION SHOWCASE (smooth turns on ALL 4 corners, zero snaps/cuts!)
    // 1. Front Stand -> 2. Walk Forward -> Turn 1 (Front->Right) -> 3. Side Walk Right
    // -> Turn 2 (Right->Back) -> 4. Walk Backward -> Turn 3 (Back->Left) -> 5. Side Walk Left
    // -> Turn 4 (Left->Front) -> 6. Front Smirk Hold
    const wc = getWalkCfg();
    const cyc = _sideWalkPhase % 19.6;
    const lerp = (a, b, k) => a + (b - a) * k;
    const smooth = (u) => u * u * (3 - 2 * u);
    const _tw = getBodyCfg().torsoW;

    const drawRag = () => {}; // Removed white hip towel/rag on all characters

    const drawTurnArmRight = (k, far = false) => {
      // Smooth curved J-arm pivoting across torsoW-scaled shoulders (matches front 0° -> side 90°!)
      if (far) {
        const sx = lerp(88, 62, k) * _tw, sy = lerp(-66, -34, k);
        const cx = lerp(118, 98, k) * _tw, cy = lerp(32, 46, k);
        const hx = lerp(114, 134, k) * _tw, hy = lerp(122, 114, k);
        drawCurvedLimb(sx, sy, cx, cy, hx, hy, 15, -1);
        drawWeldingGlove(hx, hy + 2, lerp(84, 62, k), lerp(0.96, 0.94, k), false, 'fist');
      } else {
        const sx = lerp(-88, -56, k) * _tw, sy = lerp(-66, -74, k);
        const cx = lerp(-118, -74, k) * _tw, cy = lerp(32, 66, k);
        const hx = lerp(-114, 4, k) * _tw, hy = lerp(122, 128, k);
        drawCurvedLimb(sx, sy, cx, cy, hx, hy, 15, -1);
        drawWeldingGlove(hx, hy + 2, lerp(96, 68, k), 0.96, false, 'fist');
      }
    };

    if (cyc < 1.50) {
      // Beat 1: Clean Front Stand (0°) — front boots & J-curved torsoW-scaled arms
      const u = cyc / 1.50;
      const bobY = Math.sin(u * Math.PI * 2) * 5;
      const sway = Math.sin(u * Math.PI * 2) * 2.8;
      drawFootShadow(-58, 344, 0, 42); drawFootShadow(58, 344, 0, 42);
      drawLimb([[-52, 165], [-56, 265], [-58, 325]], 16, true, -1);
      drawLimb([[52, 165], [56, 265], [58, 325]], 16, true, -1);
      drawBootAngle(-58, 330, -1, 0, 22); drawBootAngle(58, 330, 1, 0, 22);
      ctx.save(); ctx.translate(0, 28 + bobY - _exLegY); ctx.rotate((state.extraLean + sway) * Math.PI / 180);
      drawFrontTorso();
      drawCurvedLimb(-88 * _tw, -66, -118 * _tw + sway * 0.4, 32, -114 * _tw + sway * 0.7, 122, 15, -1);
      drawWeldingGlove(-114 * _tw + sway * 0.7, 124, 96, 0.96, false, 'fist');
      drawCurvedLimb(88 * _tw, -66, 118 * _tw - sway * 0.4, 32, 114 * _tw - sway * 0.7, 122, 15, -1);
      drawWeldingGlove(114 * _tw - sway * 0.7, 124, 84, 0.96, false, 'fist');
      drawHead(0, -198, -sway * 0.8, state.expr === 'auto' ? 'smirk' : expr, false);
      ctx.restore();
    } else if (cyc < 3.90) {
      // Beat 2: Forward Walk (0°, 2.4s)
      const u = (cyc - 1.50) / 2.40;
      const sp = u * Math.PI * 4;
      const stepL = Math.sin(sp), stepR = Math.sin(sp + Math.PI);
      const liftL = Math.max(0, Math.cos(sp)), liftR = Math.max(0, Math.cos(sp + Math.PI));
      const bobY = -Math.abs(Math.cos(sp)) * wc.bob + wc.crouchY;
      const sway = stepL * 4.2;
      const lxY = 330 - liftL * wc.lift, rxY = 330 - liftR * wc.lift;
      drawFootShadow(-58, 344, liftL, 42); drawFootShadow(58, 344, liftR, 42);
      drawLimb([[-50, 156 + bobY], [-56 - liftL * 12, 244 + bobY * 0.4 - liftL * 16], [-58, lxY - 4]], 16, true, -1);
      drawLimb([[50, 156 + bobY], [56 + liftR * 12, 244 + bobY * 0.4 - liftR * 16], [58, rxY - 4]], 16, true, -1);
      ctx.save(); ctx.translate(-58, lxY); ctx.scale(1 + Math.max(0, stepL) * 0.14, 1 + Math.max(0, stepL) * 0.12); drawBoot(0, 0, -1, liftL * -8, 'front'); ctx.restore();
      ctx.save(); ctx.translate(58, rxY); ctx.scale(1 + Math.max(0, stepR) * 0.14, 1 + Math.max(0, stepR) * 0.12); drawBoot(0, 0, 1, liftR * -8, 'front'); ctx.restore();
      ctx.save(); ctx.translate(0, 28 + bobY - _exLegY); ctx.rotate((state.extraLean + sway) * Math.PI / 180);
      drawFrontTorso();
      drawCurvedLimb(-88 * _tw, -66, (-118 + stepR * 10) * _tw, 32, (-114 + stepR * 14) * _tw, 122 - stepR * 18, 15, -1);
      drawWeldingGlove((-114 + stepR * 14) * _tw, 124 - stepR * 18, 96 - stepR * 12, 0.96, false, 'fist');
      drawCurvedLimb(88 * _tw, -66, (118 - stepL * 10) * _tw, 32, (114 - stepL * 14) * _tw, 122 - stepL * 18, 15, -1);
      drawWeldingGlove((114 - stepL * 14) * _tw, 124 - stepL * 18, 84 + stepL * 12, 0.96, false, 'fist');
      drawHead(0, -198, -sway * 0.85, state.expr === 'auto' ? 'smirk' : expr, false);
      ctx.restore();
    } else if (cyc < 5.50) {
      // Turn 1: Silky Smooth Front -> Side Right (0° -> 90°, 1.6s, NO boot snap!)
      const u = (cyc - 3.90) / 1.60;
      const k = smooth(u), mid = Math.sin(k * Math.PI);
      const tx = lerp(0, -76, k);
      drawFootShadow(lerp(-58, tx - 8, k), 342, mid * 0.28, 40);
      drawFootShadow(lerp(58, tx + 16, k), 342, 0, 40);
      drawLimb([[lerp(-52, tx - 10, k), 160], [lerp(-56, tx - 6, k), 252], [lerp(-58, tx - 8, k), 324 - mid * 10]], 16, true, -1);
      drawLimb([[lerp(52, tx + 12, k), 160], [lerp(56, tx + 14, k), 252], [lerp(58, tx + 16, k), 324]], 16, true, -1);
      // Smooth continuous boot rotation (no instant dir flip!)
      drawBootAngle(lerp(-58, tx - 8, k), 328 - mid * 10, 1, -mid * 5, k * 90);
      drawBootAngle(lerp(58, tx + 16, k), 328, 1, 0, k * 90);
      ctx.save(); ctx.translate(tx, 28 - mid * 8 - _exLegY); ctx.rotate((lerp(0, 7, k) + state.extraLean) * Math.PI / 180);
      drawTurnArmRight(k, true);
      drawTurningTorso(k, -mid * 14);
      drawRag(lerp(-124, -68, k) * _tw, 62, -mid * 18, -mid * 14, smooth(Math.min(1, k * 1.4)));
      drawTurnArmRight(k, false);
      drawHeadAngle(lerp(0, 6, k), -197, -mid * 4, state.expr === 'auto' ? 'deadpan' : expr, k * 90);
      ctx.restore();
    } else if (cyc < 8.30) {
      // Beat 3: Side Walk Right (90°, 2.8s)
      const u = (cyc - 5.50) / 2.80;
      const walkX = -76 + 140 * smooth(u);
      const sp = u * Math.PI * 4;
      const stepL = Math.sin(sp), stepR = Math.sin(sp + Math.PI);
      const liftL = Math.max(0, Math.cos(sp)), liftR = Math.max(0, Math.cos(sp + Math.PI));
      const walkBob = -Math.abs(Math.cos(sp)) * wc.bob + wc.crouchY;
      const lx = walkX + stepL * wc.stride, ly = 326 - liftL * wc.lift;
      const rx = walkX + stepR * wc.stride, ry = 326 - liftR * wc.lift;
      drawFootShadow(lx, 338, liftL, 38); drawFootShadow(rx, 338, liftR, 38);
      drawLimb([[walkX - 10, 152 + walkBob], [walkX + stepL * wc.kneeSpread + liftL * 10, 238 + walkBob * 0.4], [lx, ly]], 16, true, -1);
      drawLimb([[walkX + 12, 152 + walkBob], [walkX + stepR * wc.kneeSpread + liftR * 10, 238 + walkBob * 0.4], [rx, ry]], 16, true, -1);
      drawBoot(lx, ly + 4, 1, stepL * -14); drawBoot(rx, ry + 4, 1, stepR * -14);
      ctx.save(); ctx.translate(walkX, 24 + walkBob - _exLegY); ctx.rotate((wc.lean + state.extraLean + stepL * (state.walkStyle === 'brisk' ? 5.2 : 3.8)) * Math.PI / 180);
      // Smooth J-curved swinging arms matching live 90° & walk_side
      const fSwingX = -stepR * (wc.armSwing * 1.15);
      const fSwingY = Math.abs(stepR) * 14;
      drawCurvedLimb(60 * _tw, -38, 96 * _tw + fSwingX * 0.45, 44, 128 * _tw + fSwingX, 114 - fSwingY, 15, -1);
      drawWeldingGlove(128 * _tw + fSwingX, 116 - fSwingY, 66 - stepR * 16, 0.94, false, 'fist');
      drawPullTorso(true);
      const nSwingX = -stepL * (wc.armSwing * 1.45);
      const nSwingY = Math.abs(stepL) * 16;
      drawCurvedLimb(-52 * _tw, -72, -68 * _tw + nSwingX * 0.35, 62, 4 * _tw + nSwingX, 128 - nSwingY, 15, -1);
      drawWeldingGlove(4 * _tw + nSwingX, 130 - nSwingY, 72 - stepL * 18, 0.96, false, 'fist');
      drawHead(6, -196, -stepL * 4.2, state.expr === 'auto' ? 'deadpan' : expr, true);
      ctx.restore();
    } else if (cyc < 9.80) {
      // Turn 2: Smooth Side Right -> Full Back (90° -> 180°, 1.5s, BOTH arms visible!)
      const u = (cyc - 8.30) / 1.50;
      const k = smooth(u), mid = Math.sin(k * Math.PI);
      const tx = lerp(64, 0, k);
      drawFootShadow(tx - 48, 342, mid * 0.25, 38); drawFootShadow(tx + 48, 342, 0, 38);
      drawLimb([[tx - 48, 162], [tx - 52, 258], [tx - 52, 324 - mid * 8]], 16, true, -1);
      drawLimb([[tx + 48, 162], [tx + 52, 258], [tx + 52, 324]], 16, true, -1);
      drawBootAngle(tx - 52, 328 - mid * 8, 1, -mid * 5, 90 + k * 90);
      drawBootAngle(tx + 52, 328, 1, 0, 90 + k * 90);
      ctx.save(); ctx.translate(tx, 28 - mid * 8 - _exLegY); ctx.rotate((lerp(7, 0, k) + state.extraLean) * Math.PI / 180);
      const lAlpha = Math.min(1, Math.max(0, k / 0.22));
      if (lAlpha > 0.01) {
        ctx.save(); ctx.globalAlpha = lAlpha;
        drawCurvedLimb(lerp(-88, -96, k) * _tw, -56, lerp(-124, -128, k) * _tw, 30, lerp(-130, -132, k) * _tw, lerp(108, 114, k), 14, -1);
        drawWeldingGlove(lerp(-130, -132, k) * _tw, lerp(110, 116, k), 96, lerp(0.86, 0.94, k), false, 'fist');
        ctx.restore();
      }
      drawSideToBackTorso(k, -mid * 10);
      drawCurvedLimb(lerp(-56, 96, k) * _tw, lerp(-74, -56, k), lerp(-74, 128, k) * _tw, lerp(66, 30, k), lerp(4, 122, k) * _tw, lerp(128, 114, k), 15, -1);
      drawWeldingGlove(lerp(4, 122, k) * _tw, lerp(130, 116, k), lerp(68, 84, k), lerp(0.96, 0.94, k), false, 'fist');
      drawHeadAngle(lerp(6, 0, k), -197, mid * 2.5, state.expr === 'auto' ? 'deadpan' : expr, 90 + k * 90);
      ctx.restore();
    } else if (cyc < 12.60) {
      // Beat 4: Full Backward Walk / Umatras (180°, 2.8s)
      const u = (cyc - 9.80) / 2.80;
      const sp = u * Math.PI * 4;
      const stepL = Math.sin(sp), stepR = Math.sin(sp + Math.PI);
      const liftL = Math.max(0, Math.cos(sp)), liftR = Math.max(0, Math.cos(sp + Math.PI));
      const bobY = -Math.abs(Math.cos(sp)) * (wc.bob * 0.92) + wc.crouchY;
      const sway = stepL * 4.0;
      const lxY = 330 - liftL * (wc.lift * 0.88), rxY = 330 - liftR * (wc.lift * 0.88);
      drawFootShadow(-52, 342, liftL, 38); drawFootShadow(52, 342, liftR, 38);
      drawLimb([[-46, 156 + bobY], [-50, 244 + bobY * 0.45 - liftL * 14], [-52, lxY - 6]], 16, true, -1);
      drawLimb([[46, 156 + bobY], [50, 244 + bobY * 0.45 - liftR * 14], [52, rxY - 6]], 16, true, -1);
      drawBackBoot(-52, lxY, liftL, 1 - liftL * 0.08); drawBackBoot(52, rxY, liftR, 1 - liftR * 0.08);
      ctx.save(); ctx.translate(0, 28 + bobY - _exLegY); ctx.rotate((state.extraLean + sway) * Math.PI / 180);
      const lArmY = 114 + stepR * 18;
      const rArmY = 114 + stepL * 18;
      drawCurvedLimb(-96 * _tw, -56, -128 * _tw, 30, -122 * _tw, lArmY, 15, -1);
      drawWeldingGlove(-122 * _tw, lArmY + 2, 96, 0.94, false, 'fist');
      drawCurvedLimb(96 * _tw, -56, 128 * _tw, 30, 122 * _tw, rArmY, 15, -1);
      drawWeldingGlove(122 * _tw, rArmY + 2, 84, 0.94, false, 'fist');
      drawBackTorso(-stepL * 10);
      drawBackHead(0, -198, -sway * 0.7);
      ctx.restore();
    } else if (cyc < 14.10) {
      // Turn 3: Smooth Back -> Side Left (180° -> -90°, 1.5s, BOTH arms visible!)
      const u = (cyc - 12.60) / 1.50;
      const e = smooth(u), k = 1 - e, mid = Math.sin(e * Math.PI);
      const tx = lerp(0, 76, e);
      ctx.save(); ctx.scale(-1, 1);
      drawFootShadow(tx - 48, 342, mid * 0.25, 38); drawFootShadow(tx + 48, 342, 0, 38);
      drawLimb([[tx - 48, 162], [tx - 52, 258], [tx - 52, 324 - mid * 8]], 16, true, -1);
      drawLimb([[tx + 48, 162], [tx + 52, 258], [tx + 52, 324]], 16, true, -1);
      drawBootAngle(tx - 52, 328 - mid * 8, 1, -mid * 5, 180 - e * 90);
      drawBootAngle(tx + 52, 328, 1, 0, 180 - e * 90);
      ctx.save(); ctx.translate(tx, 28 - mid * 8 - _exLegY); ctx.rotate((lerp(0, 7, e) + state.extraLean) * Math.PI / 180);
      const lAlpha = Math.min(1, Math.max(0, k / 0.22));
      if (lAlpha > 0.01) {
        ctx.save(); ctx.globalAlpha = lAlpha;
        drawCurvedLimb(lerp(-88, -96, k) * _tw, -56, lerp(-124, -128, k) * _tw, 30, lerp(-130, -132, k) * _tw, lerp(108, 114, k), 14, -1);
        drawWeldingGlove(lerp(-130, -132, k) * _tw, lerp(110, 116, k), 96, lerp(0.86, 0.94, k), false, 'fist');
        ctx.restore();
      }
      drawSideToBackTorso(k, mid * 10);
      drawCurvedLimb(lerp(-56, 96, k) * _tw, lerp(-74, -56, k), lerp(-74, 128, k) * _tw, lerp(66, 30, k), lerp(4, 122, k) * _tw, lerp(128, 114, k), 15, -1);
      drawWeldingGlove(lerp(4, 122, k) * _tw, lerp(130, 116, k), lerp(68, 84, k), lerp(0.96, 0.94, k), false, 'fist');
      drawHeadAngle(lerp(0, 6, e), -197, -mid * 2.5, state.expr === 'auto' ? 'deadpan' : expr, 180 - e * 90);
      ctx.restore();
      ctx.restore();
    } else if (cyc < 16.90) {
      // Beat 5: Side Walk LEFT (-90°, 2.8s)
      const u = (cyc - 14.10) / 2.80;
      const walkX = -76 + 140 * smooth(u);
      const sp = u * Math.PI * 4;
      const stepL = Math.sin(sp), stepR = Math.sin(sp + Math.PI);
      const liftL = Math.max(0, Math.cos(sp)), liftR = Math.max(0, Math.cos(sp + Math.PI));
      const walkBob = -Math.abs(Math.cos(sp)) * wc.bob + wc.crouchY;
      const lx = walkX + stepL * wc.stride, ly = 326 - liftL * wc.lift;
      const rx = walkX + stepR * wc.stride, ry = 326 - liftR * wc.lift;
      ctx.save(); ctx.scale(-1, 1);
      drawFootShadow(lx, 338, liftL, 38); drawFootShadow(rx, 338, liftR, 38);
      drawLimb([[walkX - 10, 152 + walkBob], [walkX + stepL * wc.kneeSpread + liftL * 10, 238 + walkBob * 0.4], [lx, ly]], 16, true, -1);
      drawLimb([[walkX + 12, 152 + walkBob], [walkX + stepR * wc.kneeSpread + liftR * 10, 238 + walkBob * 0.4], [rx, ry]], 16, true, -1);
      drawBoot(lx, ly + 4, 1, stepL * -14); drawBoot(rx, ry + 4, 1, stepR * -14);
      ctx.save(); ctx.translate(walkX, 24 + walkBob - _exLegY); ctx.rotate((wc.lean + state.extraLean + stepL * (state.walkStyle === 'brisk' ? 5.2 : 3.8)) * Math.PI / 180);
      const fSwingX = -stepR * (wc.armSwing * 1.15);
      const fSwingY = Math.abs(stepR) * 14;
      drawCurvedLimb(60 * _tw, -38, 96 * _tw + fSwingX * 0.45, 44, 128 * _tw + fSwingX, 114 - fSwingY, 15, -1);
      drawWeldingGlove(128 * _tw + fSwingX, 116 - fSwingY, 66 - stepR * 16, 0.94, false, 'fist');
      drawPullTorso(true);
      const nSwingX = -stepL * (wc.armSwing * 1.45);
      const nSwingY = Math.abs(stepL) * 16;
      drawCurvedLimb(-52 * _tw, -72, -68 * _tw + nSwingX * 0.35, 62, 4 * _tw + nSwingX, 128 - nSwingY, 15, -1);
      drawWeldingGlove(4 * _tw + nSwingX, 130 - nSwingY, 72 - stepL * 18, 0.96, false, 'fist');
      drawHead(6, -196, -stepL * 4.2, state.expr === 'auto' ? 'deadpan' : expr, true);
      ctx.restore();
      ctx.restore();
    } else if (cyc < 18.40) {
      // Turn 4: Smooth Side Left -> Front (-90° -> 0°, 1.5s)
      const u = (cyc - 16.90) / 1.50;
      const e = smooth(u), k = 1 - e, mid = Math.sin(e * Math.PI);
      const tx = lerp(64, 0, e);
      ctx.save(); ctx.scale(-1, 1);
      drawFootShadow(lerp(tx - 14, -58, e), 342, mid * 0.25, 40);
      drawFootShadow(lerp(tx + 22, 58, e), 342, 0, 40);
      drawLimb([[lerp(tx - 14, -52, e), 160], [lerp(tx - 14, -56, e), 254], [lerp(tx - 14, -58, e), 324 - mid * 8]], 16, true, -1);
      drawLimb([[lerp(tx + 22, 52, e), 160], [lerp(tx + 22, 56, e), 254], [lerp(tx + 22, 58, e), 324]], 16, true, -1);
      drawBootAngle(lerp(tx - 14, -58, e), 328 - mid * 8, 1, -mid * 5, (1 - e) * 90);
      drawBootAngle(lerp(tx + 22, 58, e), 328, 1, 0, (1 - e) * 90);
      ctx.save(); ctx.translate(tx, 28 - mid * 8 - _exLegY); ctx.rotate((lerp(7, 0, e) + state.extraLean) * Math.PI / 180);
      drawTurnArmRight(k, true);
      drawTurningTorso(k, mid * 12);
      drawTurnArmRight(k, false);
      drawHeadAngle(lerp(6, 0, e), -197, mid * 3, state.expr === 'auto' ? 'smirk' : expr, k * 90);
      ctx.restore();
      ctx.restore();
    } else {
      // Beat 6: Clean Front Smirk Hold (0°, 1.2s) — front boots & J-curved torsoW-scaled arms
      const u = (cyc - 18.40) / 1.20;
      const bounce = Math.sin(u * Math.PI * 2) * 3.5;
      drawFootShadow(-58, 344, 0, 42); drawFootShadow(58, 344, 0, 42);
      drawLimb([[-52, 165], [-56, 265], [-58, 325]], 16, true, -1);
      drawLimb([[52, 165], [56, 265], [58, 325]], 16, true, -1);
      drawBootAngle(-58, 330, -1, 0, 22); drawBootAngle(58, 330, 1, 0, 22);
      ctx.save(); ctx.translate(0, 28 - Math.abs(bounce) - _exLegY); ctx.rotate(state.extraLean * Math.PI / 180);
      drawFrontTorso();
      drawCurvedLimb(-88 * _tw, -66, -118 * _tw, 32, -114 * _tw, 122, 15, -1);
      drawWeldingGlove(-114 * _tw, 124, 96, 0.96, false, 'fist');
      drawCurvedLimb(88 * _tw, -66, 118 * _tw, 32, 114 * _tw, 122, 15, -1);
      drawWeldingGlove(114 * _tw, 124, 84, 0.96, false, 'fist');
      drawHead(0, -198, 0, state.expr === 'auto' ? 'smirk' : expr, false);
      ctx.restore();
    }
  } else {
    const breath = animOn ? Math.sin(t * 2.8) : 0;
    const sway = animOn ? Math.sin(t * 1.6) * 2.2 : 0;
    const leanDeg = state.extraLean + sway;
    const bobY = breath * 5;
    const _btw = getBodyCfg().torsoW;
    const td = state.pose === 'front' ? (state.turnDeg || 0) : 0;

    if (td <= 1) {
      // Pure Front Stand (0°) or Wave
      drawLimb([[-52, 165], [-56, 265], [-58, 325]], 16, true, -1);
      drawLimb([[52, 165], [56, 265], [58, 325]], 16, true, -1);
      drawBootAngle(-58, 330, -1, 0, 22);
      drawBootAngle(58, 330, 1, 0, 22);

      ctx.save();
      const bowK = (state.bow || 0) / 30;
      ctx.translate(0, 28 + bobY + bowK * 10 - _exLegY);
      ctx.rotate(leanDeg * Math.PI / 180);
      drawFrontTorso();
      // Left matching smooth J-curved arm (hugging torso down toward lower hem)
      drawCurvedLimb(-88 * _btw, -66, -118 * _btw, 32, -114 * _btw, 122, 15, -1);
      drawWeldingGlove(-114 * _btw, 124, 96, 0.96, false, 'fist');
      // Right matching arm (balanced idle stand; raises only for wave pose)
      if (state.pose === 'wave') {
        const wv = animOn ? Math.sin(t * 6.5) * 14 : 0;
        drawSleeveArm(102, -40, -18, 1.0, true, [180, -96], [225 + wv, -162], 15, -1, () => drawWeldingGlove(226 + wv, -166, -62 + wv * 0.6, 0.96, false, 'open'));
      } else {
        drawCurvedLimb(88 * _btw, -66, 118 * _btw, 32, 114 * _btw, 122, 15, -1);
        drawWeldingGlove(114 * _btw, 124, 84, 0.96, false, 'fist');
      }
      ctx.save(); ctx.translate(0, -198 + bowK * 18); const hs0 = 1 + Math.max(0, bowK) * 0.05; ctx.scale(hs0, hs0); drawHead(0, 0, -sway * 0.8 + (animOn ? Math.cos(t * 2.0) * 1.6 : 0), expr, false); ctx.restore();
      ctx.restore();
    } else if (td <= 90) {
      // Smooth manual 0° -> 90° (Front -> 3/4 Front -> Side) with true directional foot posture!
      const k = td / 90;
      const lerp = (a, b) => a + (b - a) * k;
      const depthK = Math.sin(k * Math.PI); // peaks at 3/4 view for natural ground-plane foot stagger
      const lFootX = lerp(-58, -14, k);
      const rFootX = lerp(58, 22, k);
      const lFootY = 330 - depthK * 5;
      const rFootY = 330 + depthK * 2;
      drawLimb([[lerp(-52, -10, k), 162], [lerp(-56, -6, k), 258], [lFootX, lFootY - 5]], 16, true, -1);
      drawLimb([[lerp(52, 12, k), 162], [lerp(56, 14, k), 258], [rFootX, rFootY - 5]], 16, true, -1);
      // Both feet point WITH gaze direction past 10° (natural 3/4 contrapposto, never flat-front splayed!)
      const lDir = td <= 10 ? -1 : 1;
      const lAng = td <= 10 ? td : Math.min(90, 22 + td * 0.85);
      const rAng = td <= 10 ? td : Math.min(90, 32 + td * 0.72);
      const lScale = 1.0 - depthK * 0.05;
      drawBootAngle(lFootX, lFootY, lDir, 0, lAng, 0, lScale);
      drawBootAngle(rFootX, rFootY, 1, 0, rAng, 0, 1.0);

      const bowK1 = (state.bow || 0) / 30;
      ctx.save();
      ctx.translate(0, 28 + bobY + bowK1 * 10 - _exLegY);
      ctx.rotate((leanDeg + k * 3 + (state.bow || 0) * 0.28 * k) * Math.PI / 180);
      // Far RIGHT arm peeking cleanly behind lower-right edge & angling down-outward to rounded hand (matching ref!)
      const fX0 = lerp(88, 62) * _btw;
      const fCX = lerp(118, 98) * _btw;
      const fX1 = lerp(114, 134) * _btw;
      const fY0 = lerp(-66, -34);
      const fCY = lerp(32, 46);
      const fY1 = lerp(122, 114);
      drawCurvedLimb(fX0, fY0, fCX, fCY, fX1, fY1, 15, -1);
      drawWeldingGlove(fX1, fY1 + 2, lerp(84, 62), lerp(0.96, 0.94), false, 'fist');
      drawTurningTorso(k, sway * 1.4);
      // Foreground LEFT arm: graceful long J-curve from collar/shoulder sweeping down near bottom hem (matching ref!)
      const nX0 = lerp(-88, -56) * _btw;
      const nCX = lerp(-118, -74) * _btw;
      const nX1 = lerp(-114, 4) * _btw;
      const nY0 = lerp(-66, -74);
      const nCY = lerp(32, 66);
      const nY1 = lerp(122, 128);
      drawCurvedLimb(nX0, nY0, nCX, nCY, nX1, nY1, 15, -1);
      drawWeldingGlove(nX1, nY1 + 2, lerp(96, 68), 0.96, false, 'fist');
      ctx.save(); ctx.translate(lerp(0, 6, k), -197 + bowK1 * 18); const hs1 = 1 + Math.max(0, bowK1) * 0.05; ctx.scale(hs1, hs1); drawHeadAngle(0, 0, -sway * 0.7 + (state.bow || 0) * 0.2, expr, td); ctx.restore();
      ctx.restore();
    } else {
      // Smooth manual 90° -> 135° (3/4 Back matching back34/image_64b9dd.jpg!) -> 180° (Full Back, BOTH arms visible!)
      const k = (td - 90) / 90;
      const lerp = (a, b, u = k) => a + (b - a) * u;
      const depthSin = Math.sin(k * Math.PI); // peaks at 135° (3/4 back) for natural ground-plane depth
      const legLX = lerp(-14, -32);
      const legRX = lerp(22, 32);
      const legLY = 325 - depthSin * 5;
      const legRY = 325 + depthSin * 3;
      const bootAng = k <= 0.5 ? lerp(90, 112, k * 2) : lerp(112, 180, (k - 0.5) * 2);
      const farBootScale = 1.0 - depthSin * 0.06;

      drawLimb([[legLX, 160], [legLX - 2, 252], [legLX, legLY - 2]], 16, true, -1);
      drawBootAngle(legLX + (1 - k) * 3, legLY + 5, 1, 0, bootAng, 0, farBootScale);
      drawLimb([[legRX, 160], [legRX + 2, 254], [legRX, legRY - 2]], 16, true, -1);
      drawBootAngle(legRX + (1 - k) * 3, legRY + 5, 1, 0, bootAng, 0, 1.0);

      const bowK2 = (state.bow || 0) / 30;
      const backT = k <= 0.5 ? lerp(0.0, 0.78, k * 2) : lerp(0.78, 1.0, (k - 0.5) * 2);
      ctx.save();
      ctx.translate(0, 28 + bobY + bowK2 * 10 - _exLegY);
      ctx.rotate((leanDeg + (1 - k) * 3 - (state.bow || 0) * 0.16) * Math.PI / 180);

      // Far LEFT arm smoothly peeks outside left torso border as torso turns past 90° (scaled by _btw!)
      const lArmAlpha = Math.min(1, Math.max(0, k / 0.18));
      if (lArmAlpha > 0.01) {
        const lArmX0 = lerp(-88, -96) * _btw;
        const lArmCX = lerp(-124, -128) * _btw;
        const lArmX1 = lerp(-130, -132) * _btw;
        const lArmY1 = lerp(108, 114);
        ctx.save();
        ctx.globalAlpha = lArmAlpha;
        drawCurvedLimb(lArmX0, -56, lArmCX, 30, lArmX1, lArmY1, 14, -1);
        drawWeldingGlove(lArmX1, lArmY1 + 2, 96, lerp(0.86, 0.94), false, 'fist');
        ctx.restore();
      }

      // Smooth 2.5D pivot torso (0.0 side -> 0.78 back34 -> 1.0 full back)
      drawSideToBackTorso(backT, sway * 1.2);

      // Foreground RIGHT arm seamlessly continues from 90° J-curve -> 135° back34 -> 180° full back!
      const rArmX0 = (k <= 0.5 ? lerp(-56, 56, k * 2) : lerp(56, 96, (k - 0.5) * 2)) * _btw;
      const rArmCX = (k <= 0.5 ? lerp(-74, 86, k * 2) : lerp(86, 128, (k - 0.5) * 2)) * _btw;
      const rArmX1 = (k <= 0.5 ? lerp(4, 98, k * 2) : lerp(98, 122, (k - 0.5) * 2)) * _btw;
      const rArmY0 = k <= 0.5 ? lerp(-74, -62, k * 2) : lerp(-62, -56, (k - 0.5) * 2);
      const rArmCY = k <= 0.5 ? lerp(66, 30, k * 2) : 30;
      const rArmY1 = k <= 0.5 ? lerp(128, 112, k * 2) : lerp(112, 114, (k - 0.5) * 2);
      drawCurvedLimb(rArmX0, rArmY0, rArmCX, rArmCY, rArmX1, rArmY1, 15, -1);
      drawWeldingGlove(rArmX1, rArmY1 + 2, k <= 0.5 ? lerp(68, 70, k * 2) : lerp(70, 84, (k - 0.5) * 2), lerp(0.96, 0.94), false, 'fist');

      // Head seamlessly turns: side profile (90-108°) -> 3/4 back cheek peek (135°, yaw=0.34!) -> full back (166-180°, yaw=0)
      const headX = k <= 0.5 ? lerp(6, 10, k * 2) : lerp(10, 0, (k - 0.5) * 2);
      if (k < 0.20) {
        drawHead(headX, -197, -sway * 0.6, expr, true);
      } else {
        const backYaw = k <= 0.50
          ? 0.62 - ((k - 0.20) / 0.30) * 0.28
          : Math.max(0, 0.34 * (1 - (k - 0.50) / 0.35));
        drawBackHead(headX, -198, -sway * 0.55, backYaw);
      }
      ctx.restore();
    }
  }

  ctx.restore();
  if (!window.__NORM_EXTERNAL_LOOP__) {
    requestAnimationFrame(render);
  }
}

window.__NORM_RENDER__ = render;
window.__NORM_STATE__ = state;
window.__NORM_CANVAS__ = canvas;
if (!window.__NORM_EXTERNAL_LOOP__) {
  requestAnimationFrame(render);
}
