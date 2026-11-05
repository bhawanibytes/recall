# Status

**Now:** step 7, the screens.

**Works, without a screen yet**

- Search and answers with proof, checked with 17 fixed questions
- Upload to the storage with a link that accepts only the announced file
- Reading PDFs, texts and YouTube videos in the background. The database knows whether a file is waiting, ready or failed
- Accounts with a confirmed email address, new passwords by email, and trying it without an account. The files move along when a visitor signs up
- API for adding, listing, opening and deleting files, and for earlier questions. Visitors can't reach each other's files
- Chat route that streams the answer sentence by sentence

**Known limits**

- Every question stands alone. "And when?" after another question is not understood
- The 17 check questions use three short files. A PDF with 226 pages was read and saved in 9 seconds, but only two questions were asked about it
- PDFs were tested with two generated files: a normal one and one with two columns. Scans have no text and are refused
- Emails are only printed in development. Sending them with Resend is not tested yet
- Gemini is sometimes too busy. The app tries again three times, then reports an error
