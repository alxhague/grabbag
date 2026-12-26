# Grab Bag

A phone prototype of a push-your-luck, bag-building battler. Working title.

The whole game is `index.html`. Open it in a browser and play: no build step, no dependencies.

## How it plays

- You have one bag of chips. **Draw** pulls one out. **Stop** ends your turn.
- A chip's colour says where it goes and its number says how far it fills. Red fills your weapon, blue fills your armour.
- Black chips are bombs and fill the bust row. Go past the end of it and the turn is wasted: no damage and no block.
- When you stop, your weapon hits for the number in its last filled space, your armour blocks the same way, and then the enemy does what it said it would.
- A track never runs out. Fill it and it starts another lap, with every space worth 1 more than the one before.
- Hold **Draw** to keep drawing while nothing left in the bag could bust you. It lets go when there is something to decide: a chip that could bust you, a diamond you are standing on, a closer, or a killing blow.
- The run saves itself after every chip, so you can leave at any point. **Pause**, then **Save and exit**, goes back to the start screen, where you can continue the run or start another in its place.

## A run

Thirteen stops in three acts. Nine of them are fights: each act has two ordinary fights and ends on a mini-boss, or on the boss in the last act.

| Stop | What happens |
| --- | --- |
| Fight | Win and you add chips to your bag. |
| Mini-boss | Win and you heal 6, open a chest and take one thing from it, then add chips. The chest holds a weapon, an armour and a charm, or spells and charms for the Wizard. |
| Fork | Once an act. Choose one of two stops drawn from the four below. |
| Camp | Rest (heal 12), defuse (your biggest bomb drops by 1) or sharpen (your two lowest chips go up by 1). There is always one before the boss. |
| Smith | One of two jobs on your gear: hone (+1 on every space) or mark (add a diamond). For the Wizard: empower a spell (half again as strong) or quicken a long one (one slot fewer). |
| Peddler | Take one of three charms. |
| Gambler | Three chips out of your own bag. No bombs wins a charm. A bomb costs 5 health. |

## Three classes

| | Knight | Rogue | Wizard |
| --- | --- | --- | --- |
| Health | 46 | 30 | 34 |
| Bust row | 7 | 6 | 7 |
| Starts with | Sword and shield | Shiv and cloak | Firebolt, Frost ward, Spark |
| The bag | Refills every turn | Does not refill: drawn chips stay out until it is empty | Refills every turn |
| After a fight | Take 2 of 4 chips | Take 2 of 3, then sell one | Take 2 of 4 (one may be a spell) |
| A bust | Wastes the turn | Wastes the turn | Burns you for 6, but spells already cast still count |
| Knack | | +2 damage for every bomb in the bust row | Spells in place of gear |

**The Wizard's spellbook.** Mana chips come in fire, frost and lightning. Each point fills a slot of its element in the spell closest to finished, and a full spell casts on the spot. A cast spell then waits. When every spell in the book has been cast, the whole book turns over and they can all be cast again. Mana with no open slot is kept as spare and pours in when the book turns; spare mana is lost at the end of the turn. A bigger book hits harder each time round but takes more mana to turn, so the spell offers show what one turn of the book would cost against what the bag holds, and a spell the bag could not pay for is never offered.

## Gear

Gear is a track plus one rule. Every track is twelve spaces, apart from the cloak's eight. A diamond is a space you can stop on exactly.

A track never runs out: past its last space it starts another lap, and each space from there on is worth 1 more than the one before, so a sword that has gone round once reads 13, 14, 15. Diamonds are on the first lap only.

| Weapon | Track | Rule |
| --- | --- | --- |
| Sword | 1 to 12 | None. The Knight's starter. |
| Shiv | 1 to 12 | None. The Rogue's starter. |
| Dagger | 2 4 6 8 9 10 11 12 13 14 15 16 | Double for the first four spaces. |
| Warhammer | 0 0 0 0 7 8 10 12 14 16 18 20 | Nothing until space 5. |
| Rapier | 1 to 12, diamonds on 4, 8, 12 | Stop on a diamond to hit twice. |
| Flail | 1 to 12 | Every bomb you draw also fills it by 1. |
| Chain whip | 1 to 12 | Starts each turn with half of last turn's fill, up to 6. |
| Flamebrand | 1 to 12 | Always on fire, unless another element lands on it. |
| Leech blade | 1 to 12 | Heals 1 for every 5 damage it deals. |

| Armour | Track | Rule |
| --- | --- | --- |
| Shield | 1 to 12 | None. The Knight's starter. |
| Cloak | 1 2 3 4 4 5 5 6, diamonds on 4, 8 | Stop on a diamond to dodge the whole attack. The Rogue's starter. |
| Buckler | 2 4 6 8 9 10 11 12 13 14 15 16 | Double for the first four spaces. |
| Plate | 0 0 0 6 8 10 12 14 16 18 20 22 | Nothing until space 4. |
| Spiked shield | 1 to 12 | Block you don't need hits back, up to 6. |
| Tower shield | 1 to 12 | Half your spare block stays for next turn. |
| Padded coat | 1 to 12 | Your bust row is 1 longer. |
| Lightning rod | 1 to 12 | Each turn, the first bomb worth 1 lands here instead. |
| Glacier shield | 2 to 13 | Always frosted, unless another element lands on it. |

**Elements.** Some chips carry fire, frost or lightning. The gear a chip lands in takes on its element for the rest of the turn, and the next elemental chip replaces it.

| | On a weapon | On armour |
| --- | --- | --- |
| Fire | Half again as much damage | Half its block also burns the attacker |
| Frost | Half its damage also blocks | Half again as much block |
| Lightning | +1 damage for every chip in it | +1 block for every chip in it |

Two charms turn that into combos: the Alloy ring lets gear hold two elements at once, and the Prism pays 8 damage and 8 block for drawing all three in one turn.

**Charms** last the whole run: Flask, Lucky coin, Whetstone, Fuse cutter, Hourglass, Heart locket, Spyglass, Alloy ring, Prism, Riposte ring, Deep pockets, Shrapnel. What each does is in the `CHARMS` table. The Wizard is not offered the Alloy ring or the Prism, and the Rogue is not offered Deep pockets.

## Changing it

`index.html` has three parts, in this order:

1. the styles
2. the rules engine, in `<script id="engine">`: no DOM, and the whole game state is one plain JSON object
3. the screen, in `<script id="screen">`: draws that state and plays out each turn

The numbers are tables at the top of the engine: `ELEMENTS`, `GEAR`, `CHARMS`, `SPELLS`, `POWERS`, `CLASSES`, `ENEMIES`, `ACTS`, `PATH` (the thirteen stops), `TIERS` and `MANA` (what is offered after a fight, by act) and `CFG`.

## Checking the balance

```
node sim/sim.js                    # stand-in players play full runs on the engine inside index.html
node sim/sim.js --runs 1000        # more runs per row
node sim/sim.js --class wizard     # one class
node sim/sim.js --items rogue      # how strong each piece of gear, spell and charm is for a class
node sim/sim.js --taps             # where a turn's draws go
```

Three kinds of player stand in for a person:

- **Never risks** draws only while no chip left in the bag could bust.
- **Judges** takes a risky chip when what a good chip would add outweighs what a bust would throw away. Its boldness is a number: 1 is even-handed, 2 leans in, 0.5 hangs back.
- **Flat** keeps drawing while the chance of a bust is under 10%, whatever is at stake.

All of them stop on a killing blow, and the judging player holds a diamond that is worth more than another chip. Win rates, 400 runs per cell:

| Player | Knight | Rogue | Wizard |
| --- | --- | --- | --- |
| Never risks | 43% | 44% | 56% |
| Judges, 0.5 | 60% | 55% | 77% |
| Judges, 1 | 74% | 66% | 64% |
| Judges, 2 | 73% | 71% | 41% |
| Judges, 4 | 51% | 68% | 27% |
| Flat 10% | 46% | 46% | 71% |

What that says:

- Never risking a bust loses more runs than it wins for the Knight and the Rogue. Judged risk is worth between 21 and 31 points of win rate, depending on the class.
- Each class has its own best nerve. The Wizard does best hanging back, because a bust costs health it cannot spare. The Knight does best even-handed. The Rogue does best leaning in, because bombs in the bust row are damage.
- What is at stake matters more than the odds. For the Knight and the Rogue, the flat player does little better than never risking at all.
- A Knight run is about 36 turns, a Rogue run about 34 and a Wizard run about 26.

Starting a run already holding one extra thing, and leaving the chests shut (300 runs each; the judging player at 2 for the Knight and Rogue and 0.5 for the Wizard):

- **Knight** wins 43% with the starting kit, 61% to 82% with any found weapon and 71% to 88% with any found armour. Charms run from 53% (Heart locket, Prism) to 85% (Deep pockets).
- **Rogue** wins 55% with the starting kit and 71% to 90% with any found weapon but the Rapier. The Rapier's 46% is this player holding its diamonds badly, not the weapon: for a Rogue, stopping early means more turns for each trip through the bag. A player that never holds a diamond wins 47% with the Rapier against 33% with the shiv (600 runs each). Found armour runs from 43% (Spiked shield) to 72% (Padded coat): the cloak's dodge is worth more than some of them, so swapping it is a real choice. Charms run from 59% to 75%.
- **Wizard** wins 62% with the starting book. Most spells learned at the very start lift that to between 64% and 80%. Ice wall (57%) lowers it, because a bigger book takes longer to turn, which is why the offers show the sums. Charms run from 69% to 88%.

Known soft spots, from `--taps` (the judging player; the Knight and Rogue at 2, the Wizard at 0.5):

- Most draws carry no risk. A Knight draws 13 chips a turn in the first act and 20 in the last, and fewer than 2 of them are drawn while anything left in the bag could bust. Half of the Knight's turns in the first act, and two in three in the last, have no risky chip at all. For the Rogue it is three turns in four.
- About one turn in four is the killing blow, and it ends the moment the enemy is dead. Nothing pays for going further.
- The enemy is not attacking on about four turns in ten, and the Knight draws five to eight blue chips on each of those turns. They do nothing unless the armour has a use for spare block: the Tower shield keeps half of it, the Spiked shield turns up to 6 into damage, and fire on armour burns.
- Lightning adds 1 for every chip in the gear, which is a lot in the last act, when a turn draws about twenty chips.

## Testing the page

```
npm i --no-save playwright && npx playwright install chromium
node test/play.js
```

This taps through full runs with each class in a headless browser and checks what is on screen against the engine after every tap. It also leaves a run and comes back to it, and holds Draw down.
