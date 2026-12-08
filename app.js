'use strict';

(function () {
  const cfg = window.ALGERIE_CONFIG || {};
  const db = window.AlgerieDB;
  const dossier = window.AlgerieDossier;

  const STORAGE_FORM_KEY = 'origines_algerie_last_form_v1';
  const STORAGE_UNLOCK_KEY = 'origines_algerie_unlocked_v1';

  const form = document.getElementById('surname-form');
  const surnameInput = document.getElementById('surname');
  const wilayaSelect = document.getElementById('wilaya');
  const communeInput = document.getElementById('commune');
  const familyNoteInput = document.getElementById('familyNote');
  const previewBtn = document.getElementById('preview-btn');
  const formError = document.getElementById('form-error');

  const unlockedBanner = document.getElementById('unlocked-banner');
  const resultsSection = document.getElementById('results-section');
  const lockedOfferBlock = document.getElementById('locked-offer-block');
  const unlockedOfferBlock = document.getElementById('unlocked-offer-block');
  const checkoutBtn = document.getElementById('checkout-btn');
  const openDossierBtn = document.getElementById('open-dossier-btn');
  const demoBox = document.getElementById('demo-box');
  const demoPdfBtn = document.getElementById('demo-pdf-btn');
  const demoStatus = document.getElementById('demo-status');

  const toggleAccessBtn = document.getElementById('toggle-access-btn');
  const accessCodePanel = document.getElementById('access-code-panel');
  const accessCodeInput = document.getElementById('access-code-input');
  const unlockCodeBtn = document.getElementById('unlock-code-btn');
  const accessCodeMsg = document.getElementById('access-code-msg');

  let lastAnalysis = null;
  let lastPayload = null;
  let isUnlocked = false;

  const urlParams = new URLSearchParams(window.location.search);
  const forceDemoFromUrl = urlParams.get('demo') === '1';

  function expectedCode() {
    return String(cfg.ACCESS_CODE || 'ALGERIE2026').trim().toUpperCase();
  }

  function showError(msg) {
    formError.textContent = msg;
    formError.hidden = false;
  }

  function clearError() {
    formError.hidden = true;
    formError.textContent = '';
  }

  function saveFormToStorage(payload) {
    try {
      localStorage.setItem(STORAGE_FORM_KEY, JSON.stringify(payload));
    } catch (_) {}
  }

  function loadFormFromStorage() {
    try {
      const raw = localStorage.getItem(STORAGE_FORM_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  }

  function setUnlocked(state) {
    isUnlocked = Boolean(state);
    if (isUnlocked) {
      try {
        localStorage.setItem(STORAGE_UNLOCK_KEY, expectedCode());
      } catch (_) {}
    }
    unlockedBanner.hidden = !isUnlocked;
    lockedOfferBlock.hidden = isUnlocked;
    unlockedOfferBlock.hidden = !isUnlocked;
    document.querySelectorAll('[data-lock-tag]').forEach((el) => {
      el.textContent = isUnlocked ? '✓ Débloqué — prêt à ouvrir' : 'Inclus dans le dossier complet';
      if (isUnlocked) {
        el.style.color = '#1B6E42';
      }
    });
  }

  function checkInitialUnlock() {
    const qsCode = (urlParams.get('acesso') || urlParams.get('access') || urlParams.get('code') || '').trim().toUpperCase();
    if (qsCode && qsCode === expectedCode()) {
      setUnlocked(true);
      return true;
    }
    try {
      if (localStorage.getItem(STORAGE_UNLOCK_KEY) === expectedCode()) {
        setUnlocked(true);
        return true;
      }
    } catch (_) {}
    return false;
  }

  function openFullDossier(analysis) {
    if (!analysis || !dossier) return;
    const html = dossier.buildPrintableDossierHtml(analysis);
    const win = window.open('', '_blank');
    if (win) {
      win.document.open();
      win.document.write(html);
      win.document.close();
      return;
    }
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    window.location.href = URL.createObjectURL(blob);
  }

  function renderPreview(analysis, payload) {
    lastAnalysis = analysis;
    lastPayload = payload;
    saveFormToStorage(payload);

    document.getElementById('res-surname-heading').textContent = analysis.surname;
    const locSummary = analysis.communeProvided
      ? `${analysis.wilaya.code} · ${analysis.wilaya.name} — ${analysis.commune} (${analysis.wilaya.culturalRegion})`
      : `${analysis.wilaya.code} · ${analysis.wilaya.name} (${analysis.wilaya.culturalRegion})`;
    document.getElementById('res-location-sub').textContent = locSummary;
    document.getElementById('res-archive-code').textContent = `RÉF. ${analysis.archiveCode}`;

    // Point 1
    document.getElementById('p1-title').textContent = analysis.stratum;
    document.getElementById('p1-text').textContent = `${analysis.originTitle}. ${analysis.etymology.slice(0, 210)}…`;

    // Point 2
    document.getElementById('p2-title').textContent = analysis.wilaya.dept1882;
    document.getElementById('p2-text').textContent = analysis.wilaya.anomPath;

    // Point 3
    document.getElementById('p3-title').textContent = `${analysis.variants1882.length} graphies d’archives détectées`;
    const variantsWrap = document.getElementById('p3-variants');
    variantsWrap.innerHTML = '';
    analysis.variants1882.slice(0, 5).forEach((v) => {
      const span = document.createElement('span');
      span.textContent = v;
      variantsWrap.appendChild(span);
    });
    if (analysis.variants1882.length > 5) {
      const more = document.createElement('span');
      more.textContent = `+${analysis.variants1882.length - 5} dans le PDF`;
      more.style.borderStyle = 'dashed';
      variantsWrap.appendChild(more);
    }

    document.getElementById('res-scholarly-note').textContent = analysis.scholarlyNotice;

    // Mockup couverture
    document.getElementById('mock-code').textContent = analysis.archiveCode;
    document.getElementById('mock-surname').textContent = analysis.surnameUpper;
    document.getElementById('mock-location').textContent = analysis.communeProvided
      ? `${analysis.wilaya.code} · ${analysis.wilaya.name.toUpperCase()} — ${analysis.commune.toUpperCase()}`
      : `${analysis.wilaya.code} · ${analysis.wilaya.name.toUpperCase()}`;
    document.getElementById('mock-stratum').textContent = analysis.stratum.toUpperCase();
    document.getElementById('mock-date').textContent = analysis.generatedDateFr;

    // CTA Checkout
    document.getElementById('cta-surname').textContent = analysis.surname;
    document.getElementById('cta-wilaya').textContent = `${analysis.wilaya.code} · ${analysis.wilaya.name}`;

    const hotmartUrl = String(cfg.HOTMART_CHECKOUT_URL || '').trim();
    if (hotmartUrl) {
      checkoutBtn.href = hotmartUrl;
      checkoutBtn.onclick = function () {
        saveFormToStorage(payload);
      };
    } else {
      checkoutBtn.href = '#preview-dossier';
      checkoutBtn.onclick = function (e) {
        e.preventDefault();
        openFullDossier(analysis);
      };
    }

    const showDemo = !isUnlocked && Boolean(cfg.DEMO_MODE || forceDemoFromUrl || !hotmartUrl);
    demoBox.hidden = !showDemo;
    demoStatus.textContent = '';

    resultsSection.hidden = false;
    resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function runAnalysis(payload) {
    const analysis = db.analyzeSurname(
      payload.surname,
      payload.wilaya,
      payload.commune || '',
      payload.familyNote || ''
    );
    renderPreview(analysis, payload);
  }

  function init() {
    if (db && Array.isArray(db.WILAYAS)) {
      wilayaSelect.innerHTML = '<option value="">— Sélectionnez votre wilaya (01 à 58) —</option>';
      for (const w of db.WILAYAS) {
        const opt = document.createElement('option');
        opt.value = w.name;
        opt.dataset.code = w.code;
        opt.textContent = `${w.code} · ${w.name} (${w.culturalRegion})`;
        wilayaSelect.appendChild(opt);
      }
    }

    const unlockedNow = checkInitialUnlock();

    const saved = loadFormFromStorage();
    const qsSurname = urlParams.get('surname') || (saved && saved.surname) || '';
    const qsWilaya = urlParams.get('wilaya') || (saved && saved.wilaya) || '';
    const qsCommune = urlParams.get('commune') || (saved && saved.commune) || '';
    const qsNote = urlParams.get('familyNote') || (saved && saved.familyNote) || '';

    if (qsSurname) surnameInput.value = qsSurname;
    if (qsWilaya) wilayaSelect.value = qsWilaya;
    if (qsCommune) communeInput.value = qsCommune;
    if (qsNote) familyNoteInput.value = qsNote;

    if (unlockedNow && qsSurname && qsWilaya) {
      runAnalysis({
        surname: qsSurname,
        wilaya: qsWilaya,
        commune: qsCommune,
        familyNote: qsNote
      });
    }
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    clearError();

    const payload = {
      surname: surnameInput.value.trim(),
      wilaya: wilayaSelect.value.trim(),
      commune: communeInput.value.trim(),
      familyNote: familyNoteInput.value.trim()
    };

    if (!payload.surname || payload.surname.length < 2) {
      return showError('Veuillez saisir votre nom de famille (au moins 2 lettres).');
    }
    if (!payload.wilaya) {
      return showError('Veuillez choisir votre wilaya d’origine dans la liste.');
    }

    previewBtn.disabled = true;
    try {
      runAnalysis(payload);
    } catch (err) {
      showError(err.message || 'Une erreur est survenue. Veuillez réessayer.');
    } finally {
      previewBtn.disabled = false;
    }
  });

  // Exemples rapides
  document.querySelectorAll('.qe-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      surnameInput.value = btn.dataset.surname || '';
      const targetCode = btn.dataset.wilaya || '16';
      const opt = Array.from(wilayaSelect.options).find((o) => o.dataset.code === targetCode);
      if (opt) wilayaSelect.value = opt.value;
      communeInput.value = btn.dataset.commune || '';
      familyNoteInput.value = btn.dataset.note || '';
      form.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
    });
  });

  openDossierBtn.addEventListener('click', function () {
    openFullDossier(lastAnalysis);
  });

  demoPdfBtn.addEventListener('click', function () {
    openFullDossier(lastAnalysis);
  });

  toggleAccessBtn.addEventListener('click', function () {
    accessCodePanel.hidden = !accessCodePanel.hidden;
    if (!accessCodePanel.hidden) accessCodeInput.focus();
  });

  unlockCodeBtn.addEventListener('click', function () {
    const val = (accessCodeInput.value || '').trim().toUpperCase();
    if (val === expectedCode()) {
      accessCodeMsg.textContent = '';
      setUnlocked(true);
      demoBox.hidden = true;
    } else {
      accessCodeMsg.textContent = 'Code invalide. Utilisez le lien d’accès reçu dans votre e-mail de confirmation Hotmart.';
    }
  });

  init();
})();
