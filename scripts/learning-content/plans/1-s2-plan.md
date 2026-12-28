# Night Post

> A 2D platformer about an owl that delivers letters over a sleeping town and avoids storms

- Kind of game: Platformer, 2D
- Players: One player, or several on one device
- Engine: Godot
- Size: Medium. The most work: Animation, Enemies, Levels and map.

## Checklist

### Prototype

Only simple boxes and the main action. Go on when it is fun for five minutes.

- [ ] Input: All actions work with the keyboard, the mouse and a gamepad, and players can change the keys. (Godot: Input Map in the Project Settings.)
- [ ] Movement: The character moves, stops and collides with walls without getting stuck. (Godot: CharacterBody3D or CharacterBody2D with move_and_slide.)
- [ ] Camera: The camera follows softly, never goes through walls and shows what comes next. (Godot: Camera2D with smoothing, or Camera3D on a SpringArm3D.)

### First level

One short level from start to end, with a way to win and to lose.

- [ ] Health: One script counts health, tells others about each change and handles death. (Godot: A node with a signal such as changed.)
- [ ] Points and goals: Points, stars or times are counted, shown and kept. (Godot: An Autoload that listens to signals.)
- [ ] Enemies: Each enemy has a goal, a warning before the attack and a weak point. (Godot: A state machine in GDScript.)
- [ ] Finding a way: Characters walk around walls and each other, and never get stuck. (Godot: NavigationRegion and NavigationAgent.)
- [ ] Levels and map: Every level has a goal, a way, a new idea and a place to breathe. (Godot: TileMapLayer in 2D, GridMap or CSG shapes in 3D.)
- [ ] Screen display: Only what is needed now is shown, large enough for a phone or a television. (Godot: Control nodes in a CanvasLayer.)

### Finish

Everything that players expect but do not talk about. Test with people who have never seen the game.

- [ ] Animation: Every state has an animation, and the changes between them are smooth. (Godot: AnimationPlayer with an AnimationTree.)
- [ ] Menus and settings: Start, pause, sound, language, keys and text size work with every device. (Godot: Control nodes with focus neighbours.)
- [ ] Audio: Music, sounds and voices have their own volume, and important sounds are never cut off. (Godot: Audio buses.)
- [ ] Save game: Progress is saved by itself, and a broken file does not stop the game. (Godot: JSON or ConfigFile in user://.)
- [ ] First minutes: The first minutes teach one thing at a time by doing it. (Godot: A quiet first level, with Area nodes for short hints.)

## Required software

- Godot
- Krita for backgrounds, or a pixel editor such as Aseprite or LibreSprite
- VS Code for scripts, or the editor of your engine
- Audacity for sounds, draw.io for plans, and Git to keep every version

## Recommended game engines

- Godot: Small, fast to learn, and strong in 2D.
- Or Unity: Many examples, and good for phones.
- Or GameMaker: Made for 2D games like this one.

## Programming languages

- GDScript in Godot

## Gameplay mechanics

- Exact jumps
- Things that move, break or disappear
- Checkpoints
- Collecting

## Player mechanics

- Run with a short speed-up
- Jump as high as the key is held
- A little extra time at edges
- Wall jump or double jump later

## Character models

- One hero with a clear outline, about 32 to 64 pixels high, and three simple enemies.

## Animation

- Idle, run, jump up, fall, land and hurt. Stretch the hero when jumping, and press it flat when landing.
- Draw frames for a sprite sheet, or move the parts of a figure with bones.

## Lighting

- Bright front, darker and bluer background, so the way is easy to see.

## Audio

- A sound for jump, landing, coin and hurt. Music with a clear beat.

## Environment

- A set of ground, walls, spikes and moving platforms that fit together on a grid.

## User interface

- Lives, coins and a short name of the level. Nothing else during the game.

## Performance

- Reach 60 frames a second everywhere, because jumps need exact timing.
- Put small pictures into one sheet, so they are drawn together.

## Making assets

- Sketch the outline first and look at it in small size.
- Choose few colours and one pixel size for the whole game.
- Paint in Krita or a pixel editor, and export PNG with a clear background.
- Import it, and set the filter to sharp for pixel art.

## Testing

- Watch where players fall. More than five falls at the same place means that the jump is unfair.
- Let somebody play who has never seen the game, and say nothing.
- Test on the slowest device that you want to support.
- Save, close, open and compare after each change of the save file.

## Publishing

- Short levels fit phones and the web. Offer a free first world.
- Make a release build and test it on a computer without your tools.
- List the licence of each asset, and prepare text, pictures and a trailer for the store.
- Read the current rules of your store, and plan days for its check.

## Making a character

- Draw the outline from the front and the side, and check it in small size.
- Draw idle, walk and one action as a sprite sheet with one size for all frames.
- Bring it into the engine early, and replace the grey box with it.

## Making a level

- Write down the one new idea of the level.
- Draw the way on paper: start, goal, one danger, one place to rest.
- Build it with grey boxes, and let somebody play it.
- Add art and light only when the way is clear without them.
