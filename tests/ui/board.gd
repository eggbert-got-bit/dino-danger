extends SceneTree
## Headless UI test for BoardScreen:
## godot --headless --path . --script res://tests/ui/board.gd

func _init() -> void:
	var bank := QuestionBank.new()
	assert(bank.load_file("res://data/question_bank.json") == "")

	var game := GameState.new()
	var names: Array[String] = ["Team 1", "Team 2", "Team 3", "Team 4"]
	game.setup(names, 26)
	game.scores = [12, 5, 19, 8]
	game.turn = 2
	game.used["A"] = true
	game.used["B"] = true

	var ctx := UiContext.new()
	ctx.game = game
	ctx.bank = bank
	ctx.letter_count = 26
	if ResourceLoader.exists("res://assets/fonts/Bangers-Regular.ttf"):
		ctx.display_font = load("res://assets/fonts/Bangers-Regular.ttf")
	if ResourceLoader.exists("res://assets/fonts/Jersey10-Regular.ttf"):
		ctx.card_font = load("res://assets/fonts/Jersey10-Regular.ttf")

	var screen := BoardScreen.new()
	screen.setup(ctx)
	root.add_child(screen)
	await process_frame

	assert(BoardScreen.choose_columns(26) == 7)
	assert(screen._dig_anims.size() == 2, "Expected 2 idle dig pits for A and B")
	assert(screen._tile_buttons.size() == 24, "Expected 24 active letter tiles")
	assert(not screen._tile_buttons.has("A"))
	assert(screen._tile_buttons.has("C"))

	var picked: Array[String] = []
	screen.letter_picked.connect(func(letter: String) -> void: picked.append(letter))

	var end_count := [0]
	screen.end_game_pressed.connect(func() -> void: end_count[0] += 1)

	# Press letter C: starts pickaxe break animation, does not emit immediately.
	var btn_c: Button = screen._tile_buttons["C"]
	btn_c.pressed.emit()
	assert(picked.size() == 0, "letter_picked should wait for break animation")
	assert(not screen._active_pick.is_empty(), "Pickaxe animation should be active")

	# Step the single 16 fps animation timer through all 37 frames.
	for _i in BoardScreen.PICK_FRAMES:
		screen._on_anim_tick()

	assert(picked.size() == 1 and picked[0] == "C", "letter_picked should emit 'C' after animation")
	assert(screen._active_pick.is_empty(), "Pickaxe animation should be cleared after finishing")
	assert(screen._dig_anims.size() == 3, "Tile C should now be an idle dig pit")

	# Press End game button.
	assert(screen._end_button != null)
	screen._end_button.pressed.emit()
	assert(end_count[0] == 1, "end_game_pressed should emit once")

	screen.queue_free()
	await process_frame
	print("BOARD UI TEST OK")
	quit()
