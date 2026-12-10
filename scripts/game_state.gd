class_name GameState
extends RefCounted
## Pure game rules, no UI.

const LETTERS := "ABCDEFGHIJKLMNOPQRSTUVWXYZ"

## Card deck weights (each draw is random with these odds).
const WEIGHTS := {
    "p1": 14, "p2": 16, "p3": 14, "p4": 12, "p5": 8,
    "hazard": 10, "all": 4, "change": 5, "rare": 5,
}

var names: Array[String] = []
var scores: Array[int] = []
var turn: int = 0
var pending: int = 0
var used: Dictionary = {}
var letter_count: int = LETTERS.length()


func setup(team_names: Array[String], p_letter_count: int = LETTERS.length()) -> void:
    names = team_names.duplicate()
    scores.clear()
    for _i in names.size():
        scores.append(0)
    turn = 0
    pending = 0
    used.clear()
    letter_count = clampi(p_letter_count, 1, LETTERS.length())


func letters_left() -> int:
    return letter_count - used.size()


## Returns {"kind": "point"|"hazard"|"all"|"change"|"rare", "value": int}.
func draw_card() -> Dictionary:
    var total := 0
    for key in WEIGHTS:
        total += int(WEIGHTS[key])
    var roll := randi() % total
    for key in WEIGHTS:
        roll -= int(WEIGHTS[key])
        if roll < 0:
            if str(key).begins_with("p"):
                return {"kind": "point", "value": int(str(key).substr(1))}
            return {"kind": str(key), "value": 0}
    return {"kind": "point", "value": 1}


func bank_pending() -> void:
    scores[turn] += pending
    pending = 0


## Hazard: this team loses all points and the turn ends.
func hazard() -> void:
    scores[turn] = 0
    pending = 0


## All-teams hazard: every team loses all points.
func hazard_all() -> void:
    for i in scores.size():
        scores[i] = 0
    pending = 0


func swap_scores(other: int) -> void:
    var tmp := scores[turn]
    scores[turn] = scores[other]
    scores[other] = tmp


func next_turn() -> void:
    pending = 0
    turn = (turn + 1) % names.size()


## Team indexes sorted by score, highest first.
func ranking() -> Array:
    var order: Array = range(names.size())
    order.sort_custom(func(a: int, b: int) -> bool: return scores[a] > scores[b])
    return order
