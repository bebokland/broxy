import { ok } from "node:assert/strict";
import { InvalidArgumentError } from "commander";

export type Endpoint = {
	host: string;
	port: number;
};

/**
 * Parses the srting representation of the endpoint and returns the Endpoint struct.
 * @param input - The string reporesentation of an endpoint, e.g. localhost:1234.
 * @param portOverwrite - Overwrites the output with the provided port number.
 */
export function parseEndpoint(input: string, portOverwrite?: number): Endpoint {
	try {
		const value = input.trim().replace(/^https?:\/\//i, "");
		const u = new URL(`http://${value}`);
		let hostname = u.hostname;
		if (hostname === "127.0.0.1") hostname = "localhost";
		const port = portOverwrite ?? (u.port ? Number(u.port) : 80);
		return {
			host: hostname,
			port,
		};
	} catch {
		throw new InvalidArgumentError(`Invalid endpoint: ${input}`);
	}
}

export function parseRoute(input: string): [Endpoint, Endpoint] {
	const parts = input.split("=").map((e) => e.trim());
	if (parts.length !== 2 || parts.some((e) => !e)) {
		throw new InvalidArgumentError(
			`Invalid endpoints: ${input}. Please use format of SOURCE_HOSTNAME:SOURCE_PORT=DESTINATION_HOSTNAME:DESTINATION_PORT`,
		);
	}

	ok(parts[0], new InvalidArgumentError(`Invalid endpoint: ${parts[0]}`));
	ok(parts[1], new InvalidArgumentError(`Invalid endpoint: ${parts[1]}`));

	return [parseEndpoint(parts[0]), parseEndpoint(parts[1])] as [
		Endpoint,
		Endpoint,
	];
}
