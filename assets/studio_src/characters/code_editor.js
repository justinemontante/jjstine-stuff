(function() {
  const srcEl = document.getElementById('drawing-code');
  const editor = document.getElementById('code-editor');
  const countEl = document.getElementById('code-line-count');
  const statusEl = document.getElementById('code-status');
  const errBar = document.getElementById('code-err-bar');
  const sec = document.getElementById('code-section');
  const btnToggle = document.getElementById('btn-toggle-code');
  const btnCopy = document.getElementById('btn-copy-code');
  const btnRun = document.getElementById('btn-run-code');
  const btnReset = document.getElementById('btn-reset-code');
  const chkAuto = document.getElementById('chk-auto-update');

  if (!srcEl || !editor) return;
  const origCode = srcEl.textContent.replace(/^\n/, '').replace(/\n+$/, '');
  editor.value = origCode;

  function updateCount() {
    const n = editor.value.split('\n').length;
    countEl.textContent = n + ' lines';
  }
  updateCount();

  function setStatus(ok, msg) {
    statusEl.textContent = msg;
    statusEl.classList.toggle('err', !ok);
    errBar.classList.toggle('show', !ok);
    errBar.textContent = ok ? '' : msg;
  }

  function applyCode(codeStr) {
    try {
      // Syntax check first before stopping current working animation!
      const fn = new Function(codeStr);
      window.__STOP_ALL_RAF__();
      // Clone sidebar controls to drop previous event listeners while keeping current UI state
      document.querySelectorAll('.ns-panel button:not(.ns-tab-btn):not(.quick-pose):not(#btn-run-code):not(#btn-reset-code):not(#btn-copy-code):not(#btn-toggle-code), .ns-panel input:not(#chk-auto-update), .ns-panel select:not(#sel-pose-ui)').forEach(el => {
        const clone = el.cloneNode(true);
        if (el.tagName === 'INPUT') {
          if (el.type === 'checkbox' || el.type === 'radio') clone.checked = el.checked;
          else clone.value = el.value;
        } else if (el.tagName === 'SELECT') {
          clone.value = el.value;
        }
        el.replaceWith(clone);
      });
      // Preserve current UI values while cleanly clearing old canvas frame
      const c = document.getElementById('c');
      if (c) {
        const g = c.getContext('2d');
        g.clearRect(0, 0, c.width, c.height);
      }
      fn();
      setStatus(true, 'Updated');
    } catch (err) {
      setStatus(false, 'Error: ' + err.message);
    }
  }

  let debounceTimer = null;
  editor.addEventListener('input', () => {
    updateCount();
    if (!chkAuto.checked) {
      setStatus(true, 'Edited (click Update)');
      return;
    }
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => applyCode(editor.value), 350);
  });

  // Tab inserts 2 spaces instead of leaving editor
  editor.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const s = editor.selectionStart, end = editor.selectionEnd;
      editor.value = editor.value.slice(0, s) + '  ' + editor.value.slice(end);
      editor.selectionStart = editor.selectionEnd = s + 2;
    }
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      applyCode(editor.value);
    }
  });

  btnRun.addEventListener('click', () => applyCode(editor.value));
  btnReset.addEventListener('click', () => {
    editor.value = origCode;
    updateCount();
    applyCode(origCode);
  });

  btnToggle.addEventListener('click', () => {
    const hidden = sec.classList.toggle('hidden');
    btnToggle.textContent = hidden ? 'Show Code' : 'Hide Code';
  });

  btnCopy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(editor.value);
      const old = btnCopy.textContent;
      btnCopy.textContent = 'Copied!';
      setTimeout(() => btnCopy.textContent = old, 1400);
    } catch (err) {
      editor.select();
      document.execCommand('copy');
      const old = btnCopy.textContent;
      btnCopy.textContent = 'Copied!';
      setTimeout(() => btnCopy.textContent = old, 1400);
    }
  });
})();
