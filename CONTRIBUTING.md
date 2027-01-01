# Contributing

Thanks for your interest in Any Listen. To keep the project healthy and make collaboration smoother, please follow the guidelines below.

By participating in this project, you agree to follow the [Code of Conduct](./CODE_OF_CONDUCT.md).

## Reporting issues

- Issues are welcome for problems with the app itself.
- Do not report issues related to third-party features, such as custom source scripts or extensions. Please contact the third party instead.
- Before submitting an issue, search the [Issue list](https://github.com/any-listen/any-listen/issues?q=is%3Aissue+) and [Discussions](https://github.com/any-listen/any-listen/discussions) to avoid duplicates.
- Each issue should cover only one feature or bug. If you have multiple topics, submit separate issues.
- Use the issue templates and provide clear details, including reproduction steps when applicable.
- Discussion is welcome, but do not use AI to automatically generate and post issue text. Using AI to revise your own text is fine.

## Contributing code

### Development setup

The project requires Node.js `>=22.19.0` and pnpm `12.30.1` (see `package.json`).

```bash
git clone https://github.com/any-listen/any-listen.git
cd any-listen
pnpm install
pnpm dev
```

Other useful scripts include `pnpm dev:web`, `pnpm dev:desktop`, `pnpm dev:mobile`, `pnpm build`, and `pnpm fmt`. See `package.json` for the full list.

### Pull requests

- Develop on and submit pull requests to the `dev` branch.
- For new features, it is recommended to create an issue first to confirm the feature is needed.
- Keep pull requests focused on a single issue and small and clean.
- For bug fixes, explain the problem, reproduction steps, and how the fix addresses it before and after the change.
- For other types of changes, include an appropriate explanation.
- Commit messages should follow the [Conventional Commits](https://www.conventionalcommits.org/) guidelines.
- Use AI appropriately. Whether you use AI as an aid or rely entirely on AI-generated content, disclose this in the pull request description and commit message.
- After submitting a pull request, be patient and wait for a maintainer to review it.
- Refine the pull request according to the maintainer's feedback. If you disagree with the feedback, please discuss it first.

## Maintainers

- Triage issues and pull requests within a reasonable amount of time.
- Review pull requests within a reasonable amount of time. If a pull request cannot be merged promptly, provide a reasonable explanation.
