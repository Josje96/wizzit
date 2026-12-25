import { createApp } from "vue";
import App from "./App.vue";
import { bringOldProgress } from "./lib/move.ts";
import "./style.css";

await bringOldProgress();
createApp(App).mount("#app");
