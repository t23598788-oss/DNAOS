/** Account create-document page (wraps DocumentBuilder create mode). */

import DocumentBuilder from "@/components/documents/DocumentBuilder"
import { requireAuthPage } from "@/core/auth/requireAuthPage"

export default async function Page() {
  await requireAuthPage("/account/create-document")
  return <DocumentBuilder mode="create" />
}
