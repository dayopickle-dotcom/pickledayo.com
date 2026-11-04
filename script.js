// PickleDayo Workshop — small bits of interactivity
// (No external libraries. Safe to edit.)

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// 1. Mobile menu toggle
const toggle = document.querySelector(".nav-toggle");
const links = document.querySelector(".nav-links");

function setMenu(open) {
  if (!toggle || !links) return;
  links.classList.toggle("open", open);
  toggle.setAttribute("aria-expanded", String(open));
  toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}

if (toggle && links) {
  toggle.addEventListener("click", () => {
    setMenu(!links.classList.contains("open"));
  });

  // Close the menu after tapping a link
  links.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setMenu(false));
  });

  // Reset the menu if the window is resized up to desktop width
  window.matchMedia("(min-width: 801px)").addEventListener("change", (e) => {
    if (e.matches) setMenu(false);
  });
}

// 2. Blog: build the posts from posts.js
//    Newest first, a few at a time. Text is added safely (no HTML from posts is run).
const POSTS_PER_PAGE = 3;
const postsList = document.getElementById("posts");
const morePostsButton = document.getElementById("more-posts");

function formatDate(isoDate) {
  const d = new Date(isoDate + "T00:00:00");
  if (isNaN(d)) return isoDate;
  return d.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}

function buildPost(post) {
  const article = document.createElement("article");
  article.className = "post";

  // image: missing = no image, "" = empty placeholder, otherwise the picture
  if (post.image === "") {
    const slot = document.createElement("div");
    slot.className = "post-img slot";
    const label = document.createElement("span");
    label.className = "slot-label";
    label.textContent = "Post image (optional)";
    slot.appendChild(label);
    article.appendChild(slot);
  } else if (post.image) {
    const img = document.createElement("img");
    img.className = "post-img";
    img.src = post.image;
    img.alt = post.title || "";
    img.loading = "lazy";
    article.appendChild(img);
  } else {
    article.classList.add("no-img");
  }

  const body = document.createElement("div");
  body.className = "post-body";

  const time = document.createElement("time");
  time.className = "post-date";
  time.dateTime = post.date || "";
  time.textContent = formatDate(post.date || "");

  const title = document.createElement("h3");
  title.textContent = post.title || "Untitled";

  body.append(time, title);

  // split the text into paragraphs at empty lines
  const paragraphs = String(post.text || "")
    .split(/\n\s*\n/)
    .map((p) => p.replace(/\s+/g, " ").trim())
    .filter(Boolean);

  if (paragraphs.length) {
    const preview = document.createElement("p");
    preview.textContent = paragraphs[0];
    body.appendChild(preview);
  }

  if (paragraphs.length > 1) {
    const details = document.createElement("details");
    const summary = document.createElement("summary");
    summary.textContent = "Read more";
    const more = document.createElement("div");
    more.className = "post-more";
    paragraphs.slice(1).forEach((text) => {
      const p = document.createElement("p");
      p.textContent = text;
      more.appendChild(p);
    });
    details.append(summary, more);
    body.appendChild(details);
  }

  article.appendChild(body);
  return article;
}

if (postsList) {
  const allPosts = (typeof blogPosts !== "undefined" ? blogPosts : [])
    .slice()
    .sort((a, b) => String(b.date).localeCompare(String(a.date)));   // newest first
  let shown = 0;

  function showMorePosts() {
    allPosts.slice(shown, shown + POSTS_PER_PAGE).forEach((post) => {
      postsList.appendChild(buildPost(post));
    });
    shown = Math.min(shown + POSTS_PER_PAGE, allPosts.length);
    if (morePostsButton) morePostsButton.hidden = shown >= allPosts.length;
  }

  if (allPosts.length === 0) {
    const empty = document.createElement("p");
    empty.className = "posts-empty";
    empty.textContent = "No posts yet — check back soon!";
    postsList.appendChild(empty);
  } else {
    showMorePosts();
  }

  if (morePostsButton) morePostsButton.addEventListener("click", showMorePosts);
}

// 3. Gently fade things in as you scroll
const revealItems = document.querySelectorAll(".section-title, .about-text, .card, .gallery-item");

if ("IntersectionObserver" in window) {
  revealItems.forEach((el) => {
    el.classList.add("reveal");
    // items in the same row pop in one after another
    const index = Array.from(el.parentElement.children).indexOf(el);
    el.style.transitionDelay = (index % 3) * 0.12 + "s";
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const el = entry.target;
          el.classList.add("is-visible");
          observer.unobserve(el);
          // remove the stagger delay afterwards so hover effects stay snappy
          setTimeout(() => { el.style.transitionDelay = ""; }, 1200);
        }
      });
    },
    { threshold: 0.15 }
  );

  revealItems.forEach((el) => observer.observe(el));
}

// 4. Scroll effects:
//    - background and GIF move at different speeds
//    - the blue line under the top bar grows as you scroll
const hero = document.querySelector(".hero");
const progressLine = document.querySelector(".scroll-progress");
let ticking = false;

function onScroll() {
  const y = window.scrollY;
  if (hero && !reduceMotion) {
    hero.style.setProperty("--scroll", String(Math.min(y, hero.offsetHeight)));
  }
  if (progressLine) {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progressLine.style.setProperty("--progress", max > 0 ? String(y / max) : "0");
  }
  ticking = false;
}

window.addEventListener("scroll", () => {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(onScroll);
}, { passive: true });
onScroll();

// 5. Sound
//    - Click & hover sound effects are always on (they work on every device).
//    - Background music starts OFF; the button in the corner turns ONLY the music on/off,
//      and the choice is remembered for next time.
const music = document.getElementById("bg-music");
const soundButton = document.getElementById("sound-toggle");
const MUSIC_VOLUME = 0.35;    // 0 = silent, 1 = full volume
const SFX_ON = true;          // set to false to turn off all click/hover sounds
let soundOn = false;          // music on/off
let audioCtx = null;

// Browsers only allow sound after the first click/tap/key press,
// so the sound system is "unlocked" then. Hover sounds work after that.
function unlockAudio() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return;
  if (!audioCtx) audioCtx = new AudioContextClass();
  if (audioCtx.state === "suspended") audioCtx.resume();
}
window.addEventListener("pointerdown", unlockAudio);
window.addEventListener("keydown", unlockAudio);

function loadSoundSetting() {
  try { return localStorage.getItem("pickledayo-sound") === "on"; }
  catch (e) { return false; }
}
function saveSoundSetting(on) {
  try { localStorage.setItem("pickledayo-sound", on ? "on" : "off"); }
  catch (e) { /* storage blocked — ignore */ }
}

// Sound effects are made with the Web Audio API, so no sound files are needed.
function playBlip(type) {
  if (!SFX_ON || !audioCtx || audioCtx.state !== "running") return;

  const now = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();

  if (type === "hover") {
    // tiny soft "tick"
    osc.type = "triangle";
    osc.frequency.setValueAtTime(880, now);
    gain.gain.setValueAtTime(0.03, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.start(now);
    osc.stop(now + 0.06);
  } else {
    // bubbly "pop" for clicks
    osc.type = "sine";
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(980, now + 0.08);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  osc.connect(gain);
  gain.connect(audioCtx.destination);
}

function playMusic() {
  if (!music) return;
  music.volume = MUSIC_VOLUME;
  // Browsers only allow music after a click/tap; if the file is missing, nothing breaks.
  music.play().catch(() => {});
}

function setSound(on) {
  soundOn = on;
  saveSoundSetting(on);
  if (soundButton) {
    soundButton.setAttribute("aria-pressed", String(on));
    soundButton.setAttribute("aria-label", on ? "Turn music off" : "Turn music on");
  }
  if (on) playMusic();
  else if (music) music.pause();
}

if (soundButton) {
  soundButton.addEventListener("click", () => setSound(!soundOn));
}

// If sound was ON last visit, turn it back on at the first click/tap
// (browsers block music until the visitor interacts with the page).
if (loadSoundSetting()) {
  const resume = () => {
    if (!soundOn) setSound(true);
    window.removeEventListener("pointerdown", resume);
    window.removeEventListener("keydown", resume);
  };
  window.addEventListener("pointerdown", resume);
  window.addEventListener("keydown", resume);
}

// Hover sounds on buttons, links and cards (mouse only, not too often)
const hoverTargets = "a, button, summary, .card, .gallery-item, .post";
let lastHover = 0;

document.addEventListener("pointerover", (e) => {
  if (e.pointerType !== "mouse") return;
  const target = e.target.closest(hoverTargets);
  if (!target || target.contains(e.relatedTarget)) return;
  const now = performance.now();
  if (now - lastHover < 90) return;
  lastHover = now;
  playBlip("hover");
});

// 6. Click effect: little crayon sparkles + pop sound
const sparkColors = ["#4f68cc", "#f3cc2f", "#e8335a", "#34d26b"];

const SPARK_COUNT = 12;   // more = bigger burst

document.addEventListener("click", (e) => {
  playBlip("click");
  if (e.detail === 0) return;   // e.detail 0 = keyboard "click" (no mouse position)

  // expanding crayon ring
  const ring = document.createElement("span");
  ring.className = "click-ring";
  ring.style.left = e.clientX + "px";
  ring.style.top = e.clientY + "px";
  document.body.appendChild(ring);
  ring.addEventListener("animationend", () => ring.remove());

  // sparks (mix of dots and stars)
  for (let i = 0; i < SPARK_COUNT; i++) {
    const spark = document.createElement("span");
    const angle = (Math.PI * 2 * i) / SPARK_COUNT + Math.random() * 0.4;
    const distance = 40 + Math.random() * 45;
    const size = 8 + Math.random() * 10;
    spark.className = i % 2 ? "spark star" : "spark";
    spark.style.left = e.clientX + "px";
    spark.style.top = e.clientY + "px";
    spark.style.width = size + "px";
    spark.style.height = size + "px";
    spark.style.background = sparkColors[i % sparkColors.length];
    spark.style.setProperty("--dx", Math.cos(angle) * distance + "px");
    spark.style.setProperty("--dy", Math.sin(angle) * distance + "px");
    document.body.appendChild(spark);
    spark.addEventListener("animationend", () => spark.remove());
  }
});

// Mouse trail: little crayon dots follow the mouse (mouse only, not on phones)
if (window.matchMedia("(hover: hover)").matches) {
  let lastTrail = 0;
  let colorIndex = 0;

  document.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    const now = performance.now();
    if (now - lastTrail < 35) return;   // limits how many dots appear
    lastTrail = now;

    const dot = document.createElement("span");
    dot.className = "trail-dot";
    dot.style.left = e.clientX + "px";
    dot.style.top = e.clientY + "px";
    dot.style.background = sparkColors[colorIndex++ % sparkColors.length];
    document.body.appendChild(dot);
    dot.addEventListener("animationend", () => dot.remove());
  }, { passive: true });
}

// 7. Current year in the footer
const year = document.getElementById("year");
if (year) year.textContent = String(new Date().getFullYear());
