import { categories, normalizeSpending, rankCandidates } from './rewards.js';
const form = document.querySelector('#spending');
const error = document.querySelector('#form-error');
const money = value => new Intl.NumberFormat('en-US', {style:'currency', currency:'USD', maximumFractionDigits:0}).format(value);
function render(focus = false) {
  try {
    const values = normalizeSpending(Object.fromEntries(categories.map(key => [key, document.getElementById(key).value])));
    document.querySelector('#spend-total').textContent = money(categories.reduce((total,key) => total + values[key],0));
    document.querySelector('#results').innerHTML = rankCandidates(values).map((card,i) => `<article class="result-card ${i === 0 ? 'best' : ''}"><div class="result-topline"><span class="result-rank">0${i+1} / ${i === 0 ? 'TOP MATCH' : 'ALSO CONSIDER'}</span>${i === 0 ? '<span class="best-label">Best fit for your spending</span>' : ''}</div><div class="result-main"><div><h3>${card.name}</h3><p class="result-rate">${card.headline}</p></div><div class="result-money"><strong>+${money(card.extra)}</strong><span>estimated extra / year</span></div></div><p class="result-description">${card.description}</p><div class="result-bottom"><span>$0 annual fee · Ongoing rewards</span><a href="${card.url}" target="_blank" rel="noopener">View issuer details ↗</a></div></article>`).join('');
    error.textContent = '';
    if (focus) document.querySelector('#results-title').focus();
  } catch (err) { error.textContent = err.message; }
}
form.addEventListener('submit',event => {event.preventDefault();render(true);});
form.addEventListener('input',() => { if (form.checkValidity()) render(); else error.textContent = 'Use whole-dollar amounts from $0 to $100,000.'; });
render();
