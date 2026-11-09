# Structure

```
docs/            plan, design, decisions, status and structure
examples/        example files for the answer check
migrations/      changes to the database, created with "bun create-migration"
public/          example files that visitors can try
scripts/         prepares the storage and Qdrant
src/
  app/           pages and routes, as Next.js expects them
  components/    what people see, one folder for each part
    account/     signing in, signing up and new passwords
    desk/        the table, the question box and the answer
    files/       the files on the table and the open file
  configs/       settings, for example the checked environment variables
  libs/          connections to other services, one file each
  modules/       the features, one folder each
    accounts/    signing up, signing in and trying it without an account
    chat/        answering in the chat and keeping earlier questions
    clean-up/    deleting ended trials and unfinished uploads
    files/       adding files and reading PDFs, texts and YouTube videos in the background
    limits/      counting what people use each day
    search/      finding pieces of files and answering with proof
  tests/         all tests
  utils/         small helpers that know nothing about the app
  worker.ts      reads the files in the queue and deletes old data, as its own process
```

## Rules

- **Simple code first.** Plain functions and names that explain themselves. No clever tricks, and no own code for what a library already does.
- **One folder per feature.** Everything for the search is in `modules/search/`. New features get their own folder there.
- **One job per file**, named after what it does: `split-text.ts`, not `helpers.ts`.
- **Names:** files and folders in `kebab-case`, functions and variables in `camelCase`, types and components in `PascalCase`, fixed values in `UPPER_CASE`.
- **Functions start with a verb:** `findPieces`, `readPdf`.
- **Tests are in `tests/`** and have the name of the file they test: `proof.ts` and `proof.test.ts`.
- **Imports:** `./` inside a module, `@/` for everything else.
- **Hooks start with `use`** and are in a file with the same name: `use-files.ts`.
- **Direction:** `app` uses `components` and `modules`, `components` use `modules`, and `modules` use `libs`, `configs` and `utils`. Never the other way round.
- **A folder is created when its first file is needed**, not before.
- **Database tables** are in the module they belong to, in a file that ends with `-tables.ts`.

## Names in shared services

Several apps can share one Redis, so every key starts with the name of the app and goes from general to specific:

```
recall:<owner>:<thing>:<id>     recall:42:questions:2026-11-09
```

BullMQ builds its own keys, so its `prefix` is set to `recall`.
