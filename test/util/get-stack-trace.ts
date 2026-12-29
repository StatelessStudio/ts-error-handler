/**
 * Get a stack trace
 *
 * @returns Returns the trace
 */
export function getStackTrace(): string {
	try {
		throw new Error();
	}
	catch (e) {
		if (e instanceof Error && e.stack) {
			return e.stack;
		}

		throw e;
	}
}
