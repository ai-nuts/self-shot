"use strict";
(() => {
  const lab = window.selfShotLab,
    [e0, e1] = lab.episodes,
    q = (s) => document.querySelector(s);
  const journey = q(".journey"),
    pin = q(".journey-pin"),
    screen = q("#story-canvas"),
    ctx = screen.getContext("2d");
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)),
    lerp = (a, b, t) => a + (b - a) * t,
    smooth = (x) => {
      x = clamp(x);
      return x * x * (3 - 2 * x);
    };
  const blue = "#9dceff",
    amber = "#ffc18d",
    paper = "#e7f2ff",
    mute = "#a8c0da";
  const cuts = [0, 0.25, 0.5, 0.75, 1];
  const pick = window.siteCopy.pick;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const selection = e0.demonstration.selected;
  const selectedClips = selection.map(id => e0.interactions.find(ev => ev.id === id));
  const first = e0.summary, next = e1.summary;
  const chaptersZh = [
    ["记录抓放", `从夹爪闭合到松开算一次抓放。首次尝试共记录了 ${first.closures} 段。`],
    ["数字放对了吗？", `夹爪有 ${first.held} 次抓住了数字。Self-Shot 对照抓放前后的画面，判断每一步是否完成。`],
    ["把成功的动作编成示范", `把 ${selection.length} 段成功抓放中的画面和动作按时间排好，最后附上完成时的画面。`],
    ["换一组数字再试", `参考自己刚做出的示范，机器人用 ${next.closures} 次抓放排出了 7310。`],
  ];
  const chaptersEn = [
    ["Record the grasps", `Each clip runs from grip to release. The first attempt yields ${first.closures} clips.`],
    ["Did the digit land?", `Self-Shot checks the before and after images for the ${first.held} grasps that picked up a digit.`],
    ["Build a demonstration", `Self-Shot combines the images and actions from ${selection.length} successful grasps, then adds the final view.`],
    ["Try a new layout", `With its own demonstration, the robot forms 7310 in ${next.closures} grasps.`],
  ];
  const captionsZh = ["舍弃 · 0 落在垫子前。", "保留 · 0 放上第四个垫子，排成 8720。"];
  const captionsEn = ["Discard · The 0 fell short of the pad.", "Keep · The 0 completed the row, 8720."];
  let chapters, captions;
  const titleNode = q("#chapter-title"),
    descNode = q("#chapter-desc"),
    captionNode = q("#scene-detail");
  const transcript = q("#method-transcript");
  function translate() {
    chapters = pick(chaptersEn, chaptersZh);
    captions = pick(captionsEn, captionsZh);
    transcript.replaceChildren(...chapters.map(([title, description], i) => {
      const item = document.createElement("li");
      item.textContent = [title, description, ...(i === 1 ? captions : [])].join(" ");
      return item;
    }));
    chapter = -1;
    setPosition(position);
  }
  const images = new Map(),
    atlasSeen = new Map();
  let size = { w: 1, h: 1 },
    position = 0,
    chapter = -1,
    paint = 0,
    scrollTick = 0,
    onscreen = false;
  function repaint() {
    if (onscreen && !paint) paint = requestAnimationFrame(draw);
  }
  function image(src, sheet = false) {
    if (!images.has(src)) {
      const im = new Image();
      im.decoding = "async";
      im.onload = repaint;
      im.src = src;
      images.set(src, im);
    }
    if (sheet) atlasSeen.set(src, performance.now());
    const im = images.get(src);
    return im.complete && im.naturalWidth ? im : null;
  }
  function nearest(list, v) {
    let lo = 0,
      hi = list.length - 1;
    while (lo < hi) {
      const m = (lo + hi) >> 1;
      if (list[m] < v) lo = m + 1;
      else hi = m;
    }
    return lo > 0 && v - list[lo - 1] < list[lo] - v ? lo - 1 : lo;
  }
  function photo(ep, frame, r) {
    const a = ep.atlas,
      k = nearest(a.frames, frame),
      n = a.cols * a.rows,
      tile = k % n;
    const im = image(a.sheets[Math.floor(k / n)], true);
    if (im)
      ctx.drawImage(
        im,
        (tile % a.cols) * a.tileWidth,
        Math.floor(tile / a.cols) * a.tileHeight,
        a.tileWidth,
        a.tileHeight,
        r.x,
        r.y,
        r.w,
        r.h,
      );
    else {
      const cover = image("media/l" + ep.layout + "-head.webp");
      if (cover) ctx.drawImage(cover, r.x, r.y, r.w, r.h);
      else {
        ctx.fillStyle = "#233953";
        ctx.fillRect(r.x, r.y, r.w, r.h);
      }
    }
    return im ? a.frames[k] : null;
  }
  function label(s, x, y, font = 11, color = mute, align = "left") {
    ctx.font =
      "500 " + font + 'px Inter,Arial,"Noto Sans CJK SC",sans-serif';
    ctx.textAlign = align;
    ctx.textBaseline = "middle";
    ctx.fillStyle = color;
    ctx.fillText(s, x, y);
  }
  function picture(ep, f, r, trace = false, zoom = 1) {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(r.x, r.y, r.w, r.h, Math.min(12, r.w * 0.04));
    ctx.clip();
    const crop = rect(r.x - (zoom - 1) * r.w / 2, r.y - (zoom - 1) * r.h / 2, r.w * zoom, r.h * zoom);
    const real = photo(ep, f, crop);
    if (real !== null && trace) tracking(ep, real, crop);
    ctx.restore();
  }
  function tracking(ep, f, r) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(r.x, r.y, r.w, r.h);
    ctx.clip();
    for (let arm = 0; arm < 2; arm++) {
      const col = arm ? amber : blue;
      ctx.beginPath();
      const start = Math.max(0, f - 26);
      for (let j = start; j <= f; j++) {
        const uv = ep.projection[j];
        if (!uv) continue;
        const x = r.x + uv[arm * 2] * r.w,
          y = r.y + uv[arm * 2 + 1] * r.h;
        if (j === start) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = col;
      ctx.lineWidth = 1.8;
      ctx.stroke();
      const uv = ep.projection[f],
        x = r.x + uv[arm * 2] * r.w,
        y = r.y + uv[arm * 2 + 1] * r.h;
      ctx.beginPath();
      ctx.arc(x, y, Math.max(3, r.w * 0.014), 0, Math.PI * 2);
      ctx.stroke();
      label(arm ? "R" : "L", x + 8, y - 7, 10, col);
    }
    ctx.restore();
  }
  const rect = (x, y, w, h) => ({ x, y, w, h });
  function firstCamera(w, h) {
    const width = Math.min(w * 0.96, h * 1.04);
    const y = (h - width * 0.75 - Math.min(w / 13 * 0.75 + 20, h * 0.2)) / 2;
    return rect((w - width) / 2, y, width, width * 0.75);
  }
  window.selfShotGraspFrame = () => {
    const box = screen.getBoundingClientRect(), stage = pin.getBoundingClientRect();
    const r = firstCamera(box.width, box.height);
    return { x: box.left - stage.left + r.x + r.w / 2,
      y: box.top - stage.top + r.y + r.h / 2, width: r.w };
  };
  function slice(p, w, h) {
    const r = firstCamera(w, h);
    const f = reduced.matches
      ? e0.interactions[Math.round((first.closures - 1) * p)].open
      : Math.round((e0.frames - 1) * p);
    picture(e0, f, r, true);
    const gap = w < 460 ? 3 : 5;
    const width = Math.min((w * 0.98 - gap * (first.closures - 1)) / first.closures, h * 0.18);
    const left = (w - first.closures * (width + gap) + gap) / 2;
    const y = r.y + r.h + Math.min(20, h * 0.05);
    // Each tile is the recorded release of one grasp, in closure order.
    e0.interactions.forEach((ev, i) => {
      const active = ev.close <= f && f < ev.open;
      const x = left + i * (width + gap);
      ctx.save();
      ctx.globalAlpha *= active || f >= ev.open ? 1 : 0.24;
      const lift = active && !reduced.matches ? -5 : 0;
      picture(e0, active ? f : ev.open, rect(x, y + lift, width, 0.75 * width), false, 1.5);
      if (active) {
        ctx.strokeStyle = ev.arm === "left" ? blue : amber;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(x, y + lift, width, 0.75 * width, width * 0.04);
        ctx.stroke();
      }
      ctx.restore();
    });
  }
  function reviewFrame(p) {
    const ev = e0.interactions[p < 0.5 ? 10 : 11];
    const local = p === 1 ? 1 : (p * 2) % 1;
    const t = reduced.matches ? 1 : smooth(local / 0.54);
    return { ev, target: Math.round(lerp(ev.close, ev.after, t)) };
  }
  function judge(p, w, h) {
    const { ev, target } = reviewFrame(p);
    const stacked = h > w * 0.97;
    const gap = stacked ? 38 : 12;
    const width = stacked ? Math.min(w * 0.96, (h - 36 - gap) / 1.5)
      : Math.min((w - gap - 8) / 2, (h - 42) / 0.75);
    const height = width * 0.75;
    const left = (w - (stacked ? width : 2 * width + gap)) / 2;
    const top = (h - (stacked ? 2 * height + gap : height) + 24) / 2;
    const before = rect(left, top, width, height);
    const after = rect(stacked ? left : left + width + gap, stacked ? top + height + gap : top, width, height);
    picture(e0, ev.begin, before, false, 1.68);
    picture(e0, target, after, false, 1.68);
    const font = w > 700 ? 17 : 14;
    label(pick("Before", "抓放前"), before.x, before.y - 17, font, mute);
    label(target < ev.after ? pick("In motion", "抓放中") : pick("After", "抓放后"),
      after.x, after.y - 17, font, paper);
    if (target === ev.after) {
      ctx.strokeStyle = ev.review === "done" ? blue : amber;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(after.x, after.y, width, height, Math.min(12, width * 0.04));
      ctx.stroke();
    }
  }
  function clipGrid(w, h) {
    const columns = h > w * 1.05 ? 2 : 3;
    const rows = Math.ceil(selection.length / columns);
    const gap = w < 470 ? 6 : 10;
    const cw = Math.min((w - 8 - (columns - 1) * gap) / columns,
      (h - 45 - (rows - 1) * gap) / (rows * 0.75));
    const ch = cw * 0.75;
    const x = (w - columns * cw - (columns - 1) * gap) / 2;
    const y = (h - rows * ch - (rows - 1) * gap - 32) / 2;
    return selection.map((_, i) => rect(x + i % columns * (cw + gap),
      y + Math.floor(i / columns) * (ch + gap), cw, ch));
  }
  function blendRect(a, b, t) {
    return rect(lerp(a.x, b.x, t), lerp(a.y, b.y, t), lerp(a.w, b.w, t), lerp(a.h, b.h, t));
  }
  function compose(p, w, h) {
    const grid = clipGrid(w, h);
    const t = reduced.matches ? 1 : smooth((p - 0.07) / 0.65);
    const width = Math.min(w * 0.23, h * 0.34);
    const candidates = e0.interactions.filter(ev => ev.held);
    const origins = candidates.map((ev, i) => {
      const count = i < 4 ? 4 : 3;
      const x = w / 2 + (i % 4 - (count - 1) / 2) * width * 1.05;
      const y = h / 2 + (i < 4 ? -0.41 : 0.41) * width;
      return rect(x - width / 2, y - 0.375 * width, width, width * 0.75);
    });
    for (const [i, ev] of candidates.entries()) {
      const index = selection.indexOf(ev.id);
      const origin = origins[i];
      ctx.save();
      if (index < 0) {
        ctx.globalAlpha *= 1 - smooth(t * 3);
        picture(e0, ev.after, origin, false, 1.45);
        ctx.lineWidth = 2;
        ctx.strokeStyle = amber;
        ctx.strokeRect(origin.x, origin.y, origin.w, origin.h);
      } else {
        const r = blendRect(origin, grid[index], t);
        picture(e0, ev.after, r, false, 1.45);
      }
      ctx.restore();
    }
    ctx.save();
    ctx.globalAlpha *= smooth((t - 0.55) / 0.45);
    const { images, rows } = e0.demonstration;
    label(pick(`${images} images  ·  ${rows} actions`, `${images} 帧图像  ·  ${rows} 条动作记录`),
      w / 2, grid.at(-1).y + grid.at(-1).h + 24, w > 700 ? 17 : 14, blue, "center");
    ctx.restore();
  }
  function revise(p, w, h) {
    // The six clips in the demonstration stay visible as the next run begins.
    const grid = clipGrid(w, h);
    const stacked = h > w;
    const gap = w < 470 ? 4 : 7;
    const cw = stacked ? Math.min(w * 0.98, h * 1.04) : Math.min(w * 0.81, h * 1.26);
    const thumb = stacked ? (cw - gap * 5) / 6 : (cw * 0.75 - gap * 5) / 4.5;
    const x = (w - cw - (stacked ? 0 : thumb + gap * 2)) / 2;
    const y = (h - cw * 0.75 - (stacked ? thumb * 0.75 + gap * 2 : 0)) / 2;
    const t = reduced.matches ? 1 : smooth(p / 0.27);
    selectedClips.forEach((ev, i) => {
      const target = rect(stacked ? x + i * (thumb + gap) : x,
        stacked ? y : y + i * (thumb * 0.75 + gap), thumb, thumb * 0.75);
      picture(e0, ev.after, blendRect(grid[i], target, t), false, 1.45);
    });
    const r = rect(stacked ? x : x + thumb + gap * 2, stacked ? y + thumb * 0.75 + gap * 2 : y, cw, cw * 0.75);
    const f = reduced.matches ? e1.frames - 1 : Math.round(clamp((p - 0.19) / 0.74) * (e1.frames - 1));
    ctx.save();
    ctx.globalAlpha *= smooth((t - 0.45) / 0.55);
    picture(e1, f, r, f < e1.frames - 1);
    ctx.restore();
  }
  const painters = [slice, judge, compose, revise];
  function draw() {
    paint = 0;
    const w = size.w,
      h = size.h;
    if (!w || !h || chapter < 0) return;
    const d = Math.min(devicePixelRatio || 1, 1.75);
    if (
      screen.width !== Math.round(w * d) ||
      screen.height !== Math.round(h * d)
    ) {
      screen.width = Math.round(w * d);
      screen.height = Math.round(h * d);
    }
    ctx.setTransform(d, 0, 0, d, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const local = clamp((position - cuts[chapter]) * 4);
    if (
      local < 0.095 &&
      chapter > 0 && chapter < 3 &&
      !reduced.matches
    ) {
      const mix = smooth(local / 0.095);
      ctx.save();
      ctx.globalAlpha = 1 - mix;
      ctx.translate(-w * 0.1 * mix, 0);
      painters[chapter - 1](1, w, h);
      ctx.restore();
      ctx.save();
      ctx.globalAlpha = mix;
      ctx.translate(w * 0.1 * (1 - mix), 0);
      painters[chapter](local, w, h);
      ctx.restore();
    } else painters[chapter](local, w, h);
    if (atlasSeen.size > 9) {
      const cold = [...atlasSeen].sort((a, b) => a[1] - b[1]);
      for (const [s, t] of cold.slice(0, atlasSeen.size - 9))
        if (performance.now() - t > 1600) {
          images.delete(s);
          atlasSeen.delete(s);
        }
    }
  }
  function setPosition(p) {
    position = clamp(p);
    const i = Math.min(3, Math.floor(position * 4)),
      local = (position - cuts[i]) * 4;
    if (chapter !== i) {
      journey.classList.toggle("recording-grasps", i === 0);
      chapter = i;
      titleNode.textContent = chapters[i][0];
      descNode.textContent = chapters[i][1];
    }
    let caption = "";
    if (i === 1) {
      const { ev, target } = reviewFrame(local);
      if (target === ev.after) caption = captions[Number(local >= 0.5)];
    }
    if (captionNode.textContent !== caption) captionNode.textContent = caption;
    captionNode.classList.toggle("discard", i === 1 && local < 0.5);
    repaint();
  }
  function sync() {
    scrollTick = 0;
    setPosition(
      -journey.getBoundingClientRect().top /
        Math.max(journey.offsetHeight - pin.offsetHeight, 1),
    );
  }
  addEventListener(
    "scroll",
    () => {
      if (onscreen && !scrollTick) scrollTick = requestAnimationFrame(sync);
    },
    { passive: true },
  );
  new ResizeObserver(([entry]) => {
    size = { w: entry.contentRect.width, h: entry.contentRect.height };
    window.dispatchEvent(new Event("selfshot-grasp-frame"));
    sync();
  }).observe(screen);
  new IntersectionObserver(
    ([entry]) => {
      onscreen = entry.isIntersecting;
      if (onscreen) sync();
    },
    { rootMargin: "80px" },
  ).observe(pin);
  reduced.addEventListener("change", sync);
  window.addEventListener("site-language", translate);
  translate();
})();
