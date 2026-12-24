# 0015. Violet on near-neutral grays, white cards on a tinted page

|            |                                                                                       |
| ---------- | ------------------------------------------------------------------------------------- |
| **Date**   | 2026-12                                                                               |
| **Status** | accepted (0.5); replaces the violet-tinted grays and darker light cards of 2026-11-30 |

## Context

The interface was violet all over: the grays, the cards, the active row, every second button. Cards were darker than the
page. Green buttons had white text at 3.2:1, field edges 1.6:1. It looked generated, and parts of it were hard to
read.

## Decision

- Violet stays the brand and becomes rare: the main action, links, selection, focus.
- It's one color, `#8f29ff`, on a light page and in the dark: a hair lighter than `#8b14fd`, to stand out on a dark
  card. The error red and the magenta are the same in both schemes too. Small text in the dark is lighter, for its 4.5:1.
- The grays keep the hue at half the strength, and read as neutral.
- A light page is a soft gray (`#f7f6fa`), as light as the side panels of GitHub or Stripe, and what stands on it
  is white. Higher is lighter in both schemes.
- A dark page is a dark gray (`#19171f`), as light as the pages of other tools people keep open all day. On a near-black
  one the violet in the grays can't be seen, and a card has no room to be lighter.
- Status colors come from the same ramp as the brand.
- Contrast has no exceptions: 4.5:1 for text, 3:1 for edges, icons and focus.

## Consequences

- The eye goes to the main action.
- Any other brand works too, since nothing else depends on violet.
- Every screenshot of every app is out of date.
- Names of some palette steps changed ([migration](../../migration/0.5.md#palette)).

## Also considered

- **Indigo or blue instead**: safer, and everyone has it.
- **Green, red or blue as the brand**: they already mean live, failed and in progress here.
- **A violet nearer to blue, or a muted one**: Clerk and Proton have the first, Bootstrap the second.
- **A deeper violet on a light page** (`#6e00cd`): calmer in a large headline, but too dark, and next to the dark mode it
  looks like another brand.
- **Pure grays**: next to a violet they look greenish.
- **A near-black dark page** (`#0f0d14`): darker than GitHub's, Cloudflare's or VS Code's, and tiring next to them.
- **A nearly white page** (`#fafafc`): everything looks white, and a card can't be told from the page.
- **A grayer page** (`#f3f1f7`, like Apple's grouped screens): white cards stand out too hard against it.
- **White page, gray cards**: what we had; a card then looks like a hole.
