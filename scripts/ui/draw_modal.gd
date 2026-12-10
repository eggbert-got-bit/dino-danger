class_name DrawModal
extends Control
## Modal dialog for drawing cards, banking points, swapping totals, and revealing rare cards.

signal finished

var _ctx: UiContext = null


func setup(ctx: UiContext) -> void:
	_ctx = ctx
	set_anchors_preset(Control.PRESET_FULL_RECT)
	render_draw({}, "", "ready")


## mode: ready | points | ended | swap | rare
func render_draw(card: Dictionary, note: String, mode: String) -> void:
	for c in get_children():
		c.queue_free()

	var dim := ColorRect.new()
	dim.color = Color(0, 0, 0, 0.72)
	dim.set_anchors_preset(Control.PRESET_FULL_RECT)
	add_child(dim)

	var center := CenterContainer.new()
	center.set_anchors_preset(Control.PRESET_FULL_RECT)
	add_child(center)

	var panel := PanelContainer.new()
	panel.custom_minimum_size = Vector2(1100.0, 0)
	panel.add_theme_stylebox_override("panel", UiTheme.slab_panel("modal"))
	center.add_child(panel)

	var margin := MarginContainer.new()
	for side in ["left", "right", "top", "bottom"]:
		margin.add_theme_constant_override("margin_" + side, 28)
	panel.add_child(margin)

	var box := VBoxContainer.new()
	box.add_theme_constant_override("separation", 18)
	margin.add_child(box)

	box.add_child(UiTheme.label("%s: draw a card!" % _ctx.game.names[_ctx.game.turn], 44, UiContext.ACCENT, true, _ctx))
	box.add_child(UiTheme.label("Points on the table this turn: %d" % _ctx.game.pending, 34, UiContext.TEXT, false, _ctx))

	var mid := HBoxContainer.new()
	mid.alignment = BoxContainer.ALIGNMENT_CENTER
	mid.add_theme_constant_override("separation", 30)
	var cv := CardView.new()
	cv.setup(_ctx, card)
	mid.add_child(cv)

	var side := VBoxContainer.new()
	side.custom_minimum_size = Vector2(520, 0)
	side.alignment = BoxContainer.ALIGNMENT_CENTER
	side.add_theme_constant_override("separation", 14)
	if note != "":
		side.add_child(UiTheme.label(note, 36, UiContext.TEXT, false, _ctx))
	mid.add_child(side)
	box.add_child(mid)

	match mode:
		"ready":
			var d := UiTheme.slab_button("Draw a card", "primary", 40, Vector2(300, 76), true, _ctx)
			d.pressed.connect(do_draw)
			side.add_child(d)
		"points":
			var take := UiTheme.slab_button("Take %d points" % _ctx.game.pending, "primary", 36, Vector2(360, 72), true, _ctx)
			take.pressed.connect(func() -> void:
				_ctx.game.bank_pending()
				finished.emit())
			var again := UiTheme.slab_button("Draw again", "secondary", 36, Vector2(360, 72), true, _ctx)
			again.pressed.connect(do_draw)
			side.add_child(take)
			side.add_child(again)
		"ended":
			var nxt := UiTheme.slab_button("Next team", "primary", 40, Vector2(320, 76), true, _ctx)
			nxt.pressed.connect(func() -> void: finished.emit())
			side.add_child(nxt)
		"swap":
			side.add_child(UiTheme.label("Pick a team to swap totals with:", 30, UiContext.TEXT, false, _ctx))
			for i in _ctx.game.names.size():
				if i == _ctx.game.turn:
					continue
				var b := UiTheme.slab_button("%s  (%d)" % [_ctx.game.names[i], _ctx.game.scores[i]], "change", 32, Vector2(360, 62), true, _ctx)
				b.pressed.connect(func() -> void:
					_ctx.game.swap_scores(i)
					render_draw({"kind": "change", "value": 0}, "Swapped totals with %s!" % _ctx.game.names[i], "points"))
				side.add_child(b)
		"rare":
			var take5 := UiTheme.slab_button("Take 5 points", "primary", 36, Vector2(360, 72), true, _ctx)
			take5.pressed.connect(func() -> void:
				_ctx.game.pending += 5
				render_draw(card, "+5 points!", "points"))
			var reveal := UiTheme.slab_button("Reveal it!", "rare", 36, Vector2(360, 72), true, _ctx)
			reveal.pressed.connect(reveal_rare)
			side.add_child(take5)
			side.add_child(reveal)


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
