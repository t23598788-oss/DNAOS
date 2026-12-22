export function isValidPhoneFormat(value: string): boolean {
  let v = value.trim().replace(/[\s-]/g, "")
  if (!v) return true
  if (v.startsWith("+66")) v = "0" + v.slice(3)

  const mobile = /^0[689]\d{8}$/
  const landline = /^0[23457]\d{7}$/

  return mobile.test(v) || landline.test(v)
}
