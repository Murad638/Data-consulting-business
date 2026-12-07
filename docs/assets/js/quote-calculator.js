const quoteForm = document.querySelector('.quote-tool');
const money = new Intl.NumberFormat('en-IE', {style: 'currency', currency: 'EUR'});
const percent = new Intl.NumberFormat('en-IE', {style: 'percent', maximumFractionDigits: 1});

function updateQuote() {
  const {price, cost, quantity, discount} = quoteForm.elements;
  const valid = quoteForm.checkValidity();
  const fullPrice = price.valueAsNumber * quantity.valueAsNumber;
  const saving = fullPrice * discount.valueAsNumber / 100;
  const revenue = fullPrice - saving;
  const profit = revenue - cost.valueAsNumber * quantity.valueAsNumber;
  let message = 'Enter a valid value in each field to see your quote.';
  if (valid) {
    if (profit < 0) message = 'This order falls ' + money.format(-profit) + ' short of covering your entered costs.';
    else if (profit === 0) message = 'This order just covers your entered costs.';
    else if (saving > 0) message = 'At this quantity, the discount reduces your gross profit by ' + money.format(saving) + '.';
    else message = 'This is your full-price quote. Try a discount to see how much profit you give up.';
  }
  quoteForm.querySelector('[data-message]').textContent = message;
  quoteForm.querySelector('[data-revenue]').textContent = valid ? money.format(revenue) : '—';
  quoteForm.querySelector('[data-profit]').textContent = valid ? money.format(profit) : '—';
  quoteForm.querySelector('[data-margin]').textContent = valid && revenue > 0 ? percent.format(profit / revenue) : '—';
}

quoteForm.addEventListener('input', updateQuote);
quoteForm.addEventListener('submit', event => event.preventDefault());
updateQuote();
