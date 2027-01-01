const L = (en, hi, kn) => ({ en, hi, kn });
const sections = [
  {
    heading: L('First law · Inertia', 'पहला नियम · जड़त्व', 'ಮೊದಲ ನಿಯಮ · ಜಡತ್ವ'),
    text: L('An object stays at rest or moves at constant velocity unless a net external force acts on it. A rolling ball slows because friction and other forces act on it.',
      'जब तक किसी वस्तु पर परिणामी बाहरी बल नहीं लगता, वह स्थिर रहती है या समान वेग से चलती है। लुढ़कती गेंद घर्षण और अन्य बलों के कारण धीमी होती है।',
      'ವಸ್ತುವಿನ ಮೇಲೆ ನಿವ್ವಳ ಬಾಹ್ಯ ಬಲ ಕಾರ್ಯನಿರ್ವಹಿಸದಿದ್ದರೆ ಅದು ಸ್ಥಿರವಾಗಿರುತ್ತದೆ ಅಥವಾ ಸ್ಥಿರ ವೇಗದಿಂದ ಚಲಿಸುತ್ತದೆ. ಘರ್ಷಣೆ ಮತ್ತು ಇತರ ಬಲಗಳಿಂದ ಉರುಳುವ ಚೆಂಡು ನಿಧಾನವಾಗುತ್ತದೆ.')
  },
  {
    heading: L('Second law · Force and acceleration', 'दूसरा नियम · बल और त्वरण', 'ಎರಡನೇ ನಿಯಮ · ಬಲ ಮತ್ತು ವೇಗವರ್ಧನೆ'),
    text: L('For constant mass, net force equals mass times acceleration. Use a = F/m. With the same mass, a larger net force produces a larger acceleration.',
      'स्थिर द्रव्यमान के लिए परिणामी बल = द्रव्यमान × त्वरण। a = F/m का उपयोग करें। समान द्रव्यमान पर अधिक परिणामी बल से अधिक त्वरण होता है।',
      'ಸ್ಥಿರ ದ್ರವ್ಯರಾಶಿಗೆ ನಿವ್ವಳ ಬಲ = ದ್ರವ್ಯರಾಶಿ × ವೇಗವರ್ಧನೆ. a = F/m ಬಳಸಿ. ಒಂದೇ ದ್ರವ್ಯರಾಶಿಗೆ ಹೆಚ್ಚಿನ ನಿವ್ವಳ ಬಲವು ಹೆಚ್ಚಿನ ವೇಗವರ್ಧನೆ ನೀಡುತ್ತದೆ.')
  },
  {
    heading: L('Third law · Interaction pairs', 'तीसरा नियम · क्रिया और प्रतिक्रिया', 'ಮೂರನೇ ನಿಯಮ · ಕ್ರಿಯೆ ಮತ್ತು ಪ್ರತಿಕ್ರಿಯೆ'),
    text: L('When one object pushes another, the second pushes back with an equal force in the opposite direction. These forces act on different objects. When walking, your foot pushes the ground backward and the ground pushes you forward.',
      'जब एक वस्तु दूसरी पर बल लगाती है, तो दूसरी पहली पर बराबर और विपरीत बल लगाती है। ये बल अलग-अलग वस्तुओं पर लगते हैं। चलते समय पैर जमीन को पीछे धकेलता है और जमीन आपको आगे धकेलती है।',
      'ಒಂದು ವಸ್ತು ಇನ್ನೊಂದನ್ನು ತಳ್ಳಿದಾಗ ಎರಡನೆಯದು ಮೊದಲನೆಯದನ್ನು ಸಮಾನ ಮತ್ತು ವಿರುದ್ಧ ಬಲದಿಂದ ತಳ್ಳುತ್ತದೆ. ಈ ಬಲಗಳು ಬೇರೆ ಬೇರೆ ವಸ್ತುಗಳ ಮೇಲೆ ಕಾರ್ಯನಿರ್ವಹಿಸುತ್ತವೆ. ನಡೆಯುವಾಗ ಪಾದ ನೆಲವನ್ನು ಹಿಂದಕ್ಕೆ ತಳ್ಳುತ್ತದೆ ಮತ್ತು ನೆಲ ನಿಮ್ಮನ್ನು ಮುಂದಕ್ಕೆ ತಳ್ಳುತ್ತದೆ.')
  }
];
const inertia = L('Check whether the net external force is zero.', 'जाँचें कि परिणामी बाहरी बल शून्य है या नहीं।', 'ನಿವ್ವಳ ಬಾಹ್ಯ ಬಲ ಶೂನ್ಯವೇ ಎಂದು ಪರಿಶೀಲಿಸಿ.');
const force = L('Use acceleration = net force ÷ mass.', 'त्वरण = परिणामी बल ÷ द्रव्यमान।', 'ವೇಗವರ್ಧನೆ = ನಿವ್ವಳ ಬಲ ÷ ದ್ರವ್ಯರಾಶಿ.');
const pair = L('The two forces act on different objects.', 'दोनों बल अलग-अलग वस्तुओं पर लगते हैं।', 'ಎರಡು ಬಲಗಳು ಬೇರೆ ಬೇರೆ ವಸ್ತುಗಳ ಮೇಲೆ ಕಾರ್ಯನಿರ್ವಹಿಸುತ್ತವೆ.');
const question = (prompt, options, answer, hint, explanation) => ({ prompt, options, answer, hint, explanation });
const laws = [L('First law', 'पहला नियम', 'ಮೊದಲ ನಿಯಮ'), L('Second law', 'दूसरा नियम', 'ಎರಡನೇ ನಿಯಮ'), L('Third law', 'तीसरा नियम', 'ಮೂರನೇ ನಿಯಮ')];
const motion = (mass, net) => {
  const a = net / mass;
  return question(L(`A ${mass} kg object has a net force of ${net} N. Find its acceleration.`,
    `${mass} kg की वस्तु पर ${net} N परिणामी बल है। त्वरण निकालें।`,
    `${mass} kg ವಸ್ತುವಿನ ಮೇಲೆ ${net} N ನಿವ್ವಳ ಬಲವಿದೆ. ವೇಗವರ್ಧನೆ ಎಷ್ಟು?`),
    [`${a + 1} m/s²`, `${a} m/s²`, `${a + 2} m/s²`], 1, force, `${net} ÷ ${mass} = ${a} m/s²`);
};
export const secondHints = [
  L('Balanced forces mean zero acceleration.', 'संतुलित बलों का अर्थ शून्य त्वरण है।', 'ಸಮತೋಲಿತ ಬಲಗಳೆಂದರೆ ಶೂನ್ಯ ವೇಗವರ್ಧನೆ.'),
  L('A body tends to keep its existing velocity.', 'वस्तु अपने वर्तमान वेग को बनाए रखने की प्रवृत्ति रखती है।', 'ವಸ್ತು ತನ್ನ ಈಗಿನ ವೇಗವನ್ನು ಉಳಿಸಿಕೊಳ್ಳುವ ಪ್ರವೃತ್ತಿ ಹೊಂದಿದೆ.'),
  force, force,
  L('For the same force, divide by each cart’s mass.', 'समान बल को प्रत्येक गाड़ी के द्रव्यमान से भाग दें।', 'ಒಂದೇ ಬಲವನ್ನು ಪ್ರತಿ ಗಾಡಿಯ ದ್ರವ್ಯರಾಶಿಯಿಂದ ಭಾಗಿಸಿ.'),
  L('Name both objects in the interaction.', 'परस्पर क्रिया में दोनों वस्तुओं के नाम सोचें।', 'ಪರಸ್ಪರ ಕ್ರಿಯೆಯಲ್ಲಿರುವ ಎರಡೂ ವಸ್ತುಗಳನ್ನು ಗುರುತಿಸಿ.'),
  force, force,
  L('The foot and ground exert forces on each other.', 'पैर और जमीन एक-दूसरे पर बल लगाते हैं।', 'ಪಾದ ಮತ್ತು ನೆಲ ಪರಸ್ಪರ ಬಲ ಬೀರುತ್ತವೆ.')
];
export const motionLesson = {
  id: 'k12-newtons-laws', slug: 'newtons-laws', grade: 9,
  title: L('Newton’s Laws of Motion', 'न्यूटन के गति के नियम', 'ನ್ಯೂಟನ್‌ನ ಚಲನೆಯ ನಿಯಮಗಳು'),
  sections,
  questions: [
    question(L('Which law explains why a book stays at rest on a desk when forces balance?', 'बल संतुलित होने पर किताब मेज पर स्थिर क्यों रहती है? कौन सा नियम समझाता है?', 'ಬಲಗಳು ಸಮವಾಗಿದ್ದಾಗ ಪುಸ್ತಕ ಮೇಜಿನ ಮೇಲೆ ಸ್ಥಿರವಾಗಿರಲು ಯಾವ ನಿಯಮ ಕಾರಣ?'), laws, 0, inertia, sections[0].text),
    question(L('A bus brakes suddenly. Why do passengers tend to move forward?', 'बस अचानक ब्रेक लगाती है। यात्री आगे क्यों झुकते हैं?', 'ಬಸ್ ಹಠಾತ್ ನಿಂತಾಗ ಪ್ರಯಾಣಿಕರು ಮುಂದೆ ಏಕೆ ವಾಲುತ್ತಾರೆ?'),
      [L('Inertia', 'जड़त्व', 'ಜಡತ್ವ'), L('Gravity disappears', 'गुरुत्वाकर्षण गायब होता है', 'ಗುರುತ್ವಾಕರ್ಷಣೆ ಮಾಯವಾಗುತ್ತದೆ'), L('Mass increases', 'द्रव्यमान बढ़ता है', 'ದ್ರವ್ಯರಾಶಿ ಹೆಚ್ಚುತ್ತದೆ')], 0, inertia, sections[0].text),
    motion(2, 6), motion(4, 12),
    question(L('The same net force acts on 2 kg and 6 kg carts. Which accelerates more?', '2 kg और 6 kg की गाड़ियों पर समान परिणामी बल लगता है। किसका त्वरण अधिक होगा?', '2 kg ಮತ್ತು 6 kg ಗಾಡಿಗಳ ಮೇಲೆ ಒಂದೇ ನಿವ್ವಳ ಬಲ ಬೀಳುತ್ತದೆ. ಯಾವುದರ ವೇಗವರ್ಧನೆ ಹೆಚ್ಚು?'),
      [L('2 kg cart', '2 kg की गाड़ी', '2 kg ಗಾಡಿ'), L('6 kg cart', '6 kg की गाड़ी', '6 kg ಗಾಡಿ'), L('Both equally', 'दोनों का समान', 'ಎರಡಕ್ಕೂ ಸಮ')], 0, force,
      L('At equal net force, acceleration is inversely proportional to mass. The 2 kg cart accelerates three times as much.', 'समान परिणामी बल पर त्वरण द्रव्यमान के व्युत्क्रमानुपाती है। 2 kg की गाड़ी का त्वरण तीन गुना है।', 'ಸಮಾನ ನಿವ್ವಳ ಬಲಕ್ಕೆ ವೇಗವರ್ಧನೆ ದ್ರವ್ಯರಾಶಿಗೆ ವಿಲೋಮ ಅನುಪಾತದಲ್ಲಿದೆ. 2 kg ಗಾಡಿಯ ವೇಗವರ್ಧನೆ ಮೂರು ಪಟ್ಟು.')),
    question(L('Why do action and reaction forces not cancel on one object?', 'क्रिया और प्रतिक्रिया बल एक वस्तु पर एक-दूसरे को रद्द क्यों नहीं करते?', 'ಕ್ರಿಯೆ ಮತ್ತು ಪ್ರತಿಕ್ರಿಯೆ ಬಲಗಳು ಒಂದೇ ವಸ್ತುವಿನಲ್ಲಿ ಏಕೆ ರದ್ದಾಗುವುದಿಲ್ಲ?'),
      [L('They act on different objects', 'वे अलग-अलग वस्तुओं पर लगते हैं', 'ಅವು ಬೇರೆ ವಸ್ತುಗಳ ಮೇಲೆ ಕಾರ್ಯನಿರ್ವಹಿಸುತ್ತವೆ'), L('They have different sizes', 'उनके परिमाण अलग हैं', 'ಅವುಗಳ ಪ್ರಮಾಣ ಬೇರೆ'), L('They point the same way', 'उनकी दिशा समान है', 'ಅವು ಒಂದೇ ದಿಕ್ಕಿನಲ್ಲಿವೆ')], 0, pair, sections[2].text),
    motion(3, 15), motion(5, 20),
    question(L('Which law explains the forward push from the ground when walking?', 'चलते समय जमीन द्वारा आगे धकेलना किस नियम से समझाया जाता है?', 'ನಡೆಯುವಾಗ ನೆಲವು ಮುಂದೆ ತಳ್ಳುವುದನ್ನು ಯಾವ ನಿಯಮ ವಿವರಿಸುತ್ತದೆ?'), laws, 2, pair, sections[2].text)
  ],
  source: { title: 'NASA Glenn Research Center · Newton’s Laws of Motion', url: 'https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/newtons-laws-of-motion/', license: 'Original explanation of physics concepts; NASA reference for further reading' }
};
