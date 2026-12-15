"use strict";
(() => {
  const $ = (s) => document.querySelector(s);
  const opening = $("#top"),
    pin = $(".opening-pin"),
    gallery = $(".task-gallery");
  const copy = $(".opening-copy"),
    journey = $("#method"),
    motivation = $(".motivation"),
    idea = $(".idea"),
    cue = $(".scroll-cue"),
    reading = $(".reading");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const clamp = (x) => Math.max(0, Math.min(1, x));
  const interval = (x, lo, hi) => clamp((x - lo) / (hi - lo));
  const smooth = (x) => x * x * (3 - 2 * x);
  const runs = window.selfShotWallRuns;
  const result = $(".hero-result strong");
  const light = $(".portal-light");
  const trailer = $("#video");
  function translate() {
    const points = snapshot.overall.gap.toFixed(2);
    result.textContent = window.siteCopy.pick("+" + points + " pts", "+" + points + " 分");
  }
  translate();
  addEventListener("site-language", translate);

  // Composition in camera order: center x/y, width as a fraction of the
  // viewport, and roll in degrees. Keep the digit task (first) in front.
  const landscapeWall = [
    [.870, .225, .208,  5],
    [.395, .115, .176,  1],
    [.618, .124, .150, -3],
    [.130, .221, .202, -4],
    [.989, .507, .175,  4],
    [.871, .801, .198, -5],
    [.634, .889, .171, -3],
    [.355, .850, .161,  2],
    [.125, .818, .213,  6],
    [.018, .501, .194, -3],
    [.187, .369, .096,  3],
    [.448, .239, .088, -4],
    [.579, .248, .081,  2],
    [.813, .390, .093, -3],
    [.834, .626, .095,  3],
    [.551, .771, .084,  4],
    [.414, .773, .084, -4],
    [.163, .649, .093, -3],
  ];
  const portraitWall = [
    [.805, .210, .393,  5],
    [.448, .124, .307, -3],
    [.145, .217, .347, -5],
    [.975, .392, .257,  2],
    [.962, .610, .224, -4],
    [.869, .825, .365, -5],
    [.531, .913, .321, -2],
    [.143, .847, .422,  5],
    [.036, .657, .239,  3],
    [.021, .405, .281, -4],
    [.227, .334, .167,  4],
    [.380, .253, .169, -4],
    [.590, .256, .143,  3],
    [.774, .335, .164, -3],
    [.800, .701, .154,  4],
    [.644, .796, .171,  3],
    [.388, .783, .161, -5],
    [.210, .729, .142, -3],
  ];
  function wallPosition(index) {
    const portrait = w <= h;
    const [x, y, width, roll] = (portrait ? portraitWall : landscapeWall)[index];
    return {
      x: x * w,
      y: y * h,
      width: Math.min(width * w, h * (portrait ? .29 : .38)),
      roll,
    };
  }
  const films = [];
  let focusFilm;
  function addFilm(run, runIndex) {
    const distant = runIndex >= 10;
    const index = runIndex % 10;
    const el = document.createElement("div");
    el.className = distant ? "task-film distant-film" : "task-film";
    el.setAttribute("aria-hidden", "true");
    const frame = document.createElement("span");
    frame.className = "grip-frame";
    el.append(frame);
    // The animated sheet is 1600 × 600: ten 320 × 240 clips above eight 160 × 120 clips.
    // CSS background positions are relative to the space left after subtracting one tile.
    const width = distant ? 160 : 320;
    const height = distant ? 120 : 240;
    const x = distant ? index * width : (index % 5) * width;
    const y = distant ? 480 : Math.floor(index / 5) * height;
    el.dataset.task = run.task;
    el.dataset.layout = run.layout;
    el.style.setProperty(
      "--clip-size",
      (1600 / width) * 100 + "% " + (600 / height) * 100 + "%",
    );
    el.style.setProperty(
      "--clip-position",
      (x / (1600 - width)) * 100 + "% " + (y / (600 - height)) * 100 + "%",
    );
    const film = { el, index: runIndex, distant };
    if (!distant && run.task === "arrange_largest_number") {
      focusFilm = film;
      el.classList.add("focus-film");
    }
    gallery.append(el);
    films.push(film);
  }
  runs.forEach(addFilm);

  let w, h, depth, sectionY, methodBottom, finalWidth, matchFrame;
  let scheduled = 0, lastProgress = -1, lastVisible = false;
  function measure() {
    w = pin.clientWidth;
    h = pin.clientHeight;
    depth = Math.max(1, opening.offsetHeight - h);
    sectionY = window.scrollY + opening.getBoundingClientRect().top;
    methodBottom = sectionY + depth + journey.offsetHeight;
    // Keep the complete 4:3 camera view inside the editorial layout.
    finalWidth = w <= 700 && w < h
      ? Math.min(w * 0.86, h * 0.39 * 4 / 3)
      : Math.min(w * 0.47, h * 0.64 * 4 / 3, 760);
    matchFrame = window.selfShotGraspFrame?.();
    for (const f of films) {
      Object.assign(f, wallPosition(f.index));
      f.el.style.width = (f === focusFilm ? finalWidth : f.width) + "px";
    }
    lastProgress = -1;
    queue();
  }
  const mix = (a, b, t) => a + (b - a) * t;
  // Follow the right gripper through the last placement. The path and
  // the crop share the recorded camera coordinates, including when rewinding.
  function createCloseup() {
    const episode = window.selfShotLab.episodes[0];
    const grasp = episode.interactions.at(-1);
    const arm = grasp.arm === "left" ? 0 : 2;
    const film = new window.RecordedFilm("media/l0-head.mp4");
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    canvas.width = 1280;
    canvas.height = 960;
    focusFilm.el.append(canvas);
    let position = 0, pending = false, unavailable = false;
    let wanted = 0, current = -1;
    const still = document.createElement("canvas");
    const decoder = still.getContext("2d");
    function draw() {
      if (current < 0 || reduced.matches || position < .435 || position > .916) {
        canvas.style.opacity = 0;
        return;
      }
      const appear = smooth(interval(position, .435, .54));
      const exit = smooth(interval(position, .785, .916));
      canvas.style.opacity = appear * (1 - exit);
      const zoom = 1 + 1.18 * appear * (1 - exit);
      const { width, height } = canvas;
      ctx.setTransform(zoom, 0, 0, zoom, (1 - zoom) * width / 2, (1 - zoom) * height / 2);
      ctx.drawImage(still, 0, 0, width, height);
      const end = Math.min(current, grasp.open);
      const trace = new Path2D();
      for (let f = grasp.close; f <= end; f++) {
        const point = episode.projection[f];
        trace.lineTo(point[arm] * width, point[arm + 1] * height);
      }
      if (end < grasp.close) return;
      const point = episode.projection[end];
      ctx.save();
      ctx.globalAlpha = 1 - smooth(interval(current, grasp.open, grasp.after + 5));
      ctx.lineCap = "round";
      ctx.lineWidth = 1.9;
      ctx.strokeStyle = "#bfe7ff";
      ctx.shadowBlur = 8;
      ctx.shadowColor = "#092449";
      ctx.stroke(trace);
      ctx.beginPath();
      ctx.arc(point[arm] * width, point[arm + 1] * height, 10, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    async function seek() {
      if (wanted === current || pending || unavailable) return;
      const frame = wanted;
      pending = true;
      try {
        const source = await film.read(frame);
        still.width = source.videoWidth || source.naturalWidth;
        still.height = source.videoHeight || source.naturalHeight;
        decoder.drawImage(source, 0, 0);
        current = frame;
        draw();
      } catch (error) {
        unavailable = true;
        canvas.hidden = true;
        console.warn("Keeping the wide shot because the close-up could not load", error);
      } finally {
        pending = false;
      }
      if (wanted !== frame) seek();
    }
    return (p) => {
      position = p;
      if (p < .24 || p >= .92 || reduced.matches) {
        canvas.style.opacity = 0;
        return;
      }
      wanted = Math.round(mix(grasp.begin, episode.frames - 1, interval(p, .515, .755)));
      seek();
      draw();
    };
  }
  const showCloseup = createCloseup();

  function render() {
    scheduled = 0;
    const scroll = window.scrollY;
    const p = clamp((scroll - sectionY) / depth);
    const onScreen = scroll < sectionY + depth + h && !document.hidden;
    const quiet = reduced.matches;
    const methodEnter = quiet ? 0.96 : 0.93;
    reading.classList.toggle("over-method", p >= methodEnter && scroll < methodBottom);
    const playing = onScreen && !quiet && !trailer.open;
    gallery.classList.toggle("at-rest", playing && p === 0);
    if (document.hidden || quiet) releasePointer();
    else if (p > 0 && lastProgress <= 0) resetWall();
    gallery.classList.toggle("playing", playing && p < .26);
    focusFilm.el.classList.toggle("running", playing && p < 1);
    reading.style.transform = "scaleX(" +
      clamp(scroll / Math.max(1, document.documentElement.scrollHeight - innerHeight)) + ")";

    if (lastProgress === p && lastVisible === onScreen) return;
    lastProgress = p;
    lastVisible = onScreen;
    showCloseup(p);
    const travel = smooth(interval(p, 0, 0.31));
    light.style.opacity = 1 - travel;
    const portrait = w <= 700 && w < h;
    const settledX = w * (portrait ? 0.5 : 0.695);
    const settledY = h * (portrait ? 0.62 : 0.5);
    const handoff = smooth(interval(p, 0.82, 0.93));
    const end = matchFrame || { x: settledX, y: settledY, width: finalWidth };
    const scale = quiet ? 1 : Math.pow(finalWidth / focusFilm.width, travel);
    const cx = mix(focusFilm.x, settledX, quiet ? 0 : travel);
    const cy = mix(focusFilm.y, settledY, quiet ? 0 : travel);
    const remaining = 1 - smooth(interval(p, 0.03, 0.255));
    for (const f of films) {
      const focus = f === focusFilm;
      if (!focus && !remaining && f.el.style.opacity === "0") continue;
      const zoom = f.distant ? Math.sqrt(scale) : scale;
      let x = cx + (f.x - focusFilm.x) * zoom;
      let y = cy + (f.y - focusFilm.y) * zoom;
      let size = focus ? f.width / finalWidth * zoom : zoom;
      let alpha = focus ? mix(.97, 1, travel) : (f.distant ? .59 : .87) * remaining;
      if (quiet && focus) {
        // Fade between stationary compositions instead of moving across the page.
        if (p < 0.19) alpha = 1 - smooth(interval(p, 0.10, 0.19));
        else {
          x = settledX;
          y = settledY;
          size = 1;
          alpha = smooth(interval(p, 0.19, 0.29));
        }
      }
      if (focus && !quiet && handoff > 0) {
        x = mix(x, end.x, handoff);
        y = mix(y, end.y, handoff);
        size = mix(size, end.width / finalWidth, handoff);
      }
      const roll = f.roll * (quiet ? Number(!focus || p < .19) : 1 - travel);
      f.el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) rotate(${roll}deg) scale(${size})`;
      f.el.style.opacity = String(alpha);
    }
    const copyFade = smooth(interval(p, 0.015, 0.15));
    if (!quiet) copy.style.transform = "translateY(-50%) scale(" + (1 + copyFade * .22) + ")";
    else copy.style.removeProperty("transform");
    copy.inert = copyFade === 1;
    cue.inert = p > .1;
    copy.style.opacity = 1 - copyFade;
    copy.style.visibility = copyFade === 1 ? "hidden" : "visible";
    cue.style.opacity = 1 - smooth(interval(p, 0, 0.12));

    const motivationIn = smooth(interval(p, 0.18, 0.30));
    const ideaIn = smooth(interval(p, 0.51, 0.61));
    const motivationOut = smooth(interval(p, 0.455, 0.535));
    motivation.style.opacity = motivationIn * (1 - motivationOut);
    motivation.style.transform = quiet ? "none" : "translateY(" + (1 - motivationIn - motivationOut) * 26 + "px)";
    idea.style.transform = quiet ? "none" : "translateY(" + (1 - ideaIn) * 26 + "px)";
    idea.style.opacity = ideaIn * (1 - smooth(interval(p, 0.81, 0.89)));

    // Both sticky scenes occupy the same screen for the final dissolve.
    // At the method anchor the incoming panel returns to its native position.
    const reveal = quiet ? Number(p >= methodEnter) : smooth(interval(p, methodEnter, 0.99));
    const offset = reveal > 0 && p < 1 ? scroll - sectionY - depth : 0;
    journey.style.setProperty("--method-offset", offset + "px");
    journey.style.setProperty("--method-reveal", reveal);
    gallery.style.visibility = p === 1 ? "hidden" : "visible";
  }
  function queue() {
    if (!scheduled) scheduled = requestAnimationFrame(render);
  }
  const finePointer = matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) and (forced-colors: none)");
  const root = document.documentElement;
  const pointer = $(".grasp-pointer");
  let hoveredFilm = null, pointerTarget = null;
  let gripStart = 0, releaseTimer;
  function highlightFilm(film) {
    if (hoveredFilm === film) return;
    hoveredFilm?.classList.remove("in-grip");
    hoveredFilm = film;
    hoveredFilm?.classList.add("in-grip");
    pointer.classList.toggle("on-film", !!film);
  }
  function resetWall() {
    highlightFilm(null);
    gallery.style.removeProperty("transform");
  }
  function releasePointer() {
    if (!root.classList.contains("grip-tracking")) return;
    clearTimeout(releaseTimer);
    root.classList.remove("grip-tracking", "is-gripping");
    pointerTarget = null;
    pointer.classList.remove("on-control", "on-plot", "on-paper");
    resetWall();
  }
  function openJaws() {
    if (!root.classList.contains("is-gripping")) return;
    // Keep a quick click visible for one complete close, even between frames.
    const remaining = 140 - (performance.now() - gripStart);
    if (remaining > 0) {
      releaseTimer = setTimeout(() => root.classList.remove("is-gripping"), remaining);
    } else root.classList.remove("is-gripping");
  }
  function updateTarget(target) {
    pointerTarget = target;
    const plot = target.closest("input[type=range], .ix-trace canvas, .bm-episode-svg");
    pointer.classList.toggle("on-plot", !!plot);
    pointer.classList.toggle("on-control", !!target.closest("a, button, summary, .bm-axis, .bm-point"));
    pointer.classList.toggle("on-paper", !!target.closest("#results") && !target.closest(".bm-outcome"));
    highlightFilm(lastProgress === 0 ? target.closest(".task-film") : null);
  }
  function followPointer(event) {
    if (event.pointerType !== "mouse" || !finePointer.matches || document.hidden || trailer.open) {
      releasePointer();
      return;
    }
    const { clientX: x, clientY: y } = event;
    pointer.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    if (!root.classList.contains("grip-tracking")) root.classList.add("grip-tracking");
    if (event.target !== pointerTarget) updateTarget(event.target);
    if (event.type === "pointerdown" && event.button === 0) {
      clearTimeout(releaseTimer);
      gripStart = performance.now();
      root.classList.add("is-gripping");
    }
    if (lastProgress !== 0) return;
    const dx = (x / w - .5) * 20;
    const dy = (y / h - .5) * 14;
    gallery.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
  }
  root.addEventListener("pointerover", followPointer);
  root.addEventListener("pointerleave", releasePointer);
  window.addEventListener("pointermove", followPointer, { capture: true, passive: true });
  window.addEventListener("pointerdown", followPointer, true);
  window.addEventListener("pointerup", openJaws, true);
  window.addEventListener("pointercancel", releasePointer);
  window.addEventListener("dragstart", releasePointer);
  window.addEventListener("blur", releasePointer);
  window.addEventListener("pagehide", releasePointer);
  finePointer.addEventListener("change", releasePointer);

  const movie = trailer.querySelector("video");
  const play = $(".trailer-play");
  function showTrailer() {
    releasePointer();
    trailer.showModal();
    queue();
  }
  function startMovie() {
    // Keep the native controls available if playback requires another gesture.
    movie.play().catch(() => { play.hidden = false; });
  }
  $(".watch-video").addEventListener("click", (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    showTrailer();
    startMovie();
  });
  play.addEventListener("click", startMovie);
  movie.addEventListener("play", () => { play.hidden = true; });
  $(".trailer-close").addEventListener("click", () => trailer.close());
  trailer.addEventListener("click", (event) => {
    if (event.target === trailer) trailer.close();
  });
  trailer.addEventListener("close", () => {
    movie.pause();
    movie.load(); // Restore the cover and stop fetching the rest of the film.
    play.hidden = false;
    if (location.hash === "#video")
      history.replaceState(history.state, "", location.pathname + location.search);
    queue();
  });
  // A shared link opens the cover and waits for the visitor to start the audio.
  function followVideoLink() {
    if (location.hash === "#video") showTrailer();
    else if (trailer.open) trailer.close();
  }
  window.addEventListener("hashchange", followVideoLink);
  followVideoLink();

  new ResizeObserver(measure).observe(pin);
  window.addEventListener("selfshot-grasp-frame", measure);
  document.fonts.ready.then(measure);
  reduced.addEventListener("change", measure);
  addEventListener("scroll", queue, { passive: true });
  document.addEventListener("visibilitychange", queue);
  measure();
})();
