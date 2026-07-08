Final, app-servable listening audio lands here as `book{N}-test{M}.mp3`
once a set has been imported (see ../../../content-source/README.md for
the intake process). `Test.audioUrl` in the database points at
`/audio/listening/book{N}-test{M}.mp3`, matching this folder's layout.

This is a dev-only convention — once the app is deployed for real, these
files should move to actual object storage (S3/R2) instead of shipping
inside the Next.js public/ folder, per BACKEND_PLAN.md's tech-stack table.
