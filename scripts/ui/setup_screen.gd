class_name SetupScreen
extends Control
## Title and team setup screen (Layout A: animated volcano bg, animated logo,
## TEAMS 2..6 selector, sand-slab name fields, bank status, LOAD BANK, START, sound toggle).

signal start_pressed(team_names: Array[String])
signal sound_toggled(on: bool)

const BG_SHEET_PATH := "res://assets/ui/bg/bg_sheet.png"
const BG_FRAMES := 48
const BG_FRAME_W := 640
const BG_FRAME_H := 360
const BG_FPS := 12.0

const LOGO_SHEET_PATH := "res://assets/ui/title/logo_sheet.png"
const LOGO_FRAMES := 32
const LOGO_FRAME_W := 224
const LOGO_FRAME_H := 84
const LOGO_FPS := 8.0

const SLAB_BTN_PATH := "res://assets/ui/slab_btn.png"
const SLAB_BTN_HOT_PATH := "res://assets/ui/slab_btn_hot.png"

const OUTLINE_COLOR := Color("17120d")
const SAND_BG := Color("d6c08a")
const SAND_HI := Color("ecdcae")
const PIT_BG := Color("28180b")
const SUBTITLE_BG := Color("241911")
const GOLD_TEXT := Color("ffe27a")

const TEAM_COLORS: Array[Color] = [
	Color("ef4444"),
	Color("3b82f6"),
	Color("22c55e"),
	Color("c084fc"),
	Color("f59e0b"),
	Color("06b6d4"),
]

var _ctx: UiContext = null
var _start_btn: Button = null
var _load_btn: Button = null
var _bank_label: Label = null
var _names_grid: GridContainer = null
var _count_buttons: Array[Button] = []
var _name_edits: Array[LineEdit] = []
var _sound_btn: Button = null
var _sound_icon: Control = null
var _sound_on: bool = true

var _bg_sheet_img: Image = null
var _bg_frame_img: Image = null
var _bg_tex: ImageTexture = null
var _bg_elapsed: float = 0.0
var _bg_frame: int = 0

var _logo_atlas: AtlasTexture = null
var _logo_elapsed: float = 0.0
var _logo_frame: int = 0

var _tex_slab_btn: Texture2D = null
var _tex_slab_btn_hot: Texture2D = null


class _SpeakerIcon extends Control:
	var sound_on: bool = true

	func _init() -> void:
		mouse_filter = Control.MOUSE_FILTER_IGNORE
		set_anchors_preset(Control.PRESET_FULL_RECT)

	func _draw() -> void:
		var s := size
		var cx := s.x * 0.5
		var cy := s.y * 0.44
		var fg := OUTLINE_COLOR if sound_on else Color("6e5a34")
		var accent := Color("22c55e") if sound_on else Color("dc2626")

		# Speaker body (pixel-crisp polygon)
		var box_rect := Rect2(cx - 24.0, cy - 10.0, 12.0, 20.0)
		draw_rect(box_rect, fg, true)
		var cone := PackedVector2Array([
			Vector2(cx - 12.0, cy - 10.0),
			Vector2(cx + 4.0, cy - 22.0),
			Vector2(cx + 4.0, cy + 22.0),
			Vector2(cx - 12.0, cy + 10.0),
		])
		draw_colored_polygon(cone, fg)

		if sound_on:
			# Two stepped sound wave arcs
			draw_rect(Rect2(cx + 10.0, cy - 10.0, 5.0, 20.0), accent, true)
			draw_rect(Rect2(cx + 18.0, cy - 17.0, 5.0, 34.0), accent, true)
		else:
			# Bold X for muted
			draw_line(Vector2(cx + 10.0, cy - 12.0), Vector2(cx + 26.0, cy + 12.0), accent, 5.0)
			draw_line(Vector2(cx + 26.0, cy - 12.0), Vector2(cx + 10.0, cy + 12.0), accent, 5.0)


func setup(ctx: UiContext) -> void:
	_ctx = ctx
	set_anchors_preset(Control.PRESET_FULL_RECT)
	_count_buttons.clear()
	_name_edits.clear()
	_bg_sheet_img = null
	_bg_frame_img = null
	_bg_tex = null
	_logo_atlas = null
	_bg_elapsed = 0.0
	_bg_frame = 0
	_logo_elapsed = 0.0
	_logo_frame = 0
	for c in get_children():
		c.queue_free()

	_tex_slab_btn = _load_tex(SLAB_BTN_PATH)
	_tex_slab_btn_hot = _load_tex(SLAB_BTN_HOT_PATH)

	_build_background()
	_build_content()
	_build_sound_toggle()


func _process(delta: float) -> void:
	if _bg_sheet_img != null and _bg_frame_img != null and _bg_tex != null:
		_bg_elapsed += delta
		var next_bg := int(floor(_bg_elapsed * BG_FPS)) % BG_FRAMES
		if next_bg != _bg_frame:
			_bg_frame = next_bg
			_bg_frame_img.blit_rect(
				_bg_sheet_img,
				Rect2i(_bg_frame * BG_FRAME_W, 0, BG_FRAME_W, BG_FRAME_H),
				Vector2i.ZERO
			)
			_bg_tex.update(_bg_frame_img)

	if _logo_atlas != null:
		_logo_elapsed += delta
		var next_logo := int(floor(_logo_elapsed * LOGO_FPS)) % LOGO_FRAMES
		if next_logo != _logo_frame:
			_logo_frame = next_logo
			_logo_atlas.region = Rect2(_logo_frame * LOGO_FRAME_W, 0, LOGO_FRAME_W, LOGO_FRAME_H)


func _load_tex(path: String) -> Texture2D:
	if ResourceLoader.exists(path):
		var res := load(path)
		if res is Texture2D:
			return res
	return null


func _build_background() -> void:
	# bg_sheet.png is 30720x360 (> 16384 GLES3 max texture width), so load as Image
	# in RAM and blit the active 640x360 frame into a single ImageTexture.
	var abs_path := ProjectSettings.globalize_path(BG_SHEET_PATH)
	if FileAccess.file_exists(abs_path):
		var img := Image.load_from_file(abs_path)
		if img != null and not img.is_empty():
			_bg_sheet_img = img
			_bg_frame_img = Image.create(BG_FRAME_W, BG_FRAME_H, false, img.get_format())
			_bg_frame_img.blit_rect(
				_bg_sheet_img,
				Rect2i(0, 0, BG_FRAME_W, BG_FRAME_H),
				Vector2i.ZERO
			)
			_bg_tex = ImageTexture.create_from_image(_bg_frame_img)
			var bg_rect := TextureRect.new()
			bg_rect.texture = _bg_tex
			bg_rect.set_anchors_preset(Control.PRESET_FULL_RECT)
			bg_rect.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
			bg_rect.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_COVERED
			bg_rect.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
			bg_rect.mouse_filter = Control.MOUSE_FILTER_IGNORE
			add_child(bg_rect)
	if _bg_tex == null:
		var fallback := ColorRect.new()
		fallback.color = UiContext.BG
		fallback.set_anchors_preset(Control.PRESET_FULL_RECT)
		fallback.mouse_filter = Control.MOUSE_FILTER_IGNORE
		add_child(fallback)

	var scrim := ColorRect.new()
	scrim.color = Color(0.06, 0.08, 0.11, 0.20)
	scrim.set_anchors_preset(Control.PRESET_FULL_RECT)
	scrim.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(scrim)


func _build_content() -> void:
	var margin := MarginContainer.new()
	margin.set_anchors_preset(Control.PRESET_FULL_RECT)
	margin.add_theme_constant_override("margin_left", 32)
	margin.add_theme_constant_override("margin_right", 32)
	margin.add_theme_constant_override("margin_top", 10)
	margin.add_theme_constant_override("margin_bottom", 14)
	add_child(margin)

	var vbox := VBoxContainer.new()
	vbox.alignment = BoxContainer.ALIGNMENT_CENTER
	vbox.add_theme_constant_override("separation", 10)
	margin.add_child(vbox)

	# 1. Animated pixel-art DINO DANGER logo
	vbox.add_child(_build_logo())

	# 2. Subtitle pill
	vbox.add_child(UiTheme.row([_build_subtitle_pill()], 0))

	# 3. TEAMS 2..6 selector bar
	vbox.add_child(UiTheme.row([_build_teams_bar()], 0))

	# 4. Team name slabs (1 row for 2..4, 2 rows of 3 for 5..6)
	var names_center := HBoxContainer.new()
	names_center.alignment = BoxContainer.ALIGNMENT_CENTER
	_names_grid = GridContainer.new()
	_names_grid.add_theme_constant_override("h_separation", 14)
	_names_grid.add_theme_constant_override("v_separation", 10)
	names_center.add_child(_names_grid)
	vbox.add_child(names_center)
	_rebuild_names()

	# 5. Question bank status + LOAD BANK button
	var file_dialog := FileDialog.new()
	file_dialog.file_mode = FileDialog.FILE_MODE_OPEN_FILE
	file_dialog.access = FileDialog.ACCESS_FILESYSTEM
	file_dialog.use_native_dialog = true
	file_dialog.filters = PackedStringArray(["*.json ; Question bank"])
	file_dialog.file_selected.connect(func(path: String) -> void:
		_ctx.bank_msg = _ctx.bank.load_file(path)
		if _bank_label != null:
			_bank_label.text = _bank_text()
		_refresh_start())
	margin.add_child(file_dialog)

	var bank_pill := PanelContainer.new()
	bank_pill.add_theme_stylebox_override("panel", _inset_box(SUBTITLE_BG, 18, 10))
	bank_pill.custom_minimum_size = Vector2(360, 64)
	_bank_label = _ui_label(_bank_text(), 28, UiContext.PLAQUE_TEXT)
	_bank_label.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	bank_pill.add_child(_bank_label)

	_load_btn = UiTheme.slab_button("LOAD BANK...", "secondary", 30, Vector2(230, 64), false, _ctx)
	_apply_clay_button_style(_load_btn, false)
	_load_btn.pressed.connect(func() -> void: file_dialog.popup_centered_ratio(0.6))
	vbox.add_child(UiTheme.row([bank_pill, _load_btn], 14))

	# 6. Big green START button
	_start_btn = UiTheme.slab_button("▶ START", "primary", 46, Vector2(360, 82), false, _ctx)
	_apply_start_button_style(_start_btn)
	_start_btn.pressed.connect(_on_start)
	_refresh_start()
	vbox.add_child(UiTheme.row([_start_btn], 0))


func _build_logo() -> Control:
	var holder := HBoxContainer.new()
	holder.alignment = BoxContainer.ALIGNMENT_CENTER
	var logo_tex := _load_tex(LOGO_SHEET_PATH)
	if logo_tex != null:
		_logo_atlas = AtlasTexture.new()
		_logo_atlas.atlas = logo_tex
		_logo_atlas.region = Rect2(0, 0, LOGO_FRAME_W, LOGO_FRAME_H)
		var rect := TextureRect.new()
		rect.texture = _logo_atlas
		rect.custom_minimum_size = Vector2(560, 210)
		rect.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		rect.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
		rect.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		rect.mouse_filter = Control.MOUSE_FILTER_IGNORE
		holder.add_child(rect)
	else:
		holder.add_child(UiTheme.label("DINO DANGER", 96, UiContext.ACCENT, true, _ctx))
	return holder


func _build_subtitle_pill() -> Control:
	var pill := PanelContainer.new()
	pill.add_theme_stylebox_override("panel", _inset_box(SUBTITLE_BG, 24, 6))
	var lbl := _ui_label("DINO ISLAND REVIEW GAME", 32, GOLD_TEXT)
	pill.add_child(lbl)
	return pill


func _build_teams_bar() -> Control:
	var bar := PanelContainer.new()
	bar.add_theme_stylebox_override("panel", _sand_slab_box(18, 8))

	var row := HBoxContainer.new()
	row.alignment = BoxContainer.ALIGNMENT_CENTER
	row.add_theme_constant_override("separation", 12)
	bar.add_child(row)

	var lbl := _ui_label("TEAMS", 34, UiContext.PARCHMENT_TEXT)
	lbl.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	row.add_child(lbl)

	var btn_row := HBoxContainer.new()
	btn_row.add_theme_constant_override("separation", 8)
	row.add_child(btn_row)

	_count_buttons.clear()
	for n in range(2, 7):
		var b := UiTheme.slab_button(str(n), "secondary", 32, Vector2(56, 52), false, _ctx)
		var count_val := n
		b.pressed.connect(func() -> void: _set_team_count(count_val))
		btn_row.add_child(b)
		_count_buttons.append(b)

	_refresh_count_buttons()
	return bar


func _set_team_count(count: int) -> void:
	_ctx.team_count = clampi(count, 2, 6)
	_refresh_count_buttons()
	_rebuild_names()


func _refresh_count_buttons() -> void:
	for i in _count_buttons.size():
		var count_val := i + 2
		_apply_clay_button_style(_count_buttons[i], count_val == _ctx.team_count)


func _rebuild_names() -> void:
	if _names_grid == null:
		return
	for c in _names_grid.get_children():
		c.queue_free()
	_name_edits.clear()

	var compact := _ctx.team_count > 4
	_names_grid.columns = 3 if compact else _ctx.team_count
	var slab_w := 280 if compact else (280 if _ctx.team_count <= 3 else 246)
	var input_h := 46 if compact else 54

	for i in _ctx.team_count:
		var slot := PanelContainer.new()
		slot.custom_minimum_size = Vector2(slab_w, 0)
		slot.add_theme_stylebox_override("panel", _sand_slab_box(10, 6 if compact else 8))

		var col := VBoxContainer.new()
		col.add_theme_constant_override("separation", 4 if compact else 6)
		slot.add_child(col)

		var tag_row := HBoxContainer.new()
		tag_row.add_theme_constant_override("separation", 8)
		col.add_child(tag_row)

		var pip_panel := PanelContainer.new()
		pip_panel.custom_minimum_size = Vector2(16, 16)
		pip_panel.size_flags_vertical = Control.SIZE_SHRINK_CENTER
		var pip_sb := StyleBoxFlat.new()
		pip_sb.bg_color = TEAM_COLORS[i % TEAM_COLORS.size()]
		pip_sb.set_border_width_all(3)
		pip_sb.border_color = OUTLINE_COLOR
		pip_panel.add_theme_stylebox_override("panel", pip_sb)
		tag_row.add_child(pip_panel)

		var tag := _ui_label("TEAM %d" % (i + 1), 24, UiContext.PARCHMENT_TEXT)
		tag.horizontal_alignment = HORIZONTAL_ALIGNMENT_LEFT
		tag_row.add_child(tag)

		var le := LineEdit.new()
		le.text = _ctx.team_names[i]
		le.custom_minimum_size = Vector2(0, input_h)
		le.add_theme_font_size_override("font_size", 30)
		if _ctx.card_font != null:
			le.add_theme_font_override("font", _ctx.card_font)
		le.add_theme_color_override("font_color", UiContext.PLAQUE_TEXT)
		le.add_theme_color_override("caret_color", GOLD_TEXT)
		le.add_theme_stylebox_override("normal", _inset_box(PIT_BG, 12, 6))
		le.add_theme_stylebox_override("focus", _inset_box(PIT_BG.lightened(0.08), 12, 6, GOLD_TEXT))
		var idx := i
		le.text_changed.connect(func(t: String) -> void: _ctx.team_names[idx] = t)
		col.add_child(le)
		_name_edits.append(le)

		_names_grid.add_child(slot)


func _build_sound_toggle() -> void:
	_sound_btn = Button.new()
	_sound_btn.focus_mode = Control.FOCUS_NONE
	_sound_btn.custom_minimum_size = Vector2(96, 96)
	_sound_btn.set_anchors_preset(Control.PRESET_TOP_RIGHT)
	_sound_btn.offset_left = -116.0
	_sound_btn.offset_top = 20.0
	_sound_btn.offset_right = -20.0
	_sound_btn.offset_bottom = 116.0
	_sound_btn.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	_sound_btn.tooltip_text = "Toggle sound"
	_apply_clay_button_style(_sound_btn, false)
	_sound_btn.pressed.connect(_on_sound_toggle)

	var icon := _SpeakerIcon.new()
	icon.sound_on = _sound_on
	_sound_btn.add_child(icon)
	_sound_icon = icon

	var lbl := _ui_label("ON", 22, OUTLINE_COLOR)
	lbl.set_anchors_preset(Control.PRESET_BOTTOM_WIDE)
	lbl.offset_top = -28.0
	lbl.offset_bottom = -4.0
	lbl.mouse_filter = Control.MOUSE_FILTER_IGNORE
	lbl.name = "StateLabel"
	_sound_btn.add_child(lbl)

	add_child(_sound_btn)


func _on_sound_toggle() -> void:
	_sound_on = not _sound_on
	if _sound_icon is _SpeakerIcon:
		(_sound_icon as _SpeakerIcon).sound_on = _sound_on
		_sound_icon.queue_redraw()
	var lbl := _sound_btn.get_node_or_null("StateLabel") as Label
	if lbl != null:
		lbl.text = "ON" if _sound_on else "OFF"
	sound_toggled.emit(_sound_on)


func _ui_label(text: String, size: int, color: Color) -> Label:
	var l := UiTheme.label(text, size, color, false, _ctx)
	if _ctx != null and _ctx.card_font != null:
		l.add_theme_font_override("font", _ctx.card_font)
	l.autowrap_mode = TextServer.AUTOWRAP_OFF
	return l


func _sand_slab_box(pad_x: int, pad_y: int) -> StyleBoxFlat:
	var sb := StyleBoxFlat.new()
	sb.bg_color = SAND_BG
	sb.set_border_width_all(4)
	sb.border_color = OUTLINE_COLOR
	sb.shadow_color = Color(0.09, 0.07, 0.05, 0.85)
	sb.shadow_size = 0
	sb.shadow_offset = Vector2(0, 5)
	sb.content_margin_left = pad_x
	sb.content_margin_right = pad_x
	sb.content_margin_top = pad_y
	sb.content_margin_bottom = pad_y
	return sb


func _inset_box(bg: Color, pad_x: int, pad_y: int, border: Color = OUTLINE_COLOR) -> StyleBoxFlat:
	var sb := StyleBoxFlat.new()
	sb.bg_color = bg
	sb.set_border_width_all(4)
	sb.border_color = border
	sb.content_margin_left = pad_x
	sb.content_margin_right = pad_x
	sb.content_margin_top = pad_y
	sb.content_margin_bottom = pad_y
	return sb


func _nine_slice(tex: Texture2D, margin: int) -> StyleBoxTexture:
	var sb := StyleBoxTexture.new()
	sb.texture = tex
	sb.texture_margin_left = margin
	sb.texture_margin_top = margin
	sb.texture_margin_right = margin
	sb.texture_margin_bottom = margin
	sb.axis_stretch_horizontal = StyleBoxTexture.AXIS_STRETCH_MODE_STRETCH
	sb.axis_stretch_vertical = StyleBoxTexture.AXIS_STRETCH_MODE_STRETCH
	return sb


func _apply_clay_button_style(b: Button, active: bool) -> void:
	b.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	if _ctx != null and _ctx.card_font != null:
		b.add_theme_font_override("font", _ctx.card_font)
	for key in ["font_color", "font_hover_color", "font_pressed_color"]:
		b.add_theme_color_override(key, OUTLINE_COLOR)

	if active:
		var act := StyleBoxFlat.new()
		act.bg_color = GOLD_TEXT
		act.set_border_width_all(4)
		act.border_color = OUTLINE_COLOR
		act.content_margin_left = 10
		act.content_margin_right = 10
		act.content_margin_top = 4
		act.content_margin_bottom = 4
		b.add_theme_stylebox_override("normal", act)
		b.add_theme_stylebox_override("hover", act)
		b.add_theme_stylebox_override("pressed", act)
	elif _tex_slab_btn != null and _tex_slab_btn_hot != null:
		b.add_theme_stylebox_override("normal", _nine_slice(_tex_slab_btn, 12))
		b.add_theme_stylebox_override("hover", _nine_slice(_tex_slab_btn_hot, 12))
		b.add_theme_stylebox_override("pressed", _nine_slice(_tex_slab_btn_hot, 12))
	else:
		var flat := _inset_box(Color("cc8e5e"), 10, 4)
		b.add_theme_stylebox_override("normal", flat)
		b.add_theme_stylebox_override("hover", _inset_box(Color("dca274"), 10, 4))
		b.add_theme_stylebox_override("pressed", _inset_box(Color("b57848"), 10, 4))


func _apply_start_button_style(b: Button) -> void:
	if _ctx != null and _ctx.card_font != null:
		b.add_theme_font_override("font", _ctx.card_font)
	for key in ["font_color", "font_hover_color", "font_pressed_color"]:
		b.add_theme_color_override(key, UiContext.DARK)
	b.add_theme_color_override("font_disabled_color", UiContext.DARK.lerp(UiContext.ACCENT, 0.5))

	var normal := _inset_box(UiContext.ACCENT, 20, 8)
	normal.shadow_color = Color(0.09, 0.07, 0.05, 0.9)
	normal.shadow_offset = Vector2(0, 5)
	var hover := _inset_box(UiContext.ACCENT.lightened(0.15), 20, 8)
	hover.shadow_color = normal.shadow_color
	hover.shadow_offset = Vector2(0, 5)
	var pressed := _inset_box(UiContext.ACCENT.darkened(0.15), 20, 8)
	var disabled := _inset_box(UiContext.ACCENT.darkened(0.55), 20, 8)

	b.add_theme_stylebox_override("normal", normal)
	b.add_theme_stylebox_override("hover", hover)
	b.add_theme_stylebox_override("pressed", pressed)
	b.add_theme_stylebox_override("disabled", disabled)


func _bank_text() -> String:
	if _ctx.bank_msg != "":
		return "Bank problem: %s" % _ctx.bank_msg
	return "Bank: %d questions (%s)" % [_ctx.bank.questions.size(), _ctx.bank.bank_id]


func _refresh_start() -> void:
	if _start_btn != null:
		_start_btn.disabled = _ctx.bank.questions.is_empty()


func _on_start() -> void:
	var names: Array[String] = []
	for i in _ctx.team_count:
		var n := _ctx.team_names[i].strip_edges()
		names.append(n if n != "" else "Team %d" % (i + 1))
	start_pressed.emit(names)
