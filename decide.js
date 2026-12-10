const questions = [
  { text: "Can one prompt, with the right context, do this reliably?", hint: "Try it on real inputs before deciding it can’t.", yes: "single" },
  { text: "Can you write down the steps before you see the input?", hint: "Same steps every time, only the content changes.", yes: "workflow" },
  { text: "Does the input decide the subtasks, and can they run independently?", hint: "Like a research topic that splits differently each time.", yes: "orchestrator" },
  { text: "Does each result change what you should do next?", hint: "You only know the next step after seeing the last one.", yes: "agent", no: "plan" },
];

const answers = {
  single: ["No loop", "Use a single call.", "Add structure only after one good prompt fails on real inputs."],
  workflow: ["No loop", "Build a workflow.", "Chain the steps. Add routing for different kinds of input, and parallel calls for independent parts."],
  orchestrator: ["No loop", "Use orchestrator-workers.", "The model returns the subtasks as data, your code runs them, and one last call merges the results."],
  plan: ["No loop", "Plan first, then execute.", "The model writes the ordered steps once and your code walks through them."],
  agent: ["Loop earned", "Use an agent loop, for this step only.", "Keep the rest as ordinary code. Give the loop a step budget, a timeout, scoped tools and traces."],
};

const box = document.querySelector(".decide");
const body = box.querySelector(".decide-body");

function add(tag, className, text) {
  const element = document.createElement(tag);
  element.className = className;
  element.textContent = text;
  body.append(element);
  return element;
}

function button(parent, label, onClick) {
  const element = document.createElement("button");
  element.type = "button";
  element.textContent = label;
  element.addEventListener("click", onClick);
  parent.append(element);
}

function show(step, moveFocus) {
  body.textContent = "";
  const answer = answers[step];
  const progress = add("div", "decide-progress", "");
  progress.setAttribute("aria-hidden", "true");
  questions.forEach((_, index) => {
    const dot = document.createElement("span");
    if (answer || index <= step) dot.className = "on";
    progress.append(dot);
  });

  let heading;
  if (answer) {
    add("p", step === "agent" ? "decide-tag loop" : "decide-tag", answer[0]);
    heading = add("p", "decide-question", answer[1]);
    add("p", "decide-hint", answer[2]);
  } else {
    add("p", "decide-count", `Question ${step + 1} of ${questions.length}`);
    heading = add("p", "decide-question", questions[step].text);
    add("p", "decide-hint", questions[step].hint);
  }

  const row = add("div", "decide-buttons", "");
  if (answer) {
    button(row, "Start over", () => show(0, true));
  } else {
    const question = questions[step];
    button(row, "Yes", () => show(question.yes, true));
    button(row, "No", () => show(question.no ?? step + 1, true));
    if (step > 0) button(row, "Back", () => show(step - 1, true));
  }

  heading.tabIndex = -1;
  if (moveFocus) heading.focus({ preventScroll: true });
}

show(0, false);
box.hidden = false;
