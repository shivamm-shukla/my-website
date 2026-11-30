/**
 * Headings and taglines read cleaner without a closing full stop and with a capital first letter.
 * Content can come from the database, so tidy it where it is shown instead of trusting every entry.
 */
export function heading(text: string | undefined | null) {
  const clean = (text || "").replace(/\s+/g, " ").trim().replace(/[.\s]+$/, "");
  return clean ? clean.charAt(0).toUpperCase() + clean.slice(1) : "";
}
