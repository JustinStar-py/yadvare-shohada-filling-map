"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import {
  attachVisibilityPause,
  getDprCap,
  isMobileDevice,
  shouldUseAntialias,
} from "@/lib/client/quality";

interface Envelope3DCanvasProps {
  isOpen: boolean;
  onOpen?: () => void;
  onReady?: () => void;
  className?: string;
}

export default function Envelope3DCanvas({
  isOpen,
  onOpen,
  onReady,
  className = "",
}: Envelope3DCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const isOpenRef = useRef(isOpen);
  const onOpenRef = useRef(onOpen);
  const onReadyRef = useRef(onReady);

  // Keep the latest props in refs after render (never assign refs during render).
  useEffect(() => {
    isOpenRef.current = isOpen;
    onOpenRef.current = onOpen;
    onReadyRef.current = onReady;
  });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let animId = 0;
    let isInView = typeof document === "undefined" ? true : !document.hidden;
    const kick = () => {
      if (animId === 0 && isInView) animId = requestAnimationFrame(animate);
    };
    let width = container.clientWidth || 320;
    let height = container.clientHeight || 280;

    // ── 1. Scene, Camera, Renderer ──
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 0, 4.6);

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: shouldUseAntialias(),
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, getDprCap()));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    // Dynamic resize handler using ResizeObserver
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width: w, height: h } = entry.contentRect;
        if (w > 0 && h > 0) {
          width = w;
          height = h;
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h, false);
        }
      }
    });
    resizeObserver.observe(container);

    // ── 2. Lights ──
    const ambientLight = new THREE.AmbientLight(0xffeedd, 0.9);
    scene.add(ambientLight);

    const keySpot = new THREE.SpotLight(0xfffae6, 3.5);
    keySpot.position.set(2.5, 4.0, 4.0);
    keySpot.angle = Math.PI / 4;
    keySpot.penumbra = 0.5;
    scene.add(keySpot);

    const rimPoint = new THREE.PointLight(0xf59e0b, 1.4, 12);
    rimPoint.position.set(-3.0, -1.0, 2.0);
    scene.add(rimPoint);

    const sealGlowLight = new THREE.PointLight(0xf43f5e, 0.6, 4);
    sealGlowLight.position.set(0, -0.2, 0.6);
    scene.add(sealGlowLight);

    // ── 3. Texture Generators ──
    const createEnvelopeTexture = (): THREE.CanvasTexture => {
      const cvs = document.createElement("canvas");
      cvs.width = 512;
      cvs.height = 512;
      const ctx = cvs.getContext("2d")!;

      // Deep celestial crimson-ivory gradient
      const grad = ctx.createLinearGradient(0, 0, 512, 512);
      grad.addColorStop(0, "#2c0e18");
      grad.addColorStop(0.5, "#1f0c13");
      grad.addColorStop(1, "#12050a");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 512, 512);

      // Fine golden border filigree
      ctx.strokeStyle = "rgba(245, 158, 11, 0.4)";
      ctx.lineWidth = 5;
      ctx.strokeRect(14, 14, 484, 484);

      ctx.strokeStyle = "rgba(245, 158, 11, 0.2)";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(22, 22, 468, 468);

      const tex = new THREE.CanvasTexture(cvs);
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    };

    const createWaxSealTexture = (): THREE.CanvasTexture => {
      const cvs = document.createElement("canvas");
      cvs.width = 256;
      cvs.height = 256;
      const ctx = cvs.getContext("2d")!;

      // Carmine crimson wax base
      const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 120);
      grad.addColorStop(0, "#f43f5e");
      grad.addColorStop(0.65, "#be123c");
      grad.addColorStop(1, "#881337");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(128, 128, 110, 0, Math.PI * 2);
      ctx.fill();

      // Golden rim on seal
      ctx.strokeStyle = "rgba(251, 191, 36, 0.7)";
      ctx.lineWidth = 7;
      ctx.stroke();

      // Embossed tulip silhouette in center
      ctx.fillStyle = "#fff1f2";
      ctx.beginPath();
      ctx.moveTo(128, 65);
      ctx.bezierCurveTo(155, 95, 165, 135, 128, 175);
      ctx.bezierCurveTo(91, 135, 101, 95, 128, 65);
      ctx.fill();

      const tex = new THREE.CanvasTexture(cvs);
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    };

    // ── 4. Build 3D Envelope Hierarchies ──
    const envelopeGroup = new THREE.Group();
    envelopeGroup.position.set(0, -0.2, 0);
    scene.add(envelopeGroup);

    const envWidth = 3.0;
    const envHeight = 1.9;
    const envDepth = 0.04;

    // Back plate
    const backGeo = new THREE.BoxGeometry(envWidth, envHeight, envDepth);
    const envMat = new THREE.MeshStandardMaterial({
      map: createEnvelopeTexture(),
      roughness: 0.45,
      metalness: 0.25,
      color: 0x992233,
    });
    const backMesh = new THREE.Mesh(backGeo, envMat);
    envelopeGroup.add(backMesh);

    // Front pocket (bottom and side folds)
    const pocketShape = new THREE.Shape();
    pocketShape.moveTo(-envWidth / 2, -envHeight / 2);
    pocketShape.lineTo(envWidth / 2, -envHeight / 2);
    pocketShape.lineTo(envWidth / 2, 0.05);
    pocketShape.lineTo(0, -0.45);
    pocketShape.lineTo(-envWidth / 2, 0.05);
    pocketShape.closePath();

    const pocketGeo = new THREE.ShapeGeometry(pocketShape);
    const pocketMat = new THREE.MeshStandardMaterial({
      color: 0xaa283d,
      roughness: 0.4,
      metalness: 0.2,
      side: THREE.DoubleSide,
    });
    const pocketMesh = new THREE.Mesh(pocketGeo, pocketMat);
    pocketMesh.position.z = envDepth / 2 + 0.035;
    envelopeGroup.add(pocketMesh);

    // Top Flap with Hinge Pivot
    const flapHinge = new THREE.Group();
    flapHinge.position.set(0, envHeight / 2, envDepth / 2 + 0.02);
    envelopeGroup.add(flapHinge);

    const flapShape = new THREE.Shape();
    flapShape.moveTo(-envWidth / 2, 0);
    flapShape.lineTo(envWidth / 2, 0);
    flapShape.lineTo(0, -0.95);
    flapShape.closePath();

    const flapGeo = new THREE.ShapeGeometry(flapShape);
    const flapMat = new THREE.MeshStandardMaterial({
      color: 0xb52b41,
      roughness: 0.4,
      metalness: 0.25,
      side: THREE.DoubleSide,
    });
    const flapMesh = new THREE.Mesh(flapGeo, flapMat);
    flapHinge.add(flapMesh);

    // Wax Seal Medallion attached to flap apex
    const sealGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.04, 32);
    const sealMat = new THREE.MeshStandardMaterial({
      map: createWaxSealTexture(),
      roughness: 0.3,
      metalness: 0.4,
    });
    const sealMesh = new THREE.Mesh(sealGeo, sealMat);
    sealMesh.rotation.x = Math.PI / 2;
    sealMesh.position.set(0, -0.88, 0.03);
    flapHinge.add(sealMesh);

    // Floating Stardust Particles (halved on mobile GPUs)
    const particleCount = isMobileDevice() ? 24 : 45;
    const pGeo = new THREE.BufferGeometry();
    const pPos = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount * 3; i += 3) {
      pPos[i] = (Math.random() - 0.5) * 5;
      pPos[i + 1] = (Math.random() - 0.5) * 4;
      pPos[i + 2] = (Math.random() - 0.5) * 2 + 1;
    }
    pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0xf59e0b,
      size: 0.04,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
    });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    // ── 5. Animation Variables & States ──
    let flapAngle = 0;

    // Interactive pointer parallax tilt
    let targetRotY = 0;
    let targetRotX = 0;

    const handlePointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      targetRotY = x * 0.18;
      targetRotX = -y * 0.14;
    };

    container.addEventListener("pointermove", handlePointerMove);

    // ── 6. Render Loop (using modern performance.now to replace deprecated THREE.Clock) ──
    let lastTime = performance.now();
    const startTime = lastTime;
    let hasNotifiedReady = false;

    const animate = () => {
      animId = 0;
      if (!isInView) return; // fully parked while hidden
      const now = performance.now();
      const delta = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const elapsed = (now - startTime) / 1000;

      // Gentle celestial hovering
      const hoverY = -0.2 + Math.sin(elapsed * 1.8) * 0.05;
      envelopeGroup.position.y = hoverY;

      // Smooth pointer tilt interpolation
      envelopeGroup.rotation.y += (targetRotY - envelopeGroup.rotation.y) * 0.08;
      envelopeGroup.rotation.x += (targetRotX - envelopeGroup.rotation.x) * 0.08;

      // Animate flap unsealing
      if (isOpenRef.current) {
        if (flapAngle < Math.PI * 0.98) {
          flapAngle += delta * 3.4;
          if (flapAngle > Math.PI * 0.98) flapAngle = Math.PI * 0.98;
          flapHinge.rotation.x = flapAngle;
        }
        sealGlowLight.intensity = Math.min(2.0, sealGlowLight.intensity + delta * 3);
      } else {
        flapAngle = Math.max(0, flapAngle - delta * 4);
        flapHinge.rotation.x = flapAngle;
        sealGlowLight.intensity = Math.max(0.6, sealGlowLight.intensity - delta * 2);
      }

      const posAttr = pGeo.attributes.position as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      for (let i = 1; i < arr.length; i += 3) {
        arr[i] += delta * 0.12;
        if (arr[i] > 2.5) arr[i] = -2.5;
      }
      posAttr.needsUpdate = true;

      renderer.render(scene, camera);

      // Signal ready on first rendered frame
      if (!hasNotifiedReady) {
        hasNotifiedReady = true;
        onReadyRef.current?.();
      }

      animId = requestAnimationFrame(animate);
    };

    const detachVisibility = attachVisibilityPause(container, (visible) => {
      isInView = visible;
      if (visible) {
        lastTime = performance.now();
        kick();
      }
    });

    kick();

    // ── 7. Clean Cleanup & Disposal ──
    return () => {
      isInView = false;
      if (animId !== 0) cancelAnimationFrame(animId);
      detachVisibility();
      resizeObserver.disconnect();
      container.removeEventListener("pointermove", handlePointerMove);

      renderer.dispose();
      backGeo.dispose();
      pocketGeo.dispose();
      flapGeo.dispose();
      sealGeo.dispose();
      pGeo.dispose();

      envMat.dispose();
      pocketMat.dispose();
      flapMat.dispose();
      sealMat.dispose();
      pMat.dispose();

      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const handleClick = () => {
    if (!isOpenRef.current && onOpenRef.current) {
      onOpenRef.current();
    }
  };

  return (
    <div
      ref={containerRef}
      onClick={handleClick}
      className={`relative w-full h-full flex items-center justify-center overflow-hidden select-none cursor-pointer ${className}`}
      style={{ touchAction: "none" }}
    />
  );
}
