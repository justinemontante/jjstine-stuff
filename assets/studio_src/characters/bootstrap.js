window.__THREE_BG_ACTIVE__ = true;
window.__NORM_EXTERNAL_LOOP__ = true;
window.__TOON_RIG__ = {
  Pen: function() {},
  romanFront: function() {}
};

window.__RAF_IDS__ = [];
window.__ORIG_RAF__ = window.requestAnimationFrame.bind(window);
window.requestAnimationFrame = function(cb) {
  const id = window.__ORIG_RAF__(cb);
  window.__RAF_IDS__.push(id);
  if (window.__RAF_IDS__.length > 40) window.__RAF_IDS__.shift();
  return id;
};
window.__STOP_ALL_RAF__ = function() {
  for (const id of window.__RAF_IDS__) cancelAnimationFrame(id);
  window.__RAF_IDS__.length = 0;
};
