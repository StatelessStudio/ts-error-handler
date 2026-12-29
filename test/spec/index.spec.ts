import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { defaultOptions, setupErrorHandling } from '../../src';

import { getStackTrace } from '../util/get-stack-trace';

describe('index', () => {
	const handler = vi.fn();
	let originalFormatter: typeof Error.prepareStackTrace;
	let originalTraceLimit: number;

	beforeEach(() => {
		originalFormatter = Error.prepareStackTrace;
		originalTraceLimit = Error.stackTraceLimit;
	});

	afterEach(() => {
		Error.prepareStackTrace = originalFormatter;
		Error.stackTraceLimit = originalTraceLimit;
		process.removeListener('uncaughtException', defaultOptions.handler);
		process.removeListener('unhandledRejection', defaultOptions.handler);
		process.removeListener('uncaughtException', handler);
		process.removeListener('unhandledRejection', handler);
	});

	it('uses the default handler and trace limit when options are omitted', () => {
		setupErrorHandling({});

		expect(process.listeners('uncaughtException')).toContain(
			defaultOptions.handler
		);
		expect(process.listeners('unhandledRejection')).toContain(
			defaultOptions.handler
		);
		expect(Error.stackTraceLimit).toBe(defaultOptions.traceLimit);
		expect(Error.prepareStackTrace).not.toBe(originalFormatter);
	});

	it('uses defaults for explicitly undefined options', () => {
		setupErrorHandling({
			handler: undefined,
			traceLimit: undefined,
			justMyCode: undefined,
		});

		expect(process.listeners('uncaughtException')).toContain(
			defaultOptions.handler
		);
		expect(process.listeners('unhandledRejection')).toContain(
			defaultOptions.handler
		);
		expect(Error.stackTraceLimit).toBe(defaultOptions.traceLimit);
		expect(Error.prepareStackTrace).not.toBe(originalFormatter);
	});

	it('uses a custom handler and trace limit and can disable filtering', () => {
		setupErrorHandling({
			handler,
			traceLimit: 0,
			justMyCode: false,
		});

		expect(process.listeners('uncaughtException')).toContain(handler);
		expect(process.listeners('unhandledRejection')).toContain(handler);
		expect(Error.stackTraceLimit).toBe(0);
		expect(Error.prepareStackTrace).toBe(originalFormatter);
	});

	it('sets stack trace to "Just My Code"', () => {
		setupErrorHandling({
			justMyCode: true,
			includeJsFiles: true,
		});

		const trace = getStackTrace();

		expect(trace).toContain('get-stack-trace');
		expect(trace).not.toContain('node_modules');
		expect(trace).not.toContain('internal/');
	});

	it('allows filtering of .js extension', () => {
		setupErrorHandling({
			justMyCode: true,
			includeJsFiles: false,
		});

		const trace = getStackTrace();

		expect(trace).not.toContain('.js');
	});
});
