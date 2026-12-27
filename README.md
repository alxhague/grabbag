# Grab Bag

A phone prototype of a push-your-luck, bag-building battler. Working title.

The whole game is `index.html`. Open it in a browser and play: no build step, no dependencies.

## How it plays

- You have one bag of chips. **Draw** pulls one out. **Stop** ends your turn.
- A chip's colour says where it goes and its number says how far it fills. Red fills your weapon, blue fills your armour.
- Black chips are bombs and fill the bust row. Go past the end of it and the turn is wasted: no damage and no block.
- When you stop, your weapon hits for the number in its last filled space, your armour blocks the same way, and then the enemy does what it said it would.
- A track never runs out. Fill it and it starts another lap, with every space worth 1 more than the one before.
- Some spaces are marked. Stop exactly on one and it pays out: a diamond doubles the gear, a heart heals, a drop shrinks a bomb. Each mark works once a fight.
- What you don't need fills the purse: block that nothing hit, and damage past the killing blow. Its coins are yours when the enemy dies, and a market takes them.
- Some chips carry fire, frost or lightning, and the gear they land in takes that element on for the turn. Land a different element on the same gear and the two react on the spot: more room in the bust row, a hit, or a look at the next chip.
- Most enemies past the first few have a rule of their own, printed under their plan. One hits harder for every bomb in your bust row, one pockets the last chip you draw, one takes double while it winds up. Each asks for a different kind of turn.
- Hold **Draw** to keep drawing while nothing left in the bag could bust you. It lets go when there is something to decide: a chip that could bust you, a mark you have just landed on, a closer, a killing blow, or an enemy whose attack would grow with the next chip.
- The run saves itself after every chip, so you can leave at any point. **Pause**, then **Save and exit**, goes back to the start screen, where you can continue the run or start another in its place.

## A run

Thirteen stops in three acts. Nine of them are fights: each act has two ordinary fights and ends on a mini-boss, or on the boss in the last act.

| Stop | What happens |
| --- | --- |
| Fight | Win and you add chips to your bag. |
| Mini-boss | Win and you heal 6, open a chest and take one thing from it, add chips, then visit a market. The chest holds a weapon, an armour and a charm, or spells and charms for the Wizard. |
| Fork | Once an act. Choose one of two stops drawn from the four below. |
| Camp | Rest (heal 12), defuse (your biggest bomb drops by 1) or sharpen (your two lowest chips go up by 1). There is always one before the boss, with a market beside it. |
| Market | Spend gold on as much as you can afford. See below. |
| Smith | One of two jobs on your gear: hone (+1 on every space) or mark (one more diamond). For the Wizard: empower a spell (half again as strong), quicken a long one (one slot fewer) or etch a diamond on one. |
| Peddler | Take one of three charms. |
| Gambler | Three chips out of your own bag. No bombs wins a charm. A bomb costs 5 health. |

## Three classes

| | Knight | Rogue | Wizard |
| --- | --- | --- | --- |
| Health | 50 | 32 | 30 |
| Bust row | 7 | 6 | 7 |
| Starts with | Sword and shield | Shiv and cloak | Firebolt, Frost ward, Spark |
| The bag | Refills every turn | Does not refill: drawn chips stay out until it is empty | Refills every turn |
| After a fight | Take 2 of 4 chips | Take 2 of 3, then sell one for its number in gold | Take 2 of 4 (one may be a spell) |
| A bust | Wastes the turn | Wastes the turn | Burns you for 6, but spells already cast still count |
| Knack | | +2 damage for every bomb in the bust row | Spells in place of gear |

**The Wizard's spellbook.** Mana chips come in fire, frost and lightning. Each point fills a slot of its element in the spell closest to finished, and a full spell casts on the spot. A cast spell then waits. When every spell in the book has been cast, the whole book turns over and they can all be cast again. Mana with no open slot is kept as spare and pours in when the book turns; spare mana is lost at the end of the turn. A bigger book hits harder each time round but takes more mana to turn, so the spell offers show what one turn of the book would cost against what the bag holds, and a spell the bag could not pay for is never offered.

## Gear

Gear is a track, some marks and one rule. Every track is twelve spaces, apart from the cloak's eight.

A track never runs out: past its last space it starts another lap, and each space from there on is worth 1 more than the one before, so a sword that has gone round once reads 13, 14, 15.

**Marks** are spaces you can stop on exactly. They come round again on every lap, but each one works once a fight: it is used up when it does something.

- **Diamond.** The gear counts double: a weapon hits twice, armour blocks twice. A cloak's diamonds dodge the whole attack instead, and never wear out.
- **Heart.** Heal 3.
- **Drop.** Your biggest bomb is 1 smaller for the rest of the fight.

| Weapon | Track | Marks | Rule |
| --- | --- | --- | --- |
| Sword | 1 to 12 | Diamond on 6 | None. The Knight's starter. |
| Shiv | 1 to 12 | Diamonds on 4, 9 | None. The Rogue's starter. |
| Dagger | 2 4 6 8 9 10 11 12 13 14 15 16 | Diamond on 8 | Double for the first four spaces. |
| Warhammer | 0 0 0 0 7 8 10 12 14 16 18 20 | Diamonds on 5, 12 | Nothing until space 5. |
| Rapier | 1 to 12 | Diamonds on 3, 6, 9, 12 | A diamond on every third space. |
| Flail | 1 to 12 | Diamond on 7 | Every bomb you draw also fills it by 1. |
| Chain whip | 1 to 12 | Diamond on 9 | Keeps half of last turn's fill, up to 6. |
| Flamebrand | 1 to 12 | Diamond on 10 | Always on fire, unless another element lands on it. |
| Leech blade | 1 to 12 | Heart on 8 | Heals 1 for every 8 damage it deals. |

| Armour | Track | Marks | Rule |
| --- | --- | --- | --- |
| Shield | 1 to 12 | Heart on 7 | None. The Knight's starter. |
| Cloak | 1 2 3 4 4 5 5 6 | Diamonds on 4, 8 | Its diamonds dodge. The Rogue's starter. |
| Buckler | 2 4 6 8 9 10 11 12 13 14 15 16 | Diamond on 4 | Double for the first four spaces. |
| Plate | 0 0 0 6 8 10 12 14 16 18 20 22 | Diamonds on 4, 10 | Nothing until space 4. |
| Spiked shield | 1 to 12 | Diamond on 8 | Block you don't need hits back, up to 6. |
| Tower shield | 1 to 12 | Diamond on 7 | Half your spare block stays for next turn. |
| Padded coat | 1 to 12 | Drops on 5, 10 | Your bust row is 1 longer. |
| Lightning rod | 1 to 12 | Diamond on 6, drop on 11 | Each turn, the first bomb worth 1 lands here instead. |
| Glacier shield | 2 to 13 | Diamond on 9 | Always frosted, unless another element lands on it. |

**The Wizard's diamonds** sit on spells: Firebolt, Fireball, Ice wall, Prismatic ray and Meteor. If one of them is the last spell you cast before you stop, it goes off a second time. Once a fight for each.

## Chips

A chip is a colour and a number. Some carry a power as well, shown as a badge:

| Power | What it does |
| --- | --- |
| Closer | Counts double if it is the last chip you draw. |
| Scout | Shows you the next chip in the bag. |
| Douse | Takes 1 off your bust row. |
| Twin | Counts double if the chip before it was the same colour. |
| Reckless | A big number, but it counts for nothing if it is the last chip you draw. |
| Volatile | A huge number, but it also adds 1 to your bust row. That spark can bust you, and it counts for the Rogue's knack. |
| Banker | Worth a coin in the purse if it is the last chip you draw. |

Twin, Reckless, Volatile and Banker turn up among the chips fights offer, and at the market. Reckless and Volatile numbers run 2 and 4 above the plain chip of the same act. The Wizard's mana can be Volatile or a Banker.

**Elements.** Some chips carry fire, frost or lightning instead. The gear a chip lands in takes on its element for the rest of the turn, and the next elemental chip replaces it.

| | On a weapon | On armour |
| --- | --- | --- |
| Fire | Half again as much damage | Half its block also burns the attacker |
| Frost | Half its damage also blocks | Half again as much block |
| Lightning | +1 damage for every chip in it | +1 block for every chip in it |

**Reactions.** When an elemental chip lands on gear that is holding a different element, the new one takes over and the two react on the spot. Each pair reacts once a turn.

| The pair | Reaction | What it does |
| --- | --- | --- |
| Fire and frost | Steam | Your bust row is 1 longer this turn. |
| Frost and lightning | Shatter | Damage at once: 2 in the first act, 4 in the second, 6 in the third. |
| Fire and lightning | Flare | Shows you the next chip in the bag. |

The Flamebrand and the Glacier shield hold an element of their own, so one chip of another element is enough to set them off. The Wizard has no gear to swap elements on, so there it is spare mana: spare mana of two elements reacts, and stays spare.

Two charms add to that: the Alloy ring lets gear hold two elements at once, so a third reacts with both, and the Prism pays 8 damage and 8 block for drawing all three in one turn.

## Charms

Charms last the whole run: Flask, Lucky coin, Whetstone, Fuse cutter, Hourglass, Heart locket, Spyglass, Alloy ring, Prism, Riposte ring, Deep pockets, Shrapnel. What each does is in the `CHARMS` table. The Wizard is not offered the Alloy ring or the Prism, and the Rogue is not offered Deep pockets.

## Enemies

Every enemy shows what it will do this turn and what comes after. Seven of the eleven also have a rule of their own, printed under that plan. The first three fights have none, so the basics come first.

| Enemy | Where | Health | Rule |
| --- | --- | --- | --- |
| Slime | The meadow | 15 | |
| Bat | The meadow | 20 | |
| Sporecap | The meadow | 25 | |
| Golem | The meadow, mini-boss | 34 | **Stone skin.** Starts every turn behind 2 block, so small hits are wasted on it. |
| Crab | The caves | 53 | |
| Wraith | The caves | 50 | **Bomb-hungry.** +1 to its attack for everything in your bust row. |
| Imp | The caves | 47 | **Light fingers.** Pockets the last chip you draw each turn, until it dies. End on a bomb and it takes the bomb. |
| Hag | The caves, mini-boss | 69 | **Regrowth.** Regrows 3 health at the end of every turn. |
| Drake | The keep | 118 | **Soft belly.** Takes double damage while it winds up. |
| Sentinel | The keep | 87 | **Stone skin.** Starts every turn behind 5 block. |
| Ogre | The keep, boss | 182 | **Temper.** +1 to its attack for every chip you draw past 10 in a turn. |

The attack an enemy shows is what it is worth right now, so the Wraith's and the Ogre's numbers climb as you draw. What each enemy does turn by turn is its `pattern` in the `ENEMIES` table, and the rules are in `TRAITS`.

## The purse and the market

The purse is a third cauldron, and it keeps its fill from turn to turn. What you don't need goes in it:

- **Spare block.** Whatever block the enemy's attack did not use up. All of it, on a turn the enemy does not attack, or one you dodge.
- **Overkill.** Damage past the killing blow, and the block you had standing when it landed.

Every so many points is a coin: a fifth of the enemy's health, so 3 for a Slime and 36 for the Ogre. A fight pays 8 coins at most, and they are yours when the enemy dies. A bust puts nothing in.

A market follows each mini-boss, and there is one beside the last camp. Buy as much as your gold allows:

| For sale | Gold |
| --- | --- |
| Throw out a chip, for good. Never a bomb. | 4, and 2 more for each one after it in the same visit |
| Patch up: heal 8 | 6 |
| Three chips, a tier ahead of the ones fights give | 1 + the chip's number, +2 for a power, +1 for an element. Mana is 2 + its number, +2 if wild. |
| A spell (Wizard only) | 8 |
| A charm | 15 |

## Changing it

`index.html` has three parts, in this order:

1. the styles
2. the rules engine, in `<script id="engine">`: no DOM, and the whole game state is one plain JSON object
3. the screen, in `<script id="screen">`: draws that state and plays out each turn

The numbers are tables at the top of the engine: `ELEMENTS`, `REACTIONS`, `GEAR`, `CHARMS`, `SPELLS`, `POWERS`, `CLASSES`, `TRAITS`, `ENEMIES`, `ACTS`, `PATH` (the thirteen stops), `TIERS` and `MANA` (what is offered after a fight, by act) and `CFG`.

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

All of them stop on a killing blow. All of them weigh a mark the same way: standing on one (or on a closer, or a spell waiting to echo), they play the rest of the turn out a few times in their heads and stay put if stopping now comes out ahead. None of them takes a risk to reach a mark, or saves one for a better turn, so a person should do better with marks than they do. With the kill in hand they draw on for gold only while nothing could bust them or take the kill away. At a market they patch up when hurt, buy a charm if they can, throw out plain 1s, then buy the best chips. With a Reckless chip drawn last and a bust possible, they weigh one more chip the same way they weigh a mark. They read an enemy's attack as it stands, so the Wraith's and the Ogre's count for what they have grown to, and past the Ogre's tenth chip they weigh every further one. They do not plan around the Imp by ending on a chip they can spare, or save a big turn for the Drake's wind-up, so a person should beat them there too. Win rates, 400 runs per cell:

| Player | Knight | Rogue | Wizard |
| --- | --- | --- | --- |
| Never risks | 49% | 50% | 54% |
| Judges, 0.5 | 61% | 65% | 75% |
| Judges, 1 | 74% | 69% | 73% |
| Judges, 2 | 74% | 72% | 67% |
| Judges, 4 | 61% | 73% | 63% |
| Flat 10% | 67% | 66% | 71% |

What that says:

- Never risking a bust loses about as often as it wins. Judged risk is worth between 21 and 25 points of win rate.
- Each class has its own best nerve. The Wizard does best hanging back, because a bust costs health it cannot spare. The Knight and the Rogue do best leaning in.
- A Knight run is about 38 turns, a Rogue run about 30 and a Wizard run about 25.
- A won run earns about 29 gold. Shopping is worth 11 points of win rate to the Knight, 6 to the Rogue and 16 to the Wizard, measured against the same players walking past every market. The Knight and Rogue mostly throw chips out, about two a run. The Wizard mostly buys mana.

What the reactions are worth: the same 400 runs with them switched off win 66% for the Knight, 64% for the Rogue and 71% for the Wizard (judging), and 44%, 45% and 48% never risking. So they are worth 8 points to the Knight and the Rogue and 4 to the Wizard. Enemies from the second act on have about 4% more health than before to pay for that. Of the gear, the Flamebrand gains most, since one chip of another element sets it off: a Knight who starts a run holding one wins 72% with reactions and 56% without, where the starting kit gains 8 points and the Glacier shield 9 (300 runs each, chests left shut).

What the enemies' rules cost, one at a time: the judging player again, 300 runs a cell. This was measured before elements reacted, with every enemy at the health it had then (about 4% less than now from the second act on).

| Rules in play | Knight | Rogue | Wizard |
| --- | --- | --- | --- |
| All seven | 70% | 71% | 72% |
| None | 84% | 75% | 81% |
| Only the Golem's stone skin | 84% | 80% | 82% |
| Only the Wraith's hunger | 78% | 73% | 76% |
| Only the Imp's light fingers | 86% | 79% | 82% |
| Only the Hag's regrowth | 80% | 74% | 77% |
| Only the Drake's soft belly | 87% | 82% | 81% |
| Only the Sentinel's stone skin | 83% | 74% | 78% |
| Only the Ogre's temper | 81% | 75% | 74% |

- A cell is good to about 3 points either way, so read the pattern and not the single numbers.
- The Wraith's hunger costs the most for the Knight and the Rogue. The Ogre's temper costs the Wizard most, because a Wizard draws 20 chips a turn by the last act.
- The Imp's light fingers and the Drake's soft belly are worth at least as much to you as they cost. The Imp takes bombs and weak chips as readily as good ones, and the Drake's doubled turn is a gift even at its higher health. Both are there to change how a turn is played, and a player who plays to them gains more than these stand-ins do.
- Enemies with a rule have less health than they had before the rules went in (the Drake has more), which is why the "None" row sits above the table further up.

How strong the newer chip powers are: a run that starts with one extra red chip and one extra blue chip, with the offers left as they were before those powers existed (400 runs each, the judging player, measured before enemies had rules of their own):

| The two extra chips | Knight | Rogue |
| --- | --- | --- |
| None | 74% | 76% |
| Plain 2s | 84% | 88% |
| Plain 3s | 87% | 89% |
| Twin 2s | 87% | 89% |
| Reckless 4s | 91% | 90% |
| Volatile 6s | 88% | 84% |
| Banker 1s | 78% | 80% |

- A Reckless 4 is a little better than a plain 3, the best plain chip of the first act: these players are seldom forced to stop right after one, and they weigh one more chip when they are.
- A Volatile 6 is about a plain 3 for the Knight and a little under a plain 2 for the Rogue, whose bust row is shorter. Its spark is expensive: at 4 it lifted the Knight only from 74% to 77%, where a plain 2 lifts it to 84%.
- A Banker is a weak chip that pays in gold, which this table does not count.
- For the Wizard, volatile mana was a poor pick at every number tried (78% to 80%, against 89% for plain 2s), because big mana chips overflow into spare.

How strong each thing is, from `--items`: a run that starts already holding one extra thing, with the chests left shut, so the first row is the comparison (300 runs a cell, the judging player).

| Gear | Knight | Rogue |
| --- | --- | --- |
| Starting kit | 44% | 58% |
| Dagger | 81% | 74% |
| Warhammer | 84% | 74% |
| Rapier | 59% | 65% |
| Flail | 81% | 67% |
| Chain whip | 72% | 68% |
| Flamebrand | 72% | 72% |
| Leech blade | 63% | 81% |
| Buckler | 85% | 76% |
| Plate | 86% | 73% |
| Spiked shield | 68% | 51% |
| Tower shield | 77% | 78% |
| Padded coat | 85% | 79% |
| Lightning rod | 90% | 75% |
| Glacier shield | 87% | 75% |

| Charm | Knight | Rogue | Wizard |
| --- | --- | --- | --- |
| Starting kit | 44% | 58% | 65% |
| Flask | 59% | 71% | 81% |
| Lucky coin | 79% | 68% | 87% |
| Whetstone | 76% | 76% | 84% |
| Fuse cutter | 70% | 72% | 79% |
| Hourglass | 58% | 71% | 80% |
| Heart locket | 52% | 70% | 77% |
| Spyglass | 62% | 65% | 75% |
| Alloy ring | 59% | 62% |  |
| Prism | 49% | 61% |  |
| Riposte ring | 46% | 62% | 69% |
| Deep pockets | 87% |  | 86% |
| Shrapnel | 63% | 67% | 75% |

| Spell | Wizard |
| --- | --- |
| Starting kit | 65% |
| Fireball | 64% |
| Ice wall | 59% |
| Chain lightning | 72% |
| Steam burst | 74% |
| Frostbite | 62% |
| Dispel | 76% |
| Siphon | 72% |
| Prismatic ray | 86% |
| Meteor | 67% |
| Foresight | 71% |

- A cell is good to about 3 points either way, so read these in bands.
- For the Knight almost any gear is a big step up from the sword and shield. The Rapier and the Leech blade add least.
- Weak spots: the Riposte ring and the Prism do little for the Knight, and the Spiked shield is worse for the Rogue than the cloak it replaces, whose diamonds dodge and never wear out.
- A spell added on the first turn can sit below the starting kit (Ice wall, Frostbite), because a bigger book takes more mana to turn over. In play a spell is only offered once the bag can pay for it.

Where a turn's draws go, from `--taps` (the judging player; the Knight and Rogue at 2, the Wizard at 0.5):

- Most draws still carry no risk: a Knight draws 12 chips a turn in the first act and 18 in the last, and about 1 of them is drawn while anything left in the bag could bust.
- Turns that hold nothing to weigh, meaning no risky chip, no landing on a mark, a closer or a banker, and no enemy rule putting a price on the turn: 19% of the Knight's in the first act and 7% in the last, 9% falling to 5% for the Rogue, and 34% falling to 8% for the Wizard.
- An enemy's rule gives the turn something to weigh (the Imp's, the Drake's on a wind-up, the Ogre's once you are ten chips in) on about a fifth of turns in the second act and between a quarter and a third in the last.
- Elements react on 2% of a Knight's turns in the first act, 20% in the second and 50% in the last, and a little less often for the Rogue. These players take an elemental chip a little more readily when the bag already holds a different element. The Wizard's spare mana reacts on a third of turns in the first act and four fifths in the last.
- These players stop on a mark, a closer or a banker in between a third and three fifths of their turns.
- About one turn in four is the killing blow. Going further now pays in gold, but these players only do it when it is free.

## Testing the page

```
npm i --no-save playwright && npx playwright install chromium
node test/play.js
```

This taps through full runs with each class in a headless browser and checks what is on screen against the engine after every tap. It also leaves a run and comes back to it, and holds Draw down.
