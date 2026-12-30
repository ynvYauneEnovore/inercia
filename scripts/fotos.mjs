// Fotografía cada escena sin fondo para las tarjetas de la portada.
// Uso: npm run build && npm run preview, y en otra terminal: npm run fotos
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const { chromium } = createRequire(import.meta.url)('playwright');
// Sin argumentos fotografía todos; si no, solo los temas pedidos.
const all = [
	'vectores',
	'mru',
	'mrua',
	'caida-libre',
	'tiro-parabolico',
	'movimiento-circular',
	'plano-inclinado',
	'energia',
	'choques'
];
const themes = process.argv.length > 2 ? process.argv.slice(2) : all;
const folder = mkdtempSync(join(tmpdir(), 'fotos-'));
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });

/** @param {string} slug */
async function shoot(slug) {
	const page = await browser.newPage({
		viewport: { width: 1000, height: 640 },
		colorScheme: 'light',
		reducedMotion: 'reduce'
	});
	await page.goto(`http://localhost:4173/${slug}`);
	// Todo transparente menos el lienzo, que pasa a ocupar la ventana sin bordes tapados.
	await page.addStyleTag({
		content: `html, body, .lab { background: none !important }
			header, .dock, .panel, .marks { display: none !important }
			.view { position: fixed !important; inset: 0; height: auto !important }`
	});
	await page.waitForSelector('.ready canvas');
	await page.waitForTimeout(1200);
	const png = join(folder, `${slug}.png`);
	await page.screenshot({ path: png, omitBackground: true });
	const webp = `src/lib/assets/temas/${slug}.webp`;
	execFileSync('convert', [
		png,
		'-trim',
		'-resize',
		'880x540',
		'-gravity',
		'center',
		'-background',
		'none',
		'-extent',
		'1000x640',
		'-quality',
		'86',
		webp
	]);
	await page.close();
}

for (let i = 0; i < themes.length; i += 3) await Promise.all(themes.slice(i, i + 3).map(shoot));
await browser.close();
