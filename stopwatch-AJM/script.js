/* ═══════════════════════════════════════════════════════════
   Timer & Countdown — vanilla JS
   Uses requestAnimationFrame + performance.now() for accuracy.
   All state is encapsulated; no loose globals.
═══════════════════════════════════════════════════════════ */
(() => {
  'use strict';

  /* ─────────────────────────────────────────
     Shared helpers
  ───────────────────────────────────────── */

  /** Zero-pad n to len digits. */
  const pad = (n, len) => String(n).padStart(len, '0');

  /**
   * Convert milliseconds → { hh, mm, ss, ms } strings.
   * Hours capped at 99 to stay within 2-digit display.
   */
  function msToTime(ms) {
    const total  = Math.max(0, Math.round(ms));
    const millis = total % 1000;
    const secs   = Math.floor(total /     1_000) % 60;
    const mins   = Math.floor(total /    60_000) % 60;
    const hours  = Math.floor(total / 3_600_000);
    return {
      hh: pad(Math.min(hours, 99), 2),
      mm: pad(mins,   2),
      ss: pad(secs,   2),
      ms: pad(millis, 3),
    };
  }

  /**
   * Wraps a click handler with a short lock (100 ms) to prevent
   * accidental double-fires on rapid clicks.
   */
  function clickGuard(fn) {
    let busy = false;
    return () => {
      if (busy) return;
      busy = true;
      fn();
      setTimeout(() => { busy = false; }, 100);
    };
  }

  /* ─────────────────────────────────────────
     STOPWATCH
  ───────────────────────────────────────── */
  (() => {
    // DOM refs
    const display = document.getElementById('sw-display');
    const elHH    = document.getElementById('sw-hh');
    const elMM    = document.getElementById('sw-mm');
    const elSS    = document.getElementById('sw-ss');
    const elMS    = document.getElementById('sw-ms');
    const btn1    = document.getElementById('sw-btn1');
    const btn2    = document.getElementById('sw-btn2');

    // State
    // 'idle' | 'running' | 'paused'
    let state       = 'idle';
    let accumulated = 0;   // ms elapsed before the current run started
    let startTs     = 0;   // performance.now() timestamp of last start/resume
    let rafId       = null;

    /* ── Render ── */
    function render(ms) {
      const t = msToTime(ms);
      elHH.textContent = t.hh;
      elMM.textContent = t.mm;
      elSS.textContent = t.ss;
      elMS.textContent = t.ms;
    }

    /** rAF loop — runs only while state === 'running'. */
    function loop() {
      render(accumulated + (performance.now() - startTs));
      rafId = requestAnimationFrame(loop);
    }

    /* ── Button helpers ── */
    function setBtn1(label, color) {
      btn1.textContent = label;
      btn1.className   = `btn btn-${color}`;
    }

    function setAriaLive(value) {
      display.setAttribute('aria-live', value);
    }

    /* ── Actions ── */
    function doStart() {
      startTs = performance.now();
      state   = 'running';
      setBtn1('Pause', 'red');
      setAriaLive('off');
      rafId = requestAnimationFrame(loop);
    }

    function doPause() {
      cancelAnimationFrame(rafId);
      rafId        = null;
      accumulated += performance.now() - startTs;
      state        = 'paused';
      render(accumulated);
      setBtn1('Continue', 'green');
      setAriaLive('polite');
    }

    function doClear() {
      if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
      accumulated = 0;
      startTs     = 0;
      state       = 'idle';
      render(0);
      setBtn1('Start', 'green');
      setAriaLive('polite');
    }

    /* ── Event listeners ── */
    btn1.addEventListener('click', clickGuard(() => {
      if      (state === 'running') doPause();
      else                          doStart();  // 'idle' or 'paused'
    }));

    btn2.addEventListener('click', clickGuard(doClear));
  })();


  /* ─────────────────────────────────────────
     COUNTDOWN
  ───────────────────────────────────────── */
  (() => {
    // DOM refs
    const display = document.getElementById('cd-display');
    const elHH    = document.getElementById('cd-hh');
    const elMM    = document.getElementById('cd-mm');
    const elSS    = document.getElementById('cd-ss');
    const elMS    = document.getElementById('cd-ms');
    const btn1    = document.getElementById('cd-btn1');
    const btn2    = document.getElementById('cd-btn2');
    const iH      = document.getElementById('cd-hours');
    const iM      = document.getElementById('cd-minutes');
    const iS      = document.getElementById('cd-seconds');

    // State
    // 'idle' | 'running' | 'paused' | 'done'
    let state     = 'idle';
    let remaining = 0;   // ms left at the moment of last start/resume
    let startTs   = 0;   // performance.now() of last start/resume
    let rafId     = null;

    /* ── Helpers ── */
    function totalFromInputs() {
      const h = Math.min(99, Math.max(0, parseInt(iH.value) || 0));
      const m = Math.min(59, Math.max(0, parseInt(iM.value) || 0));
      const s = Math.min(59, Math.max(0, parseInt(iS.value) || 0));
      return (h * 3_600 + m * 60 + s) * 1_000;
    }

    function render(ms) {
      const t = msToTime(ms);
      elHH.textContent = t.hh;
      elMM.textContent = t.mm;
      elSS.textContent = t.ss;
      elMS.textContent = t.ms;
    }

    function setBtn1(label, color) {
      btn1.textContent = label;
      btn1.className   = `btn btn-${color}`;
    }

    function setAriaLive(value) {
      display.setAttribute('aria-live', value);
    }

    function setInputsDisabled(disabled) {
      iH.disabled = iM.disabled = iS.disabled = disabled;
    }

    function setDisplayColor(color) {
      display.style.color = color;
    }

    /**
     * Update Start button disabled state.
     * Only meaningful in 'idle' or 'done' states (inputs are accessible).
     */
    function refreshStartBtn() {
      if (state === 'idle' || state === 'done') {
        btn1.disabled = totalFromInputs() === 0;
      }
    }

    /* ── rAF loop ── */
    function loop() {
      const rem = remaining - (performance.now() - startTs);

      if (rem <= 0) {
        render(0);
        finish();
        return;
      }

      render(rem);
      rafId = requestAnimationFrame(loop);
    }

    /* ── Actions ── */
    function finish() {
      if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
      state = 'done';
      setDisplayColor('var(--red)');
      setAriaLive('polite');
      setBtn1('Start', 'green');
      btn1.disabled = true;        // disabled until user changes input
      setInputsDisabled(false);
    }

    function doStart() {
      // Capture current duration on (re-)start
      remaining = totalFromInputs();
      startTs   = performance.now();
      state     = 'running';
      setDisplayColor('');         // clear any red
      setAriaLive('off');
      setBtn1('Pause', 'red');
      btn1.disabled = false;
      setInputsDisabled(true);
      rafId = requestAnimationFrame(loop);
    }

    function doPause() {
      cancelAnimationFrame(rafId);
      rafId     = null;
      remaining = Math.max(0, remaining - (performance.now() - startTs));
      state     = 'paused';
      render(remaining);
      setAriaLive('polite');
      setBtn1('Continue', 'green');
    }

    function doContinue() {
      startTs = performance.now();
      state   = 'running';
      setAriaLive('off');
      setBtn1('Pause', 'red');
      rafId = requestAnimationFrame(loop);
    }

    function doClear() {
      if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
      state     = 'idle';
      remaining = 0;
      setDisplayColor('');
      render(0);
      setAriaLive('polite');
      setInputsDisabled(false);
      setBtn1('Start', 'green');
      refreshStartBtn();
    }

    /* ── Event listeners ── */
    btn1.addEventListener('click', clickGuard(() => {
      if      (state === 'idle' || state === 'done') doStart();
      else if (state === 'running')                  doPause();
      else if (state === 'paused')                   doContinue();
    }));

    btn2.addEventListener('click', clickGuard(doClear));

    // Input validation & Start-button gating
    [iH, iM, iS].forEach(inp => {
      inp.addEventListener('input', () => {
        // clamp to [min, max]
        let v = parseInt(inp.value) || 0;
        v = Math.min(parseInt(inp.max), Math.max(0, v));
        inp.value = v;
        refreshStartBtn();
      });
    });

    // Initial state
    refreshStartBtn();
  })();

})();
