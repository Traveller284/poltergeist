# Poltergeist

> Your specs promised. Your code broke the promise. Poltergeist finds out **which commit did it**.

Poltergeist is a TypeScript CLI and static dashboard for finding regressions in property-based tests. Give the CLI a known-good and known-bad revision; it reruns one Vitest property at a time in a temporary Git worktree, bisects the history, and records the first failing commit with its counterexample.

## Try the dashboard

- [Open the live dashboard on GitHub Pages](https://traveller284.github.io/poltergeist/)
- [Open the Render mirror](https://poltergeist-dashboard.onrender.com/)

The hosted dashboard currently uses the three planted regressions from `fixtures/haunted-repo`. It is a visual demo of scan results. It does not connect to your GitHub account, run scans on a schedule, or update its sample data automatically.

The haunted-house view groups failing properties into spec rooms. Ghost age carries the failing duration; selecting one shows its first bad commit and shrunk counterexample. Use **View as list** for the keyboard-friendly text table.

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

The dashboard reads `packages/dashboard/public/hauntings.json`. Replace that file with scan output to preview another dataset. GitHub Actions builds and deploys the Pages site when `main` changes.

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

The project was built with the Kiro CLI using spec-driven work. The checked-in specs describe the bisect engine, haunting store, and dashboard; steering files set the product and accessibility direction. The implementation includes fixed-seed property tests and a Kiro save hook for core type-checking. See [`docs/KIRO_LOG.md`](docs/KIRO_LOG.md) for the usage record and what remains to document.

## License

MIT. See [`LICENSE`](LICENSE).
