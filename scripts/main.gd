extends Control
## Dino Danger: Dino Island review game. All UI is built in code.

const BG := Color("10261a")
const PANEL := Color("1a3d28")
const TILE := Color("2c5e3f")
const TEXT := Color("ecffe9")
const ACCENT := Color("a3e635")
const DARK := Color("10200a")
const HAZARD_BG := Color("7c2d12")
const ALL_BG := Color("fb923c")
const ALL_FG := Color("1c0f05")
const RARE_BG := Color("fde047")
const RARE_FG := Color("2a2403")
const CHANGE_BG := Color("38bdf8")
const CHANGE_FG := Color("04202e")
## Pixel card frames are 100x150 art pixels (see tools/pixel/frame_a.js); the art window is 70x64 at (15,24).
const CARD_SCALE := 4
const FRAME_BY_KIND := {"point": "egg", "hazard": "volcano", "all": "meteor", "change": "change", "rare": "rare"}
const PLAQUE_TEXT := Color("fff3d6")
const PARCHMENT_TEXT := Color("2a1d14")

var bank := QuestionBank.new()
var game := GameState.new()
var display_font: Font = null
var card_font: Font = null
var team_count: int = 4
var team_names: Array[String] = ["Team 1", "Team 2", "Team 3", "Team 4", "Team 5", "Team 6"]
var _screen: Control = null
var _modal: Control = null
var _bank_msg: String = ""


func _ready() -> void:
    randomize()
    if ResourceLoader.exists("res://assets/fonts/Bangers-Regular.ttf"):
        display_font = load("res://assets/fonts/Bangers-Regular.ttf")
    if ResourceLoader.exists("res://assets/fonts/Jersey10-Regular.ttf"):
        card_font = load("res://assets/fonts/Jersey10-Regular.ttf")
    var bg := ColorRect.new()
    bg.color = BG
    bg.set_anchors_preset(Control.PRESET_FULL_RECT)
    add_child(bg)
    _load_default_bank()
    show_setup()


# ---------------------------------------------------------------- helpers

func _load_default_bank() -> void:
    # A question_bank.json placed next to the exe wins over the bundled one.
    var external := OS.get_executable_path().get_base_dir().path_join("question_bank.json")
    var err := ""
    if FileAccess.file_exists(external):
        err = bank.load_file(external)
        if err == "":
            return
    err = bank.load_file("res://data/question_bank.json")
    if err != "":
        _bank_msg = err


func _box(c: Color, radius: int = 16, border: Color = Color.TRANSPARENT, bw: int = 0) -> StyleBoxFlat:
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


func _label(text: String, size: int = 28, color: Color = TEXT, display: bool = false) -> Label:
    var l := Label.new()
    l.text = text
    l.add_theme_font_size_override("font_size", size)
    l.add_theme_color_override("font_color", color)
    if display and display_font != null:
        l.add_theme_font_override("font", display_font)
    l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
    l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
    return l


func _button(text: String, bg: Color = ACCENT, fg: Color = DARK, size: int = 30, min_size: Vector2 = Vector2(220, 64), display: bool = true) -> Button:
    var b := Button.new()
    b.text = text
    b.custom_minimum_size = min_size
    b.focus_mode = Control.FOCUS_NONE
    b.add_theme_font_size_override("font_size", size)
    if display and display_font != null:
        b.add_theme_font_override("font", display_font)
    for key in ["font_color", "font_hover_color", "font_pressed_color"]:
        b.add_theme_color_override(key, fg)
    b.add_theme_color_override("font_disabled_color", fg.lerp(bg, 0.6))
    b.add_theme_stylebox_override("normal", _box(bg))
    b.add_theme_stylebox_override("hover", _box(bg.lightened(0.15)))
    b.add_theme_stylebox_override("pressed", _box(bg.darkened(0.2)))
    b.add_theme_stylebox_override("disabled", _box(bg.darkened(0.55)))
    return b


func _clear_screen() -> void:
    _close_modal()
    if _screen != null:
        _screen.queue_free()
    _screen = MarginContainer.new()
    _screen.set_anchors_preset(Control.PRESET_FULL_RECT)
    for side in ["left", "right", "top", "bottom"]:
        _screen.add_theme_constant_override("margin_" + side, 32)
    add_child(_screen)


func _open_modal(width: float = 1000.0) -> VBoxContainer:
    _close_modal()
    _modal = Control.new()
    _modal.set_anchors_preset(Control.PRESET_FULL_RECT)
    var dim := ColorRect.new()
    dim.color = Color(0, 0, 0, 0.72)
    dim.set_anchors_preset(Control.PRESET_FULL_RECT)
    _modal.add_child(dim)
    var center := CenterContainer.new()
    center.set_anchors_preset(Control.PRESET_FULL_RECT)
    _modal.add_child(center)
    var panel := PanelContainer.new()
    panel.custom_minimum_size = Vector2(width, 0)
    panel.add_theme_stylebox_override("panel", _box(PANEL, 28, ACCENT, 4))
    center.add_child(panel)
    var margin := MarginContainer.new()
    for side in ["left", "right", "top", "bottom"]:
        margin.add_theme_constant_override("margin_" + side, 28)
    panel.add_child(margin)
    var box := VBoxContainer.new()
    box.add_theme_constant_override("separation", 18)
    margin.add_child(box)
    add_child(_modal)
    return box


func _close_modal() -> void:
    if _modal != null:
        _modal.queue_free()
        _modal = null


func _row(children: Array, gap: int = 16) -> HBoxContainer:
    var r := HBoxContainer.new()
    r.alignment = BoxContainer.ALIGNMENT_CENTER
    r.add_theme_constant_override("separation", gap)
    for c in children:
        r.add_child(c)
    return r


# ----------------------------------------------------------------- setup

func show_setup() -> void:
    _clear_screen()
    var box := VBoxContainer.new()
    box.alignment = BoxContainer.ALIGNMENT_CENTER
    box.add_theme_constant_override("separation", 22)
    _screen.add_child(box)

    box.add_child(_label("DINO DANGER", 120, ACCENT, true))
    box.add_child(_label("Dino Island review game", 36))

    var count_row := HBoxContainer.new()
    count_row.alignment = BoxContainer.ALIGNMENT_CENTER
    count_row.add_theme_constant_override("separation", 16)
    count_row.add_child(_label("Teams", 34))
    var spin := SpinBox.new()
    spin.min_value = 2
    spin.max_value = 6
    spin.value = team_count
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
        for i in team_count:
            var le := LineEdit.new()
            le.text = team_names[i]
            le.custom_minimum_size = Vector2(230, 56)
            le.add_theme_font_size_override("font_size", 26)
            le.text_changed.connect(func(t: String) -> void: team_names[i] = t)
            names_box.add_child(le)
    rebuild_names.call()
    spin.value_changed.connect(func(v: float) -> void:
        team_count = int(v)
        rebuild_names.call())

    var bank_label := _label(_bank_text(), 24, TEXT.darkened(0.2))
    box.add_child(bank_label)
    var file_dialog := FileDialog.new()
    file_dialog.file_mode = FileDialog.FILE_MODE_OPEN_FILE
    file_dialog.access = FileDialog.ACCESS_FILESYSTEM
    file_dialog.use_native_dialog = true
    file_dialog.filters = PackedStringArray(["*.json ; Question bank"])
    file_dialog.file_selected.connect(func(path: String) -> void:
        var err := bank.load_file(path)
        _bank_msg = err
        bank_label.text = _bank_text()
        start_btn_refresh.call())
    _screen.add_child(file_dialog)

    var start := _button("START", ACCENT, DARK, 48, Vector2(340, 90))
    var load_btn := _button("Load question bank...", TILE, TEXT, 28, Vector2(340, 64), false)
    load_btn.pressed.connect(func() -> void: file_dialog.popup_centered_ratio(0.6))
    start.pressed.connect(_start_game)
    start_btn_refresh = func() -> void: start.disabled = bank.questions.is_empty()
    start_btn_refresh.call()
    box.add_child(_row([load_btn]))
    box.add_child(_row([start]))


var start_btn_refresh: Callable = func() -> void: pass


func _bank_text() -> String:
    if _bank_msg != "":
        return "Question bank problem: %s" % _bank_msg
    return "Question bank: %s (%d questions)" % [bank.bank_id, bank.questions.size()]


func _start_game() -> void:
    var names: Array[String] = []
    for i in team_count:
        var n := team_names[i].strip_edges()
        names.append(n if n != "" else "Team %d" % (i + 1))
    game.setup(names)
    show_board()


# ----------------------------------------------------------------- board

func show_board() -> void:
    _clear_screen()
    var box := VBoxContainer.new()
    box.add_theme_constant_override("separation", 20)
    _screen.add_child(box)

    var top := HBoxContainer.new()
    var banner := _label("%s: choose a letter!" % game.names[game.turn], 64, ACCENT, true)
    banner.size_flags_horizontal = Control.SIZE_EXPAND_FILL
    top.add_child(banner)
    var end_btn := _button("End game", TILE, TEXT, 26, Vector2(180, 56), false)
    end_btn.pressed.connect(show_results)
    top.add_child(end_btn)
    box.add_child(top)

    var center := CenterContainer.new()
    center.size_flags_vertical = Control.SIZE_EXPAND_FILL
    box.add_child(center)
    var grid := GridContainer.new()
    grid.columns = 7
    grid.add_theme_constant_override("h_separation", 14)
    grid.add_theme_constant_override("v_separation", 14)
    center.add_child(grid)
    for i in GameState.LETTERS.length():
        var letter := GameState.LETTERS[i]
        var b := _button(letter, TILE, TEXT, 64, Vector2(124, 124))
        b.add_theme_stylebox_override("normal", _box(TILE, 22, ACCENT, 3))
        b.add_theme_stylebox_override("hover", _box(TILE.lightened(0.2), 22, ACCENT, 3))
        if game.used.has(letter):
            b.disabled = true
            b.text = ""
        else:
            b.pressed.connect(_on_letter.bind(letter))
        grid.add_child(b)

    box.add_child(_scoreboard())


func _scoreboard() -> HBoxContainer:
    var row := HBoxContainer.new()
    row.alignment = BoxContainer.ALIGNMENT_CENTER
    row.add_theme_constant_override("separation", 16)
    for i in game.names.size():
        var p := PanelContainer.new()
        var active := i == game.turn
        p.add_theme_stylebox_override("panel", _box(ACCENT if active else PANEL, 18, ACCENT, 3))
        p.custom_minimum_size = Vector2(250, 0)
        var v := VBoxContainer.new()
        var fg := DARK if active else TEXT
        v.add_child(_label(game.names[i], 28, fg))
        v.add_child(_label(str(game.scores[i]), 56, fg, true))
        p.add_child(v)
        row.add_child(p)
    return row


func _on_letter(letter: String) -> void:
    game.used[letter] = true
    game.pending = 0
    _show_question(letter, bank.next_question())


# -------------------------------------------------------------- question

func _show_question(letter: String, q: Dictionary) -> void:
    var box := _open_modal(1200)
    box.add_child(_label("%s  -  letter %s" % [game.names[game.turn], letter], 40, ACCENT, true))
    var meta := ("%s  %s" % [q["category"], q["difficulty"]]).strip_edges()
    if meta != "":
        box.add_child(_label(meta.to_upper(), 22, TEXT.darkened(0.3)))
    var prompt := _label(q["prompt"], 54)
    prompt.custom_minimum_size = Vector2(1100, 0)
    box.add_child(prompt)
    if q["prompt_ko"] != "":
        box.add_child(_label(q["prompt_ko"], 34, TEXT.darkened(0.2)))

    var answer := _label(q["correct_answer"], 60, ACCENT, true)
    answer.visible = false
    box.add_child(answer)
    var variants: Array = q["acceptable_variants"] if q["acceptable_variants"] is Array else []
    var also := _label("Also accept: " + ", ".join(variants.map(func(v: Variant) -> String: return str(v))), 26, TEXT.darkened(0.2))
    also.visible = false
    box.add_child(also)

    var show := _button("Show answer", TILE, TEXT, 36, Vector2(320, 72))
    var right := _button("Correct!", ACCENT, DARK, 40, Vector2(280, 80))
    var wrong := _button("Wrong", HAZARD_BG, Color.WHITE, 40, Vector2(280, 80))
    right.visible = false
    wrong.visible = false
    show.pressed.connect(func() -> void:
        answer.visible = true
        also.visible = variants.size() > 0
        show.visible = false
        right.visible = true
        wrong.visible = true)
    right.pressed.connect(func() -> void: _render_draw({}, "", "ready"))
    wrong.pressed.connect(func() -> void: _end_turn())
    box.add_child(_row([show, right, wrong], 24))


# --------------------------------------------------------------- cards

func _card_info(card: Dictionary) -> Dictionary:
    match card["kind"]:
        "point":
            return {"name": "+%d Points" % card["value"], "art": _point_art(card["value"]), "bg": ACCENT, "fg": DARK, "rule": "Keep the points, or draw again for more."}
        "hazard":
            return {"name": "VOLCANO!", "art": "volcano", "bg": HAZARD_BG, "fg": Color.WHITE, "rule": "Your team loses all points and the turn ends."}
        "all":
            return {"name": "METEOR STORM!", "art": "meteor", "bg": ALL_BG, "fg": ALL_FG, "rule": "Every team loses all of its points."}
        "change":
            return {"name": "CHANGE POINTS!", "art": "swap", "bg": CHANGE_BG, "fg": CHANGE_FG, "rule": "Swap your total with another team."}
        "rare":
            return {"name": "RARE CARD", "art": "gem", "bg": RARE_BG, "fg": RARE_FG, "rule": "Reveal it, or take 5 points?"}
    return {"name": "?", "art": "?", "bg": TILE, "fg": TEXT, "rule": ""}


## Pixel art key for a point card: eggs for +1..+5, treasure chests for the special +6..+10.
func _point_art(value: int) -> String:
    if value >= 1 and value <= 5:
        return "egg%d" % value
    if value >= 6 and value <= 10:
        return "chest%d" % value
    return "egg"


func _card_view(card: Dictionary) -> Control:
    var info := _card_info(card) if not card.is_empty() else {"name": "DRAW!", "art": "?", "bg": TILE, "fg": TEXT, "rule": "Tap draw to flip a card."}
    var sc := CARD_SCALE
    var root := Control.new()
    root.custom_minimum_size = Vector2(100, 150) * sc
    # art window: a flat colour behind the (animated) art, so line-art kinds still sit on the card colour
    var win_bg := ColorRect.new()
    win_bg.color = info["bg"]
    win_bg.position = Vector2(15, 24) * sc
    win_bg.size = Vector2(70, 64) * sc
    root.add_child(win_bg)
    var art := CardArt.new()
    art.kind = info["art"]
    art.color = info["fg"]
    art.outlined = false
    art.position = win_bg.position
    art.size = win_bg.size
    root.add_child(art)
    var frame := TextureRect.new()
    var frame_name: String = FRAME_BY_KIND.get(card.get("kind", ""), "back")
    frame.texture = load("res://assets/pixel/frames/frame_%s.png" % frame_name) as Texture2D
    frame.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
    frame.stretch_mode = TextureRect.STRETCH_SCALE
    frame.set_anchors_preset(Control.PRESET_FULL_RECT)
    frame.mouse_filter = Control.MOUSE_FILTER_IGNORE
    root.add_child(frame)
    var title := _card_text(str(info["name"]).to_upper(), 54 if str(info["name"]).length() > 11 else 62, PLAQUE_TEXT, Vector2(12, 93) * sc, Vector2(76, 14) * sc)
    title.clip_text = false
    title.add_theme_constant_override("shadow_offset_x", 3)
    title.add_theme_constant_override("shadow_offset_y", 3)
    title.add_theme_color_override("font_shadow_color", Color(0, 0, 0, 0.65))
    root.add_child(title)
    var rule := str(info["rule"])
    root.add_child(_card_text(rule, 34 if rule.length() <= 20 else 26, PARCHMENT_TEXT, Vector2(17, 113) * sc, Vector2(66, 15) * sc))
    return root


## Centred label in the pixel card font, clipped to a rect on the card.
func _card_text(text: String, size: int, color: Color, pos: Vector2, rect_size: Vector2) -> Label:
    var l := _label(text, size, color)
    if card_font != null:
        l.add_theme_font_override("font", card_font)
    l.position = pos
    l.size = rect_size
    l.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
    l.mouse_filter = Control.MOUSE_FILTER_IGNORE
    return l


## mode: ready | points | ended | swap | rare
func _render_draw(card: Dictionary, note: String, mode: String) -> void:
    var box := _open_modal(1100)
    box.add_child(_label("%s: draw a card!" % game.names[game.turn], 44, ACCENT, true))
    box.add_child(_label("Points on the table this turn: %d" % game.pending, 34))

    var mid := HBoxContainer.new()
    mid.alignment = BoxContainer.ALIGNMENT_CENTER
    mid.add_theme_constant_override("separation", 30)
    mid.add_child(_card_view(card))
    var side := VBoxContainer.new()
    side.custom_minimum_size = Vector2(520, 0)
    side.alignment = BoxContainer.ALIGNMENT_CENTER
    side.add_theme_constant_override("separation", 14)
    if note != "":
        side.add_child(_label(note, 36))
    mid.add_child(side)
    box.add_child(mid)

    match mode:
        "ready":
            var d := _button("Draw a card", ACCENT, DARK, 40, Vector2(300, 76))
            d.pressed.connect(_do_draw)
            side.add_child(d)
        "points":
            var take := _button("Take %d points" % game.pending, ACCENT, DARK, 36, Vector2(360, 72))
            take.pressed.connect(func() -> void:
                game.bank_pending()
                _end_turn())
            var again := _button("Draw again", TILE, TEXT, 36, Vector2(360, 72))
            again.pressed.connect(_do_draw)
            side.add_child(take)
            side.add_child(again)
        "ended":
            var nxt := _button("Next team", ACCENT, DARK, 40, Vector2(320, 76))
            nxt.pressed.connect(_end_turn)
            side.add_child(nxt)
        "swap":
            side.add_child(_label("Pick a team to swap totals with:", 30))
            for i in game.names.size():
                if i == game.turn:
                    continue
                var b := _button("%s  (%d)" % [game.names[i], game.scores[i]], CHANGE_BG, CHANGE_FG, 32, Vector2(360, 62))
                b.pressed.connect(func() -> void:
                    game.swap_scores(i)
                    _render_draw({"kind": "change", "value": 0}, "Swapped totals with %s!" % game.names[i], "points"))
                side.add_child(b)
        "rare":
            var take5 := _button("Take 5 points", ACCENT, DARK, 36, Vector2(360, 72))
            take5.pressed.connect(func() -> void:
                game.pending += 5
                _render_draw(card, "+5 points!", "points"))
            var reveal := _button("Reveal it!", RARE_BG, RARE_FG, 36, Vector2(360, 72))
            reveal.pressed.connect(_reveal_rare)
            side.add_child(take5)
            side.add_child(reveal)


func _do_draw() -> void:
    var card := game.draw_card()
    match card["kind"]:
        "point":
            game.pending += int(card["value"])
            _render_draw(card, "+%d points on the table." % card["value"], "points")
        "hazard":
            game.hazard()
            _render_draw(card, "%s loses all points!" % game.names[game.turn], "ended")
        "all":
            game.hazard_all()
            _render_draw(card, "Every team loses all points!", "ended")
        "change":
            _render_draw(card, "", "swap")
        "rare":
            _render_draw(card, "You found a rare card!", "rare")


func _reveal_rare() -> void:
    if randi() % 2 == 0:
        _render_draw({"kind": "change", "value": 0}, "The rare card was CHANGE POINTS!", "swap")
    else:
        game.hazard()
        _render_draw({"kind": "hazard", "value": 0}, "The rare card was LOSE ALL POINTS!", "ended")


func _end_turn() -> void:
    _close_modal()
    if game.letters_left() == 0:
        show_results()
        return
    game.next_turn()
    show_board()


# --------------------------------------------------------------- results

func show_results() -> void:
    _clear_screen()
    var box := VBoxContainer.new()
    box.alignment = BoxContainer.ALIGNMENT_CENTER
    box.add_theme_constant_override("separation", 18)
    _screen.add_child(box)
    var order := game.ranking()
    box.add_child(_label("GAME OVER", 110, ACCENT, true))
    if not order.is_empty():
        box.add_child(_label("%s wins!" % game.names[order[0]], 70, TEXT, true))
    var place := 1
    for idx in order:
        var p := PanelContainer.new()
        p.custom_minimum_size = Vector2(700, 0)
        var top := place == 1
        p.add_theme_stylebox_override("panel", _box(ACCENT if top else PANEL, 18, ACCENT, 3))
        var fg := DARK if top else TEXT
        var l := _label("%d.  %s   -   %d points" % [place, game.names[idx], game.scores[idx]], 40, fg)
        p.add_child(l)
        box.add_child(_row([p]))
        place += 1
    var again := _button("Play again", ACCENT, DARK, 40, Vector2(320, 76))
    again.pressed.connect(show_setup)
    var quit := _button("Quit", TILE, TEXT, 40, Vector2(220, 76))
    quit.pressed.connect(func() -> void: get_tree().quit())
    box.add_child(_row([again, quit], 24))
