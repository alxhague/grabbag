# Grab Bag

A phone prototype of a push-your-luck, bag-building battler. Working title.

The whole game is `index.html`. Open it in a browser and play: no build step, no dependencies.

## How it plays

- You have one bag of chips. **Draw** pulls one out. **Stop** ends your turn.
- A chip's colour says where it goes and its number says how far it fills. Red fills your weapon, blue fills your armour.
- Black chips are bombs and fill the bust row. Go past the end of it and the turn is wasted: no damage and no block.
- When you stop, your weapon hits for the number in its last filled space, your armour blocks the same way, and then the enemy does what it said it would.
- The run saves itself after every chip, so you can leave at any point. **Pause**, then **Save and exit**, goes back to the start screen, where you can continue the run or start another in its place.

## A run

Thirteen stops in three acts. Nine of them are fights: each act has two ordinary fights and ends on a mini-boss, or on the boss in the last act.

| Stop | What happens |
| --- | --- |
| Fight | Win and you add chips to your bag. |
| Mini-boss | Win and you heal 6, open a chest and take one thing from it, then add chips. The chest holds a weapon, an armour and a charm, or spells and charms for the Wizard. |
| Fork | Once an act. Choose one of two stops drawn from the four below. |
| Camp | Rest (heal 12), defuse (your biggest bomb drops by 1) or sharpen (your two lowest chips go up by 1). There is always one before the boss. |
| Smith | One of two jobs on your gear: lengthen (two more spaces), hone (+1 on every space) or mark (add a diamond). For the Wizard: empower a spell (half again as strong) or quicken a long one (one slot fewer). |
| Peddler | Take one of three charms. |
| Gambler | Three chips out of your own bag. No bombs wins a charm. A bomb costs 5 health. |

## Three classes

| | Knight | Rogue | Wizard |
| --- | --- | --- | --- |
| Health | 40 | 36 | 30 |
| Bust row | 7 | 6 | 7 |
| Starts with | Sword and shield | Shiv and cloak | Firebolt, Frost ward, Spark |
| The bag | Refills every turn | Does not refill: drawn chips stay out until it is empty | Refills every turn |
| After a fight | Take 2 of 4 chips | Take 2 of 3, then sell one | Take 2 of 4 (one may be a spell) |
| A bust | Wastes the turn | Wastes the turn | Burns you for 6, but spells already cast still count |
| Knack | | +1 damage for every bomb in the bust row | Spells in place of gear |

**The Wizard's spellbook.** Mana chips come in fire, frost and lightning. Each point fills a slot of its element in the spell closest to finished, and a full spell casts on the spot. A cast spell then waits. When every spell in the book has been cast, the whole book turns over and they can all be cast again. Mana with no open slot is kept as spare and pours in when the book turns; spare mana is lost at the end of the turn. A bigger book hits harder each time round but takes more mana to turn, so the spell offers show what one turn of the book would cost against what the bag holds, and a spell the bag could not pay for is never offered.

## Gear

Gear is a track plus one rule. A diamond is a space you can stop on exactly.

| Weapon | Track | Rule |
| --- | --- | --- |
| Sword | 1 to 12 | None. The Knight's starter. |
| Shiv | 1 to 9 | None. The Rogue's starter. |
| Dagger | 2 4 6 8 9 10 11 12 | Double for the first four spaces. |
| Warhammer | 0 0 0 0 7 8 10 12 14 16 18 | Nothing until space 5. |
| Rapier | 1 to 10, diamonds on 3, 6, 9 | Stop on a diamond to hit twice. |
| Flail | 1 to 12 | Every bomb you draw also fills it by 1. |
| Chain whip | 1 to 10 | Starts each turn with half of last turn's fill. |
| Flamebrand | 1 to 11 | Always on fire. |
| Leech blade | 1 to 10 | Heals 1 for every 5 damage it deals. |

| Armour | Track | Rule |
| --- | --- | --- |
| Shield | 1 to 12 | None. The Knight's starter. |
| Cloak | 1 2 3 4 4 5 5 6, diamonds on 4, 8 | Stop on a diamond to dodge the whole attack. The Rogue's starter. |
| Buckler | 2 4 6 8 9 10 11 12 | Double for the first four spaces. |
| Plate | 0 0 0 6 8 10 12 14 16 18 20 | Nothing until space 4. |
| Spiked shield | 1 to 10 | Block you don't need hits back, up to 6. |
| Tower shield | 1 to 12 | Half your spare block stays for next turn. |
| Padded coat | 1 to 9 | Your bust row is 1 longer. |
| Lightning rod | 1 to 8 | Your first bomb each turn lands here instead. |
| Glacier shield | 2 to 11 | Always frosted. |

**Elements.** Some chips carry fire, frost or lightning. The gear a chip lands in takes on its element for the rest of the turn, and the next elemental chip replaces it.

| | On a weapon | On armour |
| --- | --- | --- |
| Fire | Half again as much damage | Half its block also burns the attacker |
| Frost | Half its damage also blocks | Half again as much block |
| Lightning | +1 damage for every chip in it | +1 block for every chip in it |

Two charms turn that into combos: the Alloy ring lets gear hold two elements at once, and the Prism pays 8 damage and 8 block for drawing all three in one turn.

**Charms** last the whole run: Flask, Lucky coin, Whetstone, Fuse cutter, Hourglass, Heart locket, Spyglass, Alloy ring, Prism, Riposte ring, Deep pockets, Shrapnel. What each does is in the `CHARMS` table. The Wizard is not offered the Alloy ring or the Prism.

## Changing it

`index.html` has three parts, in this order:

1. the styles
2. the rules engine, in `<script id="engine">`: no DOM, and the whole game state is one plain JSON object
3. the screen, in `<script id="screen">`: draws that state and plays out each turn

The numbers are tables at the top of the engine: `ELEMENTS`, `GEAR`, `CHARMS`, `SPELLS`, `POWERS`, `CLASSES`, `ENEMIES`, `ACTS`, `PATH` (the thirteen stops), `TIERS` and `MANA` (what is offered after a fight, by act) and `CFG`.

## Checking the balance

```
node sim/sim.js                    # bots play full runs on the engine inside index.html
node sim/sim.js --runs 1000        # more runs per row
node sim/sim.js --class wizard     # one class
node sim/sim.js --items rogue      # how strong each piece of gear, spell and charm is for a class
node sim/sim.js --items rogue --stop 0.15   # the same, with the bot stopping at a 15% bust chance
```

The bot stands in for a person with one rule: keep drawing while the chance that the next chip busts you is under a threshold. It also knows to stop on a diamond, and it only learns a spell its bag can pay for. Win rates, 300 runs per cell:

| Stops at a bust chance of | Knight | Rogue | Wizard |
| --- | --- | --- | --- |
| 5% | 75% | 59% | 75% |
| 10% | 78% | 67% | 77% |
| 15% | 62% | 72% | 73% |
| 20% | 56% | 66% | 67% |
| 30% | 25% | 45% | 47% |

What that says:

- Each class has a sweet spot. Too careful loses and too greedy loses.
- The Rogue's sits further out than the Knight's, because bombs in the bust row are damage for the Rogue.
- The Wizard forgives greed the most, because a bust costs health and not the turn.
- A Knight or Rogue run is about 34 turns. A Wizard run is about 22, because spells land as they are drawn: its fights in the last act last about two turns, where the Knight's last four to six.

Starting a run already holding one extra thing, and leaving the chests shut (300 runs each; the bot stops at 10% for the Knight and Wizard and 15% for the Rogue):

- **Knight** wins 62% with the starting kit, 77% to 91% with any found weapon and 80% to 87% with any found armour. Charms run from 62% (Prism, which this bot never builds around) to 89% (Flask).
- **Rogue** wins 54% with the starting kit and 81% to 92% with any found weapon. Found armour runs from 52% to 66%: the cloak's dodge is worth about as much as any of them, so swapping it is a real choice.
- **Wizard** wins 70% with the starting book. Most small spells learned at the very start lift that to between 76% and 88%. Dispel (63%) and the big spells, learned before the bag can turn the book, lower it (Fireball 61%, Meteor 50%, Ice wall 44%), which is why the offers show the sums.

Known soft spots: enough Douse chips can make a bag that never busts, and lightning on a full track is worth a lot when most of the bag gets drawn.

## Testing the page

```
npm i --no-save playwright && npx playwright install chromium
node test/play.js
```

This taps through full runs with each class in a headless browser and checks what is on screen against the engine after every tap.
