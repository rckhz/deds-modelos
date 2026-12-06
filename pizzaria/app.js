const menu = {
  salgadas: [
    { id: 'margherita', name: 'Margherita', detail: 'Muçarela, tomate e manjericão.', alt: 'Pizza de muçarela com folhas de manjericão', prices: [3190, 4790, 6290, 7890] },
    { id: 'pepperoni', name: 'Pepperoni picante', detail: 'Pepperoni, muçarela e pimenta verde.', alt: 'Pizza com fatias de pepperoni e pimenta verde', prices: [3590, 5290, 6890, 8490] },
  ],
  doces: [
    { id: 'chocolate', name: 'Chocolate', detail: 'Chocolate ao leite e raspas de chocolate.', alt: 'Pizza coberta com chocolate sobre uma mesa de madeira', prices: [3090, 4490, 5890, 7290] },
    { id: 'brigadeiro', name: 'Chocolate crocante', detail: 'Chocolate, biscoito e confeitos.', alt: 'Pizza de chocolate com biscoitos e confeitos', prices: [3390, 4890, 6290, 7790] },
  ],
  bebidas: [
    { id: 'limao', name: 'Limonada com hortelã', detail: 'Jarra de 500 ml.', alt: 'Limonada com hortelã em uma jarra de vidro', price: 1490 },
    { id: 'citron', name: 'Limonada da casa', detail: 'Copo de 300 ml.', alt: 'Copo de limonada gelada com rodelas de limão', price: 990 },
  ],
  bordas: [
    { id: 'borda', name: 'Requeijão cremoso', detail: 'Adicional por pizza, em qualquer tamanho.', alt: 'Close da borda dourada de uma pizza', price: 890 },
  ],
};
const pizzas = [...menu.salgadas, ...menu.doces];
const sizes = ['Broto', 'Média', 'Grande', 'Família'];
const districts = {
  Juvevê: 590, Cabral: 390, 'Boa Vista': 790, Ahú: 490, Batel: 450,
  'São Lourenço': 690, 'Centro Cívico': 650, Bacacheri: 550, 'Hugo Lange': 850,
};
const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const clock = new Intl.DateTimeFormat('en-GB', { weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: 'America/Sao_Paulo' });
const money = cents => brl.format(cents / 100);
const byId = id => document.getElementById(id);
const dialog = byId('pizza');
const builder = byId('builder');
const config = builder.elements;
const checkout = byId('checkout');
const order = checkout.elements;
const bag = byId('bag');
const mobileBag = byId('mobile-bag');
const items = [];
const whatsapp = 'https://wa.me/5513996694454?text=';
const closedNotice = 'O pedido será preparado e entregue ou ficará disponível para retirada quando abrirmos.';
let isOpen = false;

function updateHours() {
  const parts = Object.fromEntries(clock.formatToParts().map(part => [part.type, part.value]));
  const minutes = Number(parts.hour) * 60 + Number(parts.minute);
  isOpen = parts.weekday !== 'Mon' && minutes >= 1080 && minutes < 1410;
  byId('status').textContent = isOpen ? 'Aberto agora · até 23h30' : 'Fechado · pedidos para a próxima abertura';
  byId('status').classList.toggle('open', isOpen);
  byId('bag-notice').hidden = isOpen;
  byId('bag-notice').textContent = closedNotice;
}

function renderMenu(category) {
  byId('menu').innerHTML = menu[category].map(product => {
    const { id, name, detail, alt, prices, price } = product;
    const action = prices || category === 'bordas' ? 'Montar pizza' : 'Adicionar';
    const startPrice = prices ? 'A partir de ' + money(prices[0]) : money(price);
    return `<article class="card">
      <figure><img src="img/${id}.jpg" alt="${alt}" loading="lazy"></figure>
      <div class="card-content"><h3>${name}</h3><p>${detail}</p><strong>${startPrice}</strong>
      <button type="button" class="button" data-product="${id}" aria-label="${action} — ${name}">${action}</button></div>
    </article>`;
  }).join('');
}

function updateBuilder() {
  const first = pizzas.find(pizza => pizza.id === config.first.value);
  const half = config.split.value === 'half';
  const lastSecond = config.second.value;
  const choices = pizzas.filter(pizza => pizza.id !== first.id);
  config.second.replaceChildren(...choices.map(pizza => new Option(pizza.name, pizza.id)));
  if (choices.some(pizza => pizza.id === lastSecond)) config.second.value = lastSecond;
  byId('second-flavor-label').hidden = !half;
  config.second.disabled = !half;
  byId('first-flavor-label').firstElementChild.textContent = half ? 'Primeira metade' : 'Sabor';
  byId('half-hint').hidden = !half;

  const second = half ? choices.find(pizza => pizza.id === config.second.value) : first;
  const crust = menu.bordas.find(option => option.id === config.crust.value);
  const size = Number(config.size.value);
  const price = Math.max(first.prices[size], second.prices[size]) + (crust?.price ?? 0);
  byId('pizza-price').textContent = money(price);
  return {
    key: JSON.stringify([size, [first.id, second.id].sort(), config.crust.value]),
    name: half ? `Meia ${first.name} / meia ${second.name}` : first.name,
    detail: [sizes[size], crust ? `Borda de ${crust.name.toLowerCase()}` : 'Sem borda recheada'].join(' · '),
    price,
  };
}

function addItem(product) {
  const item = items.find(entry => entry.key === product.key);
  if (item) item.quantity += 1;
  else items.push({ ...product, quantity: 1 });
  renderBag();
  byId('announcement').textContent = `${product.name} na sacola. ${byId('mobile-count').textContent}.`;
}

function updateCheckout() {
  const delivery = order.fulfillment.value === 'Entrega';
  const cash = order.payment.value === 'Dinheiro';
  byId('delivery').hidden = !delivery;
  order.district.disabled = !delivery;
  order.address.disabled = !delivery;
  byId('change-field').hidden = !cash;
  order.change.disabled = !cash;
  const count = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const fee = delivery ? districts[order.district.value] ?? 0 : 0;
  const total = subtotal + fee;
  const change = Math.round(Number(order.change.value) * 100);
  order.change.setCustomValidity(cash && change > 0 && change < total ? 'Informe um valor igual ou maior que o total, ou 0 se não precisar de troco.' : '');
  byId('mobile-count').textContent = `Sacola · ${count} ${count === 1 ? 'item' : 'itens'}`;
  byId('mobile-total').textContent = money(total);
  byId('totals').innerHTML = `<div class="total-line"><span>Subtotal</span><span>${money(subtotal)}</span></div>
    <div class="total-line"><span>${delivery ? 'Entrega' : 'Retirada'}</span><span>${delivery && !order.district.value ? 'Escolha o bairro' : money(fee)}</span></div>
    <div class="total-line"><span>Total</span><span>${money(total)}</span></div>`;
  return { delivery, cash, subtotal, fee, total, change };
}

function renderBag() {
  byId('items').innerHTML = items.length ? items.map((item, index) => `<div class="item">
    <strong>${item.name}</strong><small>${item.detail}</small>
    <div class="total-line"><span>${money(item.price)} / un.</span><span>${money(item.price * item.quantity)}</span></div>
    <div class="item-controls">
      <button type="button" data-index="${index}" data-action="less" aria-label="Diminuir quantidade de ${item.name}" ${item.quantity === 1 ? 'disabled' : ''}>−</button>
      <span>${item.quantity}</span>
      <button type="button" data-index="${index}" data-action="more" aria-label="Aumentar quantidade de ${item.name}">+</button>
      <button type="button" class="remove" data-index="${index}" data-action="remove" aria-label="Remover ${item.name}">Remover</button>
    </div></div>`).join('') : '<p class="muted">Sua sacola está vazia. Escolha algo no cardápio.</p>';
  mobileBag.hidden = !items.length;
  checkout.hidden = !items.length;
  updateCheckout();
}

function setBag(open) {
  bag.classList.toggle('is-open', open);
  mobileBag.setAttribute('aria-expanded', String(open));
  if (open) byId('close-bag').focus();
  else (mobileBag.hidden ? byId('nav-cart') : mobileBag).focus();
}

document.querySelectorAll('[data-category]').forEach(button => {
  button.addEventListener('click', () => {
    document.querySelector('[data-category][aria-pressed="true"]').setAttribute('aria-pressed', 'false');
    button.setAttribute('aria-pressed', 'true');
    renderMenu(button.dataset.category);
  });
});
byId('menu').addEventListener('click', event => {
  const button = event.target.closest('[data-product]');
  if (!button) return;
  const id = button.dataset.product;
  const drink = menu.bebidas.find(product => product.id === id);
  if (drink) {
    addItem({ ...drink, key: id });
    return;
  }
  builder.reset();
  const crust = menu.bordas.find(product => product.id === id);
  config.first.value = crust ? pizzas[0].id : id;
  config.crust.value = crust ? id : '';
  updateBuilder();
  dialog.showModal();
});
builder.addEventListener('change', updateBuilder);
builder.addEventListener('submit', event => {
  event.preventDefault();
  addItem(updateBuilder());
  dialog.close();
});
byId('close-pizza').addEventListener('click', () => dialog.close());
mobileBag.addEventListener('click', () => setBag(!bag.classList.contains('is-open')));
byId('close-bag').addEventListener('click', () => setBag(false));
document.querySelector('a[href="#sacola"]').addEventListener('click', event => {
  event.preventDefault();
  if (window.matchMedia('(max-width: 999px)').matches) setBag(true);
  else bag.scrollIntoView({ behavior: 'smooth', block: 'start' });
});
bag.addEventListener('keydown', event => {
  if (event.key === 'Escape' && bag.classList.contains('is-open')) setBag(false);
});
byId('items').addEventListener('click', event => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const { action, index } = button.dataset;
  if (action === 'remove') items.splice(Number(index), 1);
  else items[index].quantity += action === 'more' ? 1 : -1;
  renderBag();
  const next = document.querySelector(`[data-index="${index}"][data-action="${action}"]:not(:disabled)`)
    ?? byId('items').querySelector('button:not(:disabled)') ?? byId('bag').querySelector('h2');
  if (next.tagName === 'H2') next.tabIndex = -1;
  next.focus();
});
checkout.addEventListener('input', () => {
  order.address.setCustomValidity('');
  updateCheckout();
});
checkout.addEventListener('submit', event => {
  event.preventDefault();
  const { delivery, cash, subtotal, fee, total, change } = updateCheckout();
  if (!items.length) return;
  if (delivery && !order.address.value.trim()) order.address.setCustomValidity('Preencha o endereço da entrega.');
  if (!checkout.reportValidity()) return;
  updateHours();
  const payment = cash ? `Dinheiro (${change ? `troco para ${money(change)}` : 'sem troco'})` : order.payment.value;
  const lines = [
    '*Pedido · Forno da Maré Alta*', '',
    ...items.map(item => `• ${item.quantity}× ${item.name} — ${money(item.price * item.quantity)}\n  ${item.detail}`), '',
    `Subtotal: ${money(subtotal)}`,
    delivery ? `Taxa de entrega: ${money(fee)}` : 'Retirada: grátis',
    `*Total: ${money(total)}*`, '',
    delivery ? `Entrega em ${order.district.value}, Curitiba\nEndereço: ${order.address.value.trim()}` : 'Retirada no Cabral, Curitiba',
    `Pagamento: ${payment}`,
  ];
  if (order.notes.value.trim()) lines.push(`Observações: ${order.notes.value.trim()}`);
  if (!isOpen) lines.push('', 'Pedido para a próxima abertura.');
  window.open(whatsapp + encodeURIComponent("Gostei do site modelo pizzaria e quero um site assim para o meu negócio!"), '_blank', 'noopener');
});

config.first.replaceChildren(...pizzas.map(pizza => new Option(pizza.name, pizza.id)));
config.crust.append(...menu.bordas.map(crust => new Option(`${crust.name} (+ ${money(crust.price)})`, crust.id)));
order.district.append(...Object.entries(districts).map(([district, fee]) => new Option(`${district} — ${money(fee)}`, district)));
renderMenu('salgadas');
renderBag();
updateHours();
setInterval(updateHours, 15000);
