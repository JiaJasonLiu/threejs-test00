import * as THREE from 'three';

export class WebGL {
    constructor(canvas) {
        this.canvas = canvas;
        this.scene = new THREE.Scene();
        
        this.sizes = { width: window.innerWidth, height: window.innerHeight };
        
        this.initCamera();
        this.initRenderer();
        this.initLights();
        this.createDonut();
        
        window.addEventListener('resize', () => this.resize());
    }

    initCamera() {
        this.camera = new THREE.PerspectiveCamera(75, this.sizes.width / this.sizes.height, 0.1, 100);
        this.camera.position.z = 5;
        this.scene.add(this.camera);
    }

    initRenderer() {
        this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, alpha: true, antialias: true });
        this.renderer.setSize(this.sizes.width, this.sizes.height);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    }

    initLights() {
        const ambientLight = new THREE.AmbientLight(0xffffff, 1);
        this.scene.add(ambientLight);

        const pinkLight = new THREE.DirectionalLight(0xff16c0, 1.5);
        pinkLight.position.set(2, 7, 10)
        this.scene.add(pinkLight);

        const blueLight = new THREE.DirectionalLight(0x00ffff, 1);
        blueLight.position.set(-2, -2, 2);
        this.scene.add(blueLight);
    }

    createDonut() {
        this.geometry = new THREE.TorusGeometry(1.2, 0.4, 32, 100);
        this.material = new THREE.MeshStandardMaterial({ 
            color: 0x222222, 
            roughness: 0.1, 
            metalness: 0.8 
        });
        this.donut = new THREE.Mesh(this.geometry, this.material);
        this.scene.add(this.donut);
    }

    render() {
        // Constant background rotation for ambient life
        // this.donut.rotation.y += 0.005;
        // this.donut.rotation.x += 0.005
        // this.mesh.rotation.z += 0.005
        this.renderer.render(this.scene, this.camera);
    }

    resize() {
        this.sizes.width = window.innerWidth;
        this.sizes.height = window.innerHeight;
        this.camera.aspect = this.sizes.width / this.sizes.height;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(this.sizes.width, this.sizes.height);
    }
}