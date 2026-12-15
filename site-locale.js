"use strict";
(() => {
  const copy = {
  "paperLink": ["Paper on arXiv", "在 arXiv 上阅读论文"],
  "codeLink": ["Code on GitHub", "在 GitHub 上查看代码"],
  "watchVideo": ["Watch video", "观看英文短片"],
  "videoTitle": ["Self-Shot video in English", "Self-Shot 英文短片"],
  "videoLanguage": ["English", "英文版"],
  "playVideo": ["Play video", "播放短片"],
  "closeVideo": ["Close video", "关闭短片"],
  "moreResearch": ["More Research", "更多研究"],
  "authors": ["Authors", "作者"],
  "affiliations": ["Affiliations", "作者机构"],
  "logos": ["Author institutions", "作者所属机构"],
  "ntu": ["Nanyang Technological University", "南洋理工大学"],
  "msr": ["Microsoft Research", "微软研究院"],
  "nus": ["National University of Singapore", "新加坡国立大学"],
  "zju": ["Zhejiang University", "浙江大学"],
  "skip": [
    "Skip to the method",
    "跳到方法演示"
  ],
  "titleStart": ["In-Context Learning for ", "面向"],
  "titleSubject": ["Robot-Use Agents", "机器人操控智能体"],
  "titleEnd": ["", "的上下文学习"],
  "explore": ["Explore the method", "了解方法"],
  "motivationTitle": ["What if no one shows the robot how?", "没有人示范，机器人该怎么做？"],
  "motivationText": ["The goal is to make the largest number from four digits. The robot gets no example to follow.", "任务是把四个数字排成最大的数。机器人只能先自己试一次。"],
  "ideaTitle": ["A successful grasp becomes an example.", "把成功的抓放变成示范。"],
  "ideaText": ["Placing the 0 completes 8720. Self-Shot saves the images and actions from that grasp for the next attempt.", "最后一个 0 放到位，8720 就排好了。Self-Shot 把这次抓放的画面和动作留给下一轮参考。"],
  "acknowledgments": ["Acknowledgments", "致谢"],
  "ackCode": ["We built Self-Shot using code from", "Self-Shot 的实现复用了"],
  "ackEvaluation": ["and evaluated it on", "的部分代码，并在"],
  "ackThanks": [". We thank both teams for sharing their work.", " 上进行评测。感谢两个团队的开源贡献。"],
  "citation": ["Citation", "论文引用"],
  "copyBibtex": ["Copy BibTeX", "复制 BibTeX"],
  "copiedBibtex": ["Copied", "已复制"],
  "selectBibtex": ["Copy manually", "请手动复制"],
  "back": [
    "Back to top",
    "回到顶部"
  ],
  "wall": [
    "Successful Self-Shot runs from 18 different simulation tasks, including arranging digits, folding clothes, inserting tubes and packing a box.",
    "18 个不同仿真任务的 Self-Shot 成功回放，包括数字排列、叠衣服、插管和装箱。"
  ],
  "method": [
    "From a grasp to the next demonstration",
    "从抓放动作到下一轮示范"
  ],
  "story": [
    "Recorded digit-arranging trial, gripper paths and demonstration assembly",
    "数字排列的真实操作画面、夹爪轨迹和示范生成过程"
  ],
  "steps": [
    "Method steps",
    "方法步骤"
  ],
  "replay": [
    "Grasp replay",
    "抓放回放"
  ],
  "cases": [
    "Selected Self-Shot and RoboICL runs on the same layouts",
    "Self-Shot 与 RoboICL 同布局录像精选"
  ],
  "results": [
    "Benchmark results",
    "零样本实验结果"
  ],
  "language": [
    "Page language",
    "页面语言"
  ],
  "title": [
    "Self-Shot In-Context Learning for Robot-Use Agents",
    "Self-Shot：面向机器人操控智能体的上下文学习"
  ],
  "description": [
    "Self-Shot turns a robot’s own successful actions into demonstrations for its next attempt. Explore the recordings, method and evaluation.",
    "从机器人的操作录像中挑出有效动作，为下一轮生成示范。向下滚动观看 Self-Shot 的任务实录、方法与对照实验。"
  ]
};
  const taskNames = {
  "arrange_largest_number": "Arrange the largest number",
  "build_tower": "Build a tower",
  "classify_objects": "Sort objects",
  "classify_objects_by_language": "Sort by language",
  "cover_blocks": "Cover the blocks",
  "organize_table": "Organize the table",
  "pack_objects_into_box": "Pack the box",
  "press_by_number": "Press by number",
  "put_bottles_into_dustbin": "Bin the bottles",
  "stack_blocks_by_language": "Stack by language",
  "align_blocks": "Align blocks",
  "general_pickup": "General pickup",
  "pick_from_conveyor_by_image": "Pick from conveyor by image",
  "solve_equation": "Solve equation",
  "fold_clothes": "Fold clothes",
  "hang_mugs": "Hang mugs",
  "make_toast": "Make toast",
  "pour_liquid_into_cup": "Pour liquid into a cup",
  "push_T": "Push a T-block",
  "sort_nesting_dolls_by_size": "Sort nesting dolls by size",
  "stack_blocks": "Stack blocks",
  "stack_bowls": "Stack bowls",
  "store_laptop_and_headphones": "Store laptop and headphones",
  "sweep_blocks": "Sweep blocks",
  "imitate_sorting_sequence": "Imitate sorting sequence",
  "match_and_pick_from_conveyor": "Match and pick from conveyor",
  "swap_blocks": "Swap blocks",
  "swap_T": "Swap T-blocks",
  "deposit_coin": "Deposit a coin",
  "fasten_screws": "Fasten screws",
  "insert_key": "Insert a key",
  "insert_tubes": "Insert tubes",
  "play_Xylophone": "Play xylophone",
  "plug_in_charger": "Plug in a charger",
  "pour_balls_into_vase": "Pour balls into a vase",
  "fill_egg_holder": "Fill an egg holder",
  "fill_pen_holder": "Fill a pen holder",
  "make_kong": "Make KONG",
  "play_stacking_toy": "Play a stacking toy",
  "play_tic_tac_toe": "Play tic-tac-toe",
  "pour_by_language": "Pour by language",
  "store_tools_in_toolbox": "Store tools in a toolbox"
};
  const key = "self-shot-language";
  const query = new URL(location.href).searchParams.get("lang");
  let initial = query;
  if (initial !== "en" && initial !== "zh") {
    try {
      initial = localStorage.getItem(key);
    } catch (error) {
      console.debug("Language preference unavailable", error.name);
    }
  }
  const pick = (english, chinese) => window.siteLang === "zh" ? chinese : english;
  window.siteCopy = {
    pick,
    task: (id, chinese) => pick(taskNames[id], chinese),
  };
  function apply(lang) {
    window.siteLang = lang;
    document.documentElement.lang = lang === "en" ? "en" : "zh-CN";
    document.title = pick(...copy.title);
    document.querySelector('meta[name="description"]').content = pick(...copy.description);
    for (const element of document.querySelectorAll("[data-copy]"))
      element.textContent = pick(...copy[element.dataset.copy]);
    for (const element of document.querySelectorAll("[data-aria]"))
      element.setAttribute("aria-label", pick(...copy[element.dataset.aria]));
    for (const element of document.querySelectorAll("[data-alt]"))
      element.alt = pick(...copy[element.dataset.alt]);
    for (const button of document.querySelectorAll("[data-lang]"))
      button.setAttribute("aria-pressed", String(button.dataset.lang === lang));
    window.dispatchEvent(new Event("site-language"));
  }
  for (const button of document.querySelectorAll("[data-lang]")) {
    button.addEventListener("click", () => {
      const lang = button.dataset.lang;
      if (lang === window.siteLang) return;
      try {
        localStorage.setItem(key, lang);
      } catch (error) {
        console.debug("Language preference could not be saved", error.name);
      }
      const url = new URL(location.href);
      url.searchParams.set("lang", lang);
      history.replaceState(history.state, "", url);
      apply(lang);
    });
  }
  const copyButton = document.getElementById("copy-bibtex");
  const bibtex = document.getElementById("bibtex");
  let resetCopy;
  copyButton.hidden = false;
  copyButton.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(bibtex.textContent);
      copyButton.textContent = pick(...copy.copiedBibtex);
    } catch {
      window.getSelection()?.selectAllChildren(bibtex);
      copyButton.textContent = pick(...copy.selectBibtex);
    }
    clearTimeout(resetCopy);
    resetCopy = setTimeout(() => {
      copyButton.textContent = pick(...copy.copyBibtex);
    }, 2000);
  });
  apply(initial === "zh" ? "zh" : "en");
})();
