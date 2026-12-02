# Poltergeist

> Your specs promised. Your code broke the promise. Poltergeist finds out **which commit did it**.

Poltergeist is a TypeScript CLI and static dashboard for finding regressions in property-based tests. Give the CLI a known-good and known-bad revision; it reruns one Vitest property at a time in a temporary Git worktree, bisects the history, and records the first failing commit with its counterexample.

## Try the dashboard

- [Open the live dashboard on GitHub Pages](https://traveller284.github.io/poltergeist/)
- [Open the Render mirror](https://poltergeist-dashboard.onrender.com/)

The dashboard opens with three planted regressions from `fixtures/haunted-repo`. To inspect a real scan, generate a JSON file with the CLI and use **Open scan JSON**. The file is read in your browser and is never uploaded. Scanning itself runs locally; the hosted dashboard does not connect to GitHub or run on a schedule.

The haunted-house view groups failing properties into spec rooms. Ghost age carries the failing duration; selecting one shows its first bad commit and shrunk counterexample. Copy a commit SHA directly from the detail panel, or use **View as list** for the keyboard-friendly text table.

## Run a scan locally

Requirements: Node.js 20+, npm, and Git.

Build the CLI:

```sh
cd packages/core
npm ci
npm run build
```

Run it against a repository with a known passing and failing revision and a JSON config containing the property checks:

```sh
node dist/cli/scan.js \
  --repo /path/to/repository \
  --good <known-good-ref> \
  --bad <known-bad-ref> \
  --config /path/to/poltergeist.config.json \
  --out /path/to/hauntings.json
```

The property checks use Vitest test names and a fixed fast-check seed. The known-good revision must pass and the known-bad revision must fail. Binary search assumes the property stays failing from its first failing commit through the chosen bad revision. Scans run in a temporary worktree so the target working tree is left alone.

To run the dashboard locally:

```sh
cd packages/dashboard
npm ci
npm run dev
```

To reproduce the hosted fixture scan from a fresh checkout, run these commands from the repo root:

```sh
node fixtures/build-haunted-repo.mjs
cd packages/core
npm ci
npm run build
cd ../..
node packages/core/dist/cli/scan.js \
  --repo fixtures/haunted-repo \
  --good HEAD~14 \
  --bad HEAD \
  --config fixtures/poltergeist.config.json \
  --out ./hauntings.json
```

Open `hauntings.json` in the hosted dashboard with **Open scan JSON**. The fixture history has 15 commits and three intentional regressions, so the generated scan demonstrates the full bisect-and-shrink flow. The scan takes time because each candidate commit runs the property test. GitHub Actions builds, runs the existing suite, and deploys the Pages site when `main` changes.

## Project map

```text
.kiro/specs/          Requirements, designs, and tasks for the engine, store, and dashboard
.kiro/steering/       Product, structure, technology, and UI guidance
.kiro/hooks/          Core TypeScript check on save
packages/core/        Bisect engine, failure capture, store, and scan CLI
packages/dashboard/   React/Vite static dashboard and sample scan data
fixtures/             Reproducible Git history with three planted regressions
docs/KIRO_PLAN.md     Original build plan and prompts
docs/KIRO_LOG.md      Kiro usage notes and evidence
```

## Built with Kiro

The builder used Kiro CLI for the core engine, fixture, and original dashboard, with three checked-in feature specs, steering, a save hook, and property-based tests. A later Codex polish pass added private-in-browser scan import and the submission materials. The demo fixture gives judges a repeatable example to inspect. See [`docs/KIRO_LOG.md`](docs/KIRO_LOG.md) for the evidence and known gaps in the prompt/credit record.

For the contest pitch and recording outline, see [`docs/DEVPOST_DRAFT.md`](docs/DEVPOST_DRAFT.md) and [`docs/DEMO_SCRIPT.md`](docs/DEMO_SCRIPT.md).

## License

MIT. See [`LICENSE`](LICENSE).
