import { remember } from './storage';

/** La misma clave que lee src/app.html antes del primer pintado. */
const KEY = 'inercia-theme';

/** Día o noche: lo que diga el sistema hasta que alguien elija. */
class Theme {
	dark = $state(false);

	/** Sigue el atributo de la página y al sistema, venga de donde venga el cambio. */
	watch() {
		const root = document.documentElement;
		const system = matchMedia('(prefers-color-scheme: dark)');
		const read = () => {
			const chosen = root.dataset.theme;
			this.dark = chosen ? chosen === 'dark' : system.matches;
		};
		read();
		const observer = new MutationObserver(read);
		observer.observe(root, { attributeFilter: ['data-theme'] });
		system.addEventListener('change', read);
		return () => {
			observer.disconnect();
			system.removeEventListener('change', read);
		};
	}

	toggle() {
		const next = this.dark ? 'light' : 'dark';
		document.documentElement.dataset.theme = next;
		remember(KEY, next);
	}
}

export const theme = new Theme();
