import colors from "yoctocolors";
import { showCursor } from "./cursor.js";

const signals = ["SIGINT", "SIGTERM"];

function goodbye() {
	showCursor();
	// process.stdout.write(colors.yellow("\n👋 Ciao!"));
	console.log(colors.yellow("\n👋 Ciao!"));
}

process.on("exit", goodbye);

for (const sig of signals) {
	process.on(sig, () => {
		process.exit(1);
	});
}
