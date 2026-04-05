import { modalData, questions } from "./data.js";
import { topicMedia, youtubeEmbedUrl, youtubeSearchUrl } from "./media.js";
import { speakArabic, stopSpeech, speechSupported, isSpeaking } from "./speech.js";
import "./style.css";

const els = {};

function cacheEls() {
  els.modal = document.getElementById("modal");
  els.modalTitle = document.getElementById("modal-title");
  els.modalDesc = document.getElementById("modal-desc");
  els.modalList = document.getElementById("modal-list");
  els.readBtn = document.getElementById("modal-read-btn");
  els.stopSpeechBtn = document.getElementById("modal-stop-speech");
  els.tabText = document.getElementById("tab-text");
  els.tabMedia = document.getElementById("tab-media");
  els.panelText = document.getElementById("modal-panel-text");
  els.panelMedia = document.getElementById("modal-panel-media");
  els.youtube = document.getElementById("modal-youtube");
  els.videoShell = document.getElementById("modal-video-shell");
  els.videoFallback = document.getElementById("modal-video-fallback");
  els.videoCaption = document.getElementById("modal-video-caption");
  els.videoSearch = document.getElementById("modal-video-search");
}

let currentModalKey = null;
let iframeLoadedForKey = null;

function buildNarration(d) {
  return [d.title, d.desc, ...d.items].join(". ");
}

function updateSpeechButtons() {
  const speaking = isSpeaking();
  if (els.stopSpeechBtn) els.stopSpeechBtn.hidden = !speaking;
  if (els.readBtn) els.readBtn.setAttribute("aria-pressed", speaking ? "true" : "false");
}

function setModalTab(which) {
  const isText = which === "text";
  els.tabText?.classList.toggle("active", isText);
  els.tabMedia?.classList.toggle("active", !isText);
  els.tabText?.setAttribute("aria-selected", String(isText));
  els.tabMedia?.setAttribute("aria-selected", String(!isText));
  els.panelText?.classList.toggle("hidden", !isText);
  els.panelMedia?.classList.toggle("hidden", isText);
  if (!isText) ensureIframeLoaded();
}

function ensureIframeLoaded() {
  const media = topicMedia[currentModalKey];
  if (!media?.youtubeId || !els.youtube) return;
  if (iframeLoadedForKey === currentModalKey) return;
  const url = youtubeEmbedUrl(media.youtubeId);
  if (url) {
    els.youtube.src = url;
    iframeLoadedForKey = currentModalKey;
  }
}

function openModal(key) {
  const d = modalData[key];
  if (!d) return;

  stopSpeech();
  currentModalKey = key;
  iframeLoadedForKey = null;

  els.modalTitle.textContent = d.title;
  els.modalDesc.textContent = d.desc;
  els.modalList.innerHTML = "";
  d.items.forEach((item) => {
    const li = document.createElement("li");
    li.textContent = item;
    els.modalList.appendChild(li);
  });

  const media = topicMedia[key] || {
    youtubeId: "",
    searchQuery: d.title,
    videoCaption: "",
  };

  if (els.videoSearch) {
    els.videoSearch.href = youtubeSearchUrl(media.searchQuery || d.title);
  }

  if (els.youtube) els.youtube.src = "";

  if (media.youtubeId) {
    els.videoShell?.classList.remove("hidden");
    els.videoFallback?.classList.add("hidden");
    if (els.videoCaption) els.videoCaption.textContent = media.videoCaption || "";
  } else {
    els.videoShell?.classList.add("hidden");
    els.videoFallback?.classList.remove("hidden");
    if (els.videoCaption) els.videoCaption.textContent = "";
  }

  setModalTab("text");
  els.modal.classList.add("open");
  document.body.style.overflow = "hidden";

  if (els.readBtn) {
    els.readBtn.disabled = !speechSupported();
    els.readBtn.title = speechSupported()
      ? ""
      : "المتصفح لا يدعم القراءة الصوتية (Speech Synthesis)";
  }
  updateSpeechButtons();
}

function closeModalNow() {
  stopSpeech();
  if (els.youtube) els.youtube.src = "";
  iframeLoadedForKey = null;
  currentModalKey = null;
  els.modal?.classList.remove("open");
  document.body.style.overflow = "";
  updateSpeechButtons();
}

function overlayClose(e) {
  if (e.target.id === "modal") closeModalNow();
}

let qi = 0;

function renderQ() {
  const q = questions[qi % questions.length];
  document.getElementById("quiz-q").textContent =
    "س" + ((qi % questions.length) + 1) + ": " + q.q;
  const opts = document.getElementById("quiz-opts");
  opts.innerHTML = "";
  document.getElementById("quiz-ans").textContent = "";
  q.opts.forEach((o, i) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "quiz-opt";
    btn.textContent = o;
    btn.addEventListener("click", () => {
      document.querySelectorAll(".quiz-opt").forEach((b) => b.classList.remove("selected"));
      btn.classList.add("selected");
      const ans = document.getElementById("quiz-ans");
      if (i === q.correct) {
        ans.textContent = q.explain;
        ans.style.color = "#5cb85c";
      } else {
        ans.textContent =
          "ليس تمامًا — الإجابة الصحيحة: «" + q.opts[q.correct] + "»";
        ans.style.color = "#f4845f";
      }
    });
    opts.appendChild(btn);
  });
}

function nextQ() {
  qi++;
  renderQ();
}

function wireModalUi() {
  els.tabText?.addEventListener("click", () => setModalTab("text"));
  els.tabMedia?.addEventListener("click", () => setModalTab("media"));

  els.readBtn?.addEventListener("click", () => {
    const d = modalData[currentModalKey];
    if (!d || !speechSupported()) return;
    speakArabic(buildNarration(d), updateSpeechButtons);
    setTimeout(updateSpeechButtons, 200);
  });

  els.stopSpeechBtn?.addEventListener("click", () => {
    stopSpeech();
    updateSpeechButtons();
  });
}

function wireQuizRead() {
  document.getElementById("quiz-read-btn")?.addEventListener("click", () => {
    if (!speechSupported()) return;
    const q = questions[qi % questions.length];
    const line = q.q + ". الخيارات: " + q.opts.join("، ");
    speakArabic(line, () => {});
  });
}

Object.assign(window, {
  openModal,
  closeModalNow,
  overlayClose,
  nextQ,
});

cacheEls();
wireModalUi();
wireQuizRead();
renderQ();

const toggle = document.getElementById("nav-toggle");
const menu = document.getElementById("nav-menu");
toggle?.addEventListener("click", () => {
  const open = menu.classList.toggle("open");
  toggle.setAttribute("aria-expanded", String(open));
  toggle.setAttribute("aria-label", open ? "إغلاق القائمة" : "فتح القائمة");
});
menu?.querySelectorAll("a").forEach((a) => {
  a.addEventListener("click", () => {
    menu.classList.remove("open");
    toggle?.setAttribute("aria-expanded", "false");
    toggle?.setAttribute("aria-label", "فتح القائمة");
  });
});
