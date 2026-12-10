class_name QuestionModal
extends Control
## Modal dialog displaying a question, revealable answer, and Correct/Wrong buttons.

signal answered(correct: bool)

var _ctx: UiContext = null


func setup(ctx: UiContext, letter: String = "A", q: Dictionary = {}) -> void:
	_ctx = ctx
	set_anchors_preset(Control.PRESET_FULL_RECT)
	for c in get_children():
		c.queue_free()

	var question := q
	if question.is_empty() and _ctx.bank != null:
		question = _ctx.bank.next_question()

	var dim := ColorRect.new()
	dim.color = Color(0, 0, 0, 0.72)
	dim.set_anchors_preset(Control.PRESET_FULL_RECT)
	add_child(dim)

	var center := CenterContainer.new()
	center.set_anchors_preset(Control.PRESET_FULL_RECT)
	add_child(center)

	var panel := PanelContainer.new()
	panel.custom_minimum_size = Vector2(1200.0, 0)
	panel.add_theme_stylebox_override("panel", UiTheme.slab_panel("modal"))
	center.add_child(panel)

	var margin := MarginContainer.new()
	for side in ["left", "right", "top", "bottom"]:
		margin.add_theme_constant_override("margin_" + side, 28)
	panel.add_child(margin)

	var box := VBoxContainer.new()
	box.add_theme_constant_override("separation", 18)
	margin.add_child(box)

	box.add_child(UiTheme.label("%s  -  letter %s" % [_ctx.game.names[_ctx.game.turn], letter], 40, UiContext.ACCENT, true, _ctx))
	var meta := ("%s  %s" % [question.get("category", ""), question.get("difficulty", "")]).strip_edges()
	if meta != "":
		box.add_child(UiTheme.label(meta.to_upper(), 22, UiContext.TEXT.darkened(0.3), false, _ctx))
	var prompt := UiTheme.label(str(question.get("prompt", "")), 54, UiContext.TEXT, false, _ctx)
	prompt.custom_minimum_size = Vector2(1100, 0)
	box.add_child(prompt)
	var prompt_ko := str(question.get("prompt_ko", ""))
	if prompt_ko != "":
		box.add_child(UiTheme.label(prompt_ko, 34, UiContext.TEXT.darkened(0.2), false, _ctx))

	var answer := UiTheme.label(str(question.get("correct_answer", "")), 60, UiContext.ACCENT, true, _ctx)
	answer.visible = false
	box.add_child(answer)
	var raw_variants: Variant = question.get("acceptable_variants", [])
	var variants: Array = raw_variants if raw_variants is Array else []
	var also := UiTheme.label("Also accept: " + ", ".join(variants.map(func(v: Variant) -> String: return str(v))), 26, UiContext.TEXT.darkened(0.2), false, _ctx)
	also.visible = false
	box.add_child(also)

	var show := UiTheme.slab_button("Show answer", "secondary", 36, Vector2(320, 72), true, _ctx)
	var right := UiTheme.slab_button("Correct!", "primary", 40, Vector2(280, 80), true, _ctx)
	var wrong := UiTheme.slab_button("Wrong", "danger", 40, Vector2(280, 80), true, _ctx)
	right.visible = false
	wrong.visible = false
	show.pressed.connect(func() -> void:
		answer.visible = true
		also.visible = variants.size() > 0
		show.visible = false
		right.visible = true
		wrong.visible = true)
	right.pressed.connect(func() -> void: answered.emit(true))
	wrong.pressed.connect(func() -> void: answered.emit(false))
	box.add_child(UiTheme.row([show, right, wrong], 24))
