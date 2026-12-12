(() => {
  "use strict";
  const root = document.querySelector("#cases");
  if (!root) return;
  const entries = window.pairedCases;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const clamp = (x) => Math.max(0, Math.min(1, x));
  const ease = (x) => x * x * (3 - 2 * x);
  const mix = (a, b, k) => a + (b - a) * k;
  const pad = (n) => String(n).padStart(2, "0");
  const { pick, task } = window.siteCopy;
  root.innerHTML =
    '<div class="pc-wrap"><div class="pc-intro"><h2></h2><p></p></div><div class="pc-cases"></div></div>';
  function translateIntro() {
    root.querySelector(".pc-intro h2").textContent = pick("Side by side", "同场录像");
    root.querySelector(".pc-intro p").textContent = pick(
      "In each pair, Self-Shot and RoboICL start with the same layout and no expert demonstration.",
      "每组录像中，Self-Shot 和 RoboICL 从相同的布局出发，都没有专家示范。",
    );
  }
  translateIntro();
  window.addEventListener("site-language", translateIntro);
  const cards = [];
  entries.forEach((c) => {
    const track = document.createElement("article");
    track.className = "pc-track";
    track.dataset.task = c.task;
    track.dataset.layout = c.layout;
    const diff = c.ours.score - c.base.score;
    track.innerHTML = `<div class="pc-sticky">
      <div class="pc-head"><div><p></p><h3></h3></div><strong class="${diff < 0 ? "pc-loss" : ""}">${diff > 0 ? "+" : diff < 0 ? "−" : ""}${Math.abs(diff)} <span></span></strong></div>
      <div class="pc-frame">
        <img src="media/pairs/${c.task}.webp" loading="lazy" alt="">
        <canvas aria-hidden="true"></canvas>
        <span class="pc-tag pc-tag-a">Self-Shot <b>${c.ours.score}</b></span>
        <span class="pc-tag pc-tag-b">RoboICL <b>${c.base.score}</b></span>
        <input class="pc-wipe" type="range" min="0" max="100" value="50" hidden>
      </div>
      <div class="pc-controls">
        <button class="pc-play" type="button" aria-pressed="false"></button>
        <input class="pc-time" type="range" value="0" min="0">
      </div>
      <div class="pc-foot"><p></p></div>
      <p class="pc-error" role="status"></p></div>`;
    root.querySelector(".pc-cases").append(track);
    const q = (s) => track.querySelector(s);
    const canvas = q("canvas"),
      ctx = canvas.getContext("2d"),
      frame = q(".pc-frame"),
      poster = q("img"),
      stage = q(".pc-sticky");
    const tags = [q(".pc-tag-a"), q(".pc-tag-b")],
      time = q(".pc-time"),
      play = q(".pc-play"),
      wipe = q(".pc-wipe");
    const film = new window.RecordedFilm("media/pairs/" + c.task + ".mp4");
    const lastFrame = film.frames - 1;
    time.max = lastFrame;
    const card = { step, near: false };
    cards.push(card);
    const decoded = document.createElement("canvas"),
      decodedContext = decoded.getContext("2d");
    let wanted = 0,
      displayed = -1,
      blend = 0,
      cut = 0.5,
      reading = false,
      failed = false,
      raf = 0,
      w = 0,
      h = 0,
      stickyTop = 0,
      travel = 1,
      timer = 0,
      lastScroll = -1;
    function updatePlaybackLabel() {
      play.setAttribute("aria-pressed", String(Boolean(timer)));
      play.setAttribute("aria-label", timer ? pick("Pause", "暂停") : pick("Play both runs", "同步播放"));
    }
    function translateCard() {
      const name = task(c.task, c.label);
      const layout = pick("Layout ", "布局 ") + pad(c.layout);
      q(".pc-head p").textContent = layout + "  /  0-shot";
      time.setAttribute("aria-label", pick("Replay position", "回放进度"));
      wipe.setAttribute("aria-label", pick("Compare final frames", "对照最终画面"));
      updatePlaybackLabel();
      q(".pc-head h3").textContent = name;
      q(".pc-head strong span").textContent = pick("pts", "分");
      poster.alt = pick(
        name + ", " + layout + ". Head-camera views from Self-Shot and RoboICL.",
        name + "，" + layout + "。Self-Shot 与 RoboICL 的头部相机画面。",
      );
      q(".pc-foot p").textContent = pick(...c.caption);
      if (failed)
        q(".pc-error").textContent = pick(
          "The recording could not be loaded. The still and scores are from this run.",
          "此段录像暂未加载。上方保留本回合的图像和得分。",
        );
    }
    translateCard();
    window.addEventListener("site-language", translateCard);
    async function seek() {
      if (reading || failed || wanted === displayed || !card.near) return;
      const index = wanted;
      reading = true;
      try {
        const source = await film.read(index);
        const width = source.videoWidth || source.naturalWidth;
        const height = source.videoHeight || source.naturalHeight;
        if (decoded.width !== width || decoded.height !== height) {
          decoded.width = width;
          decoded.height = height;
        }
        decodedContext.drawImage(source, 0, 0);
        displayed = index;
        requestPaint();
      } catch (error) {
        failed = true;
        stop();
        q(".pc-controls").hidden = true;
        console.error("Comparison recording unavailable", error);
        translateCard();
      } finally {
        reading = false;
      }
      if (wanted !== index) seek();
    }
    function paint() {
      raf = 0;
      if (!w || !h || !ctx) return;
      const src = displayed >= 0 ? decoded : poster;
      const sw = (displayed >= 0 ? decoded.width : poster.naturalWidth) / 2,
        sh = displayed >= 0 ? decoded.height : poster.naturalHeight;
      if (!sw || !sh) return;
      const d = Math.min(devicePixelRatio || 1, 1.5),
        pw = Math.round(w * d),
        ph = Math.round(h * d);
      if (canvas.width !== pw || canvas.height !== ph) {
        canvas.width = pw;
        canvas.height = ph;
      }
      ctx.setTransform(d, 0, 0, d, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const stacked = h > w * .6;
      const gutter = stacked ? 7 : 12;
      const separate = Math.min(
        (stacked ? w : (w - gutter) / 2) / sw,
        (stacked ? (h - gutter) / 2 : h) / sh,
      );
      const aligned = Math.min(w / sw, (stacked ? h - 92 : h) / sh);
      const k = mix(separate, aligned, blend);
      const dw = sw * k, dh = sh * k;
      const splitX = (w - dw) / 2 + cut * dw;
      const comparing = blend === 1;
      frame.classList.toggle("stacked", stacked);
      frame.classList.toggle("comparing", comparing);
      for (let i = 0; i < 2; i++) {
        const direction = i ? 1 : -1;
        const offset = direction * (1 - blend) / 2;
        const x = (w - dw) / 2 + (stacked ? 0 : offset * (dw + gutter));
        const y = (h - dh) / 2 + (stacked ? offset * (dh + gutter) : 0);
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(x, y, dw, dh, 9);
        ctx.clip();
        if (blend > 0) {
          // Both images converge on the same camera coordinates.
          const edge = stacked ? mix(i ? x : x + dw, splitX, blend) : w / 2 + (splitX - w / 2) * blend;
          ctx.beginPath();
          ctx.rect(i ? edge : 0, 0, i ? w - edge : edge, h);
          ctx.clip();
        }
        ctx.drawImage(src, i * sw, 0, sw, sh, x, y, dw, dh);
        ctx.restore();
        tags[i].style.transform = comparing ? "" : `translate(${x + 9}px,${y + 9}px)`;
        tags[i].style.opacity = comparing ? "1" : String(1 - ease(clamp(blend * 2)));
      }
      wipe.hidden = !comparing;
      if (comparing) {
        ctx.fillStyle = "#eef7ff";
        ctx.fillRect(splitX - 1, (h - dh) / 2, 2, dh);
        // Extend the track by the thumb radius so the handle follows the seam.
        wipe.style.width = (dw + 32) + "px";
        frame.style.setProperty("--half-shot", dh / 2 + "px");
        wipe.value = Math.round(cut * 100);
      }
      poster.style.opacity = "0";
      canvas.style.opacity = "1";
      time.value = wanted;
      time.style.setProperty("--played", clamp(wanted / lastFrame) * 100 + "%");
    }
    function requestPaint() {
      if (card.near && !raf) raf = requestAnimationFrame(paint);
    }
    function stop() {
      cancelAnimationFrame(timer);
      timer = 0;
      updatePlaybackLabel();
    }
    function showFrame(index) {
      wanted = index;
      blend = Number(index === lastFrame);
      cut = 0.5;
      seek();
      requestPaint();
    }
    play.addEventListener("click", () => {
      if (timer) return stop();
      const start = wanted === lastFrame ? 0 : wanted;
      const startTime = performance.now();
      function tick(now) {
        const elapsed = Math.max(0, now - startTime);
        const index = Math.min(lastFrame, start + Math.floor(elapsed * film.fps / 1000));
        if (index !== wanted) showFrame(index);
        if (index === lastFrame || document.hidden || !card.near) return stop();
        timer = requestAnimationFrame(tick);
      }
      timer = requestAnimationFrame(tick);
      updatePlaybackLabel();
    });
    time.addEventListener("input", () => {
      stop();
      showFrame(time.valueAsNumber);
    });
    wipe.addEventListener("input", () => {
      cut = wipe.valueAsNumber / 100;
      requestPaint();
    });
    function step() {
      if (!card.near || document.hidden) {
        if (timer) stop();
        return;
      }
      const p = clamp((stickyTop - track.getBoundingClientRect().top) / travel);
      if (lastScroll !== p) {
        lastScroll = p;
        if (timer) stop();
        wanted = Math.round(clamp(p / .65) * lastFrame);
        blend = reduce.matches ? Number(p >= .8) : ease(clamp((p - .65) / .15));
        cut = reduce.matches ? .5 : mix(.68, .43, ease(clamp((p - .80) / .16)));
      }
      seek();
      requestPaint();
    }
    new IntersectionObserver(
      ([entry]) => {
        card.near = entry.isIntersecting;
        step();
      },
      { rootMargin: "80% 0px" },
    ).observe(track);
    const resize = new ResizeObserver(() => {
      w = frame.clientWidth;
      h = frame.clientHeight;
      stickyTop = parseFloat(getComputedStyle(stage).top) || 0;
      travel = Math.max(1, track.offsetHeight - stage.offsetHeight);
      step();
    });
    [track, stage, frame].forEach((node) => resize.observe(node));
    poster.addEventListener("load", requestPaint);
  });
  let scheduled = false;
  function update() {
    scheduled = false;
    cards.forEach((c) => c.step());
  }
  function schedule() {
    if (!scheduled) {
      scheduled = true;
      requestAnimationFrame(update);
    }
  }
  addEventListener("scroll", schedule, { passive: true });
  addEventListener("resize", schedule);
  document.addEventListener("visibilitychange", schedule);
  reduce.addEventListener("change", schedule);
})();
