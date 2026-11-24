/** Stable id for a FAQ item: its own id, or a slug of the question. Shared by <Faq> and the question index. */
export const faqSlug = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "").slice(0, 60);
export const faqId = (it: { q: string; id?: string }) => it.id ?? faqSlug(it.q);

/**
 * Question index items: the page's section questions, with the FAQ section entry
 * (id "faq" or "faq-heading") expanded into one skip link per FAQ question.
 */
export function questionIndex(
  sections: { id: string; label: string }[],
  faq: { q: string; id?: string }[] = [],
) {
  return sections.flatMap((s) =>
    s.id === "faq" || s.id === "faq-heading"
      ? faq.map((it) => ({ id: faqId(it), label: it.q }))
      : [s],
  );
}
