'use strict';

(function () {
  const WHATSAPP_NUMBER = '5513996694454';

  const DAYS = {
    seg: {
      label: 'Segunda-feira',
      classes: [
        { time: '07:30', type: 'Pilates aparelho', teacher: 'Camila', spots: 2 },
        { time: '09:00', type: 'Pilates solo', teacher: 'Renata', spots: 3 },
        { time: '10:30', type: 'Pilates para gestantes', teacher: 'Beatriz', spots: 1 },
        { time: '17:30', type: 'Pilates aparelho', teacher: 'Juliana', spots: 0 },
        { time: '19:00', type: 'Alongamento', teacher: 'Lívia', spots: 2 }
      ]
    },
    ter: {
      label: 'Terça-feira',
      classes: [
        { time: '07:00', type: 'Pilates aparelho', teacher: 'Juliana', spots: 1 },
        { time: '08:30', type: 'Alongamento', teacher: 'Lívia', spots: 3 },
        { time: '10:00', type: 'Pilates para gestantes', teacher: 'Beatriz', spots: 2 },
        { time: '18:00', type: 'Pilates aparelho', teacher: 'Camila', spots: 0 },
        { time: '19:30', type: 'Pilates solo', teacher: 'Renata', spots: 2 }
      ]
    },
    qua: {
      label: 'Quarta-feira',
      classes: [
        { time: '07:30', type: 'Pilates aparelho', teacher: 'Camila', spots: 0 },
        { time: '09:00', type: 'Pilates solo', teacher: 'Renata', spots: 2 },
        { time: '11:00', type: 'Pilates para gestantes', teacher: 'Beatriz', spots: 2 },
        { time: '17:30', type: 'Pilates aparelho', teacher: 'Juliana', spots: 1 },
        { time: '19:00', type: 'Alongamento', teacher: 'Lívia', spots: 3 }
      ]
    },
    qui: {
      label: 'Quinta-feira',
      classes: [
        { time: '07:00', type: 'Pilates aparelho', teacher: 'Juliana', spots: 2 },
        { time: '08:30', type: 'Pilates solo', teacher: 'Renata', spots: 3 },
        { time: '10:00', type: 'Pilates para gestantes', teacher: 'Beatriz', spots: 0 },
        { time: '18:00', type: 'Pilates aparelho', teacher: 'Camila', spots: 1 },
        { time: '19:30', type: 'Alongamento', teacher: 'Lívia', spots: 2 }
      ]
    },
    sex: {
      label: 'Sexta-feira',
      classes: [
        { time: '07:30', type: 'Pilates aparelho', teacher: 'Camila', spots: 3 },
        { time: '09:00', type: 'Alongamento', teacher: 'Lívia', spots: 2 },
        { time: '10:30', type: 'Pilates para gestantes', teacher: 'Beatriz', spots: 1 },
        { time: '17:00', type: 'Pilates solo', teacher: 'Renata', spots: 2 },
        { time: '18:30', type: 'Pilates aparelho', teacher: 'Juliana', spots: 0 }
      ]
    },
    sab: {
      label: 'Sábado',
      classes: [
        { time: '08:00', type: 'Pilates aparelho', teacher: 'Camila', spots: 0 },
        { time: '09:15', type: 'Pilates solo', teacher: 'Renata', spots: 2 },
        { time: '10:30', type: 'Pilates para gestantes', teacher: 'Beatriz', spots: 1 },
        { time: '11:30', type: 'Alongamento', teacher: 'Lívia', spots: 3 }
      ]
    }
  };

  const PLANS = {
    '1': {
      freqLabel: '1x por semana',
      classesPerMonth: 4,
      periods: {
        mensal: { label: 'Mensal', badge: 'Sem fidelidade', monthly: 248.90, savings: 0, note: 'Renovação mês a mês' },
        trimestral: { label: 'Trimestral', badge: 'Mais procurado', monthly: 228.90, savings: 60.00, note: '3 meses · economia de R$ 60,00' },
        semestral: { label: 'Semestral', badge: 'Menor mensalidade', monthly: 209.90, savings: 234.00, note: '6 meses · economia de R$ 234,00' }
      }
    },
    '2': {
      freqLabel: '2x por semana',
      classesPerMonth: 8,
      periods: {
        mensal: { label: 'Mensal', badge: 'Sem fidelidade', monthly: 389.90, savings: 0, note: 'Renovação mês a mês' },
        trimestral: { label: 'Trimestral', badge: 'Mais procurado', monthly: 358.90, savings: 93.00, note: '3 meses · economia de R$ 93,00' },
        semestral: { label: 'Semestral', badge: 'Menor mensalidade', monthly: 329.90, savings: 360.00, note: '6 meses · economia de R$ 360,00' }
      }
    },
    '3': {
      freqLabel: '3x por semana',
      classesPerMonth: 12,
      periods: {
        mensal: { label: 'Mensal', badge: 'Sem fidelidade', monthly: 498.90, savings: 0, note: 'Renovação mês a mês' },
        trimestral: { label: 'Trimestral', badge: 'Mais procurado', monthly: 459.90, savings: 117.00, note: '3 meses · economia de R$ 117,00' },
        semestral: { label: 'Semestral', badge: 'Menor mensalidade', monthly: 419.90, savings: 474.00, note: '6 meses · economia de R$ 474,00' }
      }
    }
  };

  const PERIOD_ORDER = ['mensal', 'trimestral', 'semestral'];

  const state = {
    day: 'seg',
    freq: '2',
    period: 'trimestral',
    selectedClass: null,
    lastTrigger: null
  };

  function buildWhatsAppUrl(message) {
    return 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent("Gostei do site modelo pilates e quero um site assim para o meu negócio!");
  }

  function formatBRL(value) {
    return 'R$ ' + value.toFixed(2).replace('.', ',');
  }

  function createCheckIcon() {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', '16');
    svg.setAttribute('height', '16');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2.1');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');

    const poly = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
    poly.setAttribute('points', '20 6 9 17 4 12');
    svg.appendChild(poly);
    return svg;
  }

  function createArrowIcon() {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', '15');
    svg.setAttribute('height', '15');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');

    const path1 = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path1.setAttribute('d', 'M5 12h14');
    const path2 = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path2.setAttribute('d', 'm12 5 7 7-7 7');
    svg.appendChild(path1);
    svg.appendChild(path2);
    return svg;
  }

  // Elements
  const dayTabs = Array.from(document.querySelectorAll('.day-tab'));
  const daySummaryEl = document.getElementById('day-summary');
  const schedulePanelEl = document.getElementById('schedule-panel');

  const freqButtons = Array.from(document.querySelectorAll('[data-freq]'));
  const periodButtons = Array.from(document.querySelectorAll('[data-period]'));
  const plansGridEl = document.getElementById('plans-grid');
  const planSummaryLineEl = document.getElementById('plan-summary-line');
  const planSummarySubEl = document.getElementById('plan-summary-sub');
  const planWhatsappBtnEl = document.getElementById('plan-whatsapp-btn');

  const modalEl = document.getElementById('booking-modal');
  const modalCloseBtnEl = document.getElementById('modal-close-btn');
  const modalClassPillEl = document.getElementById('modal-class-pill');
  const bookingFormEl = document.getElementById('booking-form');
  const step1El = document.getElementById('booking-step-1');
  const step2El = document.getElementById('booking-step-2');
  const studentNameEl = document.getElementById('student-name');
  const nameErrorEl = document.getElementById('name-error');
  const goalErrorEl = document.getElementById('goal-error');
  const confirmSummaryEl = document.getElementById('confirm-summary');
  const whatsappConfirmBtnEl = document.getElementById('whatsapp-confirm-btn');
  const editBookingBtnEl = document.getElementById('edit-booking-btn');

  function formatSpotsLabel(spots) {
    if (spots === 0) return 'Lotada';
    if (spots === 1) return 'Última vaga';
    return spots + ' vagas';
  }

  function renderSchedule(dayKey) {
    const dayData = DAYS[dayKey];
    if (!dayData) return;

    state.day = dayKey;

    dayTabs.forEach((tab) => {
      const selected = tab.dataset.day === dayKey;
      tab.setAttribute('aria-selected', selected ? 'true' : 'false');
      tab.tabIndex = selected ? 0 : -1;
    });

    schedulePanelEl.setAttribute('aria-labelledby', 'tab-' + dayKey);

    const openCount = dayData.classes.filter((item) => item.spots > 0).length;
    daySummaryEl.textContent =
      dayData.label +
      ' · ' +
      openCount +
      (openCount === 1 ? ' horário com vaga' : ' horários com vaga');

    schedulePanelEl.replaceChildren();

    dayData.classes.forEach((cls) => {
      const isOpen = cls.spots > 0;
      const row = document.createElement(isOpen ? 'button' : 'div');
      row.className = 'schedule-row ' + (isOpen ? 'is-open' : 'is-full');

      if (isOpen) {
        row.type = 'button';
      } else {
        row.setAttribute('aria-disabled', 'true');
      }

      const timeEl = document.createElement('span');
      timeEl.className = 'row-time';
      timeEl.textContent = cls.time;

      const infoEl = document.createElement('span');
      infoEl.className = 'row-info';

      const titleEl = document.createElement('span');
      titleEl.className = 'row-title';
      titleEl.textContent = cls.type;

      const teacherEl = document.createElement('span');
      teacherEl.className = 'row-teacher';
      teacherEl.textContent = 'Prof. ' + cls.teacher + ' · 50 min';

      infoEl.appendChild(titleEl);
      infoEl.appendChild(teacherEl);

      const badgeEl = document.createElement('span');
      badgeEl.className =
        'row-badge ' +
        (cls.spots === 0 ? 'is-full' : cls.spots === 1 ? 'is-last' : 'is-available');
      badgeEl.textContent = formatSpotsLabel(cls.spots);

      const ctaEl = document.createElement('span');
      ctaEl.className = 'row-cta';
      if (isOpen) {
        ctaEl.textContent = 'Agendar';
        ctaEl.appendChild(createArrowIcon());
      } else {
        ctaEl.textContent = 'Sem vagas';
      }

      row.appendChild(timeEl);
      row.appendChild(infoEl);
      row.appendChild(badgeEl);
      row.appendChild(ctaEl);

      if (isOpen) {
        row.addEventListener('click', function () {
          openBookingModal(dayData.label, cls, row);
        });
      }

      schedulePanelEl.appendChild(row);
    });
  }

  function renderPlans() {
    const freqPlan = PLANS[state.freq];
    if (!freqPlan) return;

    freqButtons.forEach((btn) => {
      const active = btn.dataset.freq === state.freq;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-checked', active ? 'true' : 'false');
    });

    periodButtons.forEach((btn) => {
      const active = btn.dataset.period === state.period;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-checked', active ? 'true' : 'false');
    });

    plansGridEl.replaceChildren();

    PERIOD_ORDER.forEach((periodKey) => {
      const item = freqPlan.periods[periodKey];
      const isSelected = periodKey === state.period;
      const perClass = item.monthly / freqPlan.classesPerMonth;

      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'plan-card' + (isSelected ? ' is-selected' : '');
      card.setAttribute('aria-pressed', isSelected ? 'true' : 'false');

      const topEl = document.createElement('div');
      topEl.className = 'plan-card-top';

      const nameEl = document.createElement('h3');
      nameEl.textContent = item.label;

      const pillEl = document.createElement('span');
      pillEl.className = 'plan-pill' + (periodKey === 'semestral' ? ' is-sand' : '');
      pillEl.textContent = item.badge;

      topEl.appendChild(nameEl);
      topEl.appendChild(pillEl);

      const priceWrapEl = document.createElement('div');
      priceWrapEl.className = 'plan-price-wrap';

      const amountEl = document.createElement('span');
      amountEl.className = 'plan-price-amount';
      amountEl.textContent = formatBRL(item.monthly);

      const unitEl = document.createElement('span');
      unitEl.className = 'plan-price-unit';
      unitEl.textContent = '/mês';

      priceWrapEl.appendChild(amountEl);
      priceWrapEl.appendChild(unitEl);

      const perClassEl = document.createElement('p');
      perClassEl.className = 'plan-per-class';
      perClassEl.textContent =
        formatBRL(perClass) + ' por aula · ' + item.note;

      const featuresEl = document.createElement('ul');
      featuresEl.className = 'plan-features';

      const perks = [
        freqPlan.classesPerMonth + ' aulas por mês (' + freqPlan.freqLabel + ')',
        'Reposição combinada dentro do mês',
        'Acompanhamento em turma reduzida'
      ];

      perks.forEach((perk) => {
        const li = document.createElement('li');
        li.appendChild(createCheckIcon());
        const span = document.createElement('span');
        span.textContent = perk;
        li.appendChild(span);
        featuresEl.appendChild(li);
      });

      card.appendChild(topEl);
      card.appendChild(priceWrapEl);
      card.appendChild(perClassEl);
      card.appendChild(featuresEl);

      card.addEventListener('click', function () {
        state.period = periodKey;
        renderPlans();
      });

      plansGridEl.appendChild(card);
    });

    const selected = freqPlan.periods[state.period];
    const perClassSelected = selected.monthly / freqPlan.classesPerMonth;

    planSummaryLineEl.textContent =
      freqPlan.freqLabel +
      ' · Plano ' +
      selected.label.toLowerCase() +
      ' · ' +
      formatBRL(selected.monthly) +
      '/mês';

    planSummarySubEl.textContent =
      freqPlan.classesPerMonth +
      ' aulas por mês (' +
      formatBRL(perClassSelected) +
      ' por aula)' +
      (selected.savings > 0
        ? ' · Economia total de ' + formatBRL(selected.savings)
        : ' · Sem fidelidade');

    const waMessage =
      'Olá! Gostaria de saber mais sobre o plano ' +
      selected.label +
      ' (' +
      freqPlan.freqLabel +
      ' - ' +
      formatBRL(selected.monthly) +
      '/mês) no Studio Salina.';

    planWhatsappBtnEl.href = buildWhatsAppUrl(waMessage);
  }

  function clearBookingErrors() {
    nameErrorEl.hidden = true;
    goalErrorEl.hidden = true;
  }

  function showBookingStep(stepNumber) {
    step1El.hidden = stepNumber !== 1;
    step2El.hidden = stepNumber !== 2;
  }

  function openBookingModal(dayLabel, cls, triggerEl) {
    state.selectedClass = {
      dayLabel: dayLabel,
      time: cls.time,
      type: cls.type,
      teacher: cls.teacher,
      spots: cls.spots
    };
    state.lastTrigger = triggerEl || document.activeElement;

    modalClassPillEl.replaceChildren();
    const strongEl = document.createElement('strong');
    strongEl.textContent = cls.type + ' · ' + dayLabel + ', ' + cls.time;
    const subEl = document.createElement('span');
    const spotsText =
      cls.spots === 1 ? 'Última vaga disponível' : cls.spots + ' vagas restantes';
    subEl.textContent = 'Prof. ' + cls.teacher + ' · ' + spotsText;
    modalClassPillEl.appendChild(strongEl);
    modalClassPillEl.appendChild(subEl);

    clearBookingErrors();
    showBookingStep(1);

    const goalRadios = Array.from(
      bookingFormEl.querySelectorAll('input[name="goal"]')
    );
    if (cls.type === 'Pilates para gestantes') {
      goalRadios.forEach((radio) => {
        radio.checked = radio.value === 'Gestação';
      });
    }

    modalEl.hidden = false;
    document.body.classList.add('modal-open');
    studentNameEl.focus();
  }

  function closeBookingModal() {
    if (modalEl.hidden) return;
    modalEl.hidden = true;
    document.body.classList.remove('modal-open');
    if (state.lastTrigger && typeof state.lastTrigger.focus === 'function') {
      state.lastTrigger.focus();
    }
  }

  function renderConfirmation(name, goal) {
    const cls = state.selectedClass;
    if (!cls) return;

    const rows = [
      ['Dia', cls.dayLabel],
      ['Horário', cls.time],
      ['Aula', cls.type],
      ['Professora', 'Prof. ' + cls.teacher],
      ['Seu nome', name],
      ['Objetivo', goal],
      ['Valor', 'Grátis (aula experimental)']
    ];

    confirmSummaryEl.replaceChildren();
    rows.forEach(([label, val]) => {
      const row = document.createElement('div');
      row.className = 'confirm-row';

      const dt = document.createElement('dt');
      dt.textContent = label;

      const dd = document.createElement('dd');
      dd.textContent = val;

      row.appendChild(dt);
      row.appendChild(dd);
      confirmSummaryEl.appendChild(row);
    });

    const msg =
      'Olá! Quero agendar uma aula experimental grátis no Studio Salina.\n\n' +
      'Dia: ' + cls.dayLabel + '\n' +
      'Horário: ' + cls.time + '\n' +
      'Aula: ' + cls.type + ' (Prof. ' + cls.teacher + ')\n' +
      'Nome: ' + name + '\n' +
      'Objetivo: ' + goal;

    whatsappConfirmBtnEl.href = buildWhatsAppUrl(msg);
  }

  // Event listeners: day tabs + keyboard navigation
  dayTabs.forEach((tab, index) => {
    tab.addEventListener('click', function () {
      renderSchedule(tab.dataset.day);
    });

    tab.addEventListener('keydown', function (event) {
      let nextIndex = null;
      if (event.key === 'ArrowRight') nextIndex = (index + 1) % dayTabs.length;
      if (event.key === 'ArrowLeft') nextIndex = (index - 1 + dayTabs.length) % dayTabs.length;
      if (event.key === 'Home') nextIndex = 0;
      if (event.key === 'End') nextIndex = dayTabs.length - 1;
      if (nextIndex === null) return;

      event.preventDefault();
      const targetTab = dayTabs[nextIndex];
      targetTab.focus();
      renderSchedule(targetTab.dataset.day);
    });
  });

  // Event listeners: plan controls
  freqButtons.forEach((btn) => {
    btn.addEventListener('click', function () {
      state.freq = btn.dataset.freq;
      renderPlans();
    });
  });

  periodButtons.forEach((btn) => {
    btn.addEventListener('click', function () {
      state.period = btn.dataset.period;
      renderPlans();
    });
  });

  // Event listeners: booking modal
  bookingFormEl.addEventListener('submit', function (event) {
    event.preventDefault();
    clearBookingErrors();

    const name = studentNameEl.value.trim();
    const checkedGoal = bookingFormEl.querySelector('input[name="goal"]:checked');
    const goal = checkedGoal ? checkedGoal.value : '';

    let hasError = false;
    if (name.length < 2) {
      nameErrorEl.hidden = false;
      hasError = true;
    }
    if (!goal) {
      goalErrorEl.hidden = false;
      hasError = true;
    }

    if (hasError) {
      if (!nameErrorEl.hidden) {
        studentNameEl.focus();
      } else {
        const firstGoal = bookingFormEl.querySelector('input[name="goal"]');
        if (firstGoal) firstGoal.focus();
      }
      return;
    }

    renderConfirmation(name, goal);
    showBookingStep(2);
    whatsappConfirmBtnEl.focus();
  });

  studentNameEl.addEventListener('input', function () {
    if (!nameErrorEl.hidden && studentNameEl.value.trim().length >= 2) {
      nameErrorEl.hidden = true;
    }
  });

  bookingFormEl.querySelectorAll('input[name="goal"]').forEach((radio) => {
    radio.addEventListener('change', function () {
      goalErrorEl.hidden = true;
    });
  });

  editBookingBtnEl.addEventListener('click', function () {
    showBookingStep(1);
    studentNameEl.focus();
  });

  modalCloseBtnEl.addEventListener('click', closeBookingModal);

  modalEl.addEventListener('click', function (event) {
    if (event.target === modalEl) {
      closeBookingModal();
    }
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && !modalEl.hidden) {
      closeBookingModal();
    }
  });

  // Initial render
  renderSchedule(state.day);
  renderPlans();
})();
