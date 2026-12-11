extends SceneTree
## Headless UI test for ResultsScreen:
## godot --headless --path . --script res://tests/ui/results.gd

func _init() -> void:
	var bank := QuestionBank.new()
	assert(bank.load_file("res://data/question_bank.json") == "")

	var game := GameState.new()
	var team_names: Array[String] = ["Rex", "Trike", "Stego", "Raptor", "Ankylo", "Bronto"]
	game.setup(team_names)
	game.scores = [18, 25, 14, 9, 5, 2]

	var ctx := UiContext.new()
	ctx.game = game
	ctx.bank = bank
	if ResourceLoader.exists("res://assets/fonts/Bangers-Regular.ttf"):
		ctx.display_font = load("res://assets/fonts/Bangers-Regular.ttf")
	if ResourceLoader.exists("res://assets/fonts/Jersey10-Regular.ttf"):
		ctx.card_font = load("res://assets/fonts/Jersey10-Regular.ttf")

	var scr := ResultsScreen.new()
	scr.setup(ctx)
	root.add_child(scr)
	await process_frame

	var state := {"again": 0, "quit": 0}
	scr.play_again.connect(func() -> void: state["again"] += 1)
	scr.quit_pressed.connect(func() -> void: state["quit"] += 1)

	var again_btn := scr.find_child("PlayAgainButton", true, false) as Button
	var quit_btn := scr.find_child("QuitButton", true, false) as Button
	assert(again_btn != null, "PlayAgainButton must exist")
	assert(quit_btn != null, "QuitButton must exist")

	again_btn.pressed.emit()
	quit_btn.pressed.emit()
	assert(state["again"] == 1, "play_again signal must fire")
	assert(state["quit"] == 1, "quit_pressed signal must fire")

	# Verify 2-team tie case also builds cleanly.
	var two_names: Array[String] = ["Alpha", "Beta"]
	game.setup(two_names)
	game.scores = [12, 12]
	scr.setup(ctx)
	await process_frame

	scr.queue_free()
	print("RESULTS UI TEST OK")
	quit()
