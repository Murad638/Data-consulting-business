const root = document.querySelector('#cash-flow');
const form = root.querySelector('form');
const chart = root.querySelector('[data-chart]');
const euro = new Intl.NumberFormat('en-IE', {style: 'currency', currency: 'EUR', minimumFractionDigits: 0, maximumFractionDigits: 2});
const month = new Intl.DateTimeFormat('en-GB', {month: 'short', year: 'numeric', timeZone: 'UTC'});
const compact = new Intl.NumberFormat('en-GB', {notation: 'compact', maximumFractionDigits: 1});
const now = new Date();
form.elements.start.value = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0');
let saved = null;
let selected = 0;
let currentRows = [];

function inspectMonth(index) {
  selected = index;
  const row = currentRows[index];
  chart.setAttribute('aria-valuenow', index + 1);
  chart.setAttribute('aria-valuetext', row.label + ', closing balance ' + euro.format(row.closing));
  const marker = chart.querySelector('[data-marker]');
  marker.setAttribute('cx', 64 + 50 * index);
  marker.setAttribute('cy', chart.querySelectorAll('[data-point]')[index].getAttribute('cy'));
  let detail = row.label + ' · Opening ' + euro.format(row.opening) + ' + receipts ' + euro.format(row.receipts) +
    ' − costs ' + euro.format(row.costs) + ' = closing ' + euro.format(row.closing) + '.';
  if (saved) detail += ' Saved closing balance: ' + euro.format(saved.rows[index].closing) + '.';
  show('[data-detail]', detail);
  ProDeltaWaterfall.update(root.querySelector('[data-cash-comparison]'),[['Opening cash',row.opening,'total'],['Receipts',row.receipts],['Operating costs',-(row.costs-row.purchase)],['Investment',-row.purchase],['Closing cash',row.closing,'total']],2);
  const values = [['Receipts',row.receipts],['Outgoing costs',row.costs]];
  const max = Math.max(1,...values.map(([,v])=>v));
  root.querySelector('[data-cash-bars]').innerHTML=values.map(([label,value])=>'<div class="al-comparison-row"><span>'+label+'</span><strong>'+euro.format(value)+'</strong><div class="al-comparison-track"><i class="'+(label==='Outgoing costs'?'al-neutral':'')+'" style="width:'+value/max*100+'%"></i></div></div>').join('');

}

chart.addEventListener('keydown', event => {
  const positions = {ArrowLeft: selected - 1, ArrowDown: selected - 1, ArrowRight: selected + 1, ArrowUp: selected + 1, Home: 0, End: 11};
  if (!Object.hasOwn(positions, event.key) || !currentRows.length) return;
  event.preventDefault();
  inspectMonth(Math.max(0, Math.min(11, positions[event.key])));
});
function inspectPointer(event) {
  const matrix = chart.getScreenCTM();
  if (!matrix || !currentRows.length) return;
  const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
  inspectMonth(Math.max(0, Math.min(11, Math.round((point.x - 64) / 50))));
}
chart.addEventListener('pointermove', inspectPointer);
chart.addEventListener('pointerdown', inspectPointer);

function forecast() {
  const values = Object.fromEntries(new FormData(form));
  const [year, firstMonth] = values.start.split('-').map(Number);
  const rows = [];
  let balance = Number(values.opening);
  let sales = Number(values.sales);
  for (let i = 0; i < 12; i++) {
    const due = i - Number(values.delay);
    const receipts = (due === i ? sales : (rows[due]?.sales ?? 0)) + (i === 0 ? Number(values.prior) : 0);
    const purchase = i === Number(values.purchaseMonth) ? Number(values.purchase) : 0;
    const costs = Number(values.fixed) + sales * Number(values.variable) / 100 + purchase;
    const closing = balance + receipts - costs;
    rows.push({label: month.format(Date.UTC(year, firstMonth - 1 + i)), opening: balance, sales, receipts, costs, purchase, closing});
    balance = closing;
    sales *= 1 + Number(values.growth) / 100;
  }
  return rows;
}

function svgElement(tag, attributes, label) {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [key, value] of Object.entries(attributes)) el.setAttribute(key, value);
  if (label) el.textContent = label;
  chart.append(el);
  return el;
}

function draw(rows) {
  const balances = [...rows, ...(saved?.rows ?? [])].map(row => row.closing);
  const bottom = Math.min(0, ...balances);
  const top = Math.max(0, ...balances, bottom === 0 ? 1 : 0);
  const x = i => 64 + i * 50;
  const y = balance => 190 - (balance - bottom) / (top - bottom) * 170;
  chart.replaceChildren();
  for (const tick of new Set([top, (top + bottom) / 2, bottom, 0])) {
    svgElement('line', {x1: 64, x2: 614, y1: y(tick), y2: y(tick), stroke: tick === 0 ? 'currentColor' : 'var(--line)'});
    if (tick !== 0 || bottom === 0 || top === 0 || Math.abs(y(tick) - y((top + bottom) / 2)) > 16)
      svgElement('text', {x: 57, y: y(tick) + 4, 'text-anchor': 'end'}, '€' + compact.format(tick));
  }
  function line(data, dashed) {
    svgElement('polyline', {points: data.map((row,i) => x(i) + ',' + y(row.closing)).join(' '),
      fill: 'none', stroke: dashed ? 'currentColor' : 'var(--violet)', 'stroke-width': 3, 'stroke-dasharray': dashed ? '6 5' : 'none'});
  }
  if (saved) line(saved.rows, true);
  line(rows, false);
  rows.forEach((row, i) => svgElement('circle', {'data-point': '', cx: x(i), cy: y(row.closing), r: 3, fill: 'var(--violet)'}));
  svgElement('circle', {'data-marker': '', r: 6, fill: 'var(--white)', stroke: 'var(--violet)', 'stroke-width': 3});
  currentRows = rows;
  inspectMonth(selected);
  for (const i of [0,3,6,9,11]) svgElement('text', {x: x(i), y: 218, 'text-anchor': 'middle'}, rows[i].label.slice(0,3));
}

function show(selector, text) { root.querySelector(selector).textContent = text; }

function render() {
  const valid = form.matches(':valid');
  root.querySelector('[data-invalid]').hidden = valid;
  root.querySelector('[data-valid]').hidden = !valid;
  root.querySelector('[data-save]').disabled = !valid;
  root.querySelector('[data-clear]').hidden = !saved;
  if (!valid) return;
  const rows = forecast();
  rows.forEach((row, i) => { form.elements.purchaseMonth.options[i].textContent = row.label; });
  const last = rows[11];
  const low = rows.reduce((a,b) => a.closing <= b.closing ? a : b);
  show('[data-ending]', euro.format(last.closing));
  show('[data-low]', euro.format(low.closing));
  show('[data-low-month]', low.label);
  const needed = low.closing < -0.005 ? -low.closing : 0;
  show('[data-cash-risk]', needed ? 'Additional cash needed to avoid a negative month-end balance: '+euro.format(needed)+' · lowest balance in '+low.label+'.' : 'No negative month-end balances under these assumptions.');
  root.querySelector('[data-cash-risk]').classList.toggle('al-risk-warning',needed>0);

  show('[data-shortfall]', rows.find(row => row.closing < -0.005)?.label ?? 'None');
  root.querySelector('[data-comparison]').hidden = !saved;
  if (saved) show('[data-comparison]', 'Closing cash difference from saved scenario: ' + euro.format(last.closing - saved.rows[11].closing));
  show('[data-chart-key]', saved ? 'Solid line: current forecast. Dashed line: saved scenario.' : 'Solid line: current forecast.');
  draw(rows);
  const body = root.querySelector('tbody');
  body.replaceChildren();
  for (const row of rows) {
    const tr = body.insertRow();
    const label = document.createElement('th');
    label.scope = 'row';
    label.textContent = row.label;
    tr.append(label);
    for (const key of ['opening','sales','receipts','costs','closing']) tr.insertCell().textContent = euro.format(row[key]);
  }
}

form.addEventListener('submit', event => event.preventDefault());
form.addEventListener('input', () => {
  if (saved && saved.start !== form.elements.start.value) {
    saved = null;
    show('[data-status]', 'Comparison cleared because the forecast period changed.');
  }
  render();
});
root.querySelector('[data-save]').addEventListener('click', () => {
  saved = {start: form.elements.start.value, rows: forecast()};
  show('[data-status]', 'Comparison saved. Change an assumption to compare.');
  render();
});
root.querySelector('[data-clear]').addEventListener('click', () => {
  saved = null;
  show('[data-status]', 'Comparison cleared.');
  render();
});
render();
