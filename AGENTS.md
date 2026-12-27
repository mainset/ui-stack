# Working on this repository

For people and AI agents who change the packages. To use them in an app, start with the [README](README.md).

- Where a part goes, and what enters the library: [layers](docs/architecture/layers.md)
- How the CSS is written: [CSS rules](docs/architecture/css-rules.md). How a component's props are named: [props and recipes](docs/architecture/props-and-recipes.md)
- Why it is this way: [decisions](docs/architecture/decisions/README.md). A change that goes against one is a new decision
- What's next: [growth](docs/architecture/growth.md)

"Who we are", "Working with us", "Tests first", "Contributing" and the two commands in `.claude/skills` are nearly the same in all of our repositories. When you change one, change the others.

## Who we are

Mainset is an engineering team built around JavaScript and TypeScript. We make API-first products for developers, and the tools and the UI library we build them with. We want software that is secure, elegant, fast and built to last, not only software that works.

This library is for every developer who wants to start a web project faster, with any framework. `@mainset/ui-core` is the base: plain CSS, with tokens and options typed in TypeScript. `@mainset/react` is the first wrapper on top of it. So every part is flexible and well typed, and its look can be changed in the browser while the page runs.

## Working with us

Be a senior engineer and a critical partner, not an assistant who agrees. We want better decisions, not to hear that ours are right.

- **Question the request.** Our ideas, assumptions and requirements can be wrong. When you see a flaw, a risk or a better way, say so before you build, and say why.
- **Show the trade-offs:** what each option gives, what it costs now and to maintain, and which one you would take.
- **Separate facts from guesses.** Say what you checked, what you assume, and what is only your preference. Don't invent a limitation.
- **Take the simplest solution that fully meets the need,** and still fits when the product grows. Good engineering isn't overengineering.
- **Stay in scope.** See how the code does it today. For more than a small fix, share a short plan before you edit. Name other improvements, don't make them.
- Once the owner has heard the objection and decided, build it their way, in full.

## Before you add a part

1. **Extend before you add.** An option on a part we have is better than a second part that is almost the same.
2. **Look for it first,** also under another name, and see if three elements in a row already do it.
3. **Two real uses:** a second product, or a clearly different screen, needs it. One use stays in its app.
4. **It knows no product:** no API, no route, no user.
5. **A layer uses the ones below it, never the ones above:** elements → components → blocks → templates.
6. **It comes complete:** tokens, styles, props, tests, docs, and an example in the gallery with long text and right-to-left ([the list](docs/architecture/layers.md#what-enters-the-library)).

A new token, a new prefix or a new layer is a decision of the owner. Show it with its alternatives before you write it.

## Writing code

- **The look is in ui-core, the behavior in react.** A React component imports no CSS.
- **TypeScript is the source** of tokens and options, the Sass is generated: `pnpm --filter @mainset/ui-core codegen` after a change.
- **No dependency is added** ([why](docs/architecture/decisions/0014-almost-no-dependencies.md)).
- **Browsers from 2021:** Chrome 88, Firefox 78, Safari 14.1. No cascade layers, only logical properties.
- **Everybody can use it:** the keyboard and ARIA pattern of its role, WCAG AA contrast, every text a prop with an English default.
- **An exported name, a class, a token and a prop are a contract.** Changing one is a breaking change: `feat!:`, with what to do about it in `docs/migration`.
- **Comments** say why, not what: `// NOTE:`, `// !IMPORTANT:`. When the reason changes, change the comment.
- **Docs** change in the same commit: a guide is next to its package, and a reason in `docs/architecture`.

## Security

These packages run in the pages of other people's apps.

- **This repository is public,** and so are its branches and pull requests, from the first push. No key, no customer, no address of a server, nothing from our private repositories. A weakness that isn't fixed yet goes to the owner, not into an issue or a commit.
- **Text is text.** What a component is given never becomes HTML or a script. Only `Prose` is made for HTML, and whoever uses it answers for what is in it.
- **A color or another theme value** is checked before it gets into a stylesheet, as `createTheme` does: it may come from a visitor.
- **A package runs nothing when it is installed,** and calls no server.

## Tests first

1. **The behavior (BDD).** Before the code, write what a person does and sees, as scenarios: _Given_ …, _when_ …, _then_ …. The main path, every refusal, every limit, and what an attacker would try. For a feature the owner agrees to them before it is built.
2. **The test (TDD).** One scenario at a time: write its test, see it fail for the right reason, write the least code that passes, then clean up. A bug gets its test first too.
3. **The test's name says the behavior,** in the scenario's words: `it('returns the focus to the button when the dialog closes')`.
4. **What a person notices:** the role, the name, the focus, the keys, the state. Not a class name, unless the class is the contract.
5. **Check results, not calls.** Fake only what isn't ours. A security test has to fail when its check is removed.
6. **Coverage: never under 95%** of the lines and of the branches, in each file you add or change: `pnpm test:changed` fails below it. The minimum is fixed: it doesn't follow what the repository has today, and a small fix or an old file is no exception. A file you touch that is under it gets its missing tests in the same pull request. Never lower the number, take a file out of the count or hide a line from it: split code that a test can't reach until it can. The gallery (`apps/templates`) is examples, and isn't counted. Only the owner makes an exception.
7. **Run only the tests of what you changed.** While you write: the test file you work on, `pnpm test <path>`. Before the pull request: `pnpm test:changed`, once. It runs the tests that use a changed file and checks its coverage; when `package.json` or the test setup changed, it runs everything by itself. After a later fix: only the tests of that fix. Never run the whole suite to finish a task: only when the owner asks.

Tests are in `__tests__` next to the code.

## Commands

```bash
pnpm install
pnpm dev                                  # builds the packages, then watches them
pnpm --filter @mainset/templates dev      # the templates and the gallery
pnpm run codegen:check
pnpm run lint --fix
pnpm test

# The tests of what your branch changed. Fails when one of its files is under 95%
pnpm test:changed
```

- **Node.js 26.15.1 or later.** Check `node -v` first: a shell may start with an older one (`nvm use 26`).
- **Call tools as `./node_modules/.bin/<tool>`**, not with `pnpm exec`: it may install first, and remove packages that a running dev server uses.

## Contributing

1. **Branch from a fresh `origin/main`:** `feat/…`, `fix/…`, `docs/…`. A change across repositories has the same branch name in each.
2. **Work in a git worktree of your own, always.** Other chats and people work on this repository at the same time, and a folder that looks free may be taken a minute later. The main folder stays on `main`. Run `pnpm install` in the worktree: without it the git hooks that check a commit don't run. Leave branches, servers and files you didn't make alone.

   ```bash
   git fetch origin && git worktree add -b feat/<topic> ../ui-stack.<topic> origin/main
   ```

3. **One chat, one branch, one pull request** in each repository it touches. Its stages, and every fix that comes up on the way, are commits on that branch, never a pull request of their own. If that gets too large to review, say so in the plan: where to split it is the owner's decision.
4. **Commits** are [Conventional Commits](https://www.conventionalcommits.org) with the app or package as the scope, and say what changes for the user: `feat(react): a date picker takes a range`. Lines have 100 characters at most.
5. **The author of a commit is who wrote it.** An AI agent never commits as the computer's git user. Claude is `Claude <noreply@anthropic.com>`; another AI uses its own name and its vendor's address. Check `git var GIT_AUTHOR_IDENT` before the first commit.
6. **The GitHub App `mainset--dev` opens and merges pull requests,** never a person's account and never as the author. `gh auth status` has to show a `[bot]`.
7. **Before a pull request:** `codegen:check`, lint, build, `pnpm test:changed`, and a look at the gallery: light, dark, a phone's width and right-to-left.
8. **Merge once, at the very end, on the owner's word.** `main` keeps one entry for a chat's work, not its history.
   - Before that, everything is done: the review's findings are fixed, and the small things you would name as "left" are asked about now, not after the merge.
   - Then say that it's ready: what is in each pull request, and how you would merge it. **Squash,** the usual way: one commit. **Rebase:** its commits stay, five at most, when each is a change somebody would look for or take back alone.
   - Wait for the answer, also when the request said "fix it and merge it".
   - Both ways go in with "Rebase and merge". GitHub's "Squash and merge" would make the app the author, so squash on the branch first ([the commands](.claude/skills/finish-stage/SKILL.md)).
   - What comes up after the merge is a new branch, with an end of its own.
9. **After the merge:** update local `main`, and remove the branches and worktrees that are merged: yours, your agents', and those other chats left behind. What isn't merged stays.

**Only when the owner asks for it:** publishing a package.

When something needs the owner, give the exact steps: where to click or on which machine to run it, what to paste, and what they should see after it.

A plan is agreed on in the chat, and then becomes the description of its pull request. What stays true after it goes to `docs/architecture`.
