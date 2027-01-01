"use strict";

const Funnel = (() => {
  const maxSteps = 10;
  const number = new Intl.NumberFormat("en-US");
  const format = n => number.format(n);
  const fraction = (n, d) => d ? n / d : null;
  function percent(value) {
    if (value === null) return "—";
    if (value > 0 && value < 0.001) return "<0.1%";
    if (value < 1 && value > 0.999) return ">99.9%";
    return Number((100 * value).toFixed(1)) + "%";
  }

  function demo() {
    return [
      {name: "Visit store", count: 12000},
      {name: "View product", count: 7200},
      {name: "Add to cart", count: 2160},
      {name: "Start checkout", count: 1296},
      {name: "Place order", count: 972}
    ];
  }

  function validate(input) {
    const seen = new Set();
    const counts = input.map(row => {
      const raw = String(row.count).trim();
      return /^\d+$/.test(raw) && Number(raw) <= 999999999 ? Number(raw) : null;
    });
    const issues = input.map((row, i) => {
      const name = String(row.name ?? "").trim();
      const key = name.toLowerCase();
      const issue = {};
      if (!name || name.length > 40 || /[\u0000-\u001f\u007f]/.test(name)) {
        issue.name = "Use a stage name with 1 to 40 visible characters.";
      } else if (seen.has(key)) {
        issue.name = "Choose a distinct name for this stage.";
      }
      seen.add(key);
      if (counts[i] === null) {
        issue.count = "Use a whole number from 0 to 999,999,999 without separators.";
      } else if (i && counts[i - 1] !== null && counts[i] > counts[i - 1]) {
        issue.count = "Count cannot exceed " + format(counts[i - 1]) + " in the previous stage.";
      }
      return issue;
    });
    return issues;
  }

  function analyze(input) {
    if (input.length < 2 || input.length > maxSteps) throw Error("Use 2 to 10 stages.");
    const issues = validate(input);
    if (issues.some(row => row.name || row.count)) return {issues};
    const first = Number(input[0].count);
    let worst = null;
    const steps = input.map(({name, count}, i) => {
      count = Number(count);
      const previous = i ? Number(input[i - 1].count) : null;
      const lost = i ? previous - count : null;
      const step = {
        name: name.trim(), count, previous, lost,
        reach: fraction(count, first),
        loss: fraction(lost, previous),
        retained: fraction(count, previous)
      };
      // Cross-products compare exact ratios. The first transition wins a tie.
      if (lost > 0 && (!worst ||
          BigInt(lost) * BigInt(worst.previous) > BigInt(worst.lost) * BigInt(previous))) {
        worst = step;
      }
      return step;
    });
    return {steps, worst, conversion: steps.at(-1).reach, lost: first - steps.at(-1).count};
  }

  function describe(data) {
    if (data.conversion === null) return "No visitors entered the funnel.";
    if (!data.worst) return "All visitors reached the final stage.";
    const i = data.steps.indexOf(data.worst);
    return data.steps[i - 1].name + " → " + data.worst.name;
  }

  function report(data) {
    const lines = [
      "Funnel Scope | Conversion report", "",
      "Overall conversion: " + percent(data.conversion),
      "Visitors lost: " + format(data.lost),
      "Largest relative drop: " + (data.worst ? percent(data.worst.loss) : "—"),
      describe(data), ""
    ];
    data.steps.forEach((s, i) => {
      lines.push((i + 1) + ". " + s.name,
        "   Visitors: " + format(s.count) + " | Share of entry: " + percent(s.reach));
      if (i) lines.push("   From previous stage: " + percent(s.retained) +
        " retained | " + format(s.lost) + " lost (" + percent(s.loss) + ")");
    });
    lines.push("", "Counts refer to the same group of visitors, in stage order.",
      "A dash means no rate is available. If loss rates tie, the first is shown.", "");
    return lines.join("\n");
  }

  return {maxSteps, demo, analyze, describe, percent, format, report};
})();

if (typeof module !== "undefined") module.exports = Funnel;
