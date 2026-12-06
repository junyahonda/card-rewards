import { categories, normalizeSpending, rankCandidates } from './rewards.js';
const form = document.querySelector('#spending');
const error = document.querySelector('#form-error');
const money = value => new Intl.NumberFormat('en-US', {style:'currency', currency:'USD', maximumFractionDigits:0}).format(value);
function render(focus = false) {
  try {
    if (!form.checkValidity()) throw new RangeError('Use whole-dollar amounts from $0 to $100,000.');
    const values = normalizeSpending(Object.fromEntries(categories.map(key => [key, document.getElementById(key).value])));
    document.querySelector('#spend-total').textContent = money(categories.reduce((total,key) => total + values[key],0));
    const ranked = rankCandidates(values);
    const hasGain = ranked[0].extra > 0;
    const tied = ranked[0].extra === ranked[1].extra;
    document.querySelector('.results-intro').textContent = hasGain ? 'Estimated extra cash back per year, adding one card to your wallet. Use your current cards whenever they earn more.' : 'Your current wallet already covers this spending just as well. None of these cards adds cash back in this estimate; there’s no rewards-based reason to add one.';
    document.querySelector('#results').innerHTML = ranked.map((card,i) => `<article class="result-card ${hasGain && card.extra === ranked[0].extra ? 'best' : ''}"><div class="result-topline"><span class="result-rank">0${i+1} / ${hasGain && card.extra === ranked[0].extra ? 'TOP MATCH' : 'COMPARE'}</span>${hasGain && card.extra === ranked[0].extra ? '<span class="best-label">' + (tied ? 'Joint top match' : 'Best fit for your spending') + '</span>' : ''}</div><div class="result-main"><div><h3>${card.name}</h3><p class="result-rate">${card.headline}</p></div><div class="result-money"><strong>+${money(card.extra)}</strong><span>estimated extra / year</span></div></div><p class="result-description">${card.description}</p><div class="result-bottom"><span>$0 annual fee · Ongoing rewards</span><a href="${card.url}" target="_blank" rel="noopener">View issuer details ↗</a></div></article>`).join('');
    error.textContent = '';
    if (focus) document.querySelector('#results-title').focus();
  } catch (err) {
    error.textContent = err.message;
    document.querySelector('#spend-total').textContent = '—';
    document.querySelector('#results').replaceChildren();
    document.querySelector('.results-intro').textContent = 'Enter valid amounts to see your card comparison.';
  }
}
form.addEventListener('submit',event => {event.preventDefault();render(true);});
form.addEventListener('input',() => render());
// History form restoration can happen after pageshow; read restored values next task.
window.addEventListener('pageshow', () => setTimeout(() => render(), 0));
render();
