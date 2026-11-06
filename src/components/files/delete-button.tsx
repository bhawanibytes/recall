import { useState } from "react";
import { SmallButton } from "@/components/small-button";

/** Asks once more, because a deleted file can't be brought back. */
export function DeleteButton({ onDelete }: { onDelete: () => void }) {
  const [isAsking, setIsAsking] = useState(false);

  if (!isAsking) {
    return (
      <SmallButton onClick={() => setIsAsking(true)}>Delete file</SmallButton>
    );
  }
  return (
    <div className="flex items-center gap-2">
      <span>Delete it for good?</span>
      <SmallButton onClick={onDelete}>Delete</SmallButton>
      <SmallButton onClick={() => setIsAsking(false)}>Keep</SmallButton>
    </div>
  );
}
