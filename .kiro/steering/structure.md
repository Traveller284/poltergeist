---
inclusion: always
---

# Repository structure

```
.kiro/
  specs/<feature>/{requirements,design,tasks}.md
  steering/            product, structure, tech, and UI guidance
  hooks/               core TypeScript check on save
packages/
  core/                bisect engine, haunting store, and scan CLI
    src/bisect/        Git worktree and binary-search implementation
    src/haunting/      record model, last-words capture, and JSON store
    src/cli/           scan command
  dashboard/           React/Vite static dashboard
    src/view/          haunted house, text list, and detail views
    public/            sample scan results
fixtures/              reproducible regression history and scan config
docs/                   build plan and Kiro usage record
```

## Conventions

- Feature specifications live under `.kiro/specs/` and contain requirements, design, and tasks.
- Keep modules small and named for what they do. No `utils.ts` dumping ground.
- The fixture repo is built by `fixtures/build-haunted-repo.mjs` so its regression history is reproducible.
- The dashboard is a static viewer of scan JSON. A scheduled service or Kiro Crew app is outside the shipped scope.
