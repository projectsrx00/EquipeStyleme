import "./data/seed";
import React from "react";
import ReactDOM from "react-dom";
import { Provider } from "react-redux";
import { BrowserRouter, HashRouter } from "react-router-dom";
import store from "./redux/store";
import App from "./App";
import { LanguageProvider } from "./i18n/LanguageContext";
import "./styles/global.css";

const USE_HASH_ROUTER = true;

const Router = USE_HASH_ROUTER ? HashRouter : BrowserRouter;

ReactDOM.render(
  <Provider store={store}>
    <LanguageProvider>
      <Router>
        <App />
      </Router>
    </LanguageProvider>
  </Provider>,
  document.getElementById("root")
);
