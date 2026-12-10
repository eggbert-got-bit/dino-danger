class_name ResultsScreen
extends Control
## Game over podium and Play again / Quit screen.

signal play_again
signal quit_pressed

var _ctx: UiContext = null


func setup(ctx: UiContext) -> void:
	_ctx = ctx
	set_anchors_preset(Control.PRESET_FULL_RECT)
	for c in get_children():
		c.queue_free()

	var margin := MarginContainer.new()
	margin.set_anchors_preset(Control.PRESET_FULL_RECT)
	for side in ["left", "right", "top", "bottom"]:
		margin.add_theme_constant_override("margin_" + side, 32)
	add_child(margin)

	var box := VBoxContainer.new()
	box.alignment = BoxContainer.ALIGNMENT_CENTER
	box.add_theme_constant_override("separation", 18)
	margin.add_child(box)

	var order := _ctx.game.ranking()
	box.add_child(UiTheme.label("GAME OVER", 110, UiContext.ACCENT, true, _ctx))
	if not order.is_empty():
		box.add_child(UiTheme.label("%s wins!" % _ctx.game.names[order[0]], 70, UiContext.TEXT, true, _ctx))

	var place := 1
	for idx in order:
		var p := PanelContainer.new()
		p.custom_minimum_size = Vector2(700, 0)
		var top := place == 1
		p.add_theme_stylebox_override("panel", UiTheme.slab_panel("active" if top else "panel"))
		var fg := UiContext.DARK if top else UiContext.TEXT
		var l := UiTheme.label("%d.  %s   -   %d points" % [place, _ctx.game.names[idx], _ctx.game.scores[idx]], 40, fg, false, _ctx)
		p.add_child(l)
		box.add_child(UiTheme.row([p]))
		place += 1

	var again := UiTheme.slab_button("Play again", "primary", 40, Vector2(320, 76), true, _ctx)
	again.pressed.connect(func() -> void: play_again.emit())
	var quit := UiTheme.slab_button("Quit", "secondary", 40, Vector2(220, 76), true, _ctx)
	quit.pressed.connect(func() -> void: quit_pressed.emit())
	box.add_child(UiTheme.row([again, quit], 24))
