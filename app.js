// ========= Utils =========
function getLocaleForCurrency(cur) {
  switch (cur) {
    case 'INR': return 'en-IN';
    case 'USD': return 'en-US';
    case 'EUR': return 'de-DE';
    case 'GBP': return 'en-GB';
    default: return navigator.language || 'en-US';
  }
}
function fmtMoney(amount, currency) {
  const locale = getLocaleForCurrency(currency);
  return new Intl.NumberFormat(locale, { style: 'currency', currency, maximumFractionDigits: 2 }).format(amount);
}
function animateNumber(el, start, end, durationMs, currency) {
  const startTs = performance.now();
  function step(now) {
    const p = Math.min(1, (now - startTs) / durationMs);
    const val = start + (end - start) * p;
    el.textContent = fmtMoney(val, currency);
    if (p < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}
function setStarsActive(rating) {
  document.querySelectorAll('.star').forEach(btn => {
    const v = Number(btn.dataset.value);
    const active = v <= rating;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-checked', active ? 'true' : 'false');
  });
}
function paintSliderTrack(slider, hasValue) {
  if (!hasValue) {
    slider.classList.remove('has-value');
    slider.style.background = '';
    return;
  }
  slider.classList.add('has-value');
  const min = Number(slider.min || 1);
  const max = Number(slider.max || 10);
  const val = Number(slider.value);
  const pct = ((val - min) / (max - min)) * 100;
  slider.style.background = `linear-gradient(90deg, var(--accent) 0% ${pct}%, var(--accent-2) ${pct}% 100%)`;
}

// ========= Effects (Toast, Modal, Confetti, Flash) =========
function showToast(message, variant = 'neutral', timeout = 2600) {
  const host = document.getElementById('toastHost');
  if (!host) return;
  const t = document.createElement('div');
  t.className = `toast toast--${variant}`;
  t.textContent = message;
  host.appendChild(t);
  requestAnimationFrame(() => t.classList.add('in'));
  setTimeout(() => {
    t.classList.remove('in');
    t.classList.add('out');
    t.addEventListener('transitionend', () => t.remove(), { once: true });
  }, timeout);
}

function openModal() {
  const modal = document.getElementById('feedbackModal');
  if (!modal) return;
  modal.classList.remove('hidden');
  modal.querySelector('.modal__dialog')?.classList.add('shake-once');
  setTimeout(() => document.getElementById('feedbackText')?.focus(), 50);
}
function closeModal() {
  const modal = document.getElementById('feedbackModal');
  if (!modal) return;
  modal.classList.add('hidden');
  const txt = document.getElementById('feedbackText');
  if (txt) txt.value = '';
}

function fireConfetti(durationMs = 1600, count = 70) {
  const layer = document.getElementById('confettiLayer');
  if (!layer) return;
  const colors = ['#fbbf24', '#34d399', '#60a5fa', '#f472b6', '#f87171', '#a78bfa'];
  const symbols = ['🎉','✨','🎊','💫','🌟','🥳'];
  const ww = window.innerWidth;

  let spawned = 0;
  const spawn = () => {
    if (spawned >= count) return;
    spawned++;
    const node = document.createElement('span');
    node.className = 'confetti';
    node.textContent = symbols[Math.floor(Math.random() * symbols.length)];
    const x = Math.random() * ww;
    const delay = Math.random() * 200;
    const scale = 0.8 + Math.random() * 0.8;
    node.style.left = `${x}px`;
    node.style.color = colors[Math.floor(Math.random() * colors.length)];
    node.style.fontSize = `${16 + Math.random() * 18}px`;
    node.style.transform = `translateY(-20px) scale(${scale}) rotate(${Math.random()*360}deg)`;
    node.style.animationDelay = `${delay}ms`;
    layer.appendChild(node);
    setTimeout(() => node.remove(), 2500);
    setTimeout(spawn, 25);
  };
  spawn();

  setTimeout(() => {
    layer.querySelectorAll('.confetti').forEach(n => n.remove());
  }, durationMs + 3000);
}

function flashEffect(el, className, ms = 1500) {
  if (!el) return;
  el.classList.add(className);
  setTimeout(() => el.classList.remove(className), ms);
}

/* ===== Blinkit-style Celebration Overlay Controller ===== */
const CELEBRATE_DURATION = 2300;
const bandPresets = {
  bad: {
    icon: "😔",
    lines: [
      "We’re sorry — thanks for telling us.",
      "Noted. We'll keep improving.",
      "We appreciate the honesty."
    ],
    colors: { c1:"#64748b", c2:"#6366f1", c3:"#475569", s1:"rgba(255,255,255,.4)", s2:"rgba(255,255,255,.25)", s3:"rgba(255,255,255,.18)" }
  },
  moderate: {
    icon: "🙂",
    lines: [
      "Thanks — we’ll aim higher!",
      "Appreciate the feedback.",
      "Noted — thank you!"
    ],
    colors: { c1:"#f59e0b", c2:"#10b981", c3:"#14b8a6", s1:"rgba(255,255,255,.6)", s2:"rgba(255,255,255,.45)", s3:"rgba(255,255,255,.28)" }
  },
  good: {
    icon: "🙌",
    lines: [
      "Nice — glad you liked it!",
      "Thanks so much!",
      "Awesome — appreciate it!"
    ],
    colors: { c1:"#22c55e", c2:"#06b6d4", c3:"#a78bfa", s1:"rgba(255,255,255,.7)", s2:"rgba(255,255,255,.5)", s3:"rgba(255,255,255,.35)" }
  },
  best: {
    icon: "🎉",
    lines: [
      "Woohoo — amazing rating!",
      "You made our day! 🥳",
      "Thank you — you're awesome!"
    ],
    colors: { c1:"#7c3aed", c2:"#ec4899", c3:"#f59e0b", s1:"rgba(255,255,255,.85)", s2:"rgba(255,255,255,.6)", s3:"rgba(255,255,255,.35)" }
  }
};
function pickOne(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function getBand(r) { if (r <= 2) return "bad"; if (r <= 5) return "moderate"; if (r <= 8) return "good"; return "best"; }
function playBlinkitCelebration(rating) {
  const band = getBand(rating);
  const preset = bandPresets[band];
  const overlay = document.getElementById("celebrateOverlay");
  const iconEl = document.getElementById("celebrateIcon");
  const txtEl = document.getElementById("celebrateText");
  if (!overlay || !iconEl || !txtEl || !preset) return;

  overlay.style.setProperty("--c1", preset.colors.c1);
  overlay.style.setProperty("--c2", preset.colors.c2);
  overlay.style.setProperty("--c3", preset.colors.c3);
  overlay.style.setProperty("--s1", preset.colors.s1);
  overlay.style.setProperty("--s2", preset.colors.s2);
  overlay.style.setProperty("--s3", preset.colors.s3);

  iconEl.textContent = preset.icon;
  txtEl.textContent = pickOne(preset.lines);

  overlay.classList.remove("hidden");
  overlay.setAttribute("aria-hidden", "false");
  setTimeout(() => {
    overlay.classList.add("hidden");
    overlay.setAttribute("aria-hidden", "true");
  }, CELEBRATE_DURATION);
}

// ========= App =========
document.addEventListener('DOMContentLoaded', () => {
  const card = document.getElementById('card');

  const billInput = document.getElementById('billAmount');
  const ratingSlider = document.getElementById('serviceRating');
  const ratingValue = document.getElementById('ratingValue');
  const tipPercentEl = document.getElementById('tipPercent');
  const starsWrap = document.getElementById('stars');
  const peopleInput = document.getElementById('people');
  const currencySel = document.getElementById('currency');

  const tipAmountEl = document.getElementById('tipAmount');
  const totalAmountEl = document.getElementById('totalAmount');
  const perPersonEl = document.getElementById('perPerson');

  const errorDiv = document.getElementById('errorMessage');
  const calcBtn = document.getElementById('calcBtn');
  const resetBtn = document.getElementById('resetBtn');
  const themeSwitch = document.getElementById('themeSwitch');

  // inline error elements
  const billErr = document.getElementById('billAmountError');
  const peopleErr = document.getElementById('peopleError');
  const ratingErr = document.getElementById('ratingError');
  const currencyErr = document.getElementById('currencyError');

  // Feedback modal controls
  const feedbackClose = document.getElementById('feedbackClose');
  const feedbackCancel = document.getElementById('feedbackCancel');
  const feedbackSubmit = document.getElementById('feedbackSubmit');
  const feedbackText = document.getElementById('feedbackText');

  // --- State ---
  let hasSelectedRating = false;

  // Theme restore
  try {
    const savedTheme = JSON.parse(localStorage.getItem('tc_theme')) || 'auto';
    if (savedTheme === 'dark') {
      document.body.classList.add('dark');
      themeSwitch.checked = true;
    } else if (savedTheme === 'light') {
      document.body.classList.remove('dark');
      themeSwitch.checked = false;
    }
  } catch {}

  // Initialize UI
  ratingValue.textContent = '—';
  tipPercentEl.textContent = '—';
  setStarsActive(0);
  paintSliderTrack(ratingSlider, false);
  showResultsBox(false);
  clearAllInlineErrors();

  // Theme toggle
  themeSwitch.addEventListener('change', () => {
    const dark = themeSwitch.checked;
    document.body.classList.toggle('dark', dark);
    try { localStorage.setItem('tc_theme', JSON.stringify(dark ? 'dark' : 'light')); } catch {}
  });

  // Stars click
  starsWrap.addEventListener('click', (e) => {
    const btn = e.target.closest('.star');
    if (!btn) return;
    const value = Number(btn.dataset.value);
    applyRating(value);
  });

  // Stars keyboard
  starsWrap.querySelectorAll('.star').forEach((btn) => {
    btn.setAttribute('role', 'radio');
    btn.tabIndex = 0;
    btn.addEventListener('keydown', (e) => {
      const cur = hasSelectedRating ? Number(ratingSlider.value) : 0;
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
        e.preventDefault();
        applyRating(Math.min(10, Math.max(1, cur + 1)));
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
        e.preventDefault();
        applyRating(Math.max(1, cur - 1));
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        applyRating(Number(btn.dataset.value));
      }
    });
  });

  function applyRating(value) {
    ratingSlider.value = value;
    ratingValue.textContent = String(value);
    tipPercentEl.textContent = (value * 2) + '%';
    setStarsActive(value);
    hasSelectedRating = true;
    paintSliderTrack(ratingSlider, true);
    setInlineError(ratingErr, '');
    starsWrap.classList.remove('input-invalid');
  }

  // Slider input
  ratingSlider.addEventListener('input', () => {
    const value = Number(ratingSlider.value);
    applyRating(value);
  });

  // ======== VALIDATION HELPERS ========
  function setInlineError(el, msg) { if (!el) return; el.textContent = msg; }
  function clearAllInlineErrors() {
    setInlineError(billErr, '');
    setInlineError(peopleErr, '');
    setInlineError(ratingErr, '');
    setInlineError(currencyErr, '');
    [billInput, peopleInput, currencySel].forEach(i => i.classList.remove('input-invalid'));
    starsWrap.classList.remove('input-invalid');
    errorDiv.textContent = '';
  }

  function validateAll() {
    clearAllInlineErrors();
    let firstInvalid = null;

    // Bill
    const billVal = billInput.value.trim();
    const bill = parseFloat(billVal);
    if (!billVal || Number.isNaN(bill) || bill <= 0) {
      setInlineError(billErr, 'Bill amount is required.');
      billInput.classList.add('input-invalid');
      firstInvalid = firstInvalid || billInput;
    }

    // Currency
    const currency = currencySel.value;
    if (!currency) {
      setInlineError(currencyErr, 'Currency is required.');
      currencySel.classList.add('input-invalid');
      firstInvalid = firstInvalid || currencySel;
    }

    // People
    const peopleVal = peopleInput.value.trim();
    const people = parseInt(peopleVal, 10);
    if (!peopleVal || Number.isNaN(people) || people <= 0) {
      setInlineError(peopleErr, 'Number of people is required.');
      peopleInput.classList.add('input-invalid');
      firstInvalid = firstInvalid || peopleInput;
    }

    // Rating
    const rating = hasSelectedRating ? parseInt(ratingSlider.value, 10) : NaN;
    if (!hasSelectedRating || Number.isNaN(rating) || rating < 1 || rating > 10) {
      setInlineError(ratingErr, 'Service rating is required.');
      starsWrap.classList.add('input-invalid');
      if (!firstInvalid) {
        const firstStar = starsWrap.querySelector('.star');
        firstInvalid = firstStar || starsWrap;
      }
    }

    if (firstInvalid && typeof firstInvalid.focus === 'function') {
      firstInvalid.focus();
      firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    return {
      ok: !firstInvalid,
      values: { bill, currency, people, rating }
    };
  }

  /* ---------- Simple Confirm Popup (minimal) ---------- */
  function askConfirm() {
    return new Promise((resolve) => {
      const box = document.getElementById("confirmBox");
      const okBtn = document.getElementById("confirmOk");
      const cancelBtn = document.getElementById("confirmCancel");

      if (!box || !okBtn || !cancelBtn) {
        // fallback
        return resolve(window.confirm('Are you sure you want to submit?'));
      }

      // Show
      box.classList.remove("hidden");

      const cleanup = (result) => {
        box.classList.add("hidden");
        okBtn.removeEventListener("click", onOk);
        cancelBtn.removeEventListener("click", onCancel);
        resolve(result);
      };

      const onOk = () => cleanup(true);
      const onCancel = () => cleanup(false);

      okBtn.addEventListener("click", onOk);
      cancelBtn.addEventListener("click", onCancel);
    });
  }
  /* ---------- End Simple Confirm Popup ---------- */

  // ======== SUBMIT (async to await confirm) ========
  calcBtn.addEventListener('click', async () => {
    const confirmOk = await askConfirm();
    if (!confirmOk) return;

    const { ok, values } = validateAll();
    if (!ok) {
      showResultsBox(false);
      return;
    }

    const { bill, currency, people, rating } = values;

    // clear global error (if any)
    errorDiv.textContent = '';

    const tipPercent = rating * 0.02; // rating × 2%
    const tip = bill * tipPercent;
    const total = bill + tip;
    const perPerson = total / people;

    animateNumber(tipAmountEl, 0, tip, 500, currency);
    animateNumber(totalAmountEl, 0, total, 600, currency);
    animateNumber(perPersonEl, 0, perPerson, 650, currency);

    showResultsBox(true);

    // Full-screen overlay (classy but brief)
    playBlinkitCelebration(rating);

    // Band effects
    const resultsBox = document.getElementById('resultsBox');
    if (rating <= 2) {
      showToast('Sorry about your experience. Please share feedback.', 'danger', 2400);
      flashEffect(card, 'effect-moderate', 800);
      openModal();
    } else if (rating <= 5) {
      showToast('Thanks for the honest rating — noted.', 'neutral', 2200);
      flashEffect(resultsBox, 'effect-moderate', 1400);
    } else if (rating <= 8) {
      showToast('Thanks! Glad it was OK. ✅', 'success', 2000);
      flashEffect(resultsBox, 'effect-ok', 1400);
      fireConfetti(1200, 40);
    } else {
      fireConfetti(1600, 80);
      showToast('Awesome — thanks for the top rating! 🎉', 'celebrate', 2400);
      flashEffect(resultsBox, 'effect-best', 1600);
    }
  });

  // ======== MODAL EVENTS (1–2 stars) ========
  [feedbackClose, feedbackCancel].forEach(el => {
    el?.addEventListener('click', () => {
      closeModal();
      showToast('Feedback dismissed.', 'neutral', 1600);
    });
  });
  feedbackSubmit?.addEventListener('click', () => {
    const text = (feedbackText?.value || '').trim();
    if (!text) {
      showToast('Please add a few words before sending.', 'neutral', 1800);
      const dlg = document.querySelector('#feedbackModal .modal__dialog');
      dlg?.classList.add('shake-once');
      setTimeout(() => dlg?.classList.remove('shake-once'), 500);
      return;
    }
    closeModal();
    showToast('Thanks — your feedback was sent!', 'success', 2200);
  });

  // ======== RESET ========
  resetBtn.addEventListener('click', () => {
    billInput.value = '';
    peopleInput.value = '';
    currencySel.value = '';

    hasSelectedRating = false;
    ratingValue.textContent = '—';
    tipPercentEl.textContent = '—';
    setStarsActive(0);
    paintSliderTrack(ratingSlider, false);

    resetResults('INR');
    showResultsBox(false);

    clearAllInlineErrors();
    closeModal();
  });

  // ======== Helpers ========
  function resetResults(currency) {
    document.getElementById('tipAmount').textContent = fmtMoney(0, currency);
    document.getElementById('totalAmount').textContent = fmtMoney(0, currency);
    document.getElementById('perPerson').textContent = fmtMoney(0, currency);
  }
  function showResultsBox(show) {
    const box = document.getElementById('resultsBox');
    if (!box) return;
    if (show) {
      box.classList.remove('hidden');
      box.setAttribute('aria-hidden', 'false');
    } else {
      box.classList.add('hidden');
      box.setAttribute('aria-hidden', 'true');
    }
  }
});
