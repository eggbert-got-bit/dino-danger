# Dino Danger (Dino Island review game)

Godot 4 remake of a PowerPoint review game. Pick a letter, answer the question, then draw cards for points.

## Run
Open this folder in Godot 4.4+ (tested on 4.4.1) and press F5. Export: Project > Export > Windows Desktop.

## Rules
1. Teams take turns picking a letter (A-Z). The host reads the question, clicks **Show answer**, then **Correct!** or **Wrong**.
2. Correct: draw cards. Point cards (+1 to +5) go on the table; **Take** them or **Draw again**.
3. **Volcano**: your team's total goes to 0 and the turn ends.
4. **Meteor Storm**: every team's total goes to 0.
5. **Change Points**: swap totals with a team you choose.
6. **Rare Card**: take 5 points, or reveal it (50% Change Points, 50% lose all).
7. After all 26 letters are used (or **End game**), highest total wins.

## Question bank
Same JSON format as Starship Showdown (`prompt` and `correct_answer` required; `category`, `difficulty`, `acceptable_variants`, `prompt_ko` optional). Edit `data/question_bank.json`, use **Load question bank...** on the title screen, or put a `question_bank.json` next to the exported exe.

## Test
`godot --headless --path . --script res://tools/selftest.gd`
