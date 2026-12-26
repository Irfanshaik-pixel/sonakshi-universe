export type CodexClauseId =
  | 'clause-1'
  | 'clause-2'
  | 'clause-3'
  | 'clause-4'
  | 'clause-5';

export type FinalQuestionChoice = 'yes' | 'no' | 'unsure' | 'prefer_not_to_answer';

export interface CodexClauseSpec {
  id: CodexClauseId;
  slotNumber: 1 | 2 | 3 | 4 | 5;
  roman: 'I' | 'II' | 'III' | 'IV' | 'V';
  title: string;
  heading: string;
  paragraphs: readonly string[];
  principle: string;
  text: string;
  required: true;
}

export interface CodexFinalQuestionOption {
  id: FinalQuestionChoice;
  label: string;
}

export interface CodexNonYesResponseSpec {
  heading?: string;
  paragraphs: readonly string[];
  actionLabel: 'Return to Birthday Archive';
}

export interface CodexFinalQuestionSpec {
  id: 'final-like-irfan';
  sectionHeading: 'A QUESTION BEFORE ENTRY';
  prompt: 'Do you like Irfan?';
  subtitle: string;
  reassurance: string;
  affirmativeLabel: string;
  options: readonly CodexFinalQuestionOption[];
  required: true;
}

export interface CodexAcceptanceSectionSpec {
  sectionHeading: 'THE ACCEPTANCE';
  statement: string;
  checkboxLabel: string;
  ctaLabel: 'ENTER THE CHAMBER';
  closingNote: string;
}

export const CODEX_VERSION = 'codex-v2-required-yes' as const;

export const CODEX_BOOK_TITLE = 'THE CODEX OF ENTRY' as const;
export const CODEX_PASSAGE_SUBTITLE = 'Five Conditions of Passage' as const;
export const CODEX_PREAMBLE =
  'Before these doors open, there are five things worth understanding. Not promises of perfection, not rules of ownership, but principles of honesty, kindness and mutual respect.' as const;

export const CODEX_CLAUSES: readonly CodexClauseSpec[] = [
  {
    id: 'clause-1',
    slotNumber: 1,
    roman: 'I',
    title: 'THE CLAUSE OF HONEST UNDERSTANDING',
    heading: 'CLAUSE I — THE CLAUSE OF HONEST UNDERSTANDING',
    paragraphs: [
      'Honesty shall always stand above assumption.',
      'We agree that communication matters more than guessing, pretending or allowing misunderstandings to grow.',
      'We shall speak truthfully about our thoughts and intentions, listen to understand rather than simply respond, and give one another the opportunity to explain before reaching conclusions.',
      'Neither person is expected to pretend to feel something they do not feel, hide their honest thoughts to please the other, or make promises they cannot genuinely keep.',
      'Understanding does not require agreement on everything. It requires the willingness to listen, communicate and respect what the other person is saying.',
    ],
    principle: 'Let honesty be the foundation, and understanding be the effort that keeps it strong.',
    text: [
      'Honesty shall always stand above assumption.',
      'We agree that communication matters more than guessing, pretending or allowing misunderstandings to grow.',
      'We shall speak truthfully about our thoughts and intentions, listen to understand rather than simply respond, and give one another the opportunity to explain before reaching conclusions.',
      'Neither person is expected to pretend to feel something they do not feel, hide their honest thoughts to please the other, or make promises they cannot genuinely keep.',
      'Understanding does not require agreement on everything. It requires the willingness to listen, communicate and respect what the other person is saying.',
      'The principle: Let honesty be the foundation, and understanding be the effort that keeps it strong.',
    ].join('\n\n'),
    required: true,
  },
  {
    id: 'clause-2',
    slotNumber: 2,
    roman: 'II',
    title: 'THE CLAUSE OF RESPECTFUL SPACE',
    heading: 'CLAUSE II — THE CLAUSE OF RESPECTFUL SPACE',
    paragraphs: [
      'Every person deserves to remain their own individual.',
      "We agree to respect one another's personal space, time, friendships, ambitions, responsibilities and individual choices.",
      'Neither person owes the other constant attention, immediate replies, explanations for every moment spent elsewhere, or proof of affection through availability.',
      'Trust shall never become control. Care shall never become ownership. Personal boundaries shall never be treated as challenges to overcome.',
      'We recognise that both people have lives, dreams and responsibilities beyond any connection they share.',
    ],
    principle: 'Be close without holding on so tightly that either person loses the freedom to be themselves.',
    text: [
      'Every person deserves to remain their own individual.',
      "We agree to respect one another's personal space, time, friendships, ambitions, responsibilities and individual choices.",
      'Neither person owes the other constant attention, immediate replies, explanations for every moment spent elsewhere, or proof of affection through availability.',
      'Trust shall never become control. Care shall never become ownership. Personal boundaries shall never be treated as challenges to overcome.',
      'We recognise that both people have lives, dreams and responsibilities beyond any connection they share.',
      'The principle: Be close without holding on so tightly that either person loses the freedom to be themselves.',
    ].join('\n\n'),
    required: true,
  },
  {
    id: 'clause-3',
    slotNumber: 3,
    roman: 'III',
    title: 'THE CLAUSE OF PATIENCE AND KINDNESS',
    heading: 'CLAUSE III — THE CLAUSE OF PATIENCE AND KINDNESS',
    paragraphs: [
      'Not every day will be easy, and not every conversation will go perfectly.',
      'We agree to approach disagreements with patience rather than hostility, and to make room for emotions without allowing anger to become an excuse for cruelty.',
      'When something goes wrong, we shall try to communicate instead of deliberately hurting, humiliating or punishing one another.',
      'We recognise the importance of sincere apologies, forgiveness where freely given, and the willingness to learn from mistakes.',
      'Either person may need time or space to process difficult feelings. That space should be respected without turning it into punishment or pressure.',
    ],
    principle: 'It is not about never making mistakes. It is about how we choose to treat one another when we do.',
    text: [
      'Not every day will be easy, and not every conversation will go perfectly.',
      'We agree to approach disagreements with patience rather than hostility, and to make room for emotions without allowing anger to become an excuse for cruelty.',
      'When something goes wrong, we shall try to communicate instead of deliberately hurting, humiliating or punishing one another.',
      'We recognise the importance of sincere apologies, forgiveness where freely given, and the willingness to learn from mistakes.',
      'Either person may need time or space to process difficult feelings. That space should be respected without turning it into punishment or pressure.',
      'The principle: It is not about never making mistakes. It is about how we choose to treat one another when we do.',
    ].join('\n\n'),
    required: true,
  },
  {
    id: 'clause-4',
    slotNumber: 4,
    roman: 'IV',
    title: 'THE CLAUSE OF LITTLE THINGS',
    heading: 'CLAUSE IV — THE CLAUSE OF LITTLE THINGS',
    paragraphs: [
      'Not everything meaningful needs to be grand.',
      'We agree to appreciate the little things: thoughtful gestures, remembered details, unexpected kindness, shared laughter, encouragement and the small efforts that might otherwise go unnoticed.',
      "We shall recognise one another's efforts without measuring care through gifts, money, attention or grand gestures.",
      'Achievements deserve encouragement. Difficult days deserve understanding. Ordinary moments deserve appreciation too.',
      'Kindness should be given sincerely, not recorded as a debt that must someday be repaid.',
    ],
    principle: 'Sometimes the smallest gestures carry the meaning that the biggest words cannot.',
    text: [
      'Not everything meaningful needs to be grand.',
      'We agree to appreciate the little things: thoughtful gestures, remembered details, unexpected kindness, shared laughter, encouragement and the small efforts that might otherwise go unnoticed.',
      "We shall recognise one another's efforts without measuring care through gifts, money, attention or grand gestures.",
      'Achievements deserve encouragement. Difficult days deserve understanding. Ordinary moments deserve appreciation too.',
      'Kindness should be given sincerely, not recorded as a debt that must someday be repaid.',
      'The principle: Sometimes the smallest gestures carry the meaning that the biggest words cannot.',
    ].join('\n\n'),
    required: true,
  },
  {
    id: 'clause-5',
    slotNumber: 5,
    roman: 'V',
    title: 'THE CLAUSE OF GROWING TOGETHER',
    heading: 'CLAUSE V — THE CLAUSE OF GROWING TOGETHER',
    paragraphs: [
      'Growth should never require either person to become smaller.',
      "We agree to encourage one another's ambitions, celebrate individual achievements and support the pursuit of personal dreams.",
      'We shall remain willing to learn, adapt, understand different perspectives and become better people through our experiences.',
      "Neither person owns the other's future, choices or feelings. No connection creates an obligation to remain unchanged or to promise something that does not feel right.",
      'Whatever shape the future takes, honesty, kindness, freedom and mutual respect must remain more important than expectations.',
    ],
    principle: 'Walk alongside one another when both choose to, while allowing each person the freedom to choose their own path.',
    text: [
      'Growth should never require either person to become smaller.',
      "We agree to encourage one another's ambitions, celebrate individual achievements and support the pursuit of personal dreams.",
      'We shall remain willing to learn, adapt, understand different perspectives and become better people through our experiences.',
      "Neither person owns the other's future, choices or feelings. No connection creates an obligation to remain unchanged or to promise something that does not feel right.",
      'Whatever shape the future takes, honesty, kindness, freedom and mutual respect must remain more important than expectations.',
      'The principle: Walk alongside one another when both choose to, while allowing each person the freedom to choose their own path.',
    ].join('\n\n'),
    required: true,
  },
] as const;

export const CODEX_FINAL_QUESTION: CodexFinalQuestionSpec = {
  id: 'final-like-irfan',
  sectionHeading: 'A QUESTION BEFORE ENTRY',
  prompt: 'Do you like Irfan?',
  subtitle: 'An honest answer is required before these doors can open.',
  reassurance:
    'A "Yes" is an honest answer to this question, not a promise of a relationship or an obligation.',
  affirmativeLabel: 'Yes, I do.',
  options: [
    { id: 'yes', label: 'Yes, I do.' },
    { id: 'no', label: "No, I don't." },
    { id: 'unsure', label: "I'm not sure." },
    { id: 'prefer_not_to_answer', label: "I'd rather not answer." },
  ],
  required: true,
};

export const CODEX_NON_YES_RESPONSES: Record<
  Exclude<FinalQuestionChoice, 'yes'>,
  CodexNonYesResponseSpec
> = {
  no: {
    heading: 'A Little Something Before You Leave',
    paragraphs: [
      'This Chamber is a personal experience created by Irfan, with feelings and memories that mean something to him.',
      "If you don't like him that way, there's no point in entering just to discover what's inside. You can return to the Birthday Archive without any pressure or explanation.",
    ],
    actionLabel: 'Return to Birthday Archive',
  },
  unsure: {
    heading: "There's No Need to Rush",
    paragraphs: [
      "If you're unsure, that's completely okay. Take your time. This Chamber will be here if you ever become sure about how you feel.",
      "For now, return to the Birthday Archive. There's no need to choose an answer just to enter.",
    ],
    actionLabel: 'Return to Birthday Archive',
  },
  prefer_not_to_answer: {
    paragraphs: [
      "That's completely okay. You don't have to answer. This experience is entirely your choice. You can return to the Birthday Archive.",
    ],
    actionLabel: 'Return to Birthday Archive',
  },
};

export const CODEX_ACCEPTANCE_SECTION: CodexAcceptanceSectionSpec = {
  sectionHeading: 'THE ACCEPTANCE',
  statement:
    "I have read and understood the Five Conditions of Passage. I agree to approach this experience with honesty, kindness and respect, while recognising that both people's feelings, choices and boundaries remain their own.",
  checkboxLabel: 'I have read and agree to the Five Conditions of Passage.',
  ctaLabel: 'ENTER THE CHAMBER',
  closingNote:
    'The doors open only when all five conditions are accepted, the confirmation is checked, and the question above is answered "Yes, I do."',
};

export const CHAMBER_VISITOR_UNAVAILABLE_MESSAGE =
  'The Chamber is temporarily unavailable. Your progress has not been changed. Please return to the Birthday Archive.' as const;
