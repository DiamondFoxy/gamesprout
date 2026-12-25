# App compatibility

**Plugin** means our own plugin links the app and the engine. **Guides** means the assistant has checked text for it. **Opens** means the desktop app can find and start it. No software is controlled by the AI.

## Engines

| Engine               | Plugin | Lessons | Assistant guides | Opens | Installed on the test PC |
| -------------------- | ------ | ------- | ---------------- | ----- | ------------------------ |
| Unity                | Yes    | Yes     | Yes              | Yes   | 6000.3, 6000.4           |
| Unreal Engine        | Yes    | Yes     | Yes              | Yes   | 5.9                      |
| Godot                | Yes    | Yes     | Yes              | Yes   | 4.8                      |
| Roblox Studio        | No     | Yes     | Yes              | Yes   | Yes                      |
| GameMaker            | No     | Yes     | Yes              | Yes   | LTS 2026                 |
| Clickteam Fusion 2.5 | No     | Yes     | Yes              | Yes   | Free edition             |
| GDevelop             | No     | No      | One              | No    | No                       |
| Phaser and web       | No     | No      | A few            | No    | Not needed               |
| Construct 3          | No     | No      | General only     | No    | No                       |
| Your own engine      | No     | Yes     | Yes              | No    | Not needed               |

Not supported yet: RPG Maker, CryEngine, O3DE, Defold, Stride, Bevy, Cocos and Source.

## Creative and coding software

Blender has its own course in the app, checked with Blender 5.3.1. The own-engine course uses Visual Studio, checked with Community 2026.

The app looks for these and opens them: Blender, Cascadeur, Blockbench, Krita, GIMP, Inkscape, Aseprite, Audacity, LMMS, REAPER, Figma, Visual Studio Code, Visual Studio, JetBrains Rider and GitHub Desktop.

Found on the test PC: Blender, Cascadeur, Audacity, Figma, Visual Studio Code, Visual Studio and GitHub Desktop. The others have not been tested with a real installation.

## Systems

| System         | App               | Local AI               | Finds software |
| -------------- | ----------------- | ---------------------- | -------------- |
| Windows x64    | Yes               | Tested                 | Tested         |
| Ubuntu, Debian | Released packages | Written, not tested    | Not tested     |
| Other Linux    | AppImage          | Written, not tested    | Not tested     |
| macOS          | No release        | Written, not tested    | Not tested     |
| Android        | Released APK      | No, lesson search only | No             |
| Web            | Yes               | No, lesson search only | No             |
