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
    en: ['Explore the laws', 'Mass (kg)', 'Net force (N)', 'Acceleration', 'The cart starts at rest with constant mass and net force.', 'Cart mission', 'Set the controls to reach 4 m/s², then run the cart for two seconds.', 'Run experiment', 'Target reached!', 'Try changing the force or mass.', 'Distance in 2 s'],
    hi: ['नियमों को समझें', 'द्रव्यमान (kg)', 'परिणामी बल (N)', 'त्वरण', 'गाड़ी स्थिर अवस्था से समान द्रव्यमान और परिणामी बल के साथ चलती है।', 'गाड़ी मिशन', '4 m/s² पाने के लिए मान बदलें, फिर गाड़ी दो सेकंड चलाएँ।', 'प्रयोग चलाएँ', 'लक्ष्य पूरा हुआ!', 'बल या द्रव्यमान बदलकर देखें।', '2 सेकंड में दूरी'],
    kn: ['ನಿಯಮಗಳನ್ನು ಅನ್ವೇಷಿಸಿ', 'ದ್ರವ್ಯರಾಶಿ (kg)', 'ನಿವ್ವಳ ಬಲ (N)', 'ವೇಗವರ್ಧನೆ', 'ಗಾಡಿ ಸ್ಥಿರ ದ್ರವ್ಯರಾಶಿ ಮತ್ತು ನಿವ್ವಳ ಬಲದೊಂದಿಗೆ ನಿಶ್ಚಲ ಸ್ಥಿತಿಯಿಂದ ಚಲಿಸುತ್ತದೆ.', 'ಗಾಡಿ ಕಾರ್ಯ', '4 m/s² ಪಡೆಯಲು ಮೌಲ್ಯಗಳನ್ನು ಬದಲಿಸಿ ಎರಡು ಸೆಕೆಂಡ್ ಗಾಡಿ ಚಲಾಯಿಸಿ.', 'ಪ್ರಯೋಗ ಚಲಾಯಿಸಿ', 'ಗುರಿ ತಲುಪಿದೆ!', 'ಬಲ ಅಥವಾ ದ್ರವ್ಯರಾಶಿ ಬದಲಿಸಿ ನೋಡಿ.', '2 ಸೆಕೆಂಡಿನ ದೂರ']
  }[lang] || ['Explore the laws', 'Mass (kg)', 'Net force (N)', 'Acceleration', 'The cart starts at rest with constant mass and net force.', 'Cart mission', 'Set the controls to reach 4 m/s², then run the cart for two seconds.', 'Run experiment', 'Target reached!', 'Try changing the force or mass.', 'Distance in 2 s'];
  root.innerHTML = `<h3>${words[0]}</h3><div class="flex-row" data-laws></div><div class="diagram-frame" data-diagram></div><div data-calculator></div>`;
  const tabs = root.querySelector('[data-laws]');
  const diagram = root.querySelector('[data-diagram]');
  const calc = root.querySelector('[data-calculator]');
  function show(law) {
    diagram.innerHTML = motionDiagram(law);
    for (const button of tabs.children) button.setAttribute('aria-pressed', String(Number(button.dataset.law) === law));
    calc.replaceChildren();
    if (law !== 2) return;
    calc.innerHTML = `<div class="lab-mission"><span class="eyebrow">${words[5]}</span><p>${words[6]}</p>
      <svg class="cart-track" viewBox="0 0 400 80" role="img" aria-label="Cart experiment track">
        <path d="M10 63H390" stroke="#879497" stroke-width="2"/>
        <g data-cart transform="translate(12 0)"><rect x="0" y="28" width="44" height="24" rx="4" fill="#b9cf6a" stroke="#26312a" stroke-width="2"/>
          <circle cx="10" cy="57" r="6" fill="#26312a"/><circle cx="34" cy="57" r="6" fill="#26312a"/></g>
      </svg><button type="button" class="btn btn-primary btn-sm" data-run>${words[7]}</button>
      <p data-mission-result role="status"></p></div>
      <label>${words[1]} <input type="range" min="1" max="10" value="2" data-mass></label>
      <label>${words[2]} <input type="range" min="0" max="20" value="6" data-force></label>
      <p data-result role="status"></p><p class="muted small">${words[4]}</p>`;
    const mass = calc.querySelector('[data-mass]'), force = calc.querySelector('[data-force]');
    const cart = calc.querySelector('[data-cart]'), result = calc.querySelector('[data-mission-result]');
    let frame = 0;
    const reset = () => {
      cancelAnimationFrame(frame);
      cart.setAttribute('transform', 'translate(12 0)');
      result.textContent = '';
    };
    const update = () => { calc.querySelector('[data-result]').textContent =
      `${words[3]} = ${force.value} N ÷ ${mass.value} kg = ${Number((force.value / mass.value).toFixed(2))} m/s²`; reset(); };
    mass.oninput = force.oninput = update;
    calc.querySelector('[data-run]').onclick = () => {
      reset();
      const acceleration = Number(force.value) / Number(mass.value);
      const finish = () => { result.textContent = (Math.abs(acceleration - 4) < 0.0001 ? words[8] : words[9]) +
        ' · ' + words[10] + ' = ' + Number((2 * acceleration).toFixed(2)) + ' m'; };
      const end = 40;
      const position = time => cart.setAttribute('transform', 'translate(' + (12 + 330 * (0.5 * acceleration * time * time) / end) + ' 0)');
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) { position(2); finish(); return; }
      let start;
      const tick = now => {
        start ??= now;
        const time = Math.min(2, (now - start) / 1000);
        position(time);
        if (time < 2 && cart.isConnected) frame = requestAnimationFrame(tick); else finish();
      };
      frame = requestAnimationFrame(tick);
    };
    update();
  }
  motionLabels(lang).forEach((label, i) => {
    const button = document.createElement('button');
    button.type = 'button'; button.className = 'btn btn-sm'; button.textContent = label; button.dataset.law = i + 1;
    button.onclick = () => show(i + 1); tabs.append(button);
  });
  show(2);
}
