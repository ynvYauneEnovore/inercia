import {
	AmbientLight,
	Box3,
	DirectionalLight,
	Group,
	Mesh,
	NeutralToneMapping,
	type Object3D,
	PerspectiveCamera,
	Plane,
	PlaneGeometry,
	PMREMGenerator,
	Raycaster,
	Scene,
	ShadowMaterial,
	Vector2,
	Vector3,
	WebGLRenderer
} from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { CSS2DRenderer } from 'three/addons/renderers/CSS2DRenderer.js';
import { Kit } from './kit';

export interface Handle {
	object: Object3D;
	/** Recibe el punto señalado sobre el plano de arrastre. */
	move: (point: Vector3) => void;
	drop?: () => void;
}

/** Lo que arma cada escena. */
export interface Build {
	/** Caja que siempre debe verse completa. */
	box: Box3;
	/** Desde dónde se mira, respecto del centro de la caja. */
	view: Vector3;
	handles?: Handle[];
	plane?: Plane;
	/** Movimiento propio. Mientras exista, se dibuja sin parar. */
	tick?: (seconds: number) => void;
}

/** Bordes tapados por la interfaz, en píxeles. */
export interface Inset {
	top: number;
	right: number;
	bottom: number;
	left: number;
}

const FOV = 26;

/** Cámara, luz de estudio y arrastre. Solo dibuja cuando algo cambió y la escena está a la vista. */
export class Stage {
	readonly scene = new Scene();
	readonly kit = new Kit();
	readonly #renderer: WebGLRenderer;
	readonly #labels = new CSS2DRenderer();
	readonly #camera = new PerspectiveCamera(FOV, 1, 0.1, 200);
	readonly #controls: OrbitControls;
	readonly #world = new Group();
	readonly #key = new DirectionalLight('#ffffff', 2.6);
	readonly #fill = new AmbientLight('#cfe0ff', 0.5);
	readonly #shade = new ShadowMaterial({ opacity: 0.2 });
	readonly #abort = new AbortController();
	readonly #resize: ResizeObserver;
	readonly #watch: IntersectionObserver;
	readonly #calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
	#build: Build | null = null;
	#inset: Inset = { top: 0, right: 0, bottom: 0, left: 0 };
	#frame = 0;
	#last = 0;
	#intro = 1;
	#visible = true;
	#held: Handle | null = null;

	constructor(readonly host: HTMLElement) {
		this.#renderer = new WebGLRenderer({ antialias: true, alpha: true });
		this.#renderer.shadowMap.enabled = true;
		this.#renderer.toneMapping = NeutralToneMapping;
		this.#renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
		host.append(this.#renderer.domElement, this.#labels.domElement);
		this.#labels.domElement.className = 'marks';

		const pmrem = new PMREMGenerator(this.#renderer);
		this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.03).texture;
		pmrem.dispose();

		this.#key.position.set(-6, 10, 6);
		this.#key.castShadow = true;
		this.#key.shadow.mapSize.set(2048, 2048);
		this.#key.shadow.radius = 5;
		this.#key.shadow.normalBias = 0.03;
		Object.assign(this.#key.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, far: 30 });
		const floor = new Mesh(new PlaneGeometry(60, 60), this.#shade);
		floor.rotation.x = -Math.PI / 2;
		floor.position.y = -0.36;
		floor.receiveShadow = true;
		this.scene.add(this.#key, this.#fill, floor, this.#world);

		this.#controls = new OrbitControls(this.#camera, this.#renderer.domElement);
		this.#controls.enableZoom = false;
		this.#controls.enablePan = false;
		this.#controls.enableDamping = true;
		this.#controls.rotateSpeed = 0.6;
		this.#controls.addEventListener('change', () => this.draw());
		this.#renderer.domElement.style.touchAction = 'pan-y';
		this.#listen();

		this.#resize = new ResizeObserver(() => this.#fitCanvas());
		this.#resize.observe(host);
		this.#watch = new IntersectionObserver(([entry]) => {
			this.#visible = entry.isIntersecting;
			this.draw();
		});
		this.#watch.observe(host);
	}

	show(make: (kit: Kit) => Build & { objects: Object3D[] }) {
		const build = make(this.kit);
		this.#world.add(...build.objects);
		this.#build = build;
		this.#intro = this.#calm ? 1 : 0;
		const center = build.box.getCenter(new Vector3());
		this.#controls.target.copy(center);
		this.#camera.position.copy(center).addScaledVector(build.view.clone().normalize(), 20);
		const polar = build.view.angleTo(new Vector3(0, 1, 0));
		this.#controls.minPolarAngle = Math.max(0.12, polar - 0.6);
		this.#controls.maxPolarAngle = Math.min(1.54, polar + 0.6);
		this.#controls.minAzimuthAngle = -0.95;
		this.#controls.maxAzimuthAngle = 0.95;
		this.draw();
	}

	set inset(inset: Inset) {
		this.#inset = inset;
		this.draw();
	}

	set dark(dark: boolean) {
		this.kit.paint(dark);
		this.scene.environmentIntensity = dark ? 0.35 : 0.4;
		this.#key.intensity = dark ? 2 : 2.1;
		this.#fill.intensity = dark ? 0.2 : 0.35;
		this.#shade.opacity = dark ? 0.55 : 0.34;
		this.draw();
	}

	/** Pide un cuadro; varias llamadas seguidas dibujan uno solo. */
	draw() {
		if (this.#frame || !this.#visible || this.#abort.signal.aborted) return;
		this.#frame = requestAnimationFrame((now) => this.#render(now));
	}

	#render(now: number) {
		this.#frame = 0;
		const build = this.#build;
		if (!build) return;
		// Tras una pausa larga, el primer cuadro no debe saltar.
		const seconds = Math.min((now - this.#last) / 1000, 0.05);
		this.#last = now;
		if (this.#intro < 1) this.#intro = Math.min(1, this.#intro + seconds / 1.3);
		build.tick?.(seconds);
		this.#controls.update();
		this.#frameBox(build.box);
		this.#renderer.render(this.scene, this.#camera);
		this.#labels.render(this.scene, this.#camera);
		if (build.tick || this.#intro < 1) this.draw();
	}

	/** Acerca la cámara lo justo para que la caja entre en la parte que la interfaz deja libre. */
	#frameBox(box: Box3) {
		const w = this.host.clientWidth || 1;
		const h = this.host.clientHeight || 1;
		const { top, right, bottom, left } = this.#inset;
		const freeW = Math.max(w - left - right, 80);
		const freeH = Math.max(h - top - bottom, 80);
		const tan = Math.tan((FOV * Math.PI) / 360);
		const tanV = tan * (freeH / h);
		const tanH = tan * (freeW / h);

		const target = this.#controls.target;
		const back = this.#camera.position.clone().sub(target).normalize();
		const side = new Vector3(0, 1, 0).cross(back).normalize();
		const up = back.clone().cross(side);
		let distance = 1;
		for (const x of [box.min.x, box.max.x])
			for (const y of [box.min.y, box.max.y])
				for (const z of [box.min.z, box.max.z]) {
					const corner = new Vector3(x, y, z).sub(target);
					const depth = corner.dot(back);
					distance = Math.max(
						distance,
						depth + Math.abs(corner.dot(side)) / tanH,
						depth + Math.abs(corner.dot(up)) / tanV
					);
				}
		const ease = 1 - (1 - this.#intro) ** 4;
		this.#camera.position.copy(target).addScaledVector(back, distance * (1.35 - 0.35 * ease));
		this.#camera.lookAt(target);
		this.#camera.setViewOffset(w, h, (right - left) / 2, (bottom - top) / 2, w, h);
	}

	#fitCanvas() {
		const { clientWidth: w, clientHeight: h } = this.host;
		if (!w || !h) return;
		this.#camera.aspect = w / h;
		this.#renderer.setSize(w, h);
		this.#labels.setSize(w, h);
		this.draw();
	}

	#listen() {
		const canvas = this.#renderer.domElement;
		const { signal } = this.#abort;
		const ray = new Raycaster();
		const aim = (x: number, y: number) => {
			const r = canvas.getBoundingClientRect();
			ray.setFromCamera(
				new Vector2(((x - r.left) / r.width) * 2 - 1, 1 - ((y - r.top) / r.height) * 2),
				this.#camera
			);
		};
		const find = (x: number, y: number) => {
			aim(x, y);
			return (
				this.#build?.handles?.find(({ object }) => ray.intersectObject(object, true).length) ?? null
			);
		};
		canvas.addEventListener(
			'pointerdown',
			(event) => {
				this.#held = find(event.clientX, event.clientY);
				if (!this.#held) return;
				// Antes que OrbitControls, para que arrastrar un objeto no gire la cámara.
				event.stopImmediatePropagation();
				canvas.setPointerCapture(event.pointerId);
				canvas.style.cursor = 'grabbing';
			},
			{ signal, capture: true }
		);
		canvas.addEventListener(
			'pointermove',
			(event) => {
				if (!this.#held) {
					if (event.pointerType === 'mouse' && !event.buttons)
						canvas.style.cursor = find(event.clientX, event.clientY) ? 'grab' : 'default';
					return;
				}
				aim(event.clientX, event.clientY);
				const plane = this.#build?.plane;
				const point = plane && ray.ray.intersectPlane(plane, new Vector3());
				if (point) this.#held.move(point);
				this.draw();
			},
			{ signal }
		);
		const drop = () => {
			this.#held?.drop?.();
			this.#held = null;
			canvas.style.cursor = 'default';
		};
		canvas.addEventListener('pointerup', drop, { signal });
		canvas.addEventListener('pointercancel', drop, { signal });
		// Con el dedo, lo vertical desplaza la página salvo que se tome un objeto.
		canvas.addEventListener(
			'touchstart',
			(event) => {
				const touch = event.touches[0];
				if (find(touch.clientX, touch.clientY)) event.preventDefault();
			},
			{ signal, passive: false }
		);
	}

	dispose() {
		this.#abort.abort();
		cancelAnimationFrame(this.#frame);
		this.#resize.disconnect();
		this.#watch.disconnect();
		this.#controls.dispose();
		this.scene.traverse((object) => {
			if (object instanceof Mesh) (object as Mesh).geometry.dispose();
		});
		this.scene.environment?.dispose();
		this.kit.dispose();
		this.#renderer.dispose();
		this.#renderer.domElement.remove();
		this.#labels.domElement.remove();
	}
}
