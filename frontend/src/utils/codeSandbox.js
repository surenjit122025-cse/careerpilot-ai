/**
 * Runs JavaScript code inside a restricted Web Worker (no DOM, cookie, or localStorage access)
 * with a strict execution timeout to guard against infinite loops.
 */
export function runJavaScriptInSandbox(code, { timeoutMs = 2500 } = {}) {
  return new Promise((resolve) => {
    const trimmed = String(code || '').trim();
    if (!trimmed) {
      resolve({ ok: false, logs: [], error: 'Write some JavaScript code to run.', durationMs: 0 });
      return;
    }

    if (typeof Worker === 'undefined' || typeof Blob === 'undefined' || typeof URL.createObjectURL !== 'function') {
      resolve({
        ok: false,
        logs: [],
        error: 'Web Worker sandbox is unavailable in this environment.',
        durationMs: 0,
      });
      return;
    }

    const workerSource = `
      self.onmessage = function (e) {
        const start = performance.now();
        const logs = [];
        const formatVal = (v) => {
          if (typeof v === 'string') return v;
          try { return JSON.stringify(v); } catch { return String(v); }
        };
        const sandboxConsole = {
          log: (...args) => logs.push(args.map(formatVal).join(' ')),
          info: (...args) => logs.push(args.map(formatVal).join(' ')),
          warn: (...args) => logs.push('[warn] ' + args.map(formatVal).join(' ')),
          error: (...args) => logs.push('[error] ' + args.map(formatVal).join(' ')),
        };
        try {
          const fn = new Function('console', e.data.code);
          const result = fn(sandboxConsole);
          if (result !== undefined) {
            logs.push('=> ' + formatVal(result));
          }
          self.postMessage({
            ok: true,
            logs,
            durationMs: Math.round((performance.now() - start) * 100) / 100,
          });
        } catch (err) {
          self.postMessage({
            ok: false,
            logs,
            error: err && err.message ? err.message : String(err),
            durationMs: Math.round((performance.now() - start) * 100) / 100,
          });
        }
      };
    `;

    const blob = new Blob([workerSource], { type: 'application/javascript' });
    const blobUrl = URL.createObjectURL(blob);
    const worker = new Worker(blobUrl);

    let settled = false;
    const cleanup = () => {
      try {
        worker.terminate();
      } catch {}
      try {
        URL.revokeObjectURL(blobUrl);
      } catch {}
    };

    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve({
        ok: false,
        logs: [],
        error: `Execution timed out after ${timeoutMs}ms (possible infinite loop).`,
        durationMs: timeoutMs,
      });
    }, timeoutMs);

    worker.onmessage = (event) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      cleanup();
      resolve(event.data);
    };

    worker.onerror = (err) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      cleanup();
      resolve({
        ok: false,
        logs: [],
        error: err?.message || 'Sandbox execution error',
        durationMs: 0,
      });
    };

    worker.postMessage({ code: trimmed });
  });
}
