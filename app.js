import { purchaseRates, quarterIsCurrent } from './rewards.js';
const purchase = document.querySelector('#purchase');
const chase = document.querySelector('#chase-bonus');
const discover = document.querySelector('#discover-bonus');
if (!quarterIsCurrent()) {
  document.querySelector('#stale-notice').hidden = false;
  chase.checked = discover.checked = false;
  chase.disabled = discover.disabled = true;
}
function render() {
  const rates = purchaseRates(purchase.value, chase.checked, discover.checked);
  const winner = rates.chase === rates.discover ? 'Either card works.' : rates.chase > rates.discover ? 'Reach for your Flex.' : 'Go with Discover.';
  const note = purchase.value === 'groceries' ? 'Chase groceries exclude Walmart and Target. Both bonus checkboxes assume an eligible purchase with enough cap remaining.' : purchase.value === 'utilities' ? 'Compare utility card-payment fees with your rewards before switching.' : 'Uses the activation and cap settings on the left. Split purchases at the cap boundary earn a blended rate.';
  document.querySelector('#lookup-result').innerHTML = `<span class="recommend-label">YOUR CHECKOUT PICK</span><h3>${winner}</h3><div class="comparison-row"><span>Chase Freedom Flex</span><strong>${rates.chase}%</strong></div><div class="comparison-row"><span>Discover it Cash Back</span><strong>${rates.discover}%</strong></div><p class="lookup-note">${note}</p>`;
}
for (const el of [purchase, chase, discover]) el.addEventListener('change', render);
window.addEventListener('pageshow', () => setTimeout(render, 0));
render();
