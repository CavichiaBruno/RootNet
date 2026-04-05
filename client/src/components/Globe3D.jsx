import { useEffect, useRef, useCallback, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

const EARTH_RADIUS = 10;
const EARTH_SEGMENTS = 64;
const CAMERA_FOV = 75;
const CAMERA_NEAR = 0.1;
const CAMERA_FAR = 1000;
const CAMERA_Z = -20;
const MIN_DISTANCE = 12;
const MAX_DISTANCE = 30;
const ROTATION_SPEED = 0.0005;
const STAR_ROTATION_SPEED = 0.0002;

// ── Mock real-time collaboration activity ─────────────────────────────────
const ACTIVITY_POOL = [
  { user: 'Mike R.', action: 'removed invasive species', location: 'São Paulo, Brazil', lat: -23.55, lng: -46.63, color: '#ef4444', timeAgo: '2h ago' },
  { user: 'Aisha K.', action: 'planted 12 native trees', location: 'Nairobi, Kenya', lat: -1.29, lng: 36.82, color: '#22c55e', timeAgo: '45m ago' },
  { user: 'Carlos M.', action: 'documented ecosystem recovery', location: 'Guatemala City', lat: 14.63, lng: -90.51, color: '#60a5fa', timeAgo: '1h ago' },
  { user: 'Lina S.', action: 'installed erosion control', location: 'Medellín, Colombia', lat: 6.25, lng: -75.56, color: '#f59e0b', timeAgo: '3h ago' },
  { user: 'Raj P.', action: 'planted mangrove seedlings', location: 'Mumbai, India', lat: 19.08, lng: 72.88, color: '#22c55e', timeAgo: '30m ago' },
  { user: 'Sophie T.', action: 'removed invasive vines', location: 'Sydney, Australia', lat: -33.87, lng: 151.21, color: '#ef4444', timeAgo: '4h ago' },
  { user: 'Tomás G.', action: 'restored wetland area', location: 'Buenos Aires, Argentina', lat: -34.60, lng: -58.38, color: '#14b8a6', timeAgo: '1h ago' },
  { user: 'Mei L.', action: 'planted native wildflowers', location: 'Chengdu, China', lat: 30.57, lng: 104.07, color: '#22c55e', timeAgo: '5h ago' },
  { user: 'Fatima A.', action: 'documented 8 bird species', location: 'Marrakech, Morocco', lat: 31.63, lng: -8.00, color: '#60a5fa', timeAgo: '2h ago' },
  { user: 'Jonas B.', action: 'cleared plastic waste from shore', location: 'Stockholm, Sweden', lat: 59.33, lng: 18.07, color: '#a78bfa', timeAgo: '6h ago' },
];

function latLngToVector3(lat, lng, radius = EARTH_RADIUS) {
  const phi = ((90 - lat) * Math.PI) / 180;
  const theta = ((lng + 180) * Math.PI) / 180;
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta),
  );
}

function vector3ToLatLng(point, radius = EARTH_RADIUS) {
  const normalized = point.clone().normalize().multiplyScalar(radius);
  const lat = 90 - (Math.acos(normalized.y / radius) * 180) / Math.PI;
  let lng = ((Math.atan2(normalized.z, -normalized.x) * 180) / Math.PI) - 180;
  if (lng < -180) lng += 360;
  if (lng > 180) lng -= 360;
  return { lat, lng };
}

export default function Globe3D({ onLocationSelect, selectedCoords }) {
  const containerRef = useRef(null);
  const sceneRef = useRef(null);
  const rendererRef = useRef(null);
  const cameraRef = useRef(null);
  const controlsRef = useRef(null);
  const earthGroupRef = useRef(null);
  const markerGroupRef = useRef(null);
  const starsRef = useRef(null);
  const animFrameRef = useRef(null);
  const isRotatingRef = useRef(true);
  const isDraggingRef = useRef(false);
  const mouseDownPosRef = useRef({ x: 0, y: 0 });
  const [globeLoaded, setGlobeLoaded] = useState(false);
  const [currentActivity, setCurrentActivity] = useState(ACTIVITY_POOL[0]);
  const [activityIdx, setActivityIdx] = useState(0);
  const [showActivity, setShowActivity] = useState(false);

  // Build the marker for the selected location
  const updateMarker = useCallback((lat, lng, earthGroup) => {
    if (!earthGroup) return;

    // Remove previous marker group
    if (markerGroupRef.current) {
      earthGroup.remove(markerGroupRef.current);
      markerGroupRef.current.traverse((child) => {
        if (child.geometry) child.geometry.dispose();
        if (child.material) child.material.dispose();
      });
    }

    const group = new THREE.Group();
    const position = latLngToVector3(lat, lng);
    const surfaceNormal = position.clone().normalize();
    const elevatedPosition = position.clone().add(surfaceNormal.clone().multiplyScalar(0.2));

    // Center dot
    const dotGeo = new THREE.CircleGeometry(0.12, 16);
    const dotMat = new THREE.MeshBasicMaterial({ color: 0x22c55e, side: THREE.DoubleSide });
    const dot = new THREE.Mesh(dotGeo, dotMat);
    dot.renderOrder = 999;
    group.add(dot);

    // Outer ring (animated)
    const ringGeo = new THREE.RingGeometry(0.25, 0.35, 32);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x22c55e,
      transparent: true,
      opacity: 1,
      side: THREE.DoubleSide,
      depthTest: false,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.renderOrder = 999;
    ring.userData = { initialScale: 0.3, maxScale: 2.5, animationSpeed: 0.02 };
    ring.scale.set(0.3, 0.3, 0.3);
    group.add(ring);

    group.position.copy(elevatedPosition);
    group.lookAt(position.clone());

    earthGroup.add(group);
    markerGroupRef.current = group;
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // ── Scene ──
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x000010, 0.00025);
    scene.background = new THREE.Color(0x000010);
    sceneRef.current = scene;

    // ── Camera ──
    const camera = new THREE.PerspectiveCamera(
      CAMERA_FOV,
      container.clientWidth / container.clientHeight,
      CAMERA_NEAR,
      CAMERA_FAR,
    );
    camera.position.set(0, 0, CAMERA_Z);
    cameraRef.current = camera;

    // ── Renderer ──
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // ── Lights ──
    scene.add(new THREE.AmbientLight(0xffffff, 0.9));
    const point = new THREE.PointLight(0xffffff, 1);
    point.position.set(15, 15, 15);
    scene.add(point);

    // ── Controls ──
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = MIN_DISTANCE;
    controls.maxDistance = MAX_DISTANCE;
    controls.enablePan = false;
    controlsRef.current = controls;

    // ── Earth Group ──
    const earthGroup = new THREE.Group();
    scene.add(earthGroup);
    earthGroupRef.current = earthGroup;

    // ── LoadingManager for texture load tracking ──
    const manager = new THREE.LoadingManager();
    manager.onLoad = () => setGlobeLoaded(true);
    const loader = new THREE.TextureLoader(manager);

    // Earth mesh
    const earthGeo = new THREE.SphereGeometry(EARTH_RADIUS, EARTH_SEGMENTS, EARTH_SEGMENTS);
    const earthTex = loader.load('/earth_daymap.jpg');
    const specTex = loader.load('/earth_specular_map.jpg');
    const normTex = loader.load('/earth_normal_map.jpg');
    const earthMat = new THREE.MeshPhongMaterial({
      map: earthTex,
      specularMap: specTex,
      normalMap: normTex,
      shininess: 5,
    });
    earthGroup.add(new THREE.Mesh(earthGeo, earthMat));

    // Clouds
    const cloudGeo = new THREE.SphereGeometry(EARTH_RADIUS + 0.2, EARTH_SEGMENTS, EARTH_SEGMENTS);
    const cloudTex = loader.load('/earth_clouds.jpg');
    const cloudMat = new THREE.MeshPhongMaterial({ map: cloudTex, transparent: true, opacity: 0.3 });
    earthGroup.add(new THREE.Mesh(cloudGeo, cloudMat));

    // ── Stars ──
    const starGeo = new THREE.BufferGeometry();
    const starCount = 10000;
    const positions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount * 3; i += 3) {
      const r = 400;
      const t = THREE.MathUtils.randFloatSpread(360);
      const p = THREE.MathUtils.randFloatSpread(360);
      positions[i] = r * Math.sin(t) * Math.cos(p);
      positions[i + 1] = r * Math.sin(t) * Math.sin(p);
      positions[i + 2] = r * Math.cos(t);
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const starMat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.1, transparent: true });
    const starSystem = new THREE.Points(starGeo, starMat);
    scene.add(starSystem);
    starsRef.current = starSystem;

    // ── Place initial marker if coords exist ──
    if (selectedCoords) {
      updateMarker(selectedCoords.lat, selectedCoords.lng, earthGroup);
    }

    // ── Animate ──
    function animate() {
      animFrameRef.current = requestAnimationFrame(animate);

      if (isRotatingRef.current) {
        earthGroup.rotation.y += ROTATION_SPEED;
        starSystem.rotation.y += STAR_ROTATION_SPEED;
      }

      // Animate marker ring
      earthGroup.traverse((obj) => {
        if (obj.geometry instanceof THREE.RingGeometry && obj.userData.initialScale !== undefined) {
          obj.scale.x += obj.userData.animationSpeed;
          obj.scale.y += obj.userData.animationSpeed;
          obj.scale.z += obj.userData.animationSpeed;
          const progress = (obj.scale.x - obj.userData.initialScale) / (obj.userData.maxScale - obj.userData.initialScale);
          obj.material.opacity = 1 * (1 - progress * 0.8);
          if (obj.scale.x >= obj.userData.maxScale) {
            obj.scale.set(obj.userData.initialScale, obj.userData.initialScale, obj.userData.initialScale);
            obj.material.opacity = 1;
          }
        }
      });

      controls.update();
      renderer.render(scene, camera);
    }
    animate();

    // ── Resize ──
    const onResize = () => {
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', onResize);

    // ── Detect drag vs click ──
    const onPointerDown = (e) => {
      mouseDownPosRef.current = { x: e.clientX, y: e.clientY };
      isDraggingRef.current = false;
    };
    const onPointerMove = (e) => {
      const dx = e.clientX - mouseDownPosRef.current.x;
      const dy = e.clientY - mouseDownPosRef.current.y;
      if (Math.sqrt(dx * dx + dy * dy) > 5) {
        isDraggingRef.current = true;
      }
    };
    const onPointerUp = (e) => {
      if (isDraggingRef.current) return;

      // Raycast to earth surface
      const rect = renderer.domElement.getBoundingClientRect();
      const mouse = new THREE.Vector2(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1,
      );
      const raycaster = new THREE.Raycaster();
      raycaster.setFromCamera(mouse, camera);

      // Intersect with the earth mesh (first child of earthGroup)
      const earthMesh = earthGroup.children[0];
      const intersects = raycaster.intersectObject(earthMesh);
      if (intersects.length > 0) {
        // Convert intersection point to lat/lng, accounting for earth group rotation
        const worldPoint = intersects[0].point.clone();
        const inverseMatrix = new THREE.Matrix4().copy(earthGroup.matrixWorld).invert();
        const localPoint = worldPoint.applyMatrix4(inverseMatrix);
        const { lat, lng } = vector3ToLatLng(localPoint);

        // Stop rotation once a point is selected
        isRotatingRef.current = false;

        updateMarker(lat, lng, earthGroup);
        onLocationSelect({ lat, lng });
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    // ── Cleanup ──
    return () => {
      cancelAnimationFrame(animFrameRef.current);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      controls.dispose();
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update marker when selectedCoords changes externally (e.g. GPS)
  useEffect(() => {
    if (selectedCoords && earthGroupRef.current) {
      updateMarker(selectedCoords.lat, selectedCoords.lng, earthGroupRef.current);
    }
  }, [selectedCoords, updateMarker]);

  // ── Cycle through activity toasts ──
  useEffect(() => {
    if (!globeLoaded) return;
    // Start showing after a short delay
    const startTimer = setTimeout(() => setShowActivity(true), 1500);
    const interval = setInterval(() => {
      setShowActivity(false);
      setTimeout(() => {
        setActivityIdx((prev) => {
          const next = (prev + 1) % ACTIVITY_POOL.length;
          setCurrentActivity(ACTIVITY_POOL[next]);
          return next;
        });
        setShowActivity(true);
      }, 400);
    }, 4000);
    return () => {
      clearTimeout(startTimer);
      clearInterval(interval);
    };
  }, [globeLoaded]);

  return (
    <div className="relative w-full h-full rounded-b-2xl overflow-hidden">
      <div
        ref={containerRef}
        className="w-full h-full"
        style={{ cursor: globeLoaded ? 'grab' : 'default', touchAction: 'none' }}
      />

      {/* ── Live activity toast ── */}
      <AnimatePresence mode="wait">
        {showActivity && globeLoaded && (
          <motion.div
            key={activityIdx}
            initial={{ opacity: 0, y: 12, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.95 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="absolute bottom-4 left-4 z-20 flex items-start gap-3 max-w-xs px-4 py-3 rounded-xl border pointer-events-none"
            style={{
              backgroundColor: 'rgba(0,0,16,0.75)',
              borderColor: 'rgba(255,255,255,0.08)',
              backdropFilter: 'blur(12px)',
            }}
          >
            {/* Colored dot */}
            <div className="relative mt-0.5 shrink-0">
              <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: currentActivity.color }} />
              <div className="absolute inset-0 w-2.5 h-2.5 rounded-full animate-ping" style={{ backgroundColor: currentActivity.color, opacity: 0.4 }} />
            </div>
            <div className="min-w-0">
              <p className="text-xs leading-snug" style={{ color: 'rgba(255,255,255,0.9)' }}>
                <span className="font-bold">{currentActivity.user}</span>{' '}
                <span style={{ color: 'rgba(255,255,255,0.6)' }}>{currentActivity.action}</span>
              </p>
              <p className="text-[10px] mt-0.5 flex items-center gap-1.5" style={{ color: 'rgba(255,255,255,0.4)' }}>
                <svg className="w-3 h-3 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z" />
                </svg>
                {currentActivity.location} · {currentActivity.timeAgo}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Live counter badge ── */}
      {globeLoaded && (
        <div
          className="absolute top-4 left-4 z-20 flex items-center gap-2 px-3 py-1.5 rounded-lg pointer-events-none"
          style={{
            backgroundColor: 'rgba(0,0,16,0.6)',
            border: '1px solid rgba(255,255,255,0.08)',
            backdropFilter: 'blur(8px)',
          }}
        >
          <div className="relative">
            <div className="w-2 h-2 rounded-full bg-green-400" />
            <div className="absolute inset-0 w-2 h-2 rounded-full bg-green-400 animate-ping opacity-40" />
          </div>
          <span className="text-[11px] font-semibold" style={{ color: 'rgba(255,255,255,0.7)' }}>
            {ACTIVITY_POOL.length} active restorers
          </span>
        </div>
      )}
      <AnimatePresence>
        {!globeLoaded && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
            className="absolute inset-0 flex items-center justify-center z-10"
            style={{ backgroundColor: '#000010' }}
          >
            <div className="flex flex-col items-center gap-4">
              <div
                className="w-12 h-12 rounded-full border-[3px] animate-spin"
                style={{ borderColor: 'rgba(255,255,255,0.15)', borderTopColor: 'rgba(255,255,255,0.8)' }}
              />
              <p className="text-sm font-medium" style={{ color: 'rgba(255,255,255,0.55)' }}>Loading Earth…</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
