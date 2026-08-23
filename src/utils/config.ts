import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { InvalidArgumentError } from "commander";
import { type Endpoint, parseEndpoint } from "./endpoint.js";

export type Configuration = [Endpoint, Endpoint][];

export function parseConfigFile(input: string): Configuration {
	let configJson = {};
	try {
		const path = resolve(input);
		const configFile = readFileSync(path, "utf-8");
		configJson = JSON.parse(configFile);
	} catch {
		throw new InvalidArgumentError(
			"Config file not found or it's not a JSON file.",
		);
	}

	return Object.entries<string>(configJson).map(([src, dst]) => [
		parseEndpoint(src),
		parseEndpoint(dst),
	]);
}
