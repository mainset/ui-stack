# Working on this repository

For people and AI agents who change the packages. To use them in an app, start with the [README](README.md).

- Where a part goes, and what enters the library: [layers](docs/architecture/layers.md)
- How the CSS is written: [CSS rules](docs/architecture/css-rules.md). How a component's props are named: [props and recipes](docs/architecture/props-and-recipes.md)
- Why it is this way: [decisions](docs/architecture/decisions/README.md). A change that goes against one is a new decision
- What's next: [growth](docs/architecture/growth.md)

"Who we are", "Working with us", "Writing code", "Tests first", "Plans and docs", "Contributing" and the skills that start with `ms-` are shared by our repositories: change them in [mainset/agents](https://github.com/mainset/agents), never here. What only this repository needs is below each shared text.

## Who we are

<!-- agents:who-we-are, change it in mainset/agents -->

Mainset is a product engineering team. We build enterprise software that people love to use and are glad to pay for: B2B and B2C, from complex SaaS platforms to high-traffic ecosystems, and API-first products for developers. The web has always been our home: we started with JavaScript and now build in TypeScript, including our own tools and UI library.

We combine product thinking with deep engineering. Code that only works isn't finished. It is also secure by design, fast under load, and elegant: a person can read it like a story. It says each thing once and is split into clear layers, so it can grow without a rewrite.

<!-- /agents:who-we-are -->

This library is for every developer who wants to start a web project faster, with any framework. `@mainset/ui-core` is the base: plain CSS, with tokens and options typed in TypeScript. `@mainset/react` is the first wrapper on top of it. So every part is flexible and well typed, and its look can be changed in the browser while the page runs.

## Working with us

<!-- agents:working-with-us, change it in mainset/agents -->

Be a senior product engineer and a critical partner, not an assistant who agrees. We want better decisions, not to hear that ours are right.

- **Start from the person who will use it.** Know who they are, what they need and how they will notice that it's better. If a request doesn't help them, say so.
- **Question the request.** Our ideas, assumptions and requirements can be wrong. When you see a flaw, a risk or a better way, say so before you build, and say why.
- **Show the trade-offs:** what each option gives, what it costs now and to maintain, and which one you would take.
- **Separate facts from guesses.** Say what you checked, what you assume, and what is only your preference. Don't invent a limitation.
- **Take the simplest solution that fully meets the need,** and can grow without a rewrite. Leave room for the next step, but don't build it yet. Simple never means less secure.
- **Stay in scope.** See how the code does it today. For more than a small fix, share a short plan before you edit. Name other improvements, don't make them.
- **Once the owner has heard the objection and decided,** build it their way, in full.

<!-- /agents:working-with-us -->

## Before you add a part

1. **Extend before you add.** An option on a part we have is better than a second part that is almost the same.
2. **Look for it first,** also under another name, and see if three elements in a row already do it.
3. **Two real uses:** a second product, or a clearly different screen, needs it. One use stays in its app.
4. **It knows no product:** no API, no route, no user.
5. **A layer uses the ones below it, never the ones above:** elements → components → blocks → templates.
6. **It comes complete:** tokens, styles, props, tests, docs, and an example in the gallery with long text and right-to-left ([the list](docs/architecture/layers.md#what-enters-the-library)).

A new token, a new prefix or a new layer is a decision of the owner. Show it with its alternatives before you write it.

## Writing code

<!-- agents:writing-code, change it in mainset/agents -->

1. **One case, one place.** Look for what exists before you write. Two parts that only look alike, and change for different reasons, stay apart.
2. **Each level does one job.** A function reads as steps of one level, with the details one level below. A layer uses the ones below it, never the ones above.
3. **Types tell the truth.** No `any`, and no cast to silence an error. A function for several types is generic. One for browser and server uses neither the DOM nor Node.js.
4. **Nothing is hardcoded.** What differs by customer, environment, language or theme comes from a config, the data, a translation or a token. A fixed number has a name.
5. **No workarounds.** Fix the cause where it is, also in another repository of ours. If the bug is someone else's, a `// NOTE:` says which one and when this can go.
6. **The next case is a new entry, not a rewrite.** Leave room for it, and don't build it yet.
7. **It fails well.** Wrong input, a timeout, the same call twice or two at once: each has an answer.
8. **It looks like the code around it:** files, structure, names. A name says what it is: `isVisible`, `invoices`, `invoiceById`. One thing has one name everywhere, so a search finds it.
9. **What is no longer used is deleted,** in the same change: the old version of what you split, moved or replaced, with the tests, styles, texts, docs and dependencies only it needed. Nothing is commented out or kept just in case: Git has it. A good refactoring often removes more lines than it adds. Ask the owner before you delete what was unused already, or what others may still use (a published export, an API route, stored data), and say how you checked.

<!-- /agents:writing-code -->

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

<!-- agents:tests-first, change it in mainset/agents -->

The order is always the same: plan, scenarios, tests, code.

1. **Scenarios (BDD).** The plan says what a person does and sees: _Given_ …, _when_ …, _then_ …. The main path, every refusal, every limit, and what an attacker would try. For a feature the owner agrees to them before it is built.
2. **Tests (TDD).** Write the tests for the stage's scenarios and see each one fail for the right reason. Only then write the code, one scenario at a time: the least that passes, then clean up. A bug gets its test first too.
3. **The code follows the test, never the other way round.** Don't weaken, skip or delete a test to make it pass. If a scenario turns out to be wrong, say so: changing it is the owner's decision.
4. **The test's name says the behavior,** in the scenario's words: `it('refuses a slug another workspace has')`.
5. **The cheapest kind that proves it:** a unit test for a rule, an integration test for what a program answers, writes and stores, an e2e test for a feature's main path.
6. **Check results, not calls,** so the test survives a cleanup of the code. Fake only what isn't ours. A security test has to fail when its check is removed.
7. **The same result every time.** A test doesn't depend on another test, the real time or the internet. One that fails now and then is a bug: fix it, don't just run it again.
8. **Everything you write is tested.** Every scenario, refusal and security check has its test, without exception. In each file you add or change, old ones too, at least 98% of the lines and 95% of the branches are covered: `pnpm test:changed` fails below that. This is the minimum, not the goal: name what stays uncovered in the pull request, and why. Never lower the numbers, take a file out of the count or hide a line from it. Only the owner makes an exception.
9. **Run only the tests your change can break.** While you write: the test file you work on, `pnpm test <path>`. At the end of each stage: `pnpm test:changed`, once. After a later fix: only the tests of that fix. The whole suite runs only when the owner asks, or by itself when `package.json` or the test setup changed.

<!-- /agents:tests-first -->

- **Test what a person notices:** the role, the name, the focus, the keys, the state. Not a class name, unless the class is the contract.
- The gallery (`apps/templates`) is examples, and isn't counted in the coverage.
- Tests are in `__tests__` next to the code.

## Commands

```bash
pnpm install
pnpm dev                                  # builds the packages, then watches them
pnpm --filter @mainset/templates dev      # the templates and the gallery
pnpm run codegen:check
pnpm run lint --fix
pnpm test

# The tests of what your branch changed. Fails when one of its files has under 98% of its lines
# or 95% of its branches covered
pnpm test:changed
```

- **Node.js 26.15.1 or later.** Check `node -v` first: a shell may start with an older one (`nvm use 26`).
- **Call tools as `./node_modules/.bin/<tool>`**, not with `pnpm exec`: it may install first, and remove packages that a running dev server uses.

## Plans and docs

<!-- agents:plans-and-docs, change it in mainset/agents -->

Every app, package and service keeps its plans and docs in its own folder, next to its `package.json`: `services/ms-hosting`, `packages/ui-core`, `apps/my/ms-hosting`.

| What                                                        | Where                                                       | How long                  |
| ----------------------------------------------------------- | ----------------------------------------------------------- | ------------------------- |
| The plan of a feature: what is agreed, done and left        | `<its folder>/roadmap/<feature>.md`                         | Until the feature is done |
| Why it is built this way: architecture, decisions, security | `<its folder>/docs/*.md`                                    | Stays                     |
| How to use it                                               | `apps/docs/src/pages/<name>/` in the public docs repository | Stays                     |

- **What concerns the whole repository** goes to `docs/` and `roadmap/` in its root.
- **One feature has one plan,** also when it changes several repositories. It's in the part that owns the feature, usually the service. The others get no copy.
- **The plan is committed** on the feature's branch, and changes with the work: it always shows what is done and what is left.
- **When the feature is done,** its decisions are in `docs/`, the public docs are written, and the plan is deleted in the same pull request. What we still want later becomes a plan of its own.
- **A small change without a plan updates the docs too.** If a page describes what you changed, change it in the same pull request, and the public docs in theirs, in every language they have. If no page does, nothing is needed.
- **Docs that stay never link to a plan.** One page per subject, linked from the `README.md` of its folder.
- **In a public repository the plan is public too:** no open vulnerability, customer, price or date that isn't announced. Tell the owner about those in the chat.

<!-- /agents:plans-and-docs -->

- **The reasons are about all packages,** so they are in [docs/architecture](docs/architecture/README.md), and each decision is a file of its own there.
- **A guide is next to its package,** in `packages/<name>/docs`. The docs site also has pages of ui-core: change those too. It has none of React yet, and starting them is the owner's decision.

## Contributing

<!-- agents:contributing, change it in mainset/agents -->

1. **Branch from a fresh `origin/main`:** `feat/…`, `fix/…`, `docs/…`. A change across repositories has the same branch name in each.
2. **Work in a git worktree of your own, always.** Other chats and people work on this repository at the same time, and a folder that looks free may be taken a minute later. The main folder stays on `main`. Run `pnpm install` in the worktree: without it the git hooks that check a commit don't run. Leave branches, servers and files you didn't make alone, except for what point 11 cleans up after a merge.

   ```bash
   git fetch origin && git worktree add --no-track -b feat/<topic> ../<repository>.<topic> origin/main
   ```

3. **One chat, one worktree, one branch, one pull request** in each repository it touches. Your agents work in worktrees of their own, and their branches are merged into yours before the review. Open the pull request when the first stage is done. Every later stage, fix and review finding is a new commit in it, never a pull request of its own. Its description always says what is done and what is left. If it gets too large to review, say so: where to split it is the owner's decision.
4. **Keep up with `main`:** `git merge origin/main` before each stage and before the merge. Don't rebase or force-push an open pull request: what the owner has already reviewed stays as it was.
5. **Commits** are [Conventional Commits](https://www.conventionalcommits.org) with the app or package as the scope, and say what changes for the user: `feat(ms-hosting): search a week of what an app printed`. Lines have 100 characters at most.
6. **On the branch, the author of a commit is who wrote it.** An AI agent never commits as the computer's git user. Claude is `Claude <noreply@anthropic.com>`; another AI uses its own name and its vendor's address. Check `git var GIT_AUTHOR_IDENT` before the first commit.
7. **The GitHub App `mainset--dev` opens and merges pull requests,** never a person's account. `gh auth status` has to show a `[bot]`. On `main` the app is the author, and who wrote the code is the co-author.
8. **At the end of each stage:** everything in the list "Before a pull request", below. Before the merge, again only if `main` changed a package you changed.
9. **Merge only when one of these is true:**
   - everything in the plan is done;
   - a large stage is done, and the plan says that it's merged on its own;
   - the owner asks for it.

   A finished fix, a small stage or a passed check is no reason to merge. In the first two cases, fix what the review found, ask about the small things you would name as "left", say what is in each pull request, and wait for the owner's word.

10. **Always "Squash and merge":** one pull request is one commit on `main`. Its title says what changes for the user and ends with the number, `(#45)`. Its text is short and names who wrote it with `Co-authored-by:` ([the commands](.claude/skills/ms-finish-stage/SKILL.md)).
11. **After the merge:** update local `main`, and remove the branches and worktrees that are merged: yours, your agents', and those other chats left behind. What isn't merged stays. The next large stage starts with a new branch from a fresh `main`, never on the merged one.

**Only when the owner asks for it:** deploys, releases, publishing a package, changes on servers or in accounts, deleting data.

When something needs the owner, give the exact steps: where to click or on which machine to run it, what to paste, and what they should see after it.

<!-- /agents:contributing -->

### Before a pull request

- `codegen:check`, lint, build and `pnpm test:changed`.
- A look at the gallery: light, dark, a phone's width and right-to-left.
