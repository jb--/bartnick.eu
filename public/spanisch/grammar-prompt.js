function grammarPrompt(card, example) {
  const correct = card.answers[0];
  const replacement = example.spanish.startsWith(exampleGap)
    ? correct.charAt(0).toLocaleUpperCase('es') + correct.slice(1)
    : correct;
  const sentence = example.spanish.replace(exampleGap, () => replacement);
  return `Ich lerne Spanisch und bin gerade bei diesem Satz:

**${sentence}**

Die gesuchte Form ist **${correct}**, vom Verb **${card.verb}**, für **${card.person}** im **${card.tense}**. Die Kurzhilfe habe ich schon gelesen. Ich möchte verstehen, warum die Form hier passt und wie ich sie beim nächsten Mal selbst herleite.

1. **Warum steht diese Form genau hier?** Übersetze den Satz und zeig mir, welcher Ausdruck oder welche Bedeutung im Satz die Form erklärt. Was drücke ich damit aus?
2. **Wie komme ich auf die Form?** Zeig mir Schritt für Schritt, welchen Stamm und welche Endung ich nehme. Was ist die allgemeine Regel, und was ist bei diesem Verb besonders? Erkläre auch einen Akzent, Stammwechsel oder ein Hilfsverb, wenn das hier eine Rolle spielt.
3. **Wie sieht die Konjugation im Vergleich aus?** Zeig mir das Verb für alle sechs Personen in dieser Form und stell die passendste Vergleichsform daneben. Heb die Person aus meiner Übung hervor. Bei *estés* wäre der Vergleich zum Beispiel *estás*.
4. **Was würde sich mit einer anderen Form ändern?** Gib mir ein oder zwei möglichst ähnliche Sätze mit deutscher Übersetzung. Sag dazu, ob die andere Form im selben Satz möglich ist und die Bedeutung ändert, oder ob ich auch den Rest des Satzes ändern müsste.

Erklär es auf Deutsch, mit spanischen Beispielen. Fang mit der Antwort für meinen konkreten Satz an und gib mir zum Schluss eine kurze Eselsbrücke.`;
}

function grammarProviderLinks(prompt) {
  const query = encodeURIComponent(prompt);
  return {
    chatgpt: 'https://chatgpt.com/?q=' + query,
    claude: 'claude://claude.ai/new?q=' + query
  };
}
