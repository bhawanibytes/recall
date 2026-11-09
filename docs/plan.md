# Plan

**Recall:** ask your documents and videos a question, and see the proof for every sentence of the answer.

**Goal:** a live app that a client or interviewer understands in ten seconds, without an account.

**What makes it different:** every sentence links to its source. A document opens at the exact sentence, a video jumps to the exact second. If the files don't contain the answer, the app says so.

## Version 1

- PDF and text files
- Public YouTube links
- Answers with a source for every sentence
- A ready example to try without an account, with a daily limit
- Accounts, to keep files and earlier questions

**Done means:** a stranger can open the site, ask the example a question, click a source and see the proof. The same works with their own PDF and a YouTube link, on a phone and a laptop.

## Steps

1. [x] Choose the [design](design.md)
2. [x] Setup: Bun, Next.js, checked environment variables, local services
3. [x] Search: Qdrant finds the text, Gemini answers, checked with fixed questions
4. [x] Read files: upload to S3, then a BullMQ job reads a PDF, a text or a YouTube video
5. [x] Accounts: Better Auth, emails with Resend, and trying it without an account
6. [x] API: tRPC for files, progress and earlier questions, `useChat` for answers
7. [x] Screens: the table with files, the answer with its proof, phone and laptop
8. [x] Limits for each visitor, and automatic deletion of old files
9. [x] Icon, titles and link preview
10. [ ] Update all packages for security fixes, then put it online and test it there
    - Tell Better Auth which header contains the visitor's address on Render (`ipAddressHeaders`). Without it, all visitors share one limit for signing in
    - Test real emails, Neon storage and a longer video
    - Keep the free Qdrant cluster awake

## Later

- Uploaded videos and sound files
- Links to websites
