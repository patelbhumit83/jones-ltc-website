# Design

**Idea.** The site is a small-town pharmacy counter in daylight. On Home the packages stand on the counter, and the drawers under it are the four things people come to do. Other pages keep the same colors and lettering without repeating the counter.

**Color.** Sage `#cadcc2` wall, forest `#0d4a2e` counter, leaf `#1f6a3f` drawers, white labels, `#e6efe1` for quiet sections. Amber appears only in the packaging and in review notes.

**Type.** Besley, a Clarendon like the lettering on old American shopfronts, for headings and labels. Atkinson Hyperlegible for text and controls, because many readers are older. Body text is 17 to 18px.

**Layout.** Ruled lists instead of card grids. No small label above a heading, no tinted side bars, no numbered sections unless the order matters. Forms are ruled tables: what we need on the left, your answer on the right.

**Motion.** `--ease-out: cubic-bezier(.23,1,.32,1)`.

| What | Why | How |
| --- | --- | --- |
| Home arrival, once | Headline leads | 12px rise, 500 to 600ms, copy at 80ms, buttons at 140ms |
| Package ring | Shows the choice | Eases to the picked package; can be interrupted |
| Drawer | Feedback | Slides forward 260ms, pushes in on press |
| Buttons | Feedback | `scale(.97)`, 160ms |
| Menu | State | 220ms in, 160ms out |

Sections do not fade in on scroll. Hover motion runs only with a real pointer. Reduced motion keeps color changes and drops movement and 3D auto-start.

**Rules from the brief.** Never redraw or restyle the logo. Patient forms send nothing until the secure fax intake is approved. Unconfirmed facts keep their `{{tbc}}` mark.

Guided by [Emil Kowalski's skills](https://github.com/emilkowalski/skills) and [Impeccable](https://github.com/pbakaus/impeccable).
