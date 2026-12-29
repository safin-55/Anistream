const PREFIX = 'anistream:draft:';

type Draft = {
  title: string;
  synopsis: string;
  // When the saved clip last changed, so an old draft is not used.
  version: string;
};

export const draftKey = (userId: string, uploadId = 'new') =>
  `${PREFIX}${userId}:${uploadId}`;

// Storage can be full or turned off. Drafts are a bonus, so the form
// must keep working without them.
export function readDraft(key: string, version: string) {
  try {
    const draft: Draft | null = JSON.parse(
      localStorage.getItem(key) || 'null'
    );

    return draft?.version === version ? draft : null;
  } catch {
    return null;
  }
}

export function writeDraft(key: string, draft: Draft) {
  try {
    localStorage.setItem(key, JSON.stringify(draft));
  } catch {}
}

export function removeDraft(key: string) {
  try {
    localStorage.removeItem(key);
  } catch {}
}

// Called at sign out so drafts are not left on a shared computer.
export function removeAllDrafts() {
  try {
    Object.keys(localStorage)
      .filter((key) => key.startsWith(PREFIX))
      .forEach((key) => localStorage.removeItem(key));
  } catch {}
}
