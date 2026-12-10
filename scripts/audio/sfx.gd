class_name Sfx
extends Node

const POOL_SIZE: int = 8

const SOUNDS: Dictionary = {
	"tile_click": preload("res://assets/audio/tile_click.wav"),
	"pickaxe_hit": preload("res://assets/audio/pickaxe_hit.wav"),
	"tile_shatter": preload("res://assets/audio/tile_shatter.wav"),
	"card_flip": preload("res://assets/audio/card_flip.wav"),
	"points_gained": preload("res://assets/audio/points_gained.wav"),
	"volcano_rumble": preload("res://assets/audio/volcano_rumble.wav"),
	"meteor_boom": preload("res://assets/audio/meteor_boom.wav"),
	"rare_shimmer": preload("res://assets/audio/rare_shimmer.wav"),
	"swap_whoosh": preload("res://assets/audio/swap_whoosh.wav"),
	"correct": preload("res://assets/audio/correct.wav"),
	"wrong": preload("res://assets/audio/wrong.wav"),
	"win_fanfare": preload("res://assets/audio/win_fanfare.wav"),
}

var muted: bool = false
var volume_db: float = 0.0

var _players: Array[AudioStreamPlayer] = []
var _next_index: int = 0


func _ready() -> void:
	_ensure_pool()


func _ensure_pool() -> void:
	if not _players.is_empty():
		return
	for i in range(POOL_SIZE):
		var player: AudioStreamPlayer = AudioStreamPlayer.new()
		player.name = "SfxPlayer_%d" % i
		add_child(player)
		_players.append(player)


func play(sound_name: String) -> void:
	if muted:
		return
	if not SOUNDS.has(sound_name):
		push_warning("Sfx: unknown sound '%s'" % sound_name)
		return
	_ensure_pool()
	var stream: AudioStream = SOUNDS[sound_name]
	var player: AudioStreamPlayer = _acquire_player()
	player.stream = stream
	player.volume_db = volume_db
	player.play()


func stop_all() -> void:
	for player in _players:
		player.stop()


func has_sound(sound_name: String) -> bool:
	return SOUNDS.has(sound_name)


func sound_names() -> PackedStringArray:
	var names: PackedStringArray = PackedStringArray()
	for key in SOUNDS.keys():
		names.append(String(key))
	return names


func _acquire_player() -> AudioStreamPlayer:
	for player in _players:
		if not player.playing:
			return player
	var chosen: AudioStreamPlayer = _players[_next_index]
	_next_index = (_next_index + 1) % _players.size()
	return chosen
