class_name CardArt
extends Control
## Line-art icons for the Dino Island cards, drawn in code (100x100 space).

## Pixel-art sheet per card kind (see tools/pixel/style.ref). Kinds not listed fall back to line art.
const PIXEL_SHEETS := {
    "volcano": "res://assets/pixel/volcano_a_hd.png",
    "meteor": "res://assets/pixel/meteor_5a.png",
    "egg1": "res://assets/pixel/egg_1.png",
    "egg2": "res://assets/pixel/egg_2.png",
    "egg3": "res://assets/pixel/egg_3.png",
    "egg4": "res://assets/pixel/egg_4.png",
    "egg5": "res://assets/pixel/egg_5.png",
    "chest6": "res://assets/pixel/chest_6.png",
    "chest7": "res://assets/pixel/chest_7.png",
    "chest8": "res://assets/pixel/chest_8.png",
    "chest9": "res://assets/pixel/chest_9.png",
    "chest10": "res://assets/pixel/chest_10.png",
    "swap": "res://assets/pixel/change_card.png",
    "gem": "res://assets/pixel/rare_card.png",
}
const PIXEL_FRAMES := 64
const PIXEL_FPS := 16.0

var kind: String = "egg"
var color: Color = Color.WHITE
var line_width: float = 5.0
## Draw a rect around the pixel art (off when a card frame already borders it).
var outlined: bool = true

var _sheet: Texture2D = null
var _frame_w: int = 0
var _frame: int = 0
var _clock: float = 0.0


func _ready() -> void:
    if PIXEL_SHEETS.has(kind) and ResourceLoader.exists(PIXEL_SHEETS[kind]):
        _sheet = load(PIXEL_SHEETS[kind]) as Texture2D
        if _sheet != null:
            _frame_w = _sheet.get_width() / PIXEL_FRAMES
            texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
            set_process(true)
            return
    set_process(false)


func _process(delta: float) -> void:
    _clock += delta
    var f := int(_clock * PIXEL_FPS) % PIXEL_FRAMES
    if f != _frame:
        _frame = f
        queue_redraw()


func _draw_pixel_frame() -> void:
    var fh := _sheet.get_height()
    var scale := maxf(1.0, floorf(minf(size.x / _frame_w, size.y / fh)))
    var dest := Vector2(_frame_w, fh) * scale
    var pos := ((size - dest) * 0.5).floor()
    draw_texture_rect_region(_sheet, Rect2(pos, dest), Rect2(_frame * _frame_w, 0, _frame_w, fh))
    if outlined:
        draw_rect(Rect2(pos, dest), color, false, 4.0)


func _draw() -> void:
    if _sheet != null:
        _draw_pixel_frame()
        return
    var s := minf(size.x, size.y) / 100.0
    var off := (size - Vector2(100, 100) * s) * 0.5
    var w := line_width * s
    match kind:
        "egg":
            var pts := PackedVector2Array()
            for i in 41:
                var a := TAU * i / 40.0
                pts.append(Vector2(50 + 33 * cos(a), 52 + 42 * sin(a)))
            _line(pts, off, s, w)
            _line(PackedVector2Array([Vector2(20, 60), Vector2(33, 48), Vector2(44, 62), Vector2(58, 46), Vector2(70, 62), Vector2(80, 52)]), off, s, w)
        "volcano":
            _line(PackedVector2Array([Vector2(10, 92), Vector2(38, 40), Vector2(62, 40), Vector2(90, 92), Vector2(10, 92)]), off, s, w)
            _line(PackedVector2Array([Vector2(42, 40), Vector2(38, 24), Vector2(50, 8), Vector2(62, 24), Vector2(58, 40)]), off, s, w)
            _line(PackedVector2Array([Vector2(50, 60), Vector2(50, 76)]), off, s, w)
        "meteor":
            draw_arc(off + Vector2(68, 66) * s, 22 * s, 0, TAU, 48, color, w, true)
            _line(PackedVector2Array([Vector2(52, 50), Vector2(12, 10)]), off, s, w)
            _line(PackedVector2Array([Vector2(44, 66), Vector2(8, 42)]), off, s, w)
            _line(PackedVector2Array([Vector2(62, 48), Vector2(40, 8)]), off, s, w)
        "swap":
            _line(PackedVector2Array([Vector2(12, 35), Vector2(88, 35)]), off, s, w)
            _line(PackedVector2Array([Vector2(70, 18), Vector2(88, 35), Vector2(70, 52)]), off, s, w)
            _line(PackedVector2Array([Vector2(88, 68), Vector2(12, 68)]), off, s, w)
            _line(PackedVector2Array([Vector2(30, 51), Vector2(12, 68), Vector2(30, 85)]), off, s, w)
        "gem":
            _line(PackedVector2Array([Vector2(28, 14), Vector2(72, 14), Vector2(92, 40), Vector2(50, 90), Vector2(8, 40), Vector2(28, 14)]), off, s, w)
            _line(PackedVector2Array([Vector2(8, 40), Vector2(92, 40)]), off, s, w)
            _line(PackedVector2Array([Vector2(28, 14), Vector2(40, 40), Vector2(50, 90), Vector2(60, 40), Vector2(72, 14)]), off, s, w)
        _:
            draw_string(ThemeDB.fallback_font, off + Vector2(30, 70) * s, "?", HORIZONTAL_ALIGNMENT_LEFT, -1, int(80 * s), color)


func _line(points: PackedVector2Array, off: Vector2, s: float, w: float) -> void:
    var out := PackedVector2Array()
    for p in points:
        out.append(off + p * s)
    draw_polyline(out, color, w, true)
