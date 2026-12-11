// Reads a Playwright JSON report and prints a flaky-test summary.
// A test is "flaky" when it failed at least once and then passed on retry.
// On GitHub Actions the summary is also written to the job page.
import { readFileSync, appendFileSync } from 'node:fs';

const file = process.argv[2] ?? 'results/results.json';
const report = JSON.parse(readFileSync(file, 'utf8'));

const rows = [];
const walk = (suite, path = []) => {
  const here = suite.title ? [...path, suite.title] : path;
  for (const spec of suite.specs ?? []) {
    for (const t of spec.tests ?? []) {
      rows.push({ title: [...here, spec.title].join(' › '), project: t.projectName, status: t.status, attempts: t.results.length });
    }
  }
  for (const child of suite.suites ?? []) walk(child, here);
};
for (const s of report.suites ?? []) walk(s);

const total = rows.length;
const flaky = rows.filter((r) => r.status === 'flaky');
const failed = rows.filter((r) => r.status === 'unexpected');
const rate = total ? ((flaky.length / total) * 100).toFixed(1) : '0.0';

let md = `## Test health\n\n| Total | Passed | Flaky | Failed | Flaky rate |\n|---|---|---|---|---|\n`;
md += `| ${total} | ${total - flaky.length - failed.length} | ${flaky.length} | ${failed.length} | ${rate}% |\n`;
if (flaky.length) {
  md += `\n### Flaky tests (passed only after a retry)\n\n| Test | Project | Attempts |\n|---|---|---|\n`;
  md += flaky.map((r) => `| ${r.title} | ${r.project} | ${r.attempts} |`).join('\n') + '\n';
}

console.log(md);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, md);
