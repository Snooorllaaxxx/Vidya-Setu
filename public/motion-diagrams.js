const labels = {
  en: ['Inertia', 'Force and acceleration', 'Action and reaction'],
  hi: ['जड़त्व', 'बल और त्वरण', 'क्रिया और प्रतिक्रिया'],
  kn: ['ಜಡತ್ವ', 'ಬಲ ಮತ್ತು ವೇಗವರ್ಧನೆ', 'ಕ್ರಿಯೆ ಮತ್ತು ಪ್ರತಿಕ್ರಿಯೆ']
};
export const motionLabels = lang => labels[lang] || labels.en;

export function motionDiagram(law = 2) {
  const arrow = (x1, x2, y, color = '#286348') =>
    `<path d="M${x1} ${y} H${x2}" stroke="${color}" stroke-width="4" fill="none" marker-end="url(#motion-tip)"/>`;
  const text = (x, y, s) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="14" fill="#172b24">${s}</text>`;
  const cart = (x) => `<rect x="${x}" y="64" width="66" height="27" rx="4" fill="#75a96b" stroke="#286348"/><circle cx="${x + 13}" cy="98" r="7" fill="#344940"/><circle cx="${x + 53}" cy="98" r="7" fill="#344940"/>`;
  const content = law === 1
    ? cart(55) + arrow(135, 300, 76) + text(225, 58, 'v = constant') + text(210, 125, 'Fnet = 0')
    : law === 3
      ? '<rect x="65" y="64" width="92" height="36" rx="5" fill="#75a96b"/><rect x="263" y="64" width="92" height="36" rx="5" fill="#8cb5d5"/>' +
        arrow(195, 105, 48) + arrow(225, 315, 48) + text(111, 120, 'Object A') + text(309, 120, 'Object B') + text(210, 24, 'Equal, opposite forces')
      : cart(75) + arrow(155, 295, 77) + text(227, 58, 'Fnet') + text(210, 125, 'a = Fnet / m');
  return `<svg viewBox="0 0 420 135" width="420" height="135" role="img" aria-label="${labels.en[law - 1]}" xmlns="http://www.w3.org/2000/svg"><defs><marker id="motion-tip" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6 Z" fill="#286348"/></marker></defs><rect width="420" height="135" fill="#faf9f5"/><path d="M25 106 H395" stroke="#9aa89b" stroke-width="2"/>${content}</svg>`;
}

export function mountMotionLab(root, lang = 'en') {
  if (!root) return;
  const words = {
    en: ['Explore the laws', 'Mass (kg)', 'Net force (N)', 'Acceleration', 'Model assumes constant mass and uses net force.'],
    hi: ['नियमों को समझें', 'द्रव्यमान (kg)', 'परिणामी बल (N)', 'त्वरण', 'मॉडल स्थिर द्रव्यमान और परिणामी बल का उपयोग करता है।'],
    kn: ['ನಿಯಮಗಳನ್ನು ಅನ್ವೇಷಿಸಿ', 'ದ್ರವ್ಯರಾಶಿ (kg)', 'ನಿವ್ವಳ ಬಲ (N)', 'ವೇಗವರ್ಧನೆ', 'ಮಾದರಿಯು ಸ್ಥಿರ ದ್ರವ್ಯರಾಶಿ ಮತ್ತು ನಿವ್ವಳ ಬಲವನ್ನು ಬಳಸುತ್ತದೆ.']
  }[lang] || ['Explore the laws', 'Mass (kg)', 'Net force (N)', 'Acceleration', 'Model assumes constant mass and uses net force.'];
  root.innerHTML = `<h3>${words[0]}</h3><div class="flex-row" data-laws></div><div class="diagram-frame" data-diagram></div><div data-calculator></div>`;
  const tabs = root.querySelector('[data-laws]');
  const diagram = root.querySelector('[data-diagram]');
  const calc = root.querySelector('[data-calculator]');
  function show(law) {
    diagram.innerHTML = motionDiagram(law);
    for (const button of tabs.children) button.setAttribute('aria-pressed', String(Number(button.dataset.law) === law));
    calc.replaceChildren();
    if (law !== 2) return;
    calc.innerHTML = `<label>${words[1]} <input type="range" min="1" max="10" value="2" data-mass></label>
      <label>${words[2]} <input type="range" min="0" max="20" value="6" data-force></label>
      <p data-result role="status"></p><p class="muted small">${words[4]}</p>`;
    const mass = calc.querySelector('[data-mass]'), force = calc.querySelector('[data-force]');
    const update = () => { calc.querySelector('[data-result]').textContent =
      `${words[3]} = ${force.value} N ÷ ${mass.value} kg = ${Number((force.value / mass.value).toFixed(2))} m/s²`; };
    mass.oninput = force.oninput = update;
    update();
  }
  motionLabels(lang).forEach((label, i) => {
    const button = document.createElement('button');
    button.type = 'button'; button.className = 'btn btn-sm'; button.textContent = label; button.dataset.law = i + 1;
    button.onclick = () => show(i + 1); tabs.append(button);
  });
  show(2);
}
