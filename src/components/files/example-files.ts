/** Lets new visitors try the app without files of their own. */
export const EXAMPLE_FILES = [
  { name: "lease.pdf", type: "application/pdf" },
  { name: "call-with-mrs-rao.txt", type: "text/plain" },
];

export const EXAMPLE_QUESTIONS = [
  "How do I move out?",
  "Can I keep a dog?",
  "When do I get my deposit back?",
];

export async function downloadExampleFiles() {
  return Promise.all(
    EXAMPLE_FILES.map(async ({ name, type }) => {
      const response = await fetch(`/examples/${name}`);
      return new File([await response.blob()], name, { type });
    }),
  );
}
