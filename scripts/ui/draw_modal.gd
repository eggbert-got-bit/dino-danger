class_name DrawModal
extends Control
## Modal dialog for drawing cards, banking points, swapping totals, and revealing rare cards.

signal finished

const OUTLINE_COLOR := Color(0, 0, 0, 0.85)

var _ctx: UiContext = null
var current_mode: String = "ready"


func setup(ctx: UiContext) -> void:
	_ctx = ctx
	set_anchors_preset(Control.PRESET_FULL_RECT)
	render_draw({}, "", "ready")


## mode: ready | points | ended | swap | rare
func render_draw(card: Dictionary, note: String, mode: String) -> void:
	current_mode = mode
	for c in get_children():
		c.queue_free()

	var dim := ColorRect.new()
	dim.color = Color(0, 0, 0, 0.76)
	dim.set_anchors_preset(Control.PRESET_FULL_RECT)
	add_child(dim)

	var center := CenterContainer.new()
	center.set_anchors_preset(Control.PRESET_FULL_RECT)
	add_child(center)

	var panel := PanelContainer.new()
	panel.custom_minimum_size = Vector2(1080.0, 0.0)
	panel.add_theme_stylebox_override("panel", UiTheme.slab_panel("modal"))
	center.add_child(panel)

	var margin := MarginContainer.new()
	margin.add_theme_constant_override("margin_left", 28)
	margin.add_theme_constant_override("margin_right", 28)
	margin.add_theme_constant_override("margin_top", 24)
	margin.add_theme_constant_override("margin_bottom", 24)
	panel.add_child(margin)

	var mid := HBoxContainer.new()
	mid.alignment = BoxContainer.ALIGNMENT_CENTER
	mid.add_theme_constant_override("separation", 36)
	margin.add_child(mid)

	# Left: pixel-framed card centerpiece with flip-in animation on draw
	var cv := CardView.new()
	cv.setup(_ctx, card, not card.is_empty())
	mid.add_child(cv)

	# Right: turn header, pending points badge, status note, and slab action buttons
	var side := VBoxContainer.new()
	side.custom_minimum_size = Vector2(560.0, 0.0)
	side.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	side.alignment = BoxContainer.ALIGNMENT_CENTER
	side.add_theme_constant_override("separation", 16)
	mid.add_child(side)

	var team_name := _ctx.game.names[_ctx.game.turn]
	var heading := UiTheme.label("%s: draw a card!" % team_name, 60, UiContext.ACCENT, true, _ctx)
	_apply_outline(heading, 6)
	side.add_child(heading)

	var pending_bar := PanelContainer.new()
	pending_bar.add_theme_stylebox_override("panel", UiTheme.slab_panel("panel"))
	var pending_lbl := _body_label("Points on the table: %d" % _ctx.game.pending, 34, UiContext.TEXT)
	pending_bar.add_child(pending_lbl)
	side.add_child(pending_bar)

	if note != "":
		side.add_child(_body_label(note, 36, UiContext.TEXT))

	var actions := VBoxContainer.new()
	actions.alignment = BoxContainer.ALIGNMENT_CENTER
	actions.add_theme_constant_override("separation", 12)
	side.add_child(actions)

	match mode:
		"ready":
			var d := UiTheme.slab_button("Draw a card", "primary", 42, Vector2(420, 80), true, _ctx)
			d.pressed.connect(do_draw)
			actions.add_child(d)
		"points":
			var take := UiTheme.slab_button("Take %d points" % _ctx.game.pending, "primary", 38, Vector2(420, 76), true, _ctx)
			take.pressed.connect(func() -> void:
				_ctx.game.bank_pending()
				finished.emit())
			var again := UiTheme.slab_button("Draw again", "secondary", 38, Vector2(420, 76), true, _ctx)
			again.pressed.connect(do_draw)
			actions.add_child(take)
			actions.add_child(again)
		"ended":
			var nxt := UiTheme.slab_button("Next team", "primary", 42, Vector2(420, 80), true, _ctx)
			nxt.pressed.connect(func() -> void: finished.emit())
			actions.add_child(nxt)
		"swap":
			actions.add_child(_body_label("Pick a team to swap totals with:", 30, UiContext.TEXT))
			for i in _ctx.game.names.size():
				if i == _ctx.game.turn:
					continue
				var b := UiTheme.slab_button("%s  (%d)" % [_ctx.game.names[i], _ctx.game.scores[i]], "change", 34, Vector2(420, 64), true, _ctx)
				b.pressed.connect(func() -> void:
					_ctx.game.swap_scores(i)
					render_draw({"kind": "change", "value": 0}, "Swapped totals with %s!" % _ctx.game.names[i], "points"))
				actions.add_child(b)
		"rare":
			var take5 := UiTheme.slab_button("Take 5 points", "primary", 38, Vector2(420, 76), true, _ctx)
			take5.pressed.connect(func() -> void:
				_ctx.game.pending += 5
				render_draw(card, "+5 points!", "points"))
			var reveal := UiTheme.slab_button("Reveal it!", "rare", 38, Vector2(420, 76), true, _ctx)
			reveal.pressed.connect(reveal_rare)
			actions.add_child(take5)
			actions.add_child(reveal)


func _body_label(text: String, size: int, color: Color) -> Label:
	var l := UiTheme.label(text, size, color, false, _ctx)
	if _ctx != null and _ctx.card_font != null:
		l.add_theme_font_override("font", _ctx.card_font)
	_apply_outline(l, 4)
	return l


func _apply_outline(lbl: Label, size: int) -> void:
	lbl.add_theme_constant_override("outline_size", size)
	lbl.add_theme_color_override("font_outline_color", OUTLINE_COLOR)


func do_draw() -> void:
	var card := _ctx.game.draw_card()
	match card["kind"]:
		"point":
			_ctx.game.pending += int(card["value"])
			render_draw(card, "+%d points on the table." % card["value"], "points")
		"hazard":
			_ctx.game.hazard()
			render_draw(card, "%s loses all points!" % _ctx.game.names[_ctx.game.turn], "ended")
		"all":
			_ctx.game.hazard_all()
			render_draw(card, "Every team loses all points!", "ended")
		"change":
			render_draw(card, "", "swap")
		"rare":
			render_draw(card, "You found a rare card!", "rare")


func reveal_rare() -> void:
	if randi() % 2 == 0:
		render_draw({"kind": "change", "value": 0}, "The rare card was CHANGE POINTS!", "swap")
	else:
		_ctx.game.hazard()
		render_draw({"kind": "hazard", "value": 0}, "The rare card was LOSE ALL POINTS!", "ended")
