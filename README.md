# Grab Bag

A phone prototype of a push-your-luck, bag-building battler. Working title.

The whole game is `index.html`. Open it in a browser and play: no build step, no dependencies.

## How it plays

- You have one bag of chips. **Draw** pulls one out. **Stop** ends your turn.
- A chip's colour says where it goes and its number says how far it fills. Red fills your weapon, blue fills your armour.
- Black chips are bombs and fill the bust row. Go past the end of it (7) and you are stunned: no damage and no block this turn.
- When you stop, your weapon hits for the number in its last filled space, your armour blocks the same way, and then the enemy does what it said it would.
- The whole bag goes back in at the start of every turn.

A run is seven fights. After each fight you take 2 of 4 chips. You are offered a new weapon after the second fight and new armour after the fourth, and there is a rest stop before the last fight.

Gear is a track, and the shape of the track is the gear: a dagger pays double for its first four spaces and then runs out, a warhammer pays nothing until space 6.

Two alternative rules sit behind switches in the Rules sheet:

- **Discard pile.** Drawn chips stay out until the bag runs dry.
- **Keep one.** A bust lets you keep either your weapon or your armour.

## Changing it

`index.html` has three parts, in this order:

1. the styles
2. the rules engine, in `<script id="engine">`: no DOM, and the whole game state is one plain JSON object
3. the screen, in `<script id="screen">`: draws that state and plays out each turn

The numbers are tables at the top of the engine: `GEAR`, `ENEMIES`, `START_BAG`, `TIERS` (what is offered after a fight), `AFTER` (what follows each fight) and `CFG`.

## Checking the balance

```
node sim/sim.js              # bots play full runs on the engine inside index.html
node sim/sim.js --runs 1000  # more runs per row
node sim/sim.js --deep       # adds a slower look-ahead bot
```

The main bot stands in for a person with a simple rule: keep drawing while the chance that the next chip busts you is under a threshold. Win rates for the first version, 400 runs per cell:

| Stops at a bust chance of | Stun (default) | Keep one | Discard pile |
| --- | --- | --- | --- |
| 5% | 62% | 69% | 86% |
| 10% | 80% | 92% | 86% |
| 15% | 69% | 96% | 81% |
| 20% | 65% | 98% | 76% |
| 30% | 40% | 98% | 47% |

What that says:

- With the stun there is a sweet spot. Too careful loses and too greedy loses.
- With keep-one, more greed is always better. One piece of gear is usually irrelevant on a given turn, so a bust costs almost nothing.
- With the discard pile, a player who barely gambles wins most runs, because counting what is left in the bag replaces taking a risk.

A run is about 28 turns and 330 chips drawn. The same bot wins 26% of runs if it never swaps its starting sword and shield, and between 68% and 79% with any pair of found gear, so the swaps are upgrades. The dagger currently comes out a little ahead of the warhammer.

## Testing the page

```
npm i --no-save playwright && npx playwright install chromium
node test/play.js
```

This taps through full runs in a headless browser and checks every number on screen against the engine.
