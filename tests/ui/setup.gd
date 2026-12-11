extends SceneTree
## Headless UI test for SetupScreen:
## godot --headless --path . --script res://tests/ui/setup.gd

func _init() -> void:
	var bank := QuestionBank.new()
	assert(bank.load_file("res://data/question_bank.json") == "")

	var game := GameState.new()
	var ctx := UiContext.new()
	ctx.game = game
	ctx.bank = bank
	if ResourceLoader.exists("res://assets/fonts/Bangers-Regular.ttf"):
		ctx.display_font = load("res://assets/fonts/Bangers-Regular.ttf")
	if ResourceLoader.exists("res://assets/fonts/Jersey10-Regular.ttf"):
		ctx.card_font = load("res://assets/fonts/Jersey10-Regular.ttf")

	var scr := SetupScreen.new()
	scr.setup(ctx)
	root.add_child(scr)
	await process_frame

	# 1. Verify team count buttons 2..6
	assert(scr._count_buttons.size() == 5)
	assert(scr._name_edits.size() == 4)

	# Switch to 6 teams (2 rows of 3)
	scr._count_buttons[4].pressed.emit()
	await process_frame
	assert(ctx.team_count == 6)
	assert(scr._name_edits.size() == 6)
	assert(scr._names_grid.columns == 3)

	# Switch to 2 teams
	scr._count_buttons[0].pressed.emit()
	await process_frame
	assert(ctx.team_count == 2)
	assert(scr._name_edits.size() == 2)
	assert(scr._names_grid.columns == 2)

	# 2. Verify trimmed names & default "Team N" fallback on start_pressed
	scr._name_edits[0].text = "  T-Rex  "
	scr._name_edits[0].text_changed.emit("  T-Rex  ")
	scr._name_edits[1].text = "   "
	scr._name_edits[1].text_changed.emit("   ")

	var got_names: Array[String] = []
	scr.start_pressed.connect(func(names: Array[String]) -> void:
		got_names.assign(names))

	assert(not scr._start_btn.disabled)
	scr._start_btn.pressed.emit()
	assert(got_names.size() == 2 and got_names[0] == "T-Rex" and got_names[1] == "Team 2")

	# 3. Verify sound toggle button (>= 96x96) and sound_toggled signal
	assert(scr._sound_btn != null)
	assert(scr._sound_btn.custom_minimum_size.x >= 96.0 and scr._sound_btn.custom_minimum_size.y >= 96.0)
	var sound_events: Array[bool] = []
	scr.sound_toggled.connect(func(on: bool) -> void:
		sound_events.append(on))
	scr._sound_btn.pressed.emit()
	scr._sound_btn.pressed.emit()
	assert(sound_events == [false, true])

	# 4. Verify START is disabled when bank is empty
	var empty_ctx := UiContext.new()
	empty_ctx.game = GameState.new()
	empty_ctx.bank = QuestionBank.new()
	var empty_scr := SetupScreen.new()
	empty_scr.setup(empty_ctx)
	root.add_child(empty_scr)
	await process_frame
	assert(empty_scr._start_btn.disabled)

	scr.queue_free()
	empty_scr.queue_free()
	print("SETUP SCREEN TEST OK")
	quit()
