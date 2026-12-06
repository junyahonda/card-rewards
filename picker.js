import { categories, normalizeSpending, rankCandidates } from './rewards.js';
import { loadSpending, saveSpending, STORAGE_KEY } from './spending-store.js';
const form = document.querySelector('#spending');
const error = document.querySelector('#form-error');
const money = value => new Intl.NumberFormat('en-US', {style:'currency', currency:'USD', maximumFractionDigits:0}).format(value);
const inputs = categories.map(key => document.getElementById(key));
const examples = normalizeSpending(Object.fromEntries(inputs.map(input => [input.id, input.defaultValue])));
const storageNote = document.querySelector('#storage-note');
const comparisonStatus = document.querySelector('#comparison-status');
let storage;
try { storage = window.localStorage; } catch { /* Private browsing may disable storage. */ }
let lastValid = loadSpending(storage) ?? examples;
const setInputs = values => inputs.forEach(input => { input.value = values[input.id]; });
setInputs(lastValid);
let edited = false;
let dirty = false;

// Native validation is disabled only after JS loads so all errors can be shown
// inline together and the last complete comparison can remain visible.
form.noValidate = true;
for (const input of inputs) {
  const message = document.createElement('p');
  message.id = `${input.id}-error`;
  message.className = 'field-error';
  message.hidden = true;
  input.closest('.spend-field').append(message);
  input.setAttribute('aria-describedby', message.id);
}

function validate(focus = false) {
    const invalid = inputs.filter(input => {
      const bad = !input.validity.valid;
      input.setAttribute('aria-invalid', String(bad));
      const message = document.getElementById(`${input.id}-error`);
      message.hidden = !bad;
      message.textContent = bad ? 'Enter a whole-dollar amount from $0 to $100,000.' : '';
      return bad;
    });
    error.textContent = invalid.length ? 'Correct the highlighted amounts. Your total and comparison still show your last valid amounts.' : '';
    comparisonStatus.textContent = invalid.length ? 'Showing your last valid amounts until the highlighted fields are corrected.' : '';
    if (invalid.length) {
      if (focus) invalid[0].focus();
    }
    return invalid.length === 0;
}

function render(focus = false, persist = false) {
    if (!validate(focus)) return;
    const values = normalizeSpending(Object.fromEntries(inputs.map(input => [input.id, input.value])));
    lastValid = values;
    if (persist) {
      storageNote.textContent = saveSpending(storage, values)
        ? 'Amounts saved only on this device. Reset to example clears saved amounts.'
        : 'Device storage is unavailable. These amounts will not be saved after you leave.';
      dirty = false;
    }
    document.querySelector('#spend-total').textContent = money(categories.reduce((total,key) => total + values[key],0));
    const ranked = rankCandidates(values);
    const hasGain = ranked[0].extra > 0;
    const tied = ranked[0].extra === ranked[1].extra;
    document.querySelector('.results-intro').textContent = hasGain ? 'Estimated extra cash back per year, adding one card to your wallet. Use your current cards whenever they earn more.' : 'Your current wallet already covers this spending just as well. None of these cards adds cash back in this estimate; there’s no rewards-based reason to add one.';
    document.querySelector('#results').innerHTML = ranked.map((card,i) => `<article class="result-card ${hasGain && card.extra === ranked[0].extra ? 'best' : ''}"><div class="result-topline"><span class="result-rank">0${i+1} / ${hasGain && card.extra === ranked[0].extra ? 'TOP MATCH' : 'COMPARE'}</span>${hasGain && card.extra === ranked[0].extra ? '<span class="best-label">' + (tied ? 'Joint top match' : 'Best fit for your spending') + '</span>' : ''}</div><div class="result-main"><div><h3>${card.name}</h3><p class="result-rate">${card.headline}</p></div><div class="result-money"><strong>+${money(card.extra)}</strong><span>estimated extra / year</span></div></div><p class="result-description">${card.description}</p><div class="result-bottom"><span>$0 annual fee · Ongoing rewards</span><a href="${card.url}" target="_blank" rel="noopener">View issuer details ↗</a></div></article>`).join('');
    error.textContent = '';
    if (focus) document.querySelector('#results-title').focus();
}
if (!storage) storageNote.textContent = 'Device storage is unavailable. These amounts will not be saved after you leave.';
form.addEventListener('submit',event => {event.preventDefault();render(true, true);});
form.addEventListener('input',() => {
  edited = true;
  dirty = true;
  if (validate()) comparisonStatus.textContent = 'Showing your previous comparison. Finish editing or choose “Find my best fit” to update it.';
});
// Commit a completed edit, not transient keystrokes such as 99999 while typing
// an out-of-range amount. An intentionally cleared field counts as zero here.
form.addEventListener('change', () => render(false, true));
// Closing/reloading while a valid nonempty field is still focused should save it.
// An unfinished blank or bad edit must not replace the saved comparison.
window.addEventListener('pagehide', () => {
  if (dirty && inputs.every(input => input.validity.valid && input.value !== '')) render(false, true);
});
document.querySelector('#reset-spending').addEventListener('click', () => {
  try { storage?.removeItem(STORAGE_KEY); } catch { /* Calculations still work without storage. */ }
  setInputs(examples);
  lastValid = examples;
  edited = true;
  dirty = false;
  storageNote.textContent = 'Example amounts restored. Your next valid edit will be saved only on this device.';
  render();
});
// History form restoration can happen after pageshow; read restored values next task.
window.addEventListener('pageshow', event => setTimeout(() => {
  if (!event.persisted && !edited) setInputs(loadSpending(storage) ?? lastValid);
  render();
}, 0));
render();
