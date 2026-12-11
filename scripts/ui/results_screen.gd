class_name ResultsScreen
extends Control
## Game over podium, winner celebration, and Play again / Quit screen.

signal play_again
signal quit_pressed

const HEADER_SLAB_PATH := "res://assets/ui/slab_header.png"
const TEAM_SLAB_PATH := "res://assets/ui/slab_team.png"
const TEAM_HOT_SLAB_PATH := "res://assets/ui/slab_team_hot.png"
const BTN_SLAB_PATH := "res://assets/ui/slab_btn.png"

const PEDESTAL_GOLD := Color("d4a017")
const PEDESTAL_SILVER := Color("8b9bb4")
const PEDESTAL_BRONZE := Color("a66a3c")
const STONE_DARK := Color("2a1d14")

var _ctx: UiContext = null
var _play_again_btn: Button = null
var _quit_btn: Button = null


func setup(ctx: UiContext) -> void:
	_ctx = ctx
	set_anchors_preset(Control.PRESET_FULL_RECT)
	texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	for c in get_children():
		c.queue_free()

	# Bone-and-dust celebration layer behind/around the podium.
	var celebration := _BoneDustCelebration.new()
	celebration.set_anchors_preset(Control.PRESET_FULL_RECT)
	celebration.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(celebration)

	var margin := MarginContainer.new()
	margin.set_anchors_preset(Control.PRESET_FULL_RECT)
	margin.add_theme_constant_override("margin_left", 36)
	margin.add_theme_constant_override("margin_right", 36)
	margin.add_theme_constant_override("margin_top", 20)
	margin.add_theme_constant_override("margin_bottom", 20)
	add_child(margin)

	var root_box := VBoxContainer.new()
	root_box.alignment = BoxContainer.ALIGNMENT_CENTER
	root_box.add_theme_constant_override("separation", 16)
	margin.add_child(root_box)

	var order: Array = _ctx.game.ranking() if (_ctx != null and _ctx.game != null) else []

	# Header slab: GAME OVER + winner announcement.
	root_box.add_child(_build_header(order))

	# Podium for top 3 (2nd left, 1st center, 3rd right).
	if not order.is_empty():
		root_box.add_child(_build_podium(order))

	# Remaining teams (4th+) as a clean list row.
	if order.size() > 3:
		root_box.add_child(_build_others_list(order))

	# Action buttons.
	_play_again_btn = UiTheme.slab_button("Play again", "primary", 38, Vector2(300, 72), true, _ctx)
	_play_again_btn.name = "PlayAgainButton"
	_play_again_btn.pressed.connect(func() -> void: play_again.emit())

	_quit_btn = UiTheme.slab_button("Quit", "secondary", 38, Vector2(220, 72), true, _ctx)
	_quit_btn.name = "QuitButton"
	_quit_btn.pressed.connect(func() -> void: quit_pressed.emit())

	root_box.add_child(UiTheme.row([_play_again_btn, _quit_btn], 28))


func _build_header(order: Array) -> Control:
	var header_panel := PanelContainer.new()
	header_panel.custom_minimum_size = Vector2(780, 0)
	header_panel.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	header_panel.add_theme_stylebox_override("panel", _nine_slice(HEADER_SLAB_PATH, 24, 24, 24, 24, "panel"))

	var vbox := VBoxContainer.new()
	vbox.alignment = BoxContainer.ALIGNMENT_CENTER
	vbox.add_theme_constant_override("separation", 2)
	header_panel.add_child(vbox)

	var title := UiTheme.label("GAME OVER", 76, UiContext.RARE_BG, true, _ctx)
	_outline(title, STONE_DARK, 10)
	vbox.add_child(title)

	var winner_text := _winner_announcement(order)
	if winner_text != "":
		var sub := UiTheme.label(winner_text, 42, UiContext.PLAQUE_TEXT, true, _ctx)
		_outline(sub, STONE_DARK, 6)
		vbox.add_child(sub)

	return UiTheme.row([header_panel])


func _winner_announcement(order: Array) -> String:
	if order.is_empty():
		return ""
	var top_score: int = _ctx.game.scores[order[0]]
	var winners: Array[String] = []
	for idx in order:
		if _ctx.game.scores[idx] == top_score:
			winners.append(_ctx.game.names[idx])
		else:
			break
	if winners.size() == 1:
		return "%s WINS!" % winners[0]
	return "TIE! %s WIN!" % " & ".join(winners)


func _build_podium(order: Array) -> Control:
	var podium_row := HBoxContainer.new()
	podium_row.alignment = BoxContainer.ALIGNMENT_CENTER
	podium_row.add_theme_constant_override("separation", 24)

	# Visual order: 2nd (left), 1st (center), 3rd (right).
	var slots: Array = []
	if order.size() >= 2:
		slots.append({"place": 2, "idx": order[1], "height": 92, "width": 270})
	slots.append({"place": 1, "idx": order[0], "height": 144, "width": 320})
	if order.size() >= 3:
		slots.append({"place": 3, "idx": order[2], "height": 58, "width": 270})

	for slot in slots:
		podium_row.add_child(_build_podium_column(
			int(slot["place"]),
			int(slot["idx"]),
			int(slot["width"]),
			int(slot["height"])
		))
	return podium_row


func _build_podium_column(place: int, team_idx: int, width: int, pedestal_h: int) -> Control:
	var col := VBoxContainer.new()
	col.alignment = BoxContainer.ALIGNMENT_END
	col.add_theme_constant_override("separation", 6)

	var is_first := place == 1
	var team_name: String = _ctx.game.names[team_idx]
	var score: int = _ctx.game.scores[team_idx]

	# Team slab on top of the pedestal.
	var slab := PanelContainer.new()
	slab.custom_minimum_size = Vector2(width, 134 if is_first else 120)
	slab.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	var slab_sb: StyleBox
	if is_first:
		slab_sb = _nine_slice(TEAM_HOT_SLAB_PATH, 24, 42, 24, 24, "active")
		if slab_sb is StyleBoxTexture:
			(slab_sb as StyleBoxTexture).modulate_color = Color("ffe999")
	else:
		slab_sb = _nine_slice(TEAM_SLAB_PATH, 24, 42, 24, 24, "panel")
	if slab_sb is StyleBoxTexture:
		slab_sb.content_margin_top = 4
		slab_sb.content_margin_bottom = 16
	slab.add_theme_stylebox_override("panel", slab_sb)

	var slab_box := VBoxContainer.new()
	slab_box.add_theme_constant_override("separation", 4)
	slab.add_child(slab_box)

	var name_lbl := _ui_label(team_name, 36 if is_first else 32, UiContext.PARCHMENT_TEXT)
	name_lbl.custom_minimum_size = Vector2(0, 34)
	name_lbl.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	slab_box.add_child(name_lbl)

	var pts_lbl := _ui_label("%d pts" % score, 46 if is_first else 38, UiContext.RARE_BG if is_first else UiContext.PLAQUE_TEXT)
	pts_lbl.size_flags_vertical = Control.SIZE_EXPAND_FILL
	pts_lbl.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	_outline(pts_lbl, STONE_DARK, 5)
	slab_box.add_child(pts_lbl)

	col.add_child(slab)

	# Stone pedestal underneath.
	var pedestal := PanelContainer.new()
	pedestal.custom_minimum_size = Vector2(width, pedestal_h)
	pedestal.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	var ped_sb := _nine_slice(BTN_SLAB_PATH, 12, 12, 12, 12, "panel")
	if ped_sb is StyleBoxTexture:
		var tint := PEDESTAL_GOLD if place == 1 else (PEDESTAL_SILVER if place == 2 else PEDESTAL_BRONZE)
		(ped_sb as StyleBoxTexture).modulate_color = tint
	pedestal.add_theme_stylebox_override("panel", ped_sb)

	var rank_text := "1ST" if place == 1 else ("2ND" if place == 2 else "3RD")
	var rank_lbl := UiTheme.label(rank_text, 48 if is_first else 36, UiContext.PLAQUE_TEXT, true, _ctx)
	_outline(rank_lbl, STONE_DARK, 6)
	pedestal.add_child(rank_lbl)

	col.add_child(pedestal)
	return col


func _build_others_list(order: Array) -> Control:
	var pills: Array = []
	for i in range(3, order.size()):
		var idx: int = order[i]
		var place := i + 1
		var pill := PanelContainer.new()
		pill.custom_minimum_size = Vector2(260, 56)
		pill.add_theme_stylebox_override("panel", UiTheme.slab_panel("panel"))
		var text := "%d. %s — %d pts" % [place, _ctx.game.names[idx], _ctx.game.scores[idx]]
		var lbl := _ui_label(text, 28, UiContext.PLAQUE_TEXT)
		_outline(lbl, STONE_DARK, 3)
		pill.add_child(lbl)
		pills.append(pill)
	return UiTheme.row(pills, 16)


func _ui_label(text: String, size: int, color: Color) -> Label:
	var l := UiTheme.label(text, size, color, false, _ctx)
	if _ctx != null and _ctx.card_font != null:
		l.add_theme_font_override("font", _ctx.card_font)
	return l


func _outline(lbl: Label, color: Color, size: int) -> void:
	lbl.add_theme_color_override("font_outline_color", color)
	lbl.add_theme_constant_override("outline_size", size)


func _nine_slice(path: String, ml: int, mt: int, mr: int, mb: int, fallback_kind: String) -> StyleBox:
	if ResourceLoader.exists(path):
		var tex: Texture2D = load(path)
		if tex != null:
			var sb := StyleBoxTexture.new()
			sb.texture = tex
			sb.texture_margin_left = ml
			sb.texture_margin_top = mt
			sb.texture_margin_right = mr
			sb.texture_margin_bottom = mb
			sb.axis_stretch_horizontal = StyleBoxTexture.AXIS_STRETCH_MODE_STRETCH
			sb.axis_stretch_vertical = StyleBoxTexture.AXIS_STRETCH_MODE_STRETCH
			sb.content_margin_left = 18
			sb.content_margin_right = 18
			sb.content_margin_top = 12
			sb.content_margin_bottom = 12
			return sb
	return UiTheme.slab_panel(fallback_kind)


class _BoneDustCelebration extends Control:
	const BONE_CREAM := Color("fff3d6")
	const BONE_OUTLINE := Color("2a1d14")
	const DUST_SAND := Color("d9c29c")
	const SPARKLE_GOLD := Color("fde047")

	var _time: float = 0.0
	var _particles: Array[Dictionary] = []

	func _init() -> void:
		texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		# Deterministic celebration particles so screenshots and runs look lively immediately.
		for i in 28:
			var kind := "bone" if (i % 3 == 0) else ("sparkle" if (i % 3 == 1) else "dust")
			var phase := fmod(float(i) * 0.37, 1.0)
			var side := -1.0 if (i % 2 == 0) else 1.0
			var spread := 0.14 + fmod(float(i) * 0.19, 0.34)
			_particles.append({
				"kind": kind,
				"phase": phase,
				"speed": 0.22 + fmod(float(i) * 0.07, 0.18),
				"x_frac": 0.5 + side * spread,
				"drift": side * (18.0 + fmod(float(i) * 11.0, 36.0)),
				"size": 4.0 if kind == "bone" else (5.0 if kind == "sparkle" else 6.0),
			})

	func _process(delta: float) -> void:
		_time += delta
		queue_redraw()

	func _draw() -> void:
		var sz := size
		if sz.x <= 0.0 or sz.y <= 0.0:
			return
		for p in _particles:
			var t := fmod(float(p["phase"]) + _time * float(p["speed"]), 1.0)
			var alpha := sin(t * PI)
			var px := snappedf(sz.x * float(p["x_frac"]) + sin(_time * 2.2 + float(p["phase"]) * TAU) * float(p["drift"]), 2.0)
			var py := snappedf(sz.y * (0.78 - t * 0.68), 2.0)
			var s: float = float(p["size"])
			var kind: String = str(p["kind"])
			if kind == "bone":
				_draw_pixel_bone(Vector2(px, py), s, alpha)
			elif kind == "sparkle":
				var c := Color(SPARKLE_GOLD.r, SPARKLE_GOLD.g, SPARKLE_GOLD.b, alpha * 0.9)
				draw_rect(Rect2(px - s * 0.5, py - s * 1.5, s, s * 3.0), c)
				draw_rect(Rect2(px - s * 1.5, py - s * 0.5, s * 3.0, s), c)
			else:
				var dc := Color(DUST_SAND.r, DUST_SAND.g, DUST_SAND.b, alpha * 0.55)
				draw_rect(Rect2(px, py, s * 2.0, s * 2.0), dc)
				draw_rect(Rect2(px + s, py - s, s * 1.5, s * 1.5), dc)

	func _draw_pixel_bone(pos: Vector2, px: float, alpha: float) -> void:
		var out := Color(BONE_OUTLINE.r, BONE_OUTLINE.g, BONE_OUTLINE.b, alpha * 0.9)
		var fill := Color(BONE_CREAM.r, BONE_CREAM.g, BONE_CREAM.b, alpha)
		# Outline pass (chunky horizontal dino bone).
		draw_rect(Rect2(pos.x - px * 3.0, pos.y - px * 1.0, px * 6.0, px * 2.0), out)
		draw_rect(Rect2(pos.x - px * 4.0, pos.y - px * 2.0, px * 2.0, px * 4.0), out)
		draw_rect(Rect2(pos.x + px * 2.0, pos.y - px * 2.0, px * 2.0, px * 4.0), out)
		# Cream fill pass.
		draw_rect(Rect2(pos.x - px * 2.5, pos.y - px * 0.5, px * 5.0, px * 1.0), fill)
		draw_rect(Rect2(pos.x - px * 3.5, pos.y - px * 1.5, px * 1.0, px * 3.0), fill)
		draw_rect(Rect2(pos.x + px * 2.5, pos.y - px * 1.5, px * 1.0, px * 3.0), fill)
