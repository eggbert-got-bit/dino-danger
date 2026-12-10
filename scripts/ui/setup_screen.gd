class_name SetupScreen
extends Control
## Title and team setup screen.

signal start_pressed(team_names: Array[String])

var _ctx: UiContext = null
var _start_btn: Button = null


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
	box.add_theme_constant_override("separation", 22)
	margin.add_child(box)

	box.add_child(UiTheme.label("DINO DANGER", 120, UiContext.ACCENT, true, _ctx))
	box.add_child(UiTheme.label("Dino Island review game", 36, UiContext.TEXT, false, _ctx))

	var count_row := HBoxContainer.new()
	count_row.alignment = BoxContainer.ALIGNMENT_CENTER
	count_row.add_theme_constant_override("separation", 16)
	count_row.add_child(UiTheme.label("Teams", 34, UiContext.TEXT, false, _ctx))
	var spin := SpinBox.new()
	spin.min_value = 2
	spin.max_value = 6
	spin.value = _ctx.team_count
	spin.custom_minimum_size = Vector2(140, 52)
	count_row.add_child(spin)
	box.add_child(count_row)

	var names_box := HBoxContainer.new()
	names_box.alignment = BoxContainer.ALIGNMENT_CENTER
	names_box.add_theme_constant_override("separation", 12)
	box.add_child(names_box)

	var rebuild_names := func() -> void:
		for c in names_box.get_children():
			c.queue_free()
		for i in _ctx.team_count:
			var le := LineEdit.new()
			le.text = _ctx.team_names[i]
			le.custom_minimum_size = Vector2(230, 56)
			le.add_theme_font_size_override("font_size", 26)
			le.text_changed.connect(func(t: String) -> void: _ctx.team_names[i] = t)
			names_box.add_child(le)
	rebuild_names.call()
	spin.value_changed.connect(func(v: float) -> void:
		_ctx.team_count = int(v)
		rebuild_names.call())

	var bank_label := UiTheme.label(_bank_text(), 24, UiContext.TEXT.darkened(0.2), false, _ctx)
	box.add_child(bank_label)

	var file_dialog := FileDialog.new()
	file_dialog.file_mode = FileDialog.FILE_MODE_OPEN_FILE
	file_dialog.access = FileDialog.ACCESS_FILESYSTEM
	file_dialog.use_native_dialog = true
	file_dialog.filters = PackedStringArray(["*.json ; Question bank"])
	file_dialog.file_selected.connect(func(path: String) -> void:
		_ctx.bank_msg = _ctx.bank.load_file(path)
		bank_label.text = _bank_text()
		_refresh_start())
	margin.add_child(file_dialog)

	_start_btn = UiTheme.slab_button("START", "primary", 48, Vector2(340, 90), true, _ctx)
	var load_btn := UiTheme.slab_button("Load question bank...", "secondary", 28, Vector2(340, 64), false, _ctx)
	load_btn.pressed.connect(func() -> void: file_dialog.popup_centered_ratio(0.6))
	_start_btn.pressed.connect(_on_start)
	_refresh_start()
	box.add_child(UiTheme.row([load_btn]))
	box.add_child(UiTheme.row([_start_btn]))


func _bank_text() -> String:
	if _ctx.bank_msg != "":
		return "Question bank problem: %s" % _ctx.bank_msg
	return "Question bank: %s (%d questions)" % [_ctx.bank.bank_id, _ctx.bank.questions.size()]


func _refresh_start() -> void:
	if _start_btn != null:
		_start_btn.disabled = _ctx.bank.questions.is_empty()


func _on_start() -> void:
	var names: Array[String] = []
	for i in _ctx.team_count:
		var n := _ctx.team_names[i].strip_edges()
		names.append(n if n != "" else "Team %d" % (i + 1))
	start_pressed.emit(names)
