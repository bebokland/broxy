import type { WriteStream } from "node:tty";
import colors from "yoctocolors";
import { hideCursor, showCursor } from "./cursor.js";

const LINE_LENGHT = 80;
const COLORS = ["red", "green", "yellow", "blue"] as const;
const FRAMES = ["🬪", "🬜", "🬛", "🬚", "🬴", "🬶", "🬱", "🬗", "🬕", "🬑", "🬖", "🬞"];
const PREFIX = "";

function* getNextFrame(frames: string[]) {
	let idx = 0;
	while (true) {
		if (idx >= frames.length) {
			idx = 0;
		}

		yield frames[idx] ?? " ";
		idx++;
	}
}

function* getRandomFrame(frames: string[]) {
	while (true) {
		const c = Math.floor(Math.random() * COLORS.length);
		const idx = Math.floor(Math.random() * frames.length);
		const clr = COLORS[c] as (typeof COLORS)[number];
		const f = frames[idx] ?? " ";
		const colorized = colors[clr](f);
		yield colorized;
	}
}

enum FrameResolver {
	Next = "next",
	Random = "random",
}

const FRAME_RESOLVER_MAP = {
	[FrameResolver.Next]: getNextFrame,
	[FrameResolver.Random]: getRandomFrame,
};

type SpinnerOptions = {
	frames: string[];
	interval: number;
	length: number;
	limit: number;
	resolver: FrameResolver;
	stream: WriteStream;
};

const DEFAULT_SPINNER_OPTIONS: SpinnerOptions = {
	frames: FRAMES,
	interval: 200,
	length: 4,
	limit: 0,
	resolver: FrameResolver.Random,
	stream: process.stdout,
};

type SpinnerState = {
	msg: string;
	count: number;
	status: "running" | "stopped";
};

type SpinnerActions = {
	write: (msg: string) => void;
	reset: (persist?: boolean) => void;
	start: (msg?: string) => void;
	stop: (persist?: boolean) => void;
};

type CreateSpinnerResult = SpinnerActions & { state: Readonly<SpinnerState> };
export function createSpinner(
	_options?: Partial<SpinnerOptions>,
): CreateSpinnerResult {
	const options = { ...DEFAULT_SPINNER_OPTIONS, ...(_options ?? {}) };

	let intervalId: NodeJS.Timeout;
	const state: SpinnerState = {
		msg: "",
		count: 0,
		status: "stopped",
	};

	const outputStream = options.stream;
	const resolver = FRAME_RESOLVER_MAP[options.resolver](options.frames);
	const frames = () =>
		Array(options.length)
			.fill("")
			.map(() => resolver.next().value);
	const divider = " ";

	const clearLine = () => {
		const spinnerLength = PREFIX.length + options.length + divider.length;
		const lineLen = Math.max(spinnerLength + state.msg.length, LINE_LENGHT);
		outputStream.write(" ".repeat(lineLen));
	};

	const writeLine = () => {
		const framesString = frames().join("");
		const line = `\r${PREFIX}${framesString}${divider}${state.msg}`;
		outputStream.write(line);
	};

	const startSpinner = () =>
		setInterval(() => {
			if (options.limit && state.count >= options.limit) {
				stop();
				return;
			}

			clearLine();
			writeLine();
			state.count++;
		}, options.interval);

	const start = (msg?: string) => {
		if (state.status === "running") return;

		state.status = "running";
		hideCursor();
		if (msg) state.msg = msg;
		intervalId = startSpinner();
	};

	const stop = (persist = false) => {
		state.status = "stopped";
		clearInterval(intervalId);
		if (!persist) clearLine();
		showCursor();
	};

	const reset = (persist = false) => {
		state.count = 0;
		if (!persist) clearLine();
	};

	return {
		write(msg: string) {
			state.msg = msg;
		},
		reset,
		start,
		stop,
		state: state as Readonly<SpinnerState>,
	};
}
