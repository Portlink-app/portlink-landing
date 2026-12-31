# Portlink design rules

**Binding for anything a person will see, in every Portlink repository** (UI, sketch, email, page). Decided by Kris
31.12.2026. This file is the one source. It ships unchanged inside `@portlink/tokens`, so Embark and
portlink-landing read the same words. Edit it only in `portlink-platform`.

**The design system is the floor, not the ceiling.** Nothing goes below it, and everything in it can be made better.
Kris and David care about good craft. Generic, machine-made looking work is rejected.

1. **Read before the first stroke.** Run the repository's `design-system` skill, for a sketch too.
2. **Check who else is on the surface.** Build on their work instead of drawing a second version.
3. **Use the shared parts and tokens.** When something is missing, or a part can be better, lift the part itself so
   every page gets it. Never make a variant for one page.
4. **A page does not set a text size, a colour or a ground.** It picks a text role and mounts a shared part. Platform
   has six roles: label 11, note 12, body 13, title 15, page 20, figure 28.
5. **One primary button per surface, for the main act.** The tokens decide its colour (teal since 4.0). Other buttons
   are secondary. Red words lead to a deletion; filled red is only the last yes.
6. **Say a thing once.** A state, a title and a button do not repeat each other.
7. **Nothing generic.** No rows of identical cards, no grey boxes around little content, no icon or colour without a
   meaning. Every element answers something the user wants to know.
8. **Show a picture before building a new look.** 13-inch width, light and dark, the worst real data, beside the
   reference. If it is not better than what the customer uses today, it is not done.
9. **New values start in `portlink-platform`** (`src/design-system/tokens`) and travel in `@portlink/tokens`.
10. **The rules are fixed.** Only Kris or David can set one aside. Write the choice down in the same pull request
    (`docs/design/decisions.d/` in portlink-platform), and correct any rule elsewhere that now says something else.

Where a repository's own document disagrees with this file, this file wins and the document is corrected. A
customer's own brand on its guest-facing pages is not a deviation.
