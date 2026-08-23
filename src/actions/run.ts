import { createServer } from "node:http";
import { createInterface } from "node:readline/promises";
import type { Command } from "commander";
import colors from "yoctocolors";
import { createProxyServer } from "../proxy/proxy.js";
import type { Configuration } from "../utils/config.js";
import { type Endpoint, parseEndpoint } from "../utils/endpoint.js";
import { ERR_NO_ENDPOINTS } from "../utils/err.js";
import { createSpinner } from "../utils/spinner.js";

type Routes = [Endpoint, Endpoint][];

const printEndpoint = (endpoint: Endpoint) =>
	`${colors.blue(`${endpoint.host}:${endpoint.port}`)}`;

export const run =
	(program: Command) =>
	async (routes: Routes, options: { config?: Configuration }) => {
		routes = [...(routes ?? []), ...(options.config ?? [])];
		if (routes.length === 0) {
			program.error(ERR_NO_ENDPOINTS.message);
		}

		const listeners = new Map<number, Map<string, Endpoint>>();
		for (const [src, dst] of routes) {
			const perPort = listeners.get(src.port) ?? new Map<string, Endpoint>();
			const origin = perPort.get(src.host);
			if (origin != null) {
				console.log(
					`${colors.yellow(`⚠`)} Ignoring route ${printEndpoint(src)} -> ${printEndpoint(dst)}, the source endpoint is already taken by ${printEndpoint(src)} -> ${printEndpoint(origin)}`,
				);
			} else {
				perPort.set(src.host, dst);
				listeners.set(src.port, perPort);
			}
		}

		console.log(
			`${colors.blue(`⚒`)} The beboks will create ${listeners.size} shafts: ${[...listeners.keys()].map((s) => colors.bgGray(colors.green(String(s)))).join(", ")}`,
		);
		for (const [port, routes] of listeners) {
			console.log(colors.bgGray(colors.green(String(port))));
			for (const [hostname, destnation] of routes) {
				console.log(
					`├ ${colors.blue(hostname)} -> ${printEndpoint(destnation)}`,
				);
			}
		}

		const rl = createInterface(process.stdin, process.stdout, undefined, false);
		try {
			let answer = (await rl.question("👆 Is it ok? [Y/n]")) || "y";
			if (answer.trim().length === 0) answer = "y";
			if (answer.trim().toLowerCase() !== "y") {
				program.error("No problemo!");
			}
		} finally {
			rl.close();
		}

		const spinner = createSpinner();
		spinner.start();

		// const proxy = httpProxy.createProxyServer({});
		const proxy = createProxyServer();

		for (const [port, routes] of listeners) {
			const srv = createServer((req, res) => {
				const { host } = parseEndpoint(req.headers.host || "");
				const dst = routes.get(host);
				if (!dst) {
					spinner.write(
						"Weren't we supposed to catch this one as well? 🤷‍♂️ Ok, here come the next one.",
					);
					res.statusCode = 400;
					res.end("🛑 There aren't the beboks you're looking for.\n");
				} else {
					spinner.write(
						`📦 ${printEndpoint({ host, port })} ➡ ${printEndpoint(dst)}`,
					);
					proxy.web(req, res, {
						destination: dst,
					});
				}
			});
			srv.listen(port);
		}
	};
