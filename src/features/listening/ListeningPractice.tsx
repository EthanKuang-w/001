"use client";

import { ResultsPanel } from "@/components/ResultsPanel";
import { ListeningExercise } from "./components/ListeningExercise";
import { ListeningPicker } from "./components/ListeningPicker";
import { useListeningSession } from "./useListeningSession";

export function ListeningPractice() {
  const session = useListeningSession();

  if (session.stage === "results") {
    return (
      <ResultsPanel
        headline="Listening Done!"
        xp={session.results.xp}
        correct={session.results.correct}
        wrongItems={session.results.wrongItems}
        onRetry={() => session.startSession(null, null)}
      />
    );
  }

  if (session.stage === "exercise") {
    return (
      <ListeningExercise
        label={session.label}
        answers={session.answers}
        setAnswers={session.setAnswers}
        submitted={session.submitted}
        audioPlaying={session.audioPlaying}
        audioElapsed={session.audioElapsed}
        onToggleAudio={session.toggleAudio}
        onSubmit={session.submit}
        onFinish={session.finish}
      />
    );
  }

  return (
    <ListeningPicker
      selectedBook={session.selectedBook}
      selectedTest={session.selectedTest}
      onSelectBook={session.selectBook}
      onToggleTest={session.toggleTest}
      onStartSession={session.startSession}
    />
  );
}
