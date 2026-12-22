window.__dtFrame = -1;
window.__liveHeadYaw = 0;
window.__liveHeadPitch = 0;
window.__setHeadPose = (yaw, pitch, lean, viewAng) => {
  const hy = document.getElementById('headYaw'), hp = document.getElementById('headPitch'), tl = document.getElementById('torsoLean');
  if (hy) { hy.value = yaw; document.getElementById('headYawVal').textContent = (+yaw).toFixed(2); }
  if (hp) { hp.value = pitch; document.getElementById('headPitchVal').textContent = (+pitch).toFixed(2); }
  if (tl) { tl.value = lean; document.getElementById('torsoLeanVal').textContent = (+lean).toFixed(2); }
  const sw = document.getElementById('autoLookSweep');
  if (sw) sw.checked = false;
  if (viewAng) {
    const va = document.getElementById('viewAngle');
    if (va) { va.value = viewAng; va.dispatchEvent(new Event('change')); }
  }
};
window.__triggerDoubleTake = () => {
  const sw = document.getElementById('autoLookSweep');
  if (sw) sw.checked = false;
  window.__dtFrame = (typeof oe !== 'undefined' ? oe : 0);
};
