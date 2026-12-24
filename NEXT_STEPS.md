# Next steps

## Exact next task

Build the free-resource directory (section 29 of the brief).

1. Collect free art, audio, font, model and tool sites that game makers can use. Open each link before adding it.
2. For each one record: name, what it offers, licence, whether credit is needed, whether commercial use is allowed, link and the date it was checked. Write "varies" when each item has its own licence.
3. Keep the list in one file under `content/` with a check script, like the other content.
4. Add a page with search and filters for type and licence. Link it from the menu and from the assistant.
5. Write its interface text through `tr()` and add the Arabic, so the language test stays green. Resource names stay as they are.

It is done when every entry has a checked licence and date, and the page works on desktop, phone and in Arabic.

The Arabic review needs a fluent speaker. Send them `src/i18n/ar.json`; when they are finished, set `reviewed: true` in `src/i18n/index.ts` to remove the notice.

## After that

Follow [REMAINING_TASKS.md](REMAINING_TASKS.md), then make checkpoint 004.
