import { useState } from "react";
import { Link } from "react-router-dom";
import { msg, tr } from "../../i18n";
import { Card, Heading, Status } from "../../components/ui";
import { InstructionLines } from "./instructions";

const directions = [
  [
    [msg("Sidebar → Create → Platformer."), "platformer"],
    [
      msg(
        "Create → Platformer → Node graph → Jump. Increase Jump height in Inspector.",
      ),
      "jump",
    ],
    [
      msg("Create → Platformer → Play → Game scene. Press Space or use Jump."),
      "play",
    ],
  ],
  [
    [msg("Sidebar → Create → Top-down collector."), "collector"],
    [msg("Create → Top-down collector → Assets → Add coin."), "coin"],
    [
      msg(
        "Create → Top-down collector → From node and To node → Connect nodes. Press Play and use the arrows.",
      ),
      "wire",
    ],
  ],
  [
    [msg("Sidebar → Create → Clicker → Play."), "clicker"],
    [
      msg(
        "Create → Clicker → Game scene. Select Add Score in the Node graph to adjust its value.",
      ),
      "score",
    ],
    [
      msg(
        "Create → Clicker → Export to Web. Extract the ZIP and open index.html.",
      ),
      "export",
    ],
  ],
] as const;

const tutorials = [
  {
    title: msg("Make the player jump higher"),
    steps: [
      msg("Open Create and choose Platformer."),
      msg("Select the Jump node and increase Jump height in the inspector."),
      msg(
        "Press Play, focus the scene and press Space. Compare the jump with the earlier height.",
      ),
    ],
    question: msg("Which node changes how high the player jumps?"),
    choices: [msg("Add Score"), msg("Jump"), msg("On Collision")],
    answer: 1,
  },
  {
    title: msg("Score points when you collect a coin"),
    steps: [
      msg("Open the Top-down collector template."),
      msg(
        "Add a coin from Assets. Find On Collision and Add Score in the graph.",
      ),
      msg(
        "Connect On Collision to Add Score, then press Play and move the player into the coin.",
      ),
    ],
    question: msg(
      "Which event should trigger Add Score when the player touches a coin?",
    ),
    choices: [msg("On Collision"), msg("On Start"), msg("On Click")],
    answer: 0,
  },
  {
    title: msg("Export a clicker game to the Web"),
    steps: [
      msg("Open the Clicker template and press Play."),
      msg(
        "Click the scene and check whether the score increases. Change Add Score to award more points per click.",
      ),
      msg(
        "Choose Export to Web, extract the ZIP, and open index.html in a browser.",
      ),
    ],
    question: msg("Which file starts the exported game?"),
    choices: ["settings.json", "game.gdproj", "index.html"],
    answer: 2,
  },
];

export default function VisualTutorials() {
  const [choices, setChoices] = useState<Record<string, number>>({});
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  return (
    <div className="stack">
      <Heading
        title={tr("Visual scripting tutorials")}
        subtitle={tr("Build, test, and share your first no-code game.")}
      />
      <Link className="button primary" to="/create">
        {tr("Open Create")}
      </Link>
      {tutorials.map((tutorial, tutorialIndex) => (
        <Card key={tutorial.title} className="stack">
          <h2>{tr(tutorial.title)}</h2>
          <ol>
            {tutorial.steps.map((step, index) => (
              <li key={step}>
                <InstructionLines
                  instruction={{
                    what: tr(step),
                    where: tr(directions[tutorialIndex][index][0]),
                    route: "/create",
                    target: directions[tutorialIndex][index][1],
                  }}
                />
              </li>
            ))}
          </ol>
          <InstructionLines
            instruction={{
              what: tr("Pick the answer that matches what you just tried."),
              where: tr(
                "Create → Visual scripting tutorials → this tutorial. Pick an answer and press Check answer.",
              ),
              target: "quiz-" + tutorialIndex,
            }}
          />
          <fieldset tabIndex={-1} data-guide-target={"quiz-" + tutorialIndex}>
            <legend>{tr(tutorial.question)}</legend>
            {tutorial.choices.map((choice, index) => (
              <label key={choice} className="bar">
                <input
                  type="radio"
                  name={tutorial.title}
                  checked={choices[tutorial.title] === index}
                  onChange={() => {
                    setChoices((current) => ({
                      ...current,
                      [tutorial.title]: index,
                    }));
                    setChecked((current) => ({
                      ...current,
                      [tutorial.title]: false,
                    }));
                  }}
                />{" "}
                {tr(choice)}
              </label>
            ))}
          </fieldset>
          <button
            className="button"
            disabled={choices[tutorial.title] === undefined}
            onClick={() =>
              setChecked((current) => ({ ...current, [tutorial.title]: true }))
            }
          >
            {tr("Check answer")}
          </button>
          {checked[tutorial.title] && (
            <Status>
              {choices[tutorial.title] === tutorial.answer
                ? tr("Correct.")
                : tr("Try again after reviewing the steps.")}
            </Status>
          )}
        </Card>
      ))}
    </div>
  );
}
