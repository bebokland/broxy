import type {
	IncomingHttpHeaders,
	IncomingMessage,
	RequestOptions,
	ServerResponse,
} from "node:http";
import http from "node:http";
import * as fr from "follow-redirects";
import pkg from "../../package.json" with { type: "json" };
import type { Endpoint } from "../utils/endpoint.js";

type ProxyServerOptions = {
	destination: Endpoint;
	timeout?: number;
	followRedirects?: boolean;
	rewriteHostHeaders?: boolean;
};

type Request = IncomingMessage;
type Response = ServerResponse<IncomingMessage>;

const TIMEOUT = 100_000;

const HOP_BY_HOP_HEADERS = new Set([
	"connection",
	"keep-alive",
	"proxy-authenticate",
	"proxy-authorization",
	"te",
	"trailer",
	"transfer-encoding",
	"upgrade",
]);

function filterProxyHeaders(headers: IncomingHttpHeaders) {
	const connection = headers.connection
		?.split(",")
		.map((header) => header.trim().toLowerCase())
		.filter(Boolean);

	const excluded = new Set([...HOP_BY_HOP_HEADERS, ...(connection ?? [])]);

	return Object.fromEntries(
		Object.entries(headers).filter(
			([name]) => !excluded.has(name.toLowerCase()),
		),
	);
}

export function createProxyServer() {
	return {
		web: (
			aRequest: Request,
			aResponse: Response,
			options: ProxyServerOptions,
		) => {
			const agent = options.followRedirects ? fr.http : http;

			const aHeaders = filterProxyHeaders(aRequest.headers);
			if (options.rewriteHostHeaders) {
				aHeaders.host = `${options.destination.host}:${options.destination.port}`;
			}

			const requestOptions: RequestOptions = {
				method: aRequest.method,
				hostname: options.destination.host,
				port: options.destination.port,
				headers: {
					...aHeaders,
					"x-forwarded-by": `${pkg.name}@${pkg.version}`,
				},
				path: aRequest.url ?? "",
			};
			const bRequest = agent.request(
				requestOptions,
				(bResponse: IncomingMessage) => {
					const headers = filterProxyHeaders(bResponse.headers);

					if (aRequest.httpVersion === "1.0") {
						delete headers["transfer-encoding"];
					}

					if (aRequest.httpVersionMajor !== 2) {
						headers.connection =
							aRequest.headers.connection ??
							(aRequest.httpVersion === "1.0" ? "close" : "keep-alive");
					}

					for (const [name, value] of Object.entries(headers)) {
						if (value !== undefined) {
							aResponse.setHeader(name, value);
						}
					}

					aResponse.statusCode = bResponse.statusCode ?? 502;
					bResponse.on("error", () => {
						if (!aResponse.destroyed) aResponse.destroy();
					});

					bResponse.pipe(aResponse);
				},
			);

			bRequest.setTimeout(options.timeout ?? TIMEOUT, () => {
				bRequest.destroy();
			});

			bRequest.on("error", () => {
				if (!aResponse.destroyed) aResponse.destroy();
			});

			aRequest.on("error", () => {
				if (!bRequest.destroyed) bRequest.destroy();
			});

			aRequest.on("close", () => {
				if (!aRequest.complete && !bRequest.destroyed) {
					bRequest.destroy();
				}
			});

			aResponse.on("close", () => {
				if (!aResponse.writableFinished && !bRequest.destroyed) {
					bRequest.destroy();
				}
			});

			aRequest.pipe(bRequest);
		},
	};
}
