# react-native-toastfx

Toast notifications for React Native and Expo, built on Reanimated 4. The library is JavaScript only: it ships no native code of its own.

## Commands

Use pnpm, not npm or Yarn. The repo relies on pnpm workspaces.

```sh
pnpm install            # also builds lib/ and sets up git hooks
pnpm typecheck
pnpm lint               # pnpm lint:fix to fix
pnpm format             # format every file with Prettier
pnpm test
pnpm check              # formatting, lint, types and tests
pnpm run prepare        # build lib/ with bob
pnpm example start      # example app, also: ios, android, web
```

Run `pnpm check` before calling a change done. The Husky pre-commit hook runs it too, so never skip it with `--no-verify`.

## Structure

- `src/index.tsx`: public exports. Anything not exported here is internal.
- `src/api.ts`: the `toast` function and its variants.
- `src/store.ts`: passes toasts from the API to the mounted `<Toast />`, and queues them until one mounts.
- `src/Toast.tsx`: the host component. Holds toast state and splits it into top and bottom stacks.
- `src/ToastStack.tsx`: stack layout, screen offset and keyboard avoidance.
- `src/ToastItem.tsx`: a single card, with its animation, gestures and timer.
- `src/animations.ts`, `src/theme.ts`, `src/types.ts`: presets, colors and types.
- `example/`: Expo app that runs the library from source.

`lib/` is generated. Never edit it.

## Things to know

- When several `<Toast />` are mounted, the newest one shows new toasts. This is what makes a `<Toast />` inside a modal work.
- `<Toast />` renders nothing while idle. The iOS overlay depends on this to end up above modals.
- Toasts have both an `id` and a `key`. An `id` can be reused while an old card is still leaving, so use `key` to identify a card.
- iOS, Android and web report the keyboard differently. Check all three when changing `ToastStack.tsx`.

## Conventions

- Don't add runtime dependencies or native code without discussing it in an issue first.
- Exported names, props and types are public API. Removing or changing one is a breaking change.
- When the public API changes, update `README.md`, the types and the example app too.
- Add a test in `src/__tests__` for every bug fix and feature.
- Comment only to explain why, not what.

## Git

- Every change starts with a GitHub issue. Create one if none exists before you start.
- Branch from `main` and open pull requests against `main`. There is no `develop` branch.
- Name branches `type/issue-<number>-description`, such as `fix/issue-12-ios-shadow`.
- Use Conventional Commits that end with the issue number, such as `fix(toast): keep the shadow on iOS (#12)`. Commitlint checks both.
- Put `Closes #12` in the pull request description.
- The commit type sets the next version, so choose it carefully: `fix` is a patch, `feat` is a minor. Mark breaking changes with `!`, such as `feat(toast)!:`, and explain them in a `BREAKING CHANGE:` footer.
- Don't bump the version, edit `CHANGELOG.md` or run `pnpm release`. Maintainers do this when releasing.
