# Economy Playground

[Open the calculator](https://economy-playground.pages.dev/play/) · [Interactive lessons](https://economy-playground.pages.dev/guides/) · [Documentation](https://economy-playground.pages.dev/docs/)

For multiple currencies and simulated player profiles, see [Economy Lab, the Roblox Studio economy simulator and balance advisor](https://economy-playground.pages.dev/lab/). This separate paid plugin by jakefiv5 is available on the [Creator Store](https://create.roblox.com/store/asset/82652118695020/Economy-Lab-Economy-Simulator-Balance-Advisor).

**How long does the next upgrade take?** Tune a single upgrade path, compare it with a pinned version and play the result in a browser. Six lessons include ready-to-edit JSON examples. No registration, tracking scripts or runtime packages.

![Desktop planner with level-by-level chart](public/desktop.png)

## Start locally

Use Node 24 and npm. Run `npm ci --ignore-scripts`, then `npm test`. Serve only the generated directory with `python -m http.server 4173 --bind 127.0.0.1 --directory dist`. Visit [the planner](http://127.0.0.1:4173/play/). HTTPS or localhost enables caching after the first load.

## A reproducible experiment

1. Load Lunar foundry, set the baseline and change the first price from 40 to 80.
2. Compare the time to level 12. It doubles from 219.55 to 439.09 seconds because the first price scales every exponential cost.
3. Restore the baseline and change the target to two levels. Start the clock, buy twice and rebirth. The initial rate rises from four to six.
4. Copy a link to preserve both models, or export the current one. The link contains readable numbers. Keep sensitive inputs out of shared examples.

[Mobile preview](public/mobile.png) · [Contribution guide](CONTRIBUTING.md) · [Rights](NOTICE.md)

## Model and boundaries

At level n the next price is P + nD or P × rⁿ. Effective income is (base + n × gain) × multiplier × activity fraction × (1 + resets × bonus fraction). The curve sums price divided by rate for each level. It assumes continuous earnings and instant purchases. Tapping adds income in the game only. Fractional coins use JavaScript numbers. Settings persist locally, game progress does not. Use a short horizon of 2–40 levels. See src/model.ts for ranges.

The separate paid Economy Lab plugin is optional. Its Studio projects, discovery and simulation workflows are outside this repository. Playground JSON is a standalone format.

## Project map

- src/model.ts contains pure calculations. src/app.ts renders the SVG, handles controls and runs the game.
- build.mjs creates static routes, example downloads, search metadata and an offline cache. guides.mjs holds lessons.
- npm test checks mathematics and the built site. For Pages settings see [deployment](DEPLOY.md).

