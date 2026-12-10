class_name UiContext
extends RefCounted
## Shared state, fonts, and colour palette passed into every UI screen.

const BG := Color("10261a")
const PANEL := Color("1a3d28")
const TILE := Color("2c5e3f")
const TEXT := Color("ecffe9")
const ACCENT := Color("a3e635")
const DARK := Color("10200a")
const HAZARD_BG := Color("7c2d12")
const ALL_BG := Color("fb923c")
const ALL_FG := Color("1c0f05")
const RARE_BG := Color("fde047")
const RARE_FG := Color("2a2403")
const CHANGE_BG := Color("38bdf8")
const CHANGE_FG := Color("04202e")
const PLAQUE_TEXT := Color("fff3d6")
const PARCHMENT_TEXT := Color("2a1d14")

var game: GameState = null
var bank: QuestionBank = null
var display_font: Font = null
var card_font: Font = null
var team_count: int = 4
var team_names: Array[String] = ["Team 1", "Team 2", "Team 3", "Team 4", "Team 5", "Team 6"]
var bank_msg: String = ""
var letter_count: int = 26
