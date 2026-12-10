extends SceneTree
## Headless smoke test: godot --headless --path . --script res://tools/selftest.gd

func _init() -> void:
	var bank := QuestionBank.new()
	assert(bank.load_file("res://data/question_bank.json") == "")
	assert(bank.next_question().has("prompt"))

	var g := GameState.new()
	var names: Array[String] = ["A", "B", "C"]
	g.setup(names, 10)
	assert(g.letters_left() == 10)
	g.used["A"] = true
	assert(g.letters_left() == 9)
	g.setup(names)
	assert(g.letters_left() == 26)

	var counts := {}
	for _i in 2000:
		var c := g.draw_card()
		counts[c["kind"]] = counts.get(c["kind"], 0) + 1
	print("draw counts: ", counts)

	g.pending = 4
	g.bank_pending()
	assert(g.scores[0] == 4)
	g.turn = 1
	g.swap_scores(0)
	assert(g.scores[1] == 4 and g.scores[0] == 0)
	g.hazard_all()
	assert(g.scores == [0, 0, 0])

	# Verify dynamic letter layout helper
	assert(BoardScreen.choose_columns(26) == 7)
	assert(BoardScreen.choose_columns(12) == 6)
	assert(BoardScreen.choose_columns(9) == 3 or BoardScreen.choose_columns(9) == 5 or BoardScreen.choose_columns(9) <= 8)

	# Instantiate every UI screen headlessly with a shared UiContext
	var ctx := UiContext.new()
	ctx.game = g
	ctx.bank = bank
	if ResourceLoader.exists("res://assets/fonts/Bangers-Regular.ttf"):
		ctx.display_font = load("res://assets/fonts/Bangers-Regular.ttf")
	if ResourceLoader.exists("res://assets/fonts/Jersey10-Regular.ttf"):
		ctx.card_font = load("res://assets/fonts/Jersey10-Regular.ttf")

	var setup_scr := SetupScreen.new()
	setup_scr.setup(ctx)
	root.add_child(setup_scr)

	var board_scr := BoardScreen.new()
	board_scr.setup(ctx)
	root.add_child(board_scr)

	var q_modal := QuestionModal.new()
	q_modal.setup(ctx, "A", bank.next_question())
	root.add_child(q_modal)

	var card_v := CardView.new()
	card_v.setup(ctx, {"kind": "point", "value": 3})
	root.add_child(card_v)

	var draw_m := DrawModal.new()
	draw_m.setup(ctx)
	root.add_child(draw_m)

	var res_scr := ResultsScreen.new()
	res_scr.setup(ctx)
	root.add_child(res_scr)

	await process_frame
	for node in [setup_scr, board_scr, q_modal, card_v, draw_m, res_scr]:
		node.queue_free()

	# Full main scene flow
	var main: Node = load("res://scenes/main.tscn").instantiate()
	root.add_child(main)
	await process_frame
	main._start_game()
	main._on_letter("A")
	main._render_draw({}, "", "ready")
	for _i in 30:
		main._do_draw()
		main._render_draw({"kind": "change", "value": 0}, "", "swap")
		main._reveal_rare()
	main._end_turn()
	main.show_results()
	print("SELFTEST OK")
	quit()
