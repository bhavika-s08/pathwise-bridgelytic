(() => {
  "use strict";

  const { fields, experiences, schools, programs, sortedSchools, rankingsUrl, exams } = window.PathwiseCatalog;
  const content = document.querySelector("#content");
  const announcement = document.querySelector("#announcement");
  const storageKey = "pathwise-planner-v1";
  const defaults = {
    answers: {}, step: 0, complete: false, shortlist: [], credits: [],
    tasks: {}, notes: [], courses: [], skills: {}, role: "current", sat: "",
    budget: "", resident: false, school: "",
  };
  let state = { ...defaults };
  try {
    state = { ...defaults, ...JSON.parse(localStorage.getItem(storageKey) || "{}") };
  } catch {}
  let route = "";
  let routePath = "";
  let catalogFilter = "";
  let experienceFilter = "";

  function save() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(state));
    } catch {
      document.querySelector("#storage-note").textContent = "Browser storage is unavailable. Changes last for this visit.";
    }
  }

  function escape(value) {
    return String(value ?? "").replace(/[&<>"']/g, character =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]);
  }

  const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
  const money = value => currency.format(value);
  const option = (value, label, selected) => `<option value="${escape(value)}"${selected === value ? " selected" : ""}>${escape(label)}</option>`;
  const external = (url, label) => `<a href="${url}" target="_blank" rel="noopener noreferrer">${escape(label)}</a>`;
  const link = (destination, label) => `<a href="#${destination}">${escape(label)}</a>`;
  const action = (name, label, value = "", extra = "") =>
    `<button type="button" class="link" data-action="${name}" data-value="${escape(value)}" ${extra}>${escape(label)}</button>`;
  const title = (label, heading, description = "") =>
    `<div class="intro"><p class="eyebrow">${label}</p><h1>${heading}</h1>${description ? `<p class="lead">${description}</p>` : ""}</div>`;

  const stages = {
    early: "High school · grades 9–10",
    junior: "High school · junior",
    senior: "High school · senior",
    first: "College · first year",
    continuing: "College · second year or later",
  };
  const interests = Object.fromEntries(Object.entries(fields).map(([key, field]) => [key, field.name]));
  const questions = [
    { key: "stage", title: "Where are you in school?", help: "Your stage changes the next steps in your plan.", options: stages },
    { key: "certainty", title: "How settled is your direction?", help: "You can keep several options open.", options: { open: "I’m exploring", few: "I’m deciding between a few ideas", sure: "I have a direction in mind" } },
    { key: "interest", title: "What would you study if you could try it for a week?", help: "Pick up to three areas you want to explore.", options: interests, limit: 3 },
    { key: "activity", title: "Which projects would you actually want to do?", help: "Pick up to two. Activities inside and outside school both count.", options: { cs: "Build a small app or game", data: "Find a pattern in a messy dataset", psych: "Run a study about learning or behavior", health: "Investigate a community health issue", bme: "Prototype an assistive device", design: "Test a design with people who might use it" }, limit: 2 },
    { key: "experience", title: "How do you want to learn in college?", help: "Pick up to three experiences to prioritize when comparing programs.", options: { ...experiences, open: "I’m open to different formats" }, limit: 3 },
    { key: "work", title: "What would you like to have by graduation?", help: "Pick the outcome you’d most like to work toward.", options: { coop: "Substantial work experience", projects: "Projects I can show or talk through", research: "Research experience and methods", open: "A clearer sense of what kind of work I want" } },
    { key: "testing", title: "Do you want to record an SAT score?", help: "Keep it as application context in your plan. You can skip this step.", custom: "sat" },
    { key: "school", title: "Do you have a college in mind?", help: "Optional. Use it to make your advisor questions more specific.", custom: "school" },
    { key: "academic", title: "What do you want from your next term?", help: "This shapes the first academic task in your plan.", options: { sample: "Try a subject before committing", foundation: "Build a foundation for a major", credit: "Figure out how my existing credits apply", balance: "Find a manageable course load" } },
    { key: "budget", title: "What annual tuition fits your planning budget?", help: "Optional. This compares published tuition before aid, housing, and fees.", custom: "budget" },
    { key: "decision", title: "What decision needs your attention first?", help: "Your plan will lead with this decision.", options: { schools: "Which colleges or programs to shortlist", credits: "Which AP, IB, or college credits I can use", classes: "Which class to take next", career: "Which skills to build for a career I’m curious about" } },
    { key: "priority", title: "What should break a tie between two programs?", help: "This determines which factor Pathwise sorts by first.", options: { experience: "The learning experience I want", cost: "Lower published tuition", credit: "More of my tracked exams have published credit matches", interest: "The closest match to my interests" } },
  ];

  const selected = key => state.answers[key] || [];
  const preference = key => selected(key)[0];
  const stage = () => preference("stage");
  const isCollege = () => ["first", "continuing"].includes(stage());

  function interestScore(path) {
    return 3 * Number(selected("interest").includes(path)) + 2 * Number(selected("activity").includes(path));
  }

  function suggestedFields() {
    return Object.keys(fields).filter(path => interestScore(path))
      .sort((a, b) => interestScore(b) - interestScore(a));
  }

  function preferredFeatures() {
    return selected("experience").filter(key => Object.hasOwn(experiences, key));
  }

  function matchedFeatures(program) {
    return preferredFeatures().filter(feature => program.features.includes(feature));
  }

  function tuition(school) {
    return school.tuition[school.tuition.length > 1 && !state.resident ? 1 : 0];
  }

  function tuitionText(school) {
    return school.tuition.length === 2
      ? `${money(school.tuition[0])} in state · ${money(school.tuition[1])} out of state`
      : money(school.tuition[0]);
  }

  function examResult(entry, program) {
    const school = schools[program.school];
    const yearRange = school.examYear?.[entry.kind];
    if (!entry.score) return { text: "Score pending" };
    if (yearRange && (entry.year < yearRange[0] || entry.year > yearRange[1])) {
      return { text: `Check the registrar’s chart for your exam year (this chart covers ${yearRange.join("–")}).` };
    }
    const rules = school[entry.kind]?.[entry.exam];
    if (!rules) return { text: "Check the full official chart" };
    const rule = rules.findLast(([minimum]) => Number(entry.score) >= minimum);
    if (!rule) return { text: `Below the published score threshold (${rules[0][0]})` };
    return { credits: rule[1], text: `${rule[2]} · ${rule[1]} ${school.unit}` };
  }

  function creditMatches(program) {
    return state.credits.filter(entry => entry.kind !== "de" && examResult(entry, program).credits).length;
  }

  function orderedPrograms(list) {
    const order = preference("priority");
    const matches = program => matchedFeatures(program).length;
    const betterFit = (a, b) => interestScore(b.path) - interestScore(a.path) ||
      Number(b.features.includes(preference("work"))) - Number(a.features.includes(preference("work")));
    return [...list].sort((a, b) => {
      if (order === "cost") return tuition(schools[a.school]) - tuition(schools[b.school]) || betterFit(a, b);
      if (order === "credit") return creditMatches(b) - creditMatches(a) || betterFit(a, b);
      if (order === "interest") return betterFit(a, b) || matches(b) - matches(a);
      return matches(b) - matches(a) || betterFit(a, b);
    });
  }

  function reasons(program) {
    const features = matchedFeatures(program);
    const school = schools[program.school];
    const matches = creditMatches(program);
    const lines = [];
    if (interestScore(program.path)) lines.push(`Matches your interest in ${fields[program.path].name}`);
    if (features.length) lines.push(features.map(key => experiences[key]).join(" · "));
    if (Number(state.budget) > 0 && tuition(school) <= Number(state.budget)) lines.push("Within your published-tuition budget");
    if (matches) lines.push(`${matches} tracked exam${matches === 1 ? "" : "s"} with published matches`);
    return lines.join(" · ");
  }

  function home() {
    return `
      <section class="hero">
        <div>
          <h1>Find the path that fits <em>where you’re headed.</em></h1>
          <p class="lead">Compare programs, see where your credits could count, and decide what to do next.</p>
          <div class="actions">${link("quiz", state.complete ? "Revisit my quiz" : "Take the quiz")}${link("explore", "Explore paths")}</div>
        </div>
        <figure><img src="./assets/pathwise-journey.png" width="1672" height="941" alt="An illustrated trail winds from a high school toward a university campus."></figure>
      </section>
      <section class="section" aria-labelledby="ways">
        <h2 id="ways">What are you deciding?</h2>
        <div class="list-row"><span class="meta">Choosing a program</span><div>${link("explore", "Compare degrees and experiences")}<p>See what changes from one school to another, including co-op and required internships.</p></div></div>
        <div class="list-row"><span class="meta">Planning coursework</span><div>${link("credits", "Check my AP, IB, and dual-enrollment credits")}<p>Use your own scores and courses when you compare programs.</p></div></div>
        <div class="list-row"><span class="meta">Building a direction</span><div>${link("plan", "Open my plan")}<p>Choose a skill to practice, log courses you’ve tried, and bring specific questions to an advisor or mentor.</p></div></div>
      </section>`;
  }

  function quiz() {
    const question = questions[state.step] || questions[0];
    const picks = selected(question.key);
    let inputs = "";
    if (question.options) {
      inputs = `<div class="answer-list">${Object.entries(question.options).map(([key, label]) =>
        `<button type="button" class="answer" data-action="answer" data-value="${key}" aria-pressed="${picks.includes(key)}">${escape(label)}</button>`
      ).join("")}</div>`;
    } else if (question.custom === "sat") {
      inputs = `<label class="field">SAT total (400–1600)<input name="sat" type="number" min="400" max="1600" step="10" value="${escape(state.sat)}" placeholder="Optional"></label>`;
    } else if (question.custom === "school") {
      inputs = `<label class="field">College name<input name="school" maxlength="100" value="${escape(state.school)}" placeholder="Optional"></label>`;
    } else {
      inputs = `<label class="field">Annual tuition budget in USD<input name="budget" type="number" min="0" max="200000" value="${escape(state.budget)}" placeholder="Optional"></label>
        <label class="check"><input name="resident" type="checkbox" ${state.resident ? "checked" : ""}> Use in-state tuition for Maryland</label>`;
    }
    const paths = suggestedFields().map(key => fields[key].name);
    const features = preferredFeatures().map(key => experiences[key]);
    return `${title("The Pathwise quiz", "What fits <em>your plans?</em>")}
      <progress value="${state.step + 1}" max="${questions.length}" aria-label="Quiz progress"></progress>
      <span class="progress-label">Question ${state.step + 1} of ${questions.length}${state.complete ? " · " + link("plan", "See saved results") : ""}</span>
      <div class="split">
        <form id="quiz-form" class="panel">
          <h2 tabindex="-1" id="question-heading">${question.title}</h2><p>${question.help}</p>
          ${inputs}
          <div class="actions">
            ${state.step ? action("back", "Back") : link("home", "Home")}
            <button class="link" type="submit" ${question.options && !picks.length ? "disabled" : ""}>${state.step === questions.length - 1 ? "See my plan" : "Continue"}</button>
            ${question.limit && question.key !== "experience" ? action("skip", "Skip for now") : ""}
            ${state.complete && state.step ? action("first-question", "Review from question one") : ""}
            ${question.key === "school" ? link("credits", "Record AP, IB, or dual enrollment") : ""}
          </div>
        </form>
        <aside aria-labelledby="profile-heading"><p class="eyebrow">Your answers so far</p><h2 id="profile-heading">Your priorities</h2>
          <ul class="soft-list">${[stages[stage()], ...paths, ...features].filter(Boolean).map(value => `<li>${escape(value)}</li>`).join("") || "<li>Your choices appear here as you go.</li>"}</ul>
          <p class="status">You can leave and come back to this quiz in the same browser.</p>
        </aside>
      </div>`;
  }

  function explore() {
    const items = Object.entries(fields).filter(([, field]) => !catalogFilter || field.area === catalogFilter);
    return `${title("Explore paths", "What could you <em>study?</em>", "Choose a field to see degrees at different schools and compare the experience each offers.")}
      <div class="filters"><label class="field">Field of study<select id="area-filter">${option("", "All fields", catalogFilter)}${[...new Set(Object.values(fields).map(field => field.area))].map(area => option(area, area, catalogFilter)).join("")}</select></label></div>
      ${items.map(([key, field]) => `<div class="list-row"><span class="meta">${field.area}</span><div>
        <h2>${field.name}</h2><p>${field.summary}</p>${link("programs/" + key, "Explore this path")}
      </div></div>`).join("")}`;
  }

  function programList() {
    const field = fields[routePath];
    const items = orderedPrograms(programs.filter(program => program.path === routePath &&
      (!experienceFilter || program.features.includes(experienceFilter))));
    return `<div class="actions">${link("explore", "All fields")}</div>
      ${title("Program explorer", field.name, field.summary)}
      <p class="status">Four-school starter catalog · National university rank references the ${external(rankingsUrl, "2027 U.S. News list")}. Some degrees are adjacent to the field.</p>
      ${shortlistHeader()}
      <div class="filters"><label class="field">Program experience<select id="experience-filter">
        ${option("", "All experiences", experienceFilter)}${Object.entries(experiences).map(([key, label]) => option(key, label, experienceFilter)).join("")}
      </select></label></div>
      ${items.length ? items.map(programSummary).join("") : '<p>No programs in this field have that experience listed. Choose another filter to keep exploring.</p>'}`;
  }

  function shortlistHeader() {
    return `<div class="shortlist section"><span>${state.shortlist.length} of 3 programs in your shortlist</span>
      <div class="actions">${link("credits", "Add my credits")}${state.shortlist.length >= 2 ? link("compare", "Compare shortlist") : "<small>Add at least two to compare.</small>"}</div></div>`;
  }

  function programSummary(program) {
    const school = schools[program.school];
    const saved = state.shortlist.includes(program.id);
    const detail = reasons(program);
    return `<article class="list-row"><div class="meta">${school.location}<br>National rank ${school.rank}</div><div>
      <h3>${school.name}</h3><p><strong>${program.degree}</strong> · ${tuitionText(school)}</p>
      <p>${program.description}</p>${detail ? `<p class="status">${detail}</p>` : ""}
      <div class="sources">${external(program.url, "Degree details")}${external(school.examUrl, "AP policy")}${external(school.ibUrl || school.examUrl, "IB policy")}${external(school.transferUrl, "Dual-enrollment policy")}${external(school.tuitionUrl, "Tuition source")}</div>
      <div class="actions">${action("shortlist", saved ? "Remove from shortlist" : "Add to shortlist", program.id, `aria-pressed="${saved}"${!saved && state.shortlist.length >= 3 ? " disabled" : ""}`)}</div>
    </div></article>`;
  }

  function compare() {
    const items = state.shortlist.map(id => programs.find(program => program.id === id)).filter(Boolean);
    const row = (label, value) => `<tr><th scope="row">${label}</th>${items.map(program => `<td>${value(program, schools[program.school])}</td>`).join("")}</tr>`;
    const identity = items.length ? items.map(item => link("programs/" + item.path, fields[item.path].name)) : [link("explore", "Browse fields")];
    return `${title("Your shortlist", "Compare <em>programs.</em>", "Look at what you’d study, what you’d pay, and what your existing coursework could count for.")}
      <div class="actions">${[...new Set(identity)].join("")}${link("credits", "Edit my credits")}</div>
      ${items.length < 2 ? "<p>Add at least two programs from Explore paths to compare them here.</p>" : `
        <div class="compare-table" tabindex="0" role="region" aria-label="Side-by-side program comparison">
        <table><thead><tr><th scope="col">Compare</th>${items.map(program => `<th scope="col">${schools[program.school].name}<br><small>${program.degree}</small></th>`).join("")}</tr></thead>
        <tbody>
        ${row("Program specialty", program => `${program.description}<br>${external(program.url, "Degree details")}`)}
        ${row("Experiences", program => program.features.map(key => experiences[key]).join(" · ") || "See degree details")}
        ${row("2026–27 tuition", (_, school) => `<strong>${tuitionText(school)}</strong><br>${school.note}<br>${external(school.tuitionUrl, "Tuition source")}`)}
        ${row("Your AP exams", program => examColumn(program, "ap"))}
        ${row("Your IB exams", program => examColumn(program, "ib"))}
        ${row("Your dual enrollment", program => transferColumn(program))}
        ${row("Next step", program => reasons(program) || "Check how the degree requirements and first-year schedule fit your goals.")}
        ${row("Shortlist", program => action("shortlist", "Remove", program.id, `aria-label="Remove ${escape(program.degree)} at ${escape(schools[program.school].name)}"`))}
        </tbody></table></div>
        <p class="status">Tuition excludes fees, housing, and aid. Credit matches are counted by exam. Credit units vary by school, and overlapping courses may receive credit only once. Ask the department what applies to your degree.</p>
      `}`;
  }

  function examName(entry) {
    return entry.name || exams[entry.kind]?.[entry.exam] || "";
  }

  function examColumn(program, kind) {
    const entries = state.credits.filter(entry => entry.kind === kind);
    const school = schools[program.school];
    const summary = entries.map(entry => ({ entry, result: examResult(entry, program) }));
    const count = summary.filter(({ result }) => result.credits).length;
    return `${summary.length ? `<strong>${count} of ${summary.length} with a published credit match</strong><ul>${summary.map(({ entry, result }) =>
      `<li>${escape(examName(entry))} (${entry.expected && entry.score ? "expected " : ""}${escape(entry.score || "pending")}): ${result.text}</li>`).join("")}</ul>` : "No exams entered.<br>"}${external(kind === "ib" ? school.ibUrl || school.examUrl : school.examUrl, "Official credit chart")}`;
  }

  function transferColumn(program) {
    const school = schools[program.school];
    const entries = state.credits.filter(entry => entry.kind === "de");
    const reviewed = entries.filter(entry => entry.awards?.[program.school] !== undefined);
    const total = reviewed.reduce((sum, entry) => sum + Number(entry.awards[program.school]), 0);
    return `${entries.length ? `<p>${reviewed.length} of ${entries.length} courses reviewed${reviewed.length ? ` · ${total} ${school.unit} recorded` : ""}</p>
      <ul>${entries.map(entry => `<li>${escape(entry.name)} · ${entry.awards?.[program.school] === undefined ? "Awaiting evaluation" : `${entry.awards[program.school]} ${school.unit} (student-entered)`}</li>`).join("")}</ul>` : ""}
      <p>${school.transfer}</p>${external(school.transferUrl, "Transfer policy")}`;
  }

  let editCredit = "";
  let creditKind = "ap";
  let creditExam = "calc";

  function credits() {
    const editing = state.credits.find(entry => entry.id === editCredit);
    const kind = creditKind;
    const showName = kind === "de" || creditExam === "other";
    const currentYear = new Date().getFullYear();
    return `${title("Coursework & exams", "See where your <em>credits could count.</em>", "Enter scores you have or save a course you’re planning. Your comparison uses the published tables for the exams covered here.")}
      <div class="split">
        <form id="credit-form" class="panel">
          <h2>${editing ? "Edit coursework" : "Add coursework"}</h2>
          <div class="fields">
            <label class="field">Credit type<select name="kind" id="credit-kind">
              ${[["ap", "AP exam"], ["ib", "IB exam"], ["de", "Dual enrollment"]].map(([key, label]) => option(key, label, kind)).join("")}
            </select></label>
            ${kind === "de" ? "" : `<label class="field grow">Exam<select name="exam" id="credit-exam">
              ${Object.entries(exams[kind]).map(([key, label]) => option(key, label, creditExam)).join("")}
            </select></label>`}
          </div>
          ${showName ? `<label class="field">${kind === "de" ? "Course title or code" : "Exam name"}<input name="name" required maxlength="100" value="${escape(editing?.name || "")}"></label>` : ""}
          ${kind === "de" ? `<label class="field">College that grants the credit<input name="college" required maxlength="100" value="${escape(editing?.college || "")}"></label>` : `
            <div class="fields"><label class="field">Exam year<input name="year" type="number" min="2000" max="2050" required value="${escape(editing?.year || currentYear)}"></label>
            <label class="field">Score<input name="score" type="number" min="1" max="${kind === "ap" ? "5" : "7"}" value="${escape(editing?.score || "")}" placeholder="Pending"></label></div>
            <label class="check"><input name="expected" type="checkbox" ${editing?.expected ? "checked" : ""}> This is an expected score</label>`}
          <div class="actions"><button class="link" type="submit">Save coursework</button>${editing ? action("cancel-credit", "Cancel edit") : ""}</div>
          <p id="credit-error" class="status" role="status"></p>
        </form>
        <section aria-labelledby="record-heading"><h2 id="record-heading">My credit record</h2>
          ${state.credits.length ? state.credits.map(creditRecord).join("") : "<p>Your saved exams and college courses will appear here.</p>"}
          <div class="actions">${link(state.shortlist.length >= 2 ? "compare" : "explore", state.shortlist.length >= 2 ? "Compare my shortlist" : "Explore school policies")}</div>
        </section>
      </div>`;
  }

  function creditRecord(entry) {
    const detail = entry.kind === "de" ? escape(entry.college) : `${entry.year} · ${entry.score ? (entry.expected ? "Expected " : "Score ") + entry.score : "Score pending"}`;
    return `<div class="entry"><strong>${entry.kind === "de" ? "" : entry.kind.toUpperCase() + " "}${escape(examName(entry))}</strong>
      <p class="status">${detail}</p>
      <div class="actions">${action("edit-credit", "Edit", entry.id)}${action("remove-credit", "Remove", entry.id)}</div>
      ${entry.kind === "de" ? `<details><summary>Record a school’s evaluation</summary>
        <form data-award="${entry.id}"><div class="fields"><label class="field">School<select name="school">
        ${sortedSchools.map(key => option(key, schools[key].name)).join("")}</select></label>
        <label class="field">Credit units awarded<input name="amount" type="number" min="0" max="30" step=".5" placeholder="Blank clears record"></label></div>
        <button class="link" type="submit">Save evaluation</button></form>
        <p class="status">Record the school’s units after it reviews this course. Enter 0 if the school awarded no credit.</p>
        ${Object.entries(entry.awards || {}).map(([id, amount]) => `<p class="status">${schools[id].name} · ${amount} ${schools[id].unit}</p>`).join("")}
      </details>` : ""}</div>`;
  }

  const careerTracks = {
    current: { label: "Skills for my top field", skills: [], practice: "" },
    ml: { label: "Machine learning engineering · OpenAI example", skills: ["Software fundamentals", "Training and evaluating models", "Explaining model tradeoffs"],
      practice: "Train a small model on a public dataset. Compare it against a simple baseline and document where it fails.",
      source: "https://openai.com/careers/machine-learning-engineer-api-multicloud-san-francisco/" },
    ux: { label: "User experience design", skills: ["User interviews", "Interactive prototyping", "Usability testing"],
      practice: "Prototype one user flow and ask two volunteers to try it. Write down what you’d change." },
    research: { label: "Research and analysis", skills: ["Writing a research question", "Gathering and analyzing evidence", "Communicating uncertainty"],
      practice: "Choose a question you can answer with public data and write a one-page summary of your method, findings, and limits." },
  };
  const taskNames = {
    credits: "Verify how my credits apply", classes: "Pick a starter course", schools: "Build a program shortlist", career: "Practice one career skill", mentor: "Bring one question to an advisor or mentor",
  };
  const courseRatings = { enjoyed: "I’d take more like this", mixed: "I’m on the fence", rethink: "I’d try a different direction" };

  function nextTasks(path) {
    const field = fields[path];
    const course = field?.course.toLowerCase() || "a course from a field you’re curious about";
    const school = state.school.trim();
    const details = {
      schools: isCollege() ? "Compare degree maps and declaration requirements with an advisor before you register." :
        "Shortlist two programs with different learning formats. Compare what is required and when it starts.",
      credits: state.credits.length ? "Ask whether an exam or college course can replace a major requirement, count toward general education, or count as an elective." :
        "Record one AP or IB exam or college course. Then check how each shortlisted school evaluates it.",
      classes: isCollege() ? `Ask an advisor where ${course} would fit in your next semester.` :
        `Ask your counselor about a class or club where you can explore ${course}.`,
      career: "Pick one skill in the skills check and define a small piece of work you can show someone.",
      mentor: school ? `Ask your counselor or an advisor at ${escape(school)} which credits and first-year courses apply to your intended degree.` :
        "Ask what they would verify first if they were choosing between your shortlisted programs.",
    };
    if (preference("academic") === "balance") details.classes = "Check the weekly workload and prerequisites before choosing next term’s courses.";
    if (preference("academic") === "credit") details.classes = "Confirm your placement before repeating or skipping an introductory course.";
    if (preference("academic") === "foundation") details.classes = `Find the first required course in ${field?.name || "your degree map"} and check its prerequisites.`;
    return [...new Set([preference("decision"), "schools", "credits", "classes", "career", "mentor"].filter(Boolean))].map(key => [key, details[key]]);
  }

  function plan() {
    const paths = suggestedFields();
    const top = orderedPrograms(programs.filter(program => paths.includes(program.path))).slice(0, 3);
    const items = state.shortlist.map(id => programs.find(program => program.id === id)).filter(Boolean);
    const recent = state.courses[0];
    const done = Object.values(state.tasks).filter(Boolean).length;
    const pending = nextTasks(paths[0]).find(([key]) => !state.tasks[key]);
    return `${title("My plan", "Make your <em>next decision.</em>", stages[stage()] || "A place to keep the decisions, courses, and skills you want to revisit.")}
      <div class="actions">${link("quiz", state.complete ? "Review quiz answers" : "Take the quiz")}${link("credits", "My credits")}${link("explore", "Explore paths")}</div>
      ${state.complete ? `<section class="section">
        <h2>Programs to look at first</h2>
        <p>${top.length ? "Start with these options based on your quiz answers." : "Browse the catalog and choose a field you’d like to test first."}</p>
        ${top.map(program => `<div class="list-row"><span class="meta">${fields[program.path].name}</span><div><h3>${schools[program.school].name}</h3><p>${program.degree}</p><p>${reasons(program) || program.description}</p>${link("programs/" + program.path, "Explore this path")}</div></div>`).join("")}
        <p class="status">${state.sat ? `SAT ${escape(state.sat)} · recorded for planning` : ""}${state.sat && state.budget ? " · " : ""}${state.budget ? `Annual tuition budget ${money(Number(state.budget))}` : ""}</p>
      </section>` : ""}
      <section class="section"><h2>My shortlist</h2>
        ${items.length ? `<ul class="soft-list">${items.map(program => `<li>${schools[program.school].name} · ${program.degree}</li>`).join("")}</ul>` : "<p>Add programs from Explore paths to keep them here.</p>"}
        ${items.length >= 2 ? link("compare", "Compare my shortlist") : link("explore", "Browse programs")}
      </section>
      <section class="section"><h2>Next steps</h2><p>${done} of ${Object.keys(taskNames).length} complete</p>
        ${nextTasks(paths[0]).map(([key, detail]) => `<div class="list-row"><span class="meta">${key === preference("decision") ? "First priority" : "To do"}</span>
          <div><label class="check"><input type="checkbox" data-task="${key}" ${state.tasks[key] ? "checked" : ""}> ${taskNames[key]}</label><p>${detail}</p></div></div>`).join("")}
      </section>
      <div class="split section">
        <section><h2>Career skills check</h2>${skillsSection(paths[0])}</section>
        <section><h2>Mentor conversation</h2>
          <p>Bring a specific question and one piece of work or feedback to a counselor, advisor, or someone in the field.</p>
          <ul class="soft-list">
            <li>${escape(state.school ? `Which of my credits would count toward my major at ${state.school}?` : "Which of my credits would count toward my major?")}</li>
            <li>${preferredFeatures().length ? `How early can I take part in ${experiences[preferredFeatures()[0]].toLowerCase()}?` : "Which first-year class or project would help me test this major?"}</li>
            <li>${recent ? `What should I try next based on my experience in ${escape(recent.name)}?` : "What would you look for in a beginner’s portfolio or project?"}</li>
          </ul>
        </section>
      </div>
      <div class="split section">
        <section><h2>Course feedback</h2><p>Save what you noticed about a class you tried.</p>
          <form id="course-form"><div class="fields"><label class="field grow">Course name<input name="name" required maxlength="100"></label>
            <label class="field grow">How did it feel?<select name="rating">${Object.entries(courseRatings).map(([key, label]) => option(key, label)).join("")}</select></label></div>
            <label class="field">One thing you learned about your interests<textarea name="note" rows="2" maxlength="400"></textarea></label>
            <button type="submit" class="link">Save course feedback</button>
          </form>
          ${recent ? `<p class="status">${recent.rating === "enjoyed" ? "Look up a follow-on course and check its prerequisites." : recent.rating === "mixed" ? "Try a related class with a different format and compare what you enjoyed." : "Try a starter course from a different path before committing."}</p>` : ""}
          ${state.courses.map(course => `<div class="entry"><strong>${escape(course.name)}</strong><p>${courseRatings[course.rating]}${course.note ? ` · ${escape(course.note)}` : ""}</p>${action("remove-course", "Remove feedback", course.id)}</div>`).join("")}
        </section>
        <section><h2>Weekly check-in</h2>
          <p>${pending ? `Next on your plan: ${taskNames[pending[0]].toLowerCase()}.` : "You’ve checked off your next steps. Write down what you want to explore next."}</p>
          <form id="note-form"><label class="field">What changed, and what will you try next?<textarea name="note" rows="3" required maxlength="700"></textarea></label>
          <div class="actions"><button type="submit" class="link">Save check-in</button>${action("reminder", "Download a weekly calendar reminder")}</div></form>
          ${state.notes.map(note => `<div class="entry"><span class="meta">${escape(note.date)}</span><p>${escape(note.text)}</p>${action("remove-note", "Remove check-in", note.id)}</div>`).join("")}
        </section>
      </div>`;
  }

  function skillsSection(path) {
    const field = fields[path];
    const track = careerTracks[state.role] || careerTracks.current;
    const skills = state.role === "current" ? [field?.skill || "Trying a foundational skill", "Explaining what I did", "Using feedback to improve"] : track.skills;
    const exercise = track.practice || "Choose a small course or personal project, explain one decision you made, and ask someone for feedback.";
    const selfRating = ["New to this", "Tried with guidance", "Can show an example"];
    const next = skills.find((_, index) => state.skills[`${state.role}:${path || ""}:${index}`] !== "2");
    return `<label class="field">Role or direction<select id="track-select">
      ${Object.entries(careerTracks).map(([key, item]) => option(key, item.label, state.role)).join("")}</select></label>
      ${skills.map((label, index) => {
        const key = `${state.role}:${path || ""}:${index}`;
        return `<label class="field entry">${label}<select data-skill="${key}">${option("", "Choose a self-rating", state.skills[key])}
          ${selfRating.map((value, level) => option(String(level), value, state.skills[key])).join("")}</select></label>`;
      }).join("")}
      <p><strong>${next ? `Practice next: ${next.toLowerCase()}.` : "You have examples for all three skills."}</strong> ${exercise}</p>
      ${track.source ? `<p class="status">Student practice based on skills in an experienced role. ${external(track.source, "Read the role description")}</p>` : ""}`;
  }

  const views = { home, quiz, explore, programs: programList, compare, credits, plan };

  function render({ navigate = false, focus = "" } = {}) {
    const previous = document.activeElement;
    const control = previous?.id ? `#${previous.id}` :
      previous?.dataset?.action ? `[data-action="${previous.dataset.action}"][data-value="${CSS.escape(previous.dataset.value || "")}"]` :
      previous?.dataset?.skill ? `[data-skill="${previous.dataset.skill}"]` :
      previous?.dataset?.task ? `[data-task="${previous.dataset.task}"]` : "";
    content.innerHTML = views[route]();
    if (navigate) {
      document.querySelectorAll("[data-tab]").forEach(item => {
        if (item.dataset.tab === (route === "programs" ? "explore" : route === "compare" ? "plan" : route)) item.setAttribute("aria-current", "page");
        else item.removeAttribute("aria-current");
      });
      window.scrollTo({ top: 0 });
      content.focus({ preventScroll: true });
      return;
    }
    if (focus || control) content.querySelector(focus || control)?.focus({ preventScroll: true });
  }

  function navigate() {
    const [view, path] = location.hash.slice(1).split("/");
    if (view === "content") {
      content.focus();
      return;
    }
    const next = Object.hasOwn(views, view) && (view !== "programs" || Object.hasOwn(fields, path)) ? view : "home";
    if (path !== routePath) experienceFilter = "";
    route = next;
    routePath = path;
    render({ navigate: true });
  }

  function changeStep(delta) {
    state.step += delta;
    save();
    render({ focus: "#question-heading" });
    document.querySelector("#question-heading").scrollIntoView({ block: "nearest" });
  }

  function updateAnswer(value) {
    const question = questions[state.step];
    const values = selected(question.key);
    if (values.includes(value) && question.limit) state.answers[question.key] = values.filter(key => key !== value);
    else if (!question.limit || value === "open") state.answers[question.key] = [value];
    else if (values.length < question.limit || values.includes("open")) {
      state.answers[question.key] = [...values.filter(key => key !== "open"), value];
    } else {
      announcement.textContent = `Choose up to ${question.limit}. Deselect an answer to pick another.`;
      return;
    }
    save();
    render();
  }

  const uid = () => crypto.randomUUID();

  function chooseCredit(entry) {
    editCredit = entry?.id || "";
    creditKind = entry?.kind || "ap";
    creditExam = entry?.exam || "calc";
  }

  function downloadReminder() {
    const date = new Date();
    const daysUntilSunday = (7 - date.getDay()) % 7 || 7;
    date.setDate(date.getDate() + daysUntilSunday);
    const pad = number => String(number).padStart(2, "0");
    const start = `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}`;
    const stamp = new Date().toISOString().replace(/[-:]|\.\d{3}/g, "");
    const ics = [
      "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Pathwise//Weekly Check-in//EN", "BEGIN:VEVENT",
      `UID:${uid()}@pathwise`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${start}`, "RRULE:FREQ=WEEKLY",
      "SUMMARY:Pathwise weekly check-in", "DESCRIPTION:Review your next task and record what changed.",
      `URL:${new URL("#plan", location.href).href}`, "BEGIN:VALARM", "ACTION:DISPLAY", "TRIGGER:-PT12H",
      "DESCRIPTION:Pathwise check-in tomorrow", "END:VALARM", "END:VEVENT", "END:VCALENDAR", "",
    ].join("\r\n");
    const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "pathwise-weekly-check-in.ics";
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    announcement.textContent = "Calendar file downloaded. Import it into your calendar to set up the reminder.";
  }

  const actions = {
    answer: updateAnswer,
    back: () => changeStep(-1),
    skip: () => changeStep(1),
    "first-question": () => changeStep(-state.step),
    shortlist(id) {
      if (!programs.some(program => program.id === id)) return;
      if (state.shortlist.includes(id)) state.shortlist = state.shortlist.filter(item => item !== id);
      else if (state.shortlist.length < 3) state.shortlist = [...state.shortlist, id];
      save();
      render();
      announcement.textContent = `${state.shortlist.length} of 3 programs in your shortlist.`;
    },
    "edit-credit"(id) {
      chooseCredit(state.credits.find(entry => entry.id === id));
      render({ focus: "#credit-kind" });
    },
    "cancel-credit"() {
      chooseCredit();
      render({ focus: "#credit-kind" });
    },
    "remove-credit"(id) {
      state.credits = state.credits.filter(entry => entry.id !== id);
      if (id === editCredit) chooseCredit();
      save();
      render({ focus: "#credit-kind" });
    },
    "remove-course"(id) {
      state.courses = state.courses.filter(entry => entry.id !== id);
      save();
      render({ focus: "#course-form input" });
    },
    "remove-note"(id) {
      state.notes = state.notes.filter(entry => entry.id !== id);
      save();
      render({ focus: "#note-form textarea" });
    },
    reminder: downloadReminder,
  };

  content.addEventListener("click", event => {
    const button = event.target.closest("[data-action]");
    if (button && Object.hasOwn(actions, button.dataset.action)) actions[button.dataset.action](button.dataset.value);
  });

  content.addEventListener("change", event => {
    const target = event.target;
    switch (target.id) {
      case "area-filter": catalogFilter = target.value; break;
      case "experience-filter": experienceFilter = target.value; break;
      case "track-select": state.role = target.value; save(); break;
      case "credit-kind": creditKind = target.value; creditExam = Object.keys(exams[creditKind] || {})[0] || ""; editCredit = ""; break;
      case "credit-exam": creditExam = target.value; break;
      default:
        if (target.dataset.task) state.tasks[target.dataset.task] = target.checked;
        else if (target.dataset.skill) state.skills[target.dataset.skill] = target.value;
        else return;
        save();
    }
    render();
  });

  function saveCredit(form) {
    const kind = form.get("kind");
    const exam = form.get("exam");
    const name = String(form.get("name") || "").trim();
    const college = String(form.get("college") || "").trim();
    const previous = state.credits.find(entry => entry.id === editCredit);
    if ((kind === "de" && (!name || !college)) || (exam === "other" && !name)) {
      document.querySelector("#credit-error").textContent = "Enter the missing coursework name or college.";
      return;
    }
    const duplicate = state.credits.some(entry => entry.id !== editCredit && entry.kind === kind && (
      kind === "de" ? entry.name.toLowerCase() === name.toLowerCase() && entry.college.toLowerCase() === college.toLowerCase() :
        entry.exam === exam && (exam !== "other" || entry.name.toLowerCase() === name.toLowerCase())
    ));
    if (duplicate) {
      document.querySelector("#credit-error").textContent = "This coursework is already in your record. Edit the existing entry to update it.";
      return;
    }
    const id = previous?.id || uid();
    const entry = kind === "de" ? { id, kind, name, college,
      awards: previous?.name === name && previous?.college === college ? previous.awards : {} } :
      { id, kind, exam, name, score: form.get("score"), year: Number(form.get("year")), expected: form.has("expected") };
    state.credits = previous ? state.credits.map(item => item.id === id ? entry : item) : [...state.credits, entry];
    chooseCredit();
    save();
    render({ focus: "#credit-kind" });
    announcement.textContent = "Coursework saved.";
  }

  content.addEventListener("submit", event => {
    event.preventDefault();
    const target = event.target;
    const form = new FormData(target);
    if (target.id === "quiz-form") {
      const question = questions[state.step];
      if (question.options && !selected(question.key).length) return;
      if (question.custom === "sat") state.sat = form.get("sat");
      if (question.custom === "school") state.school = form.get("school").trim();
      if (question.custom === "budget") {
        state.budget = form.get("budget");
        state.resident = form.has("resident");
      }
      if (state.step < questions.length - 1) changeStep(1);
      else {
        state.complete = true;
        save();
        location.hash = "plan";
      }
      return;
    }
    if (target.id === "credit-form") {
      saveCredit(form);
      return;
    }
    if (target.dataset.award) {
      const entry = state.credits.find(item => item.id === target.dataset.award);
      const school = form.get("school");
      const amount = form.get("amount");
      if (!entry || !Object.hasOwn(schools, school)) return;
      entry.awards ||= {};
      if (amount === "") delete entry.awards[school];
      else entry.awards[school] = Number(amount);
      save();
      render();
      announcement.textContent = "School evaluation updated.";
      return;
    }
    if (target.id === "course-form") {
      const name = form.get("name").trim();
      if (!name) return;
      state.courses.unshift({ id: uid(), name, rating: form.get("rating"), note: form.get("note").trim() });
    } else if (target.id === "note-form") {
      const note = form.get("note").trim();
      if (!note) return;
      const date = new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(new Date());
      state.notes.unshift({ id: uid(), date, text: note });
    } else return;
    save();
    render({ focus: target.id === "course-form" ? "#course-form input" : "#note-form textarea" });
    announcement.textContent = "Saved to your plan.";
  });

  window.addEventListener("hashchange", navigate);
  navigate();
})();
