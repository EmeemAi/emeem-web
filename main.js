/* ==========================================================================
   EMEEM. — EL MEDIO ES EL MENSAJE
   Zero-dependency vanilla interaction layer
   ========================================================================== */

(() => {
  'use strict';

  const root = document.documentElement;
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)');

  /* ------------------------------------------------------------------------
     1. Photolith Inversion Mode ([ INVERTIR ] / Keyboard shortcut "I")
     ------------------------------------------------------------------------ */
  const invertBtn = document.getElementById('invert-toggle');
  const themeColorMeta = document.querySelector('meta[name="theme-color"]');

  function syncThemeColorMeta() {
    if (!themeColorMeta) return;
    const isInverted = root.classList.contains('is-inverted');
    themeColorMeta.setAttribute('content', isInverted ? '#F5F5F3' : '#050505');
  }

  function togglePhotolith() {
    const isInverted = root.classList.toggle('is-inverted');
    if (invertBtn) {
      invertBtn.setAttribute('aria-pressed', String(isInverted));
      invertBtn.textContent = isInverted ? '[ RESTAURAR ]' : '[ INVERTIR ]';
    }
    syncThemeColorMeta();
  }

  if (invertBtn) {
    invertBtn.addEventListener('click', togglePhotolith);
  }

  document.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.key.toLowerCase() !== 'i') return;

    const target = event.target;
    const isEditable =
      target instanceof HTMLElement &&
      (target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT' ||
        target.isContentEditable);

    if (isEditable) return;
    event.preventDefault();
    togglePhotolith();
  });

  /* ------------------------------------------------------------------------
     2. Quentin Fiore Mirrored Typography Gesture (Hover, Focus, Tap/Click)
     ------------------------------------------------------------------------ */
  const fioreMirror = document.getElementById('fiore-mirror');

  if (fioreMirror) {
    fioreMirror.addEventListener('click', () => {
      const revealed = fioreMirror.classList.toggle('is-revealed');
      fioreMirror.setAttribute('aria-pressed', String(revealed));
    });
  }

  /* ------------------------------------------------------------------------
     3. Live Folio & Header Polarity Sync via IntersectionObserver
     ------------------------------------------------------------------------ */
  const editorialBar = document.querySelector('.editorial-bar');
  const liveFolio = document.getElementById('live-folio');
  const spreads = Array.from(document.querySelectorAll('.spread[data-spread]'));
  const totalSpreads = String(spreads.length).padStart(2, '0');

  function updateFolio(spreadEl) {
    if (!liveFolio || !spreadEl) return;
    const num = spreadEl.dataset.spread || '01';
    const title = spreadEl.dataset.title || 'PORTADA';
    liveFolio.textContent = `PÁG. ${num} / ${totalSpreads} — ${title}`;
  }

  function updateHeaderTheme(spreadEl) {
    if (!editorialBar || !spreadEl) return;
    const theme = spreadEl.dataset.theme === 'dark' ? 'dark' : 'light';
    editorialBar.setAttribute('data-header-theme', theme);
  }

  function findSpreadAtY(probeY) {
    let active = spreads[0];
    for (let i = 0; i < spreads.length; i += 1) {
      const rect = spreads[i].getBoundingClientRect();
      if (rect.top <= probeY) {
        active = spreads[i];
      }
      if (rect.top <= probeY && rect.bottom > probeY) {
        return spreads[i];
      }
    }
    return active;
  }

  function syncNavigationState() {
    if (spreads.length === 0) return;
    const headerSpread = findSpreadAtY(24);
    const folioSpread = findSpreadAtY(Math.min(window.innerHeight * 0.34, 280));
    updateHeaderTheme(headerSpread);
    updateFolio(folioSpread);
  }

  if ('IntersectionObserver' in window && spreads.length > 0) {
    const spreadObserver = new IntersectionObserver(
      () => {
        syncNavigationState();
      },
      {
        rootMargin: '-24px 0px -60% 0px',
        threshold: [0, 0.1, 0.25, 0.5, 0.75, 1],
      }
    );

    spreads.forEach((spread) => spreadObserver.observe(spread));
  }

  if (spreads.length > 0) {
    let scrollTicking = false;
    window.addEventListener(
      'scroll',
      () => {
        if (scrollTicking) return;
        scrollTicking = true;
        window.requestAnimationFrame(() => {
          syncNavigationState();
          scrollTicking = false;
        });
      },
      { passive: true }
    );
    window.addEventListener('resize', syncNavigationState, { passive: true });
    syncNavigationState();
  }

  /* ------------------------------------------------------------------------
     4. Restrained Editorial Scroll Reveal
     ------------------------------------------------------------------------ */
  const revealNodes = Array.from(document.querySelectorAll('[data-reveal]'));

  if (!reducedMotionQuery.matches && 'IntersectionObserver' in window && revealNodes.length > 0) {
    root.classList.add('js-ready');

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-inview');
          observer.unobserve(entry.target);
        });
      },
      {
        rootMargin: '0px 0px -8% 0px',
        threshold: 0.05,
      }
    );

    revealNodes.forEach((node) => revealObserver.observe(node));
  }

  /* ------------------------------------------------------------------------
     5. Differential Optical Lens Cursor (Fine Pointer + Motion Allowed)
     ------------------------------------------------------------------------ */
  const lens = document.getElementById('optical-lens');

  if (lens && finePointerQuery.matches && !reducedMotionQuery.matches) {
    lens.classList.add('is-active');

    let targetX = -100;
    let targetY = -100;
    let currentX = -100;
    let currentY = -100;
    let rafId = null;
    let hasEntered = false;

    const interactiveSelector =
      'a, button, input, textarea, .discipline-row, .fiore-mirror, .plate-figure, .tesis-accent';

    function renderLens() {
      const dx = targetX - currentX;
      const dy = targetY - currentY;

      currentX += dx * 0.22;
      currentY += dy * 0.22;

      lens.style.transform = `translate3d(${currentX.toFixed(2)}px, ${currentY.toFixed(2)}px, 0) translate(-50%, -50%)`;

      if (Math.abs(dx) > 0.1 || Math.abs(dy) > 0.1) {
        rafId = window.requestAnimationFrame(renderLens);
      } else {
        currentX = targetX;
        currentY = targetY;
        lens.style.transform = `translate3d(${currentX.toFixed(2)}px, ${currentY.toFixed(2)}px, 0) translate(-50%, -50%)`;
        rafId = null;
      }
    }

    function scheduleRender() {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(renderLens);
      }
    }

    document.addEventListener(
      'mousemove',
      (event) => {
        targetX = event.clientX;
        targetY = event.clientY;

        if (!hasEntered) {
          currentX = targetX;
          currentY = targetY;
          hasEntered = true;
          lens.classList.add('is-visible');
        }

        const hoverTarget =
          event.target instanceof Element ? event.target.closest(interactiveSelector) : null;
        lens.classList.toggle('is-expanded', Boolean(hoverTarget));

        scheduleRender();
      },
      { passive: true }
    );

    document.addEventListener('mouseleave', () => {
      lens.classList.remove('is-visible', 'is-expanded');
      hasEntered = false;
    });

    reducedMotionQuery.addEventListener('change', (event) => {
      if (event.matches) {
        lens.classList.remove('is-active', 'is-visible', 'is-expanded');
        if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
      }
    });
  }

  /* ------------------------------------------------------------------------
     6. WhatsApp Direct Link (Ready for Number Registration)
     ------------------------------------------------------------------------ */
  const whatsappLink = document.getElementById('whatsapp-link');
  const whatsappStatus = document.getElementById('whatsapp-status');

  if (whatsappLink) {
    const rawNumber = (whatsappLink.dataset.whatsappNumber || '').replace(/\D+/g, '');
    const defaultMsg =
      whatsappLink.dataset.whatsappMessage || 'Hola Emeem, quiero consultar por un proyecto web.';

    if (rawNumber) {
      whatsappLink.href = `https://wa.me/${rawNumber}?text=${encodeURIComponent(defaultMsg)}`;
      whatsappLink.target = '_blank';
    } else {
      whatsappLink.addEventListener('click', (event) => {
        event.preventDefault();
        if (whatsappStatus) {
          whatsappStatus.textContent =
            'LÍNEA DE WHATSAPP EN REGISTRO. USA EL FORMULARIO O ESCRIBE A EMEEM.AI.LAB@GMAIL.COM.';
          whatsappStatus.hidden = false;
        }
        const firstField = document.getElementById('field-name');
        if (firstField) firstField.focus();
      });
    }
  }

  /* ------------------------------------------------------------------------
     7. Transmission Form — Cloud Firestore Persistence + Mailto Fallback
     ------------------------------------------------------------------------ */
  const FIREBASE_CONFIG = {
    projectId: 'emeem-web',
    appId: '1:314048845534:web:36311c3049fa22cb9f944f',
    storageBucket: 'emeem-web.firebasestorage.app',
    apiKey: 'AIzaSyDnSDTroEndEeTVbj3YsLqAk_XQciV-y60',
    authDomain: 'emeem-web.firebaseapp.com',
    messagingSenderId: '314048845534',
  };

  let firestoreClientPromise = null;

  function loadFirestoreClient() {
    if (!firestoreClientPromise) {
      firestoreClientPromise = Promise.all([
        import('https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js'),
        import('https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js'),
      ]).then(([appMod, fsMod]) => {
        const app = appMod.initializeApp(FIREBASE_CONFIG);
        const db = fsMod.getFirestore(app);
        return {
          db,
          collection: fsMod.collection,
          addDoc: fsMod.addDoc,
          serverTimestamp: fsMod.serverTimestamp,
        };
      });
    }
    return firestoreClientPromise;
  }

  const signalForm = document.getElementById('signal-form');
  const formFeedback = document.getElementById('form-feedback');
  const submitBtn = document.getElementById('signal-submit');

  if (signalForm && formFeedback) {
    const nameInput = document.getElementById('field-name');
    const emailInput = document.getElementById('field-email');
    const projectInput = document.getElementById('field-project');
    const inputs = [nameInput, emailInput, projectInput].filter(Boolean);

    inputs.forEach((input) => {
      input.addEventListener('input', () => {
        input.removeAttribute('aria-invalid');
      });
    });

    signalForm.addEventListener('submit', async (event) => {
      event.preventDefault();

      const nameVal = nameInput ? nameInput.value.trim() : '';
      const emailVal = emailInput ? emailInput.value.trim() : '';
      const projectVal = projectInput ? projectInput.value.trim() : '';
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      let firstInvalid = null;

      if ((!nameVal || nameVal.length > 120) && nameInput) {
        nameInput.setAttribute('aria-invalid', 'true');
        firstInvalid = firstInvalid || nameInput;
      }

      if ((!emailVal || emailVal.length > 180 || !emailPattern.test(emailVal)) && emailInput) {
        emailInput.setAttribute('aria-invalid', 'true');
        firstInvalid = firstInvalid || emailInput;
      }

      if ((!projectVal || projectVal.length < 3 || projectVal.length > 2000) && projectInput) {
        projectInput.setAttribute('aria-invalid', 'true');
        firstInvalid = firstInvalid || projectInput;
      }

      formFeedback.textContent = '';

      if (firstInvalid) {
        const errorLine = document.createElement('p');
        errorLine.className = 'form-status__msg mono';
        errorLine.textContent =
          'COMPLETA LOS TRES CAMPOS CON UN CORREO VÁLIDO (MÍN. 3 CARACTERES EN EL PROYECTO).';
        formFeedback.appendChild(errorLine);
        formFeedback.hidden = false;
        firstInvalid.focus();
        return;
      }

      const subject = encodeURIComponent(`Transmisión — ${nameVal}`);
      const body = encodeURIComponent(
        `Nombre o estudio: ${nameVal}\nCorreo: ${emailVal}\n\nProyecto:\n${projectVal}`
      );
      const mailtoHref = `mailto:emeem.ai.lab@gmail.com?subject=${subject}&body=${body}`;

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.setAttribute('aria-busy', 'true');
        submitBtn.textContent = 'TRANSMITIENDO...';
      }

      const saveToFirestore = loadFirestoreClient()
        .then(({ db, collection, addDoc, serverTimestamp }) =>
          addDoc(collection(db, 'transmisiones'), {
            name: nameVal,
            email: emailVal,
            project: projectVal,
            source: 'emeem-web',
            createdAt: serverTimestamp(),
          })
        )
        .catch((err) => {
          firestoreClientPromise = null;
          throw err;
        });

      const APPS_SCRIPT_URL =
        'https://script.google.com/macros/s/AKfycbw1Zzysd0o-WbIp_MTFOqu5FVPeTthLboQNnxVs_DgYDfrnuCl5xM76ubfJiKwPK91q/exec';

      const sendEmailNotification = fetch(APPS_SCRIPT_URL, {
        method: 'POST',
        redirect: 'follow',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8',
        },
        body: JSON.stringify({
          name: nameVal,
          email: emailVal,
          project: projectVal,
        }),
      }).then(async (response) => {
        if (!response.ok) {
          throw new Error(`Apps Script HTTP ${response.status}`);
        }
        const data = await response.json();
        if (!data || data.ok !== true) {
          throw new Error((data && data.error) || 'Apps Script rejected submission');
        }
        return data;
      });

      try {
        const [firestoreResult, emailResult] = await Promise.allSettled([
          saveToFirestore,
          sendEmailNotification,
        ]);

        if (firestoreResult.status === 'fulfilled' || emailResult.status === 'fulfilled') {
          const confirmLine = document.createElement('p');
          confirmLine.className = 'form-status__msg mono';
          confirmLine.textContent = 'SEÑAL RECIBIDA. RESPONDEREMOS EN MENOS DE 48 HORAS.';
          formFeedback.appendChild(confirmLine);
          formFeedback.hidden = false;

          signalForm.reset();
        } else {
          throw new Error('Both Firestore and email notification failed');
        }
      } catch (_error) {
        const fallbackLine = document.createElement('p');
        fallbackLine.className = 'form-status__msg mono';
        fallbackLine.textContent =
          'NO SE PUDO CONECTAR CON EL SERVIDOR. PUEDES ENVIAR TU MENSAJE DIRECTAMENTE POR CORREO:';

        const mailtoLink = document.createElement('a');
        mailtoLink.className = 'form-status__mailto mono';
        mailtoLink.href = mailtoHref;
        mailtoLink.textContent = 'ABRIR EN CORREO ↗';

        formFeedback.appendChild(fallbackLine);
        formFeedback.appendChild(mailtoLink);
        formFeedback.hidden = false;
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.removeAttribute('aria-busy');
          submitBtn.textContent = 'ENVIAR SEÑAL →';
        }
      }
    });
  }
})();
