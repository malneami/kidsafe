import "./kidquest.css";

const mascot = document.getElementById("kq-mascot");
const totalStarsEl = document.getElementById("kq-total-stars");

function cheerMascot() {
  mascot?.classList.remove("kq-mascot--cheer");
  void mascot?.offsetWidth;
  mascot?.classList.add("kq-mascot--cheer");
}

function addStar(n = 1) {
  totalStars += n;
  if (totalStarsEl) totalStarsEl.textContent = "⭐ " + totalStars;
  cheerMascot();
}

let totalStars = 0;
let currentStep = 0;
let hazardFound = new Set();
let pendingHazardIndex = null;
let quizIndex = 0;
let quizAnswered = false;
let matchSelected = null;
let matchPairsDone = 0;
let matchLocked = false;

const STORY_HTML = `
<p>في صباحٍ فوّاحٍ رائحة العشب 🌿، استيقظتُ وأنا <strong>ليو الأسد المهمّام</strong> 🦁! الشمس تلوّن السماء بالذهب ✨ والعصافير تغنّي: «غنّي معنا يا ليو!» 🐦</p>
<p>ركضتُ نحو الورشة الصغيرة حيث تنام دراجتي 🚲 وسكوترتي 🛴. لكن… <em>هدوء غريب!</em> سمعتُ همسًا خفيفًا بين الأوراق: <strong>شششش… وششش…</strong> هل كان ذلك الريح؟ أم شيء يختبئ؟ 🍃</p>
<p>فتحتُ الخزانة ببطء — ووجدتُ ورقة ملوّنة مرسوم عليها <strong>خريطة الأمان السرّية</strong> 🗺️! مكتوب تحتها بخطٍ لامع: «من يجد الخمسة أماكن الخفية… يصبح بطل الحديقة!»</p>
<p>قلبي دقّ دقّ دقّ 💓 — ثم تذكّرتُ فجأة: نسيتُ خوذتي فوق الرف العالي! 😮 قلتُ: «رأسي ثمين مثل التاج 👑 — لا أتحرّك قبل أن أحميه!»</p>
<p>في تلك اللحظة، ظهر ظلٌ صغير تحت الشجرة… اقتربتُ بحذر… واكتشفتُ أنه <strong>قطٌّ فضوليّ</strong> يلعب بذيله! هراء سعيد — ليست وحشًا، بل صديقًا جديدًا 🐱💛</p>
<p>الآن أنت معي في المغامرة: سندور في الحديقة، نبحث عن <strong>خمس مفاجآت</strong> قد تكون خطرة، ثم نواجه <strong>أسئلة ذكية</strong>، ثم <strong>لغز الأزواج</strong>… وهناك جائزة تلمع في النهاية! 🏅</p>
<p><strong>سؤال ليو الأخير قبل الانطلاق:</strong> هل أنت جاهز لتكون <em>شريك بطل الأمان</em> وتكتشف معي ما يحدث خلف كل زاوية؟ 🌟</p>
`;

const STORY_TEASER =
  "تلميح صغير: الخطر لا يصرخ بصوت عالٍ أحيانًا… بل يختبئ بهدوء! هل ستجد كل الأماكن؟ 👀";

const CHAPTER_HOOKS = {
  1: {
    tag: "الفصل ٢ — الحديقة تهمس",
    html: `<p>دخلنا البوابة معًا… والهواء يهمس: <strong>«خمسة أسرار… خمسة نجوم…»</strong> ⭐</p>
<p>ليو يضع خوذته بفخر 🪖 ويقول: «كل نقطة تومض على الخريطة قد تخبئ مفاجأة — ليست لمزّة، بل لتعلّمنا كيف نلعب بذكاء!»</p>
<p><em>هل تسمع صوت العجلة البعيد؟ طق طق طق…</em> اضغط على الأماكن المشبوهة قبل أن «تنزلق» المفاجأة! 💨</p>`,
  },
  2: {
    tag: "الفصل ٣ — غيمة الأسئلة",
    html: `<p>فجأة، تجمّدتْ الحديقة كأنّ السماء حملت <strong>غيمة أسئلة</strong> رقيقة ☁️✨</p>
<p>ليو يضحك: «لا تخف! هذه الغيمة تسألنا بلطف: <strong>صح أم خطأ؟</strong> كل إجابة صحيحة تقرّبنا من لقب الأبطال!»</p>
<p>الأسئلة تبدأ سهلة مثل الحلوى 🍬… ثم تصبح أذكى قليلًا — لأنّ العقول الصغيرة تكبر مع كل محاولة! 🧠💪</p>`,
  },
  3: {
    tag: "الفصل ٤ — لغز الخيوط الملونة",
    html: `<p>بعد الغيمة، سقطتْ من السماء <strong>قطع لغز</strong> ملوّنة كأنها أحجية ساحرة 🧩</p>
<p>ليو يهمس: «كل قاعدة لها صديقها الصحيح — مثل الجوربين في زوجٍ واحد! اربطهم معًا وستسمع صوت <strong>ياااي!</strong> داخل قلبك» 🎉</p>
<p><em>تحذير لطيف:</em> إن اختارَ أحدهما خطأ… اللغز يضحك ويعيد المحاولة — لا يعاقب، بل يشجّع! 😄</p>`,
  },
  4: {
    tag: "الفصل ٥ — لحظة التتويج",
    html: `<p>انفتح باب صغير من ضوء ذهبي 🌅… والحديقة تصفّق بأوراقها: <strong>«أحسنت… أحسنت!»</strong></p>
<p>ليو يرفع مخلبه عاليًا: «أنت لم تكمل اللعبة فقط — أنت تعلّمتَ أن تكون حارسًا لرأسك وللأصدقاء من حولك!» 🦁</p>
<p>الآن حان وقت <strong>الشارة والشهادة</strong> — اكتب اسمك البطل ليحفظه التاريخ… أو على الأقل نحن نحفظه في قلوبنا! 💖</p>`,
  },
  5: {
    tag: "الختام — أغنية الرحلة",
    html: `<p>الليل يلوّن السماء بالبنفسجي الناعم 🌙، والنجوم تومض كأنها تقول: <strong>«غنِّ مع ليو!»</strong></p>
<p>هذه الأنشودة مثل <em>حقيبة صغيرة</em> تحمل درس اليوم — خذها معك إلى البيت والمدرسة والملعب! 🎒</p>`,
  },
};

const HAZARDS = [
  {
    title: "🪖 خوذة معلّقة لا على الرأس!",
    leo: "🦁 ليو يهمس: «هذا مثل درع نسيناه في البيت… لنصلح الأمر!»",
    where: "قرب الدراجة 🚲",
    why: "بدون خوذة، الرأس قد يتأذى بسهولة لو سقطنا — والرأس فيه دماغنا الذكي! 🧠",
    fix: "نرتدي الخوذة ونربطها بإحكام قبل أول دفعة!",
  },
  {
    title: "⚽ كرة على الممر!",
    leo: "🦁 ليو يتفحّص الأرض: «شيء مستدير يتحرك… هل هو صديق أم فخ؟»",
    where: "في منتصف الطريق",
    why: "قد تمنعنا من التوجيه بأمان أو تجعلنا نتعثر — ووosh! 💨",
    fix: "ننقل الكرة جانبًا أو نلعب بعيدًا عن مسار الركوب.",
  },
  {
    title: "🛴 سكوتر قرب السلالم!",
    leo: "🦁 ليو يتوقف فجأة: «الدرج يشبه منزلقًا كبيرًا… لنبتعد قليلًا!»",
    where: "بجانب الدرج",
    why: "السقوط من درج مرتفع خطر جدًا حتى للأبطال الصغار.",
    fix: "نركب في مكان مسطح وبعيد عن الدرج، ومع شخص كبير يراقبنا.",
  },
  {
    title: "🧸 ألعاب صغيرة على الأرض!",
    leo: "🦁 ليو يحدّق: «قطع صغيرة تلمع… قد تلتفّ حول العجلة كخيوط عنكبوت لطيف لكنه مزعج!» 🕸️",
    where: "تحت العجلات",
    why: "قد تتوقف العجلة فجأة أو تنزلق — يا إلهي!",
    fix: "ننظف المسار قبل الركوب ونحفظ الألعاب في صندوق.",
  },
  {
    title: "🚗 قرب الشارع بدون مرافق!",
    leo: "🦁 ليو يضع مخلبه على قلبه: «هناك ضجيج بعيد… الشارع مكان الكبار فقط مع حارسنا!»",
    where: "نهاية الحديقة",
    why: "الشارع للسيارات الكبيرة — نحتاج بالغًا يحمينا.",
    fix: "نلعب في المنطقة الآمنة ولا نقترب من الشارع إلا مع كبير.",
  },
];

const QUIZ = [
  {
    q: "الخوذة تحمي رأسي لو انزلقت عن الدراجة.",
    a: true,
    ok: "🦁 زئير! صحيح! الخوذة مثل درع صغير لرأسك!",
    bad: "🦁 أووبس! الخوذة فعلًا تحمي الرأس — فكّر مع ليو!",
  },
  {
    q: "يمكنني ركوب السكوتر بلا خوذة لأنني في الحديقة فقط.",
    a: false,
    ok: "🦁 رائع! حتى في الحديقة نرتدي الخوذة — السقوط يمكن أن يحدث في أي مكان!",
    bad: "🦁 أووبس! الحديقة ليست استثناءً — الخوذة دائمًا مع الركوب!",
  },
  {
    q: "يجب أن تكون الخوذة ملائمة لحجم رأسي وليست كبيرة جدًا أو صغيرة.",
    a: true,
    ok: "🦁 نعم! الخوذة الصحيحة مثل حذاء مريح — لازم تكون مناسبة!",
    bad: "🦁 قريب! الخوذة لازم تلائم الرأس لتعمل حمايتها بشكل جيد!",
  },
  {
    q: "إذا تشققت الخوذة من سقوط قوي، نستمر باستخدامها لأنها لا تزال جميلة.",
    a: false,
    ok: "🦁 ممتاز! الخوذة المكسورة لا تحمي كما يجب — نستبدلها!",
    bad: "🦁 فكّر معي: الشقوق تضعف الحماية — الأفضل خوذة جديدة!",
  },
  {
    q: "يكفي أن تكون الخوذة ملونة فقط، حتى لو كانت قديمة جدًا.",
    a: false,
    ok: "🦁 أحسنت! اللون لا يكفي — نحتاج خوذة سليمة وحديثة!",
    bad: "🦁 الخوذة ليست زينة فقط — السلامة أهم من اللون!",
  },
  {
    q: "حتى لو سأركب لمسافة قصيرة جدًا، من الأفضل أن أرتدي الخوذة.",
    a: true,
    ok: "🦁 بطل! الحوادث لا تسأل عن المسافة — الخوذة عادة ذكية!",
    bad: "🦁 تلميح: المسافات القصيرة قد تكون فيها سقوط — الخوذة دائمًا!",
  },
];

const MATCH_PAIRS = [
  { id: "a", left: "قبل أن أركب 🚲", right: "أرتدي الخوذة 🪖" },
  { id: "b", left: "خوذة مكسورة 💔", right: "نستبدلها بخوذة جديدة ✨" },
  { id: "c", left: "أركب بسرعة كبيرة 💨", right: "أبطئ وأنتبه للطريق 🛑" },
  { id: "d", left: "رأسي ثمين 👑", right: "أحميه بالخوذة دائمًا 🦁" },
];

const SONG_LINES = [
  "خوذتي فوق راسي — وأنا مبسوط يا ليو! 🎵",
  "أركب ببطء وانتباه — وما أندفع زي الطيور! 🐦",
  "دماغي غالي — أحميه وأنا فرحان! 🧠💛",
  "وُش وُش — والريح تمشي — وأنا ماسك المقود! 💨",
  "كبيري يراقبني — ياااي نحن فريق! 👨‍👧",
  "أنا بطل أمان — قوي زيّ الأسد! 🦁⭐",
];

const SONG_MOTIONS =
  "حركات مقترحة: 👏 صفّق مع كل سطر · 🙆 ارفع يديك فوق الرأس عند «خوذتي» · 😁 ابتسم عند «بطل أمان» · 🦶 اضغط وهميًا على المكبح عند «أبطئ».";

function panels() {
  return [...document.querySelectorAll(".kq-panel")];
}

function dots() {
  return [...document.querySelectorAll(".kq-step-dot")];
}

function applyChapterHook(step) {
  for (let s = 1; s <= 5; s++) {
    const el = document.getElementById("kq-hook-" + s);
    if (!el) continue;
    if (s === step && CHAPTER_HOOKS[s]) {
      const ch = CHAPTER_HOOKS[s];
      el.innerHTML =
        '<span class="kq-chapter-tag">' +
        ch.tag +
        "</span><div class=\"kq-chapter-body\">" +
        ch.html +
        "</div>";
      el.hidden = false;
    } else {
      el.innerHTML = "";
      el.hidden = true;
    }
  }
}

function showPanel(step) {
  currentStep = step;
  panels().forEach((p, i) => {
    const on = i === step;
    p.classList.toggle("kq-panel--active", on);
    p.hidden = !on;
  });
  dots().forEach((d, i) => {
    d.classList.toggle("active", i === step);
    d.classList.toggle("done", i < step);
  });
  applyChapterHook(step);
}

function initStory() {
  const el = document.getElementById("kq-story-text");
  if (el) el.innerHTML = STORY_HTML;
  const teaser = document.getElementById("kq-story-teaser");
  if (teaser) {
    teaser.textContent = STORY_TEASER;
  }
  document.getElementById("kq-start-game")?.addEventListener("click", () => {
    showPanel(1);
  });
}

function initHazards() {
  const overlay = document.getElementById("kq-hazard-overlay");
  const popTitle = document.getElementById("kq-pop-title");
  const popLeo = document.getElementById("kq-pop-leo");
  const popWhy = document.getElementById("kq-pop-why");
  const popFix = document.getElementById("kq-pop-fix");
  const popClose = document.getElementById("kq-pop-close");
  const countEl = document.getElementById("kq-hazard-count");
  const nextBtn = document.getElementById("kq-spot-next");

  document.querySelectorAll(".kq-hotspot").forEach((btn) => {
    btn.addEventListener("click", () => {
      const i = Number(btn.dataset.h);
      if (hazardFound.has(i)) return;
      pendingHazardIndex = i;
      const h = HAZARDS[i];
      popTitle.textContent = h.title;
      if (popLeo) popLeo.textContent = h.leo || "";
      popWhy.textContent = "📍 المكان: " + h.where + " — " + h.why;
      popFix.textContent = "✅ ماذا نفعل؟ " + h.fix;
      overlay?.classList.remove("hidden");
      popClose?.focus();
    });
  });

  popClose?.addEventListener("click", () => {
    overlay?.classList.add("hidden");
    if (pendingHazardIndex !== null && !hazardFound.has(pendingHazardIndex)) {
      hazardFound.add(pendingHazardIndex);
      const hotspots = [...document.querySelectorAll(".kq-hotspot")];
      const b = hotspots.find((el) => Number(el.dataset.h) === pendingHazardIndex);
      if (b) b.disabled = true;
      addStar(1);
      if (countEl) countEl.textContent = "النجوم: " + hazardFound.size + " / 5";
      if (hazardFound.size >= 5 && nextBtn) nextBtn.disabled = false;
    }
    pendingHazardIndex = null;
  });

  nextBtn?.addEventListener("click", () => {
    showPanel(2);
    renderQuiz();
  });
}

function renderQuiz() {
  quizIndex = 0;
  quizAnswered = false;
  const fb = document.getElementById("kq-quiz-feedback");
  const next = document.getElementById("kq-quiz-next");
  if (fb) {
    fb.textContent = "";
    fb.className = "kq-feedback";
  }
  if (next) next.hidden = true;
  showQuizQuestion();
}

function showQuizQuestion() {
  const Q = QUIZ[quizIndex];
  const num = document.getElementById("kq-quiz-num");
  const qEl = document.getElementById("kq-quiz-q");
  const fb = document.getElementById("kq-quiz-feedback");
  const next = document.getElementById("kq-quiz-next");
  const tBtn = document.getElementById("kq-quiz-true");
  const fBtn = document.getElementById("kq-quiz-false");

  if (num) num.textContent = "السؤال " + (quizIndex + 1) + " من 6";
  if (qEl) qEl.textContent = Q.q;
  quizAnswered = false;
  if (fb) {
    fb.textContent = "";
    fb.className = "kq-feedback";
  }
  if (next) next.hidden = true;
  if (tBtn) tBtn.disabled = false;
  if (fBtn) fBtn.disabled = false;
}

function answerQuiz(choice) {
  if (quizAnswered) return;
  quizAnswered = true;
  const Q = QUIZ[quizIndex];
  const ok = choice === Q.a;
  const fb = document.getElementById("kq-quiz-feedback");
  const next = document.getElementById("kq-quiz-next");
  const tBtn = document.getElementById("kq-quiz-true");
  const fBtn = document.getElementById("kq-quiz-false");

  if (tBtn) tBtn.disabled = true;
  if (fBtn) fBtn.disabled = true;

  if (fb) {
    fb.textContent = ok ? Q.ok : Q.bad;
    fb.className = "kq-feedback " + (ok ? "ok" : "bad");
  }
  if (ok) addStar(1);
  cheerMascot();
  if (next) next.hidden = false;
}

function initQuiz() {
  document.getElementById("kq-quiz-true")?.addEventListener("click", () => answerQuiz(true));
  document.getElementById("kq-quiz-false")?.addEventListener("click", () => answerQuiz(false));
  document.getElementById("kq-quiz-next")?.addEventListener("click", () => {
    quizIndex++;
    if (quizIndex >= QUIZ.length) {
      showPanel(3);
      buildMatchGrid();
    } else {
      showQuizQuestion();
    }
  });
}

function buildMatchGrid() {
  matchSelected = null;
  matchPairsDone = 0;
  matchLocked = false;
  const grid = document.getElementById("kq-match-grid");
  const countEl = document.getElementById("kq-match-count");
  const nextBtn = document.getElementById("kq-match-next");
  if (nextBtn) nextBtn.disabled = true;
  if (countEl) countEl.textContent = "الأزواج: 0 / 4";
  if (!grid) return;

  const cards = [];
  MATCH_PAIRS.forEach((p) => {
    cards.push({ text: p.left, pair: p.id });
    cards.push({ text: p.right, pair: p.id });
  });
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }

  grid.innerHTML = "";
  cards.forEach((c, idx) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "kq-match-card";
    b.textContent = c.text;
    b.dataset.pair = c.pair;
    b.dataset.idx = String(idx);
    b.addEventListener("click", () => onMatchClick(b));
    grid.appendChild(b);
  });
}

function onMatchClick(card) {
  if (matchLocked || card.classList.contains("matched") || card.disabled) return;

  if (!matchSelected) {
    matchSelected = card;
    card.classList.add("selected");
    return;
  }

  if (matchSelected === card) {
    matchSelected.classList.remove("selected");
    matchSelected = null;
    return;
  }

  const first = matchSelected;
  const same = first.dataset.pair === card.dataset.pair;

  if (same) {
    matchLocked = true;
    first.classList.remove("selected");
    first.classList.add("matched");
    card.classList.add("matched");
    first.disabled = true;
    card.disabled = true;
    matchSelected = null;
    matchPairsDone++;
    addStar(1);
    const countEl = document.getElementById("kq-match-count");
    if (countEl) countEl.textContent = "الأزواج: " + matchPairsDone + " / 4";
    const nextBtn = document.getElementById("kq-match-next");
    if (matchPairsDone >= 4 && nextBtn) nextBtn.disabled = false;
    cheerMascot();
    matchLocked = false;
  } else {
    first.classList.remove("selected");
    card.classList.add("selected");
    matchLocked = true;
    setTimeout(() => {
      card.classList.remove("selected");
      matchSelected = null;
      matchLocked = false;
    }, 450);
  }
}

function initMatch() {
  document.getElementById("kq-match-next")?.addEventListener("click", () => {
    showPanel(4);
  });
}

function initReward() {
  document.getElementById("kq-make-cert")?.addEventListener("click", () => {
    const name = document.getElementById("kq-child-name")?.value?.trim() || "البطل الصغير";
    const cert = document.getElementById("kq-certificate");
    const text = document.getElementById("kq-cert-text");
    if (text) {
      text.innerHTML =
        "<strong>" +
        escapeHtml(name) +
        "</strong> أصبح الآن <strong>نجم سلامة معتمدًا</strong>! 🌟<br/>أكمل مغامرة الخوذة مع ليو الأسد 🦁 — أحسنت!";
    }
    cert?.classList.remove("hidden");
    addStar(2);
  });

  document.getElementById("kq-to-song")?.addEventListener("click", () => {
    const lyrics = document.getElementById("kq-song-lyrics");
    const motions = document.getElementById("kq-song-motions");
    if (lyrics) {
      lyrics.innerHTML = SONG_LINES.map((l) => "<div>" + escapeHtml(l) + "</div>").join("");
    }
    if (motions) motions.textContent = SONG_MOTIONS;
    showPanel(5);
  });
}

function escapeHtml(s) {
  const d = document.createElement("div");
  d.textContent = s;
  return d.innerHTML;
}

function maybeSpeakSong() {
  if (!("speechSynthesis" in window)) return;
  const lines = SONG_LINES.join(" — ");
  const u = new SpeechSynthesisUtterance(lines);
  u.lang = "ar-SA";
  u.rate = 0.88;
  const voices = speechSynthesis.getVoices();
  const ar = voices.find((v) => v.lang?.toLowerCase().startsWith("ar"));
  if (ar) u.voice = ar;
  speechSynthesis.cancel();
  speechSynthesis.speak(u);
}

function initSong() {
  document.getElementById("kq-listen-song")?.addEventListener("click", () => {
    maybeSpeakSong();
  });
  document.getElementById("kq-play-again")?.addEventListener("click", () => {
    speechSynthesis?.cancel();
    resetGame();
  });
}

function resetGame() {
  totalStars = 0;
  if (totalStarsEl) totalStarsEl.textContent = "⭐ 0";
  hazardFound = new Set();
  pendingHazardIndex = null;
  quizIndex = 0;
  quizAnswered = false;
  matchSelected = null;
  matchPairsDone = 0;
  document.querySelectorAll(".kq-hotspot").forEach((b) => {
    b.disabled = false;
  });
  document.getElementById("kq-hazard-count").textContent = "النجوم: 0 / 5";
  document.getElementById("kq-spot-next").disabled = true;
  document.getElementById("kq-certificate")?.classList.add("hidden");
  document.getElementById("kq-child-name").value = "";
  showPanel(0);
}

function init() {
  showPanel(0);
  initStory();
  initHazards();
  initQuiz();
  initMatch();
  initReward();
  initSong();

  if ("speechSynthesis" in window) {
    speechSynthesis.addEventListener("voiceschanged", () => {}, { once: true });
  }
}

init();
