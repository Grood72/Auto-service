# Design system decisions

## Product profile
Automotive detailing / service booking. Mobile-first dark service interface, high-contrast type, a single tenant-configurable accent, image-led hero, short booking path, bottom navigation, compact owner workspace.

## UI UX Pro Max workflow
Use the current `ui-ux-pro-max-cli` package and `uipro init --ai codex` in a Codex CLI workspace (or the matching assistant target). Then run the generated search script for `automotive detailing booking mobile app` with `--design-system`, plus React stack guidance and UX queries for form validation, focus, reduced motion and responsive text. Keep the skill's generated output as a project design decision record; do not treat search output as code integration.

The repository currently describes a v2 design-system generator, industry rules, searchable UI styles, palettes, typography pairings and UX guidance. The skill is a reference/workflow and is not bundled as an automatically running service in this scaffold.

## Astryx integration
Official setup sequence: install `@astryxdesign/core`, `@stylexjs/stylex`, `@astryxdesign/theme-neutral`, `@astryxdesign/cli`; run `npx @astryxdesign/cli init`; inspect generated AGENTS.md; add neutral theme; run `component Button` before using unfamiliar props; read `docs migration/migration-setup` before adding shadcn/Tailwind layers. This repository imports the documented reset/base CSS and wraps the app in Theme. The generated theme export and actual component imports must be confirmed against the installed package version before implementation is considered verified.

## Tokens
- Default accent: `#4690FF` (tenant override via business.json)
- Base background: `#090B0F`
- Surface: `#121720`
- Text: `#F3F5F8`
- Muted text: `#8993A2`
- Motion: respect `prefers-reduced-motion`
- Touch targets: minimum 44px target area should be enforced in final component pass
