import documentRegistry from "@/08-document-registry.json";
import { DOC_LABELS } from "@/engines/documents/types";
import { DOCUMENT_TYPE_LABEL } from "@/app/admin/relationships/feed";

/**
 * DOCUMENT LIBRARY — type-name resolution only.
 *
 * There is no hardcoded taxonomy in this module: the folder keys always come
 * from rows that already exist in the database (standalone_documents /
 * document_canonical / receipt_documents). This file only answers "what does
 * DNA OS already call this type?" by reading the existing registries in order
 * of authority:
 *   1. 08-document-registry.json — the document type registry
 *   2. engines/documents/types.ts DOC_LABELS — engine single source of truth
 *   3. app/admin/relationships/feed.ts DOCUMENT_TYPE_LABEL — OCR evidence types
 * Unknown keys are shown exactly as stored in the database, never renamed.
 */

type RegistryFile = {
  documents?: Record<string, { name_th?: string; prefix?: string }>;
};

const fromRegistry: Record<string, string> = {};
for (const [key, meta] of Object.entries(
  ((documentRegistry as RegistryFile).documents ?? {}),
)) {
  if (meta?.name_th) fromRegistry[key] = meta.name_th;
}

const stripLeadingSymbols = (s: string) => s.replace(/^[^\p{L}\p{N}]+/u, "").trim();

const engineNames: Record<string, string> = {};
for (const [key, meta] of Object.entries(DOC_LABELS)) {
  engineNames[key] = meta.th;
}

const evidenceNames: Record<string, string> = {};
for (const [key, label] of Object.entries(DOCUMENT_TYPE_LABEL)) {
  evidenceNames[key] = stripLeadingSymbols(label);
}

export function resolveDocumentTypeLabel(type: string): string {
  return (
    fromRegistry[type] ??
    engineNames[type] ??
    evidenceNames[type] ??
    type
  );
}
