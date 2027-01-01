import { nextReview, isReviewDue, refreshWeek, accuracy, migrateLegacyProfiles } from './learning.js';
import { mountPackLibrary } from './pack-library.js';
import { recommendTopics } from './learning-design.js';
import { recordAttempt } from './reporting.js';
import { mountEducatorTools } from './educator-tools.js';
import { mountMotionLab } from './motion-diagrams.js';
import {
  courseProgress,
  rankCourse,
  topPerformers,
  NOMINATION_FLOW,
  HUB_FLOW,
  STATUS_LABELS,
  canTransition,
  transition,
  selectAudience,
  buildTeacherRequestMessage,
  buildStudentInviteMessage,
  buildNominationLetter,
  snapshotSession,
  describeSession,
  restorableSession
} from './programs.js';

(() => {
  'use strict';

  /* ---------------- I18N UI STRINGS ---------------- */
  const I18N = {
    en: {
      brandTag: 'Rural K–12 Courses & Hubs',
      navMission: 'Mission',
      navStudent: 'Student App',
      navSanctions: 'Gov Sanctions',
      navHubs: 'Teaching Hubs',
      navEducator: 'Educator Desk',
      tabHome: 'Home',
      tabCourses: 'Courses',
      tabLearn: 'Learn',
      tabQuiz: 'Quiz',
      tabInvites: 'Hub Invites',
      tabPacks: 'Offline Packs',
      tabStats: 'Stats',
      online: 'Online',
      offline: 'Offline Mode',
      heroTitle: 'Structured rural K–12 courses, merit sanctions for higher study, and nearby community hubs.',
      heroSub: 'Explore offline-capable courses, practice a local nomination and teaching-hub workflow, and resume each demo Login ID task.',
      heroCtaStudent: 'Resume Student Course →',
      heroCtaSanctions: 'Top-3 Gov Sanctions',
      heroCtaHubs: 'Teacher Hub Orders',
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
      educatorTitle: 'Educator & Village Coordinator Desk',
      educatorSub: 'Zero-fatigue weekly WhatsApp/SMS class digest, topic weak-gap tracking, and bulk school ID whitelisting.',
      footerNote: 'Offline-first rural K–12 courses, merit-based government higher-education sanctions, and community teaching hubs.'
    },
    hi: {
      brandTag: 'ग्रामीण K–12 कोर्स व हब',
      navMission: 'मिशन',
      navStudent: 'छात्र ऐप',
      navSanctions: 'सरकारी अनुदान',
      navHubs: 'शिक्षण केंद्र',
      navEducator: 'शिक्षक पोर्टल',
      tabHome: 'होम',
      tabCourses: 'कोर्स',
      tabLearn: 'सीखें',
      tabQuiz: 'क्विज़',
      tabInvites: 'हब निमंत्रण',
      tabPacks: 'ऑफ़लाइन पैक',
      tabStats: 'प्रगति',
      online: 'ऑनलाइन',
      offline: 'ऑफ़लाइन मोड',
      heroTitle: 'ग्रामीण बच्चों के लिए कोर्स, शीर्ष-3 छात्रों को उच्च शिक्षा सरकारी अनुदान और सामुदायिक शिक्षण केंद्र।',
      heroSub: 'विद्यासेतु कोर्स प्रदर्शन ट्रैक करता है, शीर्ष 3 छात्रों को प्रोजेक्ट अनुदान हेतु सरकार को भेजता है, पास के सरकारी अस्पताल व सोसाइटी में शिक्षकों को नियुक्त करता है और हर लॉगिन ID का पाठ वहीं से शुरू करता है।',
      heroCtaStudent: 'छात्र कोर्स जारी रखें →',
      heroCtaSanctions: 'शीर्ष-3 सरकारी अनुदान',
      heroCtaHubs: 'शिक्षक हब आदेश',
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
      educatorTitle: 'शिक्षक एवं ग्राम समन्वयक पोर्टल',
      educatorSub: 'साप्ताहिक WhatsApp/SMS कक्षा सारांश, कमज़ोर विषय विश्लेषण और थोक स्कूल ID सत्यापन।',
      footerNote: 'ग्रामीण K–12 कोर्स, उच्च शिक्षा सरकारी अनुदान और सामुदायिक शिक्षण केंद्र।'
    },
    kn: {
      brandTag: 'ಗ್ರಾಮೀಣ K–12 ಕೋರ್ಸ್ ಮತ್ತು ಹಬ್',
      navMission: 'ಧ್ಯೇಯ',
      navStudent: 'ವಿದ್ಯಾರ್ಥಿ ಆ್ಯಪ್',
      navSanctions: 'ಸರ್ಕಾರಿ ಅನುದಾನ',
      navHubs: 'ಬೋಧನಾ ಕೇಂದ್ರಗಳು',
      navEducator: 'ಶಿಕ್ಷಕರ ವೀಕ್ಷಣೆ',
      tabHome: 'ಮುಖಪುಟ',
      tabCourses: 'ಕೋರ್ಸ್‌ಗಳು',
      tabLearn: 'ಕಲಿಯಿರಿ',
      tabQuiz: 'ಕ್ವಿಜ್',
      tabInvites: 'ಹಬ್ ಆಹ್ವಾನಗಳು',
      tabPacks: 'ಆಫ್‌ಲೈನ್ ಪ್ಯಾಕ್',
      tabStats: 'ಪ್ರಗತಿ',
      online: 'ಆನ್‌ಲೈನ್',
      offline: 'ಆಫ್‌ಲೈನ್ ಮೋಡ್',
      heroTitle: 'ಗ್ರಾಮೀಣ ಮಕ್ಕಳ ಕೋರ್ಸ್‌ಗಳು, ಟಾಪ್-3 ವಿದ್ಯಾರ್ಥಿಗಳಿಗೆ ಉನ್ನತ ಶಿಕ್ಷಣ ಸರ್ಕಾರಿ ಅನುದಾನ ಮತ್ತು ಸಮುದಾಯ ಕೇಂದ್ರಗಳು.',
      heroSub: 'ವಿದ್ಯಾಸೇತು ಮಕ್ಕಳ ಕೋರ್ಸ್ ಪ್ರಗತಿಯನ್ನು ಟ್ರ್ಯಾಕ್ ಮಾಡುತ್ತದೆ, ಟಾಪ್-3 ಸಾಧಕರನ್ನು ಸರ್ಕಾರಿ ಅನುದಾನಕ್ಕೆ ಶಿಫಾರಸು ಮಾಡುತ್ತದೆ, ಸಮೀಪದ ಸರ್ಕಾರಿ ಆಸ್ಪತ್ರೆ ಅಥವಾ ಸೊಸೈಟಿಯಲ್ಲಿ ಪಾಠ ನಡೆಸಲು ಶಿಕ್ಷಕರಿಗೆ ಆದೇಶ ಕಳುಹಿಸುತ್ತದೆ ಮತ್ತು ಲಾಗಿನ್ ID ಪಾಠವನ್ನು ಮುಂದುವರಿಸುತ್ತದೆ.',
      heroCtaStudent: 'ವಿದ್ಯಾರ್ಥಿ ಕೋರ್ಸ್ ಮುಂದುವರಿಸಿ →',
      heroCtaSanctions: 'ಟಾಪ್-3 ಸರ್ಕಾರಿ ಅನುದಾನ',
      heroCtaHubs: 'ಶಿಕ್ಷಕರ ಹಬ್ ಆದೇಶಗಳು',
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
      educatorTitle: 'ಶಿಕ್ಷಕ ಮತ್ತು ಗ್ರಾಮ ಸಂಯೋಜಕರ ವೀಕ್ಷಣೆ',
      educatorSub: 'ವಾರದ WhatsApp/SMS ತರಗತಿ ಸಾರಾಂಶ, ದುರ್ಬಲ ವಿಷಯಗಳ ವಿಶ್ಲೇಷಣೆ ಮತ್ತು ಶಾಲಾ ID ಪರಿಶೀಲನೆ.',
      footerNote: 'ಗ್ರಾಮೀಣ K–12 ಕೋರ್ಸ್‌ಗಳು, ಸರ್ಕಾರಿ ಉನ್ನತ ಶಿಕ್ಷಣ ಅನುದಾನ ಮತ್ತು ಸಮುದಾಯ ಬೋಧನಾ ಕೇಂದ್ರಗಳು.'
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
        <path d="M85,66 L85,20 A46,46 0 1,1 39,66 Z" fill="#0B5D46" stroke="#1B221E" stroke-width="2"/>
        <line x1="85" y1="20" x2="85" y2="112" stroke="#1B221E" stroke-width="2"/>
        <line x1="39" y1="66" x2="131" y2="66" stroke="#1B221E" stroke-width="2"/>
        <text x="85" y="128" text-anchor="middle" font-size="13" font-weight="800" fill="#111312">3 / 4 shaded</text>
        <g transform="translate(175,36)">
          <rect x="0" y="0" width="55" height="42" fill="#0B5D46" stroke="#1B221E" stroke-width="2"/>
          <rect x="55" y="0" width="55" height="42" fill="#0B5D46" stroke="#1B221E" stroke-width="2"/>
          <rect x="110" y="0" width="55" height="42" fill="#B4430E" stroke="#1B221E" stroke-width="2"/>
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
        <rect x="18" y="24" width="108" height="72" rx="6" fill="#E6F4EE" stroke="#0B5D46" stroke-width="2.5"/>
        <text x="72" y="54" text-anchor="middle" font-size="18" font-weight="800" fill="#0B5D46">₹100</text>
        <text x="72" y="76" text-anchor="middle" font-size="11" font-weight="700" fill="#111312">Note Paid</text>
        <text x="142" y="66" text-anchor="middle" font-size="22" font-weight="800" fill="#111312">−</text>
        <rect x="158" y="24" width="108" height="72" rx="6" fill="#FFF1E6" stroke="#B4430E" stroke-width="2.5"/>
        <text x="212" y="54" text-anchor="middle" font-size="18" font-weight="800" fill="#B4430E">₹64</text>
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
      id: 'k12-geometry-measure',
      subjectKey: 'math',
      subject: { en: 'Mathematics', hi: 'गणित', kn: 'ಗಣಿತ' },
      title: { en: 'Field Area & Fencing Perimeter', hi: 'खेत का क्षेत्रफल और बाड़ का परिमाप', kn: 'ಹೊಲದ ವಿಸ್ತೀರ್ಣ ಮತ್ತು ಬೇಲಿ ಸುತ್ತಳತೆ' },
      grade: 'Grade 5–8',
      minutes: 3,
      sizeKb: 155,
      defaultDownloaded: true,
      hasGenerator: false,
      boardActivity: 'Measure the classroom blackboard length and width with a 1-meter stick to find both border length and surface area.',
      keyRule: {
        en: 'Key Rule: Perimeter (Fencing) = 2 × (L + W) · Area (Seeds/Crop) = L × W',
        hi: 'मुख्य नियम: परिमाप (बाड़) = 2 × (लंबाई + चौड़ाई) · क्षेत्रफल = लंबाई × चौड़ाई',
        kn: 'ಮುಖ್ಯ ನಿಯಮ: ಸುತ್ತಳತೆ (ಬೇಲಿ) = 2 × (ಉದ್ದ + ಅಗಲ) · ವಿಸ್ತೀರ್ಣ = ಉದ್ದ × ಅಗಲ'
      },
      summary: {
        en: 'Farmers use perimeter to know how much wire fencing goes around a plot, and area to calculate how much seed or fertilizer covers the soil inside.',
        hi: 'किसान खेत के चारों ओर तार लगाने के लिए परिमाप और अंदर बीज बोने के लिए क्षेत्रफल का उपयोग करते हैं।',
        kn: 'ರೈತರು ಹೊಲದ ಸುತ್ತ ಬೇಲಿ ಹಾಕಲು ಸುತ್ತಳತೆ ಮತ್ತು ಒಳಗೆ ಬೀಜ ಬಿತ್ತಲು ವಿಸ್ತೀರ್ಣವನ್ನು ಲೆಕ್ಕ ಹಾಕುತ್ತಾರೆ.'
      },
      svg: `<svg viewBox="0 0 420 125" width="420" height="125" role="img" aria-label="Rectangular farm plot 10m by 6m showing perimeter 32m and area 60 sq m">
        <rect x="0" y="0" width="420" height="125" fill="#FAF9F5"/>
        <rect x="45" y="25" width="160" height="76" rx="4" fill="#E6F4EE" stroke="#0B5D46" stroke-width="3"/>
        <text x="125" y="18" text-anchor="middle" font-size="12" font-weight="800" fill="#111312">Length = 10 m</text>
        <text x="228" y="66" font-size="12" font-weight="800" fill="#111312">6 m</text>
        <text x="125" y="68" text-anchor="middle" font-size="14" font-weight="800" fill="#0B5D46">Area = 60 m²</text>
        <rect x="268" y="28" width="134" height="70" rx="6" fill="#FFF1E6" stroke="#B4430E" stroke-width="2"/>
        <text x="335" y="54" text-anchor="middle" font-size="12" font-weight="800" fill="#B4430E">Fencing Perimeter</text>
        <text x="335" y="76" text-anchor="middle" font-size="14" font-weight="800" fill="#111312">2×(10+6) = 32 m</text>
      </svg>`,
      glossary: [
        { term: 'Perimeter', hi: 'परिमाप', kn: 'ಸುತ್ತಳತೆ', def: 'Total distance around the outside boundary of a shape.' },
        { term: 'Area', hi: 'क्षेत्रफल', kn: 'ವಿಸ್ತೀರ್ಣ', def: 'Total flat surface covered inside the boundary (measured in square units).' }
      ],
      questions: {
        easy: [{ q: 'A vegetable bed is 5 m long and 3 m wide. What is its area?', options: ['15 m²', '8 m²', '16 m²', '12 m²'], answer: 0, hint1: 'Area covers the inside space: multiply length by width.', hint2: 'Area = Length × Width.', explain: 'Area = 5 m × 3 m = 15 m².' }],
        medium: [{ q: 'How much wire fencing is needed to go around a rectangular plot 10 m long and 4 m wide?', options: ['14 m', '28 m', '40 m', '20 m'], answer: 1, hint1: 'A rectangle has two lengths (10 m) and two widths (4 m).', hint2: 'Perimeter = 2 × (Length + Width).', explain: 'Perimeter = 2 × (10 + 4) = 2 × 14 = 28 m of wire.' }],
        hard: [{ q: 'A square courtyard needs 36 m of border rope all around. What is the length of one side?', options: ['6 m', '9 m', '12 m', '18 m'], answer: 1, hint1: 'A square has 4 equal sides adding up to 36 m.', hint2: 'Side of square = Perimeter ÷ 4.', explain: '36 m ÷ 4 equal sides = 9 m per side.' }]
      }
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
        <circle cx="52" cy="34" r="19" fill="#B4430E" stroke="#1B221E" stroke-width="2"/>
        <text x="52" y="38" text-anchor="middle" font-size="10" font-weight="800" fill="#FFFFFF">SUN</text>
        <rect x="20" y="98" width="160" height="24" fill="#0B5D46" stroke="#1B221E" stroke-width="2"/>
        <text x="100" y="114" text-anchor="middle" font-size="11" font-weight="800" fill="#FFFFFF">Pond / River</text>
        <path d="M95,92 L95,54" stroke="#B4430E" stroke-width="2.5" stroke-dasharray="4 3"/>
        <polygon points="95,46 90,56 100,56" fill="#B4430E"/>
        <text x="112" y="76" font-size="11" font-weight="800" fill="#B4430E">1. Evaporation</text>
        <rect x="210" y="18" width="165" height="36" rx="16" fill="#FFFFFF" stroke="#1B221E" stroke-width="2.5"/>
        <text x="292" y="40" text-anchor="middle" font-size="11" font-weight="800" fill="#111312">2. Condensation (Clouds)</text>
        <line x1="255" y1="60" x2="255" y2="88" stroke="#0B5D46" stroke-width="2.5"/>
        <line x1="292" y1="60" x2="292" y2="88" stroke="#0B5D46" stroke-width="2.5"/>
        <line x1="330" y1="60" x2="330" y2="88" stroke="#0B5D46" stroke-width="2.5"/>
        <text x="292" y="106" text-anchor="middle" font-size="11" font-weight="800" fill="#0B5D46">3. Precipitation (Rain)</text>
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
      id: 'k12-smart-farming',
      subjectKey: 'science',
      subject: { en: 'Science', hi: 'विज्ञान', kn: 'ವಿಜ್ಞಾನ' },
      title: { en: 'Soil Health, Compost & Drip Irrigation', hi: 'मिट्टी की सेहत, खाद और ड्रिप सिंचाई', kn: 'ಮಣ್ಣಿನ ಆರೋಗ್ಯ, ಗೊಬ್ಬರ ಮತ್ತು ಹನಿ ನೀರಾವರಿ' },
      grade: 'Grade 6–9',
      minutes: 3,
      sizeKb: 175,
      defaultDownloaded: true,
      hasGenerator: false,
      boardActivity: 'Compare a cup of water poured all at once onto dry soil versus slow drops through a pin-hole bottle cap.',
      keyRule: {
        en: 'Key Rule: Drip drops water straight to roots (saves ~50% water) · Crop rotation restores nitrogen',
        hi: 'मुख्य नियम: ड्रिप सिंचाई जड़ों तक बूंद-बूंद पानी पहुँचाती है · फसल चक्र मिट्टी में नाइट्रोजन लौटाता है',
        kn: 'ಮುಖ್ಯ ನಿಯಮ: ಹನಿ ನೀರಾವರಿ ನೇರವಾಗಿ ಬೇರುಗಳಿಗೆ ನೀರುಣಿಸುತ್ತದೆ · ಬೆಳೆ ಪರಿವರ್ತನೆ ಸಾರಜನಕವನ್ನು ಮರಳಿಸುತ್ತದೆ'
      },
      summary: {
        en: 'Healthy farm soil needs organic compost and legume rotation (like pulses/groundnut) to restore nutrients naturally, while drip pipes prevent water loss under hot sun.',
        hi: 'जैविक खाद और दलहनी फसलों के चक्र से मिट्टी उपजाऊ बनती है, और ड्रिप पाइप तेज़ धूप में पानी की बर्बादी रोकते हैं।',
        kn: 'ಸಾವಯವ ಗೊಬ್ಬರ ಮತ್ತು ದ್ವಿದಳ ಧಾನ್ಯಗಳ ಬೆಳೆ ಪರಿವರ್ತನೆಯಿಂದ ಮಣ್ಣಿನ ಫಲವತ್ತತೆ ಹೆಚ್ಚುತ್ತದೆ ಹಾಗೂ ಹನಿ ನೀರಾವರಿ ನೀರು ಉಳಿಸುತ್ತದೆ.'
      },
      svg: `<svg viewBox="0 0 420 120" width="420" height="120" role="img" aria-label="Drip irrigation pipe delivering water drops directly to plant roots">
        <rect x="0" y="0" width="420" height="120" fill="#FAF9F5"/>
        <rect x="20" y="42" width="380" height="10" rx="5" fill="#1E2A25"/>
        <circle cx="95" cy="64" r="5" fill="#0B5D46"/><circle cx="210" cy="64" r="5" fill="#0B5D46"/><circle cx="325" cy="64" r="5" fill="#0B5D46"/>
        <rect x="20" y="76" width="380" height="32" fill="#EFECE1" stroke="#1E2A25" stroke-width="1.5"/>
        <text x="95" y="32" text-anchor="middle" font-size="12" font-weight="800" fill="#0B5D46">🌱 Pulse Crop</text>
        <text x="210" y="32" text-anchor="middle" font-size="12" font-weight="800" fill="#0B5D46">🌱 Millet</text>
        <text x="325" y="32" text-anchor="middle" font-size="12" font-weight="800" fill="#0B5D46">🌱 Vegetable</text>
        <text x="210" y="96" text-anchor="middle" font-size="11" font-weight="800" fill="#7C2D12">Root Zone + Organic Compost Layer</text>
      </svg>`,
      glossary: [
        { term: 'Drip Irrigation', hi: 'ड्रिप सिंचाई', kn: 'ಹನಿ ನೀರಾವರಿ', def: 'Delivering water slowly drop-by-drop right to plant roots.' },
        { term: 'Legumes', hi: 'दलहनी फसलें', kn: 'ದ್ವಿದಳ ಧಾನ್ಯಗಳು', def: 'Plants like tur, chana, or groundnut whose root bacteria add nitrogen to soil.' }
      ],
      questions: {
        easy: [{ q: 'Why does drip irrigation save so much water in summer?', options: ['It floods the whole road', 'It delivers drops directly to plant roots with less evaporation', 'It heats the water', 'It stops rain'], answer: 1, hint1: 'Where does a plant actually absorb water—from leaves or roots?', hint2: 'Targeted root watering avoids surface runoff and sun evaporation.', explain: 'Drip pipes release slow drops directly at the roots, cutting evaporation and runoff dramatically.' }],
        medium: [{ q: 'Planting pulses (legumes) after grain crops helps the soil regain which key nutrient?', options: ['Plastic', 'Nitrogen', 'Salt', 'Sand'], answer: 1, hint1: 'Friendly bacteria live in the root nodules of pulse plants.', hint2: 'Rhizobium bacteria fix atmospheric nitrogen into soil.', explain: 'Legumes host root-nodule bacteria that naturally restore nitrogen fertility to the soil.' }],
        hard: [{ q: 'What is a major benefit of adding compost to sandy or hard farm soil?', options: ['It helps soil hold moisture and beneficial microbes', 'It makes soil waterproof like glass', 'It removes all earthworms', 'It increases salt crust'], answer: 0, hint1: 'Think of compost acting like a natural sponge in soil.', hint2: 'Organic matter improves water retention and soil structure.', explain: 'Compost acts like a nutrient-rich sponge, holding moisture longer between rains and feeding soil life.' }]
      }
    },
    {
      id: 'k12-health-hygiene',
      subjectKey: 'science',
      subject: { en: 'Health & Science', hi: 'स्वास्थ्य विज्ञान', kn: 'ಆರೋಗ್ಯ ವಿಜ್ಞಾನ' },
      title: { en: 'Clean Water, ORS & Community Health', hi: 'स्वच्छ जल, ORS और सामुदायिक स्वास्थ्य', kn: 'ಶುದ್ಧ ನೀರು, ORS ಮತ್ತು ಸಮುದಾಯ ಆರೋಗ್ಯ' },
      grade: 'Grade 4–8',
      minutes: 3,
      sizeKb: 160,
      defaultDownloaded: false,
      hasGenerator: false,
      boardActivity: 'Demonstrate the exact home ORS recipe: 1 liter boiled-cooled clean water + 6 level teaspoons sugar + 1/2 level teaspoon salt.',
      keyRule: {
        en: 'Home ORS Rule: 1 Liter Clean Water + 6 tsp Sugar + ½ tsp Salt (prevents dehydration)',
        hi: 'घर पर ORS नियम: 1 लीटर उबला ठंडा पानी + 6 चम्मच चीनी + ½ चम्मच नमक',
        kn: 'ಮನೆಯ ORS ನಿಯಮ: 1 ಲೀಟರ್ ಶುದ್ಧ ನೀರು + 6 ಚಮಚ ಸಕ್ಕರೆ + ½ ಚಮಚ ಉಪ್ಪು'
      },
      summary: {
        en: 'Boiling drinking water kills invisible germs. During fever or diarrhea, Oral Rehydration Solution (ORS) quickly restores lost body water and salts before visiting the nearby government hospital.',
        hi: 'पानी उबालने से कीटाणु नष्ट होते हैं। दस्त या कमजोरी में ORS शरीर में पानी और नमक की कमी तुरंत पूरी करता है।',
        kn: 'ನೀರನ್ನು ಕುದಿಸುವುದರಿಂದ ರೋಗಾಣುಗಳು ನಾಶವಾಗುತ್ತವೆ. ನಿರ್ಜಲೀಕರಣ ತಡೆಯಲು ORS ದೇಹಕ್ಕೆ ನೀರು ಮತ್ತು ಲವಣಾಂಶ ನೀಡುತ್ತದೆ.'
      },
      svg: `<svg viewBox="0 0 420 115" width="420" height="115" role="img" aria-label="ORS preparation formula: 1L clean water plus 6 tsp sugar plus half tsp salt">
        <rect x="0" y="0" width="420" height="115" fill="#FAF9F5"/>
        <rect x="18" y="20" width="122" height="75" rx="8" fill="#E6F4EE" stroke="#0B5D46" stroke-width="2.5"/>
        <text x="79" y="50" text-anchor="middle" font-size="14" font-weight="800" fill="#0B5D46">1 Liter</text>
        <text x="79" y="72" text-anchor="middle" font-size="11" font-weight="700" fill="#111312">Boiled Cooled Water</text>
        <text x="154" y="62" text-anchor="middle" font-size="20" font-weight="800">+</text>
        <rect x="168" y="20" width="108" height="75" rx="8" fill="#FFF1E6" stroke="#B4430E" stroke-width="2.5"/>
        <text x="222" y="50" text-anchor="middle" font-size="14" font-weight="800" fill="#B4430E">6 tsp Sugar</text>
        <text x="222" y="72" text-anchor="middle" font-size="11" font-weight="700" fill="#111312">Level spoons</text>
        <text x="290" y="62" text-anchor="middle" font-size="20" font-weight="800">+</text>
        <rect x="304" y="20" width="98" height="75" rx="8" fill="#FFFFFF" stroke="#1E2A25" stroke-width="2.5"/>
        <text x="353" y="50" text-anchor="middle" font-size="14" font-weight="800" fill="#111312">½ tsp Salt</text>
        <text x="353" y="72" text-anchor="middle" font-size="11" font-weight="700" fill="#3D4A45">Stir well</text>
      </svg>`,
      glossary: [
        { term: 'Dehydration', hi: 'निर्जलीकरण (पानी की कमी)', kn: 'ನಿರ್ಜಲೀಕರಣ', def: 'Dangerous loss of water and essential salts from the body.' },
        { term: 'ORS', hi: 'जीवनरक्षक घोल', kn: 'ಓ.ಆರ್.ಎಸ್ ದ್ರಾವಣ', def: 'Oral Rehydration Solution that helps the body absorb water rapidly.' }
      ],
      questions: {
        easy: [{ q: 'What is the safest home way to kill germs in drinking water from an open source?', options: ['Keep it in shade', 'Rolling boil and cool in a clean covered vessel', 'Add mud', 'Shake the bottle'], answer: 1, hint1: 'High heat destroys waterborne bacteria and viruses.', hint2: 'Bring water to a rolling boil, then cool under a clean lid.', explain: 'Boiling water kills harmful germs that cause cholera, typhoid, and diarrhea.' }],
        medium: [{ q: 'To prepare 1 liter of emergency home ORS, what is the right sugar-to-salt measure?', options: ['6 level tsp sugar + ½ level tsp salt', '6 tsp salt + 6 tsp sugar', 'Only 10 tsp salt', '1 cup oil'], answer: 0, hint1: 'Too much salt is harmful—salt must be only half a teaspoon.', hint2: '1L clean water + 6 tsp sugar + ½ tsp salt.', explain: '6 level teaspoons of sugar with ½ level teaspoon of salt in 1L boiled-cooled water matches safe ORS balance.' }],
        hard: [{ q: 'Why does ORS include both glucose (sugar) and salt instead of plain water alone?', options: ['Just for color', 'Glucose helps the intestine absorb sodium and water much faster', 'To make you thirsty', 'To freeze water'], answer: 1, hint1: 'Think about how water crosses into the bloodstream in the gut.', hint2: 'Sodium-glucose co-transport pulls water rapidly into the body.', explain: 'A balanced pinch of salt with glucose activates fast water absorption in the intestine, reversing dehydration.' }]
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
        <rect x="14" y="18" width="120" height="78" rx="6" fill="#E6F4EE" stroke="#0B5D46" stroke-width="2.5"/>
        <text x="74" y="48" text-anchor="middle" font-size="16" font-weight="800" fill="#0B5D46">I → am</text>
        <text x="74" y="74" text-anchor="middle" font-size="11" font-weight="700" fill="#111312">"I am ready."</text>
        <rect x="150" y="18" width="120" height="78" rx="6" fill="#FFF1E6" stroke="#B4430E" stroke-width="2.5"/>
        <text x="210" y="48" text-anchor="middle" font-size="14" font-weight="800" fill="#B4430E">He / She / It → is</text>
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
        <text x="73" y="46" text-anchor="middle" font-size="13" font-weight="800" fill="#B4430E">1. PAUSE</text>
        <text x="73" y="66" text-anchor="middle" font-size="11" font-weight="700" fill="#3A423E">Urgent call or</text>
        <text x="73" y="81" text-anchor="middle" font-size="11" font-weight="700" fill="#3A423E">prize link?</text>
        <rect x="151" y="18" width="118" height="78" rx="6" fill="#FFF1E6" stroke="#B4430E" stroke-width="2.5"/>
        <text x="210" y="46" text-anchor="middle" font-size="13" font-weight="800" fill="#B4430E">2. PROTECT</text>
        <text x="210" y="66" text-anchor="middle" font-size="11" font-weight="800" fill="#111312">Keep OTP &amp; PIN</text>
        <text x="210" y="81" text-anchor="middle" font-size="11" font-weight="800" fill="#111312">100% secret</text>
        <rect x="288" y="18" width="118" height="78" rx="6" fill="#E6F4EE" stroke="#0B5D46" stroke-width="2.5"/>
        <text x="347" y="46" text-anchor="middle" font-size="13" font-weight="800" fill="#0B5D46">3. VERIFY</text>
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

  /* ---------------- STRUCTURED RURAL K-12 COURSES ---------------- */
  const COURSES = [
    {
      id: 'course-agri-science',
      code: 'VS-CRS-01',
      title: {
        en: 'Water, Soil & Community Health Science',
        hi: 'जल, मिट्टी और सामुदायिक स्वास्थ्य विज्ञान',
        kn: 'ಜಲ, ಮಣ್ಣು ಮತ್ತು ಸಮುದಾಯ ಆರೋಗ್ಯ ವಿಜ್ಞಾನ'
      },
      pathway: 'Higher Secondary Science · B.Sc. Agriculture · GNM Nursing Scholarship',
      defaultGrant: 25000,
      authority: 'District Rural Education & Social Welfare Directorate',
      topicIds: ['k12-water-cycle', 'k12-smart-farming', 'k12-health-hygiene'],
      description: 'Complete all 3 rural science modules and submit a village science or public-health project. Top 3 verified performers are reported to the government for higher-education project sanctions.'
    },
    {
      id: 'course-rural-math',
      code: 'VS-CRS-02',
      title: {
        en: 'Rural Applied Mathematics & Farm Geometry',
        hi: 'ग्रामीण व्यावहारिक गणित और खेत ज्यामिति',
        kn: 'ಗ್ರಾಮೀಣ ಅನ್ವಯಿಕ ಗಣಿತ ಮತ್ತು ಕೃಷಿ ರೇಖಾಗಣಿತ'
      },
      pathway: 'Polytechnic Engineering Diploma · Higher Secondary Mathematics Grant',
      defaultGrant: 22000,
      authority: 'State Directorate of Technical & Secondary Education',
      topicIds: ['k12-fractions', 'k12-shop-math', 'k12-geometry-measure'],
      description: 'Master equal sharing, market commerce, and plot area/fencing measurements with randomized math drills to qualify for STEM higher-study project grants.'
    },
    {
      id: 'course-digital-comm',
      code: 'VS-CRS-03',
      title: {
        en: 'Digital Citizenship & English Communication',
        hi: 'डिजिटल नागरिकता और अंग्रेज़ी संवाद',
        kn: 'ಡಿಜಿಟಲ್ ನಾಗರಿಕತೆ ಮತ್ತು ಇಂಗ್ಲಿಷ್ ಸಂವಹನ'
      },
      pathway: 'ITI Computer Operator · PUC Commerce & Rural Digital Fellow Stipend',
      defaultGrant: 18000,
      authority: 'Block Education Officer & Skill Mission Cell',
      topicIds: ['k12-english-daily', 'k12-digital-safety'],
      description: 'Build everyday spoken English and cyber-safety skills to lead village digital literacy camps and pursue higher secondary / ITI studies.'
    }
  ];

  /* ---------------- NEARBY GOVT HOSPITALS & GOVT SOCIETIES (HUB VENUES) ---------------- */
  const HUB_VENUES = [
    {
      id: 'venue-hosp-dharwad',
      type: 'Government Hospital',
      name: 'Taluk Government Hospital — Community Health & Learning Annex',
      village: 'Dharwad Rural',
      capacity: 35,
      landmark: 'Near OPD Block B, Covered Courtyard Hall'
    },
    {
      id: 'venue-phc-kundgol',
      type: 'Government Hospital',
      name: 'Primary Health Centre (PHC) — Youth & Patient Wellness Verandah',
      village: 'Kundgol',
      capacity: 28,
      landmark: 'Main PHC Campus, Shaded Seminar Wing'
    },
    {
      id: 'venue-soc-navalgund',
      type: 'Government Society',
      name: 'Gram Panchayat Multipurpose Government Cooperative Society Hall',
      village: 'Navalgund',
      capacity: 45,
      landmark: 'Opposite Raitha Samparka Kendra'
    },
    {
      id: 'venue-soc-hubballi',
      type: 'Government Society',
      name: 'Ambedkar Government Welfare Society Samudaya Bhavan',
      village: 'Hubballi Rural',
      capacity: 50,
      landmark: 'Ward 3 Panchayat Road'
    }
  ];

  /* ---------------- RURAL TEACHERS DIRECTORY ---------------- */
  const INITIAL_TEACHERS = [
    { id: 'VS-TCH-201', name: 'Smt. Savitri Rao', village: 'Kundgol', specialty: 'Science & Community Health', phone: 'Demo contact only', available: true },
    { id: 'VS-TCH-202', name: 'Shri Mahesh Patil', village: 'Navalgund', specialty: 'Applied Mathematics', phone: 'Demo contact only', available: true },
    { id: 'VS-TCH-203', name: 'Km. Rekha Naik', village: 'Dharwad Rural', specialty: 'English & Digital Safety', phone: 'Demo contact only', available: true },
    { id: 'VS-TCH-204', name: 'Shri Basavaraj Gowda', village: 'Hubballi Rural', specialty: 'Agri-Science & Geometry', phone: 'Demo contact only', available: true }
  ];

  /* ---------------- DEFAULT ACCOUNTS & PROFILES ---------------- */
  const STORAGE_KEY = 'vidyasetu_k12_v3';

  function makeProfile(id, loginId, name, grade, village, school, xp, weeklyDone, freezes, completed, stats, intervals, projects = {}) {
    return {
      id, loginId, name, grade, village, school,
      xp, weeklyGoal: 5, weeklyDone, freezes,
      completedCards: completed,
      topicStats: stats,
      quizAttempts: {},
      reviewInterval: intervals,
      reviewDueAt: {},
      projects
    };
  }

  const INITIAL_PROFILES = [
    makeProfile(
      'child-1', 'VS-STU-101', 'Aarav N.', 'Grade 7', 'Kundgol', 'GHPS Kundgol',
      410, 4, 2,
      ['k12-water-cycle', 'k12-smart-farming', 'k12-health-hygiene', 'k12-shop-math', 'k12-fractions'],
      {
        'k12-water-cycle': { right: 6, wrong: 0 },
        'k12-smart-farming': { right: 5, wrong: 1 },
        'k12-health-hygiene': { right: 6, wrong: 0 },
        'k12-fractions': { right: 4, wrong: 2 },
        'k12-shop-math': { right: 5, wrong: 1 },
        'k12-english-daily': { right: 2, wrong: 2 }
      },
      { 'k12-water-cycle': 7, 'k12-smart-farming': 7, 'k12-health-hygiene': 7, 'k12-fractions': 3, 'k12-shop-math': 7 },
      {
        'course-agri-science': {
          title: 'Low-Cost Clay Pot Drip & Borewell Recharge Filter',
          amount: 24000,
          summary: 'Build a demonstration recharge filter for our village school handpump and pursue Higher Secondary Science (PCB).',
          guardianConsent: true
        },
        'course-rural-math': {
          title: 'Grain Mandi Weight & Moisture Fair-Price Chart',
          amount: 18000,
          summary: 'Create laminated calculation charts for small farmers and study Polytechnic Civil Engineering.',
          guardianConsent: true
        }
      }
    ),
    makeProfile(
      'child-2', 'VS-STU-102', 'Meera N.', 'Grade 8', 'Navalgund', 'GJC High School Navalgund',
      465, 5, 2,
      ['k12-water-cycle', 'k12-smart-farming', 'k12-health-hygiene', 'k12-fractions', 'k12-shop-math', 'k12-geometry-measure', 'k12-english-daily', 'k12-digital-safety'],
      {
        'k12-water-cycle': { right: 5, wrong: 1 },
        'k12-smart-farming': { right: 6, wrong: 0 },
        'k12-health-hygiene': { right: 5, wrong: 1 },
        'k12-fractions': { right: 6, wrong: 0 },
        'k12-shop-math': { right: 6, wrong: 0 },
        'k12-geometry-measure': { right: 5, wrong: 1 },
        'k12-english-daily': { right: 5, wrong: 1 },
        'k12-digital-safety': { right: 6, wrong: 0 }
      },
      { 'k12-water-cycle': 7, 'k12-smart-farming': 7, 'k12-health-hygiene': 7, 'k12-fractions': 7, 'k12-shop-math': 7, 'k12-geometry-measure': 7 },
      {
        'course-agri-science': {
          title: 'PHC ORS Awareness & Clean Water Strip Testing Kit',
          amount: 25000,
          summary: 'Partner with Asha workers to test 30 household water pots and pursue B.Sc. Nursing.',
          guardianConsent: true
        },
        'course-rural-math': {
          title: 'Solar Pump Discharge & Farm Plot Fencing Calculator',
          amount: 22000,
          summary: 'Help 15 marginal farms measure exact fencing budgets and pursue B.Sc. Mathematics.',
          guardianConsent: true
        },
        'course-digital-comm': {
          title: 'Gram Panchayat Elder OTP Fraud Shield Workshop',
          amount: 16000,
          summary: 'Conduct fortnightly Kannada+English pension safety camps and pursue PUC Computer Science.',
          guardianConsent: true
        }
      }
    ),
    makeProfile(
      'child-3', 'VS-STU-103', 'Kavya S.', 'Grade 8', 'Dharwad Rural', 'ZPHS Dharwad Rural',
      395, 4, 2,
      ['k12-water-cycle', 'k12-smart-farming', 'k12-health-hygiene', 'k12-fractions', 'k12-shop-math', 'k12-geometry-measure', 'k12-english-daily', 'k12-digital-safety'],
      {
        'k12-water-cycle': { right: 5, wrong: 1 },
        'k12-smart-farming': { right: 5, wrong: 1 },
        'k12-health-hygiene': { right: 5, wrong: 1 },
        'k12-fractions': { right: 5, wrong: 1 },
        'k12-shop-math': { right: 5, wrong: 1 },
        'k12-geometry-measure': { right: 5, wrong: 1 },
        'k12-english-daily': { right: 6, wrong: 0 },
        'k12-digital-safety': { right: 5, wrong: 1 }
      },
      { 'k12-water-cycle': 7, 'k12-smart-farming': 3, 'k12-health-hygiene': 7, 'k12-fractions': 7 },
      {
        'course-agri-science': {
          title: 'School Midday-Meal Kitchen Vermicompost Unit',
          amount: 21000,
          summary: 'Turn school kitchen waste into organic compost for kitchen gardens and study Agricultural Diploma.',
          guardianConsent: true
        },
        'course-rural-math': {
          title: 'Self-Help Group Micro-Savings & Ledger Workbook',
          amount: 20000,
          summary: 'Design simple visual passbooks for women SHGs and pursue Higher Secondary Commerce & Maths.',
          guardianConsent: true
        },
        'course-digital-comm': {
          title: 'Bilingual Hospital Helpdesk Phrasebook for Villagers',
          amount: 17500,
          summary: 'Create audio-assisted English-Kannada clinic guides and pursue ITI COPA.',
          guardianConsent: true
        }
      }
    ),
    makeProfile(
      'child-4', 'VS-STU-104', 'Raju M.', 'Grade 6', 'Kundgol', 'GHPS Kundgol',
      215, 2, 2,
      ['k12-fractions', 'k12-shop-math', 'k12-english-daily', 'k12-digital-safety'],
      {
        'k12-fractions': { right: 2, wrong: 4 },
        'k12-shop-math': { right: 4, wrong: 2 },
        'k12-water-cycle': { right: 1, wrong: 2 },
        'k12-health-hygiene': { right: 1, wrong: 2 },
        'k12-english-daily': { right: 4, wrong: 2 },
        'k12-digital-safety': { right: 5, wrong: 1 }
      },
      { 'k12-fractions': 1, 'k12-water-cycle': 1, 'k12-health-hygiene': 1, 'k12-digital-safety': 3 },
      {
        'course-digital-comm': {
          title: 'Safe Phone Poster Campaign at Village Bus Stand',
          amount: 14000,
          summary: 'Illustrate Kannada anti-phishing posters for village elders and continue high school computer lab training.',
          guardianConsent: true
        }
      }
    ),
    makeProfile(
      'child-5', 'VS-STU-105', 'Ananya K.', 'Grade 7', 'Hubballi Rural', 'GMPS Hubballi Rural',
      340, 3, 2,
      ['k12-fractions', 'k12-shop-math', 'k12-geometry-measure', 'k12-water-cycle'],
      {
        'k12-fractions': { right: 5, wrong: 1 },
        'k12-shop-math': { right: 5, wrong: 1 },
        'k12-geometry-measure': { right: 6, wrong: 0 },
        'k12-water-cycle': { right: 2, wrong: 3 },
        'k12-health-hygiene': { right: 1, wrong: 2 }
      },
      { 'k12-fractions': 7, 'k12-shop-math': 7, 'k12-geometry-measure': 7, 'k12-water-cycle': 1 },
      {
        'course-rural-math': {
          title: 'Rainwater Tank Volume & Roof Catchment Estimator',
          amount: 22000,
          summary: 'Size low-cost rainwater tanks for rural homes and pursue Diploma in Architecture.',
          guardianConsent: true
        }
      }
    )
  ];

  const INITIAL_ACCOUNTS = [
    { loginId: 'VS-STU-101', role: 'student', profileId: 'child-1', name: 'Aarav N.', label: 'Grade 7 · Kundgol' },
    { loginId: 'VS-STU-102', role: 'student', profileId: 'child-2', name: 'Meera N.', label: 'Grade 8 · Navalgund' },
    { loginId: 'VS-STU-103', role: 'student', profileId: 'child-3', name: 'Kavya S.', label: 'Grade 8 · Dharwad Rural' },
    { loginId: 'VS-STU-104', role: 'student', profileId: 'child-4', name: 'Raju M.', label: 'Grade 6 · Kundgol' },
    { loginId: 'VS-STU-105', role: 'student', profileId: 'child-5', name: 'Ananya K.', label: 'Grade 7 · Hubballi Rural' },
    { loginId: 'VS-TCH-201', role: 'teacher', teacherId: 'VS-TCH-201', name: 'Smt. Savitri Rao', label: 'Rural Science Teacher · Kundgol' },
    { loginId: 'VS-TCH-202', role: 'teacher', teacherId: 'VS-TCH-202', name: 'Shri Mahesh Patil', label: 'Rural Math Teacher · Navalgund' },
    { loginId: 'VS-GOV-301', role: 'gov', name: 'Shri R. Deshpande (BEO)', label: 'Gov Sanction Officer · Education Dept' }
  ];

  const INITIAL_NOMINATIONS = [
    {
      id: 'NOM-2027-101',
      courseId: 'course-agri-science',
      courseTitle: 'Water, Soil & Community Health Science',
      studentId: 'VS-STU-101',
      profileId: 'child-1',
      studentName: 'Aarav N.',
      grade: 'Grade 7',
      village: 'Kundgol',
      school: 'GHPS Kundgol',
      rank: 1,
      score: 94,
      grade_letter: 'A+',
      accuracy: 94,
      completion: 100,
      authority: 'District Rural Education & Social Welfare Directorate',
      guardianConsent: true,
      project: {
        title: 'Low-Cost Clay Pot Drip & Borewell Recharge Filter',
        amount: 24000,
        summary: 'Build a demonstration recharge filter for our village school handpump and pursue Higher Secondary Science (PCB).'
      },
      sanctionOrderNo: 'GO-EDU-2027-019',
      sanctionedAmount: 24000,
      remarks: 'Approved under Rural STEM Higher-Education Bridge Scheme (installment 1 ready).',
      submittedBy: 'Smt. Savitri Rao (VS-TCH-201)',
      submittedAt: Date.UTC(2026, 11, 28, 9, 30),
      status: 'sanctioned',
      history: [
        { status: 'submitted', at: Date.UTC(2026, 11, 28, 9, 30), by: 'VS-TCH-201', note: 'Top-3 verified performer reported to Government.' },
        { status: 'under_review', at: Date.UTC(2026, 11, 29, 11, 0), by: 'VS-GOV-301', note: 'Project proposal & school attendance verified.' },
        { status: 'sanctioned', at: Date.UTC(2026, 11, 31, 15, 15), by: 'VS-GOV-301', note: 'Sanction Order GO-EDU-2027-019 granted (₹24,000).' }
      ]
    }
  ];

  const INITIAL_HUB_REQUESTS = [
    {
      id: 'HUB-2027-01',
      orderType: 'Official Teaching Order',
      teacherId: 'VS-TCH-201',
      venueId: 'venue-phc-kundgol',
      topicId: 'k12-health-hygiene',
      courseId: 'course-agri-science',
      date: '2027-01-04',
      time: '16:00',
      durationMins: 60,
      filters: { village: 'Kundgol', grade: 'all', weakTopicId: '' },
      studentIds: ['VS-STU-101', 'VS-STU-104'],
      rsvps: { 'VS-STU-101': true },
      notes: 'Evening practical lecture on clean drinking water, ORS preparation, and community health for Kundgol students at PHC.',
      status: 'invites_sent',
      history: [
        { status: 'requested', at: Date.UTC(2026, 11, 30, 10, 0), by: 'Coordinator', note: 'Order sent to Smt. Savitri Rao for PHC Kundgol lecture.' },
        { status: 'accepted', at: Date.UTC(2026, 11, 30, 13, 20), by: 'VS-TCH-201', note: 'Accepted by Smt. Savitri Rao.' },
        { status: 'invites_sent', at: Date.UTC(2026, 11, 30, 14, 0), by: 'VS-TCH-201', note: '2 nearby students invited to PHC Kundgol hub.' }
      ]
    },
    {
      id: 'HUB-2027-02',
      orderType: 'Community Lecture Request',
      teacherId: 'VS-TCH-202',
      venueId: 'venue-soc-navalgund',
      topicId: 'k12-fractions',
      courseId: 'course-rural-math',
      date: '2027-01-06',
      time: '10:30',
      durationMins: 75,
      filters: { village: 'all', grade: 'all', weakTopicId: 'k12-fractions' },
      studentIds: ['VS-STU-104'],
      rsvps: {},
      notes: 'Remedial hands-on fractions & market measurement workshop at Gram Panchayat Cooperative Society Hall.',
      status: 'requested',
      history: [
        { status: 'requested', at: Date.UTC(2026, 11, 31, 16, 0), by: 'Coordinator', note: 'Request dispatched to Shri Mahesh Patil.' }
      ]
    }
  ];

  // Pre-seed per-login sessions so each sample Login ID immediately demonstrates resuming its previous lesson/course task!
  const INITIAL_SESSIONS = {
    'VS-STU-101': {
      view: 'student',
      tab: 'courses',
      activeTopicId: 'k12-geometry-measure',
      activeCourseId: 'course-rural-math',
      quiz: null,
      scrollY: 0,
      updatedAt: Date.UTC(2026, 11, 31, 17, 10)
    },
    'VS-STU-102': {
      view: 'student',
      tab: 'learn',
      activeTopicId: 'k12-smart-farming',
      activeCourseId: 'course-agri-science',
      quiz: null,
      scrollY: 0,
      updatedAt: Date.UTC(2026, 11, 31, 18, 5)
    },
    'VS-STU-104': {
      view: 'student',
      tab: 'quiz',
      activeTopicId: 'k12-water-cycle',
      activeCourseId: 'course-agri-science',
      quiz: {
        topicId: 'k12-water-cycle',
        difficulty: 'medium',
        step: 1,
        maxSteps: 3,
        usedLevels: ['medium'],
        selected: null,
        hintLevel: 1,
        score: 1,
        done: false,
        currentQ: TOPICS.find(tp => tp.id === 'k12-water-cycle').questions.hard[0],
        history: [{ diff: 'medium', correct: true }]
      },
      scrollY: 0,
      updatedAt: Date.UTC(2026, 11, 31, 16, 40)
    },
    'VS-TCH-201': {
      view: 'hubs',
      tab: 'home',
      activeTopicId: 'k12-health-hygiene',
      activeCourseId: 'course-agri-science',
      quiz: null,
      scrollY: 0,
      updatedAt: Date.UTC(2026, 11, 31, 15, 0)
    },
    'VS-GOV-301': {
      view: 'sanctions',
      tab: 'home',
      activeTopicId: 'k12-water-cycle',
      activeCourseId: 'course-agri-science',
      quiz: null,
      scrollY: 0,
      updatedAt: Date.UTC(2026, 11, 31, 15, 30)
    }
  };

  const DEFAULT_STATE = {
    view: 'student',
    tab: 'courses',
    lang: 'en',
    subjectFilter: 'all',
    online: true,
    autoResume: true,
    autoNotifyGov: false,
    activeLoginId: 'VS-STU-101',
    activeProfileId: 'child-1',
    activeTopicId: 'k12-geometry-measure',
    activeCourseId: 'course-rural-math',
    selectedSanctionCourseId: 'course-agri-science',
    downloadedPacks: TOPICS.filter(t => t.defaultDownloaded).map(t => t.id),
    pendingSync: [],
    accounts: INITIAL_ACCOUNTS,
    profiles: INITIAL_PROFILES,
    teachers: INITIAL_TEACHERS,
    nominations: INITIAL_NOMINATIONS,
    hubRequests: INITIAL_HUB_REQUESTS,
    sessionsByLogin: INITIAL_SESSIONS,
    roster: [
      { id: 'VS-STU-101', name: 'Aarav N.', grade: 'Grade 7 · Kundgol', status: 'Verified', sync: 'Synced' },
      { id: 'VS-STU-102', name: 'Meera N.', grade: 'Grade 8 · Navalgund', status: 'Verified', sync: 'Synced' },
      { id: 'VS-STU-103', name: 'Kavya S.', grade: 'Grade 8 · Dharwad Rural', status: 'Verified', sync: 'Synced' },
      { id: 'VS-STU-104', name: 'Raju M.', grade: 'Grade 6 · Kundgol', status: 'Verified', sync: 'Offline (1 pending)' },
      { id: 'VS-STU-105', name: 'Ananya K.', grade: 'Grade 7 · Hubballi Rural', status: 'Verified', sync: 'Synced' }
    ]
  };

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const legacy = JSON.parse(localStorage.getItem('vidyasetu_k12_v2') || 'null');
        const migrated = migrateLegacyProfiles(legacy);
        if (!migrated) return structuredClone(DEFAULT_STATE);
        return {
          ...structuredClone(DEFAULT_STATE),
          ...migrated,
          accounts: [...migrated.accounts, ...INITIAL_ACCOUNTS.filter(a => a.role !== 'student')],
          sessionsByLogin: {},
          lang: legacy.lang || 'en',
          downloadedPacks: legacy.downloadedPacks || [],
          packContents: legacy.packContents || {},
          pendingSync: legacy.pendingSync || [],
          roster: legacy.roster || []
        };
      }
      const parsed = JSON.parse(raw);
      return {
        ...structuredClone(DEFAULT_STATE),
        ...parsed,
        accounts: parsed.accounts?.length ? parsed.accounts : structuredClone(INITIAL_ACCOUNTS),
        profiles: parsed.profiles?.length ? parsed.profiles : structuredClone(INITIAL_PROFILES),
        teachers: parsed.teachers?.length ? parsed.teachers : structuredClone(INITIAL_TEACHERS),
        nominations: parsed.nominations || structuredClone(INITIAL_NOMINATIONS),
        hubRequests: parsed.hubRequests || structuredClone(INITIAL_HUB_REQUESTS),
        sessionsByLogin: { ...structuredClone(INITIAL_SESSIONS), ...(parsed.sessionsByLogin || {}) }
      };
    } catch {
      return structuredClone(DEFAULT_STATE);
    }
  }

  let state = loadState();
  state.simulatedOffline = Boolean(state.simulatedOffline);
  state.online = navigator.onLine && !state.simulatedOffline;
  state.profiles.forEach(profile => {
    profile.reviewDueAt ||= {};
    profile.projects ||= {};
    profile.quizAttempts ||= {};
    refreshWeek(profile);
  });
  state.packContents ||= {};
  for (const id of state.downloadedPacks) {
    if (!state.packContents[id]) state.packContents[id] = TOPICS.find(tp => tp.id === id);
  }

  let syncing = false;
  let remoteStats = null;
  let activeGlossaryIdx = null;
  let bannerMsg = null;
  let resumeNotice = null;
  let activeLetterModal = null; // string text to preview in modal or inline
  let showAddChildForm = false;
  let isSpeaking = false;
  let quiz = null;
  let hubFormDraft = {
    orderType: 'Official Teaching Order',
    teacherId: 'VS-TCH-201',
    venueId: 'venue-hosp-dharwad',
    courseId: 'course-agri-science',
    topicId: 'k12-health-hygiene',
    date: '2027-01-08',
    time: '15:30',
    durationMins: 60,
    village: 'all',
    grade: 'all',
    weakTopicId: 'k12-health-hygiene',
    notes: 'Practical interactive community lecture for nearby rural schoolchildren.'
  };

  const STUDENT_TABS = ['home', 'courses', 'learn', 'quiz', 'invites', 'packs', 'stats'];
  const ALL_VIEWS = ['landing', 'student', 'sanctions', 'hubs', 'educator'];

  function saveState(recordSession = true) {
    if (recordSession && state.activeLoginId) {
      state.sessionsByLogin[state.activeLoginId] = snapshotSession(state, quiz, window.scrollY || 0);
    }
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
  }

  function t(k) { return (I18N[state.lang] && I18N[state.lang][k]) || I18N.en[k] || k; }
  function loc(obj) { return obj ? (obj[state.lang] || obj.en || '') : ''; }
  function esc(str) {
    return String(str ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  }

  function currentAccount() {
    return state.accounts.find(a => a.loginId === state.activeLoginId) || state.accounts[0];
  }
  function currentProfile() {
    return state.profiles.find(p => p.id === state.activeProfileId) || state.profiles[0];
  }
  function getCourse(id) {
    return COURSES.find(c => c.id === id) || COURSES[0];
  }
  function getTopic(id) {
    const topic = TOPICS.find(tp => tp.id === id) || TOPICS[0];
    if (!state.online && state.packContents[id]) {
      return { ...state.packContents[id], generateQuestion: topic.generateQuestion };
    }
    return topic;
  }
  function topicTitleEn(id) { return TOPICS.find(tp => tp.id === id)?.title?.en || id; }
  function courseTitleEn(id) { return COURSES.find(c => c.id === id)?.title?.en || id; }
  function canAccessTopic(id) { return state.online || state.downloadedPacks.includes(id); }

  function allStudentPairs() {
    return state.profiles.map(profile => {
      const acc = state.accounts.find(a => a.profileId === profile.id) || {
        loginId: profile.loginId || profile.id.toUpperCase(),
        name: profile.name,
        grade: profile.grade,
        village: profile.village || 'Kundgol'
      };
      return {
        account: {
          id: acc.loginId,
          loginId: acc.loginId,
          name: profile.name,
          grade: profile.grade,
          village: profile.village || 'Kundgol',
          school: profile.school || 'Rural Govt School'
        },
        profile
      };
    });
  }

  /* ---------------- PER-LOGIN AUTO-RESUME ENGINE ---------------- */
  function signInWithLoginId(rawId, { announce = true } = {}) {
    const cleanId = String(rawId || '').trim().toUpperCase();
    if (!cleanId) return;
    stopAudio();

    // Persist outgoing login's snapshot before switching
    if (state.activeLoginId && state.activeLoginId !== cleanId) {
      state.sessionsByLogin[state.activeLoginId] = snapshotSession(state, quiz, window.scrollY || 0);
    }

    let account = state.accounts.find(a => a.loginId.toUpperCase() === cleanId);
    if (!account) {
      // Dynamically create a new student Login ID so any custom ID works immediately!
      const newProfId = 'child-' + Date.now();
      const newProf = makeProfile(
        newProfId, cleanId, `Learner ${cleanId}`, 'Grade 7', 'Dharwad Rural', 'Govt High School',
        0, 0, 2, [], {}, {}, {}
      );
      state.profiles.push(newProf);
      account = { loginId: cleanId, role: 'student', profileId: newProfId, name: newProf.name, label: 'Grade 7 · Dharwad Rural' };
      state.accounts.push(account);
      if (!state.roster.some(r => r.id === cleanId)) {
        state.roster.unshift({ id: cleanId, name: newProf.name, grade: 'Grade 7 · Dharwad Rural', status: 'Verified', sync: 'On device' });
      }
    }

    state.activeLoginId = account.loginId;
    if (account.profileId) state.activeProfileId = account.profileId;

    const saved = state.sessionsByLogin[account.loginId];
    const restored = state.autoResume
      ? restorableSession(saved, STUDENT_TABS, id => TOPICS.some(tp => tp.id === id))
      : null;

    if (restored) {
      state.view = ALL_VIEWS.includes(restored.view) ? restored.view : (account.role === 'teacher' ? 'hubs' : account.role === 'gov' ? 'sanctions' : 'student');
      state.tab = restored.tab || 'courses';
      if (restored.activeTopicId) state.activeTopicId = restored.activeTopicId;
      if (restored.activeCourseId) state.activeCourseId = restored.activeCourseId;
      quiz = restored.quiz ? JSON.parse(JSON.stringify(restored.quiz)) : null;
      const summaryDesc = describeSession(restored, topicTitleEn, courseTitleEn);
      if (announce) {
        resumeNotice = {
          loginId: account.loginId,
          name: account.name,
          task: summaryDesc,
          updatedAt: restored.updatedAt || Date.now()
        };
      }
      saveState(false);
      render();
      if (restored.scrollY) {
        requestAnimationFrame(() => window.scrollTo({ top: restored.scrollY, behavior: 'smooth' }));
      }
    } else {
      quiz = null;
      if (account.role === 'teacher') state.view = 'hubs';
      else if (account.role === 'gov') state.view = 'sanctions';
      else { state.view = 'student'; state.tab = 'courses'; }
      resumeNotice = announce ? {
        loginId: account.loginId,
        name: account.name,
        task: 'Fresh session started — your progress will auto-resume next time you open VidyaSetu.',
        updatedAt: Date.now()
      } : null;
      saveState(true);
      render();
    }
  }

  function nextCourseActionFor(profile, course) {
    for (const topicId of course.topicIds) {
      if (!profile.completedCards.includes(topicId)) {
        return { kind: 'learn', topicId, label: `Resume Lesson: ${loc(getTopic(topicId).title)}` };
      }
      const st = profile.topicStats?.[topicId];
      if (!st || (st.right + st.wrong) === 0) {
        return { kind: 'quiz', topicId, label: `Take Pending Quiz: ${loc(getTopic(topicId).title)}` };
      }
    }
    const weakId = [...course.topicIds].sort((a, b) => topicAccuracyFor(profile, a) - topicAccuracyFor(profile, b))[0];
    return { kind: 'quiz', topicId: weakId, label: `Boost Course Score: ${loc(getTopic(weakId).title)}` };
  }

  function topicAccuracyFor(profile, id) {
    const s = (profile.topicStats && profile.topicStats[id]) || { right: 0, wrong: 0 };
    return accuracy(s.right, s.wrong);
  }

  function cohortAccuracy(id) {
    if (remoteStats && (remoteStats[id]?.right || remoteStats[id]?.wrong)) {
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

  /* ---------------- AUDIO READ-ALOUD ---------------- */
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
        <span>Offline Mode Active — Downloaded K–12 courses &amp; packs run locally. Sync queues until reconnected.</span>
        <button class="btn btn-sm" id="btn-banner-online">Reconnect &amp; Sync</button>
      </div>`);
    }
    if (resumeNotice) {
      items.push(`<div class="banner-box" role="status" id="resume-toast">
        <span><strong>Auto-Resumed (${esc(resumeNotice.loginId)} · ${esc(resumeNotice.name)}):</strong> ${esc(resumeNotice.task)}</span>
        <div class="flex-row">
          <button class="btn btn-sm" id="btn-switch-login-banner">Switch Login ID</button>
          <button class="btn btn-sm" id="btn-resume-dismiss" aria-label="Dismiss resume notice">✕</button>
        </div>
      </div>`);
    }
    if (bannerMsg) {
      items.push(`<div class="banner-box ${bannerMsg.warn ? 'warn' : ''}" role="status">
        <span>${esc(bannerMsg.text)}</span>
        <button class="btn btn-sm" id="btn-banner-close" aria-label="Dismiss">✕</button>
      </div>`);
    }
    area.innerHTML = items.join('');
    const c = document.getElementById('btn-banner-close');
    if (c) c.onclick = () => { bannerMsg = null; renderBanner(); };
    const r = document.getElementById('btn-banner-online');
    if (r) r.onclick = toggleOnline;
    const rd = document.getElementById('btn-resume-dismiss');
    if (rd) rd.onclick = () => { resumeNotice = null; renderBanner(); };
    const sw = document.getElementById('btn-switch-login-banner');
    if (sw) sw.onclick = openLoginModal;
  }

  /* ---------------- REMOTE SYNC HELPERS ---------------- */
  async function syncQueue() {
    if (syncing || !state.online || !state.pendingSync.length) return;
    syncing = true;
    try {
      for (const event of [...state.pendingSync]) {
        if (!event.id) {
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
      /* Saved locally; will retry next connection. */
    } finally {
      syncing = false;
      render();
    }
  }

  async function loadSummary() {
    if (!state.online) return;
    try {
      const response = await fetch('/api/summary');
      if (response.ok) {
        const data = await response.json();
        if (data?.totals && Object.keys(data.totals).length > 0) remoteStats = data.totals;
      }
    } catch {}
  }

  async function loadCatalog() {
    if (!state.online) return;
    try {
      const response = await fetch('/api/catalog');
      if (!response.ok) return;
      const { topics } = await response.json();
      if (!Array.isArray(topics) || !topics.length) return;
      const generators = new Map(TOPICS.filter(tp => tp.generateQuestion).map(tp => [tp.id, tp.generateQuestion]));
      const merged = [...TOPICS];
      for (const tp of topics) {
        if (!tp?.id || !tp?.title) continue;
        if (generators.has(tp.id)) tp.generateQuestion = generators.get(tp.id);
        const idx = merged.findIndex(existing => existing.id === tp.id);
        if (idx >= 0) merged[idx] = tp;
        else merged.push(tp);
        if (state.downloadedPacks.includes(tp.id)) state.packContents[tp.id] = tp;
      }
      TOPICS.splice(0, TOPICS.length, ...merged);
      saveState(false);
      if (!quiz) render();
    } catch {}
  }

  async function loadProgramDirectory() {
    if (!state.online) return;
    try {
      const response = await fetch('/api/programs');
      if (!response.ok) return;
      const { courses, venues } = await response.json();
      if (Array.isArray(courses) && courses.length) COURSES.splice(0, COURSES.length, ...courses);
      if (Array.isArray(venues) && venues.length) HUB_VENUES.splice(0, HUB_VENUES.length, ...venues);
      if (!quiz) render();
    } catch {}
  }

  function updateConnection() {
    state.online = navigator.onLine && !state.simulatedOffline;
    saveState();
    render();
    if (state.online) {
      void syncQueue();
      void loadProgramDirectory();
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

  /* ---------------- NOMINATION & AUTO-NOTIFY ENGINE ---------------- */
  function submitNominationForRow(course, row, submittedBy = currentAccount().loginId) {
    const existing = state.nominations.find(n => n.courseId === course.id && n.studentId === row.account.loginId);
    if (existing) return { created: false, nomination: existing };
    const proj = row.profile.projects?.[course.id] || {
      title: `${course.title.en} Community Project`,
      amount: course.defaultGrant,
      summary: `Pursuing ${course.pathway} after completing all modules with ${row.score}/100.`,
      guardianConsent: true
    };
    const nom = {
      id: `NOM-2027-${100 + state.nominations.length + 1}`,
      courseId: course.id,
      courseTitle: course.title.en,
      studentId: row.account.loginId,
      profileId: row.profile.id,
      studentName: row.profile.name,
      grade: row.profile.grade,
      village: row.profile.village || 'Kundgol',
      school: row.profile.school || 'Rural Govt School',
      rank: row.rank,
      score: row.score,
      grade_letter: row.grade,
      accuracy: row.accuracy,
      completion: row.completion,
      authority: course.authority,
      guardianConsent: proj.guardianConsent !== false,
      project: {
        title: proj.title,
        amount: Number(proj.amount || course.defaultGrant),
        summary: proj.summary
      },
      sanctionOrderNo: '',
      sanctionedAmount: 0,
      remarks: 'Awaiting Government Directorate review for higher-education project sanction.',
      submittedBy,
      submittedAt: Date.now(),
      status: 'submitted',
      history: [
        { status: 'submitted', at: Date.now(), by: submittedBy, note: `Ranked #${row.rank} (${row.score}/100) — reported to Government for higher-education project sanction.` }
      ]
    };
    state.nominations.unshift(nom);
    return { created: true, nomination: nom };
  }

  function maybeAutoNotifyTopPerformers() {
    if (!state.autoNotifyGov) return 0;
    let count = 0;
    for (const course of COURSES) {
      const top3 = topPerformers(rankCourse(allStudentPairs(), course), 3);
      if (top3.length === 3) {
        for (const row of top3) {
          if (submitNominationForRow(course, row, 'Auto-Tracker').created) count += 1;
        }
      }
    }
    return count;
  }

  /* ---------------- ADAPTIVE QUIZ ENGINE ---------------- */
  function getQuestionFor(tp, diff) {
    if (tp.hasGenerator && tp.generateQuestion) return tp.generateQuestion(diff);
    const questions = tp.questions[diff];
    const q = questions[Math.floor(Math.random() * questions.length)];
    if (typeof q.q !== 'object') return q;
    const translate = value => typeof value === 'object' ? loc(value) : value;
    return { ...q, q: translate(q.q), options: q.options.map(translate),
      hint1: translate(q.hint1), hint2: translate(q.hint2), explain: translate(q.explain) };
  }

  function startQuizFor(topicId, courseId = state.activeCourseId) {
    stopAudio();
    if (!canAccessTopic(topicId)) {
      showBanner(t('offlineBlocked'), true);
      return;
    }
    const tp = getTopic(topicId);
    state.activeTopicId = topicId;
    if (courseId) state.activeCourseId = courseId;
    state.view = 'student';
    state.tab = 'quiz';
    quiz = {
      topicId: tp.id,
      courseId: state.activeCourseId,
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
      prof.quizAttempts ||= {};
      prof.quizAttempts[quiz.topicId] = (prof.quizAttempts[quiz.topicId] || 0) + 1;
      const curInt = prof.reviewInterval[quiz.topicId] || 1;
      const review = nextReview(curInt, quiz.score);
      prof.reviewInterval[quiz.topicId] = review.days;
      prof.reviewDueAt ||= {};
      prof.reviewDueAt[quiz.topicId] = review.dueAt;
      recordAttempt(prof, quiz.topicId, quiz.score);
      state.pendingSync.push({ id: crypto.randomUUID(), topic_id: quiz.topicId, correct: quiz.score, total: quiz.maxSteps });
      const autoSent = maybeAutoNotifyTopPerformers();
      if (autoSent > 0) {
        showBanner(`Course milestone! Top-3 performers added to the local demo nomination desk (${autoSent} new nomination).`);
      }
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
    saveState();
    render();
  }

  /* ---------------- UI SWITCH HELPER ---------------- */
  function renderSwitch({ id, checked, label, accent = false, dataAttr = '' }) {
    return `
      <button type="button" class="ui-switch ${accent ? 'accent' : ''}" role="switch" aria-checked="${Boolean(checked)}" ${id ? `id="${id}"` : ''} ${dataAttr}>
        <span class="ui-switch-track" aria-hidden="true"><span class="ui-switch-thumb"></span></span>
        <span>${label}</span>
      </button>
    `;
  }

  /* ---------------- VIEW 1: MISSION LANDING ---------------- */
  function renderLanding() {
    const acc = currentAccount();
    const saved = state.sessionsByLogin[acc.loginId];
    const resumeText = describeSession(saved, topicTitleEn, courseTitleEn);
    const sanctionedCount = state.nominations.filter(n => n.status === 'sanctioned' || n.status === 'disbursed').length;
    const activeHubs = state.hubRequests.filter(h => h.status !== 'cancelled').length;

    return `
      <section class="hero">
        <div>
          <h1>${t('heroTitle')}</h1>
          <p class="muted" style="font-size:1.03rem;">${t('heroSub')}</p>
          <div class="flex-row mt-2">
            <button class="btn btn-primary" id="cta-student">${t('heroCtaStudent')}</button>
            <button class="btn btn-accent" id="cta-sanctions">${t('heroCtaSanctions')}</button>
            <button class="btn" id="cta-hubs">${t('heroCtaHubs')}</button>
          </div>
          <div class="flex-row mt-2">
            <span class="badge badge-primary">Active Login: ${esc(acc.loginId)} (${esc(acc.name)})</span>
            ${resumeText ? `<span class="badge badge-accent">Saved Task: ${esc(resumeText)}</span>` : ''}
          </div>
        </div>
        <div class="stat-row">
          <div class="stat-box"><div class="stat-val">${COURSES.length} Courses</div><div class="stat-lbl">${TOPICS.length} Offline K–12 Modules</div></div>
          <div class="stat-box"><div class="stat-val">Top 3</div><div class="stat-lbl">Gov Higher-Ed Sanctions (${sanctionedCount} Approved)</div></div>
          <div class="stat-box"><div class="stat-val">${HUB_VENUES.length} Hubs</div><div class="stat-lbl">Govt Hospitals &amp; Societies (${activeHubs} Orders)</div></div>
          <div class="stat-box"><div class="stat-val">1-Tap</div><div class="stat-lbl">Login ID Task Auto-Resume</div></div>
        </div>
      </section>

      <section>
        <h2>Three Connected Pillars for Rural Student Advancement</h2>
        <div class="grid-3 mt-2">
          <article class="card">
            <span class="badge badge-primary mb-1">01 · Courses &amp; Gov Sanctions</span>
            <h3>Top-3 Merit Grants for Higher Study</h3>
            <p class="muted small">Children complete structured rural courses and propose a community project. Once performance is tracked properly, the Top 3 performers are reported to the Government for project &amp; higher-education sanctions.</p>
            <button class="btn btn-sm btn-primary mt-1" id="card-goto-sanctions">Open Sanctions Desk →</button>
          </article>
          <article class="card">
            <span class="badge badge-accent mb-1">02 · Community Teaching Hubs</span>
            <h3>Lectures at Govt Hospitals &amp; Societies</h3>
            <p class="muted small">Send teaching orders or requests to rural teachers to conduct live classes at a nearby Government Hospital or Government Society hall, and invite matched rural students with RSVP tracking.</p>
            <button class="btn btn-sm btn-accent mt-1" id="card-goto-hubs">Dispatch Teacher Order →</button>
          </article>
          <article class="card">
            <span class="badge mb-1">03 · Per-Login Continuity</span>
            <h3>Instant Lesson &amp; Course Resume</h3>
            <p class="muted small">Every Login ID remembers its exact initiated lesson card, mid-quiz question, or active course project—even after closing the browser or sharing a single family phone.</p>
            <button class="btn btn-sm mt-1" id="card-goto-login">Switch / Test Login ID →</button>
          </article>
        </div>
      </section>
    `;
  }

  /* ---------------- VIEW 2: STUDENT APP ---------------- */
  function renderResumeSpotlight() {
    const acc = currentAccount();
    const prof = currentProfile();
    const course = getCourse(state.activeCourseId);
    const nextAct = nextCourseActionFor(prof, course);
    const mySanctions = state.nominations.filter(n => n.studentId === acc.loginId && (n.status === 'sanctioned' || n.status === 'disbursed'));
    const myInvites = state.hubRequests.filter(h => (h.status === 'invites_sent' || h.status === 'completed') && h.studentIds.includes(acc.loginId));

    return `
      <div class="resume-spotlight">
        <div>
          <div class="flex-row mb-1">
            <span class="badge" style="background:rgba(255,255,255,0.18); color:#fff; border-color:rgba(255,255,255,0.3);">Login ID: ${esc(acc.loginId)}</span>
            <span class="badge" style="background:rgba(255,255,255,0.18); color:#fff; border-color:rgba(255,255,255,0.3);">Course: ${esc(loc(course.title))}</span>
            ${mySanctions.length ? `<span class="badge" style="background:#FEF08A; color:#713F12; border-color:transparent;">★ Gov Sanction Approved (₹${Number(mySanctions[0].sanctionedAmount).toLocaleString('en-IN')})</span>` : ''}
            ${myInvites.length ? `<span class="badge" style="background:#FFEDD5; color:#9A3412; border-color:transparent;">📍 ${myInvites.length} Hub Lecture Invite</span>` : ''}
          </div>
          <h3 style="margin:0; font-size:1.18rem;">Welcome back, ${esc(prof.name)} — Continue where you left off</h3>
          <div class="muted-light">${esc(nextAct.label)}</div>
        </div>
        <div class="flex-row">
          <button class="btn btn-light btn-sm" id="btn-spotlight-resume" data-kind="${nextAct.kind}" data-topic="${nextAct.topicId}">
            ${esc(nextAct.label)} →
          </button>
          ${myInvites.length ? `<button class="btn btn-accent btn-sm" id="btn-spotlight-invites">View Hub Invite (${myInvites.length})</button>` : ''}
        </div>
      </div>
    `;
  }

  function renderStudentHome() {
    const prof = currentProfile();
    const active = getTopic(state.activeTopicId);
    const dueList = dueTopicsFor(prof);
    const recommended = recommendTopics(prof, TOPICS.map(tp => tp.id)).slice(0, 3);
    const list = state.subjectFilter === 'all' ? TOPICS : TOPICS.filter(tp => tp.subjectKey === state.subjectFilter);

    return `
      ${renderResumeSpotlight()}

      ${showAddChildForm ? `
        <div class="card-muted mb-2">
          <h3>Register Another Learner &amp; Login ID on This Shared Phone</h3>
          <div class="grid-4 mt-1">
            <div><label for="new-child-name">Child Name</label><input type="text" id="new-child-name" placeholder="e.g. Kiran P."></div>
            <div><label for="new-child-grade">Class / Grade</label><input type="text" id="new-child-grade" placeholder="e.g. Grade 7"></div>
            <div><label for="new-child-village">Village</label><input type="text" id="new-child-village" placeholder="e.g. Kundgol"></div>
            <div style="display:flex; align-items:flex-end; gap:0.5rem;">
              <button class="btn btn-primary btn-sm" id="btn-save-child">Create Login</button>
              <button class="btn btn-sm" id="btn-cancel-child">Cancel</button>
            </div>
          </div>
        </div>
      ` : ''}

      <div class="grid-4 mb-2">
        <div class="stat-box">
          <div class="stat-val">${prof.weeklyDone}/${prof.weeklyGoal}</div>
          <div class="stat-lbl">${t('weeklyLbl')} (${esc(prof.name)})</div>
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
          <span class="badge badge-primary">Active Lesson · ${esc(prof.name)} (${esc(prof.grade)})</span>
          <h2 class="mt-1">${loc(active.title)}</h2>
          <p class="muted small">${loc(active.subject)} · ${active.grade} · ${active.minutes} min ${active.hasGenerator ? '· Randomized Math' : ''}</p>
          <div class="flex-row">
            <button class="btn btn-primary" data-open-topic="${active.id}">Open Audio Card</button>
            <button class="btn" data-start-quiz="${active.id}">${t('startQuiz')}</button>
          </div>
        </article>

        <article class="card-muted">
          <span class="badge badge-accent">Higher-Education Pathway</span>
          <h3 class="mt-1">Structured Rural Courses (${COURSES.length})</h3>
          <p class="small muted">Finish all lessons &amp; quizzes in a course to earn a verified score. Top 3 performers are nominated to the Government for higher-education project sanctions.</p>
          <div class="flex-row">
            <button class="btn btn-accent btn-sm" id="btn-home-courses">Open My Courses &amp; Projects →</button>
          </div>
        </article>
      </div>

      <article class="card mb-2">
        <h3>Suggested next practice</h3>
        <p class="muted small">Based on reviews due, recent accuracy and topics not yet practised.</p>
        <div class="flex-row">
          ${recommended.map(item => `<button class="btn btn-sm" data-open-topic="${item.id}">${esc(loc(getTopic(item.id).title))} · ${item.reason}</button>`).join('')}
        </div>
      </article>
      <h2>Rural K–12 Topic Library</h2>
      <div class="filter-bar" role="group" aria-label="Filter by subject">
        ${[['all','All Subjects'],['math','Math (Dynamic)'],['science','Science & Health'],['english','English'],['digital','Digital Safety']].map(([k, lbl]) => `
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
                  ${isReviewDue(prof, tp.id) ? `<span class="badge badge-accent">Review due</span>` : `<span class="badge">Interval: ${interval}d</span>`}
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

  /* ---------------- STUDENT TAB: STRUCTURED COURSES & HIGHER-ED PROJECT ---------------- */
  function renderStudentCourses() {
    const prof = currentProfile();
    const acc = currentAccount();
    const activeCourse = getCourse(state.activeCourseId);
    const ranked = rankCourse(allStudentPairs(), activeCourse);
    const myRankRow = ranked.find(r => r.profile.id === prof.id) || courseProgress(prof, activeCourse);
    const myNom = state.nominations.find(n => n.courseId === activeCourse.id && n.studentId === acc.loginId);
    const proj = prof.projects?.[activeCourse.id] || {
      title: '',
      amount: activeCourse.defaultGrant,
      summary: '',
      guardianConsent: true
    };
    const nextAct = nextCourseActionFor(prof, activeCourse);

    return `
      <div class="grade-banner-teal">
        <div class="space-between">
          <div>
            <span class="badge" style="background:rgba(255,255,255,0.2); color:#fff; border-color:transparent;">Rural Merit Courses · ${esc(acc.loginId)}</span>
            <h2 class="mt-1" style="margin-bottom:0.25rem;">Structured Courses &amp; Higher-Education Project Track</h2>
            <p class="small">Complete every lesson card &amp; adaptive quiz in a course so your performance is <strong>Tracked Properly</strong>. Top 3 performers are submitted to the Government for project &amp; higher-study grants.</p>
          </div>
          <button class="btn btn-light btn-sm" id="btn-student-view-sanctions">View Top-3 Leaderboard →</button>
        </div>
      </div>

      <div class="grid-3 mb-2">
        ${COURSES.map(c => {
          const prog = courseProgress(prof, c);
          const isSelected = c.id === activeCourse.id;
          return `
            <article class="card topic-card" style="${isSelected ? 'border-color:var(--primary); box-shadow:var(--shadow-primary);' : ''}">
              <div>
                <div class="space-between mb-1">
                  <span class="badge mono">${c.code}</span>
                  <span class="badge ${prog.tracked ? 'badge-primary' : 'badge-accent'}">${prog.tracked ? '✓ Tracked Properly' : 'In Progress'}</span>
                </div>
                <h3>${loc(c.title)}</h3>
                <p class="small muted">${c.pathway}</p>
                <div class="space-between small mb-1">
                  <span>Score: <strong>${prog.score}/100 (${prog.grade})</strong></span>
                  <span>Lessons: <strong>${prog.completion}%</strong></span>
                </div>
                <div class="prog-track"><div class="prog-fill ${prog.score < 60 ? 'warn' : ''}" style="width:${prog.score}%"></div></div>
              </div>
              <div class="flex-row mt-1">
                <button class="btn btn-sm ${isSelected ? 'btn-primary' : ''}" data-select-course="${c.id}">
                  ${isSelected ? 'Active Course' : 'Open Course'}
                </button>
              </div>
            </article>
          `;
        }).join('')}
      </div>

      ${myNom ? `
        <div class="card mb-2" style="background:var(--grad-primary-soft); border-color:var(--primary);">
          <div class="space-between">
            <div>
              <span class="badge badge-solid">${esc(STATUS_LABELS[myNom.status] || myNom.status)}</span>
              <h3 class="mt-1" style="margin-bottom:0.2rem;">Government Nomination Ref: ${esc(myNom.id)} (Rank #${myNom.rank})</h3>
              <p class="small" style="margin-bottom:0;">
                Project: <strong>${esc(myNom.project?.title)}</strong> ·
                ${myNom.sanctionedAmount ? `Sanctioned Grant: <strong>₹${Number(myNom.sanctionedAmount).toLocaleString('en-IN')}</strong> (Order ${esc(myNom.sanctionOrderNo)})` : `Requested Support: ₹${Number(myNom.project?.amount || 0).toLocaleString('en-IN')}`}
              </p>
              ${myNom.remarks ? `<p class="small muted mt-1" style="margin-bottom:0;">Note: ${esc(myNom.remarks)}</p>` : ''}
            </div>
            <button class="btn btn-primary btn-sm" data-preview-letter="${myNom.id}">View Official Letter</button>
          </div>
        </div>
      ` : ''}

      <div class="grid-2">
        <section class="card-static">
          <div class="space-between mb-1">
            <div>
              <span class="badge badge-primary">${activeCourse.code} · Active Syllabus</span>
              <h3 class="mt-1">${loc(activeCourse.title)}</h3>
            </div>
            <span class="badge ${myRankRow.rank <= 3 && myRankRow.eligible ? 'badge-solid' : ''}">
              ${myRankRow.rank ? `Current Rank #${myRankRow.rank} · ${myRankRow.score}/100` : `${myRankRow.score}/100`}
            </span>
          </div>
          <p class="small muted">${esc(activeCourse.description)}</p>

          <div style="display:grid; gap:0.7rem;" class="mt-2">
            ${activeCourse.topicIds.map((tid, idx) => {
              const tp = getTopic(tid);
              const cardDone = prof.completedCards.includes(tid);
              const st = prof.topicStats?.[tid];
              const quizzed = st && (st.right + st.wrong) > 0;
              const accPct = topicAccuracyFor(prof, tid);
              return `
                <div class="card-muted space-between">
                  <div>
                    <div class="flex-row mb-1">
                      <span class="badge">Module ${idx + 1}</span>
                      <span class="badge ${cardDone ? 'badge-primary' : ''}">${cardDone ? '✓ Card Read' : 'Card Pending'}</span>
                      <span class="badge ${quizzed ? 'badge-primary' : 'badge-accent'}">${quizzed ? `✓ Quiz ${accPct}%` : 'Quiz Pending'}</span>
                    </div>
                    <strong>${loc(tp.title)}</strong>
                  </div>
                  <div class="flex-row">
                    <button class="btn btn-sm" data-course-learn="${tid}" data-course-id="${activeCourse.id}">Study Card</button>
                    <button class="btn btn-sm btn-primary" data-course-quiz="${tid}" data-course-id="${activeCourse.id}">Quiz</button>
                  </div>
                </div>
              `;
            }).join('')}
          </div>

          <div class="mt-2">
            <button class="btn btn-primary" id="btn-course-next-task" data-kind="${nextAct.kind}" data-topic="${nextAct.topicId}">
              ${esc(nextAct.label)} →
            </button>
          </div>
        </section>

        <section class="card-static">
          <span class="badge badge-accent">Higher-Education Project Sanction Plan</span>
          <h3 class="mt-1">My Project &amp; Higher-Study Proposal</h3>
          <p class="small muted">Attached automatically when you qualify among the Top 3 performers of <strong>${loc(activeCourse.title)}</strong> for government sanction review.</p>

          <div class="mt-1">
            <label for="proj-title">Student Project Title</label>
            <input type="text" id="proj-title" value="${esc(proj.title)}" placeholder="e.g. Solar Drip Model & Higher Secondary Science Plan">
          </div>
          <div class="mt-1">
            <label for="proj-amount">Requested Government Project &amp; Study Grant (₹)</label>
            <input type="number" id="proj-amount" min="1000" max="200000" step="500" value="${Number(proj.amount || activeCourse.defaultGrant)}">
          </div>
          <div class="mt-1">
            <label for="proj-summary">How This Supports Your Village &amp; Higher Education</label>
            <textarea id="proj-summary" rows="3" placeholder="Describe your village project prototype and which higher secondary / diploma / college course you aim to pursue...">${esc(proj.summary)}</textarea>
          </div>
          <div class="mt-2">
            ${renderSwitch({
              id: 'switch-guardian-consent',
              checked: proj.guardianConsent !== false,
              label: 'Parent / Guardian consent recorded for government scholarship nomination'
            })}
          </div>
          <div class="flex-row mt-2">
            <button class="btn btn-primary btn-sm" id="btn-save-project">Save Project Plan</button>
            <span class="small muted">Pathway: ${esc(activeCourse.pathway)}</span>
          </div>
        </section>
      </div>
    `;
  }

  /* ---------------- STUDENT TAB: LEARN ---------------- */
  function renderStudentLearn() {
    const prof = currentProfile();
    const tp = getTopic(state.activeTopicId);
    const isDl = state.downloadedPacks.includes(tp.id);
    const isDone = prof.completedCards.includes(tp.id);
    const parentCourse = COURSES.find(c => c.id === state.activeCourseId && c.topicIds.includes(tp.id))
      || COURSES.find(c => c.topicIds.includes(tp.id));

    return `
      <div class="space-between mb-2">
        <div class="flex-row">
          <span class="badge">${tp.grade}</span>
          <span class="badge mono">${tp.sizeKb} KB</span>
          <span class="badge ${isDl ? 'badge-primary' : ''}">${isDl ? t('downloaded') : 'Online only'}</span>
          ${parentCourse ? `<span class="badge badge-accent">Course: ${esc(loc(parentCourse.title))}</span>` : ''}
        </div>
        <select id="topic-select" aria-label="Select K-12 topic" style="max-width:310px;">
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
        <article class="card-static">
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
          ${tp.id === 'k12-newtons-laws' ? `<p class="muted small">Draft lesson · teacher review pending. <a href="https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/newtons-laws-of-motion/" target="_blank" rel="noopener">NASA reference</a></p><section id="motion-lab" class="card-muted mt-2"></section>` : ''}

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
            ${parentCourse ? `<button class="btn btn-sm" id="btn-back-course">Back to Course</button>` : ''}
          </div>
        </article>
      `}
    `;
  }

  /* ---------------- STUDENT TAB: QUIZ ---------------- */
  function renderStudentQuiz() {
    if (!quiz) {
      return `
        <div class="card-static">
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
        <article class="card-static">
          <span class="badge badge-primary">Quiz Complete · ${esc(prof.name)}</span>
          <h2 class="mt-1">${loc(tp.title)} — Summary</h2>
          <p style="font-size:1.35rem; font-weight:850; color:var(--primary);">Score: ${quiz.score} / ${quiz.maxSteps} (${pct}%)</p>
          <p class="muted small">
            Next spaced-repetition review scheduled in <strong>${nextInt} day${nextInt > 1 ? 's' : ''}</strong>.
            ${state.pendingSync.length ? 'Saved locally — queued to sync when online.' : 'Practice summary synced.'}
          </p>
          <div class="flex-row mt-2">
            ${quiz.history.map((h, i) => `<span class="badge ${h.correct ? 'badge-primary' : 'badge-bad'}">Q${i + 1} (${h.diff}): ${h.correct ? '✓' : '✕'}</span>`).join('')}
          </div>
          <div class="flex-row mt-3">
            <button class="btn btn-primary" data-start-quiz="${tp.id}">${tp.hasGenerator ? 'Practice Fresh Numbers →' : 'Retry Adaptive Quiz'}</button>
            <button class="btn btn-accent" id="btn-quiz-courses">Check Course Score &amp; Rank →</button>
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
      <article class="card-static">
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

  /* ---------------- STUDENT TAB: COMMUNITY HUB INVITATIONS ---------------- */
  function renderStudentInvites() {
    const acc = currentAccount();
    const prof = currentProfile();
    const invites = state.hubRequests.filter(h =>
      (h.status === 'invites_sent' || h.status === 'completed' || h.status === 'accepted') &&
      h.studentIds.includes(acc.loginId)
    );

    return `
      <div class="grade-banner-amber">
        <span class="badge" style="background:rgba(255,255,255,0.2); color:#fff; border-color:transparent;">Community Hub Lectures · ${esc(acc.loginId)}</span>
        <h2 class="mt-1" style="margin-bottom:0.25rem;">My Nearby Government Hospital &amp; Society Class Invitations</h2>
        <p class="small">Attend live doubt-clearing and hands-on demonstrations conducted by rural teachers at your nearest Government Hospital annex or Government Cooperative Society hall.</p>
      </div>

      ${!invites.length ? `
        <div class="card-muted">
          <h3>No Hub Invitations Yet for ${esc(prof.name)} (${esc(acc.loginId)})</h3>
          <p class="small muted">When a coordinator or rural teacher schedules a session in <strong>${esc(prof.village || 'your village')}</strong> and sends invitations, it appears here automatically.</p>
          <button class="btn btn-sm btn-primary" id="btn-go-hubs-from-empty">Explore Teaching Hubs Schedule →</button>
        </div>
      ` : `
        <div class="grid-2">
          ${invites.map(req => {
            const teacher = state.teachers.find(tc => tc.id === req.teacherId) || INITIAL_TEACHERS[0];
            const venue = HUB_VENUES.find(v => v.id === req.venueId) || HUB_VENUES[0];
            const tp = getTopic(req.topicId);
            const attending = Boolean(req.rsvps?.[acc.loginId]);
            return `
              <article class="card">
                <div class="space-between mb-1">
                  <span class="badge ${venue.type === 'Government Hospital' ? 'badge-primary' : 'badge-accent'}">${esc(venue.type)} Hub</span>
                  <span class="badge mono">${esc(req.id)} · ${esc(STATUS_LABELS[req.status])}</span>
                </div>
                <h3>${loc(tp.title)}</h3>
                <p class="small" style="margin-bottom:0.35rem;"><strong>Venue:</strong> ${esc(venue.name)} (${esc(venue.village)})</p>
                <p class="small muted" style="margin-bottom:0.35rem;">Landmark: ${esc(venue.landmark)}</p>
                <p class="small" style="margin-bottom:0.35rem;"><strong>Teacher:</strong> ${esc(teacher.name)} (${esc(teacher.phone)})</p>
                <p class="small" style="margin-bottom:0.65rem;"><strong>Schedule:</strong> ${esc(req.date)} at ${esc(req.time)} (${req.durationMins} mins)</p>
                <div class="card-muted space-between">
                  ${renderSwitch({
                    checked: attending,
                    label: attending ? 'Seat Confirmed (Attending Hub Lecture)' : 'Confirm Seat (RSVP to Attend)',
                    dataAttr: `data-rsvp-hub="${req.id}"`
                  })}
                </div>
              </article>
            `;
          }).join('')}
        </div>
      `}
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

      <section id="downloadable-library" class="mb-2"></section>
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
      <h2>Progress &amp; Course Readiness — ${esc(prof.name)} (${esc(prof.grade)})</h2>
      <div class="grid-4 mb-2">
        <div class="stat-box"><div class="stat-val">${prof.weeklyDone}/${prof.weeklyGoal}</div><div class="stat-lbl">${t('weeklyLbl')}</div></div>
        <div class="stat-box"><div class="stat-val">${prof.freezes} ❄</div><div class="stat-lbl">${t('freezeLbl')}</div></div>
        <div class="stat-box"><div class="stat-val">${prof.xp}</div><div class="stat-lbl">${t('xpLbl')}</div></div>
        <div class="stat-box"><div class="stat-val">${prof.completedCards.length}/${TOPICS.length}</div><div class="stat-lbl">Cards Done</div></div>
      </div>

      <div class="card-static">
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

  /* ---------------- VIEW 3: TOP-3 PERFORMERS & GOVERNMENT SANCTIONS DESK ---------------- */
  function renderSanctionsView() {
    const course = getCourse(state.selectedSanctionCourseId);
    const ranked = rankCourse(allStudentPairs(), course);
    const top3 = topPerformers(ranked, 3);
    const courseNoms = state.nominations.filter(n => n.courseId === course.id);
    const totalSanctionedAmt = state.nominations
      .filter(n => n.status === 'sanctioned' || n.status === 'disbursed')
      .reduce((s, n) => s + Number(n.sanctionedAmount || 0), 0);

    return `
      <div class="grade-banner-teal">
        <div class="space-between">
          <div>
            <span class="badge" style="background:rgba(255,255,255,0.2); color:#fff; border-color:transparent;">Function 1 · Merit-to-Sanction Pipeline</span>
            <h1 class="mt-1" style="font-size:1.75rem; margin-bottom:0.3rem;">Rural Courses — Top-3 Performers &amp; Government Project Sanctions</h1>
            <p class="small">Once rural children's course lessons &amp; adaptive quizzes are tracked properly, the Top 3 performers are reported to the Government Directorate for project grants and higher-education scholarships.</p>
          </div>
          <div style="background:rgba(255,255,255,0.14); padding:0.7rem 0.95rem; border-radius:10px;">
            <div style="font-size:1.35rem; font-weight:850;">₹${totalSanctionedAmt.toLocaleString('en-IN')}</div>
            <div class="small" style="opacity:0.88;">Total Grants Sanctioned</div>
          </div>
        </div>
      </div>

      <div class="card-static mb-2 space-between">
        <div class="flex-row">
          <label for="sanction-course-select" style="margin:0;">Select Course:</label>
          <select id="sanction-course-select" style="width:auto; min-width:270px;">
            ${COURSES.map(c => `<option value="${c.id}" ${c.id === course.id ? 'selected' : ''}>${c.code} — ${c.title.en}</option>`).join('')}
          </select>
        </div>
        <div class="flex-row">
          ${renderSwitch({
            id: 'switch-auto-notify-gov',
            checked: state.autoNotifyGov,
            label: 'Auto-Inform Gov when Top 3 Qualify'
          })}
          <button class="btn btn-primary btn-sm" id="btn-nominate-top3" ${!top3.length ? 'disabled' : ''}>
            Inform Government (Submit Top ${top3.length || 3}) →
          </button>
        </div>
      </div>

      <h2>Top 3 Verified Performers — ${esc(course.title.en)}</h2>
      <p class="small muted">Higher-Education Pathway: <strong>${esc(course.pathway)}</strong> · Sanctioning Authority: <strong>${esc(course.authority)}</strong></p>

      ${!top3.length ? `
        <div class="card-muted mb-2">
          <h3>Awaiting Verified Course Completions</h3>
          <p class="small muted">A learner must finish 100% of lesson cards and complete at least one adaptive quiz per module with a score ≥ 60 to qualify for Top-3 Government nomination.</p>
        </div>
      ` : `
        <div class="grid-3 mb-2">
          ${top3.map((row, idx) => {
            const proj = row.profile.projects?.[course.id];
            const existingNom = courseNoms.find(n => n.studentId === row.account.loginId);
            return `
              <article class="podium-card podium-${idx + 1}">
                <div class="space-between mb-1">
                  <span class="rank-medal">#${row.rank}</span>
                  <span class="badge ${existingNom ? 'badge-solid' : 'badge-primary'}">
                    ${existingNom ? esc(STATUS_LABELS[existingNom.status]) : '✓ Tracked Properly'}
                  </span>
                </div>
                <h3>${esc(row.profile.name)} <span class="small muted">(${esc(row.account.loginId)})</span></h3>
                <p class="small muted" style="margin-bottom:0.45rem;">${esc(row.profile.grade)} · ${esc(row.profile.school)}, ${esc(row.profile.village)}</p>
                <div class="space-between small mb-1">
                  <span>Score: <strong>${row.score}/100 (${row.grade})</strong></span>
                  <span>Quiz Acc: <strong>${row.accuracy}%</strong></span>
                </div>
                <div class="prog-track mb-1"><div class="prog-fill" style="width:${row.score}%"></div></div>
                <div class="small" style="background:rgba(255,255,255,0.68); padding:0.55rem 0.65rem; border-radius:8px; margin:0.55rem 0;">
                  <strong>Project:</strong> ${esc(proj?.title || 'Higher-Study STEM Project')}<br>
                  <span class="muted">Grant Ask: ₹${Number(proj?.amount || course.defaultGrant).toLocaleString('en-IN')} · Consent: ${proj?.guardianConsent !== false ? 'Yes' : 'Pending'}</span>
                </div>
                <div class="flex-row mt-1">
                  ${existingNom
                    ? `<button class="btn btn-sm" data-preview-letter="${existingNom.id}">Official Letter</button>`
                    : `<button class="btn btn-sm btn-primary" data-nominate-one="${row.account.loginId}">Inform Government →</button>`}
                </div>
              </article>
            `;
          }).join('')}
        </div>
      `}

      ${activeLetterModal ? `
        <section class="card-static mb-2" style="border-color:var(--primary);">
          <div class="space-between mb-1">
            <h3>Official Government Nomination &amp; Sanction Dossier</h3>
            <div class="flex-row">
              <button class="btn btn-primary btn-sm" id="btn-copy-letter">Copy Official Letter</button>
              <button class="btn btn-sm" id="btn-close-letter">Close</button>
            </div>
          </div>
          <div class="digest-box" id="nomination-letter-box">${esc(activeLetterModal)}</div>
        </section>
      ` : ''}

      <section class="mt-3">
        <h2>Government Sanction Desk &amp; Grant Status Registry (${state.nominations.length})</h2>
        <p class="small muted">Track each Top-3 report from submission to District Education Office verification, Sanction Order approval, and higher-education grant disbursement.</p>

        <div style="display:grid; gap:0.95rem;" class="mt-2">
          ${state.nominations.map(nom => {
            const steps = ['submitted', 'under_review', 'sanctioned', 'disbursed'];
            const curIdx = steps.indexOf(nom.status);
            return `
              <article class="card-static">
                <div class="space-between">
                  <div>
                    <div class="flex-row mb-1">
                      <span class="badge mono">${esc(nom.id)}</span>
                      <span class="badge badge-accent">Rank #${nom.rank} · ${esc(nom.courseTitle)}</span>
                      <span class="badge ${nom.status === 'sanctioned' || nom.status === 'disbursed' ? 'badge-solid' : 'badge-primary'}">
                        ${esc(STATUS_LABELS[nom.status] || nom.status)}
                      </span>
                    </div>
                    <h3>${esc(nom.studentName)} (${esc(nom.studentId)}) — ${esc(nom.grade)}, ${esc(nom.village)}</h3>
                    <p class="small" style="margin-bottom:0.3rem;">
                      <strong>Project Proposal:</strong> ${esc(nom.project?.title)} ·
                      <strong>Requested:</strong> ₹${Number(nom.project?.amount || 0).toLocaleString('en-IN')}
                      ${nom.sanctionedAmount ? ` · <strong style="color:var(--primary);">Sanctioned: ₹${Number(nom.sanctionedAmount).toLocaleString('en-IN')} (${esc(nom.sanctionOrderNo)})</strong>` : ''}
                    </p>
                    <p class="small muted" style="margin-bottom:0.35rem;">${esc(nom.project?.summary || '')}</p>
                  </div>
                  <button class="btn btn-sm" data-preview-letter="${nom.id}">Nomination Letter</button>
                </div>

                <div class="status-pipeline" aria-label="Government sanction status progression">
                  ${steps.map((stKey, i) => `
                    <span class="status-step ${i < curIdx ? 'done' : i === curIdx ? 'current' : ''}">
                      ${i + 1}. ${esc(STATUS_LABELS[stKey])}
                    </span>
                  `).join('')}
                </div>

                <div class="flex-row mt-1">
                  ${canTransition(NOMINATION_FLOW, nom.status, 'under_review') ? `
                    <button class="btn btn-sm btn-primary" data-nom-action="under_review" data-nom-id="${nom.id}">Mark Under Gov Review</button>
                  ` : ''}
                  ${canTransition(NOMINATION_FLOW, nom.status, 'sanctioned') ? `
                    <input type="number" id="grant-amt-${nom.id}" value="${Number(nom.project?.amount || 22000)}" style="width:130px;" aria-label="Sanction grant amount">
                    <input type="text" id="grant-ord-${nom.id}" value="GO-EDU-2027-0${20 + state.nominations.indexOf(nom)}" style="width:170px;" aria-label="Sanction order number">
                    <button class="btn btn-sm btn-primary" data-nom-action="sanctioned" data-nom-id="${nom.id}">Grant Government Sanction ✓</button>
                  ` : ''}
                  ${canTransition(NOMINATION_FLOW, nom.status, 'disbursed') ? `
                    <button class="btn btn-sm btn-accent" data-nom-action="disbursed" data-nom-id="${nom.id}">Release Higher-Ed Grant Funds →</button>
                  ` : ''}
                  ${canTransition(NOMINATION_FLOW, nom.status, 'returned') ? `
                    <button class="btn btn-sm" data-nom-action="returned" data-nom-id="${nom.id}">Return for Clarification</button>
                  ` : ''}
                  ${canTransition(NOMINATION_FLOW, nom.status, 'submitted') ? `
                    <button class="btn btn-sm btn-primary" data-nom-action="submitted" data-nom-id="${nom.id}">Re-Submit to Gov</button>
                  ` : ''}
                </div>
              </article>
            `;
          }).join('')}
        </div>
      </section>

      <section class="mt-3">
        <h3>Full Course Performance Tracking Table — ${esc(course.title.en)}</h3>
        <div class="table-wrap mt-1">
          <table>
            <thead>
              <tr><th>Rank</th><th>Login ID</th><th>Learner</th><th>Village</th><th>Lessons</th><th>Quiz Acc</th><th>Course Score</th><th>Tracking Status</th></tr>
            </thead>
            <tbody>
              ${ranked.map(r => `
                <tr>
                  <td><strong>#${r.rank}</strong></td>
                  <td class="mono">${esc(r.account.loginId)}</td>
                  <td>${esc(r.profile.name)} (${esc(r.profile.grade)})</td>
                  <td>${esc(r.profile.village)}</td>
                  <td>${r.completion}%</td>
                  <td>${r.accuracy}%</td>
                  <td><strong>${r.score}/100 (${r.grade})</strong></td>
                  <td><span class="badge ${r.eligible ? 'badge-primary' : 'badge-accent'}">${r.eligible ? '✓ Tracked & Eligible' : 'In Progress'}</span></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </section>
    `;
  }

  /* ---------------- VIEW 4: RURAL TEACHER ORDERS & COMMUNITY HUBS ---------------- */
  function renderHubsView() {
    const matchedStudents = selectAudience(allStudentPairs(), {
      village: hubFormDraft.village,
      grade: hubFormDraft.grade,
      weakTopicId: hubFormDraft.weakTopicId
    });
    const villages = Array.from(new Set(state.profiles.map(p => p.village).filter(Boolean)));
    const grades = Array.from(new Set(state.profiles.map(p => p.grade).filter(Boolean)));

    return `
      <div class="grade-banner-amber">
        <div class="space-between">
          <div>
            <span class="badge" style="background:rgba(255,255,255,0.2); color:#fff; border-color:transparent;">Function 2 · Community Lecture Dispatch &amp; Status</span>
            <h1 class="mt-1" style="font-size:1.75rem; margin-bottom:0.3rem;">Rural Teacher Orders &amp; Govt Hospital / Society Learning Hubs</h1>
            <p class="small">Contact rural teachers with official orders or requests to teach targeted student crowds at a nearby <strong>Government Hospital</strong> or <strong>Government Society</strong> center, then invite those students to attend.</p>
          </div>
          <div style="background:rgba(255,255,255,0.15); padding:0.7rem 0.95rem; border-radius:10px;">
            <div style="font-size:1.35rem; font-weight:850;">${state.hubRequests.length} Active</div>
            <div class="small" style="opacity:0.9;">Hub Dispatch Orders</div>
          </div>
        </div>
      </div>

      <div class="grid-2 mb-2">
        <section class="card-static">
          <span class="badge badge-accent">Step 1 · Dispatch Order / Request to Rural Teacher</span>
          <h2 class="mt-1">Schedule Lecture at Govt Hospital or Society Hub</h2>

          <div class="grid-2 mt-1">
            <div>
              <label for="hub-order-type">Dispatch Type</label>
              <select id="hub-order-type">
                <option value="Official Teaching Order" ${hubFormDraft.orderType === 'Official Teaching Order' ? 'selected' : ''}>Official Teaching Order (BEO / Panchayat)</option>
                <option value="Community Lecture Request" ${hubFormDraft.orderType === 'Community Lecture Request' ? 'selected' : ''}>Community Lecture Request</option>
              </select>
            </div>
            <div>
              <label for="hub-teacher">Rural Teacher to Contact</label>
              <select id="hub-teacher">
                ${state.teachers.map(tc => `
                  <option value="${tc.id}" ${hubFormDraft.teacherId === tc.id ? 'selected' : ''}>
                    ${esc(tc.name)} (${esc(tc.village)} · ${tc.available ? 'Available' : 'Busy'})
                  </option>
                `).join('')}
              </select>
            </div>
          </div>

          <div class="mt-1">
            <label for="hub-venue">Nearby Government Hospital / Government Society Hub</label>
            <select id="hub-venue">
              ${HUB_VENUES.map(v => `
                <option value="${v.id}" ${hubFormDraft.venueId === v.id ? 'selected' : ''}>
                  [${v.type}] ${v.name} — ${v.village} (Cap: ${v.capacity})
                </option>
              `).join('')}
            </select>
          </div>

          <div class="grid-3 mt-1">
            <div>
              <label for="hub-topic">Lecture Topic</label>
              <select id="hub-topic">
                ${TOPICS.map(tp => `<option value="${tp.id}" ${hubFormDraft.topicId === tp.id ? 'selected' : ''}>${tp.title.en}</option>`).join('')}
              </select>
            </div>
            <div>
              <label for="hub-date">Lecture Date</label>
              <input type="date" id="hub-date" value="${esc(hubFormDraft.date)}">
            </div>
            <div>
              <label for="hub-time">Start Time</label>
              <input type="time" id="hub-time" value="${esc(hubFormDraft.time)}">
            </div>
          </div>

          <div class="card-muted mt-2">
            <h3 style="font-size:0.98rem;">Target Student Crowd Filter (${matchedStudents.length} Students Matched)</h3>
            <div class="grid-3 mt-1">
              <div>
                <label for="hub-filter-village">Village Cluster</label>
                <select id="hub-filter-village">
                  <option value="all" ${hubFormDraft.village === 'all' ? 'selected' : ''}>All Villages</option>
                  ${villages.map(v => `<option value="${esc(v)}" ${hubFormDraft.village === v ? 'selected' : ''}>${esc(v)}</option>`).join('')}
                </select>
              </div>
              <div>
                <label for="hub-filter-grade">Class / Grade</label>
                <select id="hub-filter-grade">
                  <option value="all" ${hubFormDraft.grade === 'all' ? 'selected' : ''}>All Grades</option>
                  ${grades.map(g => `<option value="${esc(g)}" ${hubFormDraft.grade === g ? 'selected' : ''}>${esc(g)}</option>`).join('')}
                </select>
              </div>
              <div>
                <label for="hub-filter-weak">Need Help In (&lt;65%)</label>
                <select id="hub-filter-weak">
                  <option value="" ${hubFormDraft.weakTopicId === '' ? 'selected' : ''}>All Learners</option>
                  ${TOPICS.map(tp => `<option value="${tp.id}" ${hubFormDraft.weakTopicId === tp.id ? 'selected' : ''}>Weak in: ${tp.title.en}</option>`).join('')}
                </select>
              </div>
            </div>
            <div class="flex-row mt-1">
              ${matchedStudents.length
                ? matchedStudents.map(s => `<span class="badge badge-primary">${esc(s.profile.name)} (${esc(s.account.loginId)})</span>`).join('')
                : `<span class="badge badge-bad">No students match current filter — broaden village or topic filter.</span>`}
            </div>
          </div>

          <div class="mt-1">
            <label for="hub-notes">Instructions / Practical Kit Notes for Teacher</label>
            <input type="text" id="hub-notes" value="${esc(hubFormDraft.notes)}">
          </div>

          <div class="mt-2">
            <button class="btn btn-accent" id="btn-create-hub-order" ${!matchedStudents.length ? 'disabled' : ''}>
              Send Order / Request to Rural Teacher (${matchedStudents.length} Students) →
            </button>
          </div>
        </section>

        <section class="card-static">
          <span class="badge badge-primary">Rural Educator Network &amp; Hub Venues</span>
          <h2 class="mt-1">Rural Teachers Directory</h2>
          <p class="small muted">Toggle duty availability or contact teachers directly for nearby Government Hospital &amp; Society sessions.</p>

          <div style="display:grid; gap:0.65rem;" class="mt-1">
            ${state.teachers.map(tc => `
              <div class="card-muted space-between">
                <div>
                  <strong>${esc(tc.name)}</strong> <span class="badge mono">${esc(tc.id)}</span>
                  <div class="small muted">${esc(tc.specialty)} · ${esc(tc.village)} · ${esc(tc.phone)}</div>
                </div>
                ${renderSwitch({
                  checked: tc.available,
                  label: tc.available ? 'Available' : 'On Leave',
                  dataAttr: `data-toggle-teacher="${tc.id}"`
                })}
              </div>
            `).join('')}
          </div>

          <h3 class="mt-2">Approved Nearby Hub Centers</h3>
          <div style="display:grid; gap:0.55rem;" class="mt-1">
            ${HUB_VENUES.map(v => `
              <div class="space-between small" style="padding:0.5rem 0.65rem; border:1px solid var(--border-soft); border-radius:8px; background:var(--surface);">
                <div>
                  <span class="badge ${v.type === 'Government Hospital' ? 'badge-primary' : 'badge-accent'}">${esc(v.type)}</span>
                  <strong style="margin-left:0.3rem;">${esc(v.name)}</strong>
                  <div class="muted">${esc(v.village)} · ${esc(v.landmark)}</div>
                </div>
                <span class="badge">Cap ${v.capacity}</span>
              </div>
            `).join('')}
          </div>
        </section>
      </div>

      <section class="mt-3">
        <h2>Live Hub Orders, Teacher Status &amp; Student Invitation Tracker</h2>
        <div style="display:grid; gap:1rem;" class="mt-2">
          ${state.hubRequests.map(req => {
            const teacher = state.teachers.find(tc => tc.id === req.teacherId) || INITIAL_TEACHERS[0];
            const venue = HUB_VENUES.find(v => v.id === req.venueId) || HUB_VENUES[0];
            const topicTitle = topicTitleEn(req.topicId);
            const steps = ['requested', 'accepted', 'invites_sent', 'completed'];
            const curIdx = steps.indexOf(req.status);
            const rsvpCount = Object.values(req.rsvps || {}).filter(Boolean).length;
            const teacherMsg = buildTeacherRequestMessage(req, teacher, venue, topicTitle);
            const studentMsg = buildStudentInviteMessage(req, teacher, venue, topicTitle);

            return `
              <article class="card-static">
                <div class="space-between">
                  <div>
                    <div class="flex-row mb-1">
                      <span class="badge mono">${esc(req.id)}</span>
                      <span class="badge badge-accent">${esc(req.orderType)}</span>
                      <span class="badge ${venue.type === 'Government Hospital' ? 'badge-primary' : ''}">${esc(venue.type)}</span>
                      <span class="badge badge-solid">${esc(STATUS_LABELS[req.status] || req.status)}</span>
                    </div>
                    <h3>${esc(topicTitle)} — ${esc(venue.name)} (${esc(venue.village)})</h3>
                    <p class="small" style="margin-bottom:0.3rem;">
                      <strong>Assigned Teacher:</strong> ${esc(teacher.name)} (${esc(teacher.id)} · ${esc(teacher.phone)}) ·
                      <strong>When:</strong> ${esc(req.date)} at ${esc(req.time)} (${req.durationMins} min)
                    </p>
                    <p class="small muted" style="margin-bottom:0.35rem;">
                      <strong>Target Student Crowd (${req.studentIds.length}):</strong> ${req.studentIds.map(id => esc(id)).join(', ')} ·
                      <strong>Confirmed RSVPs:</strong> ${rsvpCount}/${req.studentIds.length}
                      ${req.attendedCount ? ` · <strong>Final Attendance:</strong> ${req.attendedCount}` : ''}
                    </p>
                  </div>
                </div>

                <div class="status-pipeline" aria-label="Hub lecture workflow status">
                  ${steps.map((stKey, i) => `
                    <span class="status-step ${i < curIdx ? 'done' : i === curIdx ? 'current' : ''}">
                      ${i + 1}. ${esc(STATUS_LABELS[stKey])}
                    </span>
                  `).join('')}
                </div>

                <div class="flex-row mt-1">
                  ${canTransition(HUB_FLOW, req.status, 'accepted') ? `
                    <button class="btn btn-sm btn-primary" data-hub-action="accepted" data-hub-id="${req.id}">Teacher Accepts Order ✓</button>
                    <button class="btn btn-sm" data-hub-action="declined" data-hub-id="${req.id}">Mark Teacher Declined</button>
                  ` : ''}
                  ${canTransition(HUB_FLOW, req.status, 'invites_sent') ? `
                    <button class="btn btn-sm btn-accent" data-hub-action="invites_sent" data-hub-id="${req.id}">
                      Invite ${req.studentIds.length} Students to ${esc(venue.type)} Hub →
                    </button>
                  ` : ''}
                  ${canTransition(HUB_FLOW, req.status, 'completed') ? `
                    <button class="btn btn-sm btn-primary" data-hub-action="completed" data-hub-id="${req.id}">
                      Mark Lecture Completed (${Math.max(rsvpCount, req.studentIds.length)} Attended) ✓
                    </button>
                  ` : ''}
                  ${canTransition(HUB_FLOW, req.status, 'requested') ? `
                    <button class="btn btn-sm btn-primary" data-hub-action="requested" data-hub-id="${req.id}">Re-Send Teacher Request</button>
                  ` : ''}
                  <button class="btn btn-sm" data-copy-msg="${esc(teacherMsg)}">Copy Teacher Order SMS</button>
                  <button class="btn btn-sm" data-copy-msg="${esc(studentMsg)}">Copy Student Hub Invite</button>
                </div>
              </article>
            `;
          }).join('')}
        </div>
      </section>
    `;
  }

  /* ---------------- VIEW 5: EDUCATOR DESK ---------------- */
  function buildWeeklyDigest() {
    const hasAttempts = id => remoteStats
      ? Boolean(remoteStats[id]?.right || remoteStats[id]?.wrong)
      : state.profiles.some(p => Boolean(p.topicStats?.[id]?.right || p.topicStats?.[id]?.wrong));
    const ranked = TOPICS.filter(tp => hasAttempts(tp.id)).sort((a, b) => cohortAccuracy(a.id) - cohortAccuracy(b.id));
    const weakest = ranked[0];
    const missPct = weakest ? 100 - cohortAccuracy(weakest.id) : 0;
    return `VidyaSetu Weekly Class Digest (Rural K–12)
• Active learners: ${state.profiles.length} profiles (${state.roster.length} verified Login IDs)
• Gov Higher-Ed Nominations: ${state.nominations.length} submitted (${state.nominations.filter(n => n.status === 'sanctioned' || n.status === 'disbursed').length} sanctioned)
• Community Teaching Hubs: ${state.hubRequests.length} active at nearby Govt Hospitals & Societies
• ${weakest ? `#1 Weak Topic: ${weakest.title.en} (${missPct}% missed)` : 'No practice results yet.'}
• 5-Min Blackboard Activity: ${(weakest || TOPICS[0]).boardActivity}`;
  }

  function renderEducator() {
    const digest = buildWeeklyDigest();
    return `
      <div class="mb-2">
        <h1>${t('educatorTitle')}</h1>
        <p class="muted">${t('educatorSub')}</p>
      </div>

      <section id="educator-tools" class="mb-2"></section>
      <section class="card-static mb-2">
        <div class="space-between mb-1">
          <div>
            <span class="badge badge-primary">Zero-Fatigue Push Summary</span>
            <h2 class="mt-1">Weekly WhatsApp / SMS Teacher Digest</h2>
          </div>
          <button class="btn btn-primary btn-sm" id="btn-copy-digest">Copy for WhatsApp / SMS</button>
        </div>
        <div class="digest-box" id="digest-text">${esc(digest)}</div>
      </section>

      <div class="grid-2">
        <section class="card-static">
          <h3>Weekly Practice Analytics</h3>
          <p class="small muted">Aggregated practice mastery across all rural K–12 modules.</p>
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

        <section class="card-static">
          <h3>Bulk School Login ID Whitelisting</h3>
          <p class="small muted">Paste rural school Login IDs (comma or newline separated) so students can log in and auto-resume lessons.</p>
          <label for="bulk-ids">School / Student Login IDs</label>
          <textarea id="bulk-ids" rows="4" placeholder="VS-STU-205&#10;VS-STU-206&#10;ZPHS-088"></textarea>
          <div class="flex-row mt-2">
            <button class="btn btn-primary btn-sm" id="btn-verify-ids">Add Login IDs</button>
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
            <thead><tr><th>Login ID</th><th>Student</th><th>Grade &amp; Village</th><th>Status</th><th>Sync State</th><th>Quick Action</th></tr></thead>
            <tbody>
              ${state.roster.map(r => `
                <tr>
                  <td class="mono"><strong>${esc(r.id)}</strong></td>
                  <td>${esc(r.name)}</td>
                  <td>${esc(r.grade)}</td>
                  <td><span class="badge badge-primary">${esc(r.status)}</span></td>
                  <td>${esc(r.sync)}</td>
                  <td><button class="btn btn-sm" data-quick-login="${esc(r.id)}">Login &amp; Resume →</button></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </section>
    `;
  }

  /* ---------------- LOGIN MODAL RENDERER ---------------- */
  function openLoginModal() {
    const modal = document.getElementById('login-modal');
    modal.hidden = false;
    renderLoginModalBody();
  }

  function closeLoginModal() {
    document.getElementById('login-modal').hidden = true;
  }

  function renderLoginModalBody() {
    const body = document.getElementById('login-modal-body');
    if (!body) return;
    const acc = currentAccount();
    body.innerHTML = `
      <div class="card-muted mb-2 space-between">
        ${renderSwitch({
          id: 'switch-auto-resume',
          checked: state.autoResume,
          label: 'Auto-resume last initiated lesson, mid-quiz step, or course task on login'
        })}
      </div>

      <div class="mb-2">
        <label for="custom-login-input">Enter Any Student / Teacher / Officer Login ID</label>
        <div class="flex-row">
          <input type="text" id="custom-login-input" placeholder="e.g. VS-STU-101 or VS-STU-777" style="flex:1;" value="${esc(acc.loginId)}">
          <button class="btn btn-primary btn-sm" id="btn-submit-login-id">Sign In &amp; Resume →</button>
        </div>
      </div>

      <h3>Saved Accounts on This Device</h3>
      <div class="mt-1">
        ${state.accounts.map(a => {
          const sess = state.sessionsByLogin[a.loginId];
          const taskText = describeSession(sess, topicTitleEn, courseTitleEn) || 'No saved task yet';
          const isCur = a.loginId === acc.loginId;
          return `
            <div class="login-account-row ${isCur ? 'current' : ''}">
              <div>
                <div class="flex-row">
                  <strong class="mono">${esc(a.loginId)}</strong>
                  <span><strong>${esc(a.name)}</strong></span>
                  <span class="badge ${a.role === 'gov' ? 'badge-solid' : a.role === 'teacher' ? 'badge-accent' : 'badge-primary'}">${esc(a.role.toUpperCase())}</span>
                </div>
                <div class="small muted">${esc(a.label)} · Saved task: <strong>${esc(taskText)}</strong></div>
              </div>
              <button class="btn btn-sm ${isCur ? 'btn-primary' : ''}" data-modal-login="${esc(a.loginId)}">
                ${isCur ? 'Active (Resume)' : 'Switch & Resume'}
              </button>
            </div>
          `;
        }).join('')}
      </div>
    `;

    const autoSw = document.getElementById('switch-auto-resume');
    if (autoSw) {
      autoSw.onclick = () => {
        state.autoResume = !state.autoResume;
        saveState(false);
        renderLoginModalBody();
      };
    }
    const subBtn = document.getElementById('btn-submit-login-id');
    if (subBtn) {
      subBtn.onclick = () => {
        const val = document.getElementById('custom-login-input').value;
        closeLoginModal();
        signInWithLoginId(val, { announce: true });
      };
    }
    const inp = document.getElementById('custom-login-input');
    if (inp) {
      inp.onkeydown = e => {
        if (e.key === 'Enter') {
          closeLoginModal();
          signInWithLoginId(inp.value, { announce: true });
        }
      };
    }
    body.querySelectorAll('[data-modal-login]').forEach(btn => {
      btn.onclick = () => {
        closeLoginModal();
        signInWithLoginId(btn.dataset.modalLogin, { announce: true });
      };
    });
  }

  /* ---------------- PROFILE BAR & MAIN RENDER ---------------- */
  function renderProfileSwitcher() {
    const bar = document.getElementById('profile-switcher-bar');
    const prof = currentProfile();
    bar.innerHTML = `
      ${state.profiles.map(p => {
        const loginId = p.loginId || state.accounts.find(a => a.profileId === p.id)?.loginId || p.id;
        return `
          <button class="profile-pill ${p.id === prof.id ? 'active' : ''}" data-switch-login="${esc(loginId)}" title="Switch Login ID to ${esc(loginId)} and resume task">
            ${esc(p.name)} · ${esc(loginId)}
          </button>
        `;
      }).join('')}
      <button class="profile-pill" id="btn-add-child" title="Add another learner on this phone">+ Learner</button>
      <span class="sync-pill ${state.pendingSync.length ? 'pending' : ''}">
        ${state.pendingSync.length ? `${state.pendingSync.length} pending` : 'Synced'}
      </span>
    `;
    bar.querySelectorAll('[data-switch-login]').forEach(btn => {
      btn.onclick = () => signInWithLoginId(btn.dataset.switchLogin, { announce: true });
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
    const acc = currentAccount();
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.view === state.view));
    document.querySelectorAll('.lang-btn').forEach(b => b.classList.toggle('active', b.dataset.lang === state.lang));
    document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });

    const loginLbl = document.getElementById('active-login-label');
    if (loginLbl) loginLbl.textContent = `${acc.loginId} · ${acc.name.split(' ')[0]}`;

    const netBtn = document.getElementById('btn-net-toggle');
    netBtn.classList.toggle('offline', !state.online);
    netBtn.setAttribute('aria-checked', String(state.online));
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
    else if (state.view === 'sanctions') root.innerHTML = renderSanctionsView();
    else if (state.view === 'hubs') root.innerHTML = renderHubsView();
    else if (state.view === 'educator') root.innerHTML = renderEducator();
    else if (state.tab === 'home') root.innerHTML = renderStudentHome();
    else if (state.tab === 'courses') root.innerHTML = renderStudentCourses();
    else if (state.tab === 'learn') root.innerHTML = renderStudentLearn();
    else if (state.tab === 'quiz') root.innerHTML = renderStudentQuiz();
    else if (state.tab === 'invites') root.innerHTML = renderStudentInvites();
    else if (state.tab === 'packs') root.innerHTML = renderStudentPacks();
    else root.innerHTML = renderStudentStats();

    if (state.view === 'educator') mountEducatorTools(document.getElementById('educator-tools'), state.profiles);
    if (state.view === 'student' && state.tab === 'learn') mountMotionLab(document.getElementById('motion-lab'), state.lang);
    if (state.view === 'student' && state.tab === 'packs') {
      mountPackLibrary(document.getElementById('downloadable-library'), {
        profileId: state.activeProfileId,
        profile: currentProfile(),
        online: state.online,
        onComplete(topicId, score, mode = 'pack') {
          const prof = currentProfile();
          recordAttempt(prof, topicId, score, Date.now(), mode);
          prof.xp += score * 10;
          prof.weeklyDone = Math.min(prof.weeklyGoal, prof.weeklyDone + 1);
          prof.quizAttempts ||= {};
          prof.quizAttempts[topicId] = (prof.quizAttempts[topicId] || 0) + 1;
          const stats = prof.topicStats[topicId] || { right: 0, wrong: 0 };
          stats.right += score;
          stats.wrong += 3 - score;
          prof.topicStats[topicId] = stats;
          const review = nextReview(prof.reviewInterval[topicId] || 1, score);
          prof.reviewInterval[topicId] = review.days;
          prof.reviewDueAt ||= {};
          prof.reviewDueAt[topicId] = review.dueAt;
          state.pendingSync.push({ id: crypto.randomUUID(), topic_id: topicId, correct: score, total: 3 });
          saveState();
          queueMicrotask(() => void syncQueue());
        }
      });
    }
    bindEvents();
  }

  function copyToClipboard(txt, label = 'Copied to clipboard!') {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(() => showBanner(label)).catch(() => showBanner(label));
    } else {
      showBanner(label);
    }
  }

  function bindEvents() {
    // Landing CTAs
    const ctaS = document.getElementById('cta-student');
    if (ctaS) ctaS.onclick = () => signInWithLoginId(state.activeLoginId, { announce: true });
    const ctaSan = document.getElementById('cta-sanctions');
    if (ctaSan) ctaSan.onclick = () => { state.view = 'sanctions'; saveState(); render(); };
    const ctaHub = document.getElementById('cta-hubs');
    if (ctaHub) ctaHub.onclick = () => { state.view = 'hubs'; saveState(); render(); };
    const gSan = document.getElementById('card-goto-sanctions');
    if (gSan) gSan.onclick = () => { state.view = 'sanctions'; saveState(); render(); };
    const gHub = document.getElementById('card-goto-hubs');
    if (gHub) gHub.onclick = () => { state.view = 'hubs'; saveState(); render(); };
    const gLog = document.getElementById('card-goto-login');
    if (gLog) gLog.onclick = openLoginModal;

    // Spotlight resume
    const spotBtn = document.getElementById('btn-spotlight-resume');
    if (spotBtn) {
      spotBtn.onclick = () => {
        if (spotBtn.dataset.kind === 'quiz') startQuizFor(spotBtn.dataset.topic);
        else { state.activeTopicId = spotBtn.dataset.topic; state.tab = 'learn'; saveState(); render(); }
      };
    }
    const spotInv = document.getElementById('btn-spotlight-invites');
    if (spotInv) spotInv.onclick = () => { state.tab = 'invites'; saveState(); render(); };

    const homeCrs = document.getElementById('btn-home-courses');
    if (homeCrs) homeCrs.onclick = () => { state.tab = 'courses'; saveState(); render(); };

    // Add learner profile + login ID
    const saveChild = document.getElementById('btn-save-child');
    if (saveChild) {
      saveChild.onclick = () => {
        const name = (document.getElementById('new-child-name').value || '').trim();
        const grade = (document.getElementById('new-child-grade').value || '').trim() || 'Grade 6';
        const village = (document.getElementById('new-child-village').value || '').trim() || 'Kundgol';
        if (!name) { showBanner('Please enter the child name.', true); return; }
        const num = 100 + state.profiles.length + 1;
        const loginId = `VS-STU-${num}`;
        const id = 'child-' + Date.now();
        state.profiles.push(makeProfile(id, loginId, name, grade, village, `GHPS ${village}`, 0, 0, 2, [], {}, {}, {}));
        state.accounts.push({ loginId, role: 'student', profileId: id, name, label: `${grade} · ${village}` });
        state.roster.unshift({ id: loginId, name, grade: `${grade} · ${village}`, status: 'Verified', sync: 'On device' });
        showAddChildForm = false;
        signInWithLoginId(loginId, { announce: false });
        showBanner(`Created Login ID ${loginId} for ${name} (${grade}, ${village}).`);
      };
    }
    const cancelChild = document.getElementById('btn-cancel-child');
    if (cancelChild) cancelChild.onclick = () => { showAddChildForm = false; render(); };

    // Courses tab bindings
    document.querySelectorAll('[data-select-course]').forEach(btn => {
      btn.onclick = () => { state.activeCourseId = btn.dataset.selectCourse; saveState(); render(); };
    });
    document.querySelectorAll('[data-course-learn]').forEach(btn => {
      btn.onclick = () => {
        stopAudio();
        state.activeCourseId = btn.dataset.courseId;
        state.activeTopicId = btn.dataset.courseLearn;
        activeGlossaryIdx = null;
        state.view = 'student';
        state.tab = 'learn';
        saveState();
        render();
      };
    });
    document.querySelectorAll('[data-course-quiz]').forEach(btn => {
      btn.onclick = () => startQuizFor(btn.dataset.courseQuiz, btn.dataset.courseId);
    });
    const nextTaskBtn = document.getElementById('btn-course-next-task');
    if (nextTaskBtn) {
      nextTaskBtn.onclick = () => {
        if (nextTaskBtn.dataset.kind === 'quiz') startQuizFor(nextTaskBtn.dataset.topic, state.activeCourseId);
        else { state.activeTopicId = nextTaskBtn.dataset.topic; state.tab = 'learn'; saveState(); render(); }
      };
    }
    const viewSanFromStudent = document.getElementById('btn-student-view-sanctions');
    if (viewSanFromStudent) {
      viewSanFromStudent.onclick = () => {
        state.selectedSanctionCourseId = state.activeCourseId;
        state.view = 'sanctions';
        saveState();
        render();
      };
    }
    const guardSwitch = document.getElementById('switch-guardian-consent');
    if (guardSwitch) {
      guardSwitch.onclick = () => {
        const prof = currentProfile();
        prof.projects[state.activeCourseId] ||= { title: '', amount: getCourse(state.activeCourseId).defaultGrant, summary: '', guardianConsent: true };
        prof.projects[state.activeCourseId].guardianConsent = !(prof.projects[state.activeCourseId].guardianConsent !== false);
        saveState();
        render();
      };
    }
    const saveProjBtn = document.getElementById('btn-save-project');
    if (saveProjBtn) {
      saveProjBtn.onclick = () => {
        const prof = currentProfile();
        const prev = prof.projects[state.activeCourseId] || {};
        prof.projects[state.activeCourseId] = {
          title: (document.getElementById('proj-title').value || '').trim(),
          amount: Number(document.getElementById('proj-amount').value || getCourse(state.activeCourseId).defaultGrant),
          summary: (document.getElementById('proj-summary').value || '').trim(),
          guardianConsent: prev.guardianConsent !== false
        };
        saveState();
        showBanner('Higher-education project proposal saved to your course dossier!');
      };
    }

    // Topic filters & navigation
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

    const backCourse = document.getElementById('btn-back-course');
    if (backCourse) backCourse.onclick = () => { state.tab = 'courses'; saveState(); render(); };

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
    if (listenQ && quiz) listenQ.onclick = () => speakText(quiz.currentQ.q);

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
          maybeAutoNotifyTopPerformers();
          showBanner(`Concept card completed for ${prof.name}! +20 XP earned.`);
          saveState();
          render();
        }
      };
    }

    // Quiz bindings
    document.querySelectorAll('[data-opt]').forEach(btn => { btn.onclick = () => answerQuiz(Number(btn.dataset.opt)); });
    const h1 = document.getElementById('btn-hint-1');
    if (h1) h1.onclick = () => { quiz.hintLevel = Math.max(quiz.hintLevel, 1); saveState(); render(); };
    const h2 = document.getElementById('btn-hint-2');
    if (h2) h2.onclick = () => { quiz.hintLevel = Math.max(quiz.hintLevel, 2); saveState(); render(); };
    const h3 = document.getElementById('btn-hint-3');
    if (h3) h3.onclick = () => { quiz.hintLevel = 3; saveState(); render(); };
    const nextQ = document.getElementById('btn-next-q');
    if (nextQ) nextQ.onclick = advanceQuiz;
    const quizHome = document.getElementById('btn-quiz-home');
    if (quizHome) quizHome.onclick = () => { state.tab = 'home'; saveState(); render(); };
    const quizCrs = document.getElementById('btn-quiz-courses');
    if (quizCrs) quizCrs.onclick = () => { state.tab = 'courses'; saveState(); render(); };

    // Student Hub Invites RSVP toggle
    const emptyGoHubs = document.getElementById('btn-go-hubs-from-empty');
    if (emptyGoHubs) emptyGoHubs.onclick = () => { state.view = 'hubs'; saveState(); render(); };
    document.querySelectorAll('[data-rsvp-hub]').forEach(sw => {
      sw.onclick = () => {
        const req = state.hubRequests.find(h => h.id === sw.dataset.rsvpHub);
        if (!req) return;
        const loginId = currentAccount().loginId;
        req.rsvps ||= {};
        req.rsvps[loginId] = !req.rsvps[loginId];
        saveState();
        showBanner(req.rsvps[loginId] ? 'Seat confirmed! Your teacher has been notified.' : 'RSVP updated.');
        render();
      };
    });

    // Offline packs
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

    // Gov Sanctions view bindings
    const sanCourseSel = document.getElementById('sanction-course-select');
    if (sanCourseSel) {
      sanCourseSel.onchange = () => {
        state.selectedSanctionCourseId = sanCourseSel.value;
        activeLetterModal = null;
        saveState();
        render();
      };
    }
    const autoGovSw = document.getElementById('switch-auto-notify-gov');
    if (autoGovSw) {
      autoGovSw.onclick = () => {
        state.autoNotifyGov = !state.autoNotifyGov;
        const sent = maybeAutoNotifyTopPerformers();
        saveState();
        if (sent) showBanner(`Auto-notified Government for ${sent} qualifying Top-3 performer(s)!`);
        render();
      };
    }
    const nomTop3Btn = document.getElementById('btn-nominate-top3');
    if (nomTop3Btn) {
      nomTop3Btn.onclick = () => {
        const course = getCourse(state.selectedSanctionCourseId);
        const top3 = topPerformers(rankCourse(allStudentPairs(), course), 3);
        let created = 0;
        top3.forEach(row => {
          if (submitNominationForRow(course, row).created) created += 1;
        });
        saveState();
        showBanner(created
          ? `Reported ${created} Top-3 performer(s) of "${course.title.en}" to the local demo nomination desk!`
          : 'All current Top-3 performers for this course have already been added to the local demo nomination desk.');
        render();
      };
    }
    document.querySelectorAll('[data-nominate-one]').forEach(btn => {
      btn.onclick = () => {
        const course = getCourse(state.selectedSanctionCourseId);
        const row = rankCourse(allStudentPairs(), course).find(r => r.account.loginId === btn.dataset.nominateOne);
        if (!row) return;
        const res = submitNominationForRow(course, row);
        saveState();
        showBanner(res.created ? `Submitted ${row.profile.name} (#${row.rank}) to the local demo nomination desk!` : 'Already nominated.');
        render();
      };
    });
    document.querySelectorAll('[data-preview-letter]').forEach(btn => {
      btn.onclick = () => {
        const nom = state.nominations.find(n => n.id === btn.dataset.previewLetter);
        if (!nom) return;
        activeLetterModal = buildNominationLetter(nom);
        if (state.view !== 'sanctions') {
          state.selectedSanctionCourseId = nom.courseId;
          state.view = 'sanctions';
        }
        render();
      };
    });
    const closeLetter = document.getElementById('btn-close-letter');
    if (closeLetter) closeLetter.onclick = () => { activeLetterModal = null; render(); };
    const copyLetter = document.getElementById('btn-copy-letter');
    if (copyLetter) copyLetter.onclick = () => copyToClipboard(activeLetterModal, 'Official Government nomination letter copied!');

    document.querySelectorAll('[data-nom-action]').forEach(btn => {
      btn.onclick = () => {
        const idx = state.nominations.findIndex(n => n.id === btn.dataset.nomId);
        if (idx < 0) return;
        const nom = state.nominations[idx];
        const to = btn.dataset.nomAction;
        const patch = {};
        let note = `Status updated to ${STATUS_LABELS[to]}`;
        if (to === 'sanctioned') {
          const amtEl = document.getElementById(`grant-amt-${nom.id}`);
          const ordEl = document.getElementById(`grant-ord-${nom.id}`);
          patch.sanctionedAmount = Number(amtEl?.value || nom.project?.amount || 22000);
          patch.sanctionOrderNo = (ordEl?.value || `GO-EDU-2027-0${20 + idx}`).trim();
          patch.remarks = `Sanctioned ₹${patch.sanctionedAmount.toLocaleString('en-IN')} under Order ${patch.sanctionOrderNo} for project & higher study.`;
          note = patch.remarks;
        } else if (to === 'disbursed') {
          patch.remarks = `Funds (₹${Number(nom.sanctionedAmount).toLocaleString('en-IN')}) disbursed to student scholarship account.`;
          note = patch.remarks;
        }
        state.nominations[idx] = transition(nom, NOMINATION_FLOW, to, {
          by: currentAccount().loginId,
          note,
          patch
        });
        saveState();
        showBanner(`${nom.studentName}: ${STATUS_LABELS[to]}!`);
        render();
      };
    });

    // Teaching Hubs bindings
    const syncHubDraft = () => {
      hubFormDraft.orderType = document.getElementById('hub-order-type')?.value || hubFormDraft.orderType;
      hubFormDraft.teacherId = document.getElementById('hub-teacher')?.value || hubFormDraft.teacherId;
      hubFormDraft.venueId = document.getElementById('hub-venue')?.value || hubFormDraft.venueId;
      hubFormDraft.topicId = document.getElementById('hub-topic')?.value || hubFormDraft.topicId;
      hubFormDraft.date = document.getElementById('hub-date')?.value || hubFormDraft.date;
      hubFormDraft.time = document.getElementById('hub-time')?.value || hubFormDraft.time;
      hubFormDraft.village = document.getElementById('hub-filter-village')?.value || 'all';
      hubFormDraft.grade = document.getElementById('hub-filter-grade')?.value || 'all';
      hubFormDraft.weakTopicId = document.getElementById('hub-filter-weak')?.value ?? '';
      hubFormDraft.notes = document.getElementById('hub-notes')?.value || '';
    };
    ['hub-order-type', 'hub-teacher', 'hub-venue', 'hub-topic', 'hub-date', 'hub-time', 'hub-filter-village', 'hub-filter-grade', 'hub-filter-weak'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.onchange = () => { syncHubDraft(); render(); };
    });
    const hubNotesEl = document.getElementById('hub-notes');
    if (hubNotesEl) hubNotesEl.oninput = () => { hubFormDraft.notes = hubNotesEl.value; };

    const createHubBtn = document.getElementById('btn-create-hub-order');
    if (createHubBtn) {
      createHubBtn.onclick = () => {
        syncHubDraft();
        const matched = selectAudience(allStudentPairs(), {
          village: hubFormDraft.village,
          grade: hubFormDraft.grade,
          weakTopicId: hubFormDraft.weakTopicId
        });
        if (!matched.length) {
          showBanner('Select at least one student in the audience filter.', true);
          return;
        }
        const teacher = state.teachers.find(tc => tc.id === hubFormDraft.teacherId) || state.teachers[0];
        const venue = HUB_VENUES.find(v => v.id === hubFormDraft.venueId) || HUB_VENUES[0];
        const newOrder = {
          id: `HUB-2027-0${state.hubRequests.length + 1}`,
          orderType: hubFormDraft.orderType,
          teacherId: teacher.id,
          venueId: venue.id,
          topicId: hubFormDraft.topicId,
          courseId: COURSES.find(c => c.topicIds.includes(hubFormDraft.topicId))?.id || 'course-agri-science',
          date: hubFormDraft.date,
          time: hubFormDraft.time,
          durationMins: 60,
          filters: { village: hubFormDraft.village, grade: hubFormDraft.grade, weakTopicId: hubFormDraft.weakTopicId },
          studentIds: matched.map(m => m.account.loginId),
          rsvps: {},
          notes: hubFormDraft.notes,
          status: 'requested',
          history: [
            { status: 'requested', at: Date.now(), by: currentAccount().loginId, note: `${hubFormDraft.orderType} dispatched to ${teacher.name} for ${venue.name}.` }
          ]
        };
        state.hubRequests.unshift(newOrder);
        saveState();
        showBanner(`${hubFormDraft.orderType} sent to ${teacher.name} for ${venue.name}!`);
        render();
      };
    }

    document.querySelectorAll('[data-toggle-teacher]').forEach(sw => {
      sw.onclick = () => {
        const tc = state.teachers.find(item => item.id === sw.dataset.toggleTeacher);
        if (!tc) return;
        tc.available = !tc.available;
        saveState();
        render();
      };
    });

    document.querySelectorAll('[data-hub-action]').forEach(btn => {
      btn.onclick = () => {
        const idx = state.hubRequests.findIndex(h => h.id === btn.dataset.hubId);
        if (idx < 0) return;
        const req = state.hubRequests[idx];
        const to = btn.dataset.hubAction;
        const venue = HUB_VENUES.find(v => v.id === req.venueId) || HUB_VENUES[0];
        const patch = {};
        if (to === 'completed') {
          patch.attendedCount = Math.max(Object.values(req.rsvps || {}).filter(Boolean).length, req.studentIds.length);
        }
        state.hubRequests[idx] = transition(req, HUB_FLOW, to, {
          by: currentAccount().loginId,
          note: `${STATUS_LABELS[to]} (${venue.name})`,
          patch
        });
        saveState();
        if (to === 'invites_sent') {
          showBanner(`Invited ${req.studentIds.length} students to ${venue.name}! Students can now RSVP in Hub Invites.`);
        } else {
          showBanner(`Hub Order ${req.id}: ${STATUS_LABELS[to]}.`);
        }
        render();
      };
    });

    document.querySelectorAll('[data-copy-msg]').forEach(btn => {
      btn.onclick = () => copyToClipboard(btn.dataset.copyMsg, 'WhatsApp / SMS message copied!');
    });

    // Educator desk bindings
    const copyDigest = document.getElementById('btn-copy-digest');
    if (copyDigest) copyDigest.onclick = () => copyToClipboard(document.getElementById('digest-text').textContent, 'Weekly WhatsApp / SMS digest copied!');

    const sampleBtn = document.getElementById('btn-load-sample');
    if (sampleBtn) sampleBtn.onclick = () => { document.getElementById('bulk-ids').value = 'VS-STU-205\nVS-STU-206\nZPHS-088'; };

    const verifyBtn = document.getElementById('btn-verify-ids');
    if (verifyBtn) {
      verifyBtn.onclick = () => {
        const raw = (document.getElementById('bulk-ids').value || '').trim();
        if (!raw) { showBanner('Please enter at least one Login ID.', true); return; }
        const ids = raw.split(/[\s,;]+/).map(s => s.toUpperCase()).filter(Boolean);
        let added = 0, dup = 0;
        ids.forEach(id => {
          if (state.roster.some(r => r.id === id)) { dup += 1; return; }
          state.roster.unshift({ id, name: `Student ${id}`, grade: 'Grade 7 · Rural K–12', status: 'Verified', sync: 'On device' });
          added += 1;
        });
        saveState();
        showBanner(`Whitelisted ${added} Login ID(s)${dup ? ` (${dup} duplicate skipped)` : ''}.`);
        render();
      };
    }

    document.querySelectorAll('[data-quick-login]').forEach(btn => {
      btn.onclick = () => signInWithLoginId(btn.dataset.quickLogin, { announce: true });
    });

    const csvBtn = document.getElementById('btn-export-csv');
    if (csvBtn) {
      csvBtn.onclick = () => {
        const rows = [['Login ID', 'Student', 'Grade & Village', 'Status', 'Sync'], ...state.roster.map(r => [r.id, r.name, r.grade, r.status, r.sync])];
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
  document.querySelectorAll('.nav-btn').forEach(b => {
    b.onclick = () => { stopAudio(); state.view = b.dataset.view; saveState(); render(); };
  });
  document.querySelectorAll('.tab-btn').forEach(b => {
    b.onclick = () => { stopAudio(); state.tab = b.dataset.tab; saveState(); render(); };
  });
  document.querySelectorAll('.lang-btn').forEach(b => {
    b.onclick = () => { stopAudio(); state.lang = b.dataset.lang; document.documentElement.lang = state.lang; saveState(); render(); };
  });
  document.getElementById('btn-net-toggle').onclick = toggleOnline;
  document.getElementById('btn-open-login').onclick = openLoginModal;
  document.getElementById('btn-close-login').onclick = closeLoginModal;
  document.getElementById('login-modal').addEventListener('click', e => {
    if (e.target.id === 'login-modal') closeLoginModal();
  });

  // Save scroll position periodically for accurate per-login lesson resume
  let scrollTimer = null;
  window.addEventListener('scroll', () => {
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(() => saveState(true), 250);
  }, { passive: true });

  window.addEventListener('online', updateConnection);
  window.addEventListener('offline', updateConnection);
  window.addEventListener('focus', () => { state.profiles.forEach(profile => refreshWeek(profile)); saveState(false); });
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});

  // Boot: Check URL ?login=ID or auto-resume active Login ID's previously initiated lesson / course task!
  const urlLogin = new URLSearchParams(window.location.search).get('login');
  signInWithLoginId(urlLogin || state.activeLoginId || 'VS-STU-101', { announce: true });

  void loadCatalog();
  void loadProgramDirectory();
  void loadSummary().then(() => { if (state.view === 'educator') render(); });
  void syncQueue();
})();
