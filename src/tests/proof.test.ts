import { expect, test } from "bun:test";
import { isQuoteInText } from "@/modules/search/proof";

const text = "The deposit comes back within 30 days.\nBoth keys are needed.";

test("accepts a quote that is in the text", () => {
  expect(isQuoteInText("comes back within 30 days", text)).toBe(true);
});

test("ignores line breaks", () => {
  expect(isQuoteInText("30 days. Both keys", text)).toBe(true);
});

test("rejects a changed quote and an empty quote", () => {
  expect(isQuoteInText("comes back within 10 days", text)).toBe(false);
  expect(isQuoteInText(" ", text)).toBe(false);
});
