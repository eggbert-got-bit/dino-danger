class_name BoardScreen
extends Control
## Main letter-board screen and team scoreboard with fossil slab art and animations.

signal letter_picked(letter: String)
signal end_game_pressed

const TILE_DEFAULT := 108
const TILE_GAP := 10
const BOARD_MAX_W := 1200.0
const BOARD_MAX_H := 468.0

const ANIM_FPS := 16.0
const DIG_FRAME_W := 33
const DIG_FRAME_H := 33
const DIG_FRAMES := 32
const PICK_FRAME_W := 65
const PICK_FRAME_H := 65
const PICK_FRAMES := 37
const PICK_SHAKE_END := 14
const PICK_FADE_END := 22

const LETTER_DX := 0.4
const LETTER_DY := 4.5

const GOLD_COLOR := Color("ffe27a")
const OUTLINE_DARK := Color("1c120a")

const FOOTPRINT_PATHS: Array[String] = [
	"res://assets/ui/footprint_sand.png",
	"res://assets/ui/footprint_clay.png",
	"res://assets/ui/footprint_slate.png",
	"res://assets/ui/footprint_moss.png",
]
const FOOTPRINT_HOT_PATH := "res://assets/ui/footprint_hot.png"
const DIG_STATIC_PATH := "res://assets/ui/dig.png"
const DIG_SHEET_PATH := "res://assets/ui/dig_sheet.png"
const PICK_SHEET_PATH := "res://assets/ui/dig_pick_sheet.png"
const SLAB_HEADER_PATH := "res://assets/ui/slab_header.png"
const SLAB_TEAM_PATH := "res://assets/ui/slab_team.png"
const SLAB_TEAM_HOT_PATH := "res://assets/ui/slab_team_hot.png"
const SLAB_BTN_PATH := "res://assets/ui/slab_btn.png"
const SLAB_BTN_HOT_PATH := "res://assets/ui/slab_btn_hot.png"

var _ctx: UiContext = null
var _anim_timer: Timer = null
var _anim_tick: int = 0
var _dig_sheet: Texture2D = null
var _pick_sheet: Texture2D = null
var _dig_static: Texture2D = null
var _footprint_texs: Array[Texture2D] = []
var _footprint_hot: Texture2D = null

var _dig_anims: Array[Dictionary] = []
var _active_pick: Dictionary = {}
var _tile_buttons: Dictionary = {}
var _end_button: Button = null
var _is_picking: bool = false
var _tile_side: int = TILE_DEFAULT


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
	_is_picking = false
	_active_pick = {}
	_dig_anims.clear()
	_tile_buttons.clear()
	_anim_tick = 0
	_load_textures()

	set_anchors_preset(Control.PRESET_FULL_RECT)
	texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	for c in get_children():
		c.queue_free()

	var margin := MarginContainer.new()
	margin.set_anchors_preset(Control.PRESET_FULL_RECT)
	margin.add_theme_constant_override("margin_left", 28)
	margin.add_theme_constant_override("margin_right", 28)
	margin.add_theme_constant_override("margin_top", 14)
	margin.add_theme_constant_override("margin_bottom", 14)
	add_child(margin)

	var box := VBoxContainer.new()
	box.add_theme_constant_override("separation", 12)
	margin.add_child(box)

	box.add_child(_build_header_bar())
	box.add_child(_build_letter_grid())
	box.add_child(_build_scoreboard())

	_anim_timer = Timer.new()
	_anim_timer.wait_time = 1.0 / ANIM_FPS
	_anim_timer.autostart = true
	_anim_timer.one_shot = false
	_anim_timer.timeout.connect(_on_anim_tick)
	add_child(_anim_timer)


func _load_textures() -> void:
	_footprint_texs.clear()
	for p in FOOTPRINT_PATHS:
		var t := _load_tex(p)
		if t != null:
			_footprint_texs.append(t)
	_footprint_hot = _load_tex(FOOTPRINT_HOT_PATH)
	_dig_static = _load_tex(DIG_STATIC_PATH)
	_dig_sheet = _load_tex(DIG_SHEET_PATH)
	_pick_sheet = _load_tex(PICK_SHEET_PATH)


func _load_tex(path: String) -> Texture2D:
	if ResourceLoader.exists(path):
		return load(path) as Texture2D
	return null


func _make_9slice(path: String, l: int, t: int, r: int, b: int, pad_l: int, pad_t: int, pad_r: int, pad_b: int) -> StyleBox:
	var tex := _load_tex(path)
	if tex == null:
		return UiTheme.slab_panel("panel")
	var sb := StyleBoxTexture.new()
	sb.texture = tex
	sb.texture_margin_left = l
	sb.texture_margin_top = t
	sb.texture_margin_right = r
	sb.texture_margin_bottom = b
	sb.axis_stretch_horizontal = StyleBoxTexture.AXIS_STRETCH_MODE_STRETCH
	sb.axis_stretch_vertical = StyleBoxTexture.AXIS_STRETCH_MODE_STRETCH
	sb.content_margin_left = pad_l
	sb.content_margin_top = pad_t
	sb.content_margin_right = pad_r
	sb.content_margin_bottom = pad_b
	return sb


func _styled_label(text: String, size: int, color: Color, outline_size: int = 4, use_display: bool = false) -> Label:
	var lbl := UiTheme.label(text, size, color, use_display, _ctx)
	if not use_display and _ctx != null and _ctx.card_font != null:
		lbl.add_theme_font_override("font", _ctx.card_font)
	if outline_size > 0:
		lbl.add_theme_color_override("font_outline_color", OUTLINE_DARK)
		lbl.add_theme_constant_override("outline_size", outline_size)
	lbl.autowrap_mode = TextServer.AUTOWRAP_OFF
	lbl.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	return lbl


func _build_header_bar() -> HBoxContainer:
	var top := HBoxContainer.new()
	top.alignment = BoxContainer.ALIGNMENT_CENTER
	top.add_theme_constant_override("separation", 16)

	var header_panel := PanelContainer.new()
	header_panel.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	header_panel.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	header_panel.custom_minimum_size = Vector2(0, 82)
	header_panel.add_theme_stylebox_override(
		"panel",
		_make_9slice(SLAB_HEADER_PATH, 24, 24, 24, 24, 20, 10, 20, 10)
	)

	var header_row := HBoxContainer.new()
	header_row.alignment = BoxContainer.ALIGNMENT_CENTER
	header_row.add_theme_constant_override("separation", 18)
	header_panel.add_child(header_row)

	header_row.add_child(_make_header_footprint())

	var team_name := _ctx.game.names[_ctx.game.turn]
	var banner := _styled_label(("%s: CHOOSE A LETTER!" % team_name).to_upper(), 56, GOLD_COLOR, 6, false)
	banner.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	header_row.add_child(banner)

	header_row.add_child(_make_header_footprint())

	top.add_child(header_panel)

	var end_btn := UiTheme.slab_button("END GAME", "secondary", 30, Vector2(176, 68), false, _ctx)
	end_btn.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	if _ctx != null and _ctx.card_font != null:
		end_btn.add_theme_font_override("font", _ctx.card_font)
	for key in ["font_color", "font_hover_color", "font_pressed_color"]:
		end_btn.add_theme_color_override(key, UiContext.PLAQUE_TEXT)
	end_btn.add_theme_color_override("font_outline_color", OUTLINE_DARK)
	end_btn.add_theme_constant_override("outline_size", 4)
	var btn_normal := _make_9slice(SLAB_BTN_PATH, 12, 12, 12, 12, 16, 8, 16, 8)
	var btn_hot := _make_9slice(SLAB_BTN_HOT_PATH, 12, 12, 12, 12, 16, 8, 16, 8)
	end_btn.add_theme_stylebox_override("normal", btn_normal)
	end_btn.add_theme_stylebox_override("hover", btn_hot)
	end_btn.add_theme_stylebox_override("pressed", btn_hot)
	end_btn.add_theme_stylebox_override("focus", btn_hot)
	end_btn.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	end_btn.pressed.connect(func() -> void: end_game_pressed.emit())
	_end_button = end_btn
	top.add_child(end_btn)

	return top


func _make_header_footprint() -> TextureRect:
	var tr := TextureRect.new()
	tr.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	tr.custom_minimum_size = Vector2(54, 54)
	tr.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	tr.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	tr.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	if _footprint_texs.size() > 0:
		tr.texture = _footprint_texs[0]
	return tr


func _build_letter_grid() -> CenterContainer:
	var center := CenterContainer.new()
	center.size_flags_vertical = Control.SIZE_EXPAND_FILL

	var count := clampi(_ctx.letter_count, 1, GameState.LETTERS.length())
	var cols := choose_columns(count)
	var rows := ceili(float(count) / float(cols))
	var max_w := floori((BOARD_MAX_W - float((cols - 1) * TILE_GAP)) / float(cols))
	var max_h := floori((BOARD_MAX_H - float((rows - 1) * TILE_GAP)) / float(rows))
	_tile_side = mini(TILE_DEFAULT, mini(max_w, max_h))
	var font_size := maxi(34, roundi(58.0 * float(_tile_side) / float(TILE_DEFAULT)))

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
			var is_used := _ctx.game.used.has(letter)
			var slot := _build_tile_slot(letter, idx, is_used, _tile_side, font_size)
			row_box.add_child(slot)
			idx += 1
		grid_rows.add_child(row_box)

	return center


func _build_tile_slot(letter: String, idx: int, is_used: bool, side: int, font_size: int) -> Control:
	var slot := Control.new()
	slot.custom_minimum_size = Vector2(side, side)
	slot.size = Vector2(side, side)
	slot.clip_contents = false
	slot.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST

	if is_used:
		_populate_dig_pit(slot, idx)
		return slot

	var btn := Button.new()
	btn.set_anchors_preset(Control.PRESET_FULL_RECT)
	btn.focus_mode = Control.FOCUS_NONE
	btn.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	btn.text = ""
	btn.mouse_default_cursor_shape = Control.CURSOR_POINTING_HAND

	var stone_tex: Texture2D = null
	if _footprint_texs.size() > 0:
		stone_tex = _footprint_texs[idx % _footprint_texs.size()]
	var normal_sb := _make_tile_style(stone_tex, "tile")
	var hot_sb := _make_tile_style(_footprint_hot, "tile_hover")
	btn.add_theme_stylebox_override("normal", normal_sb)
	btn.add_theme_stylebox_override("hover", hot_sb)
	btn.add_theme_stylebox_override("pressed", hot_sb)
	btn.add_theme_stylebox_override("focus", hot_sb)
	btn.add_theme_stylebox_override("disabled", normal_sb)
	slot.add_child(btn)

	var scale_px := float(side) / float(DIG_FRAME_W)
	var lbl := _styled_label(letter, font_size, UiContext.PLAQUE_TEXT, 5, false)
	lbl.mouse_filter = Control.MOUSE_FILTER_IGNORE
	lbl.set_anchors_preset(Control.PRESET_FULL_RECT)
	var dx := LETTER_DX * scale_px
	var dy := LETTER_DY * scale_px
	lbl.offset_left = dx
	lbl.offset_right = dx
	lbl.offset_top = dy
	lbl.offset_bottom = dy
	slot.add_child(lbl)

	btn.pressed.connect(func() -> void: _on_tile_pressed(letter, idx, slot, btn, lbl))
	_tile_buttons[letter] = btn
	return slot


func _make_tile_style(tex: Texture2D, fallback_kind: String) -> StyleBox:
	if tex == null:
		return UiTheme.slab_panel(fallback_kind)
	var sb := StyleBoxTexture.new()
	sb.texture = tex
	return sb


func _populate_dig_pit(slot: Control, seed_idx: int) -> void:
	var tr := TextureRect.new()
	tr.set_anchors_preset(Control.PRESET_FULL_RECT)
	tr.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	tr.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	tr.stretch_mode = TextureRect.STRETCH_SCALE
	tr.mouse_filter = Control.MOUSE_FILTER_IGNORE

	if _dig_sheet != null:
		var atlas := AtlasTexture.new()
		atlas.atlas = _dig_sheet
		var start_frame := (seed_idx * 5) % DIG_FRAMES
		atlas.region = Rect2(start_frame * DIG_FRAME_W, 0, DIG_FRAME_W, DIG_FRAME_H)
		tr.texture = atlas
		_dig_anims.append({"atlas": atlas, "frame": start_frame})
	elif _dig_static != null:
		tr.texture = _dig_static

	slot.add_child(tr)


func _on_tile_pressed(letter: String, idx: int, slot: Control, btn: Button, lbl: Label) -> void:
	if _is_picking:
		return
	_is_picking = true
	for b: Button in _tile_buttons.values():
		if is_instance_valid(b):
			b.disabled = true

	if _pick_sheet == null:
		btn.queue_free()
		lbl.queue_free()
		_populate_dig_pit(slot, idx)
		_is_picking = false
		letter_picked.emit(letter)
		return

	var overlay_size := float(_tile_side) * (float(PICK_FRAME_W) / float(DIG_FRAME_W))
	var pad := (overlay_size - float(_tile_side)) * 0.5
	var overlay := TextureRect.new()
	overlay.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	overlay.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	overlay.stretch_mode = TextureRect.STRETCH_SCALE
	overlay.mouse_filter = Control.MOUSE_FILTER_IGNORE
	overlay.position = Vector2(-pad, -pad)
	overlay.size = Vector2(overlay_size, overlay_size)
	overlay.z_index = 10

	var atlas := AtlasTexture.new()
	atlas.atlas = _pick_sheet
	atlas.region = Rect2(0, 0, PICK_FRAME_W, PICK_FRAME_H)
	overlay.texture = atlas
	slot.add_child(overlay)

	_active_pick = {
		"letter": letter,
		"idx": idx,
		"slot": slot,
		"btn": btn,
		"lbl": lbl,
		"base_pos": lbl.position,
		"overlay": overlay,
		"atlas": atlas,
		"frame": 0,
	}


func _on_anim_tick() -> void:
	_anim_tick += 1

	# Idle dug-pit animations run at 8 fps (every 2nd tick of the 16 fps timer).
	if _anim_tick % 2 == 0:
		for entry in _dig_anims:
			var next_frame: int = (int(entry["frame"]) + 1) % DIG_FRAMES
			entry["frame"] = next_frame
			var atlas: AtlasTexture = entry["atlas"]
			atlas.region = Rect2(next_frame * DIG_FRAME_W, 0, DIG_FRAME_W, DIG_FRAME_H)

	# Pickaxe break animation runs at 16 fps.
	if not _active_pick.is_empty():
		var frame: int = int(_active_pick["frame"]) + 1
		if frame >= PICK_FRAMES:
			_finish_pick_anim()
			return
		_active_pick["frame"] = frame
		var atlas: AtlasTexture = _active_pick["atlas"]
		atlas.region = Rect2(frame * PICK_FRAME_W, 0, PICK_FRAME_W, PICK_FRAME_H)

		var lbl: Label = _active_pick["lbl"]
		if is_instance_valid(lbl):
			var base_pos: Vector2 = _active_pick["base_pos"]
			if frame <= PICK_SHAKE_END:
				var sx := 3.0 if (frame % 2 == 0) else -3.0
				var sy := -2.0 if (frame % 3 == 0) else 2.0
				lbl.position = base_pos + Vector2(sx, sy)
			elif frame <= PICK_FADE_END:
				lbl.position = base_pos
				var t := float(frame - PICK_SHAKE_END) / float(PICK_FADE_END - PICK_SHAKE_END)
				lbl.modulate.a = clampf(1.0 - t, 0.0, 1.0)
			else:
				lbl.modulate.a = 0.0


func _finish_pick_anim() -> void:
	var letter: String = _active_pick["letter"]
	var idx: int = int(_active_pick["idx"])
	var slot: Control = _active_pick["slot"]
	var btn: Button = _active_pick["btn"]
	var lbl: Label = _active_pick["lbl"]
	var overlay: TextureRect = _active_pick["overlay"]
	_active_pick = {}
	_is_picking = false

	if is_instance_valid(btn):
		btn.queue_free()
	if is_instance_valid(lbl):
		lbl.queue_free()
	if is_instance_valid(overlay):
		overlay.queue_free()
	if is_instance_valid(slot):
		_populate_dig_pit(slot, idx)

	letter_picked.emit(letter)


func _build_scoreboard() -> HBoxContainer:
	var row := HBoxContainer.new()
	row.alignment = BoxContainer.ALIGNMENT_CENTER
	row.add_theme_constant_override("separation", 14)

	var team_count := _ctx.game.names.size()
	var card_w := mini(240, floori((BOARD_MAX_W - float((team_count - 1) * 14)) / float(maxi(1, team_count))))

	for i in team_count:
		var active := i == _ctx.game.turn
		var p := PanelContainer.new()
		p.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		p.custom_minimum_size = Vector2(card_w, 102)
		var slab_path := SLAB_TEAM_HOT_PATH if active else SLAB_TEAM_PATH
		p.add_theme_stylebox_override(
			"panel",
			_make_9slice(slab_path, 24, 42, 24, 24, 14, 6, 14, 8)
		)

		var v := VBoxContainer.new()
		v.alignment = BoxContainer.ALIGNMENT_CENTER
		v.add_theme_constant_override("separation", 2)

		var name_color := GOLD_COLOR if active else UiContext.PLAQUE_TEXT
		var score_color := GOLD_COLOR if active else UiContext.PLAQUE_TEXT
		var name_lbl := _styled_label(_ctx.game.names[i].to_upper(), 28, name_color, 4, false)
		name_lbl.custom_minimum_size = Vector2(0, 32)
		var score_lbl := _styled_label(str(_ctx.game.scores[i]), 52, score_color, 5, false)
		v.add_child(name_lbl)
		v.add_child(score_lbl)
		p.add_child(v)
		row.add_child(p)

	return row
