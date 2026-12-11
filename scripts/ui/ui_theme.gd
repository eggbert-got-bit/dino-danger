class_name UiTheme
extends RefCounted
## Frozen UI theme helper API. Uses wave 1 9-slice slab & footprint art with flat fallbacks.

# Palette constants (dino stone / fossil classroom look)
const COL_BG := Color("10261a")
const COL_SAND := Color("d9be8c")
const COL_CLAY := Color("b86f49")
const COL_HOT := Color("ffe27a")
const COL_INSET := Color("241a13")
const COL_CREAM := Color("fff3d6")
const COL_INK := Color("2a1d14")
const COL_OUTLINE := Color("18100a")
const COL_ACCENT := Color("a3e635")
const COL_DANGER := Color("7c2d12")
const COL_CHANGE := Color("38bdf8")
const COL_RARE := Color("fde047")
const COL_DISABLED := Color("8a7f70")

const FONT_UI_PATH := "res://assets/fonts/Jersey10-Regular.ttf"
const FONT_DISPLAY_PATH := "res://assets/fonts/Bangers-Regular.ttf"

const TEX_SLAB_HEADER := "res://assets/ui/slab_header.png"
const TEX_SLAB_TEAM := "res://assets/ui/slab_team.png"
const TEX_SLAB_TEAM_HOT := "res://assets/ui/slab_team_hot.png"
const TEX_SLAB_BTN := "res://assets/ui/slab_btn.png"
const TEX_SLAB_BTN_HOT := "res://assets/ui/slab_btn_hot.png"
const TEX_TILE_SAND := "res://assets/ui/footprint_sand.png"
const TEX_TILE_CLAY := "res://assets/ui/footprint_clay.png"
const TEX_TILE_SLATE := "res://assets/ui/footprint_slate.png"
const TEX_TILE_MOSS := "res://assets/ui/footprint_moss.png"
const TEX_TILE_HOT := "res://assets/ui/footprint_hot.png"
const TEX_TILE_DIG := "res://assets/ui/dig.png"

static var _tex_cache: Dictionary = {}
static var _font_cache: Dictionary = {}


static func _load_tex(path: String) -> Texture2D:
	if _tex_cache.has(path):
		return _tex_cache[path] as Texture2D
	if ResourceLoader.exists(path):
		var tex: Texture2D = load(path) as Texture2D
		_tex_cache[path] = tex
		return tex
	return null


static func _load_font(path: String) -> Font:
	if _font_cache.has(path):
		return _font_cache[path] as Font
	if ResourceLoader.exists(path):
		var f: Font = load(path) as Font
		_font_cache[path] = f
		return f
	return null


static func ui_font(ctx: UiContext = null) -> Font:
	if ctx != null and ctx.card_font != null:
		return ctx.card_font
	return _load_font(FONT_UI_PATH)


static func display_font(ctx: UiContext = null) -> Font:
	if ctx != null and ctx.display_font != null:
		return ctx.display_font
	return _load_font(FONT_DISPLAY_PATH)


static func _nine_slice(
	path: String,
	ml: float,
	mt: float,
	mr: float,
	mb: float,
	cl: float = 18.0,
	ct: float = 12.0,
	cr: float = 18.0,
	cb: float = 12.0,
	tint: Color = Color.WHITE
) -> StyleBoxTexture:
	var tex := _load_tex(path)
	if tex == null:
		return null
	var sb := StyleBoxTexture.new()
	sb.texture = tex
	sb.texture_margin_left = ml
	sb.texture_margin_top = mt
	sb.texture_margin_right = mr
	sb.texture_margin_bottom = mb
	sb.axis_stretch_horizontal = StyleBoxTexture.AXIS_STRETCH_MODE_STRETCH
	sb.axis_stretch_vertical = StyleBoxTexture.AXIS_STRETCH_MODE_STRETCH
	sb.content_margin_left = cl
	sb.content_margin_top = ct
	sb.content_margin_right = cr
	sb.content_margin_bottom = cb
	sb.modulate_color = tint
	return sb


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


static func slab_panel(kind: String = "sand") -> StyleBox:
	var sb: StyleBoxTexture = null
	match kind:
		"sand", "panel":
			sb = _nine_slice(TEX_SLAB_HEADER, 24, 24, 24, 24, 22, 18, 22, 18)
		"modal":
			sb = _nine_slice(TEX_SLAB_HEADER, 24, 24, 24, 24, 28, 24, 28, 24)
		"inset", "header":
			sb = _nine_slice(TEX_SLAB_HEADER, 24, 24, 24, 24, 22, 16, 22, 16, Color(0.84, 0.80, 0.78))
		"clay":
			sb = _nine_slice(TEX_SLAB_BTN, 12, 12, 12, 12, 18, 12, 18, 12)
		"hot", "active":
			sb = _nine_slice(TEX_SLAB_BTN_HOT, 12, 12, 12, 12, 18, 12, 18, 12)
		"team":
			sb = _nine_slice(TEX_SLAB_TEAM, 24, 42, 24, 24, 18, 14, 18, 14)
		"team_hot":
			sb = _nine_slice(TEX_SLAB_TEAM_HOT, 24, 42, 24, 24, 18, 14, 18, 14)
		"tile":
			sb = _nine_slice(TEX_TILE_SAND, 0, 0, 0, 0, 0, 0, 0, 0)
		"tile_hover":
			sb = _nine_slice(TEX_TILE_HOT, 0, 0, 0, 0, 0, 0, 0, 0)
		"tile_used", "dig":
			sb = _nine_slice(TEX_TILE_DIG, 0, 0, 0, 0, 0, 0, 0, 0)
		_:
			sb = _nine_slice(TEX_SLAB_HEADER, 24, 24, 24, 24, 22, 18, 22, 18)
	if sb != null:
		return sb

	# Flat fallback when wave 1 art assets are missing
	match kind:
		"hot", "active", "team_hot":
			return box(COL_HOT, 18, COL_HOT, 3)
		"modal":
			return box(UiContext.PANEL, 28, UiContext.ACCENT, 4)
		"inset", "header":
			return box(COL_INSET, 18, COL_SAND, 3)
		"clay":
			return box(COL_CLAY, 18, COL_OUTLINE, 3)
		"tile":
			return box(UiContext.TILE, 22, UiContext.ACCENT, 3)
		"tile_hover":
			return box(UiContext.TILE.lightened(0.2), 22, COL_HOT, 3)
		"tile_used", "dig":
			return box(COL_INSET, 22, COL_OUTLINE, 2)
		_:
			return box(UiContext.PANEL, 18, UiContext.ACCENT, 3)


static func label(text: String, size: int = 28, color: Color = COL_CREAM, display: bool = false, ctx: UiContext = null) -> Label:
	var l := Label.new()
	l.text = text
	l.add_theme_font_size_override("font_size", size)
	l.add_theme_color_override("font_color", color)
	var f: Font = display_font(ctx) if display else ui_font(ctx)
	if f != null:
		l.add_theme_font_override("font", f)
	if color.get_luminance() > 0.35:
		var outline_px := maxi(2, int(round(float(size) / 14.0)))
		l.add_theme_color_override("font_outline_color", COL_OUTLINE)
		l.add_theme_constant_override("outline_size", outline_px)
		l.add_theme_color_override("font_shadow_color", Color(0.06, 0.04, 0.02, 0.7))
		l.add_theme_constant_override("shadow_offset_x", 0)
		l.add_theme_constant_override("shadow_offset_y", 2)
	l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	return l


static func slab_button(
	text: String,
	kind: String = "primary",
	size: int = 30,
	min_size: Vector2 = Vector2(220, 64),
	display: bool = true,
	ctx: UiContext = null
) -> Button:
	var b := Button.new()
	b.text = text
	b.custom_minimum_size = min_size
	b.focus_mode = Control.FOCUS_NONE
	b.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	b.add_theme_font_size_override("font_size", size)
	var f: Font = display_font(ctx) if display else ui_font(ctx)
	if f != null:
		b.add_theme_font_override("font", f)

	var normal_sb: StyleBox = null
	var hover_sb: StyleBox = null
	var pressed_sb: StyleBox = null
	var disabled_sb: StyleBox = null
	var fg := COL_CREAM

	var has_btn_art := _load_tex(TEX_SLAB_BTN) != null and _load_tex(TEX_SLAB_BTN_HOT) != null
	if has_btn_art:
		match kind:
			"hot", "primary":
				normal_sb = _nine_slice(TEX_SLAB_BTN_HOT, 12, 12, 12, 12, 20, 12, 20, 12)
				hover_sb = _nine_slice(TEX_SLAB_BTN_HOT, 12, 12, 12, 12, 20, 12, 20, 12, Color(1.12, 1.10, 1.02))
				pressed_sb = _nine_slice(TEX_SLAB_BTN, 12, 12, 12, 12, 20, 14, 20, 10, Color(0.86, 0.80, 0.72))
				disabled_sb = _nine_slice(TEX_SLAB_BTN, 12, 12, 12, 12, 20, 12, 20, 12, Color(0.55, 0.55, 0.55, 0.75))
				fg = COL_CREAM
			"sand":
				normal_sb = _nine_slice(TEX_SLAB_BTN, 12, 12, 12, 12, 20, 12, 20, 12, Color(1.18, 1.08, 0.90))
				hover_sb = _nine_slice(TEX_SLAB_BTN_HOT, 12, 12, 12, 12, 20, 12, 20, 12, Color(1.18, 1.12, 0.94))
				pressed_sb = _nine_slice(TEX_SLAB_BTN, 12, 12, 12, 12, 20, 14, 20, 10, Color(0.92, 0.84, 0.70))
				disabled_sb = _nine_slice(TEX_SLAB_BTN, 12, 12, 12, 12, 20, 12, 20, 12, Color(0.60, 0.58, 0.54, 0.75))
				fg = COL_CREAM
			"inset":
				normal_sb = _nine_slice(TEX_SLAB_HEADER, 24, 24, 24, 24, 20, 12, 20, 12, Color(0.85, 0.82, 0.80))
				hover_sb = _nine_slice(TEX_SLAB_HEADER, 24, 24, 24, 24, 20, 12, 20, 12, Color(1.0, 0.96, 0.90))
				pressed_sb = _nine_slice(TEX_SLAB_HEADER, 24, 24, 24, 24, 20, 14, 20, 10, Color(0.70, 0.68, 0.66))
				disabled_sb = _nine_slice(TEX_SLAB_HEADER, 24, 24, 24, 24, 20, 12, 20, 12, Color(0.50, 0.50, 0.50, 0.75))
				fg = COL_CREAM
			"danger":
				normal_sb = _nine_slice(TEX_SLAB_BTN, 12, 12, 12, 12, 20, 12, 20, 12, Color(1.15, 0.52, 0.42))
				hover_sb = _nine_slice(TEX_SLAB_BTN_HOT, 12, 12, 12, 12, 20, 12, 20, 12, Color(1.25, 0.60, 0.48))
				pressed_sb = _nine_slice(TEX_SLAB_BTN, 12, 12, 12, 12, 20, 14, 20, 10, Color(0.84, 0.36, 0.30))
				disabled_sb = _nine_slice(TEX_SLAB_BTN, 12, 12, 12, 12, 20, 12, 20, 12, Color(0.55, 0.45, 0.45, 0.75))
				fg = Color.WHITE
			"change":
				normal_sb = _nine_slice(TEX_SLAB_BTN, 12, 12, 12, 12, 20, 12, 20, 12, Color(0.55, 0.98, 1.25))
				hover_sb = _nine_slice(TEX_SLAB_BTN_HOT, 12, 12, 12, 12, 20, 12, 20, 12, Color(0.65, 1.08, 1.30))
				pressed_sb = _nine_slice(TEX_SLAB_BTN, 12, 12, 12, 12, 20, 14, 20, 10, Color(0.42, 0.78, 1.00))
				disabled_sb = _nine_slice(TEX_SLAB_BTN, 12, 12, 12, 12, 20, 12, 20, 12, Color(0.50, 0.55, 0.60, 0.75))
				fg = COL_CREAM
			"rare":
				normal_sb = _nine_slice(TEX_SLAB_BTN_HOT, 12, 12, 12, 12, 20, 12, 20, 12, Color(1.22, 1.12, 0.62))
				hover_sb = _nine_slice(TEX_SLAB_BTN_HOT, 12, 12, 12, 12, 20, 12, 20, 12, Color(1.30, 1.22, 0.75))
				pressed_sb = _nine_slice(TEX_SLAB_BTN, 12, 12, 12, 12, 20, 14, 20, 10, Color(0.95, 0.85, 0.45))
				disabled_sb = _nine_slice(TEX_SLAB_BTN, 12, 12, 12, 12, 20, 12, 20, 12, Color(0.60, 0.58, 0.48, 0.75))
				fg = COL_CREAM
			_:
				# "clay", "secondary", or default
				normal_sb = _nine_slice(TEX_SLAB_BTN, 12, 12, 12, 12, 20, 12, 20, 12)
				hover_sb = _nine_slice(TEX_SLAB_BTN_HOT, 12, 12, 12, 12, 20, 12, 20, 12)
				pressed_sb = _nine_slice(TEX_SLAB_BTN, 12, 12, 12, 12, 20, 14, 20, 10, Color(0.78, 0.75, 0.72))
				disabled_sb = _nine_slice(TEX_SLAB_BTN, 12, 12, 12, 12, 20, 12, 20, 12, Color(0.55, 0.55, 0.55, 0.75))
				fg = COL_CREAM
	else:
		# Flat fallback when wave 1 art assets are missing
		var bg := UiContext.ACCENT
		fg = UiContext.DARK
		match kind:
			"secondary", "clay":
				bg = UiContext.TILE
				fg = UiContext.TEXT
			"sand":
				bg = COL_SAND
				fg = COL_INK
			"inset":
				bg = COL_INSET
				fg = COL_CREAM
			"danger":
				bg = UiContext.HAZARD_BG
				fg = Color.WHITE
			"change":
				bg = UiContext.CHANGE_BG
				fg = UiContext.CHANGE_FG
			"rare":
				bg = UiContext.RARE_BG
				fg = UiContext.RARE_FG
		normal_sb = box(bg)
		hover_sb = box(bg.lightened(0.15))
		pressed_sb = box(bg.darkened(0.2))
		disabled_sb = box(bg.darkened(0.55))

	for key in ["font_color", "font_hover_color", "font_pressed_color"]:
		b.add_theme_color_override(key, fg)
	b.add_theme_color_override("font_disabled_color", COL_DISABLED)
	if fg.get_luminance() > 0.35:
		var outline_px := maxi(2, int(round(float(size) / 13.0)))
		b.add_theme_color_override("font_outline_color", COL_OUTLINE)
		b.add_theme_constant_override("outline_size", outline_px)
	b.add_theme_stylebox_override("normal", normal_sb)
	b.add_theme_stylebox_override("hover", hover_sb)
	b.add_theme_stylebox_override("pressed", pressed_sb)
	b.add_theme_stylebox_override("disabled", disabled_sb)
	return b


static func letter_tile(
	letter: String,
	used: bool = false,
	tile_size: Vector2 = Vector2(124, 124),
	font_size: int = 64,
	ctx: UiContext = null,
	variant: String = "sand"
) -> Button:
	var b := Button.new()
	b.text = "" if used else letter
	b.disabled = used
	b.custom_minimum_size = tile_size
	b.focus_mode = Control.FOCUS_NONE
	b.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	b.add_theme_font_size_override("font_size", font_size)
	var f: Font = display_font(ctx)
	if f != null:
		b.add_theme_font_override("font", f)

	var tile_path := TEX_TILE_SAND
	match variant:
		"clay":
			tile_path = TEX_TILE_CLAY
		"slate":
			tile_path = TEX_TILE_SLATE
		"moss":
			tile_path = TEX_TILE_MOSS

	var top_pad := int(round(13.5 * tile_size.y / 99.0))
	var normal_sb := _nine_slice(tile_path, 0, 0, 0, 0, 0, top_pad, 0, 0)
	var hover_sb := _nine_slice(TEX_TILE_HOT, 0, 0, 0, 0, 0, top_pad, 0, 0)
	var pressed_sb := _nine_slice(tile_path, 0, 0, 0, 0, 0, top_pad + 3, 0, 0, Color(0.84, 0.80, 0.74))
	var dig_sb := _nine_slice(TEX_TILE_DIG, 0, 0, 0, 0, 0, 0, 0, 0)

	if normal_sb != null and hover_sb != null and dig_sb != null:
		b.add_theme_stylebox_override("normal", dig_sb if used else normal_sb)
		b.add_theme_stylebox_override("hover", hover_sb)
		b.add_theme_stylebox_override("pressed", pressed_sb)
		b.add_theme_stylebox_override("disabled", dig_sb)
	else:
		b.add_theme_stylebox_override("normal", slab_panel("tile_used" if used else "tile"))
		b.add_theme_stylebox_override("hover", slab_panel("tile_hover"))
		b.add_theme_stylebox_override("pressed", box(UiContext.TILE.darkened(0.2), 22, UiContext.ACCENT, 3))
		b.add_theme_stylebox_override("disabled", slab_panel("tile_used"))

	for key in ["font_color", "font_hover_color", "font_pressed_color"]:
		b.add_theme_color_override(key, COL_CREAM)
	b.add_theme_color_override("font_disabled_color", COL_DISABLED)
	b.add_theme_color_override("font_outline_color", COL_OUTLINE)
	b.add_theme_constant_override("outline_size", maxi(4, int(round(float(font_size) / 10.0))))
	return b


static func row(children: Array, gap: int = 16) -> HBoxContainer:
	var r := HBoxContainer.new()
	r.alignment = BoxContainer.ALIGNMENT_CENTER
	r.add_theme_constant_override("separation", gap)
	for c in children:
		r.add_child(c)
	return r
