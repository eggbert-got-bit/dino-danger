extends SceneTree
## Headless unit test for QuestionModal.
## Run: godot --headless --path . --script res://tests/ui/question.gd

func _make_ctx() -> UiContext:
	var bank := QuestionBank.new()
	var err := bank.load_file("res://data/question_bank.json")
	assert(err == "", "QuestionBank failed to load: " + err)

	var g := GameState.new()
	var names: Array[String] = ["Raptors", "Stegos", "Rexes"]
	g.setup(names, 26)

	var ctx := UiContext.new()
	ctx.game = g
	ctx.bank = bank
	if ResourceLoader.exists("res://assets/fonts/Bangers-Regular.ttf"):
		ctx.display_font = load("res://assets/fonts/Bangers-Regular.ttf")
	if ResourceLoader.exists("res://assets/fonts/Jersey10-Regular.ttf"):
		ctx.card_font = load("res://assets/fonts/Jersey10-Regular.ttf")
	return ctx


func _sample_question(long_prompt: bool = false) -> Dictionary:
	var prompt := "What is the past tense of 'go'?"
	if long_prompt:
		prompt = "In a very long classroom review question that spans multiple lines on a 1280x720 projector, explain why dinosaurs became extinct at the end of the Cretaceous period and name two key pieces of geological evidence."
	return {
		"category": "grammar",
		"difficulty": "easy",
		"prompt": prompt,
		"prompt_ko": "'go'의 과거형은 무엇인가요?",
		"correct_answer": "went",
		"acceptable_variants": ["i went", "went to"],
	}


func _spawn_modal(ctx: UiContext, q: Dictionary) -> QuestionModal:
	var m := QuestionModal.new()
	m.setup(ctx, "K", q)
	root.add_child(m)
	return m


var _failed: bool = false


func _check(cond: bool, msg: String) -> void:
	if not cond:
		_failed = true
		push_error("TEST FAILED: " + msg)
		print("TEST FAILED: " + msg)


func _init() -> void:
	var ctx := _make_ctx()

	# 1. Reveal flow + commit after timeout
	var m1 := _spawn_modal(ctx, _sample_question())
	await process_frame
	var show_btn: Button = m1.find_child("ShowAnswerButton", true, false)
	var right_btn: Button = m1.find_child("CorrectButton", true, false)
	var wrong_btn: Button = m1.find_child("WrongButton", true, false)
	var undo_btn: Button = m1.find_child("UndoButton", true, false)
	var answer_lbl: Label = m1.find_child("AnswerLabel", true, false)
	var also_lbl: Label = m1.find_child("AlsoAcceptLabel", true, false)
	var drain_bar: ProgressBar = m1.find_child("DrainBar", true, false)

	_check(show_btn != null and show_btn.visible, "ShowAnswerButton should be visible initially")
	_check(not answer_lbl.visible and not also_lbl.visible, "Answer and variants hidden initially")
	_check(not right_btn.visible and not wrong_btn.visible and not undo_btn.visible, "Choice/Undo hidden initially")
	_check(undo_btn.custom_minimum_size.x >= 200.0 and undo_btn.custom_minimum_size.y >= 80.0, "UNDO button must be at least 200x80")

	show_btn.pressed.emit()
	_check(answer_lbl.visible and also_lbl.visible, "Answer and variants shown after Show Answer")
	_check(not show_btn.visible and right_btn.visible and wrong_btn.visible, "Correct/Wrong shown")

	var events1: Array[bool] = []
	m1.answered.connect(func(c: bool) -> void: events1.append(c))

	right_btn.pressed.emit()
	_check(events1.size() == 0, "Must not emit immediately on first press")
	_check(undo_btn.visible and drain_bar.is_visible_in_tree(), "UNDO and drain bar must be visible")

	m1._process(1.5)
	_check(events1.size() == 0, "Must not emit before 3s timeout")
	_check(drain_bar.value < drain_bar.max_value, "Drain bar should be draining")

	m1._process(1.6)
	_check(events1.size() == 1 and events1[0] == true, "Must emit answered(true) after timeout")
	m1.queue_free()

	# 2. Undo then other choice
	var m2 := _spawn_modal(ctx, _sample_question())
	await process_frame
	(m2.find_child("ShowAnswerButton", true, false) as Button).pressed.emit()
	var events2: Array[bool] = []
	m2.answered.connect(func(c: bool) -> void: events2.append(c))

	var r2: Button = m2.find_child("CorrectButton", true, false)
	var w2: Button = m2.find_child("WrongButton", true, false)
	var u2: Button = m2.find_child("UndoButton", true, false)

	r2.pressed.emit()
	m2._process(1.0)
	u2.pressed.emit()
	_check(events2.size() == 0, "Undo must not emit")
	_check(not u2.visible and not r2.disabled and not w2.disabled, "Undo restores both choices")

	w2.pressed.emit()
	m2._process(3.1)
	_check(events2.size() == 1 and events2[0] == false, "Other choice commits after timeout")
	m2.queue_free()

	# 3. Immediate commit on second press of same button + single emit guard
	var m3 := _spawn_modal(ctx, _sample_question())
	await process_frame
	(m3.find_child("ShowAnswerButton", true, false) as Button).pressed.emit()
	var events3: Array[bool] = []
	m3.answered.connect(func(c: bool) -> void: events3.append(c))

	var w3: Button = m3.find_child("WrongButton", true, false)
	w3.pressed.emit()
	_check(events3.size() == 0, "First press starts undo window")
	w3.pressed.emit()
	_check(events3.size() == 1 and events3[0] == false, "Second press commits immediately")
	# Extra presses and _process ticks must never emit a second time
	w3.pressed.emit()
	m3._process(5.0)
	_check(events3.size() == 1, "Must emit strictly once")
	m3.queue_free()

	# 4. Guard against emitting after modal has been freed
	var m4 := _spawn_modal(ctx, _sample_question())
	await process_frame
	(m4.find_child("ShowAnswerButton", true, false) as Button).pressed.emit()
	var events4: Array[bool] = []
	m4.answered.connect(func(c: bool) -> void: events4.append(c))
	(m4.find_child("CorrectButton", true, false) as Button).pressed.emit()
	m4.queue_free()
	m4._process(5.0)
	await process_frame
	_check(events4.size() == 0, "Must not emit after modal is queued for deletion")

	# 5. Long prompt fits inside 1280x720
	var box_1280 := Control.new()
	box_1280.size = Vector2(1280.0, 720.0)
	root.add_child(box_1280)
	var m5 := QuestionModal.new()
	m5.setup(ctx, "K", _sample_question(true))
	box_1280.add_child(m5)
	await process_frame
	await process_frame
	var panel: PanelContainer = m5.find_child("ModalPanel", true, false)
	_check(panel.size.x <= 1280.0 and panel.size.y <= 720.0, "Modal must not overflow 1280x720: " + str(panel.size))
	box_1280.queue_free()

	if _failed:
		quit(1)
		return
	print("QUESTION MODAL TEST OK")
	quit(0)
