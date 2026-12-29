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
| AI                 | Gemini        | About 15 requests a minute and 500 a day for each model. Google may use the content to improve its products                  |

Files are stored with the S3 protocol, so another S3 service only needs other environment variables.

## Search only when it makes sense

For every message, Gemini first decides what happens. If the files could contain the answer, it calls the tool `searchFiles`. If not, it replies itself in one or two sentences, for example to a greeting or a question about Recall. Jokes, homework and other topics are declined kindly. When it isn't sure, it searches.

It also gets the last six messages, so "And when do I get it back?" becomes "When do I get the deposit back?" before the search. Only answers from the files have sources, so a short reply never looks like proof. `bun check-chat` checks 17 fixed messages.

The price: a question needs two Gemini requests instead of one, about half a second more.

## Limits instead of bills

| A day     | One person | Everyone together |
| --------- | ---------- | ----------------- |
| Questions | 30         | 240               |
| Files     | 10         | 100               |
| Videos    | 3          | 20                |

Gemini sets the total: it allows 500 requests a day for each free model. A question needs two requests from the chat model, and a video up to eleven from the video model.

One person can have 20 files. Redis counts, with one key for each person and day. Better Auth limits how often one internet address can start a trial, sign up or ask for a new password.

Trials are deleted after 7 days, with their files and questions. An account without a confirmed address counts as a trial. The worker does this when it starts and then once a day, because a sleeping free service would miss a fixed time.

## One Redis for several apps

Upstash has one free database per account, so Recall can share it with other apps. Its keys start with `recall:`, see [structure](structure.md). The prefix keeps names apart, but it is not a lock: every app can still read and delete everything, and all of them share the 500,000 commands.

## Better Auth and Resend

Better Auth handles accounts and sessions, but it doesn't send emails. It calls a function of the app instead, and that function uses Resend to confirm addresses and reset passwords.

## The app and the worker in one project

Next.js answers visitors, and a second Bun process reads files. Both share the same code and types. On Render, `scripts/start-online.sh` starts both in one free service. Together they used about 330 MB after reading a PDF with 93 pages, and 512 MB are allowed.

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

Gemini listens to a public YouTube video directly and writes down what is said and when. No video is downloaded, and YouTube's own subtitles are not used, because there is no official way to get them for other people's videos.

The app reads a video in sections of two minutes. Compared with YouTube's transcript of a video of 19 minutes:

| Read                     | Largest error in the times |
| ------------------------ | -------------------------- |
| At once                  | 10 to 215 seconds          |
| In sections of 5 minutes | 2 to 89 seconds            |
| In sections of 2 minutes | 5 seconds                  |

The words were almost complete each time. A video can have 20 minutes, which is ten sections and takes one to two minutes. Gemini reports an error for a section after the end, so the app knows when a video is over or too long.

Videos use `gemini-3.1-flash-lite`, and the chat uses `gemini-3.5-flash-lite`. Each model has its own free limit, so a video never slows down the chat. The older model is overloaded more often: in a test, a greeting took 7 seconds with it. In the background, that only means another try. Both names can be changed in the environment variables, because Google retires old models.

Google calls this feature a preview, so it can change. Only public videos work. Tested with clear English talks, not yet with other languages, music or several speakers.
