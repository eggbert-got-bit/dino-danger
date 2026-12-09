extends SceneTree
## Headless smoke test: godot --headless --path . --script res://tools/selftest.gd

func _init() -> void:
    var bank := QuestionBank.new()
    assert(bank.load_file("res://data/question_bank.json") == "")
    assert(bank.next_question().has("prompt"))
    var g := GameState.new()
    var names: Array[String] = ["A", "B", "C"]
    g.setup(names)
    var counts := {}
    for _i in 2000:
        var c := g.draw_card()
        counts[c["kind"]] = counts.get(c["kind"], 0) + 1
    print("draw counts: ", counts)
    g.pending = 4
    g.bank_pending()
    assert(g.scores[0] == 4)
    g.turn = 1
    g.swap_scores(0)
    assert(g.scores[1] == 4 and g.scores[0] == 0)
    g.hazard_all()
    assert(g.scores == [0, 0, 0])
    var main: Node = load("res://scenes/main.tscn").instantiate()
    root.add_child(main)
    await process_frame
    main._start_game()
    main._on_letter("A")
    main._render_draw({}, "", "ready")
    for _i in 30:
        main._do_draw()
        main._render_draw({"kind": "change", "value": 0}, "", "swap")
        main._reveal_rare()
    main._end_turn()
    main.show_results()
    print("SELFTEST OK")
    quit()
