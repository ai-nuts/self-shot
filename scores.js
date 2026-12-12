const snapshot = {
  "at": "2026-12-09",
  "model": "GPT-6.2 Astra",
  "effort": "medium",
  "categories": [
    {
      "id": "generalization",
      "total": 12,
      "base": 35.48,
      "ours": 53.13,
      "gap": 17.65,
      "baseOne": 92.13,
      "oursOne": 90.63,
      "pairedOne": 2
    },
    {
      "id": "memory",
      "total": 6,
      "base": 44.42,
      "ours": 71.79,
      "gap": 27.38,
      "baseOne": 100.0,
      "oursOne": 100.0,
      "pairedOne": 1
    },
    {
      "id": "precision",
      "total": 8,
      "base": 25.81,
      "ours": 34.5,
      "gap": 8.69,
      "baseOne": 50.0,
      "oursOne": 55.0,
      "pairedOne": 1
    },
    {
      "id": "long-horizon",
      "total": 8,
      "base": 40.83,
      "ours": 48.72,
      "gap": 7.89,
      "baseOne": 56.5,
      "oursOne": 54.25,
      "pairedOne": 3
    },
    {
      "id": "open",
      "total": 8,
      "base": 61.63,
      "ours": 65.78,
      "gap": 4.16,
      "baseOne": null,
      "oursOne": null,
      "pairedOne": 0
    }
  ],
  "overall": {
    "base": 40.91,
    "ours": 53.82,
    "gap": 12.9,
    "baseOne": 71.96,
    "oursOne": 71.29,
    "pairedOne": 7
  },
  "rows": [
    {
      "category": "generalization",
      "task": "arrange_largest_number",
      "label": "数字排列",
      "base": 66.0,
      "ours": 93.25,
      "baseOne": 89.25,
      "oursOne": 86.25,
      "successRates": {
        "base": 50,
        "baseOne": 85,
        "ours": 90,
        "oursOne": 80
      }
    },
    {
      "category": "generalization",
      "task": "fold_clothes",
      "label": "折叠衣物",
      "base": 40.0,
      "ours": 64.0,
      "baseOne": 95.0,
      "oursOne": 95.0,
      "successRates": {
        "base": 35,
        "baseOne": 95,
        "ours": 60,
        "oursOne": 95
      }
    },
    {
      "category": "generalization",
      "task": "hang_mugs",
      "label": "悬挂马克杯",
      "base": 11.75,
      "ours": 16.0,
      "baseOne": 17.25,
      "oursOne": null,
      "successRates": {
        "base": 5,
        "baseOne": 0,
        "ours": 0
      }
    },
    {
      "category": "generalization",
      "task": "make_toast",
      "label": "制作吐司",
      "base": 1.25,
      "ours": 15.0,
      "baseOne": 35.0,
      "oursOne": null,
      "successRates": {
        "base": 0,
        "baseOne": 25,
        "ours": 0
      }
    },
    {
      "category": "generalization",
      "task": "pack_objects_into_box",
      "label": "物品装箱",
      "base": 13.75,
      "ours": 49.5,
      "baseOne": 18.75,
      "oursOne": null,
      "successRates": {
        "base": 0,
        "baseOne": 5,
        "ours": 30
      }
    },
    {
      "category": "generalization",
      "task": "pour_liquid_into_cup",
      "label": "倒液体入杯",
      "base": 0.0,
      "ours": 55.0,
      "baseOne": 20.0,
      "oursOne": null,
      "successRates": {
        "base": 0,
        "baseOne": 20,
        "ours": 55
      }
    },
    {
      "category": "generalization",
      "task": "push_T",
      "label": "推动T形块",
      "base": 75.0,
      "ours": 100.0,
      "baseOne": 60.0,
      "oursOne": null,
      "successRates": {
        "base": 75,
        "baseOne": 60,
        "ours": 100
      }
    },
    {
      "category": "generalization",
      "task": "sort_nesting_dolls_by_size",
      "label": "按大小排列套娃",
      "base": 15.0,
      "ours": 15.0,
      "baseOne": 45.0,
      "oursOne": null,
      "successRates": {
        "base": 15,
        "baseOne": 45,
        "ours": 15
      }
    },
    {
      "category": "generalization",
      "task": "stack_blocks",
      "label": "堆叠积木",
      "base": 87.25,
      "ours": 91.5,
      "baseOne": 100.0,
      "oursOne": null,
      "successRates": {
        "base": 85,
        "baseOne": 100,
        "ours": 90
      }
    },
    {
      "category": "generalization",
      "task": "stack_bowls",
      "label": "叠碗",
      "base": 73.75,
      "ours": 70.25,
      "baseOne": 87.25,
      "oursOne": null,
      "successRates": {
        "base": 70,
        "baseOne": 85,
        "ours": 65
      }
    },
    {
      "category": "generalization",
      "task": "store_laptop_and_headphones",
      "label": "收纳电脑和耳机",
      "base": 7.0,
      "ours": 8.0,
      "baseOne": 17.0,
      "oursOne": null,
      "successRates": {
        "base": 0,
        "baseOne": 5,
        "ours": 0
      }
    },
    {
      "category": "generalization",
      "task": "sweep_blocks",
      "label": "清扫积木",
      "base": 35.0,
      "ours": 60.0,
      "baseOne": 35.0,
      "oursOne": null,
      "successRates": {
        "base": 35,
        "baseOne": 35,
        "ours": 60
      }
    },
    {
      "category": "memory",
      "task": "cover_blocks",
      "label": "盖住积木",
      "base": 67.0,
      "ours": 95.75,
      "baseOne": 100.0,
      "oursOne": null,
      "successRates": {
        "base": 65,
        "baseOne": 100,
        "ours": 95
      }
    },
    {
      "category": "memory",
      "task": "imitate_sorting_sequence",
      "label": "模仿分类顺序",
      "base": 89.5,
      "ours": 100.0,
      "baseOne": 100.0,
      "oursOne": 100.0,
      "successRates": {
        "base": 85,
        "baseOne": 100,
        "ours": 100,
        "oursOne": 100
      }
    },
    {
      "category": "memory",
      "task": "match_and_pick_from_conveyor",
      "label": "传送带匹配抓取",
      "base": 75.0,
      "ours": 100.0,
      "baseOne": 95.0,
      "oursOne": null,
      "successRates": {
        "base": 75,
        "baseOne": 95,
        "ours": 100
      }
    },
    {
      "category": "memory",
      "task": "press_by_number",
      "label": "按数字按键",
      "base": 20.0,
      "ours": 50.0,
      "baseOne": 75.0,
      "oursOne": null,
      "successRates": {
        "base": 20,
        "baseOne": 75,
        "ours": 50
      }
    },
    {
      "category": "memory",
      "task": "swap_blocks",
      "label": "交换积木",
      "base": 0.0,
      "ours": 0.0,
      "baseOne": 0.0,
      "oursOne": null,
      "successRates": {
        "base": 0,
        "baseOne": 0,
        "ours": 0
      }
    },
    {
      "category": "memory",
      "task": "swap_T",
      "label": "交换T形块",
      "base": 15.0,
      "ours": 85.0,
      "baseOne": 55.0,
      "oursOne": null,
      "successRates": {
        "base": 15,
        "baseOne": 55,
        "ours": 85
      }
    },
    {
      "category": "precision",
      "task": "build_tower",
      "label": "搭塔",
      "base": 8.5,
      "ours": 10.5,
      "baseOne": 73.0,
      "oursOne": null,
      "successRates": {
        "base": 0,
        "baseOne": 70,
        "ours": 0
      }
    },
    {
      "category": "precision",
      "task": "deposit_coin",
      "label": "投币",
      "base": 32.0,
      "ours": 47.0,
      "baseOne": 86.0,
      "oursOne": null,
      "successRates": {
        "base": 15,
        "baseOne": 85,
        "ours": 35
      }
    },
    {
      "category": "precision",
      "task": "fasten_screws",
      "label": "拧螺丝",
      "base": 47.0,
      "ours": 56.5,
      "baseOne": 64.0,
      "oursOne": null,
      "successRates": {
        "base": 25,
        "baseOne": 40,
        "ours": 25
      }
    },
    {
      "category": "precision",
      "task": "insert_key",
      "label": "插钥匙",
      "base": 15.0,
      "ours": 15.0,
      "baseOne": 15.0,
      "oursOne": null,
      "successRates": {
        "base": 0,
        "baseOne": 0,
        "ours": 0
      }
    },
    {
      "category": "precision",
      "task": "insert_tubes",
      "label": "插管",
      "base": 14.0,
      "ours": 52.0,
      "baseOne": 90.0,
      "oursOne": null,
      "successRates": {
        "base": 5,
        "baseOne": 85,
        "ours": 35
      }
    },
    {
      "category": "precision",
      "task": "play_Xylophone",
      "label": "敲木琴",
      "base": 35.0,
      "ours": 5.0,
      "baseOne": 50.0,
      "oursOne": 55.0,
      "successRates": {
        "base": 35,
        "baseOne": 50,
        "ours": 5,
        "oursOne": 55
      }
    },
    {
      "category": "precision",
      "task": "plug_in_charger",
      "label": "插充电器",
      "base": 5.0,
      "ours": 30.0,
      "baseOne": 65.0,
      "oursOne": null,
      "successRates": {
        "base": 5,
        "baseOne": 65,
        "ours": 30
      }
    },
    {
      "category": "precision",
      "task": "pour_balls_into_vase",
      "label": "倒球入花瓶",
      "base": 50.0,
      "ours": 60.0,
      "baseOne": 20.0,
      "oursOne": null,
      "successRates": {
        "base": 50,
        "baseOne": 20,
        "ours": 60
      }
    },
    {
      "category": "long-horizon",
      "task": "classify_objects",
      "label": "物体分类",
      "base": 88.0,
      "ours": 91.0,
      "baseOne": 97.0,
      "oursOne": 94.0,
      "successRates": {
        "base": 80,
        "baseOne": 95,
        "ours": 85,
        "oursOne": 90
      }
    },
    {
      "category": "long-horizon",
      "task": "fill_egg_holder",
      "label": "鸡蛋装盒",
      "base": 10.3,
      "ours": 25.25,
      "baseOne": 12.0,
      "oursOne": null,
      "successRates": {
        "base": 0,
        "baseOne": 0,
        "ours": 5
      }
    },
    {
      "category": "long-horizon",
      "task": "fill_pen_holder",
      "label": "铅笔入筒",
      "base": 7.5,
      "ours": 35.25,
      "baseOne": 19.8,
      "oursOne": null,
      "successRates": {
        "base": 0,
        "baseOne": 0,
        "ours": 10
      }
    },
    {
      "category": "long-horizon",
      "task": "make_kong",
      "label": "制作KONG",
      "base": 0.0,
      "ours": 0.0,
      "baseOne": 10.0,
      "oursOne": 10.0,
      "successRates": {
        "base": 0,
        "baseOne": 10,
        "ours": 0,
        "oursOne": 10
      }
    },
    {
      "category": "long-horizon",
      "task": "organize_table",
      "label": "整理桌面",
      "base": 60.0,
      "ours": 57.5,
      "baseOne": 62.5,
      "oursOne": 58.75,
      "successRates": {
        "base": 5,
        "baseOne": 10,
        "ours": 5,
        "oursOne": 5
      }
    },
    {
      "category": "long-horizon",
      "task": "play_stacking_toy",
      "label": "玩堆叠玩具",
      "base": 20.0,
      "ours": 30.5,
      "baseOne": 29.5,
      "oursOne": null,
      "successRates": {
        "base": 0,
        "baseOne": 10,
        "ours": 5
      }
    },
    {
      "category": "long-horizon",
      "task": "play_tic_tac_toe",
      "label": "玩井字棋",
      "base": 67.8,
      "ours": 75.0,
      "baseOne": 100.0,
      "oursOne": null,
      "successRates": {
        "base": 0,
        "baseOne": 100,
        "ours": 0
      }
    },
    {
      "category": "long-horizon",
      "task": "put_bottles_into_dustbin",
      "label": "瓶子投放",
      "base": 73.0,
      "ours": 75.25,
      "baseOne": 80.5,
      "oursOne": null,
      "successRates": {
        "base": 55,
        "baseOne": 70,
        "ours": 60
      }
    },
    {
      "category": "open",
      "task": "align_blocks",
      "label": "对齐积木",
      "base": 95.0,
      "ours": 100.0,
      "baseOne": null,
      "oursOne": null,
      "successRates": {
        "base": 95,
        "ours": 100
      }
    },
    {
      "category": "open",
      "task": "classify_objects_by_language",
      "label": "按语言分类",
      "base": 78.5,
      "ours": 97.0,
      "baseOne": null,
      "oursOne": null,
      "successRates": {
        "base": 70,
        "ours": 95
      }
    },
    {
      "category": "open",
      "task": "general_pickup",
      "label": "通用抓取",
      "base": 95.0,
      "ours": 95.0,
      "baseOne": null,
      "oursOne": null,
      "successRates": {
        "base": 95,
        "ours": 95
      }
    },
    {
      "category": "open",
      "task": "pick_from_conveyor_by_image",
      "label": "按图从传送带抓取",
      "base": 50.0,
      "ours": 50.0,
      "baseOne": null,
      "oursOne": null,
      "successRates": {
        "base": 50,
        "ours": 50
      }
    },
    {
      "category": "open",
      "task": "pour_by_language",
      "label": "按语言倾倒",
      "base": 1.0,
      "ours": 3.0,
      "baseOne": null,
      "oursOne": null,
      "successRates": {
        "base": 0,
        "ours": 0
      }
    },
    {
      "category": "open",
      "task": "solve_equation",
      "label": "拼算式",
      "base": 85.0,
      "ours": 85.0,
      "baseOne": null,
      "oursOne": null,
      "successRates": {
        "base": 85,
        "ours": 85
      }
    },
    {
      "category": "open",
      "task": "stack_blocks_by_language",
      "label": "按语言堆叠",
      "base": 81.0,
      "ours": 95.0,
      "baseOne": null,
      "oursOne": null,
      "successRates": {
        "base": 80,
        "ours": 95
      }
    },
    {
      "category": "open",
      "task": "store_tools_in_toolbox",
      "label": "工具收纳",
      "base": 7.5,
      "ours": 1.25,
      "baseOne": null,
      "oursOne": null,
      "successRates": {
        "base": 0,
        "ours": 0
      }
    }
  ]
};
