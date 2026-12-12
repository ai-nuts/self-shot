(() => {
  "use strict";
  const root = document.querySelector("#results");
  const { pick, task } = window.siteCopy;
  const { rows, categories, model, effort, overall } = snapshot;
  const display = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const format = (value) => Number.isFinite(value) ? display.format(value) : "—";
  const signed = (value) => (value > 0 ? "+" : value < 0 ? "−" : "") + format(Math.abs(value));
  const categoryNames = {
    generalization: ["Generalization", "泛化"],
    memory: ["Memory", "记忆"],
    precision: ["Precision", "精细操作"],
    "long-horizon": ["Long-Horizon", "长程操作"],
    open: ["Open", "Open"],
  };
  const name = (id) => pick(...categoryNames[id]);

  function openRows(data) {
    return data.map(({ task: id, label, base, ours, successRates }) =>
      `<tr class="bm-means" data-task="${id}">
        <th scope="row">${task(id, label)}</th><td>${format(base)}<small>${successRates.base}%</small></td><td>${format(ours)}<small>${successRates.ours}%</small></td>
        <td>${signed(ours - base)}</td>
      </tr>`).join("");
  }

  let outcomeObserver;
  let outcomeVisible = false;

  function comparisonMetric(label, delta, unit, base, ours, suffix = "") {
    return `<div class="bm-metric">
      <h3>${label}</h3>
      <strong>${signed(delta)} <span>${unit}</span></strong>
      ${[["Self-Shot", ours], ["RoboICL", base]].map(([method, value]) =>
        `<div class="bm-comparison">
          <span>${method}</span>
          <span class="bm-track" aria-hidden="true"><i style="width:${value}%"></i></span>
          <b>${format(value)}${suffix}</b>
        </div>`).join("")}
    </div>`;
  }

  function revealOutcome() {
    outcomeObserver?.disconnect();
    if (outcomeVisible || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const outcome = root.querySelector(".bm-outcome-values");
    outcome.classList.add("bm-outcome-waiting");
    outcomeObserver = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      outcome.classList.remove("bm-outcome-waiting");
      outcomeVisible = true;
      outcomeObserver.disconnect();
    }, { threshold: 0.15 });
    outcomeObserver.observe(outcome);
  }

  function render() {
    const expanded = root.querySelector(".bm-details")?.open ?? (location.hash === "#bm-tasks");
    const open = rows.filter(({ category }) => category === "open");
    const openMean = categories.find(({ id }) => id === "open");
    const openRate = (key) => format(open.reduce((sum, row) => sum + row.successRates[key], 0) / open.length);
    const other = categories.filter(({ id }) => id !== "open");

    const rate = (key) => rows.reduce((sum, row) => sum + row.successRates[key], 0) / rows.length;
    const baseRate = rate("base"), selfRate = rate("ours");

    const headline = categories.every(({ gap }) => gap > 0)
      ? pick("Higher scores in every category", "五类任务的平均分均有提升")
      : pick("Performance without expert demonstrations", "无专家示范时的表现");

    root.innerHTML = `<div class="bm-outcome">
      <div class="bm-paper">
        <div class="bm-head">
          <h2>${headline}</h2>
          <p class="bm-lead"><span>RoboDojo · ${model} ${effort}</span> <span>${pick(`${rows.length} tasks · No expert demonstrations`, `${rows.length} 项任务 · 无专家示范`)}</span></p>
        </div>
        <div class="bm-outcome-values">
          ${comparisonMetric(pick("Mean progress score", "平均进度分"), overall.gap, pick("pts", "分"), overall.base, overall.ours)}
          ${comparisonMetric(pick("Success rate", "成功率"), selfRate - baseRate, pick("pp", "个百分点"), baseRate, selfRate, "%")}
        </div>
      </div>
    </div>
    <div class="bm-paper">
      <section class="bm-chart" id="bm-categories" aria-labelledby="bm-category-title"></section>
      <section class="bm-chart bm-episodes" id="bm-episodes" aria-labelledby="bm-episodes-title"></section>
      <section class="bm-open" id="bm-open" aria-labelledby="bm-open-title">
        <h3 id="bm-open-title">${pick("Open tasks", "Open 任务")}</h3>
        <p>${pick(`${open.length} tasks · 0-shot mean score / success rate.`, `${open.length} 项任务 · 0-shot 均分 / 成功率。`)}</p>
        <table class="bm-ledger">
          <caption class="bm-offscreen">${pick("Open tasks, 0-shot progress scores", "Open 任务 0-shot 进度分")}</caption>
          <colgroup><col class="bm-name-col"><col><col><col class="bm-diff-col"></colgroup>
          <thead><tr><th scope="col">${pick("Task", "任务")}</th>
            <th scope="col">RoboICL</th><th scope="col">Self-Shot</th>
            <th scope="col" aria-label="${pick("Self-Shot minus RoboICL", "Self-Shot 减 RoboICL")}">Δ</th>
          </tr></thead>
          <tbody>${openRows(open)}</tbody>
          <tfoot><tr><th scope="row">${pick("Mean", "均分")}</th><td>${format(openMean.base)}<small>${openRate("base")}%</small></td>
            <td>${format(openMean.ours)}<small>${openRate("ours")}%</small></td><td>${signed(openMean.gap)}</td></tr></tfoot>
        </table>
      </section>
      <details class="bm-details" id="bm-tasks"${expanded ? " open" : ""}>
        <summary>${pick(`Scores for the other ${rows.length - open.length} tasks`, `查看其他 ${rows.length - open.length} 项任务明细`)}</summary>
        <div class="bm-task-details"></div>
      </details>
    </div>`;
    revealOutcome();
    window.renderBenchmarkChart(root.querySelector("#bm-categories"),
      categories.map((row) => ({ ...row, name: name(row.id) })), overall, rows, format, signed);
    window.renderEpisodeProgress(root.querySelector("#bm-episodes"));
    window.renderBenchmarkTasks(root.querySelector(".bm-task-details"), rows, other, name, format);
  }

  render();
  window.addEventListener("site-language", render);
})();
