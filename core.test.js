const test = require("node:test");
const assert = require("node:assert/strict");
const {analyze, demo, percent, report, describe} = require("./core.js");

const stages = (...counts) => counts.map((count, i) => ({count, name: "Step " + (i + 1)}));

test("demo uses the first stage as the denominator", () => {
  const d = analyze(demo());
  assert.equal(percent(d.conversion), "8.1%");
  assert.equal(d.lost, 11028);
  assert.equal(d.worst.name, "Add to cart");
  assert.equal(percent(d.worst.loss), "70%");
});
test("highest rate differs from largest absolute loss", () => {
  const d = analyze(stages(1000, 300, 30));
  assert.equal(d.worst, d.steps[2]);
  assert.equal(d.steps[1].lost, 700);
});
test("no baseline means no rate", () => {
  const d = analyze(stages(0, 0, 0));
  assert.equal(d.conversion, null);
  assert.equal(d.worst, null);
  assert.equal(d.lost, 0);
  assert.ok(d.steps.every(s => s.reach === null && s.loss === null));
  assert.doesNotMatch(report(d), /NaN|Infinity|undefined/);
});
test("a complete drop is 100 percent, subsequent zero-to-zero is unknown", () => {
  const d = analyze(stages(42, 0, 0));
  assert.equal(d.conversion, 0);
  assert.equal(d.worst.loss, 1);
  assert.equal(d.steps[2].loss, null);
});
test("an unchanged funnel has no bottleneck", () => {
  const d = analyze(stages(21, 21));
  assert.equal(d.worst, null);
  assert.equal(d.conversion, 1);
});
test("ties use the first transition", () => {
  assert.equal(analyze(stages(100, 50, 25)).worst.name, "Step 2");
});
test("an increase invalidates the report", () => {
  assert.match(analyze(stages(0, 1)).issues[1].count, /cannot exceed/);
});
test("counts reject decimals, signs, separators, blanks and oversized values", () => {
  for (const n of ["-1", "5.4", "1e2", "1,000", " ", "12a", "1000000000"]) {
    assert.ok(analyze(stages(n, 0)).issues[0].count);
  }
  assert.equal(analyze(stages("999999999", "000")).conversion, 0);
});
test("trimmed stage names are required and distinct", () => {
  const input = stages(3, 2, 1);
  input[1].name = " STEP 1 ";
  input[2].name = " ";
  const {issues} = analyze(input);
  assert.ok(issues[1].name && issues[2].name);
});
test("extreme nonzero rates stay distinct from zero and one", () => {
  assert.equal(percent(0.00001), "<0.1%");
  assert.equal(percent(0.99999), ">99.9%");
});
test("rejects unsupported stage counts", () => {
  assert.throws(() => analyze(stages(1)), /2 to 10/);
  assert.throws(() => analyze(stages(...Array(11).fill(1))), /2 to 10/);
});
test("plain text export includes the named transition and per-stage retention", () => {
  const d = analyze(demo());
  assert.match(describe(d), /View product → Add to cart/);
  assert.match(report(d), /30% retained/);
  assert.match(report(d), /Visitors lost: 11,028/);
});
