extends Control
## Dino Danger: Dino Island review game. Root controller switching between UI screens.

var bank := QuestionBank.new()
var game := GameState.new()
var ctx := UiContext.new()
var _screen: Control = null
var _modal: Control = null


func _ready() -> void:
	randomize()
	if ResourceLoader.exists("res://assets/fonts/Bangers-Regular.ttf"):
		ctx.display_font = load("res://assets/fonts/Bangers-Regular.ttf")
	if ResourceLoader.exists("res://assets/fonts/Jersey10-Regular.ttf"):
		ctx.card_font = load("res://assets/fonts/Jersey10-Regular.ttf")
	ctx.game = game
	ctx.bank = bank
	var bg := ColorRect.new()
	bg.color = UiContext.BG
	bg.set_anchors_preset(Control.PRESET_FULL_RECT)
	add_child(bg)
	_load_default_bank()
	show_setup()


func _load_default_bank() -> void:
	# A question_bank.json placed next to the exe wins over the bundled one.
	var external := OS.get_executable_path().get_base_dir().path_join("question_bank.json")
	if FileAccess.file_exists(external):
		if bank.load_file(external) == "":
			return
	var err := bank.load_file("res://data/question_bank.json")
	if err != "":
		ctx.bank_msg = err


func _set_screen(scr: Control) -> void:
	_close_modal()
	if _screen != null:
		_screen.queue_free()
	_screen = scr
	add_child(_screen)


func _set_modal(modal: Control) -> void:
	_close_modal()
	_modal = modal
	add_child(_modal)


func _close_modal() -> void:
	if _modal != null:
		_modal.queue_free()
		_modal = null


func show_setup() -> void:
	var scr := SetupScreen.new()
	scr.setup(ctx)
	scr.start_pressed.connect(_on_start_game)
	_set_screen(scr)


func _on_start_game(names: Array[String]) -> void:
	game.setup(names, ctx.letter_count)
	show_board()


func _start_game() -> void:
	var names: Array[String] = []
	for i in ctx.team_count:
		var n := ctx.team_names[i].strip_edges()
		names.append(n if n != "" else "Team %d" % (i + 1))
	_on_start_game(names)


func show_board() -> void:
	var scr := BoardScreen.new()
	scr.setup(ctx)
	scr.letter_picked.connect(_on_letter)
	scr.end_game_pressed.connect(show_results)
	_set_screen(scr)


func _on_letter(letter: String) -> void:
	game.used[letter] = true
	game.pending = 0
	var modal := QuestionModal.new()
	modal.setup(ctx, letter, bank.next_question())
	modal.answered.connect(_on_question_answered)
	_set_modal(modal)


func _on_question_answered(correct: bool) -> void:
	if correct:
		_show_draw()
	else:
		_end_turn()


func _show_draw() -> void:
	var modal := DrawModal.new()
	modal.setup(ctx)
	modal.finished.connect(_end_turn)
	_set_modal(modal)


func _render_draw(card: Dictionary, note: String, mode: String) -> void:
	if not (_modal is DrawModal):
		_show_draw()
	(_modal as DrawModal).render_draw(card, note, mode)


func _do_draw() -> void:
	if _modal is DrawModal:
		(_modal as DrawModal).do_draw()


func _reveal_rare() -> void:
	if _modal is DrawModal:
		(_modal as DrawModal).reveal_rare()


func _end_turn() -> void:
	_close_modal()
	if game.letters_left() == 0:
		show_results()
		return
	game.next_turn()
	show_board()


func show_results() -> void:
	var scr := ResultsScreen.new()
	scr.setup(ctx)
	scr.play_again.connect(show_setup)
	scr.quit_pressed.connect(func() -> void: get_tree().quit())
	_set_screen(scr)
