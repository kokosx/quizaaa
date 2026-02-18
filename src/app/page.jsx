"use client";

import { useRouter } from "next/navigation";
import { useContext } from "react";
import { quizContext } from "./context";

const page = () => {
  const router = useRouter();
  const { username, roomId, setUsername, setRoomId } = useContext(quizContext);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!username.trim() || !roomId.toString().trim()) return;
    router.push("/quiz");
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-950 px-4 py-10">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(14,165,233,0.22),transparent_45%),radial-gradient(circle_at_bottom,rgba(249,115,22,0.22),transparent_45%)]" />

      <form
        onSubmit={handleSubmit}
        action=""
        className="relative z-10 w-full max-w-md rounded-2xl border border-white/10 bg-slate-900/70 p-8 shadow-[0_20px_70px_rgba(0,0,0,0.45)] backdrop-blur-md"
      >
        <h1 className="text-3xl font-bold tracking-tight text-white">
          Join Quiz Room
        </h1>
        <p className="mt-2 text-sm text-slate-300">
          Enter your room ID and username to continue.
        </p>

        <div className="mt-8 space-y-5">
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-100">
              Room ID
            </span>
            <input
              value={roomId}
              onChange={(e) => setRoomId(e.target.value)}
              type="number"
              placeholder="e.g. 1024"
              className="w-full rounded-lg border border-slate-700 bg-slate-950/60 px-4 py-3 text-slate-100 placeholder:text-slate-500 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-400/30"
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-100">
              Username
            </span>
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              type="text"
              placeholder="Your name"
              className="w-full rounded-lg border border-slate-700 bg-slate-950/60 px-4 py-3 text-slate-100 placeholder:text-slate-500 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-400/30"
            />
          </label>
        </div>

        <button className="mt-7 w-full rounded-lg bg-linear-to-r from-sky-500 to-orange-500 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-sky-500/20 transition hover:brightness-110 focus:outline-none focus:ring-2 focus:ring-sky-300/50">
          Join the quiz
        </button>
      </form>
    </div>
  );
};

export default page;
