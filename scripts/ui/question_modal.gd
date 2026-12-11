class_name QuestionModal
extends Control
## Modal dialog displaying a question, revealable answer, and Correct/Wrong buttons
## with a 3-second misclick-undo window.

signal answered(correct: bool)

const SLAB_HEADER_PATH := "res://assets/ui/slab_header.png"
const FOOTPRINT_SAND_PATH := "res://assets/ui/footprint_sand.png"
const UNDO_DURATION_DEFAULT := 3.0

var undo_duration: float = UNDO_DURATION_DEFAULT

var _ctx: UiContext = null
var _emitted: bool = false
var _pending_choice: int = -1 # -1 = none, 0 = wrong, 1 = correct
var _undo_remaining: float = 0.0

var _panel: PanelContainer = null
var _prompt_label: Label = null
var _answer_label: Label = null
var _also_label: Label = null
var _show_btn: Button = null
var _right_btn: Button = null
var _wrong_btn: Button = null
var _undo_btn: Button = null
var _undo_row: VBoxContainer = null
var _drain_bar: ProgressBar = null
var _undo_hint: Label = null

var _right_normal_sb: StyleBox = null
var _wrong_normal_sb: StyleBox = null


func setup(ctx: UiContext, letter: String = "A", q: Dictionary = {}) -> void:
	_ctx = ctx
	_emitted = false
	_pending_choice = -1
	_undo_remaining = 0.0
	set_process(false)

	set_anchors_preset(Control.PRESET_FULL_RECT)
	for c in get_children():
		c.queue_free()

	var question := q
	if question.is_empty() and _ctx != null and _ctx.bank != null:
		question = _ctx.bank.next_question()

	# Dimmed backdrop
	var dim := ColorRect.new()
	dim.name = "Backdrop"
	dim.color = Color(0.03, 0.06, 0.04, 0.78)
	dim.set_anchors_preset(Control.PRESET_FULL_RECT)
	add_child(dim)

	# Outer margin keeps the modal strictly inside 1280x720 with breathing room
	var outer := MarginContainer.new()
	outer.set_anchors_preset(Control.PRESET_FULL_RECT)
	outer.add_theme_constant_override("margin_left", 40)
	outer.add_theme_constant_override("margin_right", 40)
	outer.add_theme_constant_override("margin_top", 24)
	outer.add_theme_constant_override("margin_bottom", 24)
	add_child(outer)

	# Sand slab modal panel (bounded by outer margins so it never overflows 1280x720)
	_panel = PanelContainer.new()
	_panel.name = "ModalPanel"
	_panel.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	_panel.custom_minimum_size = Vector2(1160.0, 0.0)
	_panel.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	_panel.size_flags_vertical = Control.SIZE_EXPAND_FILL
	_panel.add_theme_stylebox_override("panel", _make_sand_slab_style())
	outer.add_child(_panel)

	var pad := MarginContainer.new()
	pad.add_theme_constant_override("margin_left", 32)
	pad.add_theme_constant_override("margin_right", 32)
	pad.add_theme_constant_override("margin_top", 24)
	pad.add_theme_constant_override("margin_bottom", 24)
	_panel.add_child(pad)

	var root_box := VBoxContainer.new()
	root_box.add_theme_constant_override("separation", 14)
	pad.add_child(root_box)

	# --- Header: Team name + Letter badge + Category/Difficulty tag ---
	var header := HBoxContainer.new()
	header.alignment = BoxContainer.ALIGNMENT_CENTER
	header.add_theme_constant_override("separation", 20)
	root_box.add_child(header)

	var team_name := "Team 1"
	if _ctx != null and _ctx.game != null and _ctx.game.names.size() > _ctx.game.turn:
		team_name = _ctx.game.names[_ctx.game.turn]

	var team_lbl := _make_label(team_name, 44, UiContext.ACCENT, true)
	team_lbl.name = "TeamLabel"
	team_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_LEFT
	team_lbl.autowrap_mode = TextServer.AUTOWRAP_OFF
	header.add_child(team_lbl)

	var letter_badge := _make_letter_badge(letter)
	header.add_child(letter_badge)

	var cat := str(question.get("category", "")).strip_edges()
	var diff := str(question.get("difficulty", "")).strip_edges()
	var meta_parts: PackedStringArray = []
	if cat != "":
		meta_parts.append(cat.to_upper())
	if diff != "":
		meta_parts.append(diff.to_upper())
	if meta_parts.size() > 0:
		var tag_panel := PanelContainer.new()
		tag_panel.name = "MetaTag"
		tag_panel.add_theme_stylebox_override("panel", UiTheme.box(UiContext.TILE, 12, UiContext.ACCENT, 2))
		var tag_lbl := _make_label("  •  ".join(meta_parts), 28, UiContext.PLAQUE_TEXT, false)
		tag_lbl.autowrap_mode = TextServer.AUTOWRAP_OFF
		tag_panel.add_child(tag_lbl)
		header.add_child(tag_panel)

	# --- Scrollable body so very long prompts never overflow 1280x720 ---
	var body_scroll := ScrollContainer.new()
	body_scroll.name = "BodyScroll"
	body_scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	body_scroll.vertical_scroll_mode = ScrollContainer.SCROLL_MODE_AUTO
	body_scroll.custom_minimum_size = Vector2(1060.0, 260.0)
	body_scroll.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	body_scroll.size_flags_vertical = Control.SIZE_EXPAND_FILL
	root_box.add_child(body_scroll)

	var body_box := VBoxContainer.new()
	body_box.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	body_box.add_theme_constant_override("separation", 12)
	body_scroll.add_child(body_box)

	# Prompt (54 px or more, wraps cleanly)
	_prompt_label = _make_label(str(question.get("prompt", "")), 56, UiContext.PLAQUE_TEXT, false)
	_prompt_label.name = "PromptLabel"
	_prompt_label.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_prompt_label.custom_minimum_size = Vector2(1040.0, 0.0)
	body_box.add_child(_prompt_label)

	# Korean line beneath prompt (uses default system font fallback for Hangul)
	var prompt_ko := str(question.get("prompt_ko", "")).strip_edges()
	if prompt_ko != "":
		var ko_lbl := UiTheme.label(prompt_ko, 34, UiContext.PLAQUE_TEXT.darkened(0.12), false, _ctx)
		ko_lbl.name = "PromptKoLabel"
		ko_lbl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		ko_lbl.custom_minimum_size = Vector2(1040.0, 0.0)
		_apply_outline(ko_lbl, 4)
		body_box.add_child(ko_lbl)

	# Answer (hidden until "Show answer")
	_answer_label = _make_label(str(question.get("correct_answer", "")), 60, UiContext.RARE_BG, true)
	_answer_label.name = "AnswerLabel"
	_answer_label.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_answer_label.custom_minimum_size = Vector2(1040.0, 0.0)
	_answer_label.visible = false
	body_box.add_child(_answer_label)

	# Acceptable variants ("Also accept")
	var raw_variants: Variant = question.get("acceptable_variants", [])
	var variants: Array = raw_variants if raw_variants is Array else []
	var variant_strs: PackedStringArray = []
	for v in variants:
		var s := str(v).strip_edges()
		if s != "":
			variant_strs.append(s)
	_also_label = _make_label("Also accept: " + ", ".join(variant_strs), 30, UiContext.PLAQUE_TEXT.darkened(0.1), false)
	_also_label.name = "AlsoAcceptLabel"
	_also_label.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_also_label.custom_minimum_size = Vector2(1040.0, 0.0)
	_also_label.visible = false
	body_box.add_child(_also_label)

	# --- Action buttons ---
	_show_btn = UiTheme.slab_button("Show Answer", "secondary", 38, Vector2(340.0, 76.0), true, _ctx)
	_show_btn.name = "ShowAnswerButton"

	_right_btn = UiTheme.slab_button("✓  Correct!", "primary", 42, Vector2(300.0, 84.0), true, _ctx)
	_right_btn.name = "CorrectButton"
	_right_btn.visible = false
	_right_normal_sb = _right_btn.get_theme_stylebox("normal")

	_wrong_btn = UiTheme.slab_button("✗  Wrong", "danger", 42, Vector2(300.0, 84.0), true, _ctx)
	_wrong_btn.name = "WrongButton"
	_wrong_btn.visible = false
	_wrong_normal_sb = _wrong_btn.get_theme_stylebox("normal")

	_undo_btn = UiTheme.slab_button("↩  UNDO", "rare", 40, Vector2(240.0, 84.0), true, _ctx)
	_undo_btn.name = "UndoButton"
	_undo_btn.visible = false

	_show_btn.pressed.connect(func() -> void:
		_answer_label.visible = true
		_also_label.visible = variant_strs.size() > 0
		_show_btn.visible = false
		_right_btn.visible = true
		_wrong_btn.visible = true
	)
	_right_btn.pressed.connect(_on_choice_pressed.bind(true))
	_wrong_btn.pressed.connect(_on_choice_pressed.bind(false))
	_undo_btn.pressed.connect(_on_undo_pressed)

	root_box.add_child(UiTheme.row([_show_btn, _right_btn, _undo_btn, _wrong_btn], 24))

	# --- Draining bar for misclick undo ---
	_undo_row = VBoxContainer.new()
	_undo_row.name = "UndoRow"
	_undo_row.add_theme_constant_override("separation", 6)
	_undo_row.visible = false
	root_box.add_child(_undo_row)

	_undo_hint = _make_label("Confirming... press UNDO to cancel, or press again to confirm now", 28, UiContext.PLAQUE_TEXT, false)
	_undo_hint.name = "UndoHintLabel"
	_undo_row.add_child(_undo_hint)

	_drain_bar = ProgressBar.new()
	_drain_bar.name = "DrainBar"
	_drain_bar.min_value = 0.0
	_drain_bar.max_value = undo_duration
	_drain_bar.value = undo_duration
	_drain_bar.show_percentage = false
	_drain_bar.custom_minimum_size = Vector2(960.0, 22.0)
	_drain_bar.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_drain_bar.add_theme_stylebox_override("background", UiTheme.box(UiContext.DARK, 8, UiContext.PLAQUE_TEXT.darkened(0.5), 2))
	_drain_bar.add_theme_stylebox_override("fill", UiTheme.box(UiContext.RARE_BG, 6))
	_undo_row.add_child(_drain_bar)


func _process(delta: float) -> void:
	if _emitted or _pending_choice == -1:
		set_process(false)
		return
	if not is_inside_tree() or is_queued_for_deletion():
		set_process(false)
		return

	_undo_remaining -= delta
	if _drain_bar != null:
		_drain_bar.value = maxf(0.0, _undo_remaining)

	if _undo_remaining <= 0.0:
		_commit(_pending_choice == 1)


func _on_choice_pressed(correct: bool) -> void:
	if _emitted:
		return
	var choice_id := 1 if correct else 0
	if _pending_choice == choice_id:
		# Second press on the same chosen button commits immediately
		_commit(correct)
		return
	if _pending_choice != -1:
		# Ignore presses on the other button while undo is active
		return

	_pending_choice = choice_id
	_undo_remaining = maxf(0.01, undo_duration)
	if _drain_bar != null:
		_drain_bar.max_value = _undo_remaining
		_drain_bar.value = _undo_remaining

	_apply_pending_visuals(correct)
	_undo_btn.visible = true
	_undo_row.visible = true
	set_process(true)


func _on_undo_pressed() -> void:
	if _emitted or _pending_choice == -1:
		return
	_pending_choice = -1
	_undo_remaining = 0.0
	set_process(false)

	_undo_btn.visible = false
	_undo_row.visible = false
	_restore_choice_visuals()


func _commit(correct: bool) -> void:
	if _emitted or not is_inside_tree() or is_queued_for_deletion():
		return
	_emitted = true
	_pending_choice = -1
	_undo_remaining = 0.0
	set_process(false)

	if _right_btn != null:
		_right_btn.disabled = true
	if _wrong_btn != null:
		_wrong_btn.disabled = true
	if _undo_btn != null:
		_undo_btn.disabled = true

	answered.emit(correct)


func _apply_pending_visuals(correct: bool) -> void:
	var highlight_bg := UiContext.ACCENT if correct else UiContext.HAZARD_BG.lightened(0.12)
	var highlight_sb := UiTheme.box(highlight_bg, 16, UiContext.RARE_BG, 5)
	if correct:
		_right_btn.add_theme_stylebox_override("normal", highlight_sb)
		_right_btn.text = "✓  Confirm Correct"
		_wrong_btn.disabled = true
		_drain_bar.add_theme_stylebox_override("fill", UiTheme.box(UiContext.ACCENT, 6))
	else:
		_wrong_btn.add_theme_stylebox_override("normal", highlight_sb)
		_wrong_btn.text = "✗  Confirm Wrong"
		_right_btn.disabled = true
		_drain_bar.add_theme_stylebox_override("fill", UiTheme.box(UiContext.ALL_BG, 6))


func _restore_choice_visuals() -> void:
	_right_btn.disabled = false
	_wrong_btn.disabled = false
	_right_btn.text = "✓  Correct!"
	_wrong_btn.text = "✗  Wrong"
	if _right_normal_sb != null:
		_right_btn.add_theme_stylebox_override("normal", _right_normal_sb)
	if _wrong_normal_sb != null:
		_wrong_btn.add_theme_stylebox_override("normal", _wrong_normal_sb)


func _make_sand_slab_style() -> StyleBox:
	if ResourceLoader.exists(SLAB_HEADER_PATH):
		var tex: Texture2D = load(SLAB_HEADER_PATH)
		if tex != null:
			var sb := StyleBoxTexture.new()
			sb.texture = tex
			sb.texture_margin_left = 24.0
			sb.texture_margin_top = 24.0
			sb.texture_margin_right = 24.0
			sb.texture_margin_bottom = 24.0
			sb.axis_stretch_horizontal = StyleBoxTexture.AXIS_STRETCH_MODE_STRETCH
			sb.axis_stretch_vertical = StyleBoxTexture.AXIS_STRETCH_MODE_STRETCH
			return sb
	return UiTheme.slab_panel("modal")


func _make_letter_badge(letter: String) -> Control:
	var badge := Control.new()
	badge.name = "LetterBadge"
	badge.custom_minimum_size = Vector2(68.0, 68.0)
	badge.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST

	if ResourceLoader.exists(FOOTPRINT_SAND_PATH):
		var tex: Texture2D = load(FOOTPRINT_SAND_PATH)
		if tex != null:
			var icon := TextureRect.new()
			icon.texture = tex
			icon.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
			icon.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
			icon.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
			icon.set_anchors_preset(Control.PRESET_FULL_RECT)
			badge.add_child(icon)

	var lbl := UiTheme.label(letter.to_upper(), 36, UiContext.PARCHMENT_TEXT, true, _ctx)
	lbl.set_anchors_preset(Control.PRESET_FULL_RECT)
	lbl.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	lbl.add_theme_color_override("font_outline_color", UiContext.PLAQUE_TEXT)
	lbl.add_theme_constant_override("outline_size", 4)
	badge.add_child(lbl)
	return badge


func _make_label(text: String, size: int, color: Color, display: bool) -> Label:
	var lbl := UiTheme.label(text, size, color, display, _ctx)
	if not display and _ctx != null and _ctx.card_font != null:
		lbl.add_theme_font_override("font", _ctx.card_font)
	_apply_outline(lbl, 5 if size >= 48 else 3)
	return lbl


func _apply_outline(lbl: Label, outline_px: int) -> void:
	lbl.add_theme_color_override("font_outline_color", UiContext.DARK)
	lbl.add_theme_constant_override("outline_size", outline_px)
