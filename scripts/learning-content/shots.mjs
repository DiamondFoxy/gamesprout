/**
 * Engine pictures with marked areas. Boxes are given in pixels of a picture of
 * the given size and stored as percentages, so the shown size does not matter.
 */
export const shots =
  (engine, size) =>
  (name, ...boxes) => ({
    image: `/learning/photo/${engine}/${name}.jpg`,
    highlight: boxes.map(([label, box]) => ({
      label,
      box: box.map(
        (value, side) => Math.round((value / size[side % 2]) * 10000) / 100,
      ),
    })),
  });
/** A picture of the running game with one line under it. */
export const result = (engine, name, caption) => ({
  image: `/learning/photo/${engine}/${name}.jpg`,
  caption: [caption],
});
