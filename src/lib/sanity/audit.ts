export type AuditFinding = {
  document: string;
  type: string;
  field: string;
  issue: "TBC" | "null stat";
  value: string;
};

type Doc = { _id: string; _type: string; [key: string]: unknown };

/** Collects every string starting with "TBC:" inside a document, with its field path. */
function walk(
  value: unknown,
  path: string,
  onFinding: (field: string, value: string) => void,
) {
  if (typeof value === "string") {
    if (value.trimStart().startsWith("TBC:")) onFinding(path, value);
  } else if (Array.isArray(value)) {
    value.forEach((item, index) => walk(item, `${path}[${index}]`, onFinding));
  } else if (value && typeof value === "object") {
    for (const [key, child] of Object.entries(value)) {
      if (key.startsWith("_")) continue;
      walk(child, path ? `${path}.${key}` : key, onFinding);
    }
  }
}

/**
 * Lists every placeholder still in the content (CLAUDE.md §5): strings marked `TBC:`
 * and impact stats without a number. Keeps the client checklist (SPEC §23) honest.
 */
export function auditDocuments(documents: Doc[]): AuditFinding[] {
  const findings: AuditFinding[] = [];
  for (const doc of documents) {
    if (
      doc._type === "impactStat" &&
      (doc.value === null || doc.value === undefined)
    ) {
      findings.push({
        document: doc._id,
        type: doc._type,
        field: "value",
        issue: "null stat",
        value: "—",
      });
    }
    walk(doc, "", (field, value) =>
      findings.push({
        document: doc._id,
        type: doc._type,
        field,
        issue: "TBC",
        value: value.length > 70 ? `${value.slice(0, 67)}…` : value,
      }),
    );
  }
  return findings;
}
