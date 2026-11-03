import { expect, test } from "bun:test";
import { splitIntoPassages } from "@/modules/files/split-text";

test("keeps a heading with the text below it", () => {
  const text = "5. Moving out\nGive notice.\n\n \n\nThe deposit comes back.\n";

  expect(splitIntoPassages(text)).toEqual([
    "5. Moving out\nGive notice.",
    "The deposit comes back.",
  ]);
});

test("splits long texts between lines and loses nothing", () => {
  const text = Array(40).fill("This line is repeated many times.").join("\n");
  const passages = splitIntoPassages(text);

  expect(passages.length).toBeGreaterThan(1);
  expect(passages.join("\n")).toBe(text);
});
