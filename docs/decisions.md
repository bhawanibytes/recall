# Decisions

Newest first. "To check" means it is a plan, not tested yet.

## Only free services

| For                | Service       | Free limit that matters                                                                                                      |
| ------------------ | ------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| App and worker     | Render        | 512 MB of memory. 750 hours a month for all apps together. Sleeps after 15 quiet minutes and needs about a minute to wake up |
| Database and files | Neon          | 1 GB for the database, 5 GB for files, 5 GB of traffic a month                                                               |
| Search             | Qdrant Cloud  | 1 GB of memory. Its models are free, a limit is not stated. Paused after a week without use, deleted after four              |
| Queue              | Upstash Redis | One database, 500,000 commands a month. A waiting BullMQ worker uses some all the time                                       |
| Emails             | Resend        | 100 a day                                                                                                                    |
| AI                 | Gemini        | About 15 answers a minute. Google may use the content to improve its products                                                |

Files are stored with the S3 protocol, so another S3 service only needs other environment variables.

## Limits instead of bills

| A day     | One person | Everyone together |
| --------- | ---------- | ----------------- |
| Questions | 30         | 500               |
| Files     | 10         | 100               |
| Videos    | 3          | 30                |

One person can have 20 files. Redis counts, with one key for each person and day. Better Auth limits how often one internet address can start a trial, sign up or ask for a new password.

Trials are deleted after 7 days, with their files and questions. An account without a confirmed address counts as a trial. The worker does this when it starts and then once a day, because a sleeping free service would miss a fixed time.

## One Redis for several apps

Upstash has one free database per account, so Recall can share it with other apps. Its keys start with `recall:`, see [structure](structure.md). The prefix keeps names apart, but it is not a lock: every app can still read and delete everything, and all of them share the 500,000 commands.

## Better Auth and Resend

Better Auth handles accounts and sessions, but it doesn't send emails. It calls a function of the app instead, and that function uses Resend to confirm addresses and reset passwords.

## The app and the worker in one project

Next.js answers visitors, and a second Bun process reads files. Both share the same code and types. On Render they can run in one free service. To check: whether 512 MB is enough for both. The almost empty app uses 113 MB, and the worker 77 MB.

## tRPC, and one route for answers

tRPC carries everything except answers, so types flow from the server to the screen. Answers use a normal route, because `useChat` expects that. Its message type is shared as well.

## Every sentence needs its own proof

Gemini returns the answer as single sentences, each with a passage and a quote. The answer is streamed sentence by sentence, and the code looks for each quote in the file before it shows the sentence. A sentence without a real quote is left out, and if none is left, the answer is "your files don't say". A missing sentence is better than one nobody can check.

## Search by meaning and by keywords

Qdrant does both and merges the results. Meaning finds text that uses other words than the question, even in another language. Keywords find names, codes and part numbers.

Qdrant also runs the models, so the app only sends text: `intfloat/multilingual-e5-small` for the meaning and `qdrant/bm25` for keywords. Gemini's embeddings were tried first, but its free plan allows only 1,000 texts a day for the whole app. Qdrant took 1,200 texts in 9 seconds without a limit. The larger `mxbai-embed-large-v1` is refused on a free cluster.

The meaning model runs only in Qdrant Cloud, so development needs the internet and a free cluster.

## Simple code first

If a library or service in use can already do something, the app doesn't do it again.

## Read YouTube videos with Gemini

Gemini accepts a public YouTube link directly, so no video is downloaded. Tested with a talk of 3:27 minutes: gemini-3.5-flash-lite needed 9 seconds, and its times were within about one second of YouTube's own transcript in the seven places compared. One clear English talk is not proof for every video, so other languages, music and several speakers still have to be tested.

Google calls this feature a preview, so it can change. Only public videos work.
