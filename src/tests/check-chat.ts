/** Checks when the app searches the files and when it only replies. Start it with "bun check-chat". */
import type { ChatRequest } from "@/modules/chat/chat-message";
import { replyOrSearch } from "@/modules/chat/reply-or-search";

const FILE_NAMES = ["lease.pdf", "coffee-machine.txt", "Me at the zoo"];

/** Gemini's free plan allows about 15 answers a minute. */
const PAUSE_IN_MILLISECONDS = 3000;

const DEPOSIT_CONVERSATION: ChatRequest["earlierMessages"] = [
  { role: "user", content: "How high is the deposit?" },
  { role: "assistant", content: "The deposit equals two months of rent." },
];

type Check = {
  message: string;
  shouldSearch: boolean;
  earlierMessages?: ChatRequest["earlierMessages"];
  /** A word that the search or the reply has to contain. */
  expectedWord?: string;
};

const CHECKS: Check[] = [
  { message: "hi", shouldSearch: false },
  { message: "Namaste, kaise ho?", shouldSearch: false },
  { message: "thanks, that helped!", shouldSearch: false },
  { message: "What can you do?", shouldSearch: false },
  {
    message: "Which files do I have?",
    shouldSearch: false,
    expectedWord: "lease",
  },
  { message: "Tell me a joke about cats", shouldSearch: false },
  { message: "Write a Python function that sorts a list", shouldSearch: false },
  { message: "Can I keep a dog?", shouldSearch: true },
  { message: "RX-20", shouldSearch: true },
  { message: "Hi! When is the rent due?", shouldSearch: true },
  { message: "Summarize my lease", shouldSearch: true },
  { message: "What is the wifi password?", shouldSearch: true },
  { message: "किराया कितना है?", shouldSearch: true },
  { message: "What animals are in the video?", shouldSearch: true },
  {
    message: "And when do I get it back?",
    shouldSearch: true,
    earlierMessages: DEPOSIT_CONVERSATION,
    expectedWord: "deposit",
  },
  {
    message: "Are you sure?",
    shouldSearch: true,
    earlierMessages: DEPOSIT_CONVERSATION,
    expectedWord: "deposit",
  },
  {
    message: "ok cool",
    shouldSearch: false,
    earlierMessages: DEPOSIT_CONVERSATION,
  },
];

async function isDecidedCorrectly(check: Check) {
  const result = replyOrSearch({
    question: check.message,
    earlierMessages: check.earlierMessages ?? [],
    fileNames: FILE_NAMES,
  });
  const reply = (await result.text).trim();
  const [search] = await result.staticToolCalls;
  const output = search?.input.question ?? reply;
  console.log(`   ${search ? "Search" : "Reply"}: ${output}`);

  // A reply next to a search would be shown without proof
  if (search && reply) return false;
  if (check.shouldSearch !== Boolean(search)) return false;
  return output.toLowerCase().includes(check.expectedWord ?? "");
}

let correctDecisions = 0;
for (const check of CHECKS) {
  console.log(check.message);
  const isCorrect = await isDecidedCorrectly(check);
  console.log(isCorrect ? "   ok" : "   WRONG");
  if (isCorrect) correctDecisions++;
  await Bun.sleep(PAUSE_IN_MILLISECONDS);
}

console.log(`\n${correctDecisions} of ${CHECKS.length} decisions are correct`);
if (correctDecisions < CHECKS.length) process.exitCode = 1;
