# Contributing

Contributions are always welcome, no matter how large or small!

We want this community to be friendly and respectful to each other. Please follow it in all your interactions with the project. Before contributing, please read the [code of conduct](./CODE_OF_CONDUCT.md).

## Development workflow

This project is a monorepo managed using [pnpm workspaces](https://pnpm.io/workspaces). It contains the following packages:

- The library package in the root directory.
- An example app in the `example/` directory.

To get started with the project, make sure you have the correct version of [Node.js](https://nodejs.org/) installed. See the [`.nvmrc`](./.nvmrc) file for the version used in this project.

Install [pnpm](https://pnpm.io/installation), then run `pnpm install` in the root directory to install the required dependencies for each package:

```sh
pnpm install
```

> Since the project relies on pnpm workspaces, you cannot use npm or Yarn for development.

The [example app](/example/) demonstrates usage of the library. You need to run it to test any changes you make.

It is configured to use the local version of the library, so any changes you make to the library's source code will be reflected in the example app. Changes to the library's JavaScript code will be reflected in the example app without a rebuild, but native code changes will require a rebuild of the example app.

You can use various commands from the root directory to work with the project.

To start the packager:

```sh
pnpm example start
```

To run the example app on Android:

```sh
pnpm example android
```

To run the example app on iOS:

```sh
pnpm example ios
```

To confirm that the app is running with the new architecture, you can check the Metro logs for a message like this:

```sh
Running "ToastfxExample" with {"fabric":true,"initialProps":{"concurrentRoot":true},"rootTag":1}
```

Note the `"fabric":true` and `"concurrentRoot":true` properties.

To run the example app on Web:

```sh
pnpm example web
```

Make sure your code passes TypeScript:

```sh
pnpm typecheck
```

To check for linting errors, run the following:

```sh
pnpm lint
```

To fix linting and formatting errors, run the following:

```sh
pnpm lint:fix
pnpm format
```

Remember to add tests for your change if possible. Run the unit tests by:

```sh
pnpm test
```

### Start with an issue

Every change starts with an [issue](https://github.com/sumanbhattarai/react-native-toastfx/issues), including small fixes. Open one if none exists yet, then use its number in your branch and commits.

### Branches

`main` is the only long-lived branch. Create your branch from `main` and open your pull request against it.

Name branches `type/issue-<number>-description`, using the commit types below, e.g. `fix/issue-12-ios-shadow`.

### Commit message convention

We follow the [conventional commits specification](https://www.conventionalcommits.org/en) for our commit messages:

- `fix`: bug fixes, e.g. fix crash due to deprecated method.
- `feat`: new features, e.g. add new method to the module.
- `refactor`: code refactor, e.g. migrate from class components to hooks.
- `docs`: changes into documentation, e.g. add usage example for the module.
- `test`: adding or updating tests, e.g. add integration tests using detox.
- `chore`: tooling changes, e.g. change CI config.

End the first line with the issue number, e.g. `fix(toast): keep the shadow on iOS (#12)`.

A commit hook verifies that your commit message matches this format and names an issue.

### Git hooks

We use [Husky](https://typicode.github.io/husky/). Running `pnpm install` sets up the hooks, which need the Node.js version in `.nvmrc`.

- Before each commit, `pnpm check` runs the formatting check, linter, type checks and tests. The commit is stopped if any of them fail.
- The commit message is then checked against the convention above.

### Versioning

We follow [semantic versioning](https://semver.org/). The commits since the last release decide the next version:

| Commit                                                 | Release | Example        |
| ------------------------------------------------------ | ------- | -------------- |
| `fix`, `perf`                                          | Patch   | 2.0.1 to 2.0.2 |
| `feat`                                                 | Minor   | 2.0.1 to 2.1.0 |
| Any type with `!`, or with a `BREAKING CHANGE:` footer | Major   | 2.0.1 to 3.0.0 |
| `docs`, `chore`, `refactor`, `test`                    | None    |                |

The biggest change wins. Removing or renaming an export, prop or type is a breaking change, and so is raising the minimum version of a peer dependency.

### Publishing to npm

We use [release-it](https://github.com/release-it/release-it) to make it easier to publish new versions. It handles common tasks like bumping version based on semver, creating tags and releases etc.

To publish new versions, run the following:

```sh
pnpm release
```

This updates the changelog, publishes to npm and pushes a version tag. The tag starts a GitHub Actions workflow that creates the GitHub release from the changelog.

When there is nothing to release, it stops without publishing. To release anyway, name the version bump, such as `pnpm release patch`.

### Scripts

The `package.json` file contains various scripts for common tasks:

- `pnpm install`: setup project by installing dependencies.
- `pnpm typecheck`: type-check files with TypeScript.
- `pnpm lint`: lint files with [ESLint](https://eslint.org/).
- `pnpm lint:fix`: lint files and fix what can be fixed automatically.
- `pnpm test`: run unit tests with [Jest](https://jestjs.io/).
- `pnpm test:watch`: rerun tests as files change.
- `pnpm test:coverage`: run tests with a coverage report.
- `pnpm format`: format every file with [Prettier](https://prettier.io/).
- `pnpm format:check`: check formatting without changing files.
- `pnpm check`: run the formatting check, linter, type checks and tests.
- `pnpm example start`: start the Metro server for the example app.
- `pnpm example android`: run the example app on Android.
- `pnpm example ios`: run the example app on iOS.

### Sending a pull request

> **Working on your first pull request?** You can learn how from this _free_ series: [How to Contribute to an Open Source Project on GitHub](https://app.egghead.io/playlists/how-to-contribute-to-an-open-source-project-on-github).

When you're sending a pull request:

- Prefer small pull requests focused on one change.
- Verify that linters and tests are passing.
- Review the documentation to make sure it looks good.
- Follow the pull request template when opening a pull request.
- Link the issue with `Closes #12` in the description, so it closes when the pull request is merged.
- For changes to the API or implementation, agree on the approach in the issue first.
