let _sentry_core = require("@sentry/core");
const require_debug_build = require("../debug-build.js");
const require_globalHandlers = require("../instrument/globalHandlers.js");
// src/tracing/spanErrorInstrumentation.ts
/**
* Ensure that global errors automatically set the active span status.
*/
function registerSpanErrorInstrumentation() {
	require_globalHandlers.addGlobalErrorHandler(setActiveRootSpanErrorStatus);
	require_globalHandlers.addGlobalUnhandledRejectionHandler(setActiveRootSpanErrorStatus);
}
function setActiveRootSpanErrorStatus() {
	const activeSpan = (0, _sentry_core.getActiveSpan)();
	const rootSpan = activeSpan && (0, _sentry_core.getRootSpan)(activeSpan);
	if (rootSpan) {
		const message = "internal_error";
		require_debug_build.DEBUG_BUILD && _sentry_core.debug.log(`[Tracing] Root span: ${message} -> Global error occurred`);
		rootSpan.setStatus({
			code: _sentry_core.SPAN_STATUS_ERROR,
			message
		});
	}
}
exports.registerSpanErrorInstrumentation = registerSpanErrorInstrumentation;

//# sourceMappingURL=spanErrorInstrumentation.js.map