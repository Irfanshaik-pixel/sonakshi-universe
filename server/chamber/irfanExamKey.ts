/**
 * CONFIDENTIAL — SERVER-SIDE ONLY!
 *
 * THE IRFAN TRIALS — Complete 100-Question Examination Bank
 * Source of truth: /public/assets/aistudio/Paste_December_27__2026_-_12_37AM_e2f2462a
 *
 * SECURITY BOUNDARY:
 *   - This module lives exclusively in `server/chamber/`.
 *   - NEVER import this module from `src/` or `shared/`.
 *   - NEVER serialize `referenceAnswer`, `fullCredit`, or `partialCredit` in any API response.
 *   - Only `getPublicChapterQuestions()` may be returned to the browser.
 */

export type IrfanChapterNumber = 1 | 2 | 3 | 4 | 5;

export interface IrfanChapterMeta {
  chapterNumber: IrfanChapterNumber;
  levelNumber: IrfanChapterNumber;
  roman: 'I' | 'II' | 'III' | 'IV' | 'V';
  code: 'IV-01' | 'IV-02' | 'IV-03' | 'IV-04' | 'IV-05';
  title: string;
  subtitle: string;
  questionCount: 20;
  totalMarks: 20;
  firstQuestionId: number;
  lastQuestionId: number;
}

export interface IrfanExamQuestionRecord {
  id: number;
  chapterNumber: IrfanChapterNumber;
  prompt: string;
  referenceAnswer: string;
  fullCredit: string;
  partialCredit: string | null;
  allowsPartialCredit: boolean;
}

export interface PublicIrfanExamQuestion {
  id: number;
  prompt: string;
}

export interface PublicIrfanChapterPayload {
  chapterNumber: IrfanChapterNumber;
  roman: 'I' | 'II' | 'III' | 'IV' | 'V';
  code: 'IV-01' | 'IV-02' | 'IV-03' | 'IV-04' | 'IV-05';
  title: string;
  subtitle: string;
  questionCount: 20;
  questions: PublicIrfanExamQuestion[];
}

export const IRFAN_EXAM_FINAL_GRADING_RULES = `Each question is worth one mark.

- 1.0: Demonstrates the intended understanding.
- 0.5: Demonstrates meaningful but incomplete understanding.
- 0.0: Incorrect, irrelevant, contradictory or unsupported.

A response may use different vocabulary, sentence structure, examples or phrasing. Evaluate meaning rather than exact wording.

Do not penalise spelling or grammar unless the response is impossible to understand.

Do not award credit merely because an answer contains a keyword from the reference answer.

For questions with multiple required elements, allocate partial credit according to the elements actually understood.

Do not infer answers to ambiguous questions. The rubric must preserve the source's uncertainty.

Passing score: 100/100 only.`;

export const IRFAN_EXAM_CHAPTERS: readonly IrfanChapterMeta[] = [
  {
    chapterNumber: 1,
    levelNumber: 1,
    roman: 'I',
    code: 'IV-01',
    title: 'The Past',
    subtitle: 'Chapter I · 20 questions · 20 marks',
    questionCount: 20,
    totalMarks: 20,
    firstQuestionId: 1,
    lastQuestionId: 20,
  },
  {
    chapterNumber: 2,
    levelNumber: 2,
    roman: 'II',
    code: 'IV-02',
    title: 'The Making',
    subtitle: 'Chapter II · 20 questions · 20 marks',
    questionCount: 20,
    totalMarks: 20,
    firstQuestionId: 21,
    lastQuestionId: 40,
  },
  {
    chapterNumber: 3,
    levelNumber: 3,
    roman: 'III',
    code: 'IV-03',
    title: 'The Person',
    subtitle: 'Chapter III · 20 questions · 20 marks',
    questionCount: 20,
    totalMarks: 20,
    firstQuestionId: 41,
    lastQuestionId: 60,
  },
  {
    chapterNumber: 4,
    levelNumber: 4,
    roman: 'IV',
    code: 'IV-04',
    title: 'The Ambition',
    subtitle: 'Chapter IV · 20 questions · 20 marks',
    questionCount: 20,
    totalMarks: 20,
    firstQuestionId: 61,
    lastQuestionId: 80,
  },
  {
    chapterNumber: 5,
    levelNumber: 5,
    roman: 'V',
    code: 'IV-05',
    title: 'The Future',
    subtitle: 'Chapter V · 20 questions · 20 marks',
    questionCount: 20,
    totalMarks: 20,
    firstQuestionId: 81,
    lastQuestionId: 100,
  },
] as const;

export const IRFAN_EXAM_QUESTION_BANK: readonly IrfanExamQuestionRecord[] = [
  // CHAPTER I — THE PAST (Q1–Q20)
  {
    id: 1,
    chapterNumber: 1,
    prompt: "What is one of Irfan's earliest childhood memories, and who was present with him?",
    referenceAnswer: 'Playing with friends at a park while his grandmother was there with him.',
    fullCredit: 'Mentions the park, playing with friends and grandmother.',
    partialCredit: 'Mentions the park or grandmother but misses the other detail.',
    allowsPartialCredit: true,
  },
  {
    id: 2,
    chapterNumber: 1,
    prompt: 'What two characteristics made Irfan difficult to manage as a young child?',
    referenceAnswer: 'He was stubborn about going to school and very naughty.',
    fullCredit: 'Both stubbornness about school and naughty behaviour.',
    partialCredit: 'Either characteristic.',
    allowsPartialCredit: true,
  },
  {
    id: 3,
    chapterNumber: 1,
    prompt: "What human behaviour has strongly influenced Irfan's view of people?",
    referenceAnswer: 'Human greed.',
    fullCredit: 'Recognises greed as the behaviour.',
    partialCredit: 'Discusses selfishness or excessive desire in a clearly equivalent sense.',
    allowsPartialCredit: true,
  },
  {
    id: 4,
    chapterNumber: 1,
    prompt: 'What did pressure and stress teach Irfan about dealing with information and other people?',
    referenceAnswer: 'He learned to conceal information to maintain an advantage over others.',
    fullCredit: 'Both concealment of information and maintaining an advantage.',
    partialCredit: 'Identifies strategic withholding of information but misses the reason.',
    allowsPartialCredit: true,
  },
  {
    id: 5,
    chapterNumber: 1,
    prompt: 'What childhood possession did Irfan wish he could have?',
    referenceAnswer: 'A PlayStation.',
    fullCredit: 'PlayStation or equivalent gaming console if clearly referring to his wish.',
    partialCredit: null,
    allowsPartialCredit: false,
  },
  {
    id: 6,
    chapterNumber: 1,
    prompt: 'What two forms of influence did Irfan become particularly conscious of?',
    referenceAnswer: 'The power of money and the power that comes with it.',
    fullCredit: 'Money and power.',
    partialCredit: 'Either one, with an explanation of influence.',
    allowsPartialCredit: true,
  },
  {
    id: 7,
    chapterNumber: 1,
    prompt: 'What childhood incident taught Irfan that small moments of happiness could come with consequences?',
    referenceAnswer:
      'He bunked school to play in a park, his father caught him and beat him. He learned not to get into trouble or get beaten for small happiness.',
    fullCredit: 'The school-bunking incident, being caught by his father and the lesson.',
    partialCredit: 'The incident or lesson without the complete story.',
    allowsPartialCredit: true,
  },
  {
    id: 8,
    chapterNumber: 1,
    prompt: 'During which period did Irfan feel he could experience the joy of being a child again?',
    referenceAnswer: 'During lockdown.',
    fullCredit: 'Lockdown.',
    partialCredit: null,
    allowsPartialCredit: false,
  },
  {
    id: 9,
    chapterNumber: 1,
    prompt: 'What does Irfan miss most about childhood?',
    referenceAnswer: 'The joy of being a kid again and simply playing.',
    fullCredit: 'Both carefree childhood and playing.',
    partialCredit: 'Either idea.',
    allowsPartialCredit: true,
  },
  {
    id: 10,
    chapterNumber: 1,
    prompt: 'What negative impression does Irfan think people may form about him?',
    referenceAnswer: 'That he is rude and has an attitude.',
    fullCredit: 'Both traits.',
    partialCredit: 'Either trait.',
    allowsPartialCredit: true,
  },
  {
    id: 11,
    chapterNumber: 1,
    prompt: 'How did Irfan personally experience the responsibility of being a student leader?',
    referenceAnswer: 'He did not expect anything from it; it felt like a responsibility.',
    fullCredit: 'Responsibility rather than personal reward or expectation.',
    partialCredit: 'Identifies responsibility but misses the absence of expectations.',
    allowsPartialCredit: true,
  },
  {
    id: 12,
    chapterNumber: 1,
    prompt: 'What public-speaking ability did Irfan consider an important personal achievement?',
    referenceAnswer: 'Being able to speak in front of 100 children.',
    fullCredit: 'Speaking confidently in front of approximately 100 children.',
    partialCredit: 'Public speaking without the scale.',
    allowsPartialCredit: true,
  },
  {
    id: 13,
    chapterNumber: 1,
    prompt: 'Who was the intermediate friend Irfan described as consistently standing by him?',
    referenceAnswer: 'Chandu.',
    fullCredit: 'Chandu.',
    partialCredit: null,
    allowsPartialCredit: false,
  },
  {
    id: 14,
    chapterNumber: 1,
    prompt: 'Did Irfan identify a particular childhood or school experience as teaching him that nobody could be trusted?',
    referenceAnswer: 'No. His answer to the question about a specific formative trust experience was simply "no."',
    fullCredit: 'Recognises that he did not identify such an experience.',
    partialCredit: null,
    allowsPartialCredit: false,
  },
  {
    id: 15,
    chapterNumber: 1,
    prompt: 'What happened when Irfan trusted someone with everything about himself?',
    referenceAnswer: 'That person shared his private information with others behind his back.',
    fullCredit: 'Explains that someone he trusted disclosed his private information.',
    partialCredit: 'Identifies betrayal or gossip but not the personal disclosure.',
    allowsPartialCredit: true,
  },
  {
    id: 16,
    chapterNumber: 1,
    prompt: 'Why does Irfan believe he should aim higher rather than remain satisfied with what he has done?',
    referenceAnswer: 'He has executed what he wanted to do and therefore wants to pursue bigger goals.',
    fullCredit: 'Connects execution of previous goals with raising ambitions.',
    partialCredit: 'Says he wants bigger goals but misses the reason.',
    allowsPartialCredit: true,
  },
  {
    id: 17,
    chapterNumber: 1,
    prompt: 'What practical business skill does Irfan consider one of his important lessons?',
    referenceAnswer: 'Learning how to sell anything.',
    fullCredit: 'Sales and the ability to sell.',
    partialCredit: 'General marketing without the sales aspect.',
    allowsPartialCredit: true,
  },
  {
    id: 18,
    chapterNumber: 1,
    prompt: 'Which personal loss did Irfan identify as a major turning point?',
    referenceAnswer: 'Losing the love of his life.',
    fullCredit: 'Losing someone he deeply loved.',
    partialCredit: 'A major emotional or relationship loss, without identifying its significance.',
    allowsPartialCredit: true,
  },
  {
    id: 19,
    chapterNumber: 1,
    prompt: 'What does Irfan consider one of his strongest abilities when facing difficult deadlines?',
    referenceAnswer: 'Building or executing something under pressure at the last moment.',
    fullCredit: 'Creating or delivering something under last-minute pressure.',
    partialCredit: 'Working well under pressure without the last-minute aspect.',
    allowsPartialCredit: true,
  },
  {
    id: 20,
    chapterNumber: 1,
    prompt: 'What deeply personal moment from his life would Irfan like to witness if he could?',
    referenceAnswer: 'The day of his birth, particularly to see what his parents felt when he was born.',
    fullCredit: "Wants to witness his birth and understand his parents' emotions.",
    partialCredit: "Wants to witness his birth but misses the parents' perspective.",
    allowsPartialCredit: true,
  },

  // CHAPTER II — THE MAKING (Q21–Q40)
  {
    id: 21,
    chapterNumber: 2,
    prompt: 'Why did Irfan choose NIOS instead of continuing through the state-board route?',
    referenceAnswer:
      'He did not really have a choice; he said he chose state boards rather than NIOS because he lacked an alternative. His wording is ambiguous, so the examination must not assume a more specific reason.',
    fullCredit: 'Recognises that circumstances limited his choice.',
    partialCredit: 'Says the decision was based on available options.',
    allowsPartialCredit: true,
  },
  {
    id: 22,
    chapterNumber: 2,
    prompt: 'What was the central activity or responsibility that Irfan identified when asked about a major part of his life at that stage?',
    referenceAnswer: 'Studying.',
    fullCredit: 'Studying or education.',
    partialCredit: null,
    allowsPartialCredit: false,
  },
  {
    id: 23,
    chapterNumber: 2,
    prompt: 'How did Irfan evaluate his educational decision at the time?',
    referenceAnswer: 'He considered it the best option available at that point.',
    fullCredit: 'Best available option given the circumstances.',
    partialCredit: 'Identifies that it was a practical decision.',
    allowsPartialCredit: true,
  },
  {
    id: 24,
    chapterNumber: 2,
    prompt: 'Why did Irfan choose Business Analytics as his academic direction?',
    referenceAnswer: 'It combines technology with traditional business aspects.',
    fullCredit: 'Both technology and traditional business.',
    partialCredit: 'Either aspect with a clear connection to the course.',
    allowsPartialCredit: true,
  },
  {
    id: 25,
    chapterNumber: 2,
    prompt: 'What did moving into a more independent environment give Irfan that he particularly valued?',
    referenceAnswer: 'Freedom to think and behave as he liked without being judged.',
    fullCredit: 'Freedom and absence of judgment.',
    partialCredit: 'Freedom or independence alone.',
    allowsPartialCredit: true,
  },
  {
    id: 26,
    chapterNumber: 2,
    prompt: 'What does Irfan identify as an area where he needs to improve his personal development?',
    referenceAnswer: 'Social connections.',
    fullCredit: 'Building or improving social connections.',
    partialCredit: 'General networking or social skills.',
    allowsPartialCredit: true,
  },
  {
    id: 27,
    chapterNumber: 2,
    prompt: 'What recurring academic habit does Irfan admit holds him back?',
    referenceAnswer: 'Delaying studying and procrastinating.',
    fullCredit: 'Procrastination or delaying study.',
    partialCredit: 'General time-management difficulty.',
    allowsPartialCredit: true,
  },
  {
    id: 28,
    chapterNumber: 2,
    prompt: 'Which subject did Irfan identify as particularly challenging?',
    referenceAnswer: 'Financial Accounting.',
    fullCredit: 'Financial Accounting.',
    partialCredit: null,
    allowsPartialCredit: false,
  },
  {
    id: 29,
    chapterNumber: 2,
    prompt: 'What distinction does Irfan make between his ability to perform in theory and practical examinations?',
    referenceAnswer: 'He can do well in theory at the last moment, but practical examinations are difficult for him.',
    fullCredit: 'Both the theory strength and practical difficulty.',
    partialCredit: 'Identifies either side.',
    allowsPartialCredit: true,
  },
  {
    id: 30,
    chapterNumber: 2,
    prompt: 'What gave Irfan confidence that he would win the class representative election?',
    referenceAnswer: 'Everyone wanted him to be the CR, and before going into the election he already knew he would win.',
    fullCredit: "His classmates' support and his own confidence.",
    partialCredit: 'Either reason.',
    allowsPartialCredit: true,
  },
  {
    id: 31,
    chapterNumber: 2,
    prompt: 'What personal cost does Irfan associate with taking responsibility?',
    referenceAnswer: 'Sacrificing time and personal space.',
    fullCredit: 'Both time and personal space.',
    partialCredit: 'Either one.',
    allowsPartialCredit: true,
  },
  {
    id: 32,
    chapterNumber: 2,
    prompt: 'What initiative did Irfan take for the REVA BBA student community?',
    referenceAnswer: 'He created an Instagram account for BBA.',
    fullCredit: 'Starting the BBA Instagram account.',
    partialCredit: 'Identifies a social-media initiative for the BBA community.',
    allowsPartialCredit: true,
  },
  {
    id: 33,
    chapterNumber: 2,
    prompt: 'Why did Irfan sometimes avoid pursuing a business opportunity even when he wanted to?',
    referenceAnswer: 'He did not have the budget.',
    fullCredit: 'Insufficient budget or capital.',
    partialCredit: 'Financial limitations.',
    allowsPartialCredit: true,
  },
  {
    id: 34,
    chapterNumber: 2,
    prompt: 'What mistake did Irfan identify in his camera-rental business approach?',
    referenceAnswer: 'Buying multiple pieces of rental equipment before properly analysing demand.',
    fullCredit: 'Purchasing too much equipment before demand analysis.',
    partialCredit: 'Identifies overspending or poor market research.',
    allowsPartialCredit: true,
  },
  {
    id: 35,
    chapterNumber: 2,
    prompt: 'What technical skill does Irfan want to master?',
    referenceAnswer: 'Developing software and websites.',
    fullCredit: 'Software and website development.',
    partialCredit: 'Either one.',
    allowsPartialCredit: true,
  },
  {
    id: 36,
    chapterNumber: 2,
    prompt: 'What personal belief changed after Irfan experienced losing someone he loved?',
    referenceAnswer: 'He came to believe that he could find love again in other people.',
    fullCredit: 'Belief that love is possible again.',
    partialCredit: 'Recognises hope of loving again.',
    allowsPartialCredit: true,
  },
  {
    id: 37,
    chapterNumber: 2,
    prompt: 'What kind of disappointment did Irfan experience after working hard for a competition?',
    referenceAnswer: 'He worked extremely hard for a competition, but it never started.',
    fullCredit: 'His effort was wasted because the competition did not happen.',
    partialCredit: 'Identifies the cancelled or unrealised competition.',
    allowsPartialCredit: true,
  },
  {
    id: 38,
    chapterNumber: 2,
    prompt: 'Which investment opportunity does Irfan regret missing?',
    referenceAnswer: 'Buying Zomato shares when its IPO was released.',
    fullCredit: 'Missing the Zomato IPO investment.',
    partialCredit: 'Missing an IPO investment but not identifying Zomato.',
    allowsPartialCredit: true,
  },
  {
    id: 39,
    chapterNumber: 2,
    prompt: 'What does Irfan identify as a financial decision involving too much concentration of risk?',
    referenceAnswer: 'Pooling all his money into the cosmetics product business.',
    fullCredit: 'Putting all available money into one cosmetics business.',
    partialCredit: 'Identifies concentrating too much money in one business.',
    allowsPartialCredit: true,
  },
  {
    id: 40,
    chapterNumber: 2,
    prompt: 'What major step does Irfan identify as something he has already taken despite the risks?',
    referenceAnswer: 'Starting a business.',
    fullCredit: 'Starting a business or becoming an entrepreneur.',
    partialCredit: null,
    allowsPartialCredit: false,
  },

  // CHAPTER III — THE PERSON (Q41–Q60)
  {
    id: 41,
    chapterNumber: 3,
    prompt: 'Which three qualities does Irfan use to describe his personality?',
    referenceAnswer: 'Goal-oriented, passionate and observant.',
    fullCredit: 'All three.',
    partialCredit: 'Any two.',
    allowsPartialCredit: true,
  },
  {
    id: 42,
    chapterNumber: 3,
    prompt: 'What weakness does Irfan openly acknowledge?',
    referenceAnswer: 'Procrastination and delaying tasks.',
    fullCredit: 'Procrastination or putting things off.',
    partialCredit: 'General difficulty with discipline.',
    allowsPartialCredit: true,
  },
  {
    id: 43,
    chapterNumber: 3,
    prompt: 'What behaviour from another person is most likely to make Irfan feel deeply hurt?',
    referenceAnswer: 'Disrespect and a lack of care for his feelings.',
    fullCredit: 'Both disrespect and disregard for his feelings.',
    partialCredit: 'Either one.',
    allowsPartialCredit: true,
  },
  {
    id: 44,
    chapterNumber: 3,
    prompt: 'What kind of environment helps Irfan open up about something painful?',
    referenceAnswer: 'Someone who lets him speak slowly and does not force him to reveal everything.',
    fullCredit: 'Patience and not pressuring him.',
    partialCredit: 'Either element.',
    allowsPartialCredit: true,
  },
  {
    id: 45,
    chapterNumber: 3,
    prompt: 'What does Irfan often struggle to express openly?',
    referenceAnswer: 'His feelings.',
    fullCredit: 'His emotions or feelings.',
    partialCredit: null,
    allowsPartialCredit: false,
  },
  {
    id: 46,
    chapterNumber: 3,
    prompt: 'How does Irfan typically respond when he is upset with someone?',
    referenceAnswer: 'He becomes quiet and distant.',
    fullCredit: 'Both silence and distance.',
    partialCredit: 'Either one.',
    allowsPartialCredit: true,
  },
  {
    id: 47,
    chapterNumber: 3,
    prompt: 'What does a genuine apology need to look like before Irfan accepts it?',
    referenceAnswer:
      'It must be heartfelt and genuine. He may need the person to ask three or four times before he accepts the apology.',
    fullCredit: 'Sincerity and repeated effort to apologise.',
    partialCredit: 'Sincerity alone or repeated apologies alone.',
    allowsPartialCredit: true,
  },
  {
    id: 48,
    chapterNumber: 3,
    prompt: 'Explain the difference Irfan makes between loving someone and being understood by someone.',
    referenceAnswer:
      'Loving someone means understanding them in every aspect and respecting their decisions. Being understood means someone understands him without constantly questioning him.',
    fullCredit: 'Both sides of the distinction.',
    partialCredit: 'Explains one side accurately.',
    allowsPartialCredit: true,
  },
  {
    id: 49,
    chapterNumber: 3,
    prompt: 'What makes Irfan feel that someone genuinely values his presence?',
    referenceAnswer: 'They listen to him and do not ignore what he says.',
    fullCredit: 'Being heard and not ignored.',
    partialCredit: 'Active listening alone.',
    allowsPartialCredit: true,
  },
  {
    id: 50,
    chapterNumber: 3,
    prompt: 'What is a major boundary Irfan expects people to respect?',
    referenceAnswer: 'Respect. Disrespect is particularly unacceptable to him.',
    fullCredit: 'Respect and avoiding disrespect.',
    partialCredit: 'General consideration for feelings.',
    allowsPartialCredit: true,
  },
  {
    id: 51,
    chapterNumber: 3,
    prompt: "What thought frequently occupies Irfan's mind?",
    referenceAnswer: 'How to earn more money.',
    fullCredit: 'Increasing his income or earning more money.',
    partialCredit: 'Financial success without the earning aspect.',
    allowsPartialCredit: true,
  },
  {
    id: 52,
    chapterNumber: 3,
    prompt: 'Which three broad topics does Irfan say he likes thinking and talking about?',
    referenceAnswer: 'Life, success and travel.',
    fullCredit: 'All three.',
    partialCredit: 'Any two.',
    allowsPartialCredit: true,
  },
  {
    id: 53,
    chapterNumber: 3,
    prompt: 'Who does Irfan particularly enjoy talking to?',
    referenceAnswer: 'Someone he likes.',
    fullCredit: 'A person he is interested in or likes.',
    partialCredit: null,
    allowsPartialCredit: false,
  },
  {
    id: 54,
    chapterNumber: 3,
    prompt: 'What does Irfan identify as something he does frequently?',
    referenceAnswer: 'Talking to himself.',
    fullCredit: 'Talking to himself or internal self-conversation.',
    partialCredit: null,
    allowsPartialCredit: false,
  },
  {
    id: 55,
    chapterNumber: 3,
    prompt: 'What is distinctive about the way Irfan thinks about situations?',
    referenceAnswer: 'He considers many possible scenarios before they happen.',
    fullCredit: 'Thinking through multiple possible outcomes in advance.',
    partialCredit: 'Overthinking or planning ahead.',
    allowsPartialCredit: true,
  },
  {
    id: 56,
    chapterNumber: 3,
    prompt: 'Whose well-being does Irfan say he prioritises?',
    referenceAnswer: 'His own well-being.',
    fullCredit: 'Himself and his well-being.',
    partialCredit: 'Personal needs or self-care.',
    allowsPartialCredit: true,
  },
  {
    id: 57,
    chapterNumber: 3,
    prompt: 'What does loyalty mean to Irfan when disagreements occur?',
    referenceAnswer: 'Staying beside someone even when conflicts arise.',
    fullCredit: 'Remaining supportive despite disagreements.',
    partialCredit: 'Not abandoning someone during difficult times.',
    allowsPartialCredit: true,
  },
  {
    id: 58,
    chapterNumber: 3,
    prompt: 'What does Irfan believe can happen to a relationship if people do not make the right decisions?',
    referenceAnswer: 'It can break at any moment if the people involved do not make the right decisions and sacrifices.',
    fullCredit: 'Relationships require careful decisions and sacrifices to survive.',
    partialCredit: 'Recognises that relationships can break without effort.',
    allowsPartialCredit: true,
  },
  {
    id: 59,
    chapterNumber: 3,
    prompt: "How does Irfan's public personality differ from his private personality?",
    referenceAnswer: 'In public he is calm and composed. In private he is naughty and speaks openly.',
    fullCredit: 'Both sides of the contrast.',
    partialCredit: 'Either side.',
    allowsPartialCredit: true,
  },
  {
    id: 60,
    chapterNumber: 3,
    prompt: 'What promise does Irfan associate with giving someone his trust?',
    referenceAnswer: 'He will remain loyal in every situation once he starts trusting someone.',
    fullCredit: 'Loyalty after trust is established.',
    partialCredit: 'Identifies loyalty but not the condition of trust.',
    allowsPartialCredit: true,
  },

  // CHAPTER IV — THE AMBITION (Q61–Q80)
  {
    id: 61,
    chapterNumber: 4,
    prompt: "What is the central resource that motivates many of Irfan's business decisions?",
    referenceAnswer: 'Money.',
    fullCredit: 'Money or capital.',
    partialCredit: 'Financial resources.',
    allowsPartialCredit: true,
  },
  {
    id: 62,
    chapterNumber: 4,
    prompt: 'What problem did Irfan identify in the cosmetics business?',
    referenceAnswer: 'Excessive accumulation or overstocking of cosmetic products.',
    fullCredit: 'Excess inventory or excessive cosmetic stock.',
    partialCredit: 'Inventory management problems.',
    allowsPartialCredit: true,
  },
  {
    id: 63,
    chapterNumber: 4,
    prompt: 'How did Irfan and his co-founder finance the business?',
    referenceAnswer: 'By investing from their savings.',
    fullCredit: 'Personal savings.',
    partialCredit: 'Self-funding.',
    allowsPartialCredit: true,
  },
  {
    id: 64,
    chapterNumber: 4,
    prompt: "What is the central philosophy behind TIVA's product positioning?",
    referenceAnswer: 'Minimum quantity or offering, but premium quality — "minimum give premium."',
    fullCredit: 'Offering a minimal product range or quantity while maintaining premium quality.',
    partialCredit: 'Premium quality with a minimal offering.',
    allowsPartialCredit: true,
  },
  {
    id: 65,
    chapterNumber: 4,
    prompt: 'Which two commercial abilities does Irfan particularly want to develop for a low-budget business?',
    referenceAnswer: 'Marketing products with minimal budget and making and closing deals.',
    fullCredit: 'Low-budget marketing and closing deals.',
    partialCredit: 'Either skill.',
    allowsPartialCredit: true,
  },
  {
    id: 66,
    chapterNumber: 4,
    prompt: "What is one recurring weakness in Irfan's software and digital-product development process?",
    referenceAnswer: 'Building things too quickly and publishing them before testing.',
    fullCredit: 'Rushing development and skipping adequate testing.',
    partialCredit: 'Either rushing or insufficient testing.',
    allowsPartialCredit: true,
  },
  {
    id: 67,
    chapterNumber: 4,
    prompt: 'What two things does Irfan believe help him build business opportunities?',
    referenceAnswer: 'Money and connections.',
    fullCredit: 'Both capital and connections.',
    partialCredit: 'Either one.',
    allowsPartialCredit: true,
  },
  {
    id: 68,
    chapterNumber: 4,
    prompt: 'What does Irfan consider especially important for a business to survive?',
    referenceAnswer: 'Cash flow.',
    fullCredit: 'Cash flow or liquidity.',
    partialCredit: 'General financial management.',
    allowsPartialCredit: true,
  },
  {
    id: 69,
    chapterNumber: 4,
    prompt: "What is Irfan's long-term corporate vision?",
    referenceAnswer: 'A corporation operating across every sector of business.',
    fullCredit: 'Building a corporation across multiple industries.',
    partialCredit: 'A large diversified business group.',
    allowsPartialCredit: true,
  },
  {
    id: 70,
    chapterNumber: 4,
    prompt: 'How does Irfan personally define achieving major financial success?',
    referenceAnswer: 'Having billions of dollars in assets and cash flow.',
    fullCredit: 'Significant assets and substantial cash flow.',
    partialCredit: 'Billion-dollar wealth without the cash-flow component.',
    allowsPartialCredit: true,
  },
  {
    id: 71,
    chapterNumber: 4,
    prompt: 'What does Irfan want to do after establishing companies?',
    referenceAnswer: 'Scale companies and build new ones to support growth.',
    fullCredit: 'Scaling existing businesses and creating new ones.',
    partialCredit: 'Either scaling or creating businesses.',
    allowsPartialCredit: true,
  },
  {
    id: 72,
    chapterNumber: 4,
    prompt: 'Which three leadership and business abilities does Irfan want to strengthen?',
    referenceAnswer: 'Sales, connections and leading through difficult situations without depending on anyone.',
    fullCredit: 'All three.',
    partialCredit: 'Any two.',
    allowsPartialCredit: true,
  },
  {
    id: 73,
    chapterNumber: 4,
    prompt: 'Which two activities does Irfan particularly enjoy in the digital-business world?',
    referenceAnswer: 'Building digital products and analysing business performance through statistics.',
    fullCredit: 'Both digital product creation and data analysis.',
    partialCredit: 'Either one.',
    allowsPartialCredit: true,
  },
  {
    id: 74,
    chapterNumber: 4,
    prompt: 'Which technology does Irfan see as particularly important to his work and future?',
    referenceAnswer: 'Artificial intelligence.',
    fullCredit: 'AI.',
    partialCredit: null,
    allowsPartialCredit: false,
  },
  {
    id: 75,
    chapterNumber: 4,
    prompt: "What aspect of the birthday website's development did Irfan particularly focus on?",
    referenceAnswer: 'Backend implementation and building structured levels.',
    fullCredit: 'Both backend implementation and structured level design.',
    partialCredit: 'Either one.',
    allowsPartialCredit: true,
  },
  {
    id: 76,
    chapterNumber: 4,
    prompt: 'Why did Irfan want the birthday website to be private?',
    referenceAnswer: 'So other people could not see it.',
    fullCredit: 'Privacy and restricting access from others.',
    partialCredit: 'Private access without explaining why.',
    allowsPartialCredit: true,
  },
  {
    id: 77,
    chapterNumber: 4,
    prompt: 'What practical business problem did Irfan want to solve through cosmetic product samples?',
    referenceAnswer: "Developing sample cosmetic products for trials to find a solution for TIVA's cosmetics product problem.",
    fullCredit: "Creating and testing sample products to address TIVA's cosmetics problem.",
    partialCredit: 'Product sampling or trial development.',
    allowsPartialCredit: true,
  },
  {
    id: 78,
    chapterNumber: 4,
    prompt: 'If given the chance to create something extraordinary, what would Irfan build?',
    referenceAnswer: 'A rocket to travel to the International Space Station.',
    fullCredit: 'A rocket intended to reach the ISS.',
    partialCredit: 'A rocket or space-travel project.',
    allowsPartialCredit: true,
  },
  {
    id: 79,
    chapterNumber: 4,
    prompt: 'What ambition did Irfan identify as something he wanted to pursue next?',
    referenceAnswer: 'Starting a new business.',
    fullCredit: 'Starting another business.',
    partialCredit: 'A new entrepreneurial venture.',
    allowsPartialCredit: true,
  },
  {
    id: 80,
    chapterNumber: 4,
    prompt: 'How does Irfan currently view his progress towards his ambitions?',
    referenceAnswer: 'Achieved.',
    fullCredit: 'He considers the particular goal or milestone achieved.',
    partialCredit: 'He feels he has made progress.',
    allowsPartialCredit: true,
  },

  // CHAPTER V — THE FUTURE (Q81–Q100)
  {
    id: 81,
    chapterNumber: 5,
    prompt: 'Which country does Irfan identify as a place he wants to live in or experience?',
    referenceAnswer: 'Germany.',
    fullCredit: 'Germany.',
    partialCredit: null,
    allowsPartialCredit: false,
  },
  {
    id: 82,
    chapterNumber: 5,
    prompt: 'What kind of life does Irfan find meaningful?',
    referenceAnswer: 'Building something, creating something and earning a lot.',
    fullCredit: 'Creation, building and financial success.',
    partialCredit: 'Any two elements.',
    allowsPartialCredit: true,
  },
  {
    id: 83,
    chapterNumber: 5,
    prompt: 'Which three financial or business foundations does Irfan want to establish for himself?',
    referenceAnswer: 'Investments, assets and a company of his own.',
    fullCredit: 'All three.',
    partialCredit: 'Any two.',
    allowsPartialCredit: true,
  },
  {
    id: 84,
    chapterNumber: 5,
    prompt: 'What does Irfan want his achievements to provide beyond his own lifetime?',
    referenceAnswer: 'Generational wealth.',
    fullCredit: 'Wealth passed on to future generations.',
    partialCredit: 'Long-term family financial security.',
    allowsPartialCredit: true,
  },
  {
    id: 85,
    chapterNumber: 5,
    prompt: 'How does Irfan describe the kind of life he wants to provide for his family?',
    referenceAnswer: 'Luxurious.',
    fullCredit: 'A luxurious or highly comfortable lifestyle.',
    partialCredit: 'Financial comfort.',
    allowsPartialCredit: true,
  },
  {
    id: 86,
    chapterNumber: 5,
    prompt: 'What does Irfan believe he must give up to achieve his ambitions?',
    referenceAnswer: 'Time, effort and parts of his leisure life.',
    fullCredit: 'Time, effort and leisure sacrifices.',
    partialCredit: 'Any two.',
    allowsPartialCredit: true,
  },
  {
    id: 87,
    chapterNumber: 5,
    prompt: 'What does Irfan identify as something he must not sacrifice while pursuing success?',
    referenceAnswer: 'His health.',
    fullCredit: 'Health.',
    partialCredit: 'Physical or personal well-being.',
    allowsPartialCredit: true,
  },
  {
    id: 88,
    chapterNumber: 5,
    prompt: 'What kind of father does Irfan want to become?',
    referenceAnswer: 'A loving father who can give his children what they ask for while teaching them responsibility along the way.',
    fullCredit: 'Both providing for children and teaching responsibility.',
    partialCredit: 'Either providing or teaching responsibility.',
    allowsPartialCredit: true,
  },
  {
    id: 89,
    chapterNumber: 5,
    prompt: 'What qualities does Irfan want in the person who shares his family life?',
    referenceAnswer:
      'Someone who understands his effort in providing for the family and makes him feel comfortable when he comes home.',
    fullCredit: 'Understanding his effort and creating a comfortable home environment.',
    partialCredit: 'Either quality.',
    allowsPartialCredit: true,
  },
  {
    id: 90,
    chapterNumber: 5,
    prompt: 'What does Irfan want from a partner when he is struggling to figure something out?',
    referenceAnswer: 'Someone who takes care of him until he figures things out.',
    fullCredit: 'Support, care and patience during uncertainty.',
    partialCredit: 'Emotional support alone.',
    allowsPartialCredit: true,
  },
  {
    id: 91,
    chapterNumber: 5,
    prompt: 'Which places does Irfan associate with the lifestyle and quality of life he desires?',
    referenceAnswer:
      'Switzerland and a country where one can access the finest things. The second country was not named, so it must not be treated as a specific country.',
    fullCredit: 'Switzerland and the idea of access to the finest things.',
    partialCredit: 'Switzerland alone.',
    allowsPartialCredit: true,
  },
  {
    id: 92,
    chapterNumber: 5,
    prompt: 'Which skill does Irfan identify as something he has learned or developed that could be morally complicated?',
    referenceAnswer: 'The art of lying.',
    fullCredit: 'Lying or deception.',
    partialCredit: 'Strategic concealment, if clearly connected.',
    allowsPartialCredit: true,
  },
  {
    id: 93,
    chapterNumber: 5,
    prompt: "What major fear sits behind Irfan's ambitious future vision?",
    referenceAnswer: 'The possibility that he may fail to achieve everything he has envisioned.',
    fullCredit: 'Fear of not achieving his envisioned goals.',
    partialCredit: 'Fear of failure.',
    allowsPartialCredit: true,
  },
  {
    id: 94,
    chapterNumber: 5,
    prompt: 'How does Irfan intend to respond if one of his businesses fails?',
    referenceAnswer: 'Think of a new business idea and execute it better by analysing previous mistakes.',
    fullCredit: 'Starting again with a better idea and learning from past mistakes.',
    partialCredit: 'Learning from failure or starting another business.',
    allowsPartialCredit: true,
  },
  {
    id: 95,
    chapterNumber: 5,
    prompt: 'What kind of person does Irfan want to be remembered as by the people closest to him?',
    referenceAnswer: 'Someone who took care of them when nobody else was there.',
    fullCredit: 'Being dependable and present when others needed him.',
    partialCredit: 'Being caring or supportive.',
    allowsPartialCredit: true,
  },
  {
    id: 96,
    chapterNumber: 5,
    prompt: 'What does Irfan consider one of the worst possible outcomes for his life?',
    referenceAnswer: 'Living without a purpose.',
    fullCredit: 'A purposeless life.',
    partialCredit: 'Lack of direction or meaning.',
    allowsPartialCredit: true,
  },
  {
    id: 97,
    chapterNumber: 5,
    prompt: 'What determination does Irfan express about his future?',
    referenceAnswer: 'He will make it no matter what.',
    fullCredit: 'Unwavering determination to succeed.',
    partialCredit: 'Strong determination without the same commitment.',
    allowsPartialCredit: true,
  },
  {
    id: 98,
    chapterNumber: 5,
    prompt: 'What kind of person does Irfan want to become?',
    referenceAnswer: 'Calculated and self-respecting.',
    fullCredit: 'Both qualities.',
    partialCredit: 'Either quality.',
    allowsPartialCredit: true,
  },
  {
    id: 99,
    chapterNumber: 5,
    prompt: 'What does Irfan want people to be able to say about him?',
    referenceAnswer: 'That he is someone they can trust and someone who will have their back.',
    fullCredit: 'Trustworthiness and dependable support.',
    partialCredit: 'Either quality.',
    allowsPartialCredit: true,
  },
  {
    id: 100,
    chapterNumber: 5,
    prompt: 'What ultimate milestone does Irfan associate with having fulfilled his long-term vision?',
    referenceAnswer: 'Creating generational wealth.',
    fullCredit: 'Building generational wealth.',
    partialCredit: 'Establishing lasting wealth for his family.',
    allowsPartialCredit: true,
  },
] as const;

export function getIrfanChapterMeta(chapterNumber: number): IrfanChapterMeta | undefined {
  return IRFAN_EXAM_CHAPTERS.find((c) => c.chapterNumber === chapterNumber);
}

export function getChapterQuestionRecords(chapterNumber: IrfanChapterNumber): IrfanExamQuestionRecord[] {
  return IRFAN_EXAM_QUESTION_BANK.filter((q) => q.chapterNumber === chapterNumber);
}

/**
 * Strips all confidential reference answers and grading rubrics.
 * Safe to send to authenticated browser clients.
 */
export function getPublicChapterQuestions(chapterNumber: IrfanChapterNumber): PublicIrfanChapterPayload {
  const meta = getIrfanChapterMeta(chapterNumber);
  if (!meta) {
    throw new Error(`Invalid Irfan Exam chapter number: ${chapterNumber}`);
  }
  const records = getChapterQuestionRecords(chapterNumber);
  return {
    chapterNumber: meta.chapterNumber,
    roman: meta.roman,
    code: meta.code,
    title: meta.title,
    subtitle: meta.subtitle,
    questionCount: meta.questionCount,
    questions: records.map((q) => ({
      id: q.id,
      prompt: q.prompt,
    })),
  };
}
