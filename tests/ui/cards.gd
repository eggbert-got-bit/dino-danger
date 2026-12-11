extends SceneTree
## Headless UI test for DrawModal, CardView, and CardArt.
## Run: godot --headless --path . --script res://tests/ui/cards.gd

var _finished_count: int = 0
var _failed: bool = false


func _check(cond: bool, msg: String = "assertion failed") -> void:
	if not cond:
		_failed = true
		push_error("TEST FAILED: " + msg)
		print("TEST FAILED: " + msg)
		quit(1)


func _init() -> void:
	# 1. Verify wave 1 Rare & Change pixel sheets are wired into CardArt
	_check(CardArt.PIXEL_SHEETS.has("swap"), "CardArt missing swap sheet")
	_check(CardArt.PIXEL_SHEETS.has("gem"), "CardArt missing gem sheet")
	_check(ResourceLoader.exists(CardArt.PIXEL_SHEETS["swap"]), "change_card.png missing")
	_check(ResourceLoader.exists(CardArt.PIXEL_SHEETS["gem"]), "rare_card.png missing")

	var bank := QuestionBank.new()
	_check(bank.load_file("res://data/question_bank.json") == "", "QuestionBank failed to load")

	var g := GameState.new()
	var names: Array[String] = ["Rex", "Trike", "Stego", "Raptor"]
	g.setup(names, 12)

	var ctx := UiContext.new()
	ctx.game = g
	ctx.bank = bank
	if ResourceLoader.exists("res://assets/fonts/Bangers-Regular.ttf"):
		ctx.display_font = load("res://assets/fonts/Bangers-Regular.ttf")
	if ResourceLoader.exists("res://assets/fonts/Jersey10-Regular.ttf"):
		ctx.card_font = load("res://assets/fonts/Jersey10-Regular.ttf")

	# 2. Verify CardView renders every card kind including flip animation
	for card in [
		{},
		{"kind": "point", "value": 3},
		{"kind": "point", "value": 8},
		{"kind": "hazard", "value": 0},
		{"kind": "all", "value": 0},
		{"kind": "change", "value": 0},
		{"kind": "rare", "value": 0},
	]:
		var cv := CardView.new()
		cv.setup(ctx, card, not card.is_empty())
		root.add_child(cv)
		await process_frame
		cv.queue_free()

	# 3. Verify DrawModal modes and button signals
	var modal := DrawModal.new()
	modal.setup(ctx)
	modal.finished.connect(func() -> void: _finished_count += 1)
	root.add_child(modal)
	await process_frame

	# ready -> press "Draw a card"
	_check(modal.current_mode == "ready", "Initial mode must be ready")
	var draw_btn := _find_button(modal, "Draw a card")
	_check(draw_btn != null, "Missing Draw a card button")
	draw_btn.pressed.emit()
	await process_frame
	_check(modal.current_mode != "ready", "Draw a card should leave ready mode")

	# points -> press "Take N points"
	g.turn = 0
	g.scores = [10, 20, 30, 40]
	g.pending = 5
	modal.render_draw({"kind": "point", "value": 5}, "+5 points on the table.", "points")
	await process_frame
	var take_btn := _find_button(modal, "Take 5 points")
	_check(take_btn != null, "Missing Take 5 points button")
	var before := _finished_count
	take_btn.pressed.emit()
	await process_frame
	_check(_finished_count == before + 1, "Take points must emit finished")
	_check(g.scores[0] == 15, "Take points must bank pending into score")

	# ended -> press "Next team"
	modal.render_draw({"kind": "hazard", "value": 0}, "Rex loses all points!", "ended")
	await process_frame
	var next_btn := _find_button(modal, "Next team")
	_check(next_btn != null, "Missing Next team button")
	before = _finished_count
	next_btn.pressed.emit()
	await process_frame
	_check(_finished_count == before + 1, "Next team must emit finished")

	# swap -> check blue Change buttons for other teams and press one
	g.turn = 0
	g.scores = [5, 25, 12, 8]
	modal.render_draw({"kind": "change", "value": 0}, "", "swap")
	await process_frame
	var swap_btn := _find_button(modal, "Trike")
	_check(swap_btn != null, "Missing swap button for Trike")
	_check(swap_btn.text.find("Trike") != -1 and swap_btn.text.find("25") != -1, "Swap button must show Trike and score")
	var normal_sb := swap_btn.get_theme_stylebox("normal")
	var is_change_tex := normal_sb is StyleBoxTexture and (normal_sb as StyleBoxTexture).modulate_color.b > (normal_sb as StyleBoxTexture).modulate_color.r
	var is_change_flat := normal_sb is StyleBoxFlat and (normal_sb as StyleBoxFlat).bg_color == UiContext.CHANGE_BG
	_check(is_change_tex or is_change_flat, "Swap button must use change slab style")
	swap_btn.pressed.emit()
	await process_frame
	_check(g.scores[0] == 25 and g.scores[1] == 5, "Swap button must swap totals")
	_check(modal.current_mode == "points", "After swap, mode should be points")

	# rare -> press "Take 5 points"
	g.pending = 2
	modal.render_draw({"kind": "rare", "value": 0}, "You found a rare card!", "rare")
	await process_frame
	var rare_take5 := _find_button(modal, "Take 5 points")
	_check(rare_take5 != null, "Missing Take 5 points in rare mode")
	rare_take5.pressed.emit()
	await process_frame
	_check(g.pending == 7, "Rare Take 5 points must add 5 to pending")
	_check(modal.current_mode == "points", "Rare Take 5 points should move to points mode")

	# rare -> press "Reveal it!"
	modal.render_draw({"kind": "rare", "value": 0}, "You found a rare card!", "rare")
	await process_frame
	var reveal_btn := _find_button(modal, "Reveal it!")
	_check(reveal_btn != null, "Missing Reveal it! button")
	reveal_btn.pressed.emit()
	await process_frame
	_check(modal.current_mode == "swap" or modal.current_mode == "ended", "Reveal it! must enter swap or ended")

	modal.queue_free()
	if _failed:
		quit(1)
		return
	print("CARDS UI TEST OK")
	quit(0)


func _find_button(node: Node, contains_text: String) -> Button:
	if node is Button and (node as Button).text.find(contains_text) != -1:
		return node as Button
	for child in node.get_children():
		var found := _find_button(child, contains_text)
		if found != null:
			return found
	return null
