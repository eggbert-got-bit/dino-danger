class_name QuestionBank
extends RefCounted
## Loads a Starship Showdown style question bank (JSON).
## Required per question: prompt, correct_answer.
## Optional: id, category, difficulty, acceptable_variants, distractors,
## display_type, audio_ref, prompt_ko.

var questions: Array = []
var bank_id: String = ""
var loaded_path: String = ""
var _served: Dictionary = {}


## Returns "" on success, otherwise an error message.
func load_file(path: String) -> String:
    if not FileAccess.file_exists(path):
        return "File not found: %s" % path
    var file := FileAccess.open(path, FileAccess.READ)
    if file == null:
        return "Could not open: %s" % path
    var text := file.get_as_text()
    var start := text.find("{")
    var end := text.rfind("}")
    if start == -1 or end <= start:
        return "No JSON object found in file."
    var data: Variant = JSON.parse_string(text.substr(start, end - start + 1))
    if not (data is Dictionary):
        return "Question bank must be a JSON object."
    if not data.has("questions") or not (data["questions"] is Array):
        return "Question bank needs a \"questions\" array."
    var parsed: Array = []
    for raw in data["questions"]:
        if not (raw is Dictionary) or not raw.has("prompt") or not raw.has("correct_answer"):
            return "Every question needs \"prompt\" and \"correct_answer\"."
        parsed.append({
            "id": str(raw.get("id", "q_%d" % parsed.size())),
            "category": str(raw.get("category", "")),
            "difficulty": str(raw.get("difficulty", "")),
            "prompt": str(raw["prompt"]),
            "prompt_ko": str(raw.get("prompt_ko", "")),
            "correct_answer": str(raw["correct_answer"]),
            "acceptable_variants": raw.get("acceptable_variants", []),
        })
    if parsed.is_empty():
        return "Question bank has no questions."
    questions = parsed
    bank_id = str(data.get("bank_id", path.get_file()))
    loaded_path = path
    _served.clear()
    return ""


## Random question that has not been served yet; restarts when all are used.
func next_question() -> Dictionary:
    if questions.is_empty():
        return {}
    var unused: Array = []
    for q in questions:
        if not _served.has(q["id"]):
            unused.append(q)
    if unused.is_empty():
        _served.clear()
        unused = questions.duplicate()
    var pick: Dictionary = unused[randi() % unused.size()]
    _served[pick["id"]] = true
    return pick
