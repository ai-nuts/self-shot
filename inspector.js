(() => {
  "use strict";
  const root = document.querySelector("#replay");
  const lab = window.selfShotLab;
  if (!root || !lab) return;

  const cameras = ["head", "left_wrist", "right_wrist"];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const compact = matchMedia("(max-width: 760px)");
  const light = ["#89ccff", "#ffb57b"];
  const pad = (n) => String(n).padStart(3, "0");
  const clamp = (value, lo, hi) => Math.max(lo, Math.min(hi, value));
  const words = {
    title: ["抓放回放", "Grasp and release"],
    rate: ["数字排列任务 · 零样本成功率", "Digit arrangement · 0-shot success rate"],
    head: ["头部相机", "Head camera"],
    left_wrist: ["左腕", "Left wrist"],
    right_wrist: ["右腕", "Right wrist"],
    left: ["左臂", "Left arm"],
    right: ["右臂", "Right arm"],
    layout: ["无示范", "No demonstration"],
    context: ["使用自己的示范", "With its own demonstration"],
    first: ["第一次尝试", "First attempt"],
    next: ["下一次尝试", "Next attempt"],
    reviews: ["抓放记录", "Grasp log"],
    chart: ["夹爪轨迹", "Gripper paths"],
    readings: ["夹爪位置和开度", "Gripper positions and opening"],
    opening: ["开度", "Aperture"],
    done: ["已完成", "Completed"],
    not_done: ["未完成", "Incomplete"],
    not_reviewed: ["未抓住", "No hold"],
    keys: [
      "三路同步录像。左右方向键逐帧查看。",
      "Three synchronized recordings. Use the left and right arrow keys to step by one frame.",
    ],
    orbit: [
      "双臂空间轨迹，可左右拖动旋转。",
      "Gripper paths in world coordinates. Drag horizontally to rotate.",
    ],
    error: [
      "此相机录像加载失败。",
      "This camera recording could not be loaded.",
    ],
  };
  const en = () => window.siteLang === "en";
  const t = (key) => words[key][en() ? 1 : 0];
  const label = (key) => '<span data-ix-copy="' + key + '"></span>';

  function episodeMarkup(ep) {
    return (
      '<article class="ix-episode" data-layout="' +
      ep.layout +
      '"><div class="ix-sequence"><div class="ix-dock"><div class="ix-panel"><div class="ix-layout-title"><div><h3>' +
      label(ep.layout === 0 ? "first" : "next") +
      '</h3><span class="ix-layout-id"></span></div></div>' +
      '<div class="ix-instrument" tabindex="0" data-ix-aria="keys"><div class="ix-views">' +
      cameras
        .map((cam, i) => {
          const src = "media/l" + ep.layout + "-" + cam;
          return (
            '<figure class="ix-feed" data-ix-camera="' +
            cam +
            '"><img loading="lazy" src="' +
            src +
            '.webp" alt=""><canvas width="640" height="480" aria-hidden="true"></canvas><figcaption>' +
            label(cam) +
            "</figcaption>" +
            (i === 0 ? '<div class="ix-timecode"></div>' : "") +
            '<span class="ix-feed-error" hidden data-ix-copy="error"></span><video muted playsinline preload="auto" disablepictureinpicture hidden></video></figure>'
          );
        })
        .join("") +
      '</div>' +
      '<div class="ix-observations"><figure class="ix-trace"><figcaption>' +
      label("chart") +
      '</figcaption><canvas data-ix-aria="orbit" role="img"></canvas></figure>' +
      '<table class="ix-telemetry"><caption class="ix-sr">' +
      label("readings") +
      '</caption><thead><tr><td></td><th scope="col">X / m</th><th scope="col">Y / m</th><th scope="col">Z / m</th><th scope="col">' +
      label("opening") +
      "</th></tr></thead><tbody>" +
      ["left", "right"]
        .map(
          (arm, i) =>
            '<tr><th scope="row"><i class="ix-arm ix-arm-' +
            i +
            '"></i>' +
            label(arm) +
            "</th><td></td><td></td><td></td><td></td></tr>",
        )
        .join("") +
      "</tbody></table></div></div></div></div>" +
      '<div class="ix-record"><div class="ix-record-head"><h4>' +
      label("reviews") +
      '</h4><span class="ix-tally"></span></div><ol class="ix-list">' +
      ep.interactions
        .map(
          (event) =>
            '<li class="ix-entry" data-event="' +
            event.id +
            '" data-review="' +
            event.review +
            '"><div class="ix-entry-label"><span class="ix-bounds">' +
            event.id.toUpperCase() +
            " · F" +
            pad(event.close) +
            "–" +
            pad(event.open) +
            '</span><span class="ix-verdict">' +
            label(event.review) +
            "</span></div>" +
            (event.seen
              ? '<p class="ix-observed"></p><div class="ix-still" aria-hidden="true"></div>'
              : "") +
            "</li>",
        )
        .join("") +
      "</ol></div></div></article>"
    );
  }
  const { successRates } = snapshot.rows.find(row => row.task === lab.task);
  root.classList.add("inspector");
  root.innerHTML =
    `<div class="ix-shell">
      <div class="ix-heading">
        <h2 class="ix-title">${label("title")}</h2>
        <div class="ix-result">
          ${label("rate")}
          <div>Self-Shot <b>${successRates.ours}%</b></div>
          <div>RoboICL <b>${successRates.base}%</b></div>
        </div>
      </div>` +
    lab.episodes.map(episodeMarkup).join("") +
    "</div>";

  function attachStill(node, ep, frame) {
    const atlas = ep.atlas;
    const i = atlas.frames.indexOf(frame);
    if (i < 0) return;
    const local = i % (atlas.cols * atlas.rows);
    node.style.backgroundImage =
      'url("' + atlas.sheets[Math.floor(i / (atlas.cols * atlas.rows))] + '")';
    node.style.backgroundSize =
      atlas.cols * 100 + "% " + atlas.rows * 100 + "%";
    node.style.backgroundPosition =
      ((local % atlas.cols) * 100) / (atlas.cols - 1) +
      "% " +
      (Math.floor(local / atlas.cols) * 100) / (atlas.rows - 1) +
      "%";
  }

  function overlay(ctx, ep, f) {
    const { width: w, height: h } = ctx.canvas,
      points = ep.projection;
    const start = Math.max(0, f - 44);
    for (let arm = 0; arm < 2; arm++) {
      const off = arm * 2;
      ctx.strokeStyle = ctx.fillStyle = light[arm];
      ctx.lineCap = "round";
      ctx.lineWidth = w / 210;
      ctx.beginPath();
      for (let i = start; i <= f; i++) {
        const x = points[i][off] * w,
          y = points[i][off + 1] * h;
        if (i === start) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.globalAlpha = 0.87;
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.beginPath();
      ctx.arc(
        points[f][off] * w,
        points[f][off + 1] * h,
        w / 104,
        0,
        Math.PI * 2,
      );
      ctx.stroke();
    }
  }

  function renderPlot(r) {
    const canvas = r.plot,
      w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(devicePixelRatio || 1, 1.75);
    if (
      canvas.width !== Math.round(w * dpr) ||
      canvas.height !== Math.round(h * dpr)
    ) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    const ctx = canvas.getContext("2d");
    ctx.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const project = (x, y, z) => {
      const X = x + 0.025,
        Y = y + 0.125,
        Z = z - 0.81,
        c = Math.cos(r.yaw),
        s = Math.sin(r.yaw);
      const scale = Math.min((w - 13) / 0.78, (h - 7) / 0.26);
      return [
        w * 0.5 + (X * c - Y * s) * scale,
        h * 0.63 - ((X * s + Y * c) * 0.48 + Z * 0.85) * scale,
      ];
    };
    function move(p) {
      ctx.moveTo(p[0], p[1]);
    }
    function line(p) {
      ctx.lineTo(p[0], p[1]);
    }
    ctx.strokeStyle = "#627f9e";
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    for (let x = -0.35; x <= 0.351; x += 0.1) {
      move(project(x, -0.23, 0.775));
      line(project(x, -0.02, 0.775));
    }
    for (let y = -0.22; y <= -0.019; y += 0.05) {
      move(project(-0.35, y, 0.775));
      line(project(0.35, y, 0.775));
    }
    ctx.stroke();
    for (let arm = 0; arm < 2; arm++) {
      const off = 1 + 4 * arm;
      const at = (i) => {
        const row = r.ep.telemetry[i];
        return project(row[off], row[off + 1], row[off + 2]);
      };
      ctx.strokeStyle = light[arm];
      ctx.globalAlpha = 0.2;
      ctx.lineWidth = 1;
      ctx.beginPath();
      move(at(0));
      for (let i = 1; i < r.ep.frames; i += 2) line(at(i));
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      move(at(0));
      for (let i = 1; i < r.frame; i += 2) line(at(i));
      const end = at(r.frame);
      line(end);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(end[0], end[1], 2.7, 0, 2 * Math.PI);
      ctx.fillStyle = light[arm];
      ctx.fill();
    }
  }

  function showFrame(r, frame, decoded = false) {
    r.frame = frame;
    if (decoded)
      r.feeds.forEach((feed, i) => {
        if (feed.failed) return;
        const { image, ctx } = feed;
        ctx.drawImage(image, 0, 0, ctx.canvas.width, ctx.canvas.height);
        if (i === 0) overlay(ctx, r.ep, frame);
        ctx.canvas.style.visibility = "visible";
      });
    r.time.textContent = "F" + pad(frame) + " / " + pad(r.ep.frames - 1);
    r.time.dataset.frame = frame;
    const row = r.ep.telemetry[frame];
    r.cells.forEach(
      (cell, i) =>
        (cell.textContent =
          i % 4 === 3
            ? Math.round(row[i + 1] * 100) + "%"
            : row[i + 1].toFixed(3)),
    );
    r.entries.forEach((entry, i) => {
      const e = r.ep.interactions[i];
      entry.classList.toggle("ix-current", e.close <= frame && frame <= e.open);
    });
    renderPlot(r);
  }

  function failFeed(feed) {
    feed.failed = true;
    feed.node.querySelector(".ix-feed-error").hidden = false;
    feed.ctx.canvas.style.visibility = "hidden";
  }

  async function pump(r) {
    if (!r.ready || r.busy || r.decoded === r.wanted) return;
    const target = r.wanted;
    r.busy = true;
    try {
      await Promise.all(
        r.feeds.map(async (feed) => {
          if (feed.failed) return;
          try {
            feed.image = await feed.film.read(target);
          } catch (error) {
            console.error("Camera recording unavailable", error);
            failFeed(feed);
          }
        }),
      );
      // Commit all camera views, measured positions, and overlays in one paint.
      showFrame(r, target, true);
      r.decoded = target;
    } finally {
      r.busy = false;
    }
    if (target !== r.wanted) pump(r);
  }

  function requestFrame(r, frame) {
    r.wanted = clamp(frame, 0, r.ep.frames - 1);
    if (r.ready) pump(r);
  }

  const rolls = lab.episodes.map((ep, i) => {
    const node = root.querySelectorAll(".ix-episode")[i],
      instrument = node.querySelector(".ix-instrument");
    const entries = [...node.querySelectorAll(".ix-entry")];
    entries.forEach((entry, j) => {
      const thumb = entry.querySelector(".ix-still");
      if (thumb) attachStill(thumb, ep, ep.interactions[j].after);
    });
    const r = {
      ep,
      node,
      instrument,
      entries,
      frame: 0,
      wanted: 0,
      decoded: -1,
      ready: false,
      busy: false,
      visible: false,
      yaw: -0.28,
      dock: node.querySelector(".ix-dock"),
      panel: node.querySelector(".ix-panel"),
      record: node.querySelector(".ix-record"),
      time: node.querySelector(".ix-timecode"),
      plot: node.querySelector(".ix-trace canvas"),
      cells: [...node.querySelectorAll(".ix-telemetry tbody td")],
      feeds: [...node.querySelectorAll(".ix-feed")].map((f, index) => ({
        node: f,
        film: new window.RecordedFilm(
          "media/l" + ep.layout + "-" + cameras[index] + ".mp4",
          f.querySelector("video"),
        ),
        ctx: f.querySelector("canvas").getContext("2d"),
        failed: false,
      })),
    };
    r.instrument.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      requestFrame(r, r.wanted + (event.key === "ArrowLeft" ? -1 : 1));
    });
    let start = null;
    r.plot.addEventListener("pointerdown", (e) => {
      if (!e.isPrimary || e.button !== 0) return;
      start = { x: e.clientX, yaw: r.yaw };
      r.plot.setPointerCapture(e.pointerId);
    });
    r.plot.addEventListener("pointermove", (e) => {
      if (!start) return;
      r.yaw = start.yaw + (e.clientX - start.x) * 0.009;
      renderPlot(r);
    });
    r.plot.addEventListener("pointerup", () => {
      start = null;
    });
    r.plot.addEventListener("pointercancel", () => {
      start = null;
    });
    showFrame(r, 0);
    return r;
  });

  function translate() {
    root.lang = en() ? "en" : "zh-CN";
    root.setAttribute("aria-label", t("title"));
    root
      .querySelectorAll("[data-ix-copy]")
      .forEach((n) => (n.textContent = t(n.dataset.ixCopy)));
    root
      .querySelectorAll("[data-ix-aria]")
      .forEach((n) => n.setAttribute("aria-label", t(n.dataset.ixAria)));
    rolls.forEach((r) => {
      const { ep, node } = r;
      node.querySelector(".ix-layout-id").textContent =
        t(ep.layout === 0 ? "layout" : "context");
      node.querySelector(".ix-tally").textContent = en()
        ? `${ep.summary.done} completed · ${ep.summary.closures} grasps`
        : `${ep.summary.closures} 次抓放 · ${ep.summary.done} 次完成`;
      r.entries.forEach((entry, i) => {
        const desc = entry.querySelector(".ix-observed");
        if (desc)
          desc.textContent = en()
            ? ep.interactions[i].seen
            : ep.interactions[i].seenZh;
      });
    });
    measure();
  }

  function measure() {
    rolls.forEach((r) => {
      const base = r.record.getBoundingClientRect().top;
      r.anchors = [
        [0, 0],
        ...r.entries.map((entry, i) => {
          const box = entry.getBoundingClientRect();
          return [
            box.top - base + box.height * 0.5,
            r.ep.interactions[i].close,
          ];
        }),
        [r.record.offsetHeight, r.ep.frames - 1],
      ];
      // The log's trailing space puts its final frame on the reading line
      // before the next attempt can enter the viewport.
      const dockHeight = r.dock.clientHeight;
      if (compact.matches) {
        const available = Math.max(0, innerHeight - dockHeight - 6);
        const gap = Math.min(r.entries.at(-1).offsetHeight + 8, available);
        r.readY = dockHeight + gap;
        r.node.style.setProperty("--ix-reading-gap", gap + "px");
        r.node.style.setProperty("--ix-read-y", r.readY + "px");
      } else {
        r.readY = dockHeight / 2;
        const inset = Math.max(0, (dockHeight - r.panel.offsetHeight) / 2);
        r.node.style.setProperty("--ix-inset", inset + "px");
      }
      renderPlot(r);
    });
    queueUpdate();
  }

  function scrollFrame(r) {
    // Place the reading line beside the playback on desktop, below it on mobile.
    const top = r.record.getBoundingClientRect().top;
    const position = r.readY - top,
      anchors = r.anchors;
    // Document scrolling can round the last fraction of a CSS pixel.
    if (position >= anchors.at(-1)[0] - 1) return r.ep.frames - 1;
    const hi = anchors.findIndex((a) => a[0] >= position);
    if (hi === 0) return 0;
    const [a, fa] = anchors[hi - 1],
      [b, fb] = anchors[hi];
    const p = clamp((position - a) / Math.max(1, b - a), 0, 1);
    // The reduced-motion edition uses stable recorded stills at each closure.
    if (reduced.matches) return p < 0.5 ? fa : fb;
    return Math.round(fa + (fb - fa) * p);
  }

  let updateId = 0;
  function queueUpdate() {
    if (updateId) return;
    updateId = requestAnimationFrame(() => {
      updateId = 0;
      rolls.forEach((r) => {
        if (r.visible && r.anchors) requestFrame(r, scrollFrame(r));
      });
    });
  }
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const r = rolls.find((r) => r.node === entry.target);
        r.visible = entry.isIntersecting;
        if (!r.visible) return;
        r.ready = true;
      });
      queueUpdate();
    },
    { rootMargin: "420px 0px" },
  );
  const sizeObserver = new ResizeObserver(measure);
  rolls.forEach((r) => {
    observer.observe(r.node);
    sizeObserver.observe(r.node);
    sizeObserver.observe(r.dock);
    sizeObserver.observe(r.panel);
    sizeObserver.observe(r.entries.at(-1));
  });
  window.addEventListener("scroll", queueUpdate, { passive: true });
  window.addEventListener("resize", measure);
  reduced.addEventListener("change", queueUpdate);
  window.addEventListener("site-language", translate);
  translate();
})();
