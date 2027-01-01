"use strict";

const $ = id => document.getElementById(id);
const {format, percent} = Funnel;
const rows = () => [...$("stages").children];
let current;

function make(tag, className, text) {
  const el = document.createElement(tag);
  el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

function read() {
  return rows().map(row => ({
    name: row.querySelector(".name").value,
    count: row.querySelector(".count").value
  }));
}

function drawChart(data) {
  const chart = $("chart");
  chart.replaceChildren();
  if (data.issues) {
    chart.append(make("p", "empty", "Correct the highlighted stages to refresh the chart."));
    return;
  }
  data.steps.forEach((step, index) => {
    const item = make("div", step === data.worst ? "item worst" : "item");
    const line = make("div", "line");
    line.append(make("strong", "title", step.name),
      make("span", "total", format(step.count) + " · " + percent(step.reach)));
    const block = make("div", "block");
    const track = make("div", "track");
    const bar = make("div", "bar");
    bar.style.width = (step.reach || 0) * 100 + "%";
    track.append(bar);
    const caption = index === 0 ? "Entry" :
      step.loss === null ? "—" : percent(step.loss) + " drop";
    block.append(track, make("span", "drop", caption));
    item.append(line, block);
    chart.append(item);
  });
}

function update() {
  const input = read();
  current = Funnel.analyze(input);
  const ok = !current.issues;
  $("export").disabled = !ok;
  $("add").disabled = input.length >= Funnel.maxSteps;
  $("limit").textContent = input.length + " / " + Funnel.maxSteps + " stages";
  rows().forEach((row, index) => {
    const i = index + 1;
    const issue = current.issues?.[index] || {};
    const message = row.querySelector(".issue");
    message.id = "issue" + i;
    message.textContent = Object.values(issue).join(" ");
    row.querySelector(".index").textContent = i;
    for (const field of ["name", "count"]) {
      const el = row.querySelector("." + field);
      el.setAttribute("aria-label", "Stage " + i + (field === "name" ? " name" : " visitors"));
      el.setAttribute("aria-describedby", message.id);
      el.setAttribute("aria-invalid", Boolean(issue[field]));
    }
    const remove = row.querySelector(".remove");
    remove.disabled = input.length <= 2;
    remove.setAttribute("aria-label", "Remove stage " + i);
  });
  $("feedback").textContent = ok ? "" : "Resolve the errors above to export a report.";
  $("conversion").textContent = ok ? percent(current.conversion) : "—";
  $("reached").textContent = ok ? format(current.steps.at(-1).count) + " of " +
    format(current.steps[0].count) + " finished" : "";
  $("loss").textContent = ok ? format(current.lost) : "—";
  $("lossNote").textContent = ok ? "Across all stages" : "";
  $("rate").textContent = current.worst ? percent(current.worst.loss) : "—";
  $("bottleneck").textContent = ok ? Funnel.describe(current) : "Check the stage values.";
  drawChart(current);
}

function appendStage({name, count}) {
  const row = $("row").content.firstElementChild.cloneNode(true);
  row.querySelector(".name").value = name;
  row.querySelector(".count").value = count;
  row.querySelector(".remove").onclick = () => {
    const next = row.nextElementSibling || row.previousElementSibling;
    row.remove();
    update();
    next.querySelector(".name").focus();
  };
  $("stages").append(row);
  return row;
}

function load() {
  $("stages").replaceChildren();
  Funnel.demo().forEach(appendStage);
  update();
}

$("add").onclick = () => {
  const input = read();
  const names = new Set(input.map(stage => stage.name.trim().toLowerCase()));
  let n = input.length + 1;
  while (names.has("stage " + n)) n++;
  const row = appendStage({name: "Stage " + n, count: input.at(-1).count});
  update();
  row.querySelector(".name").select();
};
$("demo").onclick = load;
$("stages").addEventListener("input", update);
$("export").onclick = () => {
  const file = new Blob([Funnel.report(current)], {type: "text/plain;charset=utf-8"});
  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = "funnel-report.txt";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 5000);
};
load();
