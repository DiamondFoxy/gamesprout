// Snail Post, the game of the course C# for Game Developers, at every stage. A snail brings
// letters to the animals of a garden. It runs in a terminal with `dotnet run`, and needs no
// package from the internet.
const head = `// Snail Post: a snail brings letters to the animals of a garden.
Console.WriteLine("=== Snail Post ===");
`;
export const project = `<Project Sdk="Microsoft.NET.Sdk">

  <PropertyGroup>
    <OutputType>Exe</OutputType>
    <TargetFramework>net11.0</TargetFramework>
    <ImplicitUsings>enable</ImplicitUsings>
    <Nullable>enable</Nullable>
  </PropertyGroup>

</Project>
`;

const first = `${head}Console.WriteLine("Pip the snail has a letter for you.");
`;
const values = `${head}
string name = "Pip";
int letters = 5;
double speed = 0.5; // Meters in a minute
bool raining = true;

letters += 2;
Console.WriteLine($"{name} carries {letters} letters.");
Console.WriteLine($"Is it raining? {raining}");
Console.WriteLine($"10 meters take {10 / speed} minutes.");
Console.WriteLine($"Each of 3 houses gets {letters / 3}, and {letters % 3} is left.");
`;
const ask = `${head}
Console.Write("What is the name of your snail? ");
string name = Console.ReadLine() ?? "";

Console.Write("How many letters, 1 to 5? ");
bool isNumber = int.TryParse(Console.ReadLine(), out int letters);
Console.WriteLine($"Is that a number? {isNumber}");

Console.WriteLine($"{name} carries {letters} letters.");
`;
const weather = `string weather = Random.Shared.Next(3) switch
{
    0 => "sun",
    1 => "clouds",
    _ => "rain",
};
int energy = weather == "rain" ? 12 : 8; // Snails love rain
Console.WriteLine($"There is {weather} today. {name} has {energy} energy.");
`;
const decide = `${head}
Console.Write("What is the name of your snail? ");
string name = Console.ReadLine() ?? "";
if (name == "") name = "Pip";

Console.Write("How many letters, 1 to 5? ");
bool isNumber = int.TryParse(Console.ReadLine(), out int letters);
if (!isNumber)
{
    letters = 3;
    Console.WriteLine("That is no number, so take 3.");
}
else if (letters < 1 || letters > 5)
{
    letters = Math.Clamp(letters, 1, 5);
    Console.WriteLine($"The bag has room for 1 to 5, so take {letters}.");
}

${weather}`;
const walk = `
int way = 0;
while (letters > 0 && energy > 0)
{
    energy -= 1;
    way += 1;
    if (way % 3 == 0) // There is a house every 3 meters
    {
        letters -= 1;
        Console.WriteLine($"Meter {way}: one letter delivered, {letters} left.");
    }
}
Console.WriteLine(letters == 0 ? "All letters are there!" : $"{name} is tired and sleeps.");
`;
const picture = `
for (int row = 0; row < 3; row++)
{
    for (int meter = 0; meter <= 15; meter++)
    {
        bool house = row == 1 && meter > 0 && meter % 3 == 0;
        Console.Write(house ? "^ " : ". ");
    }
    Console.WriteLine();
}
`;
const garden = `
void DrawGarden(int snail)
{
    for (int row = 0; row < 3; row++)
    {
        for (int meter = 0; meter <= 15; meter++)
        {
            bool house = row == 1 && meter > 0 && meter % 3 == 0;
            if (row == 2 && meter == snail) Console.Write("@ ");
            else Console.Write(house ? "^ " : ". ");
        }
        Console.WriteLine();
    }
}
`;
const askNumber = `
int AskNumber(string question, int from, int to)
{
    while (true)
    {
        Console.Write($"{question} ({from} to {to}) ");
        bool isNumber = int.TryParse(Console.ReadLine(), out int number);
        if (isNumber && number >= from && number <= to) return number;
        Console.WriteLine($"Please write a number from {from} to {to}.");
    }
}
`;
const methods = `${decide}
DrawGarden(0);
${walk}DrawGarden(way);
${garden}`;
const answers = methods
  .replace(
    /Console\.Write\("How many[\s\S]*?\n}\n(?=\nstring weather)/,
    'int letters = AskNumber("How many letters?", 1, 5);\n',
  )
  .concat(askNumber);

const name = `Console.Write("What is the name of your snail? ");
string name = Console.ReadLine() ?? "";
if (name == "") name = "Pip";
`;
const bag = `${head}
${name}
List<string> bag = ["Mole", "Frog", "Bee"];
bag.Add("Owl");
int energy = 12;

while (bag.Count > 0 && energy > 0)
{
    for (int i = 0; i < bag.Count; i++)
        Console.WriteLine($"{i + 1}. {bag[i]}");

    int choice = AskNumber("Who is next?", 1, bag.Count);
    string animal = bag[choice - 1];
    bag.RemoveAt(choice - 1);
    energy -= 3;
    Console.WriteLine($"{animal} is happy about the letter. Energy: {energy}");
}
Console.WriteLine(bag.Count == 0 && energy >= 0 ? "All letters are there!" : $"{name} is tired and sleeps.");
${askNumber}`;
const places = `${head}
${name}
Dictionary<string, int> garden = new()
{
    ["Mole"] = 6,
    ["Frog"] = 2,
    ["Bee"] = 13,
    ["Owl"] = 9,
};
List<string> bag = ["Mole", "Frog", "Bee", "Fox"];
bag.Add("Owl");
int energy = 15;
int place = 0;

while (bag.Count > 0 && energy > 0)
{
    DrawGarden();
    for (int i = 0; i < bag.Count; i++)
        Console.WriteLine($"{i + 1}. {bag[i]}");

    int choice = AskNumber("Who is next?", 1, bag.Count);
    string animal = bag[choice - 1];
    bag.RemoveAt(choice - 1);
    if (!garden.TryGetValue(animal, out int meter))
    {
        Console.WriteLine($"Nobody knows {animal}. The letter goes back.");
        continue;
    }
    energy -= Math.Abs(meter - place);
    place = meter;
    Console.WriteLine($"{animal} is happy about the letter. Energy: {energy}");
}
Console.WriteLine(bag.Count == 0 && energy >= 0 ? "All letters are there!" : $"{name} is tired and sleeps.");

void DrawGarden()
{
    char[] path = new string('.', 16).ToCharArray();
    foreach (var (animal, meter) in garden) path[meter] = animal[0];
    path[place] = '@';
    Console.WriteLine(string.Join(' ', path));
}
${askNumber}`;

const letter = `// One letter: who gets it, and at which meter that animal lives.
class Letter
{
    public string To { get; }
    public int Meter { get; }

    public Letter(string to, int meter)
    {
        To = to;
        Meter = meter;
    }

    public int WayFrom(int place) => Math.Abs(Meter - place);
}
`;
const objects = `${head}
${name}
List<Letter> bag =
[
    new Letter("Mole", 6),
    new Letter("Frog", 2),
    new Letter("Bee", 13),
    new Letter("Owl", 9),
];
int energy = 15;
int place = 0;

while (bag.Count > 0 && energy > 0)
{
    DrawGarden();
    for (int i = 0; i < bag.Count; i++)
        Console.WriteLine($"{i + 1}. {bag[i].To}, {bag[i].WayFrom(place)} meters");

    int choice = AskNumber("Who is next?", 1, bag.Count);
    Letter letter = bag[choice - 1];
    bag.Remove(letter);
    energy -= letter.WayFrom(place);
    place = letter.Meter;
    Console.WriteLine($"{letter.To} is happy about the letter. Energy: {energy}");
}
Console.WriteLine(bag.Count == 0 && energy >= 0 ? "All letters are there!" : $"{name} is tired and sleeps.");

void DrawGarden()
{
    char[] path = new string('.', 16).ToCharArray();
    foreach (Letter letter in bag) path[letter.Meter] = letter.To[0];
    path[place] = '@';
    Console.WriteLine(string.Join(' ', path));
}
${askNumber}`;
const letterKinds = letter.replace(
  "Math.Abs(Meter - place);\n",
  `Math.Abs(Meter - place);

    // Other kinds of letters can change these two.
    public virtual int Weight => 0;
    public virtual int Points(int number) => 10;
`,
);
const kinds = `// A parcel is heavy: every trip costs more while it is in the bag.
class Parcel : Letter
{
    public Parcel(string to, int meter) : base(to, meter) { }

    public override int Weight => 2;
    public override int Points(int number) => 25;
}

// An express letter is worth a lot, but only when it is the first one.
class Express : Letter
{
    public Express(string to, int meter) : base(to, meter) { }

    public override int Points(int number) => number == 1 ? 30 : 5;
}
`;
const swap = (text, ...pairs) => {
  for (const [from, to] of pairs) {
    if (text.split(from).length !== 2) throw Error("Not once: " + from);
    text = text.replace(from, () => to);
  }
  return text;
};
const mixed = swap(
  objects,
  ['new Letter("Mole", 6)', 'new Express("Mole", 6)'],
  ['new Letter("Bee", 13)', 'new Parcel("Bee", 13)'],
  [
    "int energy = 15;\nint place = 0;\n",
    "int energy = 28;\nint place = 0;\nint points = 0;\nint number = 0; // Of the letters that are delivered\n",
  ],
  [
    "{bag[i].To}, {bag[i].WayFrom(place)} meters",
    "{bag[i].GetType().Name} to {bag[i].To}, {bag[i].WayFrom(place)} meters",
  ],
  [
    "    bag.Remove(letter);\n    energy -= letter.WayFrom(place);\n",
    "    energy -= letter.WayFrom(place) + bag.Sum(item => item.Weight);\n    bag.Remove(letter);\n    number += 1;\n    points += letter.Points(number);\n",
  ],
  [
    "is happy about the letter. Energy: {energy}",
    "is happy. Energy: {energy}, points: {points}",
  ],
);
const broken = swap(
  mixed,
  ["int points = 0;", "int points = 0"],
  ["Letter letter = bag[choice - 1];", "Letter letter = bag[choice];"],
);

const save = `using System.Text.Json;

// What the game remembers until the next time.
class Save
{
    const string Place = "save.json";

    public int Best { get; set; }
    public int Days { get; set; }

    public static Save Load()
    {
        if (!File.Exists(Place)) return new Save();
        try
        {
            return JsonSerializer.Deserialize<Save>(File.ReadAllText(Place)) ?? new Save();
        }
        catch (JsonException)
        {
            Console.WriteLine("save.json cannot be read, so the game begins anew.");
            return new Save();
        }
    }

    public void Write()
    {
        File.WriteAllText(Place, JsonSerializer.Serialize(this));
    }
}
`;
const saved = swap(
  mixed,
  [
    head,
    `${head}
Save save = Save.Load();
Console.WriteLine($"Day {save.Days + 1}. The best result is {save.Best} points.");
`,
  ],
  [
    'is tired and sleeps.");\n',
    `is tired and sleeps.");

save.Days += 1;
save.Best = Math.Max(save.Best, points);
save.Write();
`,
  ],
);

const lastLetter = `// One letter, and who gets it.
class Letter
{
    public string To { get; }

    public Letter(string to)
    {
        To = to;
    }

    // Other kinds of letters can change these two.
    public virtual int Weight => 0;
    public virtual int Points(int number) => 10;
}
`;
const lastKinds = kinds
  .replaceAll(
    "(string to, int meter) : base(to, meter)",
    "(string to) : base(to)",
  )
  .replace("every trip costs more", "every step costs more")
  .replace("Weight => 2", "Weight => 1");
const game = `// The rules of the game. Nothing in here writes on the screen or reads a key.
class Game
{
    // # is a hedge, ~ is water, and a letter is the house of an animal.
    public static readonly string[] Map =
    [
        "..........#.........",
        "..M.......#....B....",
        "......##..#.........",
        "......##.......##...",
        "......##.......##...",
        "..........~~~~......",
        "...F......~~~~...O..",
        "....................",
    ];

    public int X { get; private set; }
    public int Y { get; private set; } = 4;
    public int Energy { get; private set; } = 70;
    public int Points { get; private set; }
    public string News { get; private set; } = "Use the arrow keys.";
    public List<Letter> Bag { get; } =
        [new Letter("Mole"), new Express("Frog"), new Parcel("Bee"), new Letter("Owl")];
    int delivered;

    public bool IsOver => Bag.Count == 0 || Energy <= 0;
    public bool HasWon => Bag.Count == 0 && Energy >= 0;

    public void Move(int right, int down)
    {
        int x = X + right;
        int y = Y + down;
        if (y < 0 || y >= Map.Length || x < 0 || x > Map[y].Length) return;
        if (Map[y][x] == '#') return;

        (X, Y) = (x, y);
        Energy -= (Map[y][x] == '~' ? 3 : 1) + Bag.Sum(item => item.Weight);

        Letter? letter = Bag.Find(item => item.To[0] == Map[y][x]);
        if (letter == null) return;
        Bag.Remove(letter);
        delivered += 1;
        Points += letter.Points(delivered);
        News = $"{letter.To} is happy about the letter.";
    }
}
`;
const gameFixed = swap(game, ["x > Map[y].Length", "x >= Map[y].Length"]);
const screen = `// Snail Post: a snail brings letters to the animals of a garden.
Save save = Save.Load();
Game game = new();
bool stop = false;

Console.Clear();
Console.CursorVisible = false;
while (!game.IsOver && !stop)
{
    Draw();
    switch (Console.ReadKey(true).Key)
    {
        case ConsoleKey.LeftArrow: game.Move(-1, 0); break;
        case ConsoleKey.RightArrow: game.Move(1, 0); break;
        case ConsoleKey.UpArrow: game.Move(0, -1); break;
        case ConsoleKey.DownArrow: game.Move(0, 1); break;
        case ConsoleKey.Escape: stop = true; break;
    }
}
Draw();
Console.CursorVisible = true;
Console.WriteLine(game.HasWon ? "All letters are there!" : "Pip sleeps now.");

save.Days += 1;
save.Best = Math.Max(save.Best, game.Points);
save.Write();

void Draw()
{
    Console.SetCursorPosition(0, 0);
    Console.WriteLine($"=== Snail Post === Day {save.Days + 1}, best {save.Best}");
    for (int y = 0; y < Game.Map.Length; y++)
    {
        for (int x = 0; x < Game.Map[y].Length; x++)
        {
            bool snail = x == game.X && y == game.Y;
            Console.Write(snail ? "@ " : Game.Map[y][x] + " ");
        }
        Console.WriteLine();
    }
    Console.WriteLine($"Energy: {game.Energy}, points: {game.Points}".PadRight(44));
    string bag = string.Join(", ", game.Bag.Select(item => item.To));
    Console.WriteLine($"In the bag: {bag}".PadRight(44));
    Console.WriteLine(game.News.PadRight(44));
}
`;
const tests = `// Plays the rules of the game without a screen, and says what is wrong.
static class Tests
{
    static int failed;

    public static void Run()
    {
        Check("A step costs 2 while the parcel is in the bag", () => Walk("r").Energy == 68);
        Check("A hedge stops the snail", () => Walk("rrrrrrrr").X == 5);
        Check("The snail stays in the garden on the left", () => Walk("l").X == 0);
        Check("The snail stays in the garden on the right", () => Walk("ddd" + new string('r', 30)).X == 19);
        Check("Frog gets the express letter first", () => Walk("ddrrr").Points == 30);
        Check("Without energy, the game is over", () => Walk(string.Concat(Enumerable.Repeat("ud", 40))).IsOver);
        Console.WriteLine(failed == 0 ? "All tests passed." : $"{failed} failed.");
    }

    // Plays a new game. Each letter is one step: left, right, up or down.
    static Game Walk(string way)
    {
        Game game = new();
        foreach (char step in way)
        {
            if (step == 'l') game.Move(-1, 0);
            if (step == 'r') game.Move(1, 0);
            if (step == 'u') game.Move(0, -1);
            if (step == 'd') game.Move(0, 1);
        }
        return game;
    }

    static void Check(string what, Func<bool> test)
    {
        bool good;
        try
        {
            good = test();
        }
        catch (Exception problem)
        {
            good = false;
            what += $" ({problem.GetType().Name})";
        }
        if (!good) failed += 1;
        Console.WriteLine((good ? "ok    " : "WRONG ") + what);
    }
}
`;
const tested = swap(screen, [
  "Save save = Save.Load();\n",
  `if (args.Contains("test"))
{
    Tests.Run();
    return;
}

Save save = Save.Load();
`,
]);

const files = (Program, more = {}) => ({
  "SnailPost.csproj": project,
  "Program.cs": Program,
  ...more,
});
const inClasses = { "Letter.cs": letterKinds, "Kinds.cs": kinds };
const last = {
  "Letter.cs": lastLetter,
  "Kinds.cs": lastKinds,
  "Save.cs": save,
};
const ends = {
  "1-s1": files(first),
  "1-s2": files(values),
  "2-s1": files(ask),
  "2-s2": files(decide),
  "3-s1": files(decide + walk),
  "3-s2": files(decide + picture + walk),
  "4-s1": files(methods),
  "4-s2": files(answers),
  "5-s1": files(bag),
  "5-s2": files(places),
  "6-s1": files(objects, { "Letter.cs": letter }),
  "6-s2": files(mixed, inClasses),
  "7-s1": files(mixed, inClasses),
  "7-s2": files(saved, { ...inClasses, "Save.cs": save }),
  "8-s1": files(screen, { ...last, "Game.cs": game }),
  "8-s2": files(tested, { ...last, "Game.cs": gameFixed, "Tests.cs": tests }),
};
/** The project of each task, at its start and at its end. */
export const projects = {};
let before = {};
for (const [task, end] of Object.entries(ends)) {
  projects[task] = {
    start: task === "7-s1" ? files(broken, inClasses) : before,
    end,
  };
  before = end;
}
export const course = "c-for-game-developers";
