# App template

An opinionated template for building independent TypeScript applications.

Currently under development. The workshop example quotes prices and checks availability for groups of 1–10 without reserving places.

## Prerequisites

- macOS or Linux
- Git
- [pnpm 12](https://pnpm.io/installation)
- `libatomic1` on Ubuntu

## Setup

Run `pnpm install` after cloning, pulling changes or switching branches.

Run `pnpm run hooks:install` once per clone to check staged changes before each commit.

## Development

- `pnpm test` runs the test suite.
- `pnpm run check` runs all checks and tests without editing files.
- `pnpm run format` applies formatting.
