"use strict";

const paths = {
  degree: {
    title: "Start in a bachelor’s program",
    next: "Pick two schools with the major you want. Compare the price after grants, how much you’d borrow, and what happens to your aid after year one. If you’re still waiting on an offer, keep a backup with a deadline you can meet.",
    source: "https://collegescorecard.ed.gov/",
    label: "Search colleges by location and program",
    example: ["Arizona State University’s degree search", "https://degrees.asu.edu/bachelors", "Use it to see how one university lists majors by campus and format."],
  },
  transfer: {
    title: "Start locally with a transfer plan",
    next: "Find a nearby community college and one university you’d want to transfer to. Ask the university to show which community college classes count toward your major. Then compare the total time and cost from your first class to graduation.",
    source: "https://collegescorecard.ed.gov/",
    label: "Find community colleges near you",
    example: ["DirectConnect to UCF in Central Florida", "https://directconnect.ucf.edu/", "Look at how one university puts its transfer partners and requirements in writing."],
  },
  training: {
    title: "Compare paid training or an apprenticeship",
    next: "Look up two openings you can get to. Write down the application deadline, starting wage, class hours, and credential. Keep a second option open until there’s a confirmed start date.",
    source: "https://www.apprenticeship.gov/apprenticeship-job-finder",
    label: "Find apprenticeship openings",
  },
  explore: {
    title: "Test two career options before committing",
    next: "Give yourself two weeks to look into two jobs. Ask someone in each what a normal shift looks like and check what local employers ask for. Put any school or aid deadlines you want to keep open on your calendar now.",
    source: "https://www.bls.gov/ooh/",
    label: "Look up occupations",
  },
};

// Each option contains its display text, path weights, and an explanation.
const questions = [
  { prompt: "How sure are you about the career you want?", options: [
    ["Very sure. I can name the job and explain what the work involves.", { degree: 2, transfer: 2, training: 2 }, "You have a specific job in mind, so you can check what employers actually require."],
    ["Fairly sure about the field. I’m still deciding which job in it would suit me.", { degree: 1, transfer: 3, training: 1, explore: 1 }, "You have a field in mind and room to compare jobs within it."],
    ["Somewhat sure. I’m between a few careers that would take me in different directions.", { transfer: 2, explore: 3 }, "You’re weighing careers that could require different training."],
    ["Still figuring it out. I’d like to see what a few jobs are actually like first.", { transfer: 1, explore: 4 }, "Trying out a few kinds of work could help you narrow down your options."],
  ] },
  { prompt: "What would make the first year affordable for you?", options: [
    ["I could cover most costs with aid, savings, or family support once I see the actual price.", { degree: 3, transfer: 2, training: 1 }, "You may have room to compare programs once you have actual prices."],
    ["I could pay for a lower-cost option, but I’d need to keep borrowing small.", { degree: 1, transfer: 3, training: 2 }, "Keeping borrowing low is a priority for you."],
    ["I need a steady paycheck while I’m in school or training.", { transfer: 2, training: 4, explore: 1 }, "You need a way to keep earning while you learn."],
    ["I haven’t seen the numbers yet. I need to know what aid I’d get and what I’d have to pay.", { degree: 1, transfer: 1, training: 1, explore: 2 }, "Getting real costs and aid offers would make your budget clearer."],
  ] },
  { prompt: "Where could you realistically go to school or train?", options: [
    ["I need to live at home and commute to somewhere I can reach regularly.", { degree: 1, transfer: 2, training: 1 }, "A reliable commute is part of what will make the plan work."],
    ["I could move within my state if I can afford housing and get home when I need to.", {}, "Housing and getting home matter when you compare in-state options."],
    ["I’d consider going out of state if the program was worth the added cost.", {}, "You can look farther afield while factoring in housing and travel."],
    ["I need a mostly online or hybrid option because travel would be hard to manage.", {}, "Check whether the program has labs, placements, or other required in-person sessions."],
  ] },
  { prompt: "If you had to make a decision by graduation, what do you actually have lined up?", options: [
    ["I have an admission offer or application in progress for a degree program I’d be willing to start.", { degree: 3, transfer: 2 }, "You have a degree program to compare against your other options. Check the decision deadline and whether your aid is confirmed."],
    ["I’ve found a local program I could start, but I’m still checking where it would lead.", { transfer: 3, training: 1, explore: 1 }, "You have a realistic local starting point. Check what the courses would count toward before you register."],
    ["I’ve found a specific training program or apprenticeship with an application deadline I can meet.", { training: 3, transfer: 1 }, "You have a specific training option to check. Find out when you’d hear back and what you’d do if you didn’t get a spot."],
    ["I don’t have an option I’m ready to say yes to. I need a plan for the next few months.", { explore: 3, transfer: 1, training: 1 }, "A short plan with dates for visits, applications, or job shadowing can give you a firmer next step."],
  ] },
];

const checks = {
  cost: ["What the full first year would cost, including travel, housing, and what I’d have to borrow.", "Get a real net price", "Line up two offers using the same expenses. Subtract grants and scholarships, then compare the remaining cost and borrowing separately.", "https://studentaid.gov/articles/evaluating-financial-aid-offers/", "Federal Student Aid"],
  credential: ["Which credential the employers I’d apply to actually want.", "Check the job requirements", "Look up the occupation and compare a few real job postings. Note which credentials are required and which are preferred.", "https://www.bls.gov/ooh/", "Occupational Outlook Handbook"],
  schedule: ["Whether I could finish if my work hours changed or I needed to switch to part-time.", "Ask about a schedule setback", "Ask the program to sketch a part-time schedule. Check when required courses are next offered and whether the change would affect aid.", "information.html#completion", "Completion risks"],
  outcomes: ["What graduates from that specific program typically earn and when those earnings are measured.", "Read the program’s earnings data", "Check the credential level, years since graduation, and whose earnings are included before comparing figures.", "https://collegescorecard.ed.gov/files/FieldOfStudyDataDocumentation.pdf", "College Scorecard methodology"],
};

const form = document.querySelector("#quiz");
const questionList = document.querySelector("#questions");
const result = document.querySelector("#result");
const resultTitle = document.querySelector("#result-title");
const matches = document.querySelector("#matches");
const nextCheck = document.querySelector("#next-check");
const budgetNotes = [
  "Treat financial aid as part of your budget once you’ve seen the actual offer.",
  "Set your borrowing limit before comparing schools, and include commuting or housing costs.",
  "Check the calendar and the paycheck together. Count paid training income once you have a written offer you can actually start.",
  "Get a cost estimate before ruling a route in or out. Run a school’s net price calculator or ask the financial aid office about an offer.",
];

function addQuestion(number, prompt, name, options) {
  const group = document.createElement("fieldset");
  const legend = document.createElement("legend");
  legend.textContent = `${number}. ${prompt}`;
  group.append(legend);

  for (const [value, answer] of options) {
    const label = document.createElement("label");
    label.className = "choice";
    const input = document.createElement("input");
    input.type = "radio";
    input.name = name;
    input.value = value;
    input.required = true;
    label.append(input, document.createTextNode(answer));
    group.append(label);
  }
  questionList.append(group);
}

function makeLink(href, label) {
  const link = document.createElement("a");
  link.href = href;
  link.textContent = label;
  return link;
}

for (const [index, question] of questions.entries()) {
  addQuestion(index + 1, question.prompt, `question-${index}`, question.options.map(([answer], choice) => [choice, answer]));
}
addQuestion(questions.length + 1, "Which unanswered question is most likely to change your mind?", "check", Object.entries(checks).map(([key, [answer]]) => [key, answer]));
form.hidden = false;

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(form);
  const answers = questions.map((question, index) => question.options[Number(data.get(`question-${index}`))]);
  const ranked = Object.entries(paths).map(([key, path]) => {
    const reasons = answers.map(([, weights, reason]) => ({ points: weights[key] ?? 0, reason }));
    const points = reasons.reduce((sum, answer) => sum + answer.points, 0);
    const strongest = reasons.sort((a, b) => b.points - a.points)[0];
    return { ...path, points, why: strongest.reason };
  }).sort((a, b) => b.points - a.points);
  const recommended = ranked.filter((path) => ranked[0].points - path.points <= 1);

  resultTitle.textContent = recommended.length === 1 ? "A route worth checking first" : "Routes worth comparing";
  const list = document.createElement("ul");
  list.className = "matches";
  for (const path of recommended) {
    const item = document.createElement("li");
    const title = document.createElement("strong");
    const details = document.createElement("p");
    title.textContent = path.title;
    details.textContent = `${path.why} ${path.next}`;
    item.append(title, details, makeLink(path.source, path.label));
    if (path.example) {
      const [exampleTitle, exampleUrl, description] = path.example;
      const example = document.createElement("p");
      example.className = "example";
      example.append("Example to learn from: ", makeLink(exampleUrl, exampleTitle), `. ${description}`);
      item.append(example);
    }
    list.append(item);
  }
  matches.replaceChildren(list);

  const [, checkTitle, task, href, linkLabel] = checks[data.get("check")];
  const heading = document.createElement("h3");
  const location = document.createElement("p");
  const budget = document.createElement("p");
  const instruction = document.createElement("p");
  heading.textContent = checkTitle;
  location.textContent = answers[2][2];
  budget.textContent = budgetNotes[Number(data.get("question-1"))];
  instruction.textContent = task;
  nextCheck.replaceChildren(location, budget, heading, instruction, makeLink(href, linkLabel));

  form.hidden = true;
  result.hidden = false;
  resultTitle.focus();
});

document.querySelector("#retake").addEventListener("click", () => {
  form.reset();
  result.hidden = true;
  form.hidden = false;
  form.querySelector("input").focus();
});
