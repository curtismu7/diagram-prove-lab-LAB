import React from "react";
import { createRoot } from "react-dom/client";
import "./standalone-ui.css";
import "./top-menu/top-menu.css";
import "@xyflow/react/dist/style.css";
import "./components/JsonPane.css";
import "./components/VerifyMark.css";
import App from "./App.jsx";
import Embed from "./Embed.jsx";
import { isEmbedRequest } from "./embedMode.js";
import "./diagram-kit/controls/diagram-controls.css";
import "./app.css";

const embed = isEmbedRequest(window.location.search);
createRoot(document.getElementById("root")).render(embed ? <Embed /> : <App />);
