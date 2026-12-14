## Git

Never switch branches (`git checkout`, `git switch`) in the main working copy. It stays on `main`. For work on any other branch, use a separate worktree under `.worktrees/<name>` (gitignored): `EnterWorktree` and `claude --worktree` put it there through the hooks in `.claude/settings.json`; by hand, `git worktree add --no-track -b worktree-<name> .worktrees/<name> origin/main` after a fetch.

## Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)

## Docs links

A path of this site that a release of the app shows (a Docs link, the app's ADR 0259) answers for good. A page under `/docs` is never removed or moved without a line of `redirects` in `astro.config.ts`, and a redirect names a page, never a `#fragment`. `pnpm build` ends with `scripts/check-docs-links.ts`, which reads the app's `internal/kernel/docslinks/links.json` at every release tag, and `docs-links-legacy.json` for the releases before it, and fails on a path with neither a page nor a redirect. A vendor's guide the app points to is linked from our page about the integration (`/docs/integrations/<platform>`); when the vendor moves it, fix that page.
