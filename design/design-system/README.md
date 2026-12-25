# Design system

The page "Design system" in the Figma file "Game Dev Learning" is made from the running app, not drawn by hand.

| File                                 | What it is                                                                  |
| ------------------------------------ | --------------------------------------------------------------------------- |
| `values.json`                        | Colours, text sizes and component sizes measured in the app, in four themes |
| `figma-*.jpg`                        | Pictures of the Figma page                                                  |
| `../../scripts/design/measure.mjs`   | Measures the app again                                                      |
| `../../scripts/design/figma/code.js` | Draws the page in Figma                                                     |

## What the page has

- Colour styles for Dark, Light, Midnight and Studio, and colour variables.
- Text styles for Latin and Arabic letters, spacing and corner sizes.
- Components: Button, Chip, Badge, Field, Card, Menu item, Progress, Status message, Lesson step, Short video and icons. Buttons, chips and fields have their states. Fields, menu items and the short video have a right-to-left version.
- The AI Assistant page in English and Arabic, made from these components.
- A list of the differences between themes, and between Figma and the app.

## Make it again after the app changes

1. Build the app and start `pnpm preview` on port 1420.
2. Run `node scripts/design/measure.mjs`, then `node scripts/design/build-plugin.mjs`.
3. In the Figma desktop app, search for "Import plugin from manifest" and choose `design/design-system/figma-plugin/manifest.json`. Run it.
4. The script replaces only what it made itself. Changes made by hand on that page are lost.

## Differences from the app

- 65 pieces of the two example screens were compared. 63 have the same size within 1.5 pixels. In Arabic, one menu item breaks into two lines and one button is 10 pixels narrower, because the browser and Figma use different Arabic fonts.
- The top bar is not on the example screens.
- The free Figma plan allows one theme for variables, so the components show the Dark theme only.
- Hover and focus are made from the measured secondary button. The other buttons use the same rules.
