# Next steps

## Exact next task

Add Arabic words to the assistant's question filter and the lesson search (REMAINING_TASKS.md, item 1), so that an Arabic question about games finds lessons without English words in it.

1. The question filter is in `src/features/ai/scope.ts`. Add Arabic game words next to the English ones. Keep refusing questions that are not about games.
2. Lesson search uses English lesson text. Map common Arabic game words to their English search words before searching.
3. Add tests with Arabic questions about games and about other subjects, and check that the English results stay the same.
4. Ask a few Arabic questions in the real Windows app with a local model, and write down what the answers were like.

It is done when common Arabic game questions pass the filter and find lessons, other questions are still refused, and the tests check both.

After that, translate the admin pages. The test "untranslated pages say so" uses `/admin/user-testing`; change or remove it when no English page is left.

The Arabic review needs a fluent speaker. Send them `src/i18n/ar.json`; when they are finished, set `reviewed: true` in `src/i18n/index.ts` to remove the notice.

## After that

Follow [REMAINING_TASKS.md](REMAINING_TASKS.md), then make checkpoint 016.
