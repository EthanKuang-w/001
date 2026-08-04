"use client";

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { appendResponse, restartSession, saveSession, sessionKey } from "./storage";
import { useReadingVocabularyStore } from "./useReadingVocabularyStore";
import type { ReadingStudyDay, ReadingVocabularyIndex, ReadingSourceDay } from "./types";
import { ReadingRecognitionCard } from "./components/ReadingRecognitionCard";

const basePath = "/content/reading-vocabulary";

function BackButton({ onClick, label = "Back" }: { onClick: () => void; label?: string }) {
  return <button onClick={onClick} className="rounded-xl bg-white px-4 py-2 text-sm font-extrabold text-muted2 shadow-card hover:text-ink">← {label}</button>;
}

function Loading() {
  return <div className="py-24 text-center font-bold text-muted1">Loading the reading vocabulary course…</div>;
}

function ErrorMessage({ message }: { message: string }) {
  return <div className="mx-auto mt-20 max-w-xl rounded-2xl bg-white p-8 text-center font-bold text-red shadow-card">{message}</div>;
}

function Home({ index, openDay }: { index: ReadingVocabularyIndex; openDay: (day: number) => void }) {
  const { progress, responses } = useReadingVocabularyStore();
  const completedSessions = Object.values(progress.sessions).filter((item) => item.completed).length;
  const completedDays = index.studyDays.filter((day) =>
    Array.from({ length: 3 }, (_, i) => progress.sessions[sessionKey(day.studyDay, `source-day-${String(day.sourceDayStart + i).padStart(2, "0")}`)]?.completed).every(Boolean)
  ).length;
  const described = responses.filter((item) => item.response === "described").length;
  const unknown = responses.filter((item) => item.response === "unknown").length;

  return (
    <div>
      <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div><h1 className="text-[28px] font-black text-ink">Reading Vocabulary</h1><p className="mt-1 text-sm font-bold text-muted1">20 days · 3 reading sessions per day · meanings first, spelling separate</p></div>
        <div className="rounded-2xl bg-[#171d35] px-5 py-3 text-sm font-extrabold text-white">Day {Math.min(completedDays + 1, 20)} of 20</div>
      </div>
      <div className="mb-7 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[['Days complete', `${completedDays}/20`], ['Sessions complete', `${completedSessions}/60`], ['Descriptions saved', String(described)], ['Marked unknown', String(unknown)]].map(([label, value]) => (
          <div key={label} className="rounded-[18px] bg-white p-5 shadow-card"><div className="text-[26px] font-black text-ink">{value}</div><div className="text-xs font-bold text-muted1">{label}</div></div>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {index.studyDays.map((day) => {
          const completed = Array.from({ length: 3 }, (_, i) => progress.sessions[sessionKey(day.studyDay, `source-day-${String(day.sourceDayStart + i).padStart(2, "0")}`)]?.completed).filter(Boolean).length;
          return <button key={day.studyDay} onClick={() => openDay(day.studyDay)} className="group rounded-[22px] bg-white p-5 text-left shadow-card transition hover:-translate-y-1 hover:shadow-popCard">
            <div className="mb-4 flex items-center justify-between"><span className="rounded-xl bg-[#eee8ff] px-3 py-1 text-xs font-black text-purple">DAY {day.studyDay}</span><span className="text-xs font-extrabold text-muted1">{completed}/3 sessions</span></div>
            <div className="min-h-[44px] text-base font-black leading-snug text-ink">{day.titles.join(" · ")}</div>
            <div className="mt-3 text-xs font-bold text-muted1">Source Days {day.sourceDayStart}–{day.sourceDayEnd} · {day.vocabularyCount} words</div>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-[#e9ecf3]"><div className="h-full rounded-full bg-purple transition-all" style={{ width: `${completed / 3 * 100}%` }} /></div>
          </button>;
        })}
      </div>
      <SavedResponses responses={responses} />
    </div>
  );
}

function SavedResponses({ responses }: { responses: ReturnType<typeof useReadingVocabularyStore>["responses"] }) {
  const [open, setOpen] = useState(false);
  return <section className="mt-8 rounded-[22px] bg-white p-5 shadow-card">
    <button onClick={() => setOpen(!open)} className="flex w-full items-center justify-between text-left"><span className="font-black text-ink">Saved recognition notes ({responses.length})</span><span className="font-black text-muted1">{open ? "−" : "+"}</span></button>
    {open && <div className="mt-4 max-h-[420px] space-y-3 overflow-auto pr-2">
      {responses.length === 0 ? <p className="text-sm font-bold text-muted1">Your typed descriptions and unknown choices will be stored here.</p> : [...responses].reverse().map((item) => <div key={item.id} className="rounded-xl bg-[#f6f7fb] p-4">
        <div className="flex flex-wrap items-center gap-2"><strong className="text-ink">{item.word}</strong><span className={`rounded-lg px-2 py-0.5 text-[11px] font-black ${item.response === 'described' ? 'bg-[#e9f8e8] text-green2' : 'bg-[#fff0f1] text-red'}`}>{item.response === "described" ? "DESCRIBED" : "UNKNOWN"}</span><span className="text-[11px] font-bold text-muted1">Day {item.studyDay}</span></div>
        {item.description && <p className="mt-2 whitespace-pre-wrap text-sm font-semibold leading-relaxed text-muted2">{item.description}</p>}
      </div>)}
    </div>}
  </section>;
}

function DayView({ data, goHome, openArticle }: { data: ReadingStudyDay; goHome: () => void; openArticle: (session: number) => void }) {
  const { progress } = useReadingVocabularyStore();
  return <div className="mx-auto max-w-4xl">
    <BackButton onClick={goHome} label="All 20 days" />
    <div className="my-7"><div className="text-xs font-black tracking-widest text-purple">STUDY DAY {data.studyDay}</div><h1 className="mt-2 text-[28px] font-black text-ink">Three reading sessions</h1><p className="mt-1 text-sm font-bold text-muted1">Read the passage first, then describe every word you recognize.</p></div>
    <div className="space-y-4">{data.sourceDays.map((source, index) => {
      const saved = progress.sessions[sessionKey(data.studyDay, source.id)];
      const pct = saved?.completed ? 100 : Math.round(((saved?.cardIndex || 0) / source.vocabulary.length) * 100);
      return <button key={source.id} onClick={() => openArticle(index + 1)} className="flex w-full flex-col gap-4 rounded-[22px] bg-white p-6 text-left shadow-card transition hover:-translate-y-0.5 sm:flex-row sm:items-center sm:justify-between">
        <div><div className="text-xs font-black text-purple">SESSION {index + 1} · SOURCE DAY {source.originalDay}</div><div className="mt-1 text-xl font-black text-ink">{source.title}</div><div className="mt-1 text-sm font-bold text-muted1">{source.category} · {source.vocabulary.length} words</div></div>
        <div className="min-w-[150px]"><div className="mb-2 text-right text-xs font-extrabold text-muted1">{saved?.completed ? "Complete" : saved ? "Continue" : "Not started"}</div><div className="h-2 overflow-hidden rounded-full bg-[#e9ecf3]"><div className="h-full bg-purple" style={{ width: `${pct}%` }} /></div></div>
      </button>;
    })}</div>
  </div>;
}

function ArticleView({ studyDay, source, session, back, begin }: { studyDay: number; source: ReadingSourceDay; session: number; back: () => void; begin: () => void }) {
  const [language, setLanguage] = useState<"en" | "zh">("en");
  const { progress } = useReadingVocabularyStore();
  const saved = progress.sessions[sessionKey(studyDay, source.id)];
  return <div className="mx-auto max-w-4xl">
    <BackButton onClick={back} label={`Day ${studyDay}`} />
    <article className="mt-5 rounded-[26px] bg-white p-6 shadow-card sm:p-9">
      <div className="flex flex-col gap-4 border-b border-[#eceef4] pb-5 sm:flex-row sm:items-start sm:justify-between"><div><div className="text-xs font-black tracking-widest text-purple">SESSION {session} · SOURCE DAY {source.originalDay}</div><h1 className="mt-2 text-[28px] font-black text-ink">{source.title}</h1><p className="mt-1 text-sm font-bold text-muted1">{source.category} · {source.vocabulary.length} target words</p></div>
      <div className="flex rounded-xl bg-[#eef1f6] p-1">{([['en','English'],['zh','中文']] as const).map(([value,label]) => <button key={value} onClick={() => setLanguage(value)} className={`rounded-lg px-4 py-2 text-xs font-black ${language === value ? 'bg-white text-ink shadow-sm' : 'text-muted1'}`}>{label}</button>)}</div></div>
      <div className="my-7 space-y-5 text-[16px] font-semibold leading-8 text-[#3e465b]">{(language === "en" ? source.englishArticle : source.chineseArticle).map((paragraph, index) => <p key={index}>{paragraph}</p>)}</div>
      <div className="rounded-2xl bg-[#f7f4ff] p-4 text-sm font-bold text-muted2">Recognition is not spelling: choose “I know” only if you can explain the meaning in your own words. No automatic judgment is made in this version.</div>
      <button onClick={begin} className="mt-5 w-full rounded-2xl bg-purple px-6 py-4 font-black text-white shadow-[0_8px_18px_rgba(130,89,244,.25)] hover:brightness-105">{saved ? (saved.completed ? "Review this session" : `Continue at word ${saved.cardIndex + 1}`) : "Start recognition"}</button>
    </article>
  </div>;
}

function Recognition({ studyDay, source, back, finish }: { studyDay: number; source: ReadingSourceDay; back: () => void; finish: () => void }) {
  const { progress, refresh } = useReadingVocabularyStore();
  const saved = progress.sessions[sessionKey(studyDay, source.id)];
  const initialIndex = saved?.completed ? 0 : Math.min(saved?.cardIndex || 0, source.vocabulary.length - 1);
  const [index, setIndex] = useState(initialIndex);
  const [revealed, setRevealed] = useState(saved?.pendingUnknownWordId === source.vocabulary[initialIndex]?.id);
  const busy = useRef(false);
  const card = source.vocabulary[index];

  async function persist(cardIndex: number, completed: boolean, pendingUnknownWordId: string | null) {
    await saveSession({ studyDay, sourceDayId: source.id, cardIndex, completed, pendingUnknownWordId, updatedAt: new Date().toISOString() });
    refresh();
  }
  async function record(response: "described" | "unknown", description: string | null) {
    await appendResponse({ id: `${card.id}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, studyDay, sourceDayId: source.id, wordId: card.id, canonicalWord: card.canonicalWord, word: card.word, response, description, createdAt: new Date().toISOString() });
  }
  async function advance() {
    if (index + 1 >= source.vocabulary.length) { await persist(source.vocabulary.length, true, null); finish(); return; }
    const next = index + 1; await persist(next, false, null); setIndex(next); setRevealed(false); busy.current = false;
  }
  async function describe(description: string) {
    if (busy.current) return; busy.current = true; await record("described", description); await advance();
  }
  async function dontKnow() {
    if (busy.current || revealed) return; busy.current = true; await record("unknown", null); await persist(index, false, card.id); setRevealed(true); busy.current = false;
  }
  async function continueAfterReveal() { if (busy.current) return; busy.current = true; await advance(); }

  return <ReadingRecognitionCard card={card} index={index} total={source.vocabulary.length} sourceTitle={source.title} revealed={revealed} onBack={back} onDescribe={describe} onDontKnow={dontKnow} onContinue={continueAfterReveal} />;
}

function Results({ studyDay, source, backToDay, restart }: { studyDay: number; source: ReadingSourceDay; backToDay: () => void; restart: () => void }) {
  const { responses } = useReadingVocabularyStore();
  const sessionResponses = responses.filter((item) => item.studyDay === studyDay && item.sourceDayId === source.id);
  return <div className="mx-auto max-w-xl rounded-[28px] bg-white p-8 text-center shadow-popCard sm:p-12"><div className="text-5xl">✓</div><h1 className="mt-4 text-[30px] font-black text-ink">Session saved</h1><p className="mt-2 text-sm font-bold text-muted1">{source.title} · {source.vocabulary.length} words completed</p><div className="my-7 grid grid-cols-2 gap-3"><div className="rounded-2xl bg-[#edf9ec] p-5"><div className="text-2xl font-black text-green2">{sessionResponses.filter(x => x.response === 'described').length}</div><div className="text-xs font-bold text-muted1">Descriptions</div></div><div className="rounded-2xl bg-[#fff1f2] p-5"><div className="text-2xl font-black text-red">{sessionResponses.filter(x => x.response === 'unknown').length}</div><div className="text-xs font-bold text-muted1">Unknown</div></div></div><div className="flex flex-col gap-3 sm:flex-row"><button onClick={backToDay} className="flex-1 rounded-2xl bg-purple px-5 py-3 font-black text-white">Back to Day {studyDay}</button><button onClick={restart} className="flex-1 rounded-2xl border-2 border-[#e3e6ee] px-5 py-3 font-black text-muted2">Restart session</button></div></div>;
}

function VocabularyInner() {
  const router = useRouter();
  const params = useSearchParams();
  const studyDay = Number(params.get("studyDay")) || 0;
  const session = Number(params.get("session")) || 0;
  const stage = params.get("stage") || "day";
  const [index, setIndex] = useState<ReadingVocabularyIndex | null>(null);
  const [data, setData] = useState<ReadingStudyDay | null>(null);
  const [error, setError] = useState("");

  useEffect(() => { fetch(`${basePath}/index.json`).then(r => { if (!r.ok) throw new Error(); return r.json(); }).then(setIndex).catch(() => setError("Could not load the local vocabulary index.")); }, []);
  useEffect(() => {
    if (!studyDay || studyDay < 1 || studyDay > 20) { setData(null); return; }
    setData(null); setError("");
    fetch(`${basePath}/study-day-${String(studyDay).padStart(2, "0")}.json`).then(r => { if (!r.ok) throw new Error(); return r.json(); }).then(setData).catch(() => setError(`Could not load Study Day ${studyDay}.`));
  }, [studyDay]);
  const source = useMemo(() => data?.sourceDays[session - 1], [data, session]);
  const go = (query = "") => router.push(`/vocabulary${query}`);

  if (error) return <ErrorMessage message={error} />;
  if (!index || (studyDay && !data)) return <Loading />;
  if (!studyDay) return <Home index={index} openDay={(day) => go(`?studyDay=${day}`)} />;
  if (!session) return <DayView data={data!} goHome={() => go()} openArticle={(value) => go(`?studyDay=${studyDay}&session=${value}&stage=article`)} />;
  if (!source) return <ErrorMessage message="This reading session does not exist." />;
  if (stage === "article") return <ArticleView studyDay={studyDay} source={source} session={session} back={() => go(`?studyDay=${studyDay}`)} begin={() => go(`?studyDay=${studyDay}&session=${session}&stage=recognition`)} />;
  if (stage === "results") return <Results studyDay={studyDay} source={source} backToDay={() => go(`?studyDay=${studyDay}`)} restart={async () => { await restartSession(studyDay, source.id); go(`?studyDay=${studyDay}&session=${session}&stage=recognition`); }} />;
  return <Recognition studyDay={studyDay} source={source} back={() => go(`?studyDay=${studyDay}&session=${session}&stage=article`)} finish={() => go(`?studyDay=${studyDay}&session=${session}&stage=results`)} />;
}

export function VocabularyPractice() { return <Suspense fallback={<Loading />}><VocabularyInner /></Suspense>; }
