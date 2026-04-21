import { version } from "../package.json";
import "./cards/elegoo-print-status-card/elegoo-print-status-card";
console.info("Elegoo Loaded: Print Status Card");

console.info(
  `%c🖨️ Elegoo Cards 🖨️ %c ${version}`,
  "color: #ffffff; background:rgb(109, 109, 109); padding: 5px; font-size: 1.2em;",
  "color:rgb(255, 255, 255); background: #FF6F00; font-size: 1.2em; padding: 5px"
);
