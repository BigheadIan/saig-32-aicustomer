// Text only. Keep the voice prompt, model and turn timing unchanged.
export function textEvidence(model, catalog) {
  const english = new Map(catalog.map(row => [row.id, row.en?.question]));
  return (instruction, input, schema) => model(instruction + `
Your task is retrieval, not fulfillment. Compare the intent to the bilingual catalog QUESTIONS before reading facts. Synonyms, indirect requests and different phrasing count. Specific service topics take precedence over generic ones. A catalog answer explaining limits, a condition, a fee that needs confirmation, or who to ask IS useful evidence: select its ID even if the guest wants a guarantee you cannot give. Use partial if it explains only part of the request. Do not reject an answer just because it is a sample policy, or because the catalog question is broader. Never turn a sample into a verified policy. Use unknown with no IDs for an unsupported topic or a request to invent facts. Do not match an unrelated service by keyword alone.`,
    { ...input, catalog: input.catalog.map(entry => ({ ...entry, en: english.get(entry.id) })) }, schema);
}
