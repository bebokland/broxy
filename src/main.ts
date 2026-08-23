import { Command } from "commander";
import colors from "yoctocolors";
import pkg from "../package.json" with { type: "json" };
import { run } from "./actions/run.js";
import { parseConfigFile } from "./utils/config.js";
import { type Endpoint, parseRoute } from "./utils/endpoint.js";
import { displaySplashScreen } from "./utils/splash-screen.js";

import "./utils/exit.js";

displaySplashScreen();

const program = new Command();

program.configureOutput({
	writeOut(str) {
		process.stdout.write(str);
	},
	writeErr(str) {
		process.stderr.write(str);
	},
	outputError(str, write) {
		write(`${colors.red(str)}`);
	},
});

program.name("broxy").description(pkg.description).version(pkg.version);

program.showSuggestionAfterError(true);

program
	.command("run")
	.alias("r")
	.description("Start a proxy server for the specified endpoints.")
	.argument(
		"[endpoints...]",
		"Source and destination of a proxy route in a SOURCE_HOSTNAME:SOURCE_PORT=DESTINATION_HOSTNAME:DESTINATION_PORT, e.g. my-awesome-website:80=localhost:8080",
		(value, previous): [Endpoint, Endpoint][] => {
			return [...(previous ?? []), parseRoute(value)];
		},
	)
	.option(
		"-c, --config <CONFIG_FILE>",
		"A path to the config file.",
		parseConfigFile,
	)
	.action(run(program));

program.parse();
