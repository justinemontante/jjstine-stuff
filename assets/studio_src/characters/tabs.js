(function() {
  const bar = document.querySelector('.ns-tab-bar');
  if (bar) {
    bar.addEventListener('click', (e) => {
      const btn = e.target.closest('.ns-tab-btn');
      if (!btn) return;
      const key = btn.dataset.tab;
      bar.querySelectorAll('.ns-tab-btn').forEach(b => b.classList.toggle('active', b === btn));
      document.querySelectorAll('.ns-tab-pane').forEach(p => p.classList.toggle('active', p.dataset.pane === key));
    });
  }
  const selPose = document.getElementById('sel-pose-ui');
  if (selPose) {
    selPose.addEventListener('change', () => {
      const target = document.getElementById(selPose.value);
      if (target) target.click();
    });
  }
  document.querySelectorAll('.ns-panel .quick-pose').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.target;
      const target = document.getElementById(id);
      if (target) target.click();
      if (selPose) selPose.value = id;
    });
  });
})();
