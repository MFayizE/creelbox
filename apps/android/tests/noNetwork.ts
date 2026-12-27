// The app looks for a new version by itself. Tests must not ask GitHub; one that needs an answer gives it.
globalThis.fetch = () => Promise.reject(new TypeError('No network in tests'))
