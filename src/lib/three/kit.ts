import {
	BufferGeometry,
	ConeGeometry,
	CylinderGeometry,
	ExtrudeGeometry,
	Group,
	InstancedMesh,
	type Material,
	Matrix4,
	Mesh,
	MeshPhysicalMaterial,
	MeshStandardMaterial,
	Quaternion,
	Shape,
	SphereGeometry,
	Vector3
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';

const UP = new Vector3(0, 1, 0);

/** Materiales y piezas que comparten todas las escenas. Azul = velocidad; tinta = fuerza. */
export class Kit {
	readonly porcelain = new MeshPhysicalMaterial({ roughness: 0.42, clearcoat: 0.5 });
	readonly sky = new MeshPhysicalMaterial({ roughness: 0.4, clearcoat: 0.6 });
	readonly slate = new MeshStandardMaterial({ roughness: 0.7 });
	readonly coral = new MeshPhysicalMaterial({
		color: '#ff3a17',
		roughness: 0.28,
		clearcoat: 1,
		clearcoatRoughness: 0.12
	});
	readonly cobalt = new MeshPhysicalMaterial({ roughness: 0.3, clearcoat: 0.8 });
	readonly ink = new MeshStandardMaterial({ roughness: 0.4 });
	readonly chrome = new MeshStandardMaterial({ color: '#e8edf5', metalness: 1, roughness: 0.07 });
	readonly glass = new MeshPhysicalMaterial({
		color: '#ffffff',
		roughness: 0.05,
		transparent: true,
		opacity: 0.22,
		depthWrite: false
	});

	paint(dark: boolean) {
		this.porcelain.color.set(dark ? '#3a4672' : '#f3f6fd');
		this.sky.color.set(dark ? '#4b6be0' : '#7ba6ff');
		this.slate.color.set(dark ? '#141b38' : '#22305c');
		this.cobalt.color.set(dark ? '#5b8bff' : '#0a35ff');
		this.ink.color.set(dark ? '#ffffff' : '#0b1638');
	}

	mesh(geometry: BufferGeometry, material: Material, shadow = true) {
		const mesh = new Mesh(geometry, material);
		mesh.castShadow = shadow;
		mesh.receiveShadow = true;
		return mesh;
	}

	box(w: number, h: number, d: number, material: Material, radius = 0.06) {
		return this.mesh(new RoundedBoxGeometry(w, h, d, 5, radius), material);
	}

	/** Base de la maqueta, con la cara de arriba en y = 0. */
	slab(w: number, d: number) {
		const slab = this.box(w, 0.36, d, this.porcelain, 0.12);
		slab.position.y = -0.18;
		return slab;
	}

	cylinder(radius: number, length: number, material: Material, top = radius) {
		return this.mesh(new CylinderGeometry(top, radius, length, 40), material);
	}

	ball(radius: number, material: Material) {
		return this.mesh(new SphereGeometry(radius, 48, 32), material);
	}

	arrow(material: Material, name = '', radius = 0.055, gap = 0.24) {
		return new Arrow(this, material, name, radius, gap);
	}

	dots(count: number, radius: number, material: Material) {
		return new Dots(count, radius, material);
	}

	dispose() {
		for (const value of Object.values(this))
			if (value instanceof MeshStandardMaterial) value.dispose();
	}
}

/** Texto nítido pegado a un punto de la escena. */
export function mark(className = '', text = '') {
	const element = document.createElement('span');
	element.className = `mark ${className}`;
	element.textContent = text;
	const object = new CSS2DObject(element);
	return Object.assign(object, {
		write(value: string) {
			if (element.textContent !== value) element.textContent = value;
		}
	});
}

export class Arrow extends Group {
	readonly #shaft: Mesh;
	readonly #head: Mesh;
	readonly #name: ReturnType<typeof mark> | null = null;
	readonly #headLength: number;
	readonly #gap: number;

	constructor(kit: Kit, material: Material, name: string, radius: number, gap: number) {
		super();
		this.#gap = gap;
		this.#headLength = radius * 5.5;
		this.#shaft = kit.mesh(
			new CylinderGeometry(radius, radius, 1, 24).translate(0, 0.5, 0),
			material
		);
		this.#head = kit.mesh(new ConeGeometry(radius * 2.5, 1, 32).translate(0, -0.5, 0), material);
		this.add(this.#shaft, this.#head);
		if (name) {
			this.#name = mark(radius < 0.04 ? 'name minor' : 'name', name);
			this.add(this.#name);
		}
	}

	set(from: Vector3, vector: Vector3) {
		const length = vector.length();
		this.visible = length > 0.04;
		if (!this.visible) return;
		const head = Math.min(this.#headLength, length);
		this.position.copy(from);
		this.quaternion.setFromUnitVectors(UP, vector.clone().normalize());
		this.#shaft.scale.y = Math.max(length - head * 0.9, 0.001);
		this.#head.position.y = length;
		this.#head.scale.setScalar(1);
		this.#head.scale.y = head;
		this.#name?.position.set(0, length + this.#gap, 0);
	}
}

/** Muchas bolitas iguales en un solo dibujo. */
export class Dots extends InstancedMesh {
	readonly #matrix = new Matrix4();
	readonly #still = new Quaternion();

	constructor(count: number, radius: number, material: Material) {
		super(new SphereGeometry(radius, 20, 14), material, count);
		this.castShadow = true;
		this.frustumCulled = false;
	}

	put(points: { x: number; y: number; z?: number; size?: number }[]) {
		this.count = Math.min(points.length, this.instanceMatrix.count);
		for (let i = 0; i < this.count; i++) {
			const { x, y, z = 0, size = 1 } = points[i];
			this.#matrix.compose(new Vector3(x, y, z), this.#still, new Vector3(size, size, size));
			this.setMatrixAt(i, this.#matrix);
		}
		this.instanceMatrix.needsUpdate = true;
	}
}

/** Marcas y números en el borde delantero de la base. */
export class Ruler extends Group {
	readonly #marks = Array.from({ length: 16 }, () => mark('tick'));
	readonly #lines: Mesh[];

	constructor(kit: Kit, z: number) {
		super();
		this.position.z = z;
		this.#lines = this.#marks.map(() =>
			kit.mesh(new RoundedBoxGeometry(0.03, 0.02, 0.24), kit.slate, false)
		);
		this.#marks.forEach((m) => m.position.set(0, 0, 0.34));
		this.#lines.forEach((line, i) => line.add(this.#marks[i]));
		this.add(...this.#lines);
	}

	put(items: { x: number; text: string }[]) {
		this.#lines.forEach((line, i) => {
			line.visible = i < items.length;
			// CSS2DRenderer mira la visibilidad de cada marca, no solo la de su padre.
			this.#marks[i].visible = line.visible;
			if (!line.visible) return;
			line.position.x = items[i].x;
			this.#marks[i].write(items[i].text);
		});
	}
}

/** Prisma de cantos suaves a partir de su perfil, centrado en z. */
export function prism(points: [number, number][], depth: number) {
	const shape = new Shape();
	points.forEach(([x, y], i) => (i ? shape.lineTo(x, y) : shape.moveTo(x, y)));
	const geometry = new ExtrudeGeometry(shape, {
		depth: depth - 0.06,
		bevelSize: 0.03,
		bevelOffset: -0.03,
		bevelThickness: 0.03,
		bevelSegments: 3
	});
	return geometry.translate(0, 0, -depth / 2 + 0.03);
}

/** Rehace una geometría solo cuando cambian los datos que la definen. */
export function remake(mesh: Mesh, make: (...values: number[]) => BufferGeometry) {
	let key = '';
	return (...values: number[]) => {
		const next = values.join();
		if (next === key) return;
		key = next;
		mesh.geometry.dispose();
		mesh.geometry = make(...values);
	};
}
