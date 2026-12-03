# AFTERFALL story: Part 1 slice and ending card

A time traveler arrives in a world mutated by a nuclear war. The truth, found piece by piece: aliens are
"resetting" Earth. No cutscenes. The story is told by short title lines, log lines, a document and a journal.
All text is fixed in `datapack/data/arena/function/story/`. No model writes any of it.

## What exists

| Piece | Where | How you see it |
|---|---|---|
| Arrival, Part 1: Desert | `story/arrival` and `arrival_2..4` | Title "AFTERFALL, Part 1: Desert" at the start of every run, then three time-machine log lines |
| Final boss | `boss/final` | "FINAL BOSS: Rotgut the Gravedigger" with a boss bar and an enrage at half health |
| Document 01 | `story/document` | On a win, every human gets a written book "Document 01". It says the burn was not the war, the air is being thinned on purpose (the reset), and there is a bunker under the dunes. |
| Journal | `story/journal` | `/trigger journal set 1` lists Part 1 of 5 and whether Document 01 is found |
| Ending card | `story/ending` and `ending_2..6` | After a win, about 25 seconds: the radio tower, "Is there anybody left?", static, then a signal from a research base on the far side of the Moon, "Looking at the sky", then "TO BE CONTINUED, CHAPTER 2: MOONFALL" |

The ending card is the last scene of the full story shown as a preview. In the finished game it would play after
the mothership.

## What is not built

| Spec item | Status |
|---|---|
| Biome-specific gear: heat protection for the desert | **Built.** Shop item 5, 90 gold, 5 minutes of fire resistance. Without it, anyone in a run takes half a heart of heat damage every 20 seconds. The AI companions buy it first. Gear for Parts 2 to 5 is not built. |
| Parts 2 to 5 (badlands, snow, ocean, mothership) and their documents | Not built |
| Documents dropped by elite zombies, lab terminals | Only Document 01, given as the win reward |
| The bunker, the extraction zone | Not built |
| Alien overseer final boss | Not built. Part 1 has the Gravedigger. |

## Tests
`bot/race-story-test.mjs` (on the server): Document 01 is in the inventory and tagged, the journal lists it,
and the ending plays the radio call, the static and the answering signal. 17 of 17 checks pass together with the race.
