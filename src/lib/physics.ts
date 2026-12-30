/** Física de los simuladores. Unidades del SI; los ángulos entran y salen en grados. */

export const G = 9.81;

export const rad = (deg: number) => (deg * Math.PI) / 180;
export const deg = (r: number) => (r * 180) / Math.PI;

export interface Vec {
	x: number;
	y: number;
}

export const polar = (r: number, angle: number): Vec => ({
	x: r * Math.cos(rad(angle)),
	y: r * Math.sin(rad(angle))
});
export const add = (a: Vec, b: Vec): Vec => ({ x: a.x + b.x, y: a.y + b.y });
export const norm = (v: Vec) => Math.hypot(v.x, v.y);
/** Dirección entre 0° y 360°, desde +x en sentido antihorario. */
export const direction = (v: Vec) => (deg(Math.atan2(v.y, v.x)) + 360) % 360;

export const position = (v0: number, a: number, t: number) => v0 * t + 0.5 * a * t * t;
export const velocity = (v0: number, a: number, t: number) => v0 + a * t;

export function projectile(v0: number, angle: number, h: number) {
	const v = polar(v0, angle);
	const flight = (v.y + Math.sqrt(v.y * v.y + 2 * G * h)) / G;
	return {
		vx: v.x,
		vy: v.y,
		flight,
		range: v.x * flight,
		top: h + (v.y * v.y) / (2 * G),
		at: (t: number) => ({
			x: v.x * t,
			y: h + v.y * t - 0.5 * G * t * t,
			vx: v.x,
			vy: v.y - G * t
		})
	};
}

/** Bloque soltado en un plano inclinado. El roce cinético nunca supera al estático. */
export function incline(m: number, angle: number, muS: number, muK: number) {
	const weight = m * G;
	const pull = weight * Math.sin(rad(angle));
	const normal = weight * Math.cos(rad(angle));
	const holdMax = muS * normal;
	const slides = pull > holdMax + 1e-9;
	const friction = slides ? Math.min(muK, muS) * normal : pull;
	return { weight, pull, normal, holdMax, slides, friction, a: slides ? (pull - friction) / m : 0 };
}

export const RAMP_ANGLE = 35;

/** Rampa lisa de altura h seguida de un piso horizontal con roce, hasta detenerse. */
export function ramp(m: number, h: number, mu: number) {
	const down = G * Math.sin(rad(RAMP_ANGLE));
	const length = h / Math.sin(rad(RAMP_ANGLE));
	const base = h / Math.tan(rad(RAMP_ANGLE));
	const speed = Math.sqrt(2 * G * h);
	const tRamp = speed / down;
	const tFloor = speed / (mu * G);
	const energy = m * G * h;
	return {
		length,
		base,
		speed,
		energy,
		stop: h / mu,
		duration: tRamp + tFloor,
		at(t: number) {
			if (t < tRamp) {
				const s = 0.5 * down * t * t;
				const v = down * t;
				const kinetic = 0.5 * m * v * v;
				return {
					x: s * Math.cos(rad(RAMP_ANGLE)),
					y: h - s * Math.sin(rad(RAMP_ANGLE)),
					v,
					kinetic,
					potential: energy - kinetic,
					heat: 0,
					onRamp: true
				};
			}
			const u = Math.min(t - tRamp, tFloor);
			const v = Math.max(0, speed - mu * G * u);
			const kinetic = 0.5 * m * v * v;
			return {
				x: base + speed * u - 0.5 * mu * G * u * u,
				y: 0,
				v,
				kinetic,
				potential: 0,
				heat: energy - kinetic,
				onRamp: false
			};
		}
	};
}

/** Choque frontal en una recta. `e` va de 0 (quedan unidos) a 1 (elástico). */
export function collision(m1: number, m2: number, v1: number, v2: number, e: number) {
	const collides = v1 > v2;
	const momentum = m1 * v1 + m2 * v2;
	const center = momentum / (m1 + m2);
	const u1 = collides ? center - (e * m2 * (v1 - v2)) / (m1 + m2) : v1;
	const u2 = collides ? center + (e * m1 * (v1 - v2)) / (m1 + m2) : v2;
	const before = 0.5 * m1 * v1 * v1 + 0.5 * m2 * v2 * v2;
	const after = 0.5 * m1 * u1 * u1 + 0.5 * m2 * u2 * u2;
	return { collides, momentum, u1, u2, before, after, lost: before - after };
}

/** A sale de x = 0 y B de x = d, ambos a velocidad constante. */
export function meeting(va: number, vb: number, d: number) {
	const meets = va > vb;
	const t = meets ? d / (va - vb) : Infinity;
	return { meets, t, x: meets ? va * t : Infinity };
}

/** Movimiento vertical con y hacia arriba, hasta tocar el suelo. */
export function fall(v0: number, h: number, g: number) {
	const impact = Math.sqrt(v0 * v0 + 2 * g * h);
	return {
		impact,
		flight: (v0 + impact) / g,
		top: v0 > 0 ? h + (v0 * v0) / (2 * g) : h,
		at: (t: number) => ({ y: h + v0 * t - 0.5 * g * t * t, v: v0 - g * t })
	};
}

/** Giro con aceleración angular constante. Si frena, termina al detenerse. */
export function spin(w0: number, alpha: number, R: number) {
	const LONG = 8;
	const still = w0 === 0 && alpha <= 0;
	const duration = still ? 0 : alpha < 0 ? Math.min(LONG, -w0 / alpha) : LONG;
	return {
		duration,
		at(t: number) {
			const w = still ? 0 : w0 + alpha * t;
			return {
				angle: still ? 0 : w0 * t + 0.5 * alpha * t * t,
				w,
				v: w * R,
				ac: w * w * R,
				at: still ? 0 : alpha * R
			};
		}
	};
}
