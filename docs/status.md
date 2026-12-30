# Status

**Now:** version 1 is online at https://recall.bhawanibytes.space.

**Works**

- A conversation: greetings and questions about Recall get a short reply, everything else is searched in the files. Follow-up questions are understood
- YouTube videos of up to 20 minutes, with times that were at most 5 seconds off in the test
- The table with files, the answer with its marked quote, and the open file at the right page or second. On laptops and phones, light and dark
- Example files and questions for people who don't want to add their own files first
- Pages for signing in, signing up and choosing a new password
- Search and answers with proof, checked with 17 fixed questions
- Upload to the storage with a link that accepts only the announced file
- Reading PDFs, texts and YouTube videos in the background. The database knows whether a file is waiting, ready or failed
- Accounts with a confirmed email address, new passwords by email, and trying it without an account. The files move along when a visitor signs up
- API for adding, listing, opening and deleting files, and for earlier questions. Visitors can't reach each other's files
- Chat route that streams the answer sentence by sentence
- Daily limits for each person and for everyone together
- Trials and their files are deleted after 7 days, uploads that never finished after one day

**Known limits**

- The free service sleeps after 15 minutes without visitors. The next visitor waits about a minute
- The table shows the six newest files. All others are in the "Files" menu
- A broken PDF is reported only after three tries, about 15 seconds
- The 17 check questions use three short files. A PDF with 226 pages was read and saved in 9 seconds, but only two questions were asked about it
- PDFs were tested with two generated files and two real manuals of 19 and 93 pages. Scans have no text and are refused
- Emails are only printed in development. Online, Resend sends them
- Gemini is sometimes too busy. The app tries again three times, then reports an error. An answer usually takes 2 to 5 seconds, but up to 16 seconds when Gemini is busy
