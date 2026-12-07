/* A Little Flower For You — interactions
   Order of the surprise:
   envelope (turns over, flap opens, card slides out)
   → gift box (lid pops, petals burst)
   → photos develop → folded note → closing by the lake            */
{
  const G = window.GIFT || {};
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const wait = ms => new Promise(r => setTimeout(r, reduced ? Math.min(ms, 60) : ms));

  /* ---------- 1. fill in the words and photos from config.js ---------- */
  const setText = (sel, val) => { if (val != null) $$(sel).forEach(el => (el.textContent = val)); };
  setText("[data-to]", G.to);
  setText("[data-from]", G.from);
  setText("#postDate", G.postmark);
  $$("[data-text]").forEach(el => { const v = G[el.dataset.text]; if (v != null) el.textContent = v; });

  if (G.photos) {
    $$("[data-photo]").forEach(img => {
      const p = G.photos[img.dataset.photo];
      if (!p) return;
      if (p.src) img.src = p.src;
      img.alt = p.alt || "";
    });
  }
  if (Array.isArray(G.note) && G.note.length) {
    const box = $("#noteLines");
    box.replaceChildren(...G.note.map(line => {
      const p = document.createElement("p");
      p.className = "hand";
      p.textContent = line;
      return p;
    }));
  }

  /* ---------- music, shown as a small spinning CD ----------
     Two sources, set in config.js:
       music.file      → an audio file next to the page (no ads, starts instantly)
       music.youtubeId → a YouTube video played out of sight
     Browsers never allow sound before the visitor's first tap, so the envelope
     tap (her first tap) starts the song. Anything that goes wrong here is caught,
     so the gift itself always opens. */
  const music = $("#music"), cd = $("#cd"), tag = $("#musicTag");
  const M = G.music;
  const START = (M && M.start) || 0;
  const label = (M && M.label) || "เพลงให้หมูเดีย ♪";
  let player = null, tapped = false, playing = false, tagShown = false, tagTimer = 0;
  const safe = fn => { try { fn(); } catch (err) { console.warn("music:", err); } };

  const showTag = (text, ms) => {
    tag.textContent = text;
    music.classList.add("tagshow");
    clearTimeout(tagTimer);
    if (ms) tagTimer = setTimeout(() => music.classList.remove("tagshow"), ms);
  };
  const setPlaying = on => {
    playing = on;
    music.classList.toggle("playing", on);
    cd.setAttribute("aria-label", on ? "หยุดเพลง" : "เปิดเพลง");
    if (on) {
      music.classList.remove("hint");
      if (!tagShown) { tagShown = true; showTag(label, 3200); }
    }
  };
  const askForTap = () => { if (!playing && music.isConnected) { music.classList.add("hint"); showTag("แตะแผ่นเพื่อเปิดเพลง"); } };

  /* -- source 1: audio file -- */
  function fileSource(src) {
    const a = new Audio();
    a.preload = "auto";
    a.src = src;
    a.addEventListener("playing", () => setPlaying(true));
    a.addEventListener("pause", () => setPlaying(false));
    a.addEventListener("ended", () => { a.currentTime = START; a.play().catch(askForTap); });
    a.addEventListener("error", () => music.remove());
    return {
      play(fromStart) { if (fromStart) a.currentTime = START; a.play().catch(askForTap); },
      pause() { a.pause(); }
    };
  }

  /* -- source 2: YouTube (warms up silently, sound on the first tap) -- */
  function youtubeSource(id) {
    let yt = null, ready = false, pending = null;
    const check = () => safe(() => {
      if (ready && tapped) setPlaying(yt.getPlayerState() === YT.PlayerState.PLAYING && !yt.isMuted());
    });
    const go = fromStart => {
      if (fromStart) yt.seekTo(START, true);
      yt.unMute(); yt.setVolume(100); yt.playVideo();
      setTimeout(check, 700);
    };
    window.onYouTubeIframeAPIReady = () => safe(() => {
      yt = new YT.Player("ytFrame", {
        width: 200, height: 113, videoId: id,
        host: "https://www.youtube-nocookie.com",   // privacy-enhanced mode: no tracking cookies, usually fewer ads
        playerVars: { start: START, autoplay: 1, mute: 1, playsinline: 1, rel: 0, controls: 0 },
        events: {
          onReady: () => safe(() => {
            ready = true;
            if (pending !== null) go(pending); else { yt.mute(); yt.playVideo(); }
          }),
          onStateChange: e => safe(() => {
            if (e.data === YT.PlayerState.ENDED) { yt.seekTo(START, true); yt.playVideo(); return; }
            check();
          }),
          onError: () => music.remove()      // embedding not allowed or video removed
        }
      });
    });
    const s = document.createElement("script");
    s.src = "https://www.youtube.com/iframe_api";
    s.onerror = () => music.remove();
    document.head.appendChild(s);
    return {
      play(fromStart) { if (ready) go(fromStart); else pending = fromStart; },
      pause() { if (ready) { yt.pauseVideo(); setTimeout(check, 300); } }
    };
  }

  if (music && M && (M.file || M.youtubeId)) {
    safe(() => { player = M.file ? fileSource(M.file) : youtubeSource(M.youtubeId); });
  }
  if (!player && music) music.remove();

  // called inside the envelope tap, so phones treat it as the visitor starting the sound
  function startMusic() {
    if (!player || !music.isConnected || tapped) return;
    tapped = true;
    music.classList.add("show");
    player.play(true);
    setTimeout(() => safe(askForTap), 2600);   // a few phones still refuse: one tap on the CD then
  }
  if (cd) cd.addEventListener("click", () => safe(() => {
    if (!player) return;
    if (playing) { player.pause(); music.classList.remove("tagshow"); }
    else { music.classList.remove("hint", "tagshow"); player.play(false); }
  }));

  /* ---------- elements ---------- */
  const body = document.body;
  const intro = $("#intro");
  const sceneEnv = $("#sceneEnv"), sceneGift = $("#sceneGift");
  const envWrap = $("#envWrap"), envBody = $("#envBody"), envBack = $(".env-back");
  const envHit = $("#envHit"), envHint = $("#envHint"), seal = $("#seal");
  const toGift = $("#toGift");
  const gift = $("#gift"), giftHit = $("#giftHit");
  const burst = $("#burst");
  const story = $("#story"), flower = $("#flower");
  let busy = false;

  /* ---------- 2. envelope ---------- */
  envHit.addEventListener("click", async () => {
    if (busy) return;
    busy = true;
    safe(startMusic);                     // must run inside the tap so phones allow sound
    envWrap.classList.add("opened");
    envHit.hidden = true;
    envHint.style.opacity = "0";

    // turn the envelope over
    envBody.classList.remove("unsquash");
    envBody.classList.add("squash");
    await wait(300);
    envBody.classList.add("flipped", "unsquash");
    envBody.classList.remove("squash");
    await wait(420);

    // peel the sticker, open the flap
    seal.classList.add("peel");
    await wait(260);
    envBack.classList.add("open");
    await wait(520);

    // card slides out
    envWrap.classList.add("room");
    envBack.classList.add("rise");
    await wait(980);
    envBack.classList.add("out");
    toGift.tabIndex = 0;
    toGift.focus({ preventScroll: true });
    busy = false;
  });

  toGift.addEventListener("click", async () => {
    if (busy) return;
    busy = true;
    sceneEnv.classList.add("out");
    await wait(520);
    sceneEnv.hidden = true;
    sceneGift.hidden = false;
    giftHit.focus({ preventScroll: true });
    busy = false;
  });

  /* ---------- 3. gift box ---------- */
  giftHit.addEventListener("click", async () => {
    if (busy) return;
    busy = true;
    giftHit.hidden = true;
    gift.classList.add("opening");
    await wait(260);
    if (!reduced) petalBurst();
    await wait(1500);

    // show the story underneath, then let the intro fade away
    story.inert = false;
    window.scrollTo(0, 0);
    body.classList.remove("locked");
    intro.classList.add("leaving");
    await wait(250);
    flower.classList.add("in");
    await wait(900);
    intro.classList.add("gone");
    burst.replaceChildren();
    busy = false;
  });

  function petalBurst() {
    const r = gift.getBoundingClientRect();
    const ox = r.left + r.width / 2;
    const oy = r.top + r.height * .34;
    const colours = ["#A9C4EB", "#C9DBF3", "#FDFCF9", "#BACFEE", "#E3ECF8"];
    const n = window.innerWidth < 500 ? 26 : 34;
    const frag = document.createDocumentFragment();

    for (let i = 0; i < n; i++) {
      const whole = i % 4 === 0;
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
      use.setAttribute("href", whole ? "#bloom" : "#petal");
      svg.appendChild(use);
      if (whole) svg.classList.add("b");
      svg.style.color = colours[i % colours.length];
      frag.appendChild(svg);

      const angle = (-90 + (Math.random() - .5) * 130) * Math.PI / 180;
      const dist = 140 + Math.random() * Math.min(window.innerHeight * .45, 320);
      const dx = Math.cos(angle) * dist;
      const dy = Math.sin(angle) * dist;
      const fall = 120 + Math.random() * 160;
      const rot = (Math.random() - .5) * 540;
      const s = .7 + Math.random() * .6;

      svg.animate([
        { transform: `translate(${ox}px, ${oy}px) rotate(0deg) scale(.2)`, opacity: 0 },
        { transform: `translate(${ox + dx * .55}px, ${oy + dy * .7}px) rotate(${rot * .4}deg) scale(${s})`, opacity: 1, offset: .3 },
        { transform: `translate(${ox + dx}px, ${oy + dy + fall}px) rotate(${rot}deg) scale(${s * .9})`, opacity: 0 }
      ], {
        duration: 1700 + Math.random() * 900,
        delay: Math.random() * 160,
        easing: "cubic-bezier(.15,.7,.35,1)",
        fill: "forwards"
      });
    }
    burst.appendChild(frag);
  }

  /* ---------- 4. folded note ---------- */
  const note = $("#note"), cover = $("#noteCover"), paper = $("#notePaper"), noteHint = $("#noteHint");
  cover.addEventListener("click", async () => {
    if (note.classList.contains("opened")) return;
    cover.setAttribute("aria-expanded", "true");
    noteHint.style.opacity = "0";
    paper.style.maxHeight = paper.scrollHeight + "px";
    note.classList.add("opened");
    // lines appear one at a time, like they're being written
    const lines = $$(".note-lines p, .note-sign", note);
    lines.forEach(l => (l.style.transitionDelay = "0s"));
    lines.forEach((l, i) => (l.style.transitionDelay = (reduced ? 0 : .55 + i * .55) + "s"));
    await wait(1000);
    paper.style.maxHeight = "none";
  });

  /* ---------- 5. closing: reveal + floating petals ---------- */
  const field = $("#petalField");
  if (!reduced) {
    const count = window.innerWidth < 600 ? 12 : 18;
    const tints = ["#FDFCF9", "#C9DBF3", "#FDFCF9", "#A9C4EB"];
    for (let i = 0; i < count; i++) {
      const el = document.createElement("span");
      el.className = "fp";
      const whole = i % 3 === 0;
      const d = 11 + Math.random() * 9;
      el.style.cssText = [
        `--x:${(i / count) * 100 + Math.random() * 6}%`,
        `--s:${(whole ? 22 : 15) + Math.random() * 12}px`,
        `--d:${d}s`,
        `--delay:${-Math.random() * d}s`,
        `--drift:${(Math.random() - .5) * 120}px`,
        `--r:${(Math.random() - .5) * 360}deg`,
        `--c:${tints[i % tints.length]}`
      ].join(";");
      el.innerHTML = whole
        ? '<svg viewBox="-50 -50 100 100"><use href="#bloom"/></svg>'
        : '<svg viewBox="-20 -50 40 54"><use href="#petal"/></svg>';
      field.appendChild(el);
    }
  }

  const io = new IntersectionObserver(entries => {
    for (const e of entries) {
      if (e.target === field) field.classList.toggle("playing", e.isIntersecting);
      else if (e.isIntersecting) e.target.classList.add("seen");
    }
  }, { threshold: .25 });
  io.observe(field);
  $$(".reveal").forEach(el => io.observe(el));

  /* ---------- 6. open it again ---------- */
  $("#again").addEventListener("click", () => {
    // put everything back as it was, then lift the intro over the page
    envBody.className = "env-body";
    envBack.className = "env-back";
    envWrap.className = "env-wrap";
    seal.className = "seal";
    envHit.hidden = false;
    envHint.style.opacity = "";
    toGift.tabIndex = -1;
    sceneEnv.hidden = false;
    sceneEnv.classList.remove("out");
    sceneGift.hidden = true;
    gift.className = "gift";
    giftHit.hidden = false;
    flower.classList.remove("in");

    note.classList.remove("opened");
    cover.setAttribute("aria-expanded", "false");
    paper.style.maxHeight = "";
    noteHint.style.opacity = "";
    $$(".note-lines p, .note-sign", note).forEach(l => (l.style.transitionDelay = "0s"));

    story.inert = true;
    body.classList.add("locked");
    intro.classList.remove("gone");
    void intro.offsetWidth;            // let the browser see it before fading in
    intro.classList.remove("leaving");
    window.scrollTo(0, 0);
    envHit.focus({ preventScroll: true });
  });
}
