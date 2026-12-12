(() => {
  "use strict";

  const { pick } = window.siteCopy;
  const comparisons = {
    zero: { label: ["No expert demo", "无专家示范"], base: "base", ours: "ours" },
    cross: { label: ["1 expert demo", "1 个专家示范"], base: "baseCross", ours: "oursCross" },
  };
  let mode = "zero";
  const selectedCategory = { zero: null, cross: "generalization" };
  let revealed = false;
  let observer;

  function drawRadar(data, comparison, description) {
    const cx = 270, cy = 191, radius = 145;
    const axes = data.map(({ name }, index) => {
      const angle = index * Math.PI * 2 / data.length - Math.PI / 2;
      const x = Math.cos(angle), y = Math.sin(angle);
      const anchor = x > 0.1 ? "start" : x < -0.1 ? "end" : "middle";
      function at(value) {
        return [+(cx + radius * value / 100 * x).toFixed(2), +(cy + radius * value / 100 * y).toFixed(2)];
      }
      return {
        at,
        markup: `<g class="bm-axis" data-axis="${index}">
          <path d="M${cx},${cy} L${at(100).join(",")}"/>
          <text x="${cx + (radius + 11) * x}" y="${cy + (radius + 22) * y}" text-anchor="${anchor}" dominant-baseline="central">${name}</text>
        </g>`
      };
    });
    const points = (value) => axes.map((axis, i) => axis.at(value(i)).join(",")).join(" ");
    const grids = [25, 50, 75, 100].map((n) => `<polygon points="${points(() => n)}"/>`).join("");
    const ticks = [25, 50, 75, 100].map((n) =>
      `<text x="${cx - 7}" y="${cy - radius * n / 100 + 4}">${n}</text>`).join("");
    const series = ["base", "ours"].map((key) => {
      const field = comparison[key];
      const coords = axes.map(({ at }, i) => Number.isFinite(data[i][field]) ? at(data[i][field]) : null);
      const dots = coords.map((point, i) => point
        ? `<circle class="bm-point" data-axis="${i}" cx="${point[0]}" cy="${point[1]}" r="4"/>`
        : "").join("");
      // A missing category leaves a break in the outline rather than a point at zero.
      const outline = coords.every(Boolean)
        ? `<polygon points="${coords.map((point) => point.join(",")).join(" ")}"/>`
        : coords.map((point, i) => {
          const next = coords[(i + 1) % coords.length];
          return point && next ? `<path class="bm-incomplete-outline" d="M${point.join(",")} L${next.join(",")}"/>` : "";
        }).join("");
      return `<g class="bm-series bm-series-${key}">${outline}${dots}</g>`;
    }).join("");
    return `<svg viewBox="0 0 540 380" role="img" aria-labelledby="bm-radar-title bm-radar-desc">
      <title id="bm-radar-title">${pick("Scores by category", "类别得分")}</title>
      <desc id="bm-radar-desc">${description}</desc>
      <g class="bm-radar-grid">${grids}</g>${axes.map(({ markup }) => markup).join("")}
      ${series}<g class="bm-radar-ticks" text-anchor="end">${ticks}</g>
    </svg>`;
  }

  function render(mount, data, overall, rows, format, signed) {
    observer?.disconnect();
    const comparison = comparisons[mode];
    const zero = mode === "zero";
    const cross = mode === "cross";
    const baseLabel = `RoboICL ${zero ? "0-shot" : "1-shot"}`;
    const selfLabel = "Self-Shot";
    const largestGain = data.reduce((best, row) => row.gap > best.gap ? row : best);
    selectedCategory.zero ??= largestGain.id;
    const description = cross ? pick(
      "Self-Shot 0-shot and RoboICL 1-shot averaged over the same tasks. Open has 0-shot results only.",
      "Self-Shot 0-shot 与 RoboICL 1-shot 按共同任务计算均分。Open 仅有 0-shot 成绩。",
    ) : pick(
      "Each axis shows the 0-shot category mean. Exact scores and task counts are listed alongside.",
      "每条轴显示一个类别的 0-shot 均分，旁边列出分数和任务数。",
    );
    const takeaway = cross ? description : pick(
      `Self-Shot gained the most on ${largestGain.name.toLowerCase()} tasks (${signed(largestGain.gap)} points).`,
      `${largestGain.name}类任务提升最大，平均提高 ${format(largestGain.gap)} 分。`,
    );
    const sumLabel = pick("Overall", "总计");
    function crossMean(row) {
      const paired = rows.filter(({ category, baseOne, ours }) =>
        (!row.id || category === row.id) && Number.isFinite(baseOne) && Number.isFinite(ours));
      const mean = (field) => paired.reduce((sum, task) => sum + task[field], 0) / paired.length;
      return { ...row, pairedCross: paired.length, baseCross: mean("baseOne"), oursCross: mean("ours") };
    }
    const displayData = cross ? data.map(crossMean) : data;
    function cells(row) {
      const count = cross ? row.pairedCross : row.total;
      return `<span>${row.name} <small>${count || "—"}</small></span>
        <b class="bm-detail-base" aria-label="${baseLabel} ${format(row[comparison.base])}">${format(row[comparison.base])}</b>
        <b class="bm-detail-ours" aria-label="${selfLabel} ${format(row[comparison.ours])}">${format(row[comparison.ours])}</b>
        ${zero ? `<b>${signed(row.gap)}</b>` : ""}`;
    }
    const lines = displayData.map((row, i) => (
      `<button type="button" class="bm-category-row" data-choice="${i}" aria-pressed="false">${cells(row)}</button>`
    )).join("");
    const total = data.reduce((sum, row) => sum + row.total, 0);
    mount.innerHTML = `
      <div class="bm-episode-head">
        <div>
          <h3 id="bm-category-title">${pick("Scores by category", "类别得分")}</h3>
          <p>${takeaway}</p>
        </div>
        <div class="bm-baseline-selector">
          <span id="bm-baseline-label">${pick("RoboICL baseline", "RoboICL 对照")}</span>
          <div class="bm-episode-controls bm-shot-controls" role="group" aria-labelledby="bm-baseline-label">
            ${Object.entries(comparisons).map(([key, { label }]) =>
              `<button type="button" data-setting="${key}" aria-pressed="${mode === key}">${pick(...label)}</button>`).join("")}
          </div>
        </div>
      </div>
      <div class="bm-chart-grid">
        <figure class="bm-radar">
          <figcaption class="bm-chart-legend">
            <span class="bm-key-ours">${selfLabel} · ${pick("Warm up from 0-shot", "从 0-shot 起步")}</span>
            <span class="bm-key-base">${baseLabel}</span>
          </figcaption>
          ${drawRadar(displayData, comparison, description)}
        </figure>
        <div class="bm-category-scores${zero ? "" : " bm-paired-one"}">
          <div class="bm-category-head" aria-hidden="true"><span>${pick("Category", "类别")}</span><span>RoboICL <span class="bm-shots">${zero ? "0-shot" : "1-shot"}</span></span><span>${selfLabel}</span>${zero ? "<span>Δ</span>" : ""}</div>
          <div role="group" aria-label="${pick("Select a category to highlight it", "选择类别以高亮显示")}">${lines}</div>
          <div class="bm-category-row bm-overall">${cells({ ...(cross ? crossMean(overall) : overall), total, name: sumLabel })}</div>
        </div>
      </div>`;
    for (const button of mount.querySelectorAll("[data-setting]")) {
      button.addEventListener("click", () => {
        const value = button.dataset.setting;
        if (value === mode) return;
        mode = value;
        render(mount, data, overall, rows, format, signed);
        mount.querySelector(`[data-setting="${value}"]`).focus({ preventScroll: true });
      });
    }
    const buttons = Array.from(mount.querySelectorAll("[data-choice]"));
    const marks = mount.querySelectorAll("[data-axis]");
    function select(index) {
      selectedCategory[mode] = data[index].id;
      for (const button of buttons)
        button.setAttribute("aria-pressed", String(Number(button.dataset.choice) === index));
      for (const mark of marks) mark.classList.toggle("bm-axis-active", Number(mark.dataset.axis) === index);
    }
    for (const button of buttons) {
      const index = Number(button.dataset.choice);
      button.addEventListener("click", () => select(index));
      button.addEventListener("pointerenter", (event) => {
        if (event.pointerType === "mouse") select(index);
      });
    }
    for (const mark of marks) {
      mark.addEventListener("click", () => select(Number(mark.dataset.axis)));
      mark.addEventListener("pointerenter", (event) => {
        if (event.pointerType === "mouse") select(Number(mark.dataset.axis));
      });
    }
    select(Math.max(0, data.findIndex(({ id }) => id === selectedCategory[mode])));

    if (!revealed && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      mount.classList.add("bm-chart-waiting");
      observer = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        revealed = true;
        mount.classList.remove("bm-chart-waiting");
        observer.disconnect();
      }, { threshold: 0.16 });
      observer.observe(mount);
    }
  }

  window.renderBenchmarkChart = render;
})();
