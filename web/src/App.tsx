import { useEffect, useRef } from "react";
import * as THREE from "three";

function App() {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);

    useEffect(() => {
        if (!canvasRef.current) {
            return;
        }

        const canvas = canvasRef.current;

        const renderer = new THREE.WebGLRenderer({
            canvas,
            antialias: true,
        });
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        // renderer.toneMapping = THREE.ACESFilmicToneMapping;
        // renderer.toneMappingExposure = 1.0;
        renderer.setPixelRatio(window.devicePixelRatio);

        const scene = new THREE.Scene();

        const camera = new THREE.PerspectiveCamera(
            70,
            window.innerWidth / window.innerHeight,
            0.01,
            10
        );
        camera.position.z = 1;

        const geometry = new THREE.SphereGeometry(0.54, 32, 32);
        const material = new THREE.MeshPhongMaterial({
            // wireframe: cantrue,
            map: new THREE.TextureLoader().load("earth.jpeg")
        });
        const mesh = new THREE.Mesh(geometry, material);
        scene.add(mesh);

        const ambientlight = new THREE.AmbientLight(0xffffff, 0.8);
        scene.add(ambientlight);
        
        const pointerlight =  new THREE.PointLight(0xffffff,0.9);
        pointerlight.position.set(5,3,5);
        scene.add(pointerlight);

        const starGeometry =  new THREE.SphereGeometry(5,64,64);
        const starMaterial = new THREE.MeshBasicMaterial({
            map: new THREE.TextureLoader().load('texture/galaxy.png'),
            side: THREE.BackSide
        });

        const starMesh = new THREE.Mesh(starGeometry,starMaterial);
        scene.add(starMesh);

        let isDragging = false;
        let prevX = 0;
        let prevY = 0;

        const onPointerDown = (e: PointerEvent) => {
            isDragging = true;
            prevX = e.clientX;
            prevY = e.clientY;
        };

        const onPointerMove = (e: PointerEvent) => {
            if (!isDragging) {
                return;
            }

            const deltaX = e.clientX - prevX;
            const deltaY = e.clientY - prevY;

            mesh.rotation.y += deltaX * 0.01;
            mesh.rotation.x += deltaY * 0.01;

            prevX = e.clientX;
            prevY = e.clientY;
        };

        const onPointerUp = () => {
            isDragging = false;
        };

        canvas.addEventListener("pointerdown", onPointerDown);
        canvas.addEventListener("pointermove", onPointerMove);
        canvas.addEventListener("pointerup", onPointerUp);
        canvas.addEventListener("pointerleave", onPointerUp);

        const resize = () => {
            const width = window.innerWidth;
            const height = window.innerHeight;

            camera.aspect = width / height;
            camera.updateProjectionMatrix();
            renderer.setSize(width, height, false);
        };

        resize();
        window.addEventListener("resize", resize);

        let frameId: number;

        const animate = () => {
            renderer.render(scene, camera);
            frameId = requestAnimationFrame(animate);
        };

        frameId = requestAnimationFrame(animate);

        return () => {
            cancelAnimationFrame(frameId);
            window.removeEventListener("resize", resize);

            canvas.removeEventListener("pointerdown", onPointerDown);
            canvas.removeEventListener("pointermove", onPointerMove);
            canvas.removeEventListener("pointerup", onPointerUp);
            canvas.removeEventListener("pointerleave", onPointerUp);

            geometry.dispose();
            material.dispose();
            renderer.dispose();
        };
    }, []);

    return (
        <div className="app size-full">
            <canvas ref={canvasRef} />
        </div>
    );
}

export default App;
