// Resolve API base with environment override, then same-host fallback to help when
// the frontend is opened on a different hostname/IP than localhost.
const resolvedBase = (() => {
	if (import.meta.env?.VITE_API_BASE_URL) return import.meta.env.VITE_API_BASE_URL;
	if (typeof window !== 'undefined' && window.location) {
		const { protocol, hostname } = window.location;
		return `${protocol}//${hostname}:5000/api`;
	}
	return 'http://localhost:5000/api';
})();

export const API_BASE = resolvedBase;
export const API_BASE_URL = API_BASE;
