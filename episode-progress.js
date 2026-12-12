(() => {
  "use strict";

  const { pick } = window.siteCopy;
  const { tasks, episodes } = episodeProgress;
  const windowSize = 5;
  const plot = { left: 48, right: 456, top: 18, bottom: 195 };
  const x = (index) => plot.left + index * (plot.right - plot.left) / (episodes.length - 1);
  const y = (value) => plot.bottom - (plot.bottom - plot.top) * value / 100;
  const fixed = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const metrics = [
    { id: "score", names: ["Mean progress score", "平均进度分"], suffix: "", variance: (episode) => episode.scoreVariance, from: ({ scoreSum }) => scoreSum / tasks },
    { id: "success", names: ["Success rate", "成功率"], suffix: "%", variance: ({ successes }) => 10000 * (successes / tasks) * (1 - successes / tasks), from: ({ successes }) => successes / tasks * 100 },
  ];
  let selectedEpisode = episodes.length - 1;
  let revealed = false;
  let observer;

  function format(metric, value) {
    return fixed.format(value) + metric.suffix;
  }

  function movingAverage(series) {
    return series.slice(windowSize - 1).map((_, start) => {
      const window = series.slice(start, start + windowSize);
      return window.reduce((sum, value) => sum + value, 0) / windowSize;
    });
  }

  function graph(metric, series, variances, rolling) {
    const coords = (values, offset = 0) => values.map((value, i) => `${x(i + offset)},${y(value)}`);
    const upper = series.map((mean, i) => Math.min(100, mean + Math.sqrt(variances[i])));
    const lower = series.map((mean, i) => Math.max(0, mean - Math.sqrt(variances[i])));
    const grid = [0, 25, 50, 75, 100].map((tick) =>
      `<path d="M${plot.left} ${y(tick)} H${plot.right}"/><text x="${plot.left - 9}" y="${y(tick)}" text-anchor="end" dominant-baseline="central">${tick}${metric.suffix}</text>`
    ).join("");
    const ticks = [0, 4, 9, 14, 19].map((index) =>
      `<text x="${x(index)}" y="218" text-anchor="middle">${index + 1}</text>`).join("");
    return `<svg class="bm-episode-svg" viewBox="0 0 470 228" role="img" aria-labelledby="bm-trend-${metric.id}" aria-describedby="bm-trend-note">
      <polygon class="bm-episode-band" points="${[...coords(upper), ...coords(lower).reverse()].join(" ")}"/>
      <g class="bm-episode-axis">${grid}${ticks}</g>
      <g class="bm-episode-series">
        <polyline class="bm-episode-raw" points="${coords(series).join(" ")}"/>
        <polyline class="bm-episode-trend" points="${coords(rolling, windowSize - 1).join(" ")}"/>
        <g class="bm-episode-marker" aria-hidden="true">
          <line x1="0" x2="0" y1="${plot.top}" y2="${plot.bottom}"/>
          <circle cx="0" cy="0" r="5"/>
        </g>
      </g>
    </svg>`;
  }

  function render(mount) {
    observer?.disconnect();
    const panels = metrics.map((metric) => {
      const series = episodes.map(metric.from);
      const variances = episodes.map(metric.variance);
      return { metric, series, variances, rolling: movingAverage(series) };
    });
    mount.innerHTML = `
      <div class="bm-episode-head">
        <div><h3 id="bm-episodes-title">${pick("Performance over episodes", "回合表现")}</h3>
          <p>${pick(`Self-Shot 0-shot · ${tasks} tasks · ${episodes.length} episodes per task`, `Self-Shot 0-shot · ${tasks} 项任务 · 每项 ${episodes.length} 回合`)}</p>
        </div>
        <div class="bm-episode-legend">
          <span>${pick("5-episode moving average", "5 回合移动平均")}</span>
          <span>${pick("Per-episode mean", "逐回合均值")}</span>
          <span>${pick("±1 SD across tasks", "跨任务 ±1 个标准差")}</span>
        </div>
      </div>
      <div class="bm-trend-grid">
        ${panels.map(({ metric, series, variances, rolling }) => `
          <figure class="bm-trend-panel" data-trend="${metric.id}">
            <figcaption>
              <h4 id="bm-trend-${metric.id}">${pick(...metric.names)}</h4>
              <p class="bm-episode-gain"><strong>${new Intl.NumberFormat("en-US", { signDisplay: "exceptZero", minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(rolling.at(-1) - rolling[0])} ${metric.id === "success" ? pick("pp", "个百分点") : pick("pts", "分")}</strong>
                <span>${format(metric, rolling[0])} → ${format(metric, rolling.at(-1))}<br>${pick("Episodes 1–5 vs. 16–20", "第 1–5 回合与第 16–20 回合")}</span></p>
            </figcaption>
            ${graph(metric, series, variances, rolling)}
            <output class="bm-metric-readout" for="bm-episode-position"></output>
          </figure>`).join("")}
      </div>
      <div class="bm-episode-inspect">
        <label for="bm-episode-position">${pick("Episode", "回合")} <b></b></label>
        <input id="bm-episode-position" type="range" min="1" max="${episodes.length}" value="${selectedEpisode + 1}">
      </div>
      <p class="bm-episode-note" id="bm-trend-note">${pick(
        "The moving average covers the last five episodes. Shading is clipped to 0–100. All runs use a fixed layout order and simulator-reported success.",
        "移动平均取最近 5 个回合，阴影显示范围为 0–100。布局顺序固定，成功率由模拟器判定。",
      )}</p>`;

    const slider = mount.querySelector("input");
    const position = mount.querySelector("label b");
    const plots = panels.map(({ metric, series, variances }) => {
      const svg = mount.querySelector(`[data-trend="${metric.id}"] svg`);
      const marker = svg.querySelector(".bm-episode-marker");
      const readout = svg.closest("figure").querySelector("output");
      return { metric, series, variances, svg, marker, readout, dot: marker.querySelector("circle") };
    });
    function inspect(index) {
      selectedEpisode = index;
      slider.value = index + 1;
      const description = pick(`Episode ${index + 1}`, `第 ${index + 1} 回合`);
      const values = [];
      for (const { metric, series, variances, marker, readout, dot } of plots) {
        const value = format(metric, series[index]);
        const squaredUnits = metric.id === "success" ? pick("pp²", "百分点²") : pick("pts²", "分²");
        const variance = `${pick("Variance", "方差")} ${fixed.format(variances[index])} ${squaredUnits}`;
        values.push(`${value} (${variance})`);
        readout.innerHTML = `<span>${description} <b>${value}</b></span><span>${variance}</span>`;
        marker.setAttribute("transform", `translate(${x(index)},0)`);
        dot.setAttribute("cy", y(series[index]));
      }
      const details = `${description} · ${pick("Score", "进度分")} ${values[0]} · ${pick("Success", "成功率")} ${values[1]}`;
      slider.setAttribute("aria-valuetext", details);
      position.textContent = `${index + 1} / ${episodes.length}`;
    }

    inspect(selectedEpisode);
    slider.addEventListener("input", () => inspect(Number(slider.value) - 1));
    for (const { svg } of plots) {
      function pickPoint(event) {
        const at = new DOMPoint(event.clientX, event.clientY).matrixTransform(svg.getScreenCTM().inverse());
        const progress = Math.max(0, Math.min(1, (at.x - plot.left) / (plot.right - plot.left)));
        const index = Math.round(progress * (episodes.length - 1));
        if (index !== selectedEpisode) inspect(index);
      }
      svg.addEventListener("click", pickPoint);
      svg.addEventListener("pointermove", (event) => {
        if (event.pointerType === "mouse") pickPoint(event);
      });
    }
    if (!revealed && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      mount.classList.add("bm-episode-waiting");
      observer = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        revealed = true;
        mount.classList.remove("bm-episode-waiting");
        observer.disconnect();
      }, { threshold: 0.2 });
      observer.observe(mount);
    }
  }

  window.renderEpisodeProgress = render;
})();
