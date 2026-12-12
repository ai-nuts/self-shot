window.pairedCases = [
  {
    "task": "pack_objects_into_box",
    "layout": 11,
    "label": "物品装箱",
    "ours": {
      "score": 50.0,
      "frames": 1301,
      "seconds": 52.04
    },
    "base": {
      "score": 25.0,
      "frames": 1301,
      "seconds": 52.04
    },
    "caption": [
      "RoboICL ends the run with an item still outside the box.",
      "RoboICL 结束时仍有一件物体留在箱外。"
    ]
  },
  {
    "task": "fold_clothes",
    "layout": 7,
    "label": "折叠衣物",
    "ours": {
      "score": 20.0,
      "frames": 501,
      "seconds": 20.04
    },
    "base": {
      "score": 0.0,
      "frames": 342,
      "seconds": 13.68
    },
    "caption": [
      "Both runs reposition the shirt. Self-Shot earns partial credit for the fold.",
      "两组都调整了衣物位置，Self-Shot 的折叠获得部分分数。"
    ]
  },
  {
    "task": "organize_table",
    "layout": 5,
    "label": "整理桌面",
    "ours": {
      "score": 100.0,
      "frames": 382,
      "seconds": 15.28
    },
    "base": {
      "score": 75.0,
      "frames": 1001,
      "seconds": 40.04
    },
    "caption": [
      "Self-Shot completes the scored placements. RoboICL receives partial credit.",
      "Self-Shot 完成全部计分摆放，RoboICL 获得部分分数。"
    ]
  },
  {
    "task": "arrange_largest_number",
    "layout": 4,
    "label": "数字排列",
    "ours": {
      "score": 40.0,
      "frames": 1051,
      "seconds": 42.04
    },
    "base": {
      "score": 25.0,
      "frames": 1051,
      "seconds": 42.04
    },
    "caption": [
      "Both runs place digits on the pads and receive partial credit.",
      "两组都把数字放上垫子，并各获部分分数。"
    ]
  }
];
