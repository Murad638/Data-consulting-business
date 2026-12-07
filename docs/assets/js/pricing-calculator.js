const pricingForm = document.querySelector('.offer-card .offer-calc');
const currency = new Intl.NumberFormat('en-IE', {style: 'currency', currency: 'EUR'});
const price = pricingForm.elements.namedItem('price');
const discount = pricingForm.elements.namedItem('discount');
const quantity = pricingForm.elements.namedItem('quantity');
const total = pricingForm.querySelector('output');

function updateOrderTotal() {
  const valid = [price, discount, quantity].every(input => input.validity.valid);
  const value = price.valueAsNumber * quantity.valueAsNumber * (1 - discount.valueAsNumber / 100);
  total.value = valid && Number.isFinite(value) ? currency.format(value) : '—';
}

pricingForm.addEventListener('input', updateOrderTotal);
pricingForm.addEventListener('submit', event => {
  event.preventDefault();
  updateOrderTotal();
});
updateOrderTotal();
