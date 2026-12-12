import { LanguageProvider } from "./language";
import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { App } from "./App";
import { StoreProvider } from "./store/Store";
import "./styles/global.css";
import "./styles/motion.css";
import "./styles/syntax.css";
ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <BrowserRouter>
      <StoreProvider>
        <LanguageProvider><App /></LanguageProvider>
      </StoreProvider>
    </BrowserRouter>
  </React.StrictMode>,
);
