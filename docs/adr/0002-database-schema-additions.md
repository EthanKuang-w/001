# 0002 - Database Schema Additions

## Status

Proposed

## Context

`prisma/schema.prisma` already covers accounts, vocabulary progress, Cambridge book/test content, practice sessions, and teacher messages. Five frontend concepts still needed durable tables:

- Speaking Part 1/2/3 topics from `SPEAKING_TOPICS`
- Drill category cards shown on listening, reading, and writing pickers
- The spelling-practice word list, separate from `VocabWord`
- A persisted per-user band estimate for the `/scoring` page
- The writing/speaking rubric dimension text shown on `/scoring`

## Decision

Add four standalone models: `TypingWord`, `SpeakingTopic`, `SkillEstimate`, and `ScoringDimensionInfo`. Add `Category` plus nullable `Test.categoryId` so tests can optionally belong to a drill category.

Add `WritingTaskNum` and `SpeakingPart` enums for these new models only. Keep `WritingPrompt.taskNum` as `Int` to avoid reshaping existing prompt data.

Change `DailyXP.date` to `@db.Date` so `@@unique([userId, date])` means one row per user per calendar day, not one row per timestamp.

## Consequences

`prisma migrate dev` will create the new tables, add one nullable column, and alter `DailyXP.date` to a date column. This is intended for an empty local development database first. If data already exists, `DailyXP.date` values should be reviewed because timestamp values will be reduced to calendar dates.

Future route handlers for speaking topics, category listings, spelling words, and score estimates can now use real tables instead of `content.ts` constants.