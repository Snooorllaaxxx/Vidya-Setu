// Curriculum priorities are editorial estimates. They are not measured learning gains.
const goals = (items) => items.map(([id, label, weight, requires = []]) => ({ id, label, weight, requires }));
export const objectives = {
  'k12-newtons-laws': goals([
    ['inertia', 'Explain inertia and balanced forces', 3],
    ['force', 'Calculate acceleration from net force and mass', 2],
    ['pairs', 'Identify force pairs acting on different objects', 1]
  ]),
  'k12-plant-parts': goals([
    ['roots', 'Describe how roots anchor plants and absorb water', 3],
    ['stem', 'Explain how stems support plants and carry water', 2],
    ['leaves', 'Describe the role of leaves and flowers', 1]
  ]),
  'k12-ratios': goals([
    ['order', 'Compare quantities in the correct order', 3],
    ['equivalent', 'Recognize equivalent ratios', 2, ['order']],
    ['simplify', 'Simplify ratios using a common factor', 1, ['equivalent']]
  ]),
  'k12-percentages': goals([
    ['hundred', 'Interpret percent as per hundred', 3],
    ['calculate', 'Calculate a percentage of a quantity', 2, ['hundred']],
    ['discount', 'Calculate a simple discount', 1, ['calculate']]
  ]),
  'k12-fractions': goals([
    ['parts', 'Identify equal parts, numerator and denominator', 3],
    ['equivalent', 'Recognize equivalent fractions', 2, ['parts']],
    ['add', 'Add fractions using a common denominator', 1, ['equivalent']]
  ]),
  'k12-shop-math': goals([
    ['price', 'Calculate the cost of identical items', 3],
    ['total', 'Add costs of different items', 2, ['price']],
    ['change', 'Calculate change from an amount paid', 1, ['total']]
  ]),
  'k12-geometry-measure': goals([
    ['measure', 'Identify lengths and units', 3],
    ['perimeter', 'Calculate the perimeter of a rectangle', 2, ['measure']],
    ['area', 'Calculate the area of a rectangle', 1, ['measure']]
  ]),
  'k12-water-cycle': goals([
    ['evaporation', 'Explain evaporation', 3],
    ['condensation', 'Explain condensation and clouds', 2, ['evaporation']],
    ['precipitation', 'Connect precipitation and collection to the cycle', 1, ['condensation']]
  ]),
  'k12-smart-farming': goals([
    ['soil', 'Describe healthy soil and organic matter', 3],
    ['compost', 'Explain how compost supports soil', 2, ['soil']],
    ['drip', 'Describe how drip irrigation delivers water', 1]
  ]),
  'k12-english-daily': goals([
    ['subject', 'Identify the subject of a sentence', 3],
    ['agreement', 'Choose is, am or are to match the subject', 2, ['subject']],
    ['sentence', 'Write a short sentence with correct agreement', 1, ['agreement']]
  ]),
  'k12-health-hygiene': goals([
    ['hygiene', 'Describe everyday clean water and hygiene habits', 3],
    ['prevention', 'Explain how hygiene helps prevent illness', 2, ['hygiene']],
    ['community', 'Identify community practices that support clean water', 1]
  ])
};

export function focusObjectives(topicId, fraction = 0.8) {
  const all = objectives[topicId] || [];
  const byId = new Map(all.map(item => [item.id, item]));
  const total = all.reduce((sum, item) => sum + item.weight, 0);
  const selected = new Set();
  const result = [];
  function include(item, visiting = new Set()) {
    if (selected.has(item.id)) return;
    if (visiting.has(item.id)) throw new Error('Circular objective dependency');
    const next = new Set(visiting).add(item.id);
    for (const id of item.requires) {
      if (!byId.has(id)) throw new Error('Unknown prerequisite');
      include(byId.get(id), next);
    }
    selected.add(item.id);
    result.push(item);
  }
  let weight = 0;
  for (const item of [...all].sort((a, b) => b.weight - a.weight)) {
    if (weight >= total * fraction) break;
    include(item);
    weight = result.reduce((sum, entry) => sum + entry.weight, 0);
  }
  return result;
}

export function recommendTopics(profile, topicIds, now = Date.now()) {
  return topicIds.filter(id => objectives[id]).map(id => {
    const stats = profile.topicStats?.[id] || {};
    const right = Math.max(0, Number(stats.right) || 0);
    const wrong = Math.max(0, Number(stats.wrong) || 0);
    const count = right + wrong;
    const due = count > 0 && typeof profile.reviewDueAt?.[id] === 'number' && profile.reviewDueAt[id] <= now;
    const weak = count >= 2 && (right + 1) / (count + 2) < 0.65;
    const tier = due ? 0 : weak ? 1 : count === 0 ? 2 : 3;
    return { id, tier, weakness: (wrong + 1) / (count + 2),
      reason: due ? 'Review due' : weak ? 'Needs practice' : count === 0 ? 'Not yet practised' : 'Keep practising' };
  }).sort((a, b) => a.tier - b.tier || b.weakness - a.weakness || a.id.localeCompare(b.id));
}
