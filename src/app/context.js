"use client";

import { createContext, useState } from "react";

export const quizContext = createContext({
  username: "",
  roomId: "",
  setUsername: () => {},
  setRoomId: () => {},
});

export const QuizProvider = ({ children }) => {
  const [username, setUsername] = useState("");
  const [roomId, setRoomId] = useState("");

  return (
    <quizContext.Provider value={{ username, roomId, setUsername, setRoomId }}>
      {children}
    </quizContext.Provider>
  );
};
