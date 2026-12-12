(() => {
  "use strict";

  const { pick, task } = window.siteCopy;
  const settings = {
    zero: { label: "0-shot", methods: ["base", "ours"] },
    one: { label: "1-shot", methods: ["baseOne", "ours", "oursOne"] },
  };
  let setting = "zero";

  function render(mount, rows, categories, name, format) {
    const { label, methods } = settings[setting];
    const header = methods.map((key, index) => {
      const method = index === 0 ? "RoboICL" : "Self-Shot";
      const warmup = key === "ours" ? "0-shot" : "1-shot";
      const shots = index === 0 ? label : pick(
        `<span>Warm up</span> from <span>${warmup}</span>`,
        `<span>从 ${warmup}</span> 起步`,
      );
      return `<th scope="col" data-method="${key}">${method} <span>${shots}</span></th>`;
    }).join("");

    function cell(key, score, rate, mean = false) {
      const sr = Number.isFinite(rate) ? `${mean ? format(rate) : rate}%` : "—";
      return `<td data-method="${key}"><b>${format(score)}</b><small>${sr}</small></td>`;
    }

    function taskRow(row) {
      const id = row.task;
      const title = task(id, row.label);
      const values = methods.map((key) => cell(key, row[key], row.successRates[key])).join("");
      return `<tr class="bm-task-means" data-task="${id}">
        <th scope="row">${title}</th>${values}
      </tr>`;
    }

    function pairedRows(group, keys) {
      return group.filter((row) => keys.every((key) =>
        Number.isFinite(row[key]) && Number.isFinite(row.successRates[key])));
    }

    function meanRow(paired, total, keys, title) {
      const count = paired.length;
      const cells = methods.map((key) => {
        if (!count || !keys.includes(key)) return cell(key, null, null);
        const score = paired.reduce((sum, row) => sum + row[key], 0) / count;
        const rate = paired.reduce((sum, row) => sum + row.successRates[key], 0) / count;
        return cell(key, score, rate, true);
      }).join("");
      return `<tr><th scope="row">${title}
        <small>${pick(`${count}/${total} tasks`, `${count}/${total} 项任务`)}</small></th>${cells}</tr>`;
    }

    function categoryMean(group) {
      // The partial 1-shot warm-up must not restrict the full comparison.
      const primary = methods.slice(0, 2);
      const paired = pairedRows(group, primary);
      const complete = pairedRows(paired, methods);
      const mean = pick("Mean", "平均");
      if (paired.length === complete.length) return meanRow(paired, group.length, methods, mean);
      return meanRow(paired, group.length, primary, mean) +
        meanRow(complete, group.length, methods, pick("Subset mean", "共同子集均值"));
    }

    mount.innerHTML = `
      <div class="bm-task-toolbar">
        <p>${setting === "one" ? pick(
          "The subset mean covers tasks with results for all three settings.",
          "共同子集均值只统计三种设置都有完整成绩的任务。",
        ) : pick(
          "SR comes from simulator outcomes or the reported task summary.",
          "成功率（SR）来自模拟器记录或实验汇总表。",
        )}</p>
        <div class="bm-task-baseline">
          <span id="bm-task-baseline">${pick("RoboICL baseline", "RoboICL 对照")}</span>
          <div class="bm-episode-controls" role="group" aria-labelledby="bm-task-baseline">
            ${Object.entries(settings).map(([key, { label }]) =>
              `<button type="button" data-task-setting="${key}" aria-pressed="${key === setting}">${label}</button>`).join("")}
          </div>
        </div>
      </div>
      ${categories.map(({ id, total }) => {
        const group = rows.filter(({ category }) => category === id);
        return `
        <section>
          <h4>${name(id)} <span>${total}</span></h4>
          <table class="bm-task-table" data-baseline="${setting}">
            <caption class="bm-offscreen">${name(id)} · ${pick("Mean score and success rate", "均分与成功率")}</caption>
            <thead><tr><th scope="col">${pick("Task", "任务")}<small>${pick("Mean score / success rate", "均分 / 成功率")}</small></th>
              ${header}
            </tr></thead>
            <tbody>${group.map(taskRow).join("")}</tbody>
            <tfoot>${categoryMean(group)}</tfoot>
          </table>
        </section>`;
      }).join("")}`;

    for (const button of mount.querySelectorAll("[data-task-setting]")) {
      button.addEventListener("click", () => {
        const value = button.dataset.taskSetting;
        if (value === setting) return;
        setting = value;
        render(mount, rows, categories, name, format);
        mount.querySelector(`[data-task-setting="${value}"]`).focus({ preventScroll: true });
      });
    }
  }

  window.renderBenchmarkTasks = render;
})();
