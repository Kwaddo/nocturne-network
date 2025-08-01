// import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./globals.css";
import App from "./App.tsx";

(function () {
  const theme = localStorage.getItem("theme");
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const finalTheme = theme || (prefersDark ? "dark" : "light");
  document.documentElement.classList.toggle("dark", finalTheme === "dark");
  localStorage.setItem("theme", finalTheme);
})();

createRoot(document.getElementById("root")!).render(<App />);
