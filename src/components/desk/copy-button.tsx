import { useState } from "react";
import { SmallButton } from "@/components/small-button";
import type { ProvenSentence } from "@/modules/search/answer";
import { describeSource } from "./describe-source";

type CopyButtonProps = { question: string; sentences: ProvenSentence[] };

export function CopyButton({ question, sentences }: CopyButtonProps) {
  const [isCopied, setIsCopied] = useState(false);

  async function copyAnswer() {
    const answer = sentences.map(({ text }, i) => `${text} [${i + 1}]`);
    const sources = sentences.map(
      ({ source }, i) => `[${i + 1}] ${describeSource(source)}`,
    );
    const text = [question, answer.join("\n"), sources.join("\n")].join("\n\n");
    await navigator.clipboard.writeText(text);
    setIsCopied(true);
  }

  return (
    <SmallButton onClick={copyAnswer}>
      {isCopied ? "Copied" : "Copy with sources"}
    </SmallButton>
  );
}
