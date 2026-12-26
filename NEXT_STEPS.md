# Next steps

## Exact next task

Write and record the course "3D Lighting in Godot", the second half of section 11 of [EXPANSION_BRIEF.md](EXPANSION_BRIEF.md).

1. One task for each point of the brief: point, spot, directional and area light, ambient light, global illumination, real-time and baked light, lightmaps, reflection probes, ambient occlusion, volumetric light, shadow quality, HDR, PBR materials, post-processing, cinematic light, day and night. That is about 9 lessons.
2. Do it like the 2D course: scenes as text in a file like `scripts/learning-content/light-2d.mjs`, lessons in `tutorials-light-2d.mjs`, videos in `scripts/videos/godot/lessons/2d-lighting-in-godot.mjs`.
3. First try each technique in the real Godot and look at the picture. In 2D this found a glow that was too weak to see, and the limit of 16 lights.
4. The recorder needs a way to click and turn the view in 3D, and to bake a lightmap.

After that, in the order of section 32: characters and hitboxes, sound, optimization, large maps and subtitles. A second GDScript course also remains, and a video for each of the 18 diagrams and 23 game styles, and one for the new idea tab.

[VIDEO_STATUS.md](VIDEO_STATUS.md) lists the tasks without a video.

Publishing version 0.10.0 is in [RELEASE_0.10.0.md](RELEASE_0.10.0.md) and waits for the owner.

The Arabic review needs a fluent speaker. Send them `src/i18n/ar.json` and `content/ai/arabic.json`; when they are finished, set `reviewed: true` in `src/i18n/index.ts` to remove the notice.

## After that

Follow [REMAINING_TASKS.md](REMAINING_TASKS.md), then make checkpoint 061.
