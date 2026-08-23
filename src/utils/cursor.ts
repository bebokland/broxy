const CURSOR_STATE = {
	hidden: false,
};

export function hideCursor() {
	if (CURSOR_STATE.hidden) return;

	CURSOR_STATE.hidden = true;
	process.stdout.write("\u001B[?25l");
}

export function showCursor() {
	if (!CURSOR_STATE.hidden) return;

	CURSOR_STATE.hidden = false;
	process.stdout.write("\u001B[?25h");
}
