"use client";

import { useContext, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { io } from "socket.io-client";
import { quizContext } from "./../context";

const quiz = () => {
  const { username, roomId } = useContext(quizContext);
  const router = useRouter();
  const socketRef = useRef(null);
  const timerRef = useRef(null);

  const [connected, setConnected] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [question, setQuestion] = useState(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [answerResult, setAnswerResult] = useState(null);
  const [scores, setScores] = useState([]);
  const [winner, setWinner] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!username?.trim() || !roomId?.toString().trim()) {
      router.push("/");
      return;
    }

    const serverUrl = "127.0.0.1:5001";
    const socket = io(serverUrl);
    socketRef.current = socket;

    socket.on("connect", () => {
      setConnected(true);
      setError("");
      socket.emit("joinRoom", roomId, username);
    });

    socket.on("disconnect", () => {
      setConnected(false);
    });

    socket.on("connect_error", () => {
      setError("Unable to connect to quiz server.");
    });

    socket.on("message", (message) => {
      setStatusMessage(message);
    });

    socket.on("newQuestion", (payload) => {
      setWinner("");
      setAnswerResult(null);
      setSelectedAnswer(null);
      setQuestion({
        text: payload.question,
        answers: payload.answers,
      });
      setTimeLeft(payload.timer || 10);
    });

    socket.on("answerResult", (payload) => {
      setAnswerResult(payload);
      setScores(payload.scores || []);
    });

    socket.on("gameOver", (payload) => {
      setWinner(payload.winner);
    });

    return () => {
      clearInterval(timerRef.current);
      socket.disconnect();
    };
  }, [roomId, router, username]);

  useEffect(() => {
    if (timeLeft <= 0) {
      clearInterval(timerRef.current);
      return;
    }

    clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setTimeLeft((previous) => {
        if (previous <= 1) {
          clearInterval(timerRef.current);
          return 0;
        }
        return previous - 1;
      });
    }, 1000);

    return () => clearInterval(timerRef.current);
  }, [timeLeft]);

  const submitAnswer = (index) => {
    if (!socketRef.current || !connected || selectedAnswer !== null || winner)
      return;
    setSelectedAnswer(index);
    socketRef.current.emit("submitAnswer", roomId, index);
  };

  const myScore = scores.find((player) => player.name === username)?.score ?? 0;

  return (
    <div className="min-h-screen bg-slate-950 px-4 py-8 text-white">
      <div className="mx-auto max-w-3xl rounded-2xl border border-white/10 bg-slate-900/70 p-6 shadow-[0_20px_70px_rgba(0,0,0,0.45)] backdrop-blur-md">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm text-slate-300">Player: {username}</p>
            <p className="text-sm text-slate-300">Room: {roomId}</p>
          </div>
          <div className="rounded-full border border-slate-700 px-3 py-1 text-sm">
            {connected ? "Connected" : "Connecting..."}
          </div>
        </div>

        {error ? (
          <p className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-200">
            {error}
          </p>
        ) : null}

        {statusMessage ? (
          <p className="mb-4 rounded-lg border border-sky-500/30 bg-sky-500/10 px-3 py-2 text-sm text-sky-200">
            {statusMessage}
          </p>
        ) : null}

        {winner ? (
          <div className="mb-5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4">
            <p className="text-lg font-semibold">Game over</p>
            <p className="mt-1 text-emerald-200">Winner: {winner}</p>
          </div>
        ) : null}

        {question ? (
          <div>
            <div className="mb-4 flex items-center justify-between">
              <h1 className="text-xl font-semibold">{question.text}</h1>
              <span className="rounded-md border border-slate-700 bg-slate-950/50 px-2 py-1 text-sm">
                {timeLeft}s
              </span>
            </div>

            <div className="grid gap-3">
              {question.answers.map((answer, index) => (
                <button
                  key={`${answer}-${index}`}
                  onClick={() => submitAnswer(index)}
                  disabled={selectedAnswer !== null || !!winner}
                  className={`w-full rounded-lg border px-4 py-3 text-left transition ${
                    selectedAnswer === index
                      ? "border-sky-400 bg-sky-500/20"
                      : "border-slate-700 bg-slate-950/60 hover:border-slate-500"
                  } ${selectedAnswer !== null || winner ? "cursor-not-allowed opacity-80" : ""}`}
                >
                  {answer}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <p className="text-slate-300">Waiting for question...</p>
        )}

        <div className="mt-6 rounded-xl border border-white/10 bg-slate-950/60 p-4">
          <div className="mb-3 flex items-center justify-between">
            <p className="font-semibold">Scoreboard</p>
            <p className="text-sm text-sky-300">Your score: {myScore}</p>
          </div>
          {scores.length > 0 ? (
            <div className="space-y-1 text-sm">
              {scores
                .slice()
                .sort((a, b) => b.score - a.score)
                .map((player) => (
                  <p key={player.name} className="flex justify-between">
                    <span>{player.name}</span>
                    <span>{player.score}</span>
                  </p>
                ))}
            </div>
          ) : (
            <p className="text-sm text-slate-300">Scores will appear after first answer.</p>
          )}
        </div>

        {answerResult ? (
          <div className="mt-6 rounded-xl border border-white/10 bg-slate-950/60 p-4">
            <p className="font-medium">
              {answerResult.playerName}{" "}
              {answerResult.isCorrect
                ? "answered correctly"
                : "answered incorrectly"}
            </p>
            <p className="mt-1 text-sm text-slate-300">
              Correct answer index: {answerResult.correctAnswer}
            </p>
          </div>
        ) : null}
      </div>
    </div>
  );
};

export default quiz;
