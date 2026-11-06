import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { authClient, startTrialIfNeeded } from "@/libs/auth-client";
import { useTRPC } from "@/components/api-provider";

const CHECK_INTERVAL_WHILE_READING = 1500;
const DOWNLOAD_URL_LIFETIME = 50 * 60 * 1000;

export function useFiles() {
  const trpc = useTRPC();
  const { data: session } = authClient.useSession();

  const { data: files = [] } = useQuery(
    trpc.files.list.queryOptions(undefined, {
      enabled: Boolean(session),
      refetchInterval: ({ state }) => {
        const isReading = state.data?.some((file) => file.status === "waiting");
        return isReading ? CHECK_INTERVAL_WHILE_READING : false;
      },
    }),
  );
  return files;
}

/** The address of the original PDF or text. */
export function useFileUrl(fileId: string) {
  const trpc = useTRPC();
  const { data: url } = useQuery(
    trpc.files.getDownloadUrl.queryOptions(
      { fileId },
      { staleTime: DOWNLOAD_URL_LIFETIME },
    ),
  );
  return url;
}

function getFileType(fileName: string) {
  if (/\.pdf$/i.test(fileName)) return "pdf";
  if (/\.(txt|md)$/i.test(fileName)) return "text";
  throw new Error("Recall reads PDF, TXT and MD files.");
}

export function useAddFile() {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const startUpload = useMutation(trpc.files.startUpload.mutationOptions());
  const finishUpload = useMutation(trpc.files.finishUpload.mutationOptions());

  return useMutation({
    async mutationFn(file: File) {
      const type = getFileType(file.name);
      await startTrialIfNeeded();

      const { fileId, uploadUrl } = await startUpload.mutateAsync({
        name: file.name,
        type,
        sizeInBytes: file.size,
      });
      const upload = await fetch(uploadUrl, {
        method: "PUT",
        headers: {
          "content-type": type === "pdf" ? "application/pdf" : "text/plain",
        },
        body: file,
      });
      if (!upload.ok) throw new Error("The upload failed. Please try again.");
      await finishUpload.mutateAsync({ fileId });
    },
    onSettled: () => queryClient.invalidateQueries(trpc.files.pathFilter()),
  });
}

export function useAddYouTubeVideo() {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const addVideo = useMutation(trpc.files.addYouTubeVideo.mutationOptions());

  return useMutation({
    async mutationFn(link: string) {
      await startTrialIfNeeded();
      await addVideo.mutateAsync({ link });
    },
    onSettled: () => queryClient.invalidateQueries(trpc.files.pathFilter()),
  });
}

export function useDeleteFile() {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  return useMutation(
    trpc.files.delete.mutationOptions({
      onSettled: () => queryClient.invalidateQueries(trpc.files.pathFilter()),
    }),
  );
}
