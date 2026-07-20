Final, app-servable listening audio lands here as `book{N}-test{M}.mp3`
once a set has been imported (see ../../../content-source/README.md for
the intake process). Runtime content can reference it as
`/audio/listening/book{N}-test{M}.mp3`, matching this folder's layout.

This is a dev-only convention — once the app is deployed for real, these
files can move to object storage instead of shipping inside the Next.js
`public/` folder.
