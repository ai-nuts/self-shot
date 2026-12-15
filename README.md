# Self-Shot In-Context Learning for Robot-Use Agents

[Visit the project website](https://ai-nuts.github.io/self-shot/) · [▶ Watch the English video (0:38)](https://ai-nuts.github.io/self-shot/#video)

[![Watch the English video about Self-Shot](media/self-shot-en-cover.jpg)](https://ai-nuts.github.io/self-shot/#video)

The interactive project page shows how a robot can reuse successful actions from a previous attempt as demonstrations for the next one. It includes recorded grasps, side-by-side replays and RoboDojo results. The page opens in English and also supports Chinese.

## Preview locally

With Git and Python 3 installed, run these commands in the directory where you want to keep the checkout.

```sh
git clone https://github.com/ai-nuts/self-shot.git
cd self-shot
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [the local preview](http://127.0.0.1:8000/) in a browser. Press Ctrl+C to stop the server. The recordings load over HTTP, so opening `index.html` directly from disk can prevent playback.

## Site files

- `index.html`, the stylesheets and the scripts at the repository root serve the page without a build step.
- `brand/` and `media/` contain the artwork, fonts, simulation footage and replay data. Keep their relative paths intact.
- `scores.js` supplies task scores and success rates. `episode-progress-data.js` supplies the episode curves. The task tables distinguish results for all paired tasks from the subset with both Self-Shot warm-up settings.

This repository contains the project website only. It does not include experiment logs or agent credentials.
