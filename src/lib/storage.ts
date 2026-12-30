/** `localStorage` puede estar bloqueado; perder el avance no debe romper la app. */
export function recall<T>(key: string, fallback: T): T {
	try {
		const text = localStorage.getItem(key);
		return text === null ? fallback : (JSON.parse(text) as T);
	} catch {
		return fallback;
	}
}

export function remember(key: string, value: unknown) {
	try {
		localStorage.setItem(key, JSON.stringify(value));
	} catch {
		// Sin almacenamiento, el avance dura hasta recargar.
	}
}
