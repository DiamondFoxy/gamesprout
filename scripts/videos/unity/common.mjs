// What the lessons of several courses for Unity do.
/** The scripts of a task, as files of the project */
export const made = (scripts) =>
  Object.fromEntries(
    Object.entries(scripts).map(([name, text]) => [
      "Assets/Scripts/" + name,
      text,
    ]),
  );
/** Makes a new script in the folder Scripts, and gives it a name. */
export async function newScript(u, name) {
  await u.create(name, "Assets", "Create", "MonoBehaviour Script");
  await u.compiled();
}
export async function folder(u, name) {
  await u.click(await u.asset("Assets"), undefined, 0.35);
  await u.create(name, "Assets", "Create", "Folder");
  await u.wait(0.4);
}
export async function openFolder(u, name) {
  await u.click(await u.asset(name), name, 0.35);
  await u.wait(0.3);
}
/** Pulls a file onto something in the Hierarchy. */
export const onto = async (u, path, name, label) =>
  u.drag(
    "Assets/" + path,
    await u.asset(path.split("/").at(-1).split(".")[0]),
    "Hierarchy",
    await u.row(name),
    label ?? path.split("/").at(-1),
  );
/** Writes the X, Y and Z of a row in the Inspector. undefined leaves one out. */
export async function numbers(u, row, ...values) {
  for (const [i, value] of values.entries())
    if (value !== undefined) await u.set(row, value, { axis: "XYZ"[i] });
}
