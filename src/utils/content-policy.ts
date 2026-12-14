const IDENTITY_TERMS = [
  "face",
  "faces",
  "head",
  "person",
  "people",
  "man",
  "men",
  "woman",
  "women",
  "boy",
  "girl",
  "child",
  "kid",
  "human",
  "identity",
  "who he is",
  "who she is",
  "who they are",
];

// blur_anything targets arbitrary objects. Identifying or de-anonymizing a
// specific person belongs to the purpose-built blur_faces / face_anonymization
// tools, which carry their own review and defaults; this keeps blur_anything
// from being used as a freeform way to target a person's face or identity.
export function assertNotIdentityTargeted(prompt: string) {
  const normalized = prompt.toLowerCase();
  const hit = IDENTITY_TERMS.find((term) => new RegExp(`\\b${term}\\b`).test(normalized));
  if (hit) {
    throw new Error(
      `blur_anything cannot target people's faces or identity (matched "${hit}"). ` +
        "Use blur_faces to blur every face, or face_anonymization to anonymize faces in a video.",
    );
  }
}
