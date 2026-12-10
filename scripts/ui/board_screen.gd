class_name BoardScreen
extends Control
## Main letter-board screen and team scoreboard.

signal letter_picked(letter: String)
signal end_game_pressed

const TILE_DEFAULT := 124
const TILE_GAP := 14
const BOARD_MAX_W := 1216.0
const BOARD_MAX_H := 540.0

var _ctx: UiContext = null


static func choose_columns(count: int) -> int:
	var best_cols := 7
	var best_rows := 999
	var best_last := -1
	for cols in range(3, 9):
		var rows := ceili(float(count) / float(cols))
		var rem := count % cols
		var last := cols if rem == 0 else rem
		if rows < best_rows or (rows == best_rows and last > best_last):
			best_rows = rows
			best_last = last
			best_cols = cols
	return best_cols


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
	box.add_theme_constant_override("separation", 20)
	margin.add_child(box)

	var top := HBoxContainer.new()
	var banner := UiTheme.label("%s: choose a letter!" % _ctx.game.names[_ctx.game.turn], 64, UiContext.ACCENT, true, _ctx)
	banner.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	top.add_child(banner)
	var end_btn := UiTheme.slab_button("End game", "secondary", 26, Vector2(180, 56), false, _ctx)
	end_btn.pressed.connect(func() -> void: end_game_pressed.emit())
	top.add_child(end_btn)
	box.add_child(top)

	var center := CenterContainer.new()
	center.size_flags_vertical = Control.SIZE_EXPAND_FILL
	box.add_child(center)

	var count := clampi(_ctx.letter_count, 1, GameState.LETTERS.length())
	var cols := choose_columns(count)
	var rows := ceili(float(count) / float(cols))
	var max_w := floori((BOARD_MAX_W - float((cols - 1) * TILE_GAP)) / float(cols))
	var max_h := floori((BOARD_MAX_H - float((rows - 1) * TILE_GAP)) / float(rows))
	var side := mini(TILE_DEFAULT, mini(max_w, max_h))
	var font_size := maxi(28, roundi(64.0 * float(side) / float(TILE_DEFAULT)))

	var grid_rows := VBoxContainer.new()
	grid_rows.alignment = BoxContainer.ALIGNMENT_CENTER
	grid_rows.add_theme_constant_override("separation", TILE_GAP)
	center.add_child(grid_rows)

	var idx := 0
	for _r in rows:
		var row_box := HBoxContainer.new()
		row_box.alignment = BoxContainer.ALIGNMENT_CENTER
		row_box.add_theme_constant_override("separation", TILE_GAP)
		for _c in cols:
			if idx >= count:
				break
			var letter := GameState.LETTERS[idx]
			idx += 1
			var is_used := _ctx.game.used.has(letter)
			var b := UiTheme.letter_tile(letter, is_used, Vector2(side, side), font_size, _ctx)
			if not is_used:
				b.pressed.connect(func() -> void: letter_picked.emit(letter))
			row_box.add_child(b)
		grid_rows.add_child(row_box)

	box.add_child(_scoreboard())


func _scoreboard() -> HBoxContainer:
	var row := HBoxContainer.new()
	row.alignment = BoxContainer.ALIGNMENT_CENTER
	row.add_theme_constant_override("separation", 16)
	for i in _ctx.game.names.size():
		var p := PanelContainer.new()
		var active := i == _ctx.game.turn
		p.add_theme_stylebox_override("panel", UiTheme.slab_panel("active" if active else "panel"))
		p.custom_minimum_size = Vector2(250, 0)
		var v := VBoxContainer.new()
		var fg := UiContext.DARK if active else UiContext.TEXT
		v.add_child(UiTheme.label(_ctx.game.names[i], 28, fg, false, _ctx))
		v.add_child(UiTheme.label(str(_ctx.game.scores[i]), 56, fg, true, _ctx))
		p.add_child(v)
		row.add_child(p)
	return row
