/**
 * NLP ENGINE — Pure JavaScript Implementation
 * Techniques: Tokenization, Stop-word removal, Stemming,
 *             TF-IDF Vectorization, Cosine Similarity
 *
 * Equivalent to Python NLTK pipeline:
 *   nltk.tokenize → nltk.corpus.stopwords → PorterStemmer → TfidfVectorizer → cosine_similarity
 */

// ─────────────────────────────────────────────────────────────
// 1. STOP WORDS (English) — same as NLTK's stopwords.words('english')
// ─────────────────────────────────────────────────────────────
const STOP_WORDS = new Set([
  'a','an','the','and','or','but','in','on','at','to','for','of','with',
  'by','from','is','are','was','were','be','been','being','have','has',
  'had','do','does','did','will','would','could','should','may','might',
  'shall','can','need','dare','ought','used','i','me','my','we','our',
  'you','your','he','him','his','she','her','they','them','their','it',
  'its','this','that','these','those','what','which','who','how','when',
  'where','why','all','any','both','each','few','more','most','other',
  'some','such','no','nor','not','only','same','so','than','too','very',
  'just','about','above','after','again','also','as','because','before',
  'between','during','here','if','into','now','over','then','there',
  'under','until','up','while','much','many','like','well','get','got',
  'make','know','want','yes','please','hello','hi','hey','thanks','thank',
  'help','tell','me','us','give','find','show','let','look','go',
]);

// ─────────────────────────────────────────────────────────────
// 2. TOKENIZATION — split text into word tokens
// ─────────────────────────────────────────────────────────────
function tokenize(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')   // remove punctuation
    .split(/\s+/)                    // split on whitespace
    .filter(t => t.length > 1);     // remove single chars
}

// ─────────────────────────────────────────────────────────────
// 3. SIMPLE STEMMER — Porter-like suffix stripping
//    (Equivalent to NLTK PorterStemmer)
// ─────────────────────────────────────────────────────────────
function stem(word) {
  // Order matters — apply longest suffixes first
  const rules = [
    [/ational$/,  'ate'],
    [/tional$/,   'tion'],
    [/enci$/,     'ence'],
    [/anci$/,     'ance'],
    [/izer$/,     'ize'],
    [/ising$/,    'ise'],
    [/izing$/,    'ize'],
    [/ising$/,    'ize'],
    [/ational$/,  'ate'],
    [/fulness$/,  'ful'],
    [/ousness$/,  'ous'],
    [/iveness$/,  'ive'],
    [/ization$/,  'ize'],
    [/isation$/,  'ize'],
    [/ational$/,  'ate'],
    [/nesses$/,   ''],
    [/ments$/,    ''],
    [/ement$/,    ''],
    [/ments$/,    'ment'],
    [/ings$/,     ''],
    [/ing$/,      ''],
    [/tion$/,     'te'],
    [/ions$/,     'ion'],
    [/ies$/,      'y'],
    [/ness$/,     ''],
    [/ment$/,     ''],
    [/ful$/,      ''],
    [/ous$/,      ''],
    [/ive$/,      ''],
    [/ers$/,      'er'],
    [/ies$/,      'ie'],
    [/ses$/,      's'],
    [/es$/,       ''],
    [/ed$/,       ''],
    [/ly$/,       ''],
    [/s$/,        ''],
  ];

  let w = word;
  for (const [pattern, replacement] of rules) {
    if (w.length > 4 && pattern.test(w)) {
      w = w.replace(pattern, replacement);
      break;
    }
  }
  return w;
}

// ─────────────────────────────────────────────────────────────
// 4. PREPROCESS — full NLP pipeline per text
//    tokenize → lowercase → remove stop words → stem
// ─────────────────────────────────────────────────────────────
export function preprocess(text) {
  return tokenize(text)
    .filter(token => !STOP_WORDS.has(token))
    .map(token => stem(token))
    .filter(token => token.length > 1);
}

// ─────────────────────────────────────────────────────────────
// 5. TF-IDF VECTORIZER
//    TF  = (count of term in doc) / (total terms in doc)
//    IDF = log(total docs / docs containing term)
//    TF-IDF = TF × IDF
// ─────────────────────────────────────────────────────────────
function computeTFIDF(corpus) {
  const N = corpus.length;

  // Build vocabulary
  const vocab = new Set();
  corpus.forEach(doc => doc.forEach(t => vocab.add(t)));
  const terms = Array.from(vocab);

  // Document Frequency (DF) — how many docs contain each term
  const df = {};
  terms.forEach(term => {
    df[term] = corpus.filter(doc => doc.includes(term)).length;
  });

  // IDF with smoothing to avoid divide-by-zero
  const idf = {};
  terms.forEach(term => {
    idf[term] = Math.log((N + 1) / (df[term] + 1)) + 1;
  });

  // Build TF-IDF vector for each document
  const vectors = corpus.map(doc => {
    const tf = {};
    doc.forEach(t => { tf[t] = (tf[t] || 0) + 1; });
    const len = doc.length || 1;
    const vec = {};
    terms.forEach(term => {
      const termFreq = (tf[term] || 0) / len;
      vec[term] = termFreq * idf[term];
    });
    return vec;
  });

  return { vectors, idf, terms };
}

// ─────────────────────────────────────────────────────────────
// 6. COSINE SIMILARITY
//    sim(A,B) = (A · B) / (|A| × |B|)
// ─────────────────────────────────────────────────────────────
function cosineSimilarity(vecA, vecB, terms) {
  let dot = 0, magA = 0, magB = 0;
  terms.forEach(term => {
    const a = vecA[term] || 0;
    const b = vecB[term] || 0;
    dot  += a * b;
    magA += a * a;
    magB += b * b;
  });
  const denom = Math.sqrt(magA) * Math.sqrt(magB);
  return denom === 0 ? 0 : dot / denom;
}

// ─────────────────────────────────────────────────────────────
// 7. KEYWORD BONUS — boost score if key words from query appear
//    directly in the FAQ question (exact matching supplement)
// ─────────────────────────────────────────────────────────────
function keywordBonus(queryTokens, faqQuestion) {
  const faqTokens = new Set(preprocess(faqQuestion));
  const matches = queryTokens.filter(t => faqTokens.has(t)).length;
  return matches / Math.max(queryTokens.length, 1) * 0.3;
}

// ─────────────────────────────────────────────────────────────
// 8. CHATBOT ENGINE CLASS
//    Build index once, then query fast
// ─────────────────────────────────────────────────────────────
export class ChatbotEngine {
  constructor(faqs) {
    this.faqs = faqs;
    this.threshold = 0.08; // minimum similarity score to return a match

    // Pre-process all FAQ questions into token arrays
    this.processedQuestions = faqs.map(faq =>
      preprocess(faq.question + ' ' + faq.answer.substring(0, 100))
    );

    // Build TF-IDF index from FAQ questions
    const { vectors, idf, terms } = computeTFIDF(this.processedQuestions);
    this.faqVectors = vectors;
    this.idf        = idf;
    this.terms      = terms;
  }

  /**
   * Query the chatbot with a user question
   * Returns: { faq, score, confidence } or null if no match found
   */
  query(userQuestion) {
    // Pre-process user question
    const queryTokens = preprocess(userQuestion);

    if (queryTokens.length === 0) return null;

    // Build TF vector for query
    const tf = {};
    queryTokens.forEach(t => { tf[t] = (tf[t] || 0) + 1; });
    const len = queryTokens.length;
    const queryVec = {};
    this.terms.forEach(term => {
      const termFreq = (tf[term] || 0) / len;
      queryVec[term] = termFreq * (this.idf[term] || 0);
    });

    // Score each FAQ
    const scores = this.faqs.map((faq, i) => {
      const cosine = cosineSimilarity(queryVec, this.faqVectors[i], this.terms);
      const bonus  = keywordBonus(queryTokens, faq.question);
      return { faq, score: cosine + bonus };
    });

    // Sort by score descending
    scores.sort((a, b) => b.score - a.score);
    const best = scores[0];

    if (best.score < this.threshold) return null;

    // Confidence level
    const confidence =
      best.score > 0.5 ? 'high' :
      best.score > 0.25 ? 'medium' : 'low';

    return { faq: best.faq, score: best.score, confidence };
  }
}
