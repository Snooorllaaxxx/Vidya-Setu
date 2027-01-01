import { nextReview, isReviewDue, refreshWeek, accuracy } from './learning.js';

(() => {
  'use strict';

  /* ---------------- I18N UI STRINGS ---------------- */
  const I18N = {
    en: {
      brandTag: 'Rural K–12 Micro-Learning',
      navMission: 'Mission',
      navStudent: 'Student App',
      navEducator: 'Educator View',
      tabHome: 'Home',
      tabLearn: 'Learn',
      tabQuiz: 'Quiz',
      tabPacks: 'Offline Packs',
      tabStats: 'Stats',
      online: 'Online',
      offline: 'Offline Mode',
      heroTitle: '3-minute lessons for rural K–12 kids—even on a shared phone without internet.',
      heroSub: 'VidyaSetu is built for bright sunlight, low-end phones, and first-generation learners: audio read-aloud cards, randomized math practice, multi-child profiles, and offline topic packs.',
      heroCtaStudent: 'Open Student App →',
      heroCtaEducator: 'Teacher & SMS Digest',
      weeklyLbl: 'Weekly Goal',
      freezeLbl: 'Freezes Left',
      xpLbl: 'Total XP',
      dueLbl: 'Reviews Due',
      listenBtn: '🔊 Listen (Audio)',
      stopAudioBtn: '⏹ Stop Audio',
      startQuiz: 'Start Adaptive Quiz →',
      hint1Btn: 'Step 1 Hint',
      hint2Btn: 'Rule / Formula Recap',
      explainBtn: 'Full Explanation',
      nextQ: 'Next Question →',
      finishQuiz: 'See Quiz Summary →',
      downloadPack: 'Download Pack',
      downloaded: 'Ready Offline',
      removePack: 'Remove',
      offlineBlocked: 'You are in Offline Mode. Download this pack while online to open it without internet.',
      educatorTitle: 'Educator & Village Mentor View',
      educatorSub: 'Zero-fatigue weekly WhatsApp/SMS class digest, topic weak-gap tracking, and bulk school ID whitelisting.',
      footerNote: 'High-contrast, offline-first micro-learning built for rural K–12 schools and shared family phones.'
    },
    hi: {
      brandTag: 'ग्रामीण K–12 सूक्ष्म शिक्षा',
      navMission: 'मिशन',
      navStudent: 'छात्र ऐप',
      navEducator: 'शिक्षक पोर्टल',
      tabHome: 'होम',
      tabLearn: 'सीखें',
      tabQuiz: 'क्विज़',
      tabPacks: 'ऑफ़लाइन पैक',
      tabStats: 'प्रगति',
      online: 'ऑनलाइन',
      offline: 'ऑफ़लाइन मोड',
      heroTitle: 'ग्रामीण बच्चों के लिए 3-मिनट के पाठ—बिना इंटरनेट और साझा फोन पर भी।',
      heroSub: 'विद्यासेतु तेज़ धूप, कमज़ोर फोन और पहली पीढ़ी के छात्रों के लिए बना है: ऑडियो पाठ, नए गणित अभ्यास प्रश्न, भाई-बहनों के अलग प्रोफ़ाइल और ऑफ़लाइन पैक।',
      heroCtaStudent: 'छात्र ऐप खोलें →',
      heroCtaEducator: 'शिक्षक व SMS सारांश',
      weeklyLbl: 'साप्ताहिक लक्ष्य',
      freezeLbl: 'फ़्रीज़ शेष',
      xpLbl: 'कुल XP',
      dueLbl: 'दोहराव बाकी',
      listenBtn: '🔊 सुनें (ऑडियो)',
      stopAudioBtn: '⏹ ऑडियो रोकें',
      startQuiz: 'एडेप्टिव क्विज़ शुरू करें →',
      hint1Btn: 'चरण 1 संकेत',
      hint2Btn: 'नियम / सूत्र दोहराएँ',
      explainBtn: 'पूरी व्याख्या',
      nextQ: 'अगला प्रश्न →',
      finishQuiz: 'परिणाम देखें →',
      downloadPack: 'पैक डाउनलोड करें',
      downloaded: 'ऑफ़लाइन तैयार',
      removePack: 'हटाएँ',
      offlineBlocked: 'आप ऑफ़लाइन मोड में हैं। इंटरनेट बिना खोलने के लिए ऑनलाइन रहते हुए यह पैक डाउनलोड करें।',
      educatorTitle: 'शिक्षक एवं ग्राम मेंटर दृश्य',
      educatorSub: 'साप्ताहिक WhatsApp/SMS कक्षा सारांश, कमज़ोर विषय विश्लेषण और थोक स्कूल ID सत्यापन।',
      footerNote: 'ग्रामीण K–12 स्कूलों और साझा पारिवारिक फोन के लिए उच्च-कॉन्ट्रास्ट ऑफ़लाइन शिक्षण।'
    },
    kn: {
      brandTag: 'ಗ್ರಾಮೀಣ K–12 ಕಲಿಕೆ',
      navMission: 'ಧ್ಯೇಯ',
      navStudent: 'ವಿದ್ಯಾರ್ಥಿ ಆ್ಯಪ್',
      navEducator: 'ಶಿಕ್ಷಕರ ವೀಕ್ಷಣೆ',
      tabHome: 'ಮುಖಪುಟ',
      tabLearn: 'ಕಲಿಯಿರಿ',
      tabQuiz: 'ಕ್ವಿಜ್',
      tabPacks: 'ಆಫ್‌ಲೈನ್ ಪ್ಯಾಕ್',
      tabStats: 'ಪ್ರಗತಿ',
      online: 'ಆನ್‌ಲೈನ್',
      offline: 'ಆಫ್‌ಲೈನ್ ಮೋಡ್',
      heroTitle: 'ಗ್ರಾಮೀಣ K–12 ಮಕ್ಕಳಿಗೆ 3-ನಿಮಿಷದ ಪಾಠ—ಇಂಟರ್ನೆಟ್ ಇಲ್ಲದಿದ್ದರೂ, ಒಂದೇ ಫೋನ್‌ನಲ್ಲಿ.',
      heroSub: 'ವಿದ್ಯಾಸೇತು ಬಿಸಿಲು, ಸಾಮಾನ್ಯ ಫೋನ್ ಮತ್ತು ಮೊದಲ ತಲೆಮಾರಿನ ವಿದ್ಯಾರ್ಥಿಗಳಿಗಾಗಿ ನಿರ್ಮಿಸಲಾಗಿದೆ: ಆಡಿಯೋ ಪಾಠ, ಹೊಸ ಗಣಿತ ಅಭ್ಯಾಸ ಪ್ರಶ್ನೆಗಳು, ಮಕ್ಕಳ ಪ್ರತ್ಯೇಕ ಪ್ರೊಫೈಲ್ ಮತ್ತು ಆಫ್‌ಲೈನ್ ಪ್ಯಾಕ್‌ಗಳು.',
      heroCtaStudent: 'ವಿದ್ಯಾರ್ಥಿ ಆ್ಯಪ್ ತೆರೆಯಿರಿ →',
      heroCtaEducator: 'ಶಿಕ್ಷಕರ ಮತ್ತು SMS ಸಾರಾಂಶ',
      weeklyLbl: 'ವಾರದ ಗುರಿ',
      freezeLbl: 'ಫ್ರೀಜ್ ಉಳಿದಿದೆ',
      xpLbl: 'ಒಟ್ಟು XP',
      dueLbl: 'ಪುನರಾವರ್ತನೆ ಬಾಕಿ',
      listenBtn: '🔊 ಕೇಳಿ (ಆಡಿಯೋ)',
      stopAudioBtn: '⏹ ಆಡಿಯೋ ನಿಲ್ಲಿಸಿ',
      startQuiz: 'ಕ್ವಿಜ್ ಪ್ರಾರಂಭಿಸಿ →',
      hint1Btn: 'ಹಂತ 1 ಸುಳಿವು',
      hint2Btn: 'ನಿಯಮ / ಸೂತ್ರ',
      explainBtn: 'ಪೂರ್ಣ ವಿವರಣೆ',
      nextQ: 'ಮುಂದಿನ ಪ್ರಶ್ನೆ →',
      finishQuiz: 'ಕ್ವಿಜ್ ಸಾರಾಂಶ ನೋಡಿ →',
      downloadPack: 'ಪ್ಯಾಕ್ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ',
      downloaded: 'ಆಫ್‌ಲೈನ್ ಸಿದ್ಧ',
      removePack: 'ತೆಗೆದುಹಾಕಿ',
      offlineBlocked: 'ನೀವು ಆಫ್‌ಲೈನ್ ಮೋಡ್‌ನಲ್ಲಿದ್ದೀರಿ. ಇಂಟರ್ನೆಟ್ ಇಲ್ಲದೆ ತೆರೆಯಲು ಆನ್‌ಲೈನ್‌ನಲ್ಲಿ ಈ ಪ್ಯಾಕ್ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ.',
      educatorTitle: 'ಶಿಕ್ಷಕ ಮತ್ತು ಗ್ರಾಮ ಮಾರ್ಗದರ್ಶಕ ವೀಕ್ಷಣೆ',
      educatorSub: 'ವಾರದ WhatsApp/SMS ತರಗತಿ ಸಾರಾಂಶ, ದುರ್ಬಲ ವಿಷಯಗಳ ವಿಶ್ಲೇಷಣೆ ಮತ್ತು ಶಾಲಾ ID ಪರಿಶೀಲನೆ.',
      footerNote: 'ಗ್ರಾಮೀಣ K–12 ಶಾಲೆಗಳು ಮತ್ತು ಹಂಚಿಕೊಂಡ ಫೋನ್‌ಗಳಿಗಾಗಿ ಹೈ-ಕಾಂಟ್ರಾಸ್ಟ್ ಆಫ್‌ಲೈನ್ ಕಲಿಕೆ.'
    }
  };

  /* ---------------- RANDOMIZED QUESTION GENERATORS ---------------- */
  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function shuffleUnique(correct, wrongs) {
    const set = new Set([String(correct)]);
    for (const w of wrongs) {
      if (set.size < 4 && String(w) !== String(correct)) set.add(String(w));
    }
    for (const fallback of ['0', '1', '2', '3']) {
      if (set.size < 4) set.add(fallback);
    }
    const arr = Array.from(set);
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return { options: arr, answer: arr.indexOf(String(correct)) };
  }

  function genFractionQuestion(diff) {
    if (diff === 'easy') {
      const d = randInt(3, 8);
      const n = randInt(1, d - 1);
      const ans = `${n}/${d}`;
      const { options, answer } = shuffleUnique(ans, [`${d}/${n}`, `${n}/${d + 1}`, `${d - n}/${d}`, `1/${d}`]);
      return {
        generated: true,
        q: `A roti is cut into ${d} equal pieces. You eat ${n} piece${n > 1 ? 's' : ''}. What fraction did you eat?`,
        options, answer,
        hint1: `Put pieces eaten (${n}) on top, and total equal pieces (${d}) on the bottom.`,
        hint2: 'Fraction = Numerator (parts taken) / Denominator (total equal parts).',
        explain: `You took ${n} out of ${d} equal pieces, so the fraction is ${n}/${d}.`
      };
    }
    if (diff === 'medium') {
      const d = randInt(5, 9);
      const a = randInt(1, Math.floor(d / 2));
      const b = randInt(1, d - a - 1);
      const ans = `${a + b}/${d}`;
      const { options, answer } = shuffleUnique(ans, [`${a + b}/${d * 2}`, `${a}/${d}`, `${Math.max(1, a + b - 1)}/${d}`, `${b}/${d}`]);
      return {
        generated: true,
        q: `What is ${a}/${d} + ${b}/${d}?`,
        options, answer,
        hint1: `Both denominators are the same (${d}). Do not add the bottom numbers!`,
        hint2: 'Same denominator rule: (a/d) + (b/d) = (a + b) / d.',
        explain: `Keep the denominator ${d} and add the numerators: ${a} + ${b} = ${a + b}, giving ${a + b}/${d}.`
      };
    }
    const k = randInt(2, 4);
    const num = randInt(1, 2);
    const den = num === 1 ? randInt(2, 4) : 3;
    const ans = `${num * k}/${den * k}`;
    const { options, answer } = shuffleUnique(ans, [`${num * k}/${den}`, `${num}/${den * k}`, `${num + k}/${den + k}`, `${num * k + 1}/${den * k}`]);
    return {
      generated: true,
      q: `Which fraction is equivalent to ${num}/${den}?`,
      options, answer,
      hint1: `Multiply BOTH top and bottom of ${num}/${den} by the same number (like ${k}).`,
      hint2: 'Equivalent fractions keep the same ratio: (a × k) / (b × k).',
      explain: `Multiplying top and bottom by ${k}: (${num}×${k}) / (${den}×${k}) = ${num * k}/${den * k}.`
    };
  }

  function genShopMathQuestion(diff) {
    if (diff === 'easy') {
      const a = randInt(12, 35);
      const b = randInt(10, 25);
      const sum = a + b;
      const { options, answer } = shuffleUnique(`₹${sum}`, [`₹${sum + 5}`, `₹${sum - 5}`, `₹${sum + 10}`, `₹${Math.abs(a - b)}`]);
      return {
        generated: true,
        q: `At the village shop, a notebook costs ₹${a} and a pen costs ₹${b}. What is the total bill?`,
        options, answer,
        hint1: `Add the tens first, then add the ones: ${a} + ${b}.`,
        hint2: 'Total Bill = Cost of Item 1 + Cost of Item 2.',
        explain: `₹${a} + ₹${b} = ₹${sum}.`
      };
    }
    if (diff === 'medium') {
      const note = [50, 100][randInt(0, 1)];
      const bill = note === 50 ? randInt(18, 42) : randInt(35, 84);
      const change = note - bill;
      const { options, answer } = shuffleUnique(`₹${change}`, [`₹${change + 10}`, `₹${Math.max(1, change - 5)}`, `₹${change + 5}`, `₹${bill}`]);
      return {
        generated: true,
        q: `Your grocery bill is ₹${bill}. You pay with a ₹${note} note. How much change should you get back?`,
        options, answer,
        hint1: `Count up from ₹${bill} to ₹${note}.`,
        hint2: 'Change = Money Paid − Total Bill.',
        explain: `₹${note} − ₹${bill} = ₹${change} change.`
      };
    }
    const pricePerKg = [20, 30, 40, 60][randInt(0, 3)];
    const qty = randInt(2, 4);
    const total = pricePerKg * qty + pricePerKg / 2;
    const { options, answer } = shuffleUnique(`₹${total}`, [`₹${pricePerKg * qty}`, `₹${total + 10}`, `₹${total - 10}`, `₹${pricePerKg * (qty + 1)}`]);
    return {
      generated: true,
      q: `Tomatoes cost ₹${pricePerKg} per kg. How much do ${qty}.5 kg of tomatoes cost?`,
      options, answer,
      hint1: `Find the cost of ${qty} kg first, then add the cost of half a kg (₹${pricePerKg / 2}).`,
      hint2: 'Total = (Price × Whole kg) + (Price ÷ 2).',
      explain: `${qty} kg costs ₹${pricePerKg * qty}. Half a kg costs ₹${pricePerKg / 2}. Total = ₹${total}.`
    };
  }

  /* ---------------- RURAL K-12 CURRICULUM ---------------- */
  const TOPICS = [
    {
      id: 'k12-fractions',
      subjectKey: 'math',
      subject: { en: 'Mathematics', hi: 'गणित', kn: 'ಗಣಿತ' },
      title: { en: 'Fractions & Equal Sharing', hi: 'भिन्न और समान बाँट', kn: 'ಭಿನ್ನರಾಶಿಗಳು ಮತ್ತು ಸಮಾನ ಹಂಚಿಕೆ' },
      grade: 'Grade 4–7',
      minutes: 3,
      sizeKb: 165,
      defaultDownloaded: true,
      hasGenerator: true,
      boardActivity: 'Fold one paper sheet into 4 equal parts with the class and shade 1/4, 2/4, and 3/4 together.',
      keyRule: {
        en: 'Key Rule: Numerator = parts taken · Denominator = total equal parts',
        hi: 'मुख्य नियम: अंश = लिए गए भाग · हर = कुल समान भाग',
        kn: 'ಮುಖ್ಯ ನಿಯಮ: ಅಂಶ = ತೆಗೆದುಕೊಂಡ ಭಾಗಗಳು · ಛೇದ = ಒಟ್ಟು ಸಮಾನ ಭಾಗಗಳು'
      },
      summary: {
        en: 'A fraction shows equal pieces of one whole—like sharing a roti among friends. When bottom numbers match, add only the top numbers.',
        hi: 'भिन्न एक पूरे के बराबर भागों को दर्शाता है—जैसे एक रोटी को दोस्तों में बाँटना। हर समान हो तो केवल अंश जोड़ें।',
        kn: 'ಭಿನ್ನರಾಶಿ ಎಂದರೆ ಒಂದು ಪೂರ್ಣ ವಸ್ತುವಿನ ಸಮಾನ ಭಾಗಗಳು—ರೊಟ್ಟಿಯನ್ನು ಸ್ನೇಹಿತರಲ್ಲಿ ಸಮಾನವಾಗಿ ಹಂಚಿದಂತೆ. ಛೇದ ಸಮವಾಗಿದ್ದರೆ ಅಂಶ ಮಾತ್ರ ಕೂಡಿ.'
      },
      svg: `<svg viewBox="0 0 420 135" width="420" height="135" role="img" aria-label="Fraction circle showing 3 of 4 shaded parts">
        <rect x="0" y="0" width="420" height="135" fill="#FAF9F5"/>
        <circle cx="85" cy="66" r="46" fill="#FFFFFF" stroke="#1B221E" stroke-width="2.5"/>
        <path d="M85,66 L85,20 A46,46 0 1,1 39,66 Z" fill="#0B4F3A" stroke="#1B221E" stroke-width="2"/>
        <line x1="85" y1="20" x2="85" y2="112" stroke="#1B221E" stroke-width="2"/>
        <line x1="39" y1="66" x2="131" y2="66" stroke="#1B221E" stroke-width="2"/>
        <text x="85" y="128" text-anchor="middle" font-size="13" font-weight="800" fill="#111312">3 / 4 shaded</text>
        <g transform="translate(175,36)">
          <rect x="0" y="0" width="55" height="42" fill="#0B4F3A" stroke="#1B221E" stroke-width="2"/>
          <rect x="55" y="0" width="55" height="42" fill="#0B4F3A" stroke="#1B221E" stroke-width="2"/>
          <rect x="110" y="0" width="55" height="42" fill="#9A3412" stroke="#1B221E" stroke-width="2"/>
          <rect x="165" y="0" width="55" height="42" fill="#FFFFFF" stroke="#1B221E" stroke-width="2"/>
          <text x="110" y="66" text-anchor="middle" font-size="13" font-weight="800" fill="#111312">2/4 + 1/4 = 3/4</text>
        </g>
      </svg>`,
      glossary: [
        { term: 'Numerator', hi: 'अंश (Ansh)', kn: 'ಅಂಶ (Amsha)', def: 'The top number showing how many equal parts you have.' },
        { term: 'Denominator', hi: 'हर (Har)', kn: 'ಛೇದ (Cheda)', def: 'The bottom number showing total equal parts in one whole.' },
        { term: 'Equivalent', hi: 'तुल्य (Tulya)', kn: 'ಸಮಾನ (Samaana)', def: 'Fractions showing the same amount, like 1/2 and 2/4.' }
      ],
      generateQuestion: genFractionQuestion
    },
    {
      id: 'k12-shop-math',
      subjectKey: 'math',
      subject: { en: 'Mathematics', hi: 'गणित', kn: 'ಗಣಿತ' },
      title: { en: 'Money & Village Shop Math', hi: 'पैसे और दुकान का हिसाब', kn: 'ಹಣ ಮತ್ತು ಅಂಗಡಿ ಲೆಕ್ಕ' },
      grade: 'Grade 3–6',
      minutes: 3,
      sizeKb: 150,
      defaultDownloaded: true,
      hasGenerator: true,
      boardActivity: 'Run a 5-minute mock shop at the board: one student buys 2 items with a ₹100 note and the class checks the change.',
      keyRule: {
        en: 'Key Rule: Change = Money Paid − Total Bill · Half kg = Price ÷ 2',
        hi: 'मुख्य नियम: बाकी पैसे = दिए गए पैसे − कुल बिल · आधा किलो = दाम ÷ 2',
        kn: 'ಮುಖ್ಯ ನಿಯಮ: ಉಳಿಕೆ ಹಣ = ಕೊಟ್ಟ ಹಣ − ಒಟ್ಟು ಬಿಲ್ · ಅರ್ಧ ಕೆಜಿ = ಬೆಲೆ ÷ 2'
      },
      summary: {
        en: 'Quick mental math helps you check bills at the market or kirana shop. Break numbers into tens and ones to add or find change fast.',
        hi: 'तेज़ मानसिक गणित से आप बाजार और किराना दुकान पर अपना बिल आसानी से जांच सकते हैं।',
        kn: 'ಮನಸ್ಸಿನಲ್ಲೇ ವೇಗವಾಗಿ ಲೆಕ್ಕ ಹಾಕುವುದರಿಂದ ಸಂತೆ ಮತ್ತು ಅಂಗಡಿಯಲ್ಲಿ ಬಿಲ್ ಮತ್ತು ಚಿಲ್ಲರೆ ಸರಿಯಾಗಿ ಪರಿಶೀಲಿಸಬಹುದು.'
      },
      svg: `<svg viewBox="0 0 420 120" width="420" height="120" role="img" aria-label="Shop bill example showing 100 rupees paid minus 64 rupees bill equals 36 rupees change">
        <rect x="0" y="0" width="420" height="120" fill="#FAF9F5"/>
        <rect x="18" y="24" width="108" height="72" rx="6" fill="#E6F4EE" stroke="#0B4F3A" stroke-width="2.5"/>
        <text x="72" y="54" text-anchor="middle" font-size="18" font-weight="800" fill="#0B4F3A">₹100</text>
        <text x="72" y="76" text-anchor="middle" font-size="11" font-weight="700" fill="#111312">Note Paid</text>
        <text x="142" y="66" text-anchor="middle" font-size="22" font-weight="800" fill="#111312">−</text>
        <rect x="158" y="24" width="108" height="72" rx="6" fill="#FFF1E6" stroke="#9A3412" stroke-width="2.5"/>
        <text x="212" y="54" text-anchor="middle" font-size="18" font-weight="800" fill="#9A3412">₹64</text>
        <text x="212" y="76" text-anchor="middle" font-size="11" font-weight="700" fill="#111312">Shop Bill</text>
        <text x="282" y="66" text-anchor="middle" font-size="22" font-weight="800" fill="#111312">=</text>
        <rect x="298" y="24" width="104" height="72" rx="6" fill="#FFFFFF" stroke="#1B221E" stroke-width="2.5"/>
        <text x="350" y="54" text-anchor="middle" font-size="18" font-weight="800" fill="#111312">₹36</text>
        <text x="350" y="76" text-anchor="middle" font-size="11" font-weight="700" fill="#3A423E">Change Back</text>
      </svg>`,
      glossary: [
        { term: 'Change', hi: 'बाकी पैसे / छुट्टा', kn: 'ಚಿಲ್ಲರೆ / ಉಳಿಕೆ', def: 'The money returned to you when you pay more than the bill.' },
        { term: 'Per kg', hi: 'प्रति किलोग्राम', kn: 'ಪ್ರತಿ ಕೆಜಿಗೆ', def: 'The price for one kilogram of an item.' }
      ],
      generateQuestion: genShopMathQuestion
    },
    {
      id: 'k12-water-cycle',
      subjectKey: 'science',
      subject: { en: 'Science', hi: 'विज्ञान', kn: 'ವಿಜ್ಞಾನ' },
      title: { en: 'The Water Cycle', hi: 'जल चक्र', kn: 'ಜಲಚಕ್ರ' },
      grade: 'Grade 5–8',
      minutes: 3,
      sizeKb: 195,
      defaultDownloaded: true,
      hasGenerator: false,
      boardActivity: 'Ask students where wet clothes water goes in the sun, and draw the 3-arrow cycle (Pond → Cloud → Rain) on the board.',
      keyRule: {
        en: 'Key Cycle: Evaporation (Heat) → Condensation (Clouds) → Precipitation (Rain)',
        hi: 'मुख्य चक्र: वाष्पीकरण (गर्मी) → संघनन (बादल) → वर्षण (बारिश)',
        kn: 'ಮುಖ್ಯ ಚಕ್ರ: ಆವಿಯಾಗುವಿಕೆ (ಶಾಖ) → ಸಾಂದ್ರೀಕರಣ (ಮೋಡ) → ಮಳೆ'
      },
      summary: {
        en: 'Sunlight warms rivers and ponds, turning water into vapor. As vapor rises and cools, it forms clouds and falls back as rain to refill borewells and farms.',
        hi: 'सूर्य की गर्मी से तालाबों का पानी भाप बनकर ऊपर उठता है, ठंडा होकर बादल बनाता है और बारिश बनकर धरती व बोरवेल भरता है।',
        kn: 'ಸೂರ್ಯನ ಶಾಖದಿಂದ ಕೆರೆಯ ನೀರು ಆವಿಯಾಗಿ ಮೇಲೇರಿ, ತಣ್ಣಗಾಗಿ ಮೋಡಗಳಾಗಿ ಮಳೆಯಾಗಿ ಬಿದ್ದು ಭೂಮಿ ಮತ್ತು ಬೋರ್‌ವೆಲ್ ತುಂಬಿಸುತ್ತದೆ.'
      },
      svg: `<svg viewBox="0 0 420 135" width="420" height="135" role="img" aria-label="Water cycle diagram: Sun, Evaporation, Condensation clouds, Rain">
        <rect x="0" y="0" width="420" height="135" fill="#FAF9F5"/>
        <circle cx="52" cy="34" r="19" fill="#9A3412" stroke="#1B221E" stroke-width="2"/>
        <text x="52" y="38" text-anchor="middle" font-size="10" font-weight="800" fill="#FFFFFF">SUN</text>
        <rect x="20" y="98" width="160" height="24" fill="#0B4F3A" stroke="#1B221E" stroke-width="2"/>
        <text x="100" y="114" text-anchor="middle" font-size="11" font-weight="800" fill="#FFFFFF">Pond / River</text>
        <path d="M95,92 L95,54" stroke="#9A3412" stroke-width="2.5" stroke-dasharray="4 3"/>
        <polygon points="95,46 90,56 100,56" fill="#9A3412"/>
        <text x="112" y="76" font-size="11" font-weight="800" fill="#9A3412">1. Evaporation</text>
        <rect x="210" y="18" width="165" height="36" rx="16" fill="#FFFFFF" stroke="#1B221E" stroke-width="2.5"/>
        <text x="292" y="40" text-anchor="middle" font-size="11" font-weight="800" fill="#111312">2. Condensation (Clouds)</text>
        <line x1="255" y1="60" x2="255" y2="88" stroke="#0B4F3A" stroke-width="2.5"/>
        <line x1="292" y1="60" x2="292" y2="88" stroke="#0B4F3A" stroke-width="2.5"/>
        <line x1="330" y1="60" x2="330" y2="88" stroke="#0B4F3A" stroke-width="2.5"/>
        <text x="292" y="106" text-anchor="middle" font-size="11" font-weight="800" fill="#0B4F3A">3. Precipitation (Rain)</text>
      </svg>`,
      glossary: [
        { term: 'Evaporation', hi: 'वाष्पीकरण', kn: 'ಆವಿಯಾಗುವಿಕೆ', def: 'Liquid water changing into invisible vapor because of heat.' },
        { term: 'Condensation', hi: 'संघनन', kn: 'ಸಾಂದ್ರೀಕರಣ', def: 'Cooling vapor turning into tiny water droplets to form clouds.' },
        { term: 'Precipitation', hi: 'वर्षण', kn: 'ಮಳೆ / ವರ್ಷಣ', def: 'Water falling from clouds to Earth as rain or hail.' }
      ],
      questions: {
        easy: [{ q: 'Which process turns pond water into vapor when heated by the sun?', options: ['Evaporation', 'Precipitation', 'Freezing', 'Collection'], answer: 0, hint1: 'Think about wet clothes drying under the afternoon sun.', hint2: 'Heat turns liquid → gas (vapor).', explain: 'Evaporation happens when sunlight warms water into vapor rising into the air.' }],
        medium: [{ q: 'What causes water vapor to form clouds high in the sky?', options: ['Heating up further', 'Cooling & condensation', 'Wind pushing soil', 'Lightning'], answer: 1, hint1: 'Is the air cooler or hotter high up in the sky?', hint2: 'Vapor cooling back into tiny droplets = Condensation.', explain: 'Warm vapor rises, cools down, and condenses into tiny droplets grouped as clouds.' }],
        hard: [{ q: 'How does rainwater help refill village borewells over time?', options: ['It evaporates instantly', 'It seeps into soil as groundwater', 'It stops condensation', 'It turns into salt'], answer: 1, hint1: 'Think about rain soaking into open farm soil.', hint2: 'Collection includes water soaking underground into aquifers.', explain: 'Rainwater seeps through soil and rock layers, replenishing underground water tables and borewells.' }]
      }
    },
    {
      id: 'k12-english-daily',
      subjectKey: 'english',
      subject: { en: 'English', hi: 'अंग्रेज़ी', kn: 'ಇಂಗ್ಲಿಷ್' },
      title: { en: 'Everyday English: Is / Am / Are', hi: 'रोज़मर्रा की अंग्रेज़ी: Is / Am / Are', kn: 'ದೈನಂದಿನ ಇಂಗ್ಲಿಷ್: Is / Am / Are' },
      grade: 'Grade 4–8',
      minutes: 2,
      sizeKb: 135,
      defaultDownloaded: false,
      hasGenerator: false,
      boardActivity: 'Have 3 students stand up and introduce themselves and their friends using "I am...", "She is...", and "We are...".',
      keyRule: {
        en: 'Key Rule: I → am · He / She / It → is · We / You / They → are',
        hi: 'मुख्य नियम: I → am · He / She / It → is · We / You / They → are',
        kn: 'ಮುಖ್ಯ ನಿಯಮ: I → am · He / She / It → is · We / You / They → are'
      },
      summary: {
        en: 'Use "am" only with I. Use "is" for one person or thing (He, She, It). Use "are" for You or more than one person (We, They).',
        hi: '"am" केवल I के साथ आता है। एक व्यक्ति या वस्तु के लिए "is" और एक से अधिक के लिए "are" लगाएँ।',
        kn: '"am" ಕೇವಲ I ಜೊತೆ ಬರುತ್ತದೆ. ಒಬ್ಬ ವ್ಯಕ್ತಿ ಅಥವಾ ವಸ್ತುವಿಗೆ "is" ಮತ್ತು ಒಂದಕ್ಕಿಂತ ಹೆಚ್ಚಿದ್ದರೆ "are" ಬಳಸಿ.'
      },
      svg: `<svg viewBox="0 0 420 115" width="420" height="115" role="img" aria-label="Grammar rule chart: I am, He She It is, We You They are">
        <rect x="0" y="0" width="420" height="115" fill="#FAF9F5"/>
        <rect x="14" y="18" width="120" height="78" rx="6" fill="#E6F4EE" stroke="#0B4F3A" stroke-width="2.5"/>
        <text x="74" y="48" text-anchor="middle" font-size="16" font-weight="800" fill="#0B4F3A">I → am</text>
        <text x="74" y="74" text-anchor="middle" font-size="11" font-weight="700" fill="#111312">"I am ready."</text>
        <rect x="150" y="18" width="120" height="78" rx="6" fill="#FFF1E6" stroke="#9A3412" stroke-width="2.5"/>
        <text x="210" y="48" text-anchor="middle" font-size="14" font-weight="800" fill="#9A3412">He / She / It → is</text>
        <text x="210" y="74" text-anchor="middle" font-size="11" font-weight="700" fill="#111312">"She is tall."</text>
        <rect x="286" y="18" width="120" height="78" rx="6" fill="#FFFFFF" stroke="#1B221E" stroke-width="2.5"/>
        <text x="346" y="48" text-anchor="middle" font-size="13" font-weight="800" fill="#111312">We / You / They → are</text>
        <text x="346" y="74" text-anchor="middle" font-size="11" font-weight="700" fill="#3A423E">"We are friends."</text>
      </svg>`,
      glossary: [
        { term: 'Singular', hi: 'एकवचन', kn: 'ಏಕವಚನ', def: 'Talking about just ONE person, animal, or thing.' },
        { term: 'Plural', hi: 'बहुवचन', kn: 'ಬಹುವಚನ', def: 'Talking about MORE than one person or thing.' }
      ],
      questions: {
        easy: [{ q: 'Choose the right word: "I ___ going to school."', options: ['am', 'is', 'are', 'be'], answer: 0, hint1: 'Check the first word of the sentence: "I".', hint2: 'With "I", always use "am".', explain: 'The correct sentence is "I am going to school."' }],
        medium: [{ q: 'Choose the right word: "Ravi and Meera ___ playing cricket."', options: ['am', 'is', 'are', 'was'], answer: 2, hint1: 'How many people are playing? One or two?', hint2: 'Two people = Plural ("They") → use "are".', explain: 'Because Ravi and Meera are two people (plural), use "are".' }],
        hard: [{ q: 'Which sentence is grammatically correct?', options: ['The bus are late.', 'She are my teacher.', 'They is happy.', 'The mango is sweet.'], answer: 3, hint1: 'Check if each subject is singular (1) or plural (2+).', hint2: 'One mango = singular → use "is".', explain: '"The mango" is singular, so "The mango is sweet." is correct.' }]
      }
    },
    {
      id: 'k12-digital-safety',
      subjectKey: 'digital',
      subject: { en: 'Digital Safety', hi: 'डिजिटल सुरक्षा', kn: 'ಡಿಜಿಟಲ್ ಸುರಕ್ಷತೆ' },
      title: { en: 'Safe Phones & OTP Rules', hi: 'सुरक्षित फोन और OTP नियम', kn: 'ಸುರಕ್ಷಿತ ಫೋನ್ ಮತ್ತು OTP ನಿಯಮಗಳು' },
      grade: 'Grade 6–10',
      minutes: 2,
      sizeKb: 140,
      defaultDownloaded: false,
      hasGenerator: false,
      boardActivity: 'Role-play a fake "scholarship caller" asking for an OTP and practice saying "No, I will not share my OTP" aloud.',
      keyRule: {
        en: 'Golden Rule: NEVER share your OTP, PIN, or password on any phone call.',
        hi: 'सुनहरा नियम: किसी भी कॉल या संदेश पर अपना OTP, PIN या पासवर्ड कभी साझा न करें।',
        kn: 'ಚಿನ್ನದ ನಿಯಮ: ಯಾವುದೇ ಕರೆ ಅಥವಾ ಸಂದೇಶದಲ್ಲಿ ನಿಮ್ಮ OTP, PIN ಅಥವಾ ಪಾಸ್‌ವರ್ಡ್ ಹಂಚಿಕೊಳ್ಳಬೇಡಿ.'
      },
      summary: {
        en: 'Banks, schools, and government offices never ask for your One-Time Password (OTP) on a call. Always pause and ask a parent or teacher before tapping unknown links.',
        hi: 'बैंक, स्कूल या सरकारी दफ्तर फोन पर कभी OTP नहीं मांगते। किसी अनजान लिंक पर क्लिक करने से पहले माता-पिता या शिक्षक से पूछें।',
        kn: 'ಬ್ಯಾಂಕ್, ಶಾಲೆ ಅಥವಾ ಸರ್ಕಾರಿ ಕಚೇರಿಗಳು ಕರೆ ಮಾಡಿ OTP ಕೇಳುವುದಿಲ್ಲ. ಅಪರಿಚಿತ ಲಿಂಕ್ ಒತ್ತುವ ಮೊದಲು ಪೋಷಕರು ಅಥವಾ ಶಿಕ್ಷಕರನ್ನು ಕೇಳಿ.'
      },
      svg: `<svg viewBox="0 0 420 115" width="420" height="115" role="img" aria-label="Three step safety shield: Pause, Protect OTP, Verify">
        <rect x="0" y="0" width="420" height="115" fill="#FAF9F5"/>
        <rect x="14" y="18" width="118" height="78" rx="6" fill="#FFFFFF" stroke="#1B221E" stroke-width="2"/>
        <text x="73" y="46" text-anchor="middle" font-size="13" font-weight="800" fill="#9A3412">1. PAUSE</text>
        <text x="73" y="66" text-anchor="middle" font-size="11" font-weight="700" fill="#3A423E">Urgent call or</text>
        <text x="73" y="81" text-anchor="middle" font-size="11" font-weight="700" fill="#3A423E">prize link?</text>
        <rect x="151" y="18" width="118" height="78" rx="6" fill="#FFF1E6" stroke="#9A3412" stroke-width="2.5"/>
        <text x="210" y="46" text-anchor="middle" font-size="13" font-weight="800" fill="#9A3412">2. PROTECT</text>
        <text x="210" y="66" text-anchor="middle" font-size="11" font-weight="800" fill="#111312">Keep OTP &amp; PIN</text>
        <text x="210" y="81" text-anchor="middle" font-size="11" font-weight="800" fill="#111312">100% secret</text>
        <rect x="288" y="18" width="118" height="78" rx="6" fill="#E6F4EE" stroke="#0B4F3A" stroke-width="2.5"/>
        <text x="347" y="46" text-anchor="middle" font-size="13" font-weight="800" fill="#0B4F3A">3. VERIFY</text>
        <text x="347" y="66" text-anchor="middle" font-size="11" font-weight="700" fill="#111312">Ask a parent</text>
        <text x="347" y="81" text-anchor="middle" font-size="11" font-weight="700" fill="#111312">or teacher</text>
      </svg>`,
      glossary: [
        { term: 'OTP', hi: 'एक-बार पासवर्ड', kn: 'ಒಮ್ಮೆ ಬಳಸುವ ಪಾಸ್‌ವರ್ಡ್', def: 'One-Time Password used to confirm it is really you.' },
        { term: 'Phishing', hi: 'फ़िशिंग (ठगी लिंक)', kn: 'ಫಿಶಿಂಗ್ (ಮೋಸದ ಲಿಂಕ್)', def: 'Fake calls or messages trying to trick you into giving secrets.' }
      ],
      questions: {
        easy: [{ q: 'A caller says you won a scholarship and asks for your 6-digit OTP. What should you do?', options: ['Read it quickly', 'Refuse and hang up', 'Send it by SMS', 'Share your parent PIN'], answer: 1, hint1: 'Would a real school or bank ask for a private OTP on a call?', hint2: 'Never share OTP, PIN, or passwords with anyone.', explain: 'Official organizations never ask for OTPs. Refuse, hang up, and tell a parent or teacher.' }],
        medium: [{ q: 'Which is the safest step before trusting a message link?', options: ['Tap fast before it expires', 'Type your bank PIN', 'Confirm with your teacher or official office', 'Forward it to 10 friends'], answer: 2, hint1: 'Scammers create fake urgency to make you rush.', hint2: 'Always verify from a trusted person first.', explain: 'Checking with a trusted adult or official office stops scams.' }],
        hard: [{ q: 'What is a "phishing" attempt?', options: ['Saving a pack offline', 'A fake message pretending to be trusted to steal secrets', 'Charging a phone safely', 'Using audio read-aloud'], answer: 1, hint1: 'Think about a fisherman using bait to trap a fish.', hint2: 'Phishing uses fake identity + urgency to steal OTPs or passwords.', explain: 'Phishing disguises itself as a trusted bank or school to steal passwords, OTPs, or money.' }]
      }
    }
  ];

  /* ---------------- DEFAULT STATE (MULTI-CHILD SHARED PHONE) ---------------- */
  const STORAGE_KEY = 'vidyasetu_k12_v2';

  function makeProfile(id, name, grade, xp, weeklyDone, freezes, completed, stats, intervals) {
    return { id, name, grade, xp, weeklyGoal: 5, weeklyDone, freezes, completedCards: completed, topicStats: stats, reviewInterval: intervals, reviewDueAt: {} };
  }

  const DEFAULT_STATE = {
    view: 'landing',
    tab: 'home',
    lang: 'en',
    subjectFilter: 'all',
    online: true,
    activeProfileId: 'child-1',
    activeTopicId: 'k12-fractions',
    downloadedPacks: TOPICS.filter(t => t.defaultDownloaded).map(t => t.id),
    pendingSync: [],
    profiles: [
      makeProfile('child-1', 'Aarav', 'Grade 5', 240, 3, 2, ['k12-shop-math'],
        { 'k12-fractions': { right: 2, wrong: 3 }, 'k12-shop-math': { right: 4, wrong: 1 }, 'k12-water-cycle': { right: 2, wrong: 2 }, 'k12-english-daily': { right: 3, wrong: 1 }, 'k12-digital-safety': { right: 2, wrong: 0 } },
        { 'k12-fractions': 1, 'k12-shop-math': 7, 'k12-water-cycle': 1, 'k12-english-daily': 3, 'k12-digital-safety': 7 }),
      makeProfile('child-2', 'Meera', 'Grade 7', 310, 4, 2, ['k12-water-cycle', 'k12-fractions'],
        { 'k12-fractions': { right: 4, wrong: 1 }, 'k12-shop-math': { right: 3, wrong: 0 }, 'k12-water-cycle': { right: 4, wrong: 1 }, 'k12-english-daily': { right: 1, wrong: 2 }, 'k12-digital-safety': { right: 3, wrong: 1 } },
        { 'k12-fractions': 7, 'k12-shop-math': 7, 'k12-water-cycle': 7, 'k12-english-daily': 1, 'k12-digital-safety': 3 })
    ],
    roster: [
      { id: 'VS-KA-101', name: 'Aarav N.', grade: 'Grade 5', status: 'Verified', sync: 'Synced' },
      { id: 'VS-KA-102', name: 'Meera N.', grade: 'Grade 7', status: 'Verified', sync: 'Synced (Shared Phone)' },
      { id: 'ZPHS-041', name: 'Raju M.', grade: 'Grade 6', status: 'Verified', sync: 'Offline (1 pending)' },
      { id: 'ZPHS-042', name: 'Kavya S.', grade: 'Grade 5', status: 'Verified', sync: 'Synced' }
    ]
  };

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(DEFAULT_STATE);
      return { ...structuredClone(DEFAULT_STATE), ...JSON.parse(raw) };
    } catch {
      return structuredClone(DEFAULT_STATE);
    }
  }

  let state = loadState();
  state.simulatedOffline = Boolean(state.simulatedOffline);
  state.online = navigator.onLine && !state.simulatedOffline;
  state.profiles.forEach(profile => {
    profile.reviewDueAt ||= {};
    refreshWeek(profile);
  });
  state.packContents ||= {};
  for (const id of state.downloadedPacks) {
    if (!state.packContents[id]) state.packContents[id] = TOPICS.find(tp => tp.id === id);
  }
  let syncing = false;
  let remoteStats = null;
  function saveState() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {} }

  let activeGlossaryIdx = null;
  let bannerMsg = null;
  let showAddChildForm = false;
  let isSpeaking = false;
  let quiz = null;

  function t(k) { return (I18N[state.lang] && I18N[state.lang][k]) || I18N.en[k] || k; }
  function loc(obj) { return obj ? (obj[state.lang] || obj.en || '') : ''; }
  function currentProfile() { return state.profiles.find(p => p.id === state.activeProfileId) || state.profiles[0]; }
  function getTopic(id) {
    const topic = TOPICS.find(tp => tp.id === id) || TOPICS[0];
    if (!state.online && state.packContents[id]) {
      return { ...state.packContents[id], generateQuestion: topic.generateQuestion };
    }
    return topic;
  }
  function canAccessTopic(id) { return state.online || state.downloadedPacks.includes(id); }

  function topicAccuracyFor(profile, id) {
    const s = (profile.topicStats && profile.topicStats[id]) || { right: 0, wrong: 0 };
    return accuracy(s.right, s.wrong);
  }

  function cohortAccuracy(id) {
    if (remoteStats) {
      const s = remoteStats[id] || {};
      return accuracy(s.right, s.wrong);
    }
    let r = 0, w = 0;
    state.profiles.forEach(p => {
      const s = (p.topicStats && p.topicStats[id]) || { right: 0, wrong: 0 };
      r += s.right; w += s.wrong;
    });
    return (r + w) ? Math.round((r / (r + w)) * 100) : 0;
  }

  function dueTopicsFor(profile) {
    return TOPICS.filter(tp => isReviewDue(profile, tp.id) && profile.topicStats?.[tp.id]);
  }

  /* ---------------- AUDIO READ-ALOUD (WEB SPEECH API) ---------------- */
  function stopAudio() {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    isSpeaking = false;
  }

  function speakText(text) {
    if (!('speechSynthesis' in window)) {
      showBanner('Audio read-aloud is not supported in this browser.', true);
      return;
    }
    if (isSpeaking) {
      stopAudio();
      render();
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = state.lang === 'hi' ? 'hi-IN' : state.lang === 'kn' ? 'kn-IN' : 'en-IN';
    utter.rate = 0.92;
    utter.onend = () => { isSpeaking = false; render(); };
    utter.onerror = () => { isSpeaking = false; render(); };
    isSpeaking = true;
    window.speechSynthesis.speak(utter);
    render();
  }

  function showBanner(text, warn = false) { bannerMsg = { text, warn }; renderBanner(); }

  function renderBanner() {
    const area = document.getElementById('banner-area');
    const items = [];
    if (!state.online) {
      items.push(`<div class="banner-box warn" role="status">
        <span>Offline Mode Active — Downloaded K–12 packs work locally. Quiz results queue until reconnected.</span>
        <button class="btn btn-sm" id="btn-banner-online">Reconnect &amp; Sync</button>
      </div>`);
    }
    if (bannerMsg) {
      items.push(`<div class="banner-box ${bannerMsg.warn ? 'warn' : ''}" role="status">
        <span>${bannerMsg.text}</span>
        <button class="btn btn-sm" id="btn-banner-close" aria-label="Dismiss">✕</button>
      </div>`);
    }
    area.innerHTML = items.join('');
    const c = document.getElementById('btn-banner-close');
    if (c) c.onclick = () => { bannerMsg = null; renderBanner(); };
    const r = document.getElementById('btn-banner-online');
    if (r) r.onclick = toggleOnline;
  }

  async function syncQueue() {
    if (syncing || !state.online || !state.pendingSync.length) return;
    syncing = true;
    try {
      for (const event of [...state.pendingSync]) {
        if (!event.id) {
          // Upgrade the prototype's local-only queue without sending names.
          event.id = crypto.randomUUID();
          event.topic_id = event.topicId;
          event.correct = event.score;
          delete event.child;
          saveState();
        }
        const response = await fetch('/api/attempts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: event.id, topic_id: event.topic_id, correct: event.correct, total: event.total })
        });
        if (!response.ok) throw new Error('Sync failed');
        state.pendingSync = state.pendingSync.filter(item => item.id !== event.id);
        saveState();
      }
      await loadSummary();
    } catch {
      showBanner('Progress is saved on this device. Sync will retry when connected.', true);
    } finally {
      syncing = false;
      render();
    }
  }

  async function loadSummary() {
    if (!state.online) return;
    try {
      const response = await fetch('/api/summary');
      if (response.ok) remoteStats = (await response.json()).totals;
    } catch { /* Keep the local view when the connection is unavailable. */ }
  }

  async function loadCatalog() {
    if (!state.online) return;
    try {
      const response = await fetch('/api/catalog');
      if (!response.ok) return;
      const { topics } = await response.json();
      if (!Array.isArray(topics) || !topics.length || !topics.every(tp => tp.id && tp.title && tp.questions || tp.id && tp.title && tp.hasGenerator)) return;
      const generators = new Map(TOPICS.filter(tp => tp.generateQuestion).map(tp => [tp.id, tp.generateQuestion]));
      for (const tp of topics) if (generators.has(tp.id)) tp.generateQuestion = generators.get(tp.id);
      TOPICS.splice(0, TOPICS.length, ...topics);
      for (const tp of topics) {
        if (state.downloadedPacks.includes(tp.id)) state.packContents[tp.id] = tp;
      }
      saveState();
      if (!quiz) render();
    } catch { /* Bundled curriculum remains available offline. */ }
  }

  function updateConnection() {
    state.online = navigator.onLine && !state.simulatedOffline;
    saveState();
    render();
    if (state.online) {
      void syncQueue();
      void loadSummary().then(() => { if (state.view === 'educator') render(); });
    }
  }

  function toggleOnline() {
    if (!navigator.onLine) {
      showBanner('Your device is offline. Reconnect to sync.', true);
      return;
    }
    state.simulatedOffline = !state.simulatedOffline;
    bannerMsg = null;
    updateConnection();
  }

  /* ---------------- ADAPTIVE QUIZ ENGINE (GATED HINTS + GENERATORS) ---------------- */
  function getQuestionFor(tp, diff) {
    if (tp.hasGenerator && tp.generateQuestion) return tp.generateQuestion(diff);
    return tp.questions[diff][0];
  }

  function startQuizFor(topicId) {
    stopAudio();
    if (!canAccessTopic(topicId)) {
      showBanner(t('offlineBlocked'), true);
      return;
    }
    const tp = getTopic(topicId);
    state.activeTopicId = topicId;
    state.view = 'student';
    state.tab = 'quiz';
    quiz = {
      topicId: tp.id,
      difficulty: 'medium',
      step: 0,
      maxSteps: 3,
      usedLevels: [],
      selected: null,
      hintLevel: 0,
      score: 0,
      done: false,
      currentQ: getQuestionFor(tp, 'medium'),
      history: []
    };
    saveState();
    render();
  }

  function answerQuiz(optIdx) {
    if (!quiz || quiz.selected !== null || quiz.done) return;
    stopAudio();
    quiz.selected = optIdx;
    const prof = currentProfile();
    const isRight = optIdx === quiz.currentQ.answer;
    const st = prof.topicStats[quiz.topicId] || { right: 0, wrong: 0 };

    if (isRight) {
      quiz.score += 1;
      prof.xp += quiz.difficulty === 'hard' ? 25 : quiz.difficulty === 'medium' ? 15 : 10;
      st.right += 1;
    } else {
      st.wrong += 1;
      quiz.hintLevel = Math.max(quiz.hintLevel, 1);
    }
    prof.topicStats[quiz.topicId] = st;
    quiz.history.push({ diff: quiz.difficulty, correct: isRight });
    quiz.usedLevels.push(quiz.difficulty);

    const levels = ['easy', 'medium', 'hard'];
    let idx = levels.indexOf(quiz.difficulty);
    if (isRight && idx < 2) idx += 1;
    if (!isRight && idx > 0) idx -= 1;
    quiz.nextDifficulty = levels[idx];

    saveState();
    render();
  }

  function advanceQuiz() {
    if (!quiz) return;
    stopAudio();
    quiz.step += 1;
    if (quiz.step >= quiz.maxSteps) {
      quiz.done = true;
      const prof = currentProfile();
      prof.weeklyDone = Math.min(prof.weeklyGoal, prof.weeklyDone + 1);
      // Update Spaced Repetition interval (1d -> 3d -> 7d)
      const curInt = prof.reviewInterval[quiz.topicId] || 1;
      const review = nextReview(curInt, quiz.score);
      prof.reviewInterval[quiz.topicId] = review.days;
      prof.reviewDueAt ||= {};
      prof.reviewDueAt[quiz.topicId] = review.dueAt;
      state.pendingSync.push({ id: crypto.randomUUID(), topic_id: quiz.topicId, correct: quiz.score, total: quiz.maxSteps });
      saveState();
      render();
      void syncQueue();
      return;
    }
    const tp = getTopic(quiz.topicId);
    let target = quiz.nextDifficulty || quiz.difficulty;
    if (!tp.hasGenerator && quiz.usedLevels.includes(target)) {
      target = ['easy', 'medium', 'hard'].find(l => !quiz.usedLevels.includes(l)) || target;
    }
    quiz.difficulty = target;
    quiz.currentQ = getQuestionFor(tp, target);
    quiz.selected = null;
    quiz.hintLevel = 0;
    render();
  }

  /* ---------------- VIEW RENDERERS ---------------- */
  function renderLanding() {
    return `
      <section class="hero">
        <div>
          <h1>${t('heroTitle')}</h1>
          <p class="muted" style="font-size:1.05rem;">${t('heroSub')}</p>
          <div class="flex-row mt-2">
            <button class="btn btn-primary" id="cta-student">${t('heroCtaStudent')}</button>
            <button class="btn" id="cta-educator">${t('heroCtaEducator')}</button>
          </div>
          <div class="flex-row mt-2">
            <span class="badge badge-primary">EN / हिं / ಕನ್ನಡ</span>
            <span class="badge">Audio Read-Aloud</span>
            <span class="badge">Shared-Phone Profiles</span>
            <span class="badge badge-accent">Offline Packs (~160 KB)</span>
          </div>
        </div>
        <div class="stat-row">
          <div class="stat-box"><div class="stat-val">3 min</div><div class="stat-lbl">Audio + Visual Cards</div></div>
          <div class="stat-box"><div class="stat-val">∞ Math</div><div class="stat-lbl">Randomized Practice</div></div>
          <div class="stat-box"><div class="stat-val">1 Phone</div><div class="stat-lbl">Multi-Child Profiles</div></div>
          <div class="stat-box"><div class="stat-val">1d→3d→7d</div><div class="stat-lbl">Spaced Repetition</div></div>
        </div>
      </section>

      <section>
        <h2>Designed Around Real Rural Classroom Constraints</h2>
        <div class="grid-3 mt-2">
          <article class="card">
            <span class="badge badge-primary mb-1">Shared-Phone Friendly</span>
            <h3>Multi-Child Profiles &amp; Weekly Goals</h3>
            <p class="muted small">Siblings switch profiles in one tap on a parent's phone. Weekly goals + streak freezes prevent demotivation when the phone is away.</p>
          </article>
          <article class="card">
            <span class="badge badge-accent mb-1">First-Gen Learners</span>
            <h3>Audio Read-Aloud + Bilingual Glossary</h3>
            <p class="muted small">Every card can be heard aloud in English, Hindi, or Kannada, paired with tap-to-define word hints and gated 3-step quiz hints.</p>
          </article>
          <article class="card">
            <span class="badge mb-1">Zero Teacher Fatigue</span>
            <h3>Push-Ready WhatsApp / SMS Digest</h3>
            <p class="muted small">Overburdened teachers get a 1-paragraph weekly class summary highlighting the #1 weak topic and a 5-minute blackboard activity.</p>
          </article>
        </div>
      </section>
    `;
  }

  function renderStudentHome() {
    const prof = currentProfile();
    const active = getTopic(state.activeTopicId);
    const dueList = dueTopicsFor(prof);
    const list = state.subjectFilter === 'all' ? TOPICS : TOPICS.filter(tp => tp.subjectKey === state.subjectFilter);

    return `
      ${showAddChildForm ? `
        <div class="card-muted mb-2">
          <h3>Add a Child Profile on This Shared Phone</h3>
          <div class="grid-3 mt-1">
            <div><label for="new-child-name">Child Name</label><input type="text" id="new-child-name" placeholder="e.g. Kiran"></div>
            <div><label for="new-child-grade">Class / Grade</label><input type="text" id="new-child-grade" placeholder="e.g. Grade 4"></div>
            <div style="display:flex; align-items:flex-end; gap:0.5rem;">
              <button class="btn btn-primary btn-sm" id="btn-save-child">Save Profile</button>
              <button class="btn btn-sm" id="btn-cancel-child">Cancel</button>
            </div>
          </div>
        </div>
      ` : ''}

      <div class="grid-4 mb-2">
        <div class="stat-box">
          <div class="stat-val">${prof.weeklyDone}/${prof.weeklyGoal}</div>
          <div class="stat-lbl">${t('weeklyLbl')} (${prof.name})</div>
        </div>
        <div class="stat-box">
          <div class="stat-val">${prof.freezes} ❄</div>
          <div class="stat-lbl">${t('freezeLbl')}</div>
        </div>
        <div class="stat-box">
          <div class="stat-val">${prof.xp}</div>
          <div class="stat-lbl">${t('xpLbl')}</div>
        </div>
        <div class="stat-box">
          <div class="stat-val" style="color:var(--accent)">${dueList.length}</div>
          <div class="stat-lbl">${t('dueLbl')}</div>
        </div>
      </div>

      <div class="grid-2 mb-2">
        <article class="card">
          <span class="badge badge-primary">Continue · ${prof.name} (${prof.grade})</span>
          <h2 class="mt-1">${loc(active.title)}</h2>
          <p class="muted small">${loc(active.subject)} · ${active.grade} · ${active.minutes} min ${active.hasGenerator ? '· Randomized Math' : ''}</p>
          <div class="flex-row">
            <button class="btn btn-primary" data-open-topic="${active.id}">Open Audio Card</button>
            <button class="btn" data-start-quiz="${active.id}">${t('startQuiz')}</button>
          </div>
        </article>

        <article class="card-muted">
          <span class="badge badge-accent">Spaced Repetition Queue</span>
          <h3 class="mt-1">Due for Review Today (${dueList.length})</h3>
          <p class="small muted">Master a topic to push its next review from <strong>1 day → 3 days → 7 days</strong>.</p>
          <div class="flex-row">
            ${dueList.length
              ? `<button class="btn btn-accent" data-start-quiz="${dueList[0].id}">Review: ${loc(dueList[0].title)} →</button>`
              : `<span class="badge badge-primary">All caught up for today!</span>`}
          </div>
        </article>
      </div>

      <h2>Rural K–12 Topic Library</h2>
      <div class="filter-bar" role="group" aria-label="Filter by subject">
        ${[['all','All Subjects'],['math','Math (Dynamic)'],['science','Science'],['english','English'],['digital','Digital Safety']].map(([k, lbl]) => `
          <button class="filter-btn ${state.subjectFilter === k ? 'active' : ''}" data-subj="${k}">${lbl}</button>
        `).join('')}
      </div>

      <div class="grid-3">
        ${list.map(tp => {
          const isDl = state.downloadedPacks.includes(tp.id);
          const isDone = prof.completedCards.includes(tp.id);
          const interval = (prof.reviewInterval && prof.reviewInterval[tp.id]) || 1;
          return `
            <article class="card topic-card">
              <div>
                <div class="topic-meta">
                  <span class="badge">${tp.grade}</span>
                  <span class="badge mono">${tp.sizeKb} KB</span>
                  ${isDl ? `<span class="badge badge-primary">Offline OK</span>` : ''}
                  ${tp.hasGenerator ? `<span class="badge badge-accent">∞ Practice</span>` : ''}
                  ${isReviewDue(prof, tp.id) ? `<span class="badge badge-accent">Review available</span>` : `<span class="badge">Interval: ${interval}d</span>`}
                </div>
                <h3>${loc(tp.title)}</h3>
                <p class="small muted">${loc(tp.subject)} · ${isDone ? '✓ Card completed' : `${tp.minutes} min card`}</p>
              </div>
              <div class="flex-row">
                <button class="btn btn-sm btn-primary" data-open-topic="${tp.id}">Learn</button>
                <button class="btn btn-sm" data-start-quiz="${tp.id}">Quiz</button>
              </div>
            </article>
          `;
        }).join('')}
      </div>
    `;
  }

  function renderStudentLearn() {
    const prof = currentProfile();
    const tp = getTopic(state.activeTopicId);
    const isDl = state.downloadedPacks.includes(tp.id);
    const isDone = prof.completedCards.includes(tp.id);

    return `
      <div class="space-between mb-2">
        <div class="flex-row">
          <span class="badge">${tp.grade}</span>
          <span class="badge mono">${tp.sizeKb} KB</span>
          <span class="badge ${isDl ? 'badge-primary' : ''}">${isDl ? t('downloaded') : 'Online only'}</span>
        </div>
        <select id="topic-select" aria-label="Select K-12 topic" style="max-width:290px;">
          ${TOPICS.map(item => `<option value="${item.id}" ${item.id === tp.id ? 'selected' : ''}>${loc(item.title)} (${item.grade})</option>`).join('')}
        </select>
      </div>

      ${!canAccessTopic(tp.id) ? `
        <div class="card-muted">
          <h2>${loc(tp.title)}</h2>
          <p><strong>${t('offlineBlocked')}</strong></p>
          <button class="btn btn-primary" id="btn-go-packs">Go to Offline Packs</button>
        </div>
      ` : `
        <article class="card">
          <div class="space-between">
            <div>
              <h2>${loc(tp.title)}</h2>
              <p class="muted small">${loc(tp.subject)} · ${tp.grade} · ${tp.minutes}-min visual card</p>
            </div>
            <button class="btn btn-sm ${isSpeaking ? 'btn-accent' : 'btn-primary'}" id="btn-listen-card">
              ${isSpeaking ? t('stopAudioBtn') : t('listenBtn')}
            </button>
          </div>

          <div class="diagram-frame">${tp.svg}</div>
          <div class="rule-box">${loc(tp.keyRule)}</div>
          <p>${loc(tp.summary)}</p>

          <div class="mt-2">
            <h3>Key Word Hints (Tap to define)</h3>
            <div class="mt-1">
              ${tp.glossary.map((g, i) => `
                <button class="glossary-chip" data-gloss="${i}" aria-expanded="${activeGlossaryIdx === i}">
                  <span>${g.term}</span>
                  <span style="font-weight:600; opacity:0.85;">· ${state.lang === 'hi' ? g.hi : state.lang === 'kn' ? g.kn : g.hi.split(' ')[0]}</span>
                </button>
              `).join('')}
            </div>
            ${activeGlossaryIdx !== null && tp.glossary[activeGlossaryIdx] ? `
              <div class="glossary-pop">
                <strong>${tp.glossary[activeGlossaryIdx].term}</strong>
                <span class="muted small"> · HI: ${tp.glossary[activeGlossaryIdx].hi} · KN: ${tp.glossary[activeGlossaryIdx].kn}</span>
                <p class="mt-1" style="margin-bottom:0;">${tp.glossary[activeGlossaryIdx].def}</p>
              </div>
            ` : ''}
          </div>

          <div class="flex-row mt-3">
            <button class="btn ${isDone ? '' : 'btn-primary'}" id="btn-mark-done" ${isDone ? 'disabled' : ''}>
              ${isDone ? '✓ Completed' : 'Mark Card Completed (+20 XP)'}
            </button>
            <button class="btn btn-accent" data-start-quiz="${tp.id}">${t('startQuiz')}</button>
          </div>
        </article>
      `}
    `;
  }

  function renderStudentQuiz() {
    if (!quiz) {
      return `
        <div class="card">
          <h2>Adaptive K–12 Practice Quiz</h2>
          <p class="muted">Math topics generate fresh numbers every time so students practice real understanding—not memorization.</p>
          <div class="grid-3 mt-2">
            ${TOPICS.map(tp => `
              <div class="card-muted">
                <h3>${loc(tp.title)}</h3>
                <p class="small muted">${tp.grade} · ${tp.hasGenerator ? '∞ Randomized numbers' : 'Adaptive 3-level bank'}</p>
                <button class="btn btn-sm btn-primary" data-start-quiz="${tp.id}">Start Quiz →</button>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    }

    const tp = getTopic(quiz.topicId);
    const prof = currentProfile();

    if (quiz.done) {
      const pct = Math.round((quiz.score / quiz.maxSteps) * 100);
      const nextInt = prof.reviewInterval[tp.id] || 1;
      return `
        <article class="card">
          <span class="badge badge-primary">Quiz Complete · ${prof.name}</span>
          <h2 class="mt-1">${loc(tp.title)} — Summary</h2>
          <p style="font-size:1.35rem; font-weight:800; color:var(--primary);">Score: ${quiz.score} / ${quiz.maxSteps} (${pct}%)</p>
          <p class="muted small">
            Next spaced-repetition review scheduled in <strong>${nextInt} day${nextInt > 1 ? 's' : ''}</strong>.
            ${state.pendingSync.length ? 'Saved locally — queued to sync when online.' : 'Practice summary synced.'}
          </p>
          <div class="flex-row mt-2">
            ${quiz.history.map((h, i) => `<span class="badge ${h.correct ? 'badge-primary' : 'badge-bad'}">Q${i + 1} (${h.diff}): ${h.correct ? '✓' : '✕'}</span>`).join('')}
          </div>
          <div class="flex-row mt-3">
            <button class="btn btn-primary" data-start-quiz="${tp.id}">${tp.hasGenerator ? 'Practice Fresh Numbers →' : 'Retry Adaptive Quiz'}</button>
            <button class="btn" id="btn-quiz-home">Back to Home</button>
          </div>
        </article>
      `;
    }

    const q = quiz.currentQ;
    const keys = ['A', 'B', 'C', 'D'];
    const answered = quiz.selected !== null;
    const isRight = answered && quiz.selected === q.answer;

    return `
      <article class="card">
        <div class="space-between mb-1">
          <div class="flex-row">
            <span class="badge">Q ${quiz.step + 1} / ${quiz.maxSteps}</span>
            <span class="badge ${quiz.difficulty === 'hard' ? 'badge-accent' : 'badge-primary'}">Level: ${quiz.difficulty.toUpperCase()}</span>
            ${q.generated ? `<span class="badge">Fresh Numbers</span>` : ''}
          </div>
          <button class="btn btn-sm" id="btn-listen-q">${isSpeaking ? '⏹ Stop' : '🔊 Read Question'}</button>
        </div>
        <div class="prog-track mb-2"><div class="prog-fill" style="width:${Math.round((quiz.step / quiz.maxSteps) * 100)}%"></div></div>

        <h2>${q.q}</h2>

        <div class="option-list">
          ${q.options.map((opt, idx) => {
            let cls = 'opt-btn';
            if (answered) {
              if (idx === q.answer) cls += ' selected-ok';
              else if (idx === quiz.selected) cls += ' selected-bad';
            }
            return `<button class="${cls}" data-opt="${idx}" ${answered ? 'disabled' : ''}>
              <span class="opt-key">${keys[idx]}</span><span>${opt}</span>
            </button>`;
          }).join('')}
        </div>

        ${answered ? `<div class="hint-panel ${isRight ? 'ok' : 'bad'}" role="status">
          <strong>${isRight ? 'Correct! Well done.' : 'Good try — check the progressive hints below.'}</strong>
        </div>` : ''}

        <div class="flex-row mt-2">
          <button class="btn btn-sm ${quiz.hintLevel >= 1 ? 'btn-accent' : ''}" id="btn-hint-1">${t('hint1Btn')}</button>
          <button class="btn btn-sm ${quiz.hintLevel >= 2 ? 'btn-accent' : ''}" id="btn-hint-2" ${quiz.hintLevel < 1 && !answered ? 'disabled title="Open Step 1 Hint first"' : ''}>${t('hint2Btn')}</button>
          <button class="btn btn-sm ${quiz.hintLevel >= 3 ? 'btn-primary' : ''}" id="btn-hint-3" ${!answered ? 'disabled title="Try answering first to unlock full explanation"' : ''}>${t('explainBtn')}</button>
        </div>
        ${!answered ? `<p class="small muted mt-1">Try answering first to unlock the Full Explanation (prevents accidental spoilers).</p>` : ''}

        ${quiz.hintLevel >= 1 ? `<div class="hint-panel step"><strong>Hint 1:</strong> ${q.hint1}</div>` : ''}
        ${quiz.hintLevel >= 2 ? `<div class="hint-panel step"><strong>Rule / Formula Recap:</strong> ${q.hint2}</div>` : ''}
        ${quiz.hintLevel >= 3 ? `<div class="hint-panel ok"><strong>Full Explanation:</strong> ${q.explain}</div>` : ''}

        ${answered ? `<div class="mt-3"><button class="btn btn-primary" id="btn-next-q">${quiz.step + 1 >= quiz.maxSteps ? t('finishQuiz') : t('nextQ')}</button></div>` : ''}
      </article>
    `;
  }

  function renderStudentPacks() {
    const totalKb = TOPICS.filter(tp => state.downloadedPacks.includes(tp.id)).reduce((a, b) => a + b.sizeKb, 0);
    return `
      <div class="space-between mb-2">
        <div>
          <h2>Offline-First K–12 Topic Packs</h2>
          <p class="muted small">Download once over school Wi-Fi or low data. Stored on phone: <strong class="mono">${totalKb} KB</strong></p>
        </div>
        <button class="btn btn-sm ${state.online ? '' : 'btn-accent'}" id="btn-packs-net">
          ${state.online ? 'Simulate Going Offline' : 'Go Back Online & Sync'}
        </button>
      </div>

      ${state.pendingSync.length ? `<div class="banner-box warn mb-2">
        <span>${state.pendingSync.length} offline quiz session(s) queued to sync.</span>
        <span class="mono small">${state.pendingSync.map(p => `${p.correct ?? p.score}/${p.total}`).join(' · ')}</span>
      </div>` : ''}

      <div class="grid-2">
        ${TOPICS.map(tp => {
          const isDl = state.downloadedPacks.includes(tp.id);
          return `
            <article class="card space-between">
              <div>
                <div class="topic-meta">
                  <span class="badge">${tp.grade}</span>
                  <span class="badge mono">${tp.sizeKb} KB</span>
                  <span class="badge ${isDl ? 'badge-primary' : 'badge-accent'}">${isDl ? '✓ ' + t('downloaded') : 'Not Downloaded'}</span>
                </div>
                <h3>${loc(tp.title)}</h3>
                <p class="small muted" style="margin-bottom:0;">${loc(tp.subject)} · Visual card + audio + adaptive quiz</p>
              </div>
              <div>
                ${isDl
                  ? `<button class="btn btn-sm" data-remove-pack="${tp.id}">${t('removePack')}</button>`
                  : `<button class="btn btn-sm btn-primary" data-dl-pack="${tp.id}" ${!state.online ? 'disabled' : ''}>${t('downloadPack')}</button>`}
              </div>
            </article>
          `;
        }).join('')}
      </div>
    `;
  }

  function renderStudentStats() {
    const prof = currentProfile();
    return `
      <h2>Progress &amp; Spaced Repetition — ${prof.name} (${prof.grade})</h2>
      <div class="grid-4 mb-2">
        <div class="stat-box"><div class="stat-val">${prof.weeklyDone}/${prof.weeklyGoal}</div><div class="stat-lbl">${t('weeklyLbl')}</div></div>
        <div class="stat-box"><div class="stat-val">${prof.freezes} ❄</div><div class="stat-lbl">${t('freezeLbl')}</div></div>
        <div class="stat-box"><div class="stat-val">${prof.xp}</div><div class="stat-lbl">${t('xpLbl')}</div></div>
        <div class="stat-box"><div class="stat-val">${prof.completedCards.length}/${TOPICS.length}</div><div class="stat-lbl">Cards Done</div></div>
      </div>

      <div class="card">
        <h3>Topic Mastery &amp; Next Review</h3>
        <div class="mt-2" style="display:grid; gap:0.9rem;">
          ${TOPICS.map(tp => {
            const acc = topicAccuracyFor(prof, tp.id);
            const interval = (prof.reviewInterval && prof.reviewInterval[tp.id]) || 1;
            return `
              <div>
                <div class="space-between small mb-1">
                  <strong>${loc(tp.title)}</strong>
                  <span><span class="badge ${interval === 1 ? 'badge-accent' : 'badge-primary'}">Review: ${interval}d</span> <strong class="mono">${acc}%</strong></span>
                </div>
                <div class="prog-track"><div class="prog-fill ${acc < 65 ? 'warn' : ''}" style="width:${acc}%"></div></div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function buildWeeklyDigest() {
    const hasAttempts = id => remoteStats
      ? Boolean(remoteStats[id]?.right || remoteStats[id]?.wrong)
      : state.profiles.some(p => Boolean(p.topicStats?.[id]?.right || p.topicStats?.[id]?.wrong));
    const ranked = TOPICS.filter(tp => hasAttempts(tp.id)).sort((a, b) => cohortAccuracy(a.id) - cohortAccuracy(b.id));
    const weakest = ranked[0];
    const missPct = weakest ? 100 - cohortAccuracy(weakest.id) : 0;
    return `VidyaSetu Weekly Class Digest (Rural K–12)
• Active learners on shared phones: ${state.profiles.length} profiles (${state.roster.length} verified IDs)
• ${weakest ? `#1 Weak Topic ${remoteStats ? 'this week' : '(local practice)'}: ${weakest.title.en} (${missPct}% missed)` : 'No practice results yet.'}
• 5-Min Blackboard Activity: ${(weakest || TOPICS[0]).boardActivity}
• Offline Queue: ${state.pendingSync.length} session(s) pending sync.`;
  }

  function renderEducator() {
    const digest = buildWeeklyDigest();
    return `
      <div class="mb-2">
        <h1>${t('educatorTitle')}</h1>
        <p class="muted">${t('educatorSub')}</p>
      </div>

      <section class="card mb-2">
        <div class="space-between mb-1">
          <div>
            <span class="badge badge-primary">Zero-Fatigue Push Summary</span>
            <h2 class="mt-1">Weekly WhatsApp / SMS Teacher Digest</h2>
          </div>
          <button class="btn btn-primary btn-sm" id="btn-copy-digest">Copy for WhatsApp / SMS</button>
        </div>
        <div class="digest-box" id="digest-text">${digest}</div>
      </section>

      <div class="grid-2">
        <section class="card">
          <h3>Weekly Practice Analytics</h3>
          <p class="small muted">Aggregated anonymous practice summaries from connected devices. Local results appear when the service is unavailable.</p>
          <div class="mt-2" style="display:grid; gap:0.85rem;">
            ${TOPICS.map(tp => {
              const acc = cohortAccuracy(tp.id);
              return `
                <div>
                  <div class="space-between small mb-1">
                    <strong>${loc(tp.title)}</strong>
                    <span class="badge ${acc < 65 ? 'badge-accent' : 'badge-primary'}">${acc}% mastery</span>
                  </div>
                  <div class="prog-track"><div class="prog-fill ${acc < 65 ? 'warn' : ''}" style="width:${acc}%"></div></div>
                </div>
              `;
            }).join('')}
          </div>
        </section>

        <section class="card">
          <h3>Local School Roster</h3>
          <p class="small muted">Add school IDs to this device's demonstration roster. Institutional verification is not connected.</p>
          <label for="bulk-ids">School / Student IDs</label>
          <textarea id="bulk-ids" rows="4" placeholder="VS-KA-205&#10;VS-KA-206&#10;ZPHS-088"></textarea>
          <div class="flex-row mt-2">
            <button class="btn btn-primary btn-sm" id="btn-verify-ids">Add IDs</button>
            <button class="btn btn-sm" id="btn-load-sample">Load Sample Batch</button>
          </div>
        </section>
      </div>

      <section class="mt-3">
        <div class="space-between mb-1">
          <h3>Whitelisted Rural School Roster</h3>
          <button class="btn btn-sm" id="btn-export-csv">Export CSV</button>
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>School ID</th><th>Student</th><th>Grade</th><th>Status</th><th>Sync State</th></tr></thead>
            <tbody>
              ${state.roster.map(r => `
                <tr>
                  <td class="mono"><strong>${r.id}</strong></td>
                  <td>${r.name}</td>
                  <td>${r.grade}</td>
                  <td><span class="badge badge-primary">${r.status}</span></td>
                  <td>${r.sync}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </section>
    `;
  }

  /* ---------------- RENDER & BINDINGS ---------------- */
  function renderProfileSwitcher() {
    const bar = document.getElementById('profile-switcher-bar');
    const prof = currentProfile();
    bar.innerHTML = `
      ${state.profiles.map(p => `
        <button class="profile-pill ${p.id === prof.id ? 'active' : ''}" data-profile="${p.id}">
          ${p.name} · ${p.grade}
        </button>
      `).join('')}
      <button class="profile-pill" id="btn-add-child" title="Add another sibling on this phone">+ Child</button>
      <span class="sync-pill ${state.pendingSync.length ? 'pending' : ''}">
        ${state.pendingSync.length ? `${state.pendingSync.length} pending` : 'Synced'}
      </span>
    `;
    bar.querySelectorAll('[data-profile]').forEach(btn => {
      btn.onclick = () => {
        stopAudio();
        state.activeProfileId = btn.dataset.profile;
        quiz = null;
        saveState();
        render();
      };
    });
    const addBtn = document.getElementById('btn-add-child');
    if (addBtn) {
      addBtn.onclick = () => {
        state.tab = 'home';
        showAddChildForm = !showAddChildForm;
        render();
      };
    }
  }

  function render() {
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.view === state.view));
    document.querySelectorAll('.lang-btn').forEach(b => b.classList.toggle('active', b.dataset.lang === state.lang));
    document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });

    const netBtn = document.getElementById('btn-net-toggle');
    netBtn.classList.toggle('offline', !state.online);
    netBtn.setAttribute('aria-pressed', String(!state.online));
    document.getElementById('net-label').textContent = state.online ? t('online') : t('offline');

    const subnav = document.getElementById('student-subnav');
    subnav.hidden = state.view !== 'student';
    document.querySelectorAll('.tab-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.tab === state.tab);
      b.setAttribute('aria-selected', String(b.dataset.tab === state.tab));
    });
    if (state.view === 'student') renderProfileSwitcher();

    renderBanner();

    const root = document.getElementById('app-root');
    if (state.view === 'landing') root.innerHTML = renderLanding();
    else if (state.view === 'educator') root.innerHTML = renderEducator();
    else if (state.tab === 'home') root.innerHTML = renderStudentHome();
    else if (state.tab === 'learn') root.innerHTML = renderStudentLearn();
    else if (state.tab === 'quiz') root.innerHTML = renderStudentQuiz();
    else if (state.tab === 'packs') root.innerHTML = renderStudentPacks();
    else root.innerHTML = renderStudentStats();

    bindEvents();
  }

  function bindEvents() {
    const ctaS = document.getElementById('cta-student');
    if (ctaS) ctaS.onclick = () => { state.view = 'student'; state.tab = 'home'; saveState(); render(); };
    const ctaE = document.getElementById('cta-educator');
    if (ctaE) ctaE.onclick = () => { state.view = 'educator'; saveState(); render(); };

    const saveChild = document.getElementById('btn-save-child');
    if (saveChild) {
      saveChild.onclick = () => {
        const name = (document.getElementById('new-child-name').value || '').trim();
        const grade = (document.getElementById('new-child-grade').value || '').trim() || 'Grade 5';
        if (!name) { showBanner('Please enter the child name.', true); return; }
        const id = 'child-' + Date.now();
        state.profiles.push(makeProfile(id, name, grade, 0, 0, 2, [], {}, {}));
        state.activeProfileId = id;
        showAddChildForm = false;
        showBanner(`Added profile for ${name} (${grade}) on this shared phone.`);
        saveState();
        render();
      };
    }
    const cancelChild = document.getElementById('btn-cancel-child');
    if (cancelChild) cancelChild.onclick = () => { showAddChildForm = false; render(); };

    document.querySelectorAll('[data-subj]').forEach(btn => {
      btn.onclick = () => { state.subjectFilter = btn.dataset.subj; saveState(); render(); };
    });
    document.querySelectorAll('[data-open-topic]').forEach(btn => {
      btn.onclick = () => { stopAudio(); state.activeTopicId = btn.dataset.openTopic; activeGlossaryIdx = null; state.view = 'student'; state.tab = 'learn'; saveState(); render(); };
    });
    document.querySelectorAll('[data-start-quiz]').forEach(btn => {
      btn.onclick = () => startQuizFor(btn.dataset.startQuiz);
    });

    const topicSel = document.getElementById('topic-select');
    if (topicSel) topicSel.onchange = () => { stopAudio(); state.activeTopicId = topicSel.value; activeGlossaryIdx = null; saveState(); render(); };

    const goPacks = document.getElementById('btn-go-packs');
    if (goPacks) goPacks.onclick = () => { state.tab = 'packs'; saveState(); render(); };

    const listenCard = document.getElementById('btn-listen-card');
    if (listenCard) {
      listenCard.onclick = () => {
        const tp = getTopic(state.activeTopicId);
        speakText(`${loc(tp.title)}. ${loc(tp.keyRule)}. ${loc(tp.summary)}`);
      };
    }
    const listenQ = document.getElementById('btn-listen-q');
    if (listenQ && quiz) {
      listenQ.onclick = () => speakText(quiz.currentQ.q);
    }

    document.querySelectorAll('[data-gloss]').forEach(chip => {
      chip.onclick = () => { const i = Number(chip.dataset.gloss); activeGlossaryIdx = activeGlossaryIdx === i ? null : i; render(); };
    });

    const markDone = document.getElementById('btn-mark-done');
    if (markDone) {
      markDone.onclick = () => {
        const prof = currentProfile();
        if (!prof.completedCards.includes(state.activeTopicId)) {
          prof.completedCards.push(state.activeTopicId);
          prof.xp += 20;
          prof.weeklyDone = Math.min(prof.weeklyGoal, prof.weeklyDone + 1);
          showBanner(`Concept card completed for ${prof.name}! +20 XP earned.`);
          saveState();
          render();
        }
      };
    }

    document.querySelectorAll('[data-opt]').forEach(btn => { btn.onclick = () => answerQuiz(Number(btn.dataset.opt)); });
    const h1 = document.getElementById('btn-hint-1');
    if (h1) h1.onclick = () => { quiz.hintLevel = Math.max(quiz.hintLevel, 1); render(); };
    const h2 = document.getElementById('btn-hint-2');
    if (h2) h2.onclick = () => { quiz.hintLevel = Math.max(quiz.hintLevel, 2); render(); };
    const h3 = document.getElementById('btn-hint-3');
    if (h3) h3.onclick = () => { quiz.hintLevel = 3; render(); };
    const nextQ = document.getElementById('btn-next-q');
    if (nextQ) nextQ.onclick = advanceQuiz;
    const quizHome = document.getElementById('btn-quiz-home');
    if (quizHome) quizHome.onclick = () => { state.tab = 'home'; saveState(); render(); };

    const packsNet = document.getElementById('btn-packs-net');
    if (packsNet) packsNet.onclick = toggleOnline;
    document.querySelectorAll('[data-dl-pack]').forEach(btn => {
      btn.onclick = () => {
        const id = btn.dataset.dlPack;
        if (!state.downloadedPacks.includes(id)) {
          state.downloadedPacks.push(id);
          state.packContents[id] = JSON.parse(JSON.stringify(getTopic(id)));
          showBanner(`"${loc(getTopic(id).title)}" downloaded and ready offline!`);
          saveState();
          render();
        }
      };
    });
    document.querySelectorAll('[data-remove-pack]').forEach(btn => {
      btn.onclick = () => {
        state.downloadedPacks = state.downloadedPacks.filter(x => x !== btn.dataset.removePack);
        delete state.packContents[btn.dataset.removePack];
        showBanner('Pack removed from phone storage.');
        saveState();
        render();
      };
    });

    const copyDigest = document.getElementById('btn-copy-digest');
    if (copyDigest) {
      copyDigest.onclick = () => {
        const txt = document.getElementById('digest-text').textContent;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(txt).then(() => showBanner('Weekly WhatsApp / SMS digest copied to clipboard!'));
        } else {
          showBanner('Digest ready—select and copy the text box above.');
        }
      };
    }

    const sampleBtn = document.getElementById('btn-load-sample');
    if (sampleBtn) sampleBtn.onclick = () => { document.getElementById('bulk-ids').value = 'VS-KA-205\nVS-KA-206\nZPHS-088'; };

    const verifyBtn = document.getElementById('btn-verify-ids');
    if (verifyBtn) {
      verifyBtn.onclick = () => {
        const raw = (document.getElementById('bulk-ids').value || '').trim();
        if (!raw) { showBanner('Please enter at least one school ID.', true); return; }
        const ids = raw.split(/[\s,;]+/).map(s => s.toUpperCase()).filter(Boolean);
        let added = 0, dup = 0;
        ids.forEach(id => {
          if (state.roster.some(r => r.id === id)) { dup += 1; return; }
          state.roster.unshift({ id, name: 'Roster entry', grade: 'Rural K–12', status: 'Local', sync: 'On device' });
          added += 1;
        });
        saveState();
        showBanner(`Added ${added} local roster ID(s)${dup ? ` (${dup} duplicate skipped)` : ''}.`);
        render();
      };
    }

    const csvBtn = document.getElementById('btn-export-csv');
    if (csvBtn) {
      csvBtn.onclick = () => {
        const rows = [['School ID', 'Student', 'Grade', 'Status', 'Sync'], ...state.roster.map(r => [r.id, r.name, r.grade, r.status, r.sync])];
        const csv = rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = 'vidyasetu-k12-roster.csv'; a.click();
        URL.revokeObjectURL(url);
      };
    }
  }

  // Static header bindings
  document.getElementById('btn-brand').onclick = () => { stopAudio(); state.view = 'landing'; saveState(); render(); };
  document.querySelectorAll('.nav-btn').forEach(b => { b.onclick = () => { stopAudio(); state.view = b.dataset.view; saveState(); render(); }; });
  document.querySelectorAll('.tab-btn').forEach(b => { b.onclick = () => { stopAudio(); state.tab = b.dataset.tab; saveState(); render(); }; });
  document.querySelectorAll('.lang-btn').forEach(b => { b.onclick = () => { stopAudio(); state.lang = b.dataset.lang; document.documentElement.lang = state.lang; saveState(); render(); }; });
  document.getElementById('btn-net-toggle').onclick = toggleOnline;

  window.addEventListener('online', updateConnection);
  window.addEventListener('offline', updateConnection);
  window.addEventListener('focus', () => { state.profiles.forEach(profile => refreshWeek(profile)); saveState(); });
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
  render();
  void loadCatalog();
  void loadSummary().then(() => { if (state.view === 'educator') render(); });
  void syncQueue();
})();
