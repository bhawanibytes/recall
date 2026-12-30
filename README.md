# Recall

Ask your documents and videos a question. Every sentence of the answer shows the page or the second it comes from. If your files don't contain the answer, Recall says so.

**Try it:** https://recall.bhawanibytes.space (after a quiet time, the first visit takes about a minute)

See the [plan](docs/plan.md), the [status](docs/status.md) and the [structure](docs/structure.md).

## Run it

You need [Bun](https://bun.sh), Docker, a free [Gemini API key](https://aistudio.google.com/apikey) and a free [Qdrant cluster](https://cloud.qdrant.io).

```bash
bun install
cp .env.example .env   # then fill in the empty values
docker compose up -d
bun migrate
bun prepare-services
bun dev
bun worker              # in a second terminal, reads added files
```

## Put it online

On Render, build with `bun install && bun run build` and start with `bun start-online`. It prepares the database, the storage and Qdrant, then runs the app and the worker in one service.

## Check it

- `bun test`: fast tests, nothing else has to run
- `bun check-answers`: asks 17 fixed questions about the files in `examples` and checks the answers. Takes about a minute
- `bun check-chat`: checks for 17 fixed messages whether the app searches the files or only replies. Takes about a minute and a half
- `bun typecheck` and `bun lint`
