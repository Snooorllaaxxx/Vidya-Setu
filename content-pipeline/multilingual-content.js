const L = (en, hi, kn) => ({ en, hi, kn });
const unit = L('metres', 'मीटर', 'ಮೀಟರ್');
const square = L('square metres', 'वर्ग मीटर', 'ಚದರ ಮೀಟರ್');
const rupees = L('rupees', 'रुपये', 'ರೂಪಾಯಿ');
const eq = (a, b, d) => `${a}/${d} + ${b}/${d} = ${a + b}/${d}`;
const topic = (id, slug, title, sections, questions) => ({ id, slug, title, sections, questions });
const q = (prompt, options, answer, hint, explanation) => ({ prompt, options, answer, hint, explanation });
const section = (heading, text) => ({ heading, text });

const addFractions = (a, b, d) => {
  const answer = `${a + b}/${d}`;
  return q(L(`Find ${a}/${d} + ${b}/${d}.`, `${a}/${d} + ${b}/${d} का मान निकालें।`, `${a}/${d} + ${b}/${d} ಎಷ್ಟು?`),
    [`${a + b}/${d * 2}`, answer, `${a + b + 1}/${d}`], 1,
    L('Add the top numbers. Keep the denominator.', 'अंश जोड़ें। हर वही रखें।', 'ಅಂಶಗಳನ್ನು ಕೂಡಿ. ಛೇದವನ್ನು ಹಾಗೆಯೇ ಇರಿಸಿ.'), eq(a, b, d));
};
const money = (count, price, paid) => {
  const cost = count * price;
  const answer = paid - cost;
  return q(L(`${count} notebooks cost ${price} rupees each. You pay ${paid} rupees. What is the change?`,
    `${count} कॉपियों की कीमत ${price} रुपये प्रति कॉपी है। आप ${paid} रुपये देते हैं। कितने रुपये वापस मिलेंगे?`,
    `${count} ಪುಸ್ತಕಗಳ ಬೆಲೆ ತಲಾ ${price} ರೂಪಾಯಿ. ನೀವು ${paid} ರೂಪಾಯಿ ಕೊಟ್ಟರೆ ಎಷ್ಟು ಚಿಲ್ಲರೆ ಸಿಗುತ್ತದೆ?`),
    [answer, answer + 1, answer + 2].map(n =>
      L(n + ' ' + rupees.en, n + ' ' + rupees.hi, n + ' ' + rupees.kn)),
    0, L('Find the total cost first.', 'पहले कुल कीमत निकालें।', 'ಮೊದಲು ಒಟ್ಟು ಬೆಲೆ ಕಂಡುಹಿಡಿಯಿರಿ।'),
    `${paid} − (${count} × ${price}) = ${answer}`);
};
const measure = (length, width, area) => {
  const answer = area ? length * width : 2 * (length + width);
  const u = area ? square : unit;
  return q(L(`A rectangle is ${length} m long and ${width} m wide. Find its ${area ? 'area' : 'perimeter'}.`,
    `एक आयत की लंबाई ${length} मीटर और चौड़ाई ${width} मीटर है। उसका ${area ? 'क्षेत्रफल' : 'परिमाप'} निकालें।`,
    `ಆಯತದ ಉದ್ದ ${length} ಮೀಟರ್ ಮತ್ತು ಅಗಲ ${width} ಮೀಟರ್. ಅದರ ${area ? 'ವಿಸ್ತೀರ್ಣ' : 'ಸುತ್ತಳತೆ'} ಎಷ್ಟು?`),
    [answer + 1, answer, answer + 2].map(n => L(n + ' ' + u.en, n + ' ' + u.hi, n + ' ' + u.kn)), 1,
    area ? L('Multiply length by width.', 'लंबाई को चौड़ाई से गुणा करें।', 'ಉದ್ದವನ್ನು ಅಗಲದಿಂದ ಗುಣಿಸಿ.') :
      L('Double the sum of length and width.', 'लंबाई और चौड़ाई के योग को दोगुना करें।', 'ಉದ್ದ ಮತ್ತು ಅಗಲದ ಮೊತ್ತವನ್ನು ಎರಡರಿಂದ ಗುಣಿಸಿ.'),
    area ? `${length} × ${width} = ${answer}` : `2 × (${length} + ${width}) = ${answer}`);
};

const waterTerms = [
  L('Evaporation', 'वाष्पीकरण', 'ಆವಿಯಾಗುವಿಕೆ'), L('Condensation', 'संघनन', 'ಸಾಂದ್ರೀಕರಣ'),
  L('Precipitation', 'वर्षण', 'ವರ್ಷಣ')
];

const waterQuestions = [
  [L('Wet clothes dry in sunlight. Which process occurs?', 'गीले कपड़े धूप में सूखते हैं। कौन सी प्रक्रिया होती है?', 'ಒದ್ದೆ ಬಟ್ಟೆಗಳು ಬಿಸಿಲಿನಲ್ಲಿ ಒಣಗುತ್ತವೆ. ಯಾವ ಪ್ರಕ್ರಿಯೆ ನಡೆಯುತ್ತದೆ?'), 0],
  [L('Water vapour cools into droplets. Name the process.', 'जलवाष्प ठंडी होकर बूंदें बनती है। प्रक्रिया का नाम बताएं।', 'ನೀರಿನ ಆವಿ ತಣ್ಣಗಾಗಿ ಹನಿಗಳಾಗುತ್ತದೆ. ಈ ಪ್ರಕ್ರಿಯೆಯ ಹೆಸರೇನು?'), 1],
  [L('Rain falls from a cloud. Which process is this?', 'बादल से बारिश गिरती है। यह कौन सी प्रक्रिया है?', 'ಮೋಡದಿಂದ ಮಳೆ ಬೀಳುತ್ತದೆ. ಇದು ಯಾವ ಪ್ರಕ್ರಿಯೆ?'), 2],
  [L('A puddle becomes water vapour. Which process is this?', 'एक गड्ढे का पानी जलवाष्प बनता है। यह कौन सी प्रक्रिया है?', 'ಗುಂಡಿಯ ನೀರು ಆವಿಯಾಗುತ್ತದೆ. ಇದು ಯಾವ ಪ್ರಕ್ರಿಯೆ?'), 0],
  [L('Tiny droplets form a cloud as air cools. Which process occurs?', 'हवा ठंडी होने पर छोटी बूंदों से बादल बनता है। कौन सी प्रक्रिया होती है?', 'ಗಾಳಿ ತಣ್ಣಗಾದಾಗ ಸಣ್ಣ ಹನಿಗಳಿಂದ ಮೋಡ ರೂಪುಗೊಳ್ಳುತ್ತದೆ. ಯಾವ ಪ್ರಕ್ರಿಯೆ ನಡೆಯುತ್ತದೆ?'), 1],
  [L('Hail falls from a cloud. Which process is this?', 'बादल से ओले गिरते हैं। यह कौन सी प्रक्रिया है?', 'ಮೋಡದಿಂದ ಆಲಿಕಲ್ಲುಗಳು ಬೀಳುತ್ತವೆ. ಇದು ಯಾವ ಪ್ರಕ್ರಿಯೆ?'), 2]
];
const waterRules = [
  L('Liquid water changes into vapour.', 'तरल पानी जलवाष्प बनता है।', 'ದ್ರವ ನೀರು ಆವಿಯಾಗುತ್ತದೆ.'),
  L('Water vapour cools into liquid droplets.', 'जलवाष्प ठंडी होकर तरल बूंदें बनती है।', 'ನೀರಿನ ಆವಿ ತಣ್ಣಗಾಗಿ ನೀರಿನ ಹನಿಗಳಾಗುತ್ತದೆ.'),
  L('Water or ice falls from clouds.', 'बादलों से पानी या बर्फ गिरती है।', 'ಮೋಡಗಳಿಂದ ನೀರು ಅಥವಾ ಮಂಜು ಬೀಳುತ್ತದೆ.')
];
const verbQuestions = [
  ['I ___ ready.', 'am', 0], ['She ___ at school.', 'is', 1], ['They ___ friends.', 'are', 2],
  ['You ___ early.', 'are', 2], ['The tree ___ tall.', 'is', 1], ['I ___ a student.', 'am', 0]
];
const verbRules = [
  L('Use am with I.', 'I के साथ am लगाएं।', 'I ಜೊತೆ am ಬಳಸಿ.'),
  L('Use is with one person or thing, he, she or it.', 'एक व्यक्ति या वस्तु, he, she, it के साथ is लगाएं।', 'ಒಬ್ಬ ವ್ಯಕ್ತಿ ಅಥವಾ ಒಂದು ವಸ್ತು, he, she, it ಜೊತೆ is ಬಳಸಿ.'),
  L('Use are with you, we, they or plural subjects.', 'you, we, they या बहुवचन के साथ are लगाएं।', 'you, we, they ಅಥವಾ ಬಹುವಚನದ ಜೊತೆ are ಬಳಸಿ.')
];

export const lessons = [
  topic('k12-fractions', 'fractions', L('Fractions and Equal Sharing', 'भिन्न और समान बाँट', 'ಭಿನ್ನರಾಶಿಗಳು ಮತ್ತು ಸಮಾನ ಹಂಚಿಕೆ'), [
    section(L('Equal parts', 'समान भाग', 'ಸಮಾನ ಭಾಗಗಳು'), L('A fraction describes equal parts of a whole. The denominator counts all equal parts. The numerator counts the parts taken.', 'भिन्न एक पूरे के समान भाग दिखाती है। हर सभी समान भागों की संख्या है। अंश लिए गए भागों की संख्या है।', 'ಭಿನ್ನರಾಶಿ ಒಂದು ಪೂರ್ಣದ ಸಮಾನ ಭಾಗಗಳನ್ನು ಸೂಚಿಸುತ್ತದೆ. ಛೇದವು ಎಲ್ಲ ಸಮಾನ ಭಾಗಗಳ ಸಂಖ್ಯೆಯನ್ನು, ಅಂಶವು ತೆಗೆದುಕೊಂಡ ಭಾಗಗಳ ಸಂಖ್ಯೆಯನ್ನು ತಿಳಿಸುತ್ತದೆ.')),
    section(L('Equivalent fractions', 'तुल्य भिन्न', 'ಸಮಾನ ಮೌಲ್ಯದ ಭಿನ್ನರಾಶಿಗಳು'), L('Multiply the numerator and denominator by the same nonzero number. For example, 1/2 = 2/4.', 'अंश और हर को एक ही शून्येतर संख्या से गुणा करें। जैसे 1/2 = 2/4।', 'ಅಂಶ ಮತ್ತು ಛೇದ ಎರಡನ್ನೂ ಒಂದೇ ಶೂನ್ಯವಲ್ಲದ ಸಂಖ್ಯೆಯಿಂದ ಗುಣಿಸಿ. ಉದಾಹರಣೆಗೆ 1/2 = 2/4.')),
    section(L('Add fractions', 'भिन्न जोड़ना', 'ಭಿನ್ನರಾಶಿಗಳ ಸಂಕಲನ'), L('When denominators match, add the numerators and keep the denominator. For different denominators, first find a common denominator.', 'हर समान हों तो अंश जोड़ें और हर वही रखें। अलग हर हों तो पहले समान हर बनाएं।', 'ಛೇದಗಳು ಒಂದೇ ಆಗಿದ್ದರೆ ಅಂಶಗಳನ್ನು ಕೂಡಿ, ಛೇದವನ್ನು ಹಾಗೆಯೇ ಇರಿಸಿ. ಬೇರೆ ಛೇದಗಳಿದ್ದರೆ ಮೊದಲು ಸಮಾನ ಛೇದ ಕಂಡುಹಿಡಿಯಿರಿ.'))
  ], [addFractions(1, 2, 4), addFractions(1, 1, 3), addFractions(2, 3, 6),
    addFractions(1, 2, 5), addFractions(2, 1, 7), addFractions(3, 2, 8)]),
  topic('k12-shop-math', 'shop-math', L('Money at the Village Shop', 'गाँव की दुकान पर पैसे', 'ಗ್ರಾಮದ ಅಂಗಡಿಯಲ್ಲಿ ಹಣ'), [
    section(L('Unit price', 'एक वस्तु की कीमत', 'ಒಂದು ವಸ್ತುವಿನ ಬೆಲೆ'), L('The unit price is the price of one item. Multiply it by the number of identical items to find their cost.', 'एक वस्तु की कीमत उसका इकाई मूल्य है। समान वस्तुओं की संख्या से गुणा करके कुल कीमत निकालें।', 'ಒಂದು ವಸ್ತುವಿನ ಬೆಲೆ ಅದರ ಏಕಮಾನ ಬೆಲೆ. ಒಂದೇ ರೀತಿಯ ವಸ್ತುಗಳ ಸಂಖ್ಯೆಯಿಂದ ಗುಣಿಸಿ ಒಟ್ಟು ಬೆಲೆ ಕಂಡುಹಿಡಿಯಿರಿ.')),
    section(L('Total', 'कुल कीमत', 'ಒಟ್ಟು ಬೆಲೆ'), L('Add the costs of different items. A 12-rupee notebook and a 5-rupee pencil cost 17 rupees together.', 'अलग वस्तुओं की कीमतें जोड़ें। 12 रुपये की कॉपी और 5 रुपये की पेंसिल की कुल कीमत 17 रुपये है।', 'ಬೇರೆ ವಸ್ತುಗಳ ಬೆಲೆಗಳನ್ನು ಕೂಡಿ. 12 ರೂಪಾಯಿಯ ಪುಸ್ತಕ ಮತ್ತು 5 ರೂಪಾಯಿಯ ಪೆನ್ಸಿಲ್ ಒಟ್ಟು 17 ರೂಪಾಯಿ.')),
    section(L('Change', 'वापसी के पैसे', 'ಚಿಲ್ಲರೆ'), L('Subtract the total cost from the amount paid to find the change.', 'वापस मिलने वाले पैसे निकालने के लिए दिए गए पैसों में से कुल कीमत घटाएं।', 'ಚಿಲ್ಲರೆ ಕಂಡುಹಿಡಿಯಲು ಕೊಟ್ಟ ಹಣದಿಂದ ಒಟ್ಟು ಬೆಲೆಯನ್ನು ಕಳೆಯಿರಿ.'))
  ], [[2, 5, 20], [3, 4, 20], [2, 12, 30], [4, 5, 25], [3, 8, 30], [2, 9, 25]].map(x => money(...x))),
  topic('k12-geometry-measure', 'field-geometry', L('Field Area and Fencing', 'खेत का क्षेत्रफल और बाड़', 'ಹೊಲದ ವಿಸ್ತೀರ್ಣ ಮತ್ತು ಬೇಲಿ'), [
    section(L('Measure', 'माप', 'ಅಳತೆ'), L('A rectangle has equal opposite sides. Measure length and width in the same unit.', 'आयत की आमने-सामने की भुजाएं बराबर होती हैं। लंबाई और चौड़ाई एक ही इकाई में मापें।', 'ಆಯತದ ಎದುರು ಬದಿಗಳು ಸಮವಾಗಿರುತ್ತವೆ. ಉದ್ದ ಮತ್ತು ಅಗಲವನ್ನು ಒಂದೇ ಘಟಕದಲ್ಲಿ ಅಳೆಯಿರಿ.')),
    section(L('Perimeter', 'परिमाप', 'ಸುತ್ತಳತೆ'), L('Perimeter is the distance around the edge. For a rectangle it is 2 × (length + width).', 'परिमाप किनारे की कुल दूरी है। आयत का परिमाप 2 × (लंबाई + चौड़ाई) है।', 'ಸುತ್ತಳತೆ ಅಂಚಿನ ಒಟ್ಟು ಉದ್ದ. ಆಯತಕ್ಕೆ ಅದು 2 × (ಉದ್ದ + ಅಗಲ).')),
    section(L('Area', 'क्षेत्रफल', 'ವಿಸ್ತೀರ್ಣ'), L('Area measures the surface inside. Multiply length by width and use square units.', 'क्षेत्रफल अंदर की सतह का माप है। लंबाई को चौड़ाई से गुणा करें और वर्ग इकाई लिखें।', 'ವಿಸ್ತೀರ್ಣ ಒಳಗಿನ ಮೇಲ್ಮೈಯ ಅಳತೆ. ಉದ್ದ ಮತ್ತು ಅಗಲವನ್ನು ಗುಣಿಸಿ ಚದರ ಘಟಕದಲ್ಲಿ ಬರೆಯಿರಿ.'))
  ], [[8, 5, true], [6, 4, false], [7, 3, true], [9, 2, false], [5, 3, true], [10, 4, false]].map(x => measure(...x))),
  topic('k12-water-cycle', 'water-cycle', L('The Water Cycle', 'जल चक्र', 'ಜಲಚಕ್ರ'), [
    section(waterTerms[0], waterRules[0]), section(waterTerms[1], waterRules[1]),
    section(waterTerms[2], L('Rain or ice falls from clouds. Water can collect in rivers and lakes or soak into the ground.', 'बादलों से बारिश या बर्फ गिरती है। पानी नदियों और तालाबों में जमा हो सकता है या जमीन में समा सकता है।', 'ಮೋಡಗಳಿಂದ ಮಳೆ ಅಥವಾ ಮಂಜು ಬೀಳುತ್ತದೆ. ನೀರು ನದಿ ಮತ್ತು ಕೆರೆಗಳಲ್ಲಿ ಸೇರುತ್ತದೆ ಅಥವಾ ನೆಲದೊಳಗೆ ಇಂಗುತ್ತದೆ.'))
  ], waterQuestions.map(([prompt, answer]) => q(prompt, waterTerms, answer,
    L('Think about how water changes or moves.', 'सोचें कि पानी कैसे बदलता या चलता है।', 'ನೀರು ಹೇಗೆ ಬದಲಾಗುತ್ತದೆ ಅಥವಾ ಚಲಿಸುತ್ತದೆ ಎಂದು ಯೋಚಿಸಿ.'),
    waterRules[answer]))),
  topic('k12-english-daily', 'english-agreement', L('Everyday English with Is, Am and Are', 'अंग्रेज़ी में Is, Am और Are', 'ಇಂಗ್ಲಿಷಿನಲ್ಲಿ Is, Am ಮತ್ತು Are'), [
    section(L('Find the subject', 'कर्ता पहचानें', 'ಕರ್ತೃ ಗುರುತಿಸಿ'), L('The subject tells who or what the sentence is about. In “The child is ready”, the subject is “The child”.', 'कर्ता बताता है कि वाक्य किसके बारे में है। “The child is ready” में “The child” कर्ता है।', 'ವಾಕ್ಯ ಯಾರ ಅಥವಾ ಯಾವುದರ ಬಗ್ಗೆ ಇದೆ ಎಂದು ಕರ್ತೃ ತಿಳಿಸುತ್ತದೆ. “The child is ready” ನಲ್ಲಿ “The child” ಕರ್ತೃ.')),
    section(L('Choose the verb', 'क्रिया चुनें', 'ಕ್ರಿಯಾಪದ ಆರಿಸಿ'), L('Use am with I, is with one person or thing, and are with you, we, they or plural subjects.', 'I के साथ am, एक व्यक्ति या वस्तु के साथ is और you, we, they या बहुवचन के साथ are लगाएं।', 'I ಜೊತೆ am, ಒಬ್ಬ ವ್ಯಕ್ತಿ ಅಥವಾ ಒಂದು ವಸ್ತುವಿನ ಜೊತೆ is, you, we, they ಅಥವಾ ಬಹುವಚನದ ಜೊತೆ are ಬಳಸಿ.')),
    section(L('Examples', 'उदाहरण', 'ಉದಾಹರಣೆಗಳು'), L('I am ready. The child is ready. The children are ready.', 'I am ready. The child is ready. The children are ready.', 'I am ready. The child is ready. The children are ready.'))
  ], verbQuestions.map(([sentence, word, rule]) => q(
    L('Fill in the blank: ' + sentence, 'खाली जगह भरें: ' + sentence, 'ಖಾಲಿ ಜಾಗ ತುಂಬಿ: ' + sentence),
    ['am', 'is', 'are'], rule, verbRules[rule], sentence.replace('___', word)) ))
];

const plantParts = [
  L('Root', 'जड़', 'ಬೇರು'), L('Stem', 'तना', 'ಕಾಂಡ'),
  L('Leaf', 'पत्ती', 'ಎಲೆ'), L('Flower', 'फूल', 'ಹೂವು')
];
const plantRules = [
  L('Roots anchor the plant and absorb water and minerals.', 'जड़ें पौधे को टिकाती हैं और पानी व खनिज सोखती हैं।', 'ಬೇರುಗಳು ಸಸ್ಯವನ್ನು ಹಿಡಿದಿಡುತ್ತವೆ ಮತ್ತು ನೀರು ಹಾಗೂ ಖನಿಜಗಳನ್ನು ಹೀರಿಕೊಳ್ಳುತ್ತವೆ.'),
  L('The stem supports the plant and carries water to the leaves.', 'तना पौधे को सहारा देता है और पत्तियों तक पानी पहुँचाता है।', 'ಕಾಂಡವು ಸಸ್ಯಕ್ಕೆ ಆಧಾರ ನೀಡಿ ಎಲೆಗಳಿಗೆ ನೀರನ್ನು ಸಾಗಿಸುತ್ತದೆ.'),
  L('Leaves use sunlight to make food.', 'पत्तियाँ सूर्य के प्रकाश से भोजन बनाती हैं।', 'ಎಲೆಗಳು ಸೂರ್ಯನ ಬೆಳಕಿನಿಂದ ಆಹಾರ ತಯಾರಿಸುತ್ತವೆ.'),
  L('Flowers help flowering plants produce seeds.', 'फूल वाले पौधों में फूल बीज बनाने में मदद करते हैं।', 'ಹೂಬಿಡುವ ಸಸ್ಯಗಳಲ್ಲಿ ಹೂವುಗಳು ಬೀಜ ಉತ್ಪಾದನೆಗೆ ಸಹಾಯ ಮಾಡುತ್ತವೆ.')
];
const plantPrompts = [
  [L('Which part absorbs water from soil?', 'कौन सा भाग मिट्टी से पानी सोखता है?', 'ಯಾವ ಭಾಗ ಮಣ್ಣಿನಿಂದ ನೀರನ್ನು ಹೀರಿಕೊಳ್ಳುತ್ತದೆ?'), 0],
  [L('Which part carries water to leaves?', 'कौन सा भाग पत्तियों तक पानी पहुँचाता है?', 'ಯಾವ ಭಾಗ ಎಲೆಗಳಿಗೆ ನೀರನ್ನು ಸಾಗಿಸುತ್ತದೆ?'), 1],
  [L('Which part uses sunlight to make food?', 'कौन सा भाग धूप से भोजन बनाता है?', 'ಯಾವ ಭಾಗ ಸೂರ್ಯನ ಬೆಳಕಿನಿಂದ ಆಹಾರ ತಯಾರಿಸುತ್ತದೆ?'), 2],
  [L('Which part helps a flowering plant make seeds?', 'कौन सा भाग बीज बनाने में मदद करता है?', 'ಬೀಜ ಉತ್ಪಾದನೆಗೆ ಯಾವ ಭಾಗ ಸಹಾಯ ಮಾಡುತ್ತದೆ?'), 3],
  [L('Which part anchors a plant in the soil?', 'कौन सा भाग पौधे को मिट्टी में टिकाता है?', 'ಯಾವ ಭಾಗ ಸಸ್ಯವನ್ನು ಮಣ್ಣಿನಲ್ಲಿ ಹಿಡಿದಿಡುತ್ತದೆ?'), 0],
  [L('Which part supports the leaves upright?', 'कौन सा भाग पत्तियों को ऊपर सहारा देता है?', 'ಎಲೆಗಳಿಗೆ ನೇರವಾಗಿ ನಿಲ್ಲಲು ಯಾವ ಭಾಗ ಆಧಾರ ನೀಡುತ್ತದೆ?'), 1]
];
lessons.push(Object.assign(topic('k12-plant-parts', 'plant-parts',
  L('Parts of a Plant', 'पौधे के भाग', 'ಸಸ್ಯದ ಭಾಗಗಳು'), [
    section(plantParts[0], plantRules[0]), section(plantParts[1], plantRules[1]),
    section(plantParts[2], plantRules[2]), section(plantParts[3], plantRules[3])
  ], plantPrompts.map(([prompt, answer]) => q(prompt, plantParts, answer,
    L('Think about each plant part’s job.', 'पौधे के हर भाग के काम पर सोचें।', 'ಸಸ್ಯದ ಪ್ರತಿಯೊಂದು ಭಾಗದ ಕೆಲಸವನ್ನು ಯೋಚಿಸಿ.'), plantRules[answer]))),
  { grade: 4, subjectKey: 'science' }));

const ratioQuestion = (a, b, factor) => q(
  L(`Simplify the ratio ${a * factor}:${b * factor}.`, `अनुपात ${a * factor}:${b * factor} को सरल करें।`, `${a * factor}:${b * factor} ಅನುಪಾತವನ್ನು ಸರಳಗೊಳಿಸಿ.`),
  [`${a}:${b}`, `${a + 1}:${b}`, `${a}:${b + 1}`], 0,
  L('Divide both numbers by their common factor.', 'दोनों संख्याओं को समान गुणनखंड से भाग दें।', 'ಎರಡೂ ಸಂಖ್ಯೆಗಳನ್ನು ಸಾಮಾನ್ಯ ಅಪವರ್ತನದಿಂದ ಭಾಗಿಸಿ.'),
  `${a * factor} ÷ ${factor} : ${b * factor} ÷ ${factor} = ${a}:${b}`);
lessons.push(Object.assign(topic('k12-ratios', 'ratios',
  L('Understanding Ratios', 'अनुपात समझें', 'ಅನುಪಾತಗಳನ್ನು ಅರ್ಥಮಾಡಿಕೊಳ್ಳಿ'), [
    section(L('Compare quantities', 'मात्राओं की तुलना', 'ಪ್ರಮಾಣಗಳ ಹೋಲಿಕೆ'),
      L('A ratio compares two quantities in order. Two red and three blue beads give a red-to-blue ratio of 2:3.', 'अनुपात दो मात्राओं की क्रम से तुलना करता है। दो लाल और तीन नीले मोतियों का लाल से नीला अनुपात 2:3 है।', 'ಅನುಪಾತವು ಎರಡು ಪ್ರಮಾಣಗಳನ್ನು ಕ್ರಮವಾಗಿ ಹೋಲಿಸುತ್ತದೆ. ಎರಡು ಕೆಂಪು ಮತ್ತು ಮೂರು ನೀಲಿ ಮಣಿಗಳ ಕೆಂಪು-ನೀಲಿ ಅನುಪಾತ 2:3.')),
    section(L('Simplify', 'सरल करें', 'ಸರಳಗೊಳಿಸಿ'),
      L('Divide both terms by the same nonzero common factor. The ratios 4:6 and 2:3 are equivalent.', 'दोनों पदों को एक ही गैर-शून्य समान गुणनखंड से भाग दें। 4:6 और 2:3 बराबर अनुपात हैं।', 'ಎರಡೂ ಪದಗಳನ್ನು ಒಂದೇ ಶೂನ್ಯವಲ್ಲದ ಸಾಮಾನ್ಯ ಅಪವರ್ತನದಿಂದ ಭಾಗಿಸಿ. 4:6 ಮತ್ತು 2:3 ಸಮಾನ ಅನುಪಾತಗಳು.')),
    section(L('Check the order', 'क्रम जाँचें', 'ಕ್ರಮ ಪರಿಶೀಲಿಸಿ'),
      L('The order matters. If red to blue is 2:3, blue to red is 3:2.', 'क्रम महत्वपूर्ण है। लाल से नीला 2:3 है तो नीला से लाल 3:2 है।', 'ಕ್ರಮ ಮುಖ್ಯ. ಕೆಂಪು-ನೀಲಿ 2:3 ಆದರೆ ನೀಲಿ-ಕೆಂಪು 3:2.'))
  ], [[1, 2, 2], [2, 3, 2], [3, 4, 3], [2, 5, 4], [3, 5, 2], [4, 7, 3]].map(x => ratioQuestion(...x))),
  { grade: 6, subjectKey: 'math' }));

const percentQuestion = (p, n) => {
  const answer = p * n / 100;
  return q(L(`Find ${p}% of ${n}.`, `${n} का ${p}% निकालें।`, `${n} ರ ${p}% ಎಷ್ಟು?`),
    [String(answer + 5), String(answer), String(answer + 10)], 1,
    L('Multiply by the percent and divide by 100.', 'प्रतिशत से गुणा करें और 100 से भाग दें।', 'ಶೇಕಡಾವಾರಿನಿಂದ ಗುಣಿಸಿ 100 ರಿಂದ ಭಾಗಿಸಿ.'),
    `${p} × ${n} ÷ 100 = ${answer}`);
};
lessons.push(Object.assign(topic('k12-percentages', 'percentages',
  L('Percentages in Daily Life', 'दैनिक जीवन में प्रतिशत', 'ದೈನಂದಿನ ಜೀವನದಲ್ಲಿ ಶೇಕಡಾವಾರು'), [
    section(L('Per hundred', 'प्रति सौ', 'ಪ್ರತಿ ನೂರು'),
      L('Percent means per hundred. 25% means 25 out of 100, or one quarter.', 'प्रतिशत का अर्थ प्रति सौ है। 25% यानी 100 में 25 या एक चौथाई।', 'ಶೇಕಡಾ ಎಂದರೆ ಪ್ರತಿ ನೂರು. 25% ಎಂದರೆ 100 ರಲ್ಲಿ 25 ಅಥವಾ ನಾಲ್ಕನೇ ಒಂದು ಭಾಗ.')),
    section(L('Calculate', 'गणना', 'ಲೆಕ್ಕ ಮಾಡಿ'),
      L('To find 20% of 50, multiply 20 by 50 and divide by 100. The result is 10.', '50 का 20% निकालने के लिए 20 को 50 से गुणा करके 100 से भाग दें। उत्तर 10 है।', '50 ರ 20% ಕಂಡುಹಿಡಿಯಲು 20 ಅನ್ನು 50 ರಿಂದ ಗುಣಿಸಿ 100 ರಿಂದ ಭಾಗಿಸಿ. ಉತ್ತರ 10.')),
    section(L('Use in a shop', 'दुकान में उपयोग', 'ಅಂಗಡಿಯಲ್ಲಿ ಬಳಕೆ'),
      L('A 10% discount on 200 rupees is 20 rupees. The price after the discount is 180 rupees.', '200 रुपये पर 10% छूट 20 रुपये है। छूट के बाद कीमत 180 रुपये है।', '200 ರೂಪಾಯಿಯ ಮೇಲೆ 10% ರಿಯಾಯಿತಿ 20 ರೂಪಾಯಿ. ರಿಯಾಯಿತಿಯ ನಂತರ ಬೆಲೆ 180 ರೂಪಾಯಿ.'))
  ], [[10, 50], [25, 80], [20, 60], [50, 70], [15, 200], [30, 90]].map(x => percentQuestion(...x))),
  { grade: 7, subjectKey: 'math' }));
