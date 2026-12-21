(() => {
  const demo = document.querySelector('[data-demo]');
  if (!demo) return;
  const courts = [...demo.querySelectorAll('[data-court]')];
  const slots = [...demo.querySelectorAll('[data-time]')];
  const confirm = demo.querySelector('[data-confirm]');
  const collect = demo.querySelector('[data-collect]');
  const reset = demo.querySelector('[data-reset]');
  const record = demo.querySelector('.owner-record');
  const steps = [...document.querySelectorAll('[data-demo-step]')];
  let notice = '';
  const occupied = { '1': ['19:00', '22:00'], '2': ['21:00'], '3': ['19:00'] };
  let court = '2';
  let time = '20:00';
  let state = 'selection';
  const money = value => '$' + value.toLocaleString('es-AR');
  const write = (selector, value) => { demo.querySelector(selector).textContent = value; };
  function render() {
    const price = court === '3' ? 60000 : 45000;
    const deposit = price * .3;
    const active = state !== 'selection';
    courts.forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.court === court));
      button.disabled = active;
    });
    slots.forEach(button => {
      const taken = occupied[court].includes(button.dataset.time);
      const selected = button.dataset.time === time;
      button.disabled = taken || active;
      button.setAttribute('aria-pressed', String(selected));
      button.classList.toggle('is-booked', selected && active);
      button.querySelector('[data-slot-label]').textContent = selected && active ? 'Confirmado' : taken ? 'Reservado' : selected ? 'Seleccionado' : 'Elegir turno';
      button.querySelector('[data-slot-price]').textContent = taken ? 'Seña recibida' : money(price);
      button.setAttribute('aria-label', 'Cancha ' + court + ', ' + button.dataset.time + ', ' + (taken ? 'reservado' : selected && active ? 'confirmado' : 'turno de ejemplo, ' + money(price)));
    });
    write('[data-selection]', 'Cancha ' + court + ' · ' + time);
    confirm.disabled = active;
    confirm.textContent = active ? 'Seña registrada' : 'Simular seña de ' + money(deposit);
    reset.hidden = !active;
    collect.disabled = state !== 'confirmed';
    collect.textContent = state === 'paid' ? 'Saldo registrado' : 'Simular cobro del saldo';
    record.dataset.state = state;
    const current = state === 'selection' ? 1 : state === 'confirmed' ? 2 : 3;
    steps.forEach(step => {
      const n = Number(step.dataset.demoStep);
      const done = n < current || state === 'paid';
      step.classList.toggle('is-done', done);
      if (n === current && state !== 'paid') step.setAttribute('aria-current', 'step'); else step.removeAttribute('aria-current');
    });
    write('[data-deposit]', active ? money(deposit) : '—');
    write('[data-balance]', active ? money(state === 'paid' ? 0 : price - deposit) : '—');
    write('[data-total]', active ? money(state === 'paid' ? price : deposit) : '—');
    write('[data-record-status]', state === 'selection' ? 'Esperando la seña de ejemplo' : 'Cancha ' + court + ' · ' + time + (state === 'paid' ? ' · Saldado' : ' · Confirmado'));
    write('[data-feedback]', state === 'selection'
      ? (notice || 'Elegí cancha y horario, y después simulá la seña.')
      : state === 'confirmed'
        ? 'Turno confirmado: seña de ' + money(deposit) + '. Ahora probá cobrar el saldo en el registro del dueño.'
        : 'Reserva saldada: ' + money(price) + ' registrados. Así seguís el turno de principio a fin.');
    write('[data-record-help]', state === 'selection'
      ? 'Al reservar, la seña y el saldo quedan asociados al turno.'
      : state === 'confirmed'
        ? 'Cuando llega el equipo, registrás lo que falta cobrar.'
        : 'Todo registrado. Esta demo no cobra dinero ni crea reservas reales.');
    notice = '';
  }
  function updateRecord() {
    record.classList.remove('record-updated');
    requestAnimationFrame(() => record.classList.add('record-updated'));
  }
  courts.forEach(button => button.addEventListener('click', () => {
    court = button.dataset.court;
    if (occupied[court].includes(time)) {
      notice = 'Las ' + time + ' ya están reservadas en la Cancha ' + court + '. Te elegimos las 20:00.';
      time = '20:00';
    }
    render();
  }));
  slots.forEach(button => button.addEventListener('click', () => { time = button.dataset.time; render(); }));
  confirm.addEventListener('click', () => {
    state = 'confirmed'; render(); updateRecord();
    collect.focus({ preventScroll: true });
    if (matchMedia('(max-width: 560px)').matches) record.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  });
  collect.addEventListener('click', () => { state = 'paid'; render(); updateRecord(); reset.focus({ preventScroll: true }); });
  reset.addEventListener('click', () => { state = 'selection'; render(); slots.find(button => button.dataset.time === time).focus(); });
  render();
})();

(() => {
  const fields = document.querySelector('.contact-fields');
  const link = document.querySelector('[data-contact-link]');
  const name = document.getElementById('complex-name');
  const count = document.getElementById('court-count');
  if (!fields || !link || !name || !count) return;
  function updateMessage() {
    const complex = name.value.trim();
    const text = 'Hola, quiero conocer Canchero y coordinar una demo para mi complejo.'
      + (complex ? '\nNombre: ' + complex : '')
      + (count.value ? '\nTengo ' + count.value + '.' : '')
      + '\nMe gustaría ver cómo organizar las reservas, los cobros y los equipos.';
    link.href = 'https://wa.me/5493413149689?text=' + encodeURIComponent(text);
  }
  fields.hidden = false;
  name.addEventListener('input', updateMessage);
  count.addEventListener('change', updateMessage);
  updateMessage();
})();

// Cerrar el menú después de elegir una demo sin ocultar el destino.
(() => {
  const menu = document.querySelector('.ingresar-control');
  if (!menu) return;
  menu.querySelectorAll('a').forEach(link => link.addEventListener('click', () => { menu.open = false; }));
  document.addEventListener('click', event => {
    if (menu.open && !menu.contains(event.target)) menu.open = false;
  });
  menu.addEventListener('keydown', event => {
    if (event.key === 'Escape') { menu.open = false; menu.querySelector('summary').focus(); }
  });
})();
