/** Account partners page (wraps the admin partners page). */

import PartnersPage from "@/app/admin/partners/page"
import { requireAuthPage } from "@/core/auth/requireAuthPage"

export default async function AccountPartnersPage() {
  await requireAuthPage("/account/partners")
  return <PartnersPage />
}
