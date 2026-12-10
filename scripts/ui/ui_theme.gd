class_name UiTheme
extends RefCounted
## Frozen UI theme helper API. Starts as flat styles; wave 2 ui-theme plugs in 9-slice art.


static func box(c: Color, radius: int = 16, border: Color = Color.TRANSPARENT, bw: int = 0) -> StyleBoxFlat:
	var sb := StyleBoxFlat.new()
	sb.bg_color = c
	sb.set_corner_radius_all(radius)
	sb.set_border_width_all(bw)
	sb.border_color = border
	sb.content_margin_left = 16
	sb.content_margin_right = 16
	sb.content_margin_top = 10
	sb.content_margin_bottom = 10
	return sb


static func slab_panel(kind: String = "panel") -> StyleBox:
	match kind:
		"active":
			return box(UiContext.ACCENT, 18, UiContext.ACCENT, 3)
		"modal":
			return box(UiContext.PANEL, 28, UiContext.ACCENT, 4)
		"tile":
			return box(UiContext.TILE, 22, UiContext.ACCENT, 3)
		"tile_hover":
			return box(UiContext.TILE.lightened(0.2), 22, UiContext.ACCENT, 3)
		_:
			return box(UiContext.PANEL, 18, UiContext.ACCENT, 3)


static func label(text: String, size: int = 28, color: Color = UiContext.TEXT, display: bool = false, ctx: UiContext = null) -> Label:
	var l := Label.new()
	l.text = text
	l.add_theme_font_size_override("font_size", size)
	l.add_theme_color_override("font_color", color)
	if display and ctx != null and ctx.display_font != null:
		l.add_theme_font_override("font", ctx.display_font)
	l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	return l


static func slab_button(text: String, kind: String = "primary", size: int = 30, min_size: Vector2 = Vector2(220, 64), display: bool = true, ctx: UiContext = null) -> Button:
	var bg := UiContext.ACCENT
	var fg := UiContext.DARK
	match kind:
		"secondary":
			bg = UiContext.TILE
			fg = UiContext.TEXT
		"danger":
			bg = UiContext.HAZARD_BG
			fg = Color.WHITE
		"change":
			bg = UiContext.CHANGE_BG
			fg = UiContext.CHANGE_FG
		"rare":
			bg = UiContext.RARE_BG
			fg = UiContext.RARE_FG
	var b := Button.new()
	b.text = text
	b.custom_minimum_size = min_size
	b.focus_mode = Control.FOCUS_NONE
	b.add_theme_font_size_override("font_size", size)
	if display and ctx != null and ctx.display_font != null:
		b.add_theme_font_override("font", ctx.display_font)
	for key in ["font_color", "font_hover_color", "font_pressed_color"]:
		b.add_theme_color_override(key, fg)
	b.add_theme_color_override("font_disabled_color", fg.lerp(bg, 0.6))
	b.add_theme_stylebox_override("normal", box(bg))
	b.add_theme_stylebox_override("hover", box(bg.lightened(0.15)))
	b.add_theme_stylebox_override("pressed", box(bg.darkened(0.2)))
	b.add_theme_stylebox_override("disabled", box(bg.darkened(0.55)))
	return b


static func letter_tile(letter: String, used: bool = false, tile_size: Vector2 = Vector2(124, 124), font_size: int = 64, ctx: UiContext = null) -> Button:
	var b := slab_button(letter, "secondary", font_size, tile_size, true, ctx)
	b.add_theme_stylebox_override("normal", slab_panel("tile"))
	b.add_theme_stylebox_override("hover", slab_panel("tile_hover"))
	if used:
		b.disabled = true
		b.text = ""
	return b


static func row(children: Array, gap: int = 16) -> HBoxContainer:
	var r := HBoxContainer.new()
	r.alignment = BoxContainer.ALIGNMENT_CENTER
	r.add_theme_constant_override("separation", gap)
	for c in children:
		r.add_child(c)
	return r
