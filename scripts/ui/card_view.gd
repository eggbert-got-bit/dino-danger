class_name CardView
extends Control
## Visual representation of a single Dino Danger card (pixel frame + animated art + text).

## Pixel card frames are 100x150 art pixels (see tools/pixel/frame_a.js); the art window is 70x64 at (15,24).
const CARD_SCALE := 4
const FRAME_BY_KIND := {"point": "egg", "hazard": "volcano", "all": "meteor", "change": "change", "rare": "rare"}

var _ctx: UiContext = null
var _animate_flip: bool = false


func _ready() -> void:
	if _animate_flip:
		play_flip()


## Short horizontal flip-in when a card is drawn or revealed.
func play_flip() -> void:
	pivot_offset = custom_minimum_size * 0.5
	scale = Vector2(0.06, 0.94)
	modulate = Color(1, 1, 1, 0.7)
	var tw := create_tween()
	tw.set_parallel(true)
	tw.tween_property(self, "scale", Vector2.ONE, 0.26).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
	tw.tween_property(self, "modulate", Color.WHITE, 0.16).set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_OUT)


static func card_info(card: Dictionary) -> Dictionary:
	match card.get("kind", ""):
		"point":
			return {"name": "+%d Points" % card["value"], "art": _point_art(int(card["value"])), "bg": UiContext.ACCENT, "fg": UiContext.DARK, "rule": "Keep the points, or draw again for more."}
		"hazard":
			return {"name": "VOLCANO!", "art": "volcano", "bg": UiContext.HAZARD_BG, "fg": Color.WHITE, "rule": "Your team loses all points and the turn ends."}
		"all":
			return {"name": "METEOR STORM!", "art": "meteor", "bg": UiContext.ALL_BG, "fg": UiContext.ALL_FG, "rule": "Every team loses all of its points."}
		"change":
			return {"name": "CHANGE POINTS!", "art": "swap", "bg": UiContext.CHANGE_BG, "fg": UiContext.CHANGE_FG, "rule": "Swap your total with another team."}
		"rare":
			return {"name": "RARE CARD", "art": "gem", "bg": UiContext.RARE_BG, "fg": UiContext.RARE_FG, "rule": "Reveal it, or take 5 points?"}
	return {"name": "?", "art": "?", "bg": UiContext.TILE, "fg": UiContext.TEXT, "rule": ""}


## Pixel art key for a point card: eggs for +1..+5, treasure chests for the special +6..+10.
static func _point_art(value: int) -> String:
	if value >= 1 and value <= 5:
		return "egg%d" % value
	if value >= 6 and value <= 10:
		return "chest%d" % value
	return "egg"


func setup(ctx: UiContext, card: Dictionary = {}, animate: bool = false) -> void:
	_ctx = ctx
	_animate_flip = animate
	for c in get_children():
		c.queue_free()

	var info := card_info(card) if not card.is_empty() else {"name": "DRAW!", "art": "?", "bg": UiContext.TILE, "fg": UiContext.TEXT, "rule": "Tap draw to flip a card."}
	var sc := CARD_SCALE
	custom_minimum_size = Vector2(100, 150) * sc

	# art window: a flat colour behind the (animated) art, so line-art kinds still sit on the card colour
	var win_bg := ColorRect.new()
	win_bg.color = info["bg"]
	win_bg.position = Vector2(15, 24) * sc
	win_bg.size = Vector2(70, 64) * sc
	add_child(win_bg)

	var art := CardArt.new()
	art.kind = info["art"]
	art.color = info["fg"]
	art.outlined = false
	art.position = win_bg.position
	art.size = win_bg.size
	add_child(art)

	var frame := TextureRect.new()
	var frame_name: String = FRAME_BY_KIND.get(card.get("kind", ""), "back")
	frame.texture = load("res://assets/pixel/frames/frame_%s.png" % frame_name) as Texture2D
	frame.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	frame.stretch_mode = TextureRect.STRETCH_SCALE
	frame.set_anchors_preset(Control.PRESET_FULL_RECT)
	frame.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(frame)

	var title := _card_text(str(info["name"]).to_upper(), 54 if str(info["name"]).length() > 11 else 62, UiContext.PLAQUE_TEXT, Vector2(12, 93) * sc, Vector2(76, 14) * sc)
	title.clip_text = false
	title.add_theme_constant_override("shadow_offset_x", 3)
	title.add_theme_constant_override("shadow_offset_y", 3)
	title.add_theme_color_override("font_shadow_color", Color(0, 0, 0, 0.65))
	add_child(title)

	var rule := str(info["rule"])
	add_child(_card_text(rule, 34 if rule.length() <= 20 else 26, UiContext.PARCHMENT_TEXT, Vector2(17, 113) * sc, Vector2(66, 15) * sc))


## Centred label in the pixel card font, clipped to a rect on the card.
func _card_text(text: String, size: int, color: Color, pos: Vector2, rect_size: Vector2) -> Label:
	var l := UiTheme.label(text, size, color, false, _ctx)
	if _ctx != null and _ctx.card_font != null:
		l.add_theme_font_override("font", _ctx.card_font)
	l.position = pos
	l.size = rect_size
	l.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	l.mouse_filter = Control.MOUSE_FILTER_IGNORE
	return l
