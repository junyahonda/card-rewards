export const QUARTER_END = '2026-12-31T23:59:59-05:00';
export function quarterIsCurrent(now = new Date()) {
  return now >= new Date('2026-10-01T00:00:00-04:00') && now <= new Date(QUARTER_END);
}
export function purchaseRates(category, chaseBonus, discoverBonus, now = new Date()) {
  const active = quarterIsCurrent(now);
  let chase = category === 'dining' || category === 'drugstores' ? 3 : category === 'travel' ? 5 : 1;
  let discover = 1;
  if (active && chaseBonus && ['groceries', 'dining', 'donations'].includes(category)) chase += 4;
  if (active && discoverBonus && ['dining', 'entertainment', 'utilities'].includes(category)) discover = 5;
  return { chase, discover };
}
export const categories = ['groceries', 'gas', 'online', 'dining', 'entertainment', 'other'];
export function normalizeSpending(values) {
  return Object.fromEntries(categories.map(key => {
    const n = Number(values[key] ?? 0);
    if (!Number.isInteger(n) || n < 0 || n > 100000) throw new RangeError('Use whole-dollar amounts from $0 to $100,000.');
    return [key, n];
  }));
}
export const candidates = [
  { id:'amex', name:'Amex Blue Cash Everyday®', headline:'3% groceries, gas & online retail', description:'Fill three everyday gaps. Earn 3% in each eligible U.S. category on up to $6,000 a year per category, then 1%.', url:'https://www.americanexpress.com/us/credit-cards/card/blue-cash-everyday/' },
  { id:'citi', name:'Citi Double Cash®', headline:'2% on every purchase', description:'A simple catch-all for purchases earning 1% today. Earn 1% when you buy and 1% as you pay. No category caps.', url:'https://www.citi.com/credit-cards/citi-double-cash-credit-card' },
  { id:'savor', name:'Capital One Savor', headline:'3% groceries, dining & entertainment', description:'Unlimited 3% on eligible groceries and entertainment adds coverage; dining already earns 3% with your Flex.', url:'https://www.capitalone.com/credit-cards/savor/' },
];
export function rankCandidates(values) {
  const spending = normalizeSpending(values);
  return candidates.map(card => {
    let extra = 0;
    for (const key of categories) {
      const annual = spending[key] * 12;
      const baselineRate = key === 'dining' ? .03 : .01;
      const rate = card.id === 'citi' ? .02 : card.id === 'savor' && ['groceries','dining','entertainment'].includes(key) ? .03 : .01;
      if (card.id === 'amex' && ['groceries','gas','online'].includes(key)) {
        extra += Math.min(annual, 6000) * .02;
      } else extra += annual * Math.max(0, rate - baselineRate);
    }
    return { ...card, extra: Math.round(extra * 100) / 100 };
  }).sort((a,b) => b.extra - a.extra || a.name.localeCompare(b.name));
}
