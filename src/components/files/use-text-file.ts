import { useQuery } from "@tanstack/react-query";
import { useFileUrl } from "./use-files";

export function useTextFile(fileId: string) {
  const url = useFileUrl(fileId);
  const { data: text = "" } = useQuery({
    queryKey: ["text-file", fileId],
    queryFn: async () => (await fetch(url ?? "")).text(),
    enabled: Boolean(url),
    staleTime: Infinity,
  });
  return text;
}
