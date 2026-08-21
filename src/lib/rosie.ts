import type { Artwork, LearningGoal, VisitorRole } from "@/data/types";

export type RosieChipId =
  | "why-important"
  | "sixth-grade"
  | "look-next"
  | "compare"
  | "think-question"
  | "explain-word"
  | "tell-more";

export type RosieInput =
  | { kind: "chip"; chip: RosieChipId }
  | { kind: "explain-word"; word: string }
  | { kind: "compare"; other: Artwork }
  | { kind: "free-text"; text: string };

export type RosieContext = {
  language: "en" | "es";
  role: VisitorRole;
  goal: LearningGoal;
  simplified: boolean;
  otherWorks: Artwork[];
};

export type RosieTurn = {
  prompt: string;
  reply: string;
  sourceUrl: string;
  grounded: boolean;
};

const STOPWORDS = new Set([
  "the",
  "and",
  "for",
  "this",
  "that",
  "what",
  "when",
  "where",
  "who",
  "why",
  "how",
  "are",
  "was",
  "were",
  "with",
  "from",
  "about",
  "tell",
  "please",
  "can",
  "you",
  "something",
  "like",
  "just",
  "does",
  "did",
  "have",
  "has",
  "been",
  "into",
  "your",
  "our",
  "its",
  "not",
  "but",
  "also",
  "any",
  "all",
]);

export const ROSIE_CHIPS: {
  id: RosieChipId;
  label: string;
  labelEs: string;
}[] = [
  {
    id: "why-important",
    label: "Why is this important?",
    labelEs: "¿Por qué es importante?",
  },
  {
    id: "sixth-grade",
    label: "Tell me this like I'm in 6th grade.",
    labelEs: "Explícamelo como si estuviera en sexto grado.",
  },
  {
    id: "look-next",
    label: "What should I look at next?",
    labelEs: "¿Qué debo mirar después?",
  },
  {
    id: "compare",
    label: "Compare these two artworks",
    labelEs: "Compara estas dos obras",
  },
  {
    id: "think-question",
    label: "Give me a question to think about",
    labelEs: "Dame una pregunta para pensar",
  },
  {
    id: "explain-word",
    label: "Explain this word",
    labelEs: "Explica esta palabra",
  },
  {
    id: "tell-more",
    label: "Tell me more.",
    labelEs: "Cuéntame más.",
  },
];

export function isRecorded(value: string | undefined | null): boolean {
  if (!value) return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  return !/^unavailable\.?$/i.test(trimmed);
}

function sentences(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+/)
    .map((part) => part.trim())
    .filter(Boolean);
}

function firstSentences(text: string, count: number): string {
  return sentences(text).slice(0, count).join(" ");
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9áéíóúüñ\s'-]/gi, " ")
    .split(/\s+/)
    .map((token) => token.replace(/^'+|'+$/g, ""))
    .filter((token) => token.length > 2 && !STOPWORDS.has(token));
}

function wordBoundary(word: string): RegExp {
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(?:^|[^\\p{L}\\p{N}])${escaped}(?:$|[^\\p{L}\\p{N}])`, "iu");
}

function recordFields(work: Artwork): { label: string; text: string }[] {
  const facts = work.interestingFacts.filter(isRecorded).join(" ");
  const hotspots = work.hotspots
    .map((spot) => `${spot.title} ${spot.body}`)
    .join(" ");

  return [
    { label: "title", text: work.title },
    { label: "artist", text: work.artist },
    { label: "artistDates", text: work.artistDates },
    { label: "date", text: work.date },
    { label: "medium", text: work.medium },
    { label: "dimensions", text: work.dimensions },
    { label: "classification", text: work.classification },
    { label: "description", text: work.description },
    { label: "educationalDescription", text: work.educationalDescription },
    { label: "educationalDescriptionEs", text: work.educationalDescriptionEs },
    { label: "facts", text: facts },
    { label: "whyItMatters", text: work.whyItMatters },
    { label: "deeperContext", text: work.deeperContext },
    { label: "themes", text: work.themes.join(" ") },
    { label: "period", text: work.period },
    { label: "creditLine", text: work.creditLine },
    { label: "hotspots", text: hotspots },
    { label: "lookTogetherPrompt", text: work.lookTogetherPrompt },
  ].filter((field) => isRecorded(field.text));
}

function sourceNote(work: Artwork, language: "en" | "es"): string {
  if (!isRecorded(work.sourceUrl)) {
    return language === "es"
      ? "El registro del museo no incluye un enlace a la fuente."
      : "The museum record does not include a source link.";
  }
  return language === "es"
    ? `Puedes leer más en la fuente de Crystal Bridges: ${work.sourceUrl}`
    : `You can read more at the Crystal Bridges source: ${work.sourceUrl}`;
}

function unknown(work: Artwork, language: "en" | "es"): string {
  const lead =
    language === "es"
      ? "No puedo responder eso con el registro del museo para esta obra. No invento fechas, citas ni biografías."
      : "I cannot answer that from this artwork’s museum record. I do not invent dates, quotes, or biographies.";
  return `${lead} ${sourceNote(work, language)}`;
}

function educatorLead(language: "en" | "es"): string {
  return language === "es"
    ? "Según el registro de Crystal Bridges:"
    : "From the Crystal Bridges museum record:";
}

function preferredDescription(work: Artwork, ctx: RosieContext): string {
  if (ctx.language === "es" && isRecorded(work.educationalDescriptionEs)) {
    return work.educationalDescriptionEs;
  }
  if (isRecorded(work.educationalDescription)) {
    return work.educationalDescription;
  }
  if (isRecorded(work.description)) {
    return work.description;
  }
  return "";
}

function sharedThemes(a: Artwork, b: Artwork): string[] {
  const other = new Set(b.themes.map((theme) => theme.toLowerCase()));
  return a.themes.filter((theme) => other.has(theme.toLowerCase()));
}

function nextWork(work: Artwork, others: Artwork[]): Artwork | undefined {
  const withTheme = others.find((candidate) => sharedThemes(work, candidate).length > 0);
  return withTheme ?? others[0];
}

function workLine(work: Artwork): string {
  const bits = [work.title];
  if (isRecorded(work.artist)) bits.push(`by ${work.artist}`);
  if (isRecorded(work.date)) bits.push(`(${work.date})`);
  return bits.join(" ");
}

function whyImportant(work: Artwork, ctx: RosieContext): string {
  if (!isRecorded(work.whyItMatters)) {
    return unknown(work, ctx.language);
  }
  return `${educatorLead(ctx.language)} ${work.whyItMatters}`;
}

function sixthGrade(work: Artwork, ctx: RosieContext): string {
  const text = preferredDescription(work, ctx);
  if (!text) return unknown(work, ctx.language);
  const count = ctx.simplified || ctx.role === "student" ? 2 : 3;
  const body = firstSentences(text, count) || text;
  if (ctx.language === "es") {
    return `En palabras sencillas, según el registro del museo: ${body}`;
  }
  return `In plain language, from the museum record: ${body}`;
}

function lookNext(work: Artwork, ctx: RosieContext): string {
  const next = nextWork(
    work,
    ctx.otherWorks.filter((candidate) => candidate.id !== work.id),
  );
  if (!next) {
    return ctx.language === "es"
      ? `En este momento solo tengo el registro de ${work.title}. ${sourceNote(work, "es")}`
      : `Right now I only have the museum record for ${work.title}. ${sourceNote(work, "en")}`;
  }

  const themeOverlap = sharedThemes(work, next);
  const nextBits = [workLine(next)];
  if (isRecorded(next.medium)) {
    nextBits.push(
      ctx.language === "es"
        ? `El registro indica el medio: ${next.medium}.`
        : `The record lists the medium as ${next.medium}.`,
    );
  }
  if (themeOverlap.length > 0) {
    nextBits.push(
      ctx.language === "es"
        ? `Ambas obras aparecen con este tema en el registro: ${themeOverlap.join(", ")}.`
        : `Both works are tagged with this theme in the museum record: ${themeOverlap.join(", ")}.`,
    );
  }

  return ctx.language === "es"
    ? `Si quieres seguir mirando, el registro incluye otra obra: ${nextBits.join(" ")}`
    : `If you want to keep looking, the collection record includes another picture: ${nextBits.join(" ")}`;
}

function thinkQuestion(work: Artwork, ctx: RosieContext): string {
  if (ctx.role === "teacher" && work.discussionQuestions[0]) {
    return ctx.language === "es"
      ? `Una pregunta de conversación del registro: ${work.discussionQuestions[0]}`
      : `A discussion question from the museum record: ${work.discussionQuestions[0]}`;
  }
  if (ctx.role === "family" && isRecorded(work.lookTogetherPrompt)) {
    return ctx.language === "es"
      ? `Para mirar juntos, el registro sugiere: ${work.lookTogetherPrompt}`
      : `To look together, the museum record suggests: ${work.lookTogetherPrompt}`;
  }
  if (work.observationQuestions[0]) {
    return ctx.language === "es"
      ? `Una pregunta para observar: ${work.observationQuestions[0]}`
      : `A question to think about while looking: ${work.observationQuestions[0]}`;
  }
  return unknown(work, ctx.language);
}

function tellMore(work: Artwork, ctx: RosieContext): string {
  const parts: string[] = [];
  const description = preferredDescription(work, ctx);
  if (description) {
    const limit =
      ctx.role === "student" || ctx.simplified || ctx.goal === "quick-tour"
        ? 3
        : sentences(description).length;
    parts.push(firstSentences(description, Math.max(limit, 1)) || description);
  }

  const fact = work.interestingFacts.find(isRecorded);
  if (fact && ctx.role !== "student") {
    parts.push(
      ctx.language === "es" ? `Un dato del registro: ${fact}` : `A fact from the record: ${fact}`,
    );
  } else if (fact && ctx.role === "student") {
    parts.push(fact);
  }

  if (
    (ctx.role === "teacher" || ctx.goal === "deeper") &&
    isRecorded(work.deeperContext)
  ) {
    parts.push(work.deeperContext);
  }

  if (parts.length === 0) return unknown(work, ctx.language);
  return `${educatorLead(ctx.language)} ${parts.join(" ")}`;
}

function explainWord(work: Artwork, word: string, ctx: RosieContext): string {
  const trimmed = word.trim();
  if (!trimmed) {
    return ctx.language === "es"
      ? "Escribe una palabra y la buscaré en el registro del museo."
      : "Type a word and I will look for it in the museum record.";
  }

  const pattern = wordBoundary(trimmed);
  const matches: string[] = [];

  for (const field of recordFields(work)) {
    if (!pattern.test(field.text)) continue;
    const hits = sentences(field.text).filter((sentence) => pattern.test(sentence));
    if (hits.length > 0) {
      matches.push(...hits);
    } else {
      matches.push(field.text);
    }
  }

  if (matches.length === 0) {
    return ctx.language === "es"
      ? `No tengo la palabra “${trimmed}” en el registro del museo para esta obra. ${sourceNote(work, "es")}`
      : `I don’t have “${trimmed}” in the museum record for this artwork. ${sourceNote(work, "en")}`;
  }

  const quoted = matches.slice(0, 2).join(" ");
  return ctx.language === "es"
    ? `El registro usa “${trimmed}” en este contexto: ${quoted}`
    : `The museum record uses “${trimmed}” in this context: ${quoted}`;
}

function compareWorks(work: Artwork, other: Artwork, ctx: RosieContext): string {
  const lines: string[] = [];
  const describe = (piece: Artwork) => {
    const bits = [workLine(piece)];
    if (isRecorded(piece.medium)) bits.push(piece.medium);
    if (piece.themes.length > 0) bits.push(`themes: ${piece.themes.join(", ")}`);
    return bits.join(" — ");
  };

  lines.push(
    ctx.language === "es"
      ? `Comparo solo lo que está en ambos registros.`
      : `I will compare only what is in both museum records.`,
  );
  lines.push(describe(work));
  lines.push(describe(other));

  const overlap = sharedThemes(work, other);
  if (overlap.length > 0) {
    lines.push(
      ctx.language === "es"
        ? `Temas que aparecen en ambos registros: ${overlap.join(", ")}.`
        : `Themes listed on both records: ${overlap.join(", ")}.`,
    );
  }

  if (isRecorded(work.medium) && isRecorded(other.medium) && work.medium === other.medium) {
    lines.push(
      ctx.language === "es"
        ? `El medio registrado es el mismo: ${work.medium}.`
        : `The recorded medium is the same: ${work.medium}.`,
    );
  }

  return lines.join(" ");
}

function matchFreeText(work: Artwork, text: string, ctx: RosieContext): string {
  const lower = text.toLowerCase();

  if (
    /\b(why\s+is\s+this\s+important|why\s+does\s+it\s+matter|por\s+qu[eé]\s+es\s+importante)\b/.test(
      lower,
    )
  ) {
    return whyImportant(work, ctx);
  }
  if (
    /\b(6th|sixth\s+grade|simple|kid|younger|sexto\s+grado)\b/.test(lower)
  ) {
    return sixthGrade(work, ctx);
  }
  if (/\b(look\s+at\s+next|what\s+next|despu[eé]s)\b/.test(lower)) {
    return lookNext(work, ctx);
  }
  if (/\b(compare|compar)\b/.test(lower)) {
    return ctx.language === "es"
      ? "Elige una segunda obra y compararé solo lo que está en ambos registros del museo."
      : "Choose a second artwork and I will compare only what is in both museum records.";
  }
  if (/\b(question|think\s+about|pregunta)\b/.test(lower)) {
    return thinkQuestion(work, ctx);
  }
  if (/\b(tell\s+me\s+more|cu[eé]ntame\s+m[aá]s|go\s+deeper)\b/.test(lower)) {
    return tellMore(work, ctx);
  }
  if (/\b(mean|explain|explica|significa)\b/.test(lower)) {
    const tokens = tokenize(text).filter(
      (token) => !["mean", "explain", "explica", "significa", "word", "palabra"].includes(token),
    );
    if (tokens[0]) return explainWord(work, tokens[0], ctx);
  }

  if (/\b(who|artist|painted|sculpted|made\s+this|qui[eé]n)\b/.test(lower)) {
    const bits = [work.artist, isRecorded(work.artistDates) ? work.artistDates : ""]
      .filter(Boolean)
      .join(", ");
    if (!isRecorded(bits)) return unknown(work, ctx.language);
    return `${educatorLead(ctx.language)} ${bits}.`;
  }
  if (/\b(when|date|year|old|cu[aá]ndo|fecha|a[nñ]o)\b/.test(lower)) {
    if (!isRecorded(work.date)) return unknown(work, ctx.language);
    return `${educatorLead(ctx.language)} ${work.date}.`;
  }
  if (/\b(medium|material|made\s+of|paint|oil|bronze|wood|medio|material)\b/.test(lower)) {
    if (!isRecorded(work.medium)) return unknown(work, ctx.language);
    return `${educatorLead(ctx.language)} ${work.medium}.`;
  }
  if (/\b(size|dimension|inches|cm|large|small|medida)\b/.test(lower)) {
    if (!isRecorded(work.dimensions)) return unknown(work, ctx.language);
    return `${educatorLead(ctx.language)} ${work.dimensions}.`;
  }
  if (/\b(on\s+view|gallery|here|en\s+sala)\b/.test(lower)) {
    const status =
      work.onView === true
        ? ctx.language === "es"
          ? "En sala, según el registro."
          : "On view, according to the museum record."
        : work.onView === false
          ? ctx.language === "es"
            ? "No está en sala, según el registro."
            : "Not currently on view, according to the museum record."
          : ctx.language === "es"
            ? "El registro no indica si está en sala."
            : "On-view status is unavailable in the museum record.";
    return status;
  }
  if (/\b(fact|interesting|dato)\b/.test(lower)) {
    const fact = work.interestingFacts.find(isRecorded);
    if (!fact) return unknown(work, ctx.language);
    return `${educatorLead(ctx.language)} ${fact}`;
  }
  if (/\b(theme|about|tema)\b/.test(lower) && work.themes.length > 0) {
    return `${educatorLead(ctx.language)} ${work.themes.join(", ")}.`;
  }
  if (/\b(important|matter|importa)\b/.test(lower)) {
    return whyImportant(work, ctx);
  }

  const queryTokens = tokenize(text);
  if (queryTokens.length === 0) return unknown(work, ctx.language);

  let best: { text: string; score: number } | undefined;
  for (const field of recordFields(work)) {
    const haystack = new Set(tokenize(field.text));
    const score = queryTokens.filter((token) => haystack.has(token)).length;
    if (score > 0 && (!best || score > best.score)) {
      best = { text: field.text, score };
    }
  }

  if (!best) return unknown(work, ctx.language);

  const excerpt =
    ctx.role === "student" || ctx.simplified
      ? firstSentences(best.text, 2) || best.text
      : best.text;
  return `${educatorLead(ctx.language)} ${excerpt}`;
}

export function askRosie(
  work: Artwork,
  input: RosieInput,
  ctx: RosieContext,
): RosieTurn {
  let prompt = "";
  let reply = "";

  switch (input.kind) {
    case "chip":
      prompt = (ctx.language === "es"
        ? ROSIE_CHIPS.find((chip) => chip.id === input.chip)?.labelEs
        : ROSIE_CHIPS.find((chip) => chip.id === input.chip)?.label) ?? input.chip;
      if (input.chip === "why-important") reply = whyImportant(work, ctx);
      else if (input.chip === "sixth-grade") reply = sixthGrade(work, ctx);
      else if (input.chip === "look-next") reply = lookNext(work, ctx);
      else if (input.chip === "compare") {
        reply =
          ctx.language === "es"
            ? "Elige una segunda obra. Compararé solo título, artista, fecha, medio y temas que aparecen en ambos registros."
            : "Choose a second artwork. I will compare only title, artist, date, medium, and themes that appear in both museum records.";
      } else if (input.chip === "think-question") reply = thinkQuestion(work, ctx);
      else if (input.chip === "explain-word") {
        reply =
          ctx.language === "es"
            ? "Escribe una palabra. Si aparece en el registro, te mostraré la frase. Si no, te lo diré con claridad."
            : "Type a word. If it appears in the museum record, I will show the sentence. If not, I will say so.";
      } else reply = tellMore(work, ctx);
      break;
    case "explain-word":
      prompt =
        ctx.language === "es"
          ? `Explica esta palabra: ${input.word}`
          : `Explain this word: ${input.word}`;
      reply = explainWord(work, input.word, ctx);
      break;
    case "compare":
      prompt =
        ctx.language === "es"
          ? `Compara con ${input.other.title}`
          : `Compare with ${input.other.title}`;
      reply = compareWorks(work, input.other, ctx);
      break;
    case "free-text":
      prompt = input.text.trim();
      reply = matchFreeText(work, input.text, ctx);
      break;
    default:
      prompt = "";
      reply = unknown(work, ctx.language);
  }

  return {
    prompt,
    reply,
    sourceUrl: work.sourceUrl,
    grounded: true,
  };
}

export function chipLabel(id: RosieChipId, language: "en" | "es"): string {
  const chip = ROSIE_CHIPS.find((item) => item.id === id);
  if (!chip) return id;
  return language === "es" ? chip.labelEs : chip.label;
}
