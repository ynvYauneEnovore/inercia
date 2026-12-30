/** Cifras significativas y coma decimal, como en los libros en español. */
export function num(value: number, digits = 3): string {
	const rounded = Number(value.toPrecision(digits));
	const text = Math.abs(value) < 1e-9 ? '0' : String(rounded);
	return text.replace('.', ',').replace('-', '−');
}

/** Para lecturas que cambian sin parar: nunca más de dos decimales. */
export const brief = (value: number) => num(Math.round(value * 100) / 100 || 0);

/** Como `num`, para LaTeX, que si no deja un espacio después de la coma. */
export const tex = (value: number, digits = 3) =>
	num(value, digits).replace(',', '{,}').replace('−', '-');

/** Acepta coma o punto decimal. Devuelve null si no es un número. */
export function parse(input: string): number | null {
	const text = input.trim().replace('−', '-').replace(',', '.');
	if (!/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(text)) return null;
	const value = Number(text);
	return Number.isFinite(value) ? value : null;
}

/** Separación «redonda» (1, 2 o 5 × 10ⁿ) para dividir un eje en unas `parts` partes. */
export function niceStep(span: number, parts: number): number {
	const raw = span / parts;
	const base = 10 ** Math.floor(Math.log10(raw));
	const factor = raw / base;
	return base * (factor <= 1 ? 1 : factor <= 2 ? 2 : factor <= 5 ? 5 : 10);
}

export function ticks(from: number, to: number, parts: number): number[] {
	const step = niceStep(to - from || 1, parts);
	const list: number[] = [];
	for (let i = Math.ceil(from / step - 1e-9); i * step <= to + step * 1e-6; i++)
		list.push(i * step);
	return list;
}
