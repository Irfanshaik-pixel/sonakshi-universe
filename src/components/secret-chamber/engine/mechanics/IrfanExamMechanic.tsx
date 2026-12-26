import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Lock,
  RefreshCw,
  Save,
  Send,
  ShieldCheck,
} from 'lucide-react';
import {
  fetchIrfanChapterDetailApi,
  retryIrfanChapterEvaluationApi,
  saveIrfanChapterDraftApi,
  submitIrfanChapterAttemptApi,
  type IrfanChapterDetail,
  type IrfanExamOverview,
} from '../../../../lib/chamberApi';

interface Props {
  chapterNumber: 1 | 2 | 3 | 4 | 5;
  isDevSimulation: boolean;
  previewSuffix: string;
  onSealAwarded?: (sealName: string) => void;
}

const CHAPTER_LABELS: Array<{
  num: 1 | 2 | 3 | 4 | 5;
  roman: string;
  code: string;
  title: string;
}> = [
  { num: 1, roman: 'I', code: 'IV-01', title: 'The Past' },
  { num: 2, roman: 'II', code: 'IV-02', title: 'The Making' },
  { num: 3, roman: 'III', code: 'IV-03', title: 'The Person' },
  { num: 4, roman: 'IV', code: 'IV-04', title: 'The Ambition' },
  { num: 5, roman: 'V', code: 'IV-05', title: 'The Future' },
];

function chapterStatusLabel(
  status: IrfanExamOverview['chapters'][number]['status']
): string {
  switch (status) {
    case 'completed_pass':
      return 'Sealed';
    case 'submitted_pending_round':
      return 'Recorded';
    case 'evaluation_failed':
      return 'Retry Eval';
    case 'draft_saved':
      return 'In Progress';
    default:
      return 'Open';
  }
}

export function IrfanExamMechanic({
  chapterNumber,
  isDevSimulation,
  previewSuffix,
  onSealAwarded,
}: Props) {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [detail, setDetail] = useState<IrfanChapterDetail | null>(null);
  const [overview, setOverview] = useState<IrfanExamOverview | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [savingDraft, setSavingDraft] = useState(false);
  const [draftStatus, setDraftStatus] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [retryingEval, setRetryingEval] = useState(false);
  const [banner, setBanner] = useState<{ kind: 'info' | 'error'; text: string } | null>(null);
  const [forceReviewMode, setForceReviewMode] = useState(false);

  const draftDirtyRef = useRef(false);
  const debounceRef = useRef<number | null>(null);
  const answersRef = useRef<Record<string, string>>({});

  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);

  const loadChapter = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    setBanner(null);
    setDraftStatus(null);
    draftDirtyRef.current = false;

    if (isDevSimulation) {
      setLoading(false);
      return;
    }

    const res = await fetchIrfanChapterDetailApi(chapterNumber);
    if (!res.ok || !res.detail) {
      setLoadError(res.error || 'Could not load examination chapter from the server.');
      setLoading(false);
      return;
    }

    setDetail(res.detail);
    setOverview(res.detail.overview);
    setAnswers(res.detail.draftAnswers ?? {});
    setForceReviewMode(false);
    setLoading(false);
  }, [chapterNumber, isDevSimulation]);

  useEffect(() => {
    void loadChapter();
    return () => {
      if (debounceRef.current !== null) {
        window.clearTimeout(debounceRef.current);
      }
    };
  }, [loadChapter]);

  const persistDraft = useCallback(
    async (silent = false) => {
      if (isDevSimulation || !draftDirtyRef.current) return;
      if (overview?.passed) return;
      setSavingDraft(true);
      if (!silent) setDraftStatus('Saving draft…');
      const snapshot = { ...answersRef.current };
      const res = await saveIrfanChapterDraftApi(chapterNumber, snapshot);
      setSavingDraft(false);
      if (res.ok) {
        draftDirtyRef.current = false;
        if (res.overview) setOverview(res.overview);
        setDraftStatus('Draft saved.');
      } else if (!silent) {
        setDraftStatus(res.error || 'Could not save draft.');
      }
    },
    [chapterNumber, isDevSimulation, overview?.passed]
  );

  const handleAnswerChange = (questionId: number, value: string) => {
    const key = String(questionId);
    setAnswers((prev) => ({ ...prev, [key]: value }));
    draftDirtyRef.current = true;
    setDraftStatus(null);

    if (debounceRef.current !== null) {
      window.clearTimeout(debounceRef.current);
    }
    debounceRef.current = window.setTimeout(() => {
      void persistDraft(true);
    }, 1200);
  };

  const chapterSummary = useMemo(
    () => overview?.chapters.find((c) => c.chapterNumber === chapterNumber) ?? detail?.chapterSummary ?? null,
    [chapterNumber, detail?.chapterSummary, overview?.chapters]
  );

  const questions = detail?.chapter.questions ?? [];
  const answeredCount = useMemo(
    () =>
      questions.reduce(
        (count, q) => count + ((answers[String(q.id)] ?? '').trim().length > 0 ? 1 : 0),
        0
      ),
    [answers, questions]
  );

  const allTwentyAnswered = questions.length === 20 && answeredCount === 20;
  const inputsLocked =
    Boolean(overview?.passed) ||
    Boolean(chapterSummary?.canRetryEvaluation) ||
    (chapterSummary?.status === 'submitted_pending_round' && !chapterSummary.canSubmit);

  const handleSubmitChapter = async () => {
    if (!allTwentyAnswered || submitting || inputsLocked) return;
    if (debounceRef.current !== null) {
      window.clearTimeout(debounceRef.current);
    }

    setSubmitting(true);
    setBanner(null);

    const res = await submitIrfanChapterAttemptApi(chapterNumber, answers);
    setSubmitting(false);

    if (!res.ok) {
      if (res.overview) setOverview(res.overview);
      setBanner({
        kind: 'error',
        text: res.error || 'Could not submit chapter answers.',
      });
      return;
    }

    draftDirtyRef.current = false;
    if (res.overview) setOverview(res.overview);

    if (res.evaluationStatus === 'evaluation_failed') {
      setBanner({
        kind: 'error',
        text:
          res.message ||
          'Evaluation could not be completed. Your answers have been safely saved and none were marked correct.',
      });
      return;
    }

    if (res.sealAwarded) {
      onSealAwarded?.(res.sealAwarded);
    }

    setForceReviewMode(false);
    setBanner({
      kind: 'info',
      text:
        res.message ||
        'Chapter recorded. Complete all five chapters to receive your final percentage.',
    });
  };

  const handleRetryEvaluation = async () => {
    if (retryingEval) return;
    setRetryingEval(true);
    setBanner(null);

    const res = await retryIrfanChapterEvaluationApi(chapterNumber);
    setRetryingEval(false);

    if (!res.ok) {
      setBanner({
        kind: 'error',
        text: res.error || 'Could not retry evaluation.',
      });
      return;
    }

    if (res.overview) setOverview(res.overview);

    if (res.evaluationStatus === 'evaluation_failed') {
      setBanner({
        kind: 'error',
        text:
          res.message ||
          'Evaluation is still unavailable. Your saved answers remain preserved.',
      });
      return;
    }

    if (res.sealAwarded) {
      onSealAwarded?.(res.sealAwarded);
    }

    setForceReviewMode(false);
    setBanner({
      kind: 'info',
      text: res.message || 'Saved chapter answers evaluated cleanly.',
    });
  };

  // DEV inspection mode: strictly UI shell only — zero answer keys, zero fake scores, zero seals.
  if (isDevSimulation) {
    const meta = CHAPTER_LABELS.find((c) => c.num === chapterNumber) ?? CHAPTER_LABELS[0];
    return (
      <section className="rounded-3xl border border-[#5EEAD4]/40 bg-[#081517]/95 p-7 sm:p-10 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#5EEAD4]/20 pb-4">
          <div className="space-y-1">
            <p className="text-[11px] tracking-[0.2em] uppercase text-[#5EEAD4]">
              Development Inspection Shell · Wing IV
            </p>
            <h2 className="font-display text-2xl sm:text-3xl text-[#FFF1CF]">
              Chapter {meta.roman} — {meta.title}
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#5EEAD4]/35 text-[11px] tracking-[0.14em] uppercase text-[#B9F3EA]">
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Key Server-Only</span>
          </span>
        </div>

        <p className="text-sm text-[#CDE9E4] leading-relaxed max-w-2xl">
          The Irfan Trials examination bank (100 typed questions across five chapters) and all grading rubrics live exclusively on the authenticated backend server. Exit preview mode to load live questions from PostgreSQL and submit answers for free-tier Gemini semantic evaluation.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5 pt-2">
          {CHAPTER_LABELS.map((ch) => (
            <Link
              key={ch.num}
              to={`/secret-chamber/wing/4/level/${ch.num}${previewSuffix}`}
              className={`rounded-xl border px-3.5 py-3 text-left transition-colors motion-reduce:transition-none ${
                ch.num === chapterNumber
                  ? 'border-[#E5C47E] bg-[#1F0F14] text-[#FFF1CF]'
                  : 'border-[#D4AF6A]/22 bg-[#0D0508] text-[#CBBBAE] hover:border-[#D4AF6A]/55'
              }`}
            >
              <p className="text-[10px] tracking-[0.16em] uppercase text-[#D4AF6A]">
                Ch. {ch.roman}
              </p>
              <p className="text-xs font-medium mt-0.5">{ch.title}</p>
            </Link>
          ))}
        </div>
      </section>
    );
  }

  if (loading) {
    return (
      <section className="rounded-3xl border border-[#D4AF6A]/25 bg-[#12070C]/92 p-10 text-center space-y-3">
        <Loader2 className="w-6 h-6 text-[#D4AF6A] animate-spin motion-reduce:animate-none mx-auto" aria-hidden="true" />
        <p className="text-xs tracking-[0.2em] uppercase text-[#CBBBAE]">
          Loading Examination Chapter…
        </p>
      </section>
    );
  }

  if (loadError || !detail) {
    return (
      <section className="rounded-3xl border border-[#E5C47E]/40 bg-[#1A0910] p-8 sm:p-10 text-center space-y-4">
        <AlertTriangle className="w-6 h-6 text-[#E5C47E] mx-auto" aria-hidden="true" />
        <p className="text-sm text-[#F5DFC2] max-w-lg mx-auto leading-relaxed">
          {loadError || 'Examination chapter unavailable.'}
        </p>
        <button
          type="button"
          onClick={() => void loadChapter()}
          className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#D4AF6A]/45 bg-[#240D15] text-xs tracking-[0.16em] uppercase text-[#FFF1CF] hover:border-[#F5D896] cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Retry Loading</span>
        </button>
      </section>
    );
  }

  const finalResult = overview?.finalResult ?? null;
  const showFinalResultScreen = Boolean(finalResult) && !forceReviewMode;

  return (
    <div className="space-y-6">
      {/* Chapter Progress Strip — never displays marks or per-chapter pass/fail */}
      <nav
        aria-label="Irfan Trials Chapters"
        className="grid grid-cols-2 sm:grid-cols-5 gap-2.5"
      >
        {(overview?.chapters ?? []).map((ch) => {
          const isCurrent = ch.chapterNumber === chapterNumber;
          return (
            <Link
              key={ch.chapterNumber}
              to={`/secret-chamber/wing/4/level/${ch.chapterNumber}`}
              className={`rounded-2xl border px-4 py-3 transition-colors motion-reduce:transition-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C47E] ${
                isCurrent
                  ? 'border-[#E5C47E]/80 bg-gradient-to-b from-[#261118] to-[#13070C] text-[#FFF1CF]'
                  : 'border-[#D4AF6A]/22 bg-[#0E060A]/90 text-[#CBBBAE] hover:border-[#D4AF6A]/55'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] tracking-[0.18em] uppercase text-[#D4AF6A]">
                  Ch. {ch.roman}
                </span>
                <span className="text-[10px] tracking-[0.1em] uppercase text-[#9E8B80]">
                  {chapterStatusLabel(ch.status)}
                </span>
              </div>
              <p className="text-xs sm:text-sm font-medium mt-1 truncate">{ch.title}</p>
            </Link>
          );
        })}
      </nav>

      {/* Examination Rules Strip */}
      <div className="rounded-2xl border border-[#D4AF6A]/25 bg-[#12070B]/92 px-5 py-4 flex flex-wrap items-center justify-between gap-3 text-xs text-[#DFCFC5]">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="w-4 h-4 text-[#D4AF6A] shrink-0" aria-hidden="true" />
          <span>
            100 typed questions · 5 chapters × 20 · No choices · No hints · Only 100% passes.
          </span>
        </div>
        <span className="font-mono text-[11px] tracking-[0.12em] uppercase text-[#CBBBAE]">
          {overview ? `${overview.submittedInRoundCount}/5 chapters recorded` : ''}
        </span>
      </div>

      {/* Status / Error Banner (never reveals marks or individual correctness) */}
      {banner && (
        <div
          role="status"
          className={`rounded-2xl border px-5 py-3.5 flex items-start gap-3 text-xs sm:text-sm ${
            banner.kind === 'error'
              ? 'border-[#E5C47E]/55 bg-[#200B12] text-[#F7DFC0]'
              : 'border-[#5EEAD4]/40 bg-[#081A1C] text-[#C8FAF3]'
          }`}
        >
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#E5C47E]" aria-hidden="true" />
          <p className="leading-relaxed">{banner.text}</p>
        </div>
      )}

      {/* FINAL RESULT SCREEN — shown ONLY after all 100 questions are evaluated */}
      {showFinalResultScreen && finalResult ? (
        <section
          aria-live="polite"
          className="rounded-3xl border border-[#E5C47E]/50 bg-gradient-to-b from-[#1E0C12] via-[#12060B] to-[#080305] px-6 py-12 sm:py-16 text-center space-y-6 shadow-2xl"
        >
          <p className="text-[11px] tracking-[0.32em] uppercase text-[#D4AF6A]">
            {finalResult.heading}
          </p>

          <p className="font-display text-6xl sm:text-8xl font-normal tracking-tight text-[#FFF1CF]">
            {finalResult.percentageLabel}
          </p>

          <p className="text-xs tracking-[0.26em] uppercase text-[#E5C47E]">
            {finalResult.status === 'pass' ? 'Pass' : 'Retry'}
          </p>

          <p className="text-sm sm:text-base text-[#DFCFC5] max-w-md mx-auto leading-relaxed">
            {finalResult.message}
          </p>

          {finalResult.status === 'pass' && finalResult.sealAwarded && (
            <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#E5C47E]/60 bg-[#241118] text-xs tracking-[0.18em] uppercase text-[#FFF1CF]">
              <CheckCircle2 className="w-4 h-4 text-[#5EEAD4]" aria-hidden="true" />
              <span>{finalResult.sealAwarded}</span>
            </div>
          )}

          <div className="flex flex-wrap justify-center gap-3 pt-4">
            {finalResult.status === 'retry' && (
              <button
                type="button"
                onClick={() => {
                  setForceReviewMode(true);
                  if (chapterNumber !== 1) {
                    navigate('/secret-chamber/wing/4/level/1');
                  }
                }}
                className="min-h-[46px] inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-[#E5C47E]/70 bg-[#2A1018] text-xs tracking-[0.18em] uppercase text-[#FFF1CF] hover:bg-[#3A1621] transition-colors motion-reduce:transition-none cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Begin Retry</span>
              </button>
            )}

            <Link
              to="/secret-chamber"
              className="min-h-[46px] inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-[#D4AF6A]/35 bg-[#12070B] text-xs tracking-[0.18em] uppercase text-[#DFCFC5] hover:border-[#D4AF6A]"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Return to Grand Atrium</span>
            </Link>
          </div>
        </section>
      ) : (
        <section className="rounded-3xl border border-[#D4AF6A]/30 bg-gradient-to-b from-[#17090F]/95 to-[#0B0407]/95 p-5 sm:p-8 space-y-6 shadow-2xl">
          {/* Chapter Header */}
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#D4AF6A]/18 pb-5">
            <div className="space-y-1">
              <p className="text-[11px] tracking-[0.22em] uppercase text-[#D4AF6A]">
                Chapter {detail.chapter.roman} · {detail.chapter.code}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl text-[#FFF1CF]">
                {detail.chapter.title}
              </h2>
              <p className="text-xs text-[#A8968B]">
                Questions {detail.chapter.questions[0]?.id}–
                {detail.chapter.questions[detail.chapter.questions.length - 1]?.id} · Typed responses only
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <span className="font-mono text-xs text-[#DFCFC5] tabular-nums">
                {answeredCount} / 20 answered
              </span>
              {!inputsLocked && (
                <button
                  type="button"
                  disabled={savingDraft}
                  onClick={() => void persistDraft(false)}
                  className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#D4AF6A]/30 bg-[#12070B] text-[11px] tracking-[0.14em] uppercase text-[#DFCFC5] hover:border-[#5EEAD4] disabled:opacity-50 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5 text-[#5EEAD4]" aria-hidden="true" />
                  <span>{savingDraft ? 'Saving…' : 'Save Draft'}</span>
                </button>
              )}
            </div>
          </div>

          {draftStatus && (
            <p className="text-[11px] tracking-[0.12em] uppercase text-[#8DE2D8]">
              {draftStatus}
            </p>
          )}

          {/* Evaluation-Failed Recovery Bar */}
          {chapterSummary?.canRetryEvaluation && (
            <div className="rounded-2xl border border-[#E5C47E]/55 bg-[#220C14] p-5 flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1 max-w-xl">
                <p className="text-xs tracking-[0.16em] uppercase text-[#F5D896] font-medium">
                  Evaluation Retry Required
                </p>
                <p className="text-xs text-[#DFCFC5] leading-relaxed">
                  All 20 of your submitted answers for Chapter {detail.chapter.roman} are safely preserved in PostgreSQL and none were marked correct. Retry evaluation to process your saved submission.
                </p>
              </div>
              <button
                type="button"
                disabled={retryingEval}
                onClick={() => void handleRetryEvaluation()}
                className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#E5C47E]/75 bg-[#31121B] text-xs tracking-[0.16em] uppercase text-[#FFF1CF] hover:bg-[#3F1723] disabled:opacity-50 cursor-pointer"
              >
                {retryingEval ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin motion-reduce:animate-none" aria-hidden="true" />
                ) : (
                  <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span>{retryingEval ? 'Evaluating…' : 'Retry Evaluation'}</span>
              </button>
            </div>
          )}

          {/* Recorded Notice when locked within active incomplete round */}
          {chapterSummary?.status === 'submitted_pending_round' && !chapterSummary.canSubmit && (
            <div className="rounded-2xl border border-[#5EEAD4]/35 bg-[#081A1C] px-5 py-4 flex flex-wrap items-center justify-between gap-3 text-xs text-[#C9FAF3]">
              <span>
                Chapter {detail.chapter.roman} answers are recorded and locked for this round. Complete the remaining chapters to reveal your final percentage.
              </span>
              {chapterNumber < 5 && (
                <Link
                  to={`/secret-chamber/wing/4/level/${chapterNumber + 1}`}
                  className="inline-flex items-center gap-1.5 text-[11px] tracking-[0.14em] uppercase text-[#FFF1CF] hover:text-[#5EEAD4]"
                >
                  <span>Next Chapter</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              )}
            </div>
          )}

          {/* All 20 Manual Text Inputs */}
          <div className="space-y-5">
            {questions.map((q) => {
              const value = answers[String(q.id)] ?? '';
              const inputId = `irfan-exam-q-${q.id}`;
              return (
                <div
                  key={q.id}
                  className="rounded-2xl border border-[#D4AF6A]/18 bg-[#0D0508]/85 p-4 sm:p-5 space-y-2.5"
                >
                  <label
                    htmlFor={inputId}
                    className="block text-sm sm:text-[15px] text-[#F4E6CC] leading-relaxed"
                  >
                    <span className="font-mono text-xs text-[#D4AF6A] mr-2.5">
                      Q{q.id}.
                    </span>
                    {q.prompt}
                  </label>
                  <textarea
                    id={inputId}
                    value={value}
                    disabled={inputsLocked || submitting}
                    rows={3}
                    maxLength={2000}
                    onChange={(e) => handleAnswerChange(q.id, e.target.value)}
                    placeholder={
                      inputsLocked
                        ? 'Response recorded.'
                        : 'Type your answer in your own words…'
                    }
                    className="w-full rounded-xl border border-[#D4AF6A]/25 bg-[#15080D] px-4 py-3 text-sm text-[#FFF6E5] placeholder:text-[#7A6860] focus:outline-none focus:border-[#E5C47E] focus:ring-1 focus:ring-[#E5C47E]/50 disabled:opacity-65 resize-y"
                  />
                </div>
              );
            })}
          </div>

          {/* Bottom Action Bar */}
          <div className="pt-4 border-t border-[#D4AF6A]/18 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              {chapterNumber > 1 && (
                <Link
                  to={`/secret-chamber/wing/4/level/${chapterNumber - 1}`}
                  className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#D4AF6A]/28 bg-[#12070B] text-xs tracking-[0.14em] uppercase text-[#DFCFC5] hover:border-[#D4AF6A]"
                >
                  <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Previous Chapter</span>
                </Link>
              )}
              {chapterNumber < 5 && (
                <Link
                  to={`/secret-chamber/wing/4/level/${chapterNumber + 1}`}
                  className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#D4AF6A]/28 bg-[#12070B] text-xs tracking-[0.14em] uppercase text-[#DFCFC5] hover:border-[#D4AF6A]"
                >
                  <span>Next Chapter</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              )}
            </div>

            {chapterSummary?.canSubmit && !overview?.passed && (
              <button
                type="button"
                disabled={!allTwentyAnswered || submitting}
                onClick={() => void handleSubmitChapter()}
                className="min-h-[46px] inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-[#E5C47E]/75 bg-gradient-to-r from-[#34121B] to-[#240C13] text-xs tracking-[0.18em] uppercase text-[#FFF1CF] hover:from-[#441723] hover:to-[#2F1019] disabled:opacity-45 disabled:cursor-not-allowed transition-colors motion-reduce:transition-none cursor-pointer"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
                    <span>Evaluating Chapter…</span>
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>
                      Submit Chapter {detail.chapter.roman} ({answeredCount}/20)
                    </span>
                  </>
                )}
              </button>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
