(function () {
  'use strict';

  var WHATSAPP_NUMBER = '5513996694454';

  var BASE_BATH = {
    pequeno: 54.90,
    medio: 69.90,
    grande: 94.90
  };

  var LONG_COAT_EXTRA = {
    pequeno: 14.90,
    medio: 19.90,
    grande: 24.90
  };

  var SERVICE_EXTRA = {
    banho: { pequeno: 0, medio: 0, grande: 0 },
    'tosa-higienica': { pequeno: 18.00, medio: 18.00, grande: 18.00 },
    'tosa-completa': { pequeno: 40.00, medio: 50.00, grande: 65.00 }
  };

  var ADDON_PRICES = {
    hidratacao: { pequeno: 22.90, medio: 27.90, grande: 34.90 },
    unhas: { pequeno: 14.90, medio: 14.90, grande: 14.90 }
  };

  var PICKUP_FEE = 12.00;

  var PORTE_LABELS = {
    pequeno: 'Pequeno (até 10 kg)',
    medio: 'Médio (10 a 22 kg)',
    grande: 'Grande (acima de 22 kg)'
  };

  var PELO_LABELS = {
    curto: 'Pelo curto',
    longo: 'Pelo longo'
  };

  var SERVICE_LABELS = {
    banho: 'Banho completo',
    'tosa-higienica': 'Banho e tosa higiênica',
    'tosa-completa': 'Banho e tosa completa'
  };

  var ADDON_LABELS = {
    hidratacao: 'Hidratação',
    unhas: 'Corte de unhas'
  };

  var WEEKDAY_SLOTS = ['08:30', '09:30', '10:30', '11:30', '13:30', '14:30', '15:30', '16:30'];
  var SATURDAY_SLOTS = ['08:30', '09:30', '10:30', '11:30', '12:30'];
  var WEEK_SHORT = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  var WEEK_FULL = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];
  var MONTH_SHORT = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

  var brlFormatter = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  });

  function formatBRL(value) {
    return brlFormatter.format(value);
  }

  function pad2(n) {
    return n < 10 ? '0' + n : String(n);
  }

  function buildNextSevenDays() {
    var days = [];
    var now = new Date();
    now.setHours(0, 0, 0, 0);

    for (var i = 0; i < 7; i++) {
      var d = new Date(now.getTime());
      d.setDate(now.getDate() + i);
      var dow = d.getDay();
      var closed = dow === 0;
      var iso = d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
      var dateText = pad2(d.getDate()) + '/' + pad2(d.getMonth() + 1);
      var shortTitle = i === 0 ? 'Hoje' : (i === 1 ? 'Amanhã' : WEEK_SHORT[dow]);
      var fullTitle = WEEK_FULL[dow] + ', ' + d.getDate() + ' de ' + MONTH_SHORT[d.getMonth()];

      var rawSlots = dow === 6 ? SATURDAY_SLOTS : (closed ? [] : WEEKDAY_SLOTS);
      var seed = d.getDate() + dow * 3 + i;
      var slots = rawSlots.map(function (time, idx) {
        var occupied = ((seed + idx * 5) % 4 === 1) || ((seed + idx) % 7 === 0);
        return {
          time: time,
          occupied: occupied
        };
      });

      if (!closed && slots.every(function (s) { return s.occupied; })) {
        slots[0].occupied = false;
      }

      days.push({
        iso: iso,
        shortTitle: shortTitle,
        dateText: dateText,
        fullTitle: fullTitle,
        closed: closed,
        slots: slots
      });
    }

    return days;
  }

  var days = buildNextSevenDays();
  var firstOpenDay = days.find(function (d) { return !d.closed; }) || days[0];
  var firstFreeSlot = firstOpenDay.slots.find(function (s) { return !s.occupied; });

  var state = {
    step: 1,
    porte: 'pequeno',
    pelo: 'curto',
    servico: 'banho',
    adicionais: {
      hidratacao: false,
      unhas: false
    },
    levaTraz: false,
    diaIso: firstOpenDay.iso,
    horario: firstFreeSlot ? firstFreeSlot.time : '',
    tutor: '',
    pet: '',
    obs: ''
  };

  var form = document.getElementById('booking-form');
  var stepButtons = Array.prototype.slice.call(document.querySelectorAll('[data-step-btn]'));
  var stepPanels = Array.prototype.slice.call(document.querySelectorAll('[data-step-panel]'));
  var mobileTotalEl = document.getElementById('mobile-total');
  var asideTotalEl = document.getElementById('aside-total');
  var asideSummaryEl = document.getElementById('aside-summary-list');
  var finalTotalEl = document.getElementById('final-total-badge');
  var finalSummaryEl = document.getElementById('final-summary-list');
  var longCoatPriceEl = document.getElementById('long-coat-price');
  var step2PetLabelEl = document.getElementById('step2-pet-label');
  var hidratacaoPriceEl = document.getElementById('hidratacao-price');
  var daysGridEl = document.getElementById('days-grid');
  var slotsGridEl = document.getElementById('slots-grid');
  var selectedDayTitleEl = document.getElementById('selected-day-title');
  var slotErrorEl = document.getElementById('slot-error');
  var pickupStep2El = document.getElementById('pickup-step2');
  var pickupStep4El = document.getElementById('pickup-step4');
  var tutorInput = document.getElementById('tutor-name');
  var petInput = document.getElementById('pet-name');
  var notesInput = document.getElementById('pet-notes');
  var tutorErrorEl = document.getElementById('tutor-error');
  var petErrorEl = document.getElementById('pet-error');
  var waFeedbackEl = document.getElementById('wa-feedback');
  var waDirectLinkEl = document.getElementById('wa-direct-link');

  function getSelectedDay() {
    return days.find(function (d) { return d.iso === state.diaIso; }) || firstOpenDay;
  }

  function calculateBreakdown() {
    var base = BASE_BATH[state.porte];
    var coat = state.pelo === 'longo' ? LONG_COAT_EXTRA[state.porte] : 0;
    var serviceExtra = SERVICE_EXTRA[state.servico][state.porte];
    var mainServicePrice = base + coat + serviceExtra;
    var hidratacaoPrice = state.adicionais.hidratacao ? ADDON_PRICES.hidratacao[state.porte] : 0;
    var unhasPrice = state.adicionais.unhas ? ADDON_PRICES.unhas[state.porte] : 0;
    var pickupPrice = state.levaTraz ? PICKUP_FEE : 0;
    var total = mainServicePrice + hidratacaoPrice + unhasPrice + pickupPrice;

    return {
      base: base,
      coat: coat,
      serviceExtra: serviceExtra,
      mainServicePrice: mainServicePrice,
      hidratacaoPrice: hidratacaoPrice,
      unhasPrice: unhasPrice,
      pickupPrice: pickupPrice,
      total: total
    };
  }

  function buildSummaryRows(breakdown) {
    var day = getSelectedDay();
    var rows = [
      { label: 'Porte e pelo', value: PORTE_LABELS[state.porte] + ' · ' + PELO_LABELS[state.pelo] },
      { label: SERVICE_LABELS[state.servico], value: formatBRL(breakdown.mainServicePrice) }
    ];

    if (state.adicionais.hidratacao) {
      rows.push({ label: ADDON_LABELS.hidratacao, value: '+ ' + formatBRL(breakdown.hidratacaoPrice) });
    }
    if (state.adicionais.unhas) {
      rows.push({ label: ADDON_LABELS.unhas, value: '+ ' + formatBRL(breakdown.unhasPrice) });
    }
    rows.push({
      label: 'Leva e traz',
      value: state.levaTraz ? '+ ' + formatBRL(breakdown.pickupPrice) : 'Não'
    });
    rows.push({
      label: 'Data e horário',
      value: day ? (day.fullTitle + (state.horario ? ' às ' + state.horario : ' (escolha o horário)')) : '—'
    });

    if (state.tutor || state.pet) {
      rows.push({
        label: 'Tutor / Pet',
        value: (state.tutor || '—') + ' / ' + (state.pet || '—')
      });
    }

    return rows;
  }

  function renderSummaryInto(dlEl, rows) {
    if (!dlEl) return;
    dlEl.innerHTML = '';
    rows.forEach(function (item) {
      var row = document.createElement('div');
      var dt = document.createElement('dt');
      var dd = document.createElement('dd');
      dt.textContent = item.label;
      dd.textContent = item.value;
      row.appendChild(dt);
      row.appendChild(dd);
      dlEl.appendChild(row);
    });
  }

  function buildWhatsAppURL() {
    var breakdown = calculateBreakdown();
    var day = getSelectedDay();
    var addonsList = [];
    if (state.adicionais.hidratacao) addonsList.push(ADDON_LABELS.hidratacao + ' (' + formatBRL(breakdown.hidratacaoPrice) + ')');
    if (state.adicionais.unhas) addonsList.push(ADDON_LABELS.unhas + ' (' + formatBRL(breakdown.unhasPrice) + ')');

    var lines = [
      'Olá! Quero agendar banho e tosa na Maré & Pata:',
      '- Tutor: ' + state.tutor,
      '- Pet: ' + state.pet,
      '- Porte e pelo: ' + PORTE_LABELS[state.porte] + ', ' + PELO_LABELS[state.pelo].toLowerCase(),
      '- Serviço: ' + SERVICE_LABELS[state.servico] + ' (' + formatBRL(breakdown.mainServicePrice) + ')',
      '- Adicionais: ' + (addonsList.length ? addonsList.join(', ') : 'Nenhum'),
      '- Leva e traz: ' + (state.levaTraz ? 'Sim (+ ' + formatBRL(breakdown.pickupPrice) + ')' : 'Não'),
      '- Dia e horário: ' + day.fullTitle + ' às ' + state.horario,
      '- Total estimado: ' + formatBRL(breakdown.total)
    ];

    if (state.obs) {
      lines.push('- Observações: ' + state.obs);
    }

    return 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent("Gostei do site modelo pet shop e quero um site assim para o meu negócio!");
  }

  function updateDynamicPricesAndSummaries() {
    var breakdown = calculateBreakdown();
    var formattedTotal = formatBRL(breakdown.total);

    if (mobileTotalEl) mobileTotalEl.textContent = formattedTotal;
    if (asideTotalEl) asideTotalEl.textContent = formattedTotal;
    if (finalTotalEl) finalTotalEl.textContent = formattedTotal;

    if (longCoatPriceEl) {
      longCoatPriceEl.textContent = '+ ' + formatBRL(LONG_COAT_EXTRA[state.porte]);
    }
    if (hidratacaoPriceEl) {
      hidratacaoPriceEl.textContent = '+ ' + formatBRL(ADDON_PRICES.hidratacao[state.porte]);
    }
    if (step2PetLabelEl) {
      step2PetLabelEl.textContent = PORTE_LABELS[state.porte].toLowerCase() + ', ' + PELO_LABELS[state.pelo].toLowerCase();
    }

    var coatOffset = state.pelo === 'longo' ? LONG_COAT_EXTRA[state.porte] : 0;
    Object.keys(SERVICE_EXTRA).forEach(function (serviceKey) {
      var el = document.querySelector('[data-price-service="' + serviceKey + '"]');
      if (el) {
        var price = BASE_BATH[state.porte] + coatOffset + SERVICE_EXTRA[serviceKey][state.porte];
        el.textContent = formatBRL(price);
      }
    });

    if (pickupStep2El) pickupStep2El.checked = state.levaTraz;
    if (pickupStep4El) pickupStep4El.checked = state.levaTraz;

    var rows = buildSummaryRows(breakdown);
    renderSummaryInto(asideSummaryEl, rows);
    renderSummaryInto(finalSummaryEl, rows);

    if (waDirectLinkEl) {
      waDirectLinkEl.href = buildWhatsAppURL();
    }
  }

  function renderDays() {
    if (!daysGridEl) return;
    daysGridEl.innerHTML = '';

    days.forEach(function (day) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'day-btn' + (day.iso === state.diaIso ? ' is-selected' : '');
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', day.iso === state.diaIso ? 'true' : 'false');
      if (day.closed) {
        btn.disabled = true;
      }

      var weekSpan = document.createElement('span');
      weekSpan.className = 'day-week';
      weekSpan.textContent = day.shortTitle;

      var numSpan = document.createElement('span');
      numSpan.className = 'day-num';
      numSpan.textContent = day.dateText;

      var statusSpan = document.createElement('span');
      statusSpan.className = 'day-status';
      statusSpan.textContent = day.closed ? 'Fechado' : 'Aberto';

      btn.appendChild(weekSpan);
      btn.appendChild(numSpan);
      btn.appendChild(statusSpan);

      btn.addEventListener('click', function () {
        if (day.closed) return;
        state.diaIso = day.iso;
        var stillAvailable = day.slots.some(function (s) {
          return s.time === state.horario && !s.occupied;
        });
        if (!stillAvailable) {
          var nextFree = day.slots.find(function (s) { return !s.occupied; });
          state.horario = nextFree ? nextFree.time : '';
        }
        clearError(slotErrorEl);
        renderDays();
        renderSlots();
        updateDynamicPricesAndSummaries();
      });

      daysGridEl.appendChild(btn);
    });
  }

  function renderSlots() {
    if (!slotsGridEl) return;
    var day = getSelectedDay();
    if (selectedDayTitleEl && day) {
      selectedDayTitleEl.textContent = day.fullTitle;
    }

    slotsGridEl.innerHTML = '';
    if (!day || day.closed) return;

    day.slots.forEach(function (slot) {
      var btn = document.createElement('button');
      btn.type = 'button';
      var isSelected = !slot.occupied && state.horario === slot.time;
      btn.className = 'slot-btn' + (isSelected ? ' is-selected' : '');
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', isSelected ? 'true' : 'false');

      if (slot.occupied) {
        btn.disabled = true;
      }

      var timeSpan = document.createElement('span');
      timeSpan.className = 'slot-time';
      timeSpan.textContent = slot.time;

      var stateSpan = document.createElement('span');
      stateSpan.className = 'slot-state';
      stateSpan.textContent = slot.occupied ? 'Ocupado' : (isSelected ? 'Escolhido' : 'Livre');

      btn.appendChild(timeSpan);
      btn.appendChild(stateSpan);

      btn.addEventListener('click', function () {
        if (slot.occupied) return;
        state.horario = slot.time;
        clearError(slotErrorEl);
        renderSlots();
        updateDynamicPricesAndSummaries();
      });

      slotsGridEl.appendChild(btn);
    });
  }

  function showError(el, message, inputEl) {
    if (el) {
      el.textContent = message;
      el.hidden = false;
    }
    if (inputEl) {
      inputEl.setAttribute('aria-invalid', 'true');
    }
  }

  function clearError(el, inputEl) {
    if (el) {
      el.textContent = '';
      el.hidden = true;
    }
    if (inputEl) {
      inputEl.removeAttribute('aria-invalid');
    }
  }

  function validateStep(stepNumber) {
    if (stepNumber === 3) {
      if (!state.horario) {
        showError(slotErrorEl, 'Escolha um horário livre para continuar.');
        return false;
      }
      clearError(slotErrorEl);
    }
    if (stepNumber === 4) {
      var valid = true;
      var firstInvalid = null;

      if (!state.tutor) {
        showError(tutorErrorEl, 'Informe o nome do tutor.', tutorInput);
        valid = false;
        firstInvalid = firstInvalid || tutorInput;
      } else {
        clearError(tutorErrorEl, tutorInput);
      }

      if (!state.pet) {
        showError(petErrorEl, 'Informe o nome do pet.', petInput);
        valid = false;
        firstInvalid = firstInvalid || petInput;
      } else {
        clearError(petErrorEl, petInput);
      }

      if (firstInvalid) {
        firstInvalid.focus();
      }
      return valid;
    }
    return true;
  }

  function setStep(targetStep, shouldScroll) {
    var next = Math.max(1, Math.min(4, targetStep));
    state.step = next;

    stepPanels.forEach(function (panel) {
      var panelStep = Number(panel.getAttribute('data-step-panel'));
      panel.hidden = panelStep !== next;
    });

    stepButtons.forEach(function (btn) {
      var btnStep = Number(btn.getAttribute('data-step-btn'));
      var isCurrent = btnStep === next;
      var isDone = btnStep < next;
      btn.classList.toggle('is-active', isCurrent);
      btn.classList.toggle('is-done', isDone);
      btn.setAttribute('aria-selected', isCurrent ? 'true' : 'false');
      if (isCurrent) {
        btn.setAttribute('aria-current', 'step');
      } else {
        btn.removeAttribute('aria-current');
      }
    });

    if (shouldScroll) {
      var schedulerSection = document.getElementById('agendar');
      if (schedulerSection) {
        schedulerSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }

  if (form) {
    form.addEventListener('change', function (e) {
      var target = e.target;
      if (!target) return;

      if (target.name === 'porte') {
        state.porte = target.value;
      } else if (target.name === 'pelo') {
        state.pelo = target.value;
      } else if (target.name === 'servico') {
        state.servico = target.value;
      } else if (target.name === 'adicionais') {
        state.adicionais[target.value] = target.checked;
      } else if (target === pickupStep2El || target === pickupStep4El) {
        state.levaTraz = target.checked;
      }

      updateDynamicPricesAndSummaries();
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      state.tutor = tutorInput ? tutorInput.value.trim() : '';
      state.pet = petInput ? petInput.value.trim() : '';
      state.obs = notesInput ? notesInput.value.trim() : '';

      if (!state.horario) {
        setStep(3, true);
        validateStep(3);
        return;
      }

      if (!validateStep(4)) {
        return;
      }

      updateDynamicPricesAndSummaries();
      var url = buildWhatsAppURL();
      if (waDirectLinkEl) {
        waDirectLinkEl.href = url;
      }
      if (waFeedbackEl) {
        waFeedbackEl.hidden = false;
      }
      window.open(url, '_blank', 'noopener,noreferrer');
    });
  }

  if (tutorInput) {
    tutorInput.addEventListener('input', function () {
      state.tutor = tutorInput.value.trim();
      if (state.tutor) clearError(tutorErrorEl, tutorInput);
      updateDynamicPricesAndSummaries();
    });
  }

  if (petInput) {
    petInput.addEventListener('input', function () {
      state.pet = petInput.value.trim();
      if (state.pet) clearError(petErrorEl, petInput);
      updateDynamicPricesAndSummaries();
    });
  }

  if (notesInput) {
    notesInput.addEventListener('input', function () {
      state.obs = notesInput.value.trim();
      updateDynamicPricesAndSummaries();
    });
  }

  document.querySelectorAll('[data-go-step]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var target = Number(btn.getAttribute('data-go-step'));
      if (target > state.step && !validateStep(state.step)) {
        return;
      }
      setStep(target, false);
    });
  });

  stepButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var target = Number(btn.getAttribute('data-step-btn'));
      if (target > state.step && state.step === 3 && !validateStep(3)) {
        return;
      }
      setStep(target, false);
    });
  });

  document.querySelectorAll('[data-quick-service]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var service = btn.getAttribute('data-quick-service');
      state.servico = service;
      var radio = document.querySelector('input[name="servico"][value="' + service + '"]');
      if (radio) radio.checked = true;
      updateDynamicPricesAndSummaries();
      setStep(2, true);
    });
  });

  document.querySelectorAll('[data-quick-addon]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var addon = btn.getAttribute('data-quick-addon');
      state.adicionais[addon] = true;
      var checkbox = document.querySelector('input[name="adicionais"][value="' + addon + '"]');
      if (checkbox) checkbox.checked = true;
      updateDynamicPricesAndSummaries();
      setStep(2, true);
    });
  });

  document.querySelectorAll('[data-quick-pickup]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      state.levaTraz = true;
      updateDynamicPricesAndSummaries();
      setStep(2, true);
    });
  });

  renderDays();
  renderSlots();
  updateDynamicPricesAndSummaries();
  document.querySelectorAll('.quick-size [data-size]').forEach(function (button) {
    button.addEventListener('click', function () {
      setStep(1, false);
      form.querySelector('input[name="porte"][value="' + button.dataset.size + '"]').click();
      var coat = form.querySelector('input[name="pelo"]:checked');
      coat.closest('fieldset').scrollIntoView({ block: 'center' });
      coat.focus({ preventScroll: true });
    });
  });

  setStep(1, false);
})();
