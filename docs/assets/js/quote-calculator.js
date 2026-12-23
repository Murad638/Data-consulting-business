const quoteForm = document.querySelector('.quote-tool');
const money = new Intl.NumberFormat('en-IE', {style: 'currency', currency: 'EUR'});
const percent = new Intl.NumberFormat('en-IE', {style: 'percent', maximumFractionDigits: 1});

const fields = quoteForm.querySelector('fieldset');
fields.disabled = false;
quoteForm.querySelector('[data-offline]').hidden = true;

function updateQuote() {
  const {price, cost, quantity, discount, target} = quoteForm.elements;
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
  let floor = '';
  let volume = '';
  if (valid) {
    const targetBasisPoints = Math.round(target.valueAsNumber * 100);
    const costCents = Math.round(cost.valueAsNumber * 100);
    const minimumCents = Math.max(1, Math.ceil(costCents * 10000 / (10000 - targetBasisPoints)));
    floor = 'For a ' + target.value + '% gross margin, quote at least ' + money.format(minimumCents / 100) + ' per unit.';
    const listProfit = fullPrice - cost.valueAsNumber * quantity.valueAsNumber;
    if (profit <= 0) {
      volume = 'More units at this price cannot generate positive gross profit. Raise the unit price or reduce the unit cost.';
    } else {
      const units = Math.ceil(Number((listProfit * quantity.valueAsNumber / profit).toPrecision(15)));
      volume = 'Sell ' + units.toLocaleString('en-IE') + ' units at the quoted price (' +
        (units - quantity.valueAsNumber).toLocaleString('en-IE') + ' extra) to match the full-price order’s gross profit.';
    }
  }
  const comparison = quoteForm.querySelector('[data-quote-comparison]');
  comparison.hidden = !valid;
  if (valid) {
    const listProfit = fullPrice - cost.valueAsNumber * quantity.valueAsNumber;
    ProDeltaWaterfall.update(comparison,[['Full-price revenue',fullPrice,'total'],['Discount',-saving],['Product costs',-cost.valueAsNumber*quantity.valueAsNumber],['Gross profit',profit,'total']],2);
    const values = [['Full price', listProfit], ['Quoted price', profit]];
    const max = Math.max(1, ...values.map(([,v]) => Math.abs(v)));
    comparison.querySelector('[data-quote-bars]').innerHTML = values.map(([label,value]) => '<div class="al-comparison-row"><span>'+label+'</span><strong>'+money.format(value)+'</strong><div class="al-comparison-track"><i class="'+(value<0?'al-negative':label==='Full price'?'al-neutral':'')+'" style="width:'+Math.abs(value)/max*100+'%"></i></div></div>').join('');
  }
  quoteForm.querySelector('[data-floor]').textContent = floor;
  quoteForm.querySelector('[data-volume]').textContent = volume;
  quoteForm.querySelector('[data-message]').textContent = message;
  quoteForm.querySelector('[data-revenue]').textContent = valid ? money.format(revenue) : '—';
  quoteForm.querySelector('[data-profit]').textContent = valid ? money.format(profit) : '—';
  quoteForm.querySelector('[data-margin]').textContent = valid && revenue > 0 ? percent.format(profit / revenue) : '—';
}

quoteForm.addEventListener('input', updateQuote);
quoteForm.addEventListener('submit', event => event.preventDefault());
updateQuote();
