# 0001 - Backend Framework Skeleton

## Status

Accepted

## Context

The handoff prototype is client-only and stores all progress in memory. The backend plan calls for Next.js route handlers, Prisma/Postgres, Auth.js, and replaceable AI scoring providers.

## Decision

Keep Next.js as the full-stack framework and add backend seams before wiring pages to persistence:

- Prisma owns durable schema for accounts, content, sessions, messages, progress, and scoring feedback.
- Route handlers stay thin and call server modules under `src/server`.
- Mock adapters remain in place for home data and speaking feedback until database/auth setup is ready.
- Hearts and streaks stay out of the backend model per product decision.

## Consequences

The current frontend can continue running on seed data while backend routes become available incrementally. Replacing mock services with Prisma-backed implementations should not require changing route contracts.
