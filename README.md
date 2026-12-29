# NoteSwap

Searchable lecture-note board for classmates. Students post notes for a course, then search by title, course, tag, or body text.

**Ignition prototype.** Ignition asks for a project built or improved in January 2027. This zip is a local prototype for practice and review. It is not a submission.

No paid API key is required. Demo notes are stored in `data/seed.json`.

## Layout

After you unzip `01-ignition-noteswap.zip`, the project root folder is `noteswap/`:

```
noteswap/
  README.md
  package.json
  server.js
  data/seed.json
  public/
```

## Run locally

Requires Node.js 18 or newer.

```
cd noteswap
npm install
npm start
```

There is no separate build step. Open:

- URL: http://localhost:3101
- Port: 3101

The server prints `NoteSwap running at http://localhost:3101`.

## Demo workflow

1. The board loads eight seeded lecture notes.
2. Search for `binary` to find the CS201 trees note.
3. Filter by course `MATH110`.
4. Open a note, then post a new note with the form.
5. Use **Reset demo data** to restore `data/seed.json`.

Runtime edits are written to `data/store.json`, which is created on first start and is not required in the zip.

## Stop

Press Ctrl+C in the terminal that is running `npm start`.
