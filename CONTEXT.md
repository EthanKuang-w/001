# IELTS Study App Domain Context

## Language

**Practice Session**: One student attempt at a skill activity, from start to submitted result. It owns answers, correct and wrong counts, XP awarded, and wrong items.

**Completed Test**: A durable marker that a Cambridge book/test/passage/task has been finished. It is separate from Practice Session so the UI can show completion badges without loading full attempts.

**Need Explain Item**: A student flag asking the teacher to explain a listening blank, reading question, or result item. Toggling this should also surface in Messages as a help request.

**Scoring Provider**: The replaceable adapter that scores writing or speaking. The current adapter is mock; the interface should stay stable when real AI scoring is added.

## Decisions

Hearts/lives and streaks are intentionally not part of this product model. The app tracks daily task completion and weekly practice volume instead.
