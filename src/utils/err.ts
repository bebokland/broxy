import { CommanderError } from "commander";

export class BroxyError extends CommanderError {
	static create(message: string, code?: string) {
		return new BroxyError(1, code ?? "BROXY_ERROR", message);
	}
}

export const ERR_NO_ENDPOINTS = BroxyError.create(
	"☹️ The bebok are disappointed, there's nothing to run",
	"NO_ENDPOINTS",
);

export const ERR_NO_DESTINATION = BroxyError.create(
	"🎯 The destination is not defined.",
	"NO_DESTINATION",
);
