import { useEffect, useRef, type RefObject } from 'react';
import * as THREE from 'three';

interface VolumetricTitleLightProps {
  titleRefs: Array<RefObject<HTMLElement | null>>;
}

const VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  varying vec2 vUv;

  uniform sampler2D uOcclusionTex;
  uniform vec2 uResolution;
  uniform vec2 uLightPos;
  uniform vec2 uTitleCenter;
  uniform vec2 uTitleSize;
  uniform float uTime;

  const int RAY_STEPS = 40;

  float interleavedGradientNoise(vec2 fragCoord) {
    vec3 magic = vec3(0.06711056, 0.00583715, 52.9829189);
    return fract(magic.z * fract(dot(fragCoord, magic.xy)));
  }

  void main() {
    vec2 uv = vUv;

    // Occluder mask at pixel (1.0 inside letter glyph, 0.0 outside)
    float selfOcc = texture2D(uOcclusionTex, uv).r;

    // Smooth jittered raymarch from the moving light center to compute directional occlusion
    float jitter = interleavedGradientNoise(gl_FragCoord.xy);
    float occludeAccum = 0.0;
    for (int i = 0; i < RAY_STEPS; i++) {
      float t = (float(i) + jitter) / float(RAY_STEPS);
      vec2 sampleUv = mix(uLightPos, uv, t);
      float occ = texture2D(uOcclusionTex, sampleUv).r;
      occludeAccum += occ * t;
    }
    float visibility = exp(-(occludeAccum / float(RAY_STEPS)) * 7.0);

    vec2 titleHalf = max(uTitleSize, vec2(0.14, 0.06));
    float aspect = uResolution.x / max(uResolution.y, 1.0);

    // Soft elliptical backlight halo around the drifting light, plus a wide ambient bloom
    vec2 dl = (uv - uLightPos) * vec2(aspect, 1.0);
    vec2 haloRadius = vec2(titleHalf.x * aspect * 1.05, titleHalf.y * 2.6);
    float r2 = dot(dl / haloRadius, dl / haloRadius);
    float halo = exp(-r2 * 1.8);
    float bloom = exp(-r2 * 0.55) * 0.16;

    // Fine diffraction columns confined to the title band
    float dxTitle = (uv.x - uTitleCenter.x) / max(titleHalf.x * 1.3, 0.24);
    float dyTitle = (uv.y - uTitleCenter.y) / max(titleHalf.y * 2.4, 0.14);
    float band = exp(-dyTitle * dyTitle) * exp(-dxTitle * dxTitle * 0.8);
    float slitCoord = (uv.x - uTitleCenter.x) / max(titleHalf.x, 0.16);
    float phase = (uLightPos.x - uTitleCenter.x) * 10.0;
    float bars = pow(0.5 + 0.5 * cos(slitCoord * 30.0 - phase), 3.0);
    float fine = 0.5 + 0.5 * cos(slitCoord * 92.0 - phase * 2.0);
    float columns = band * (0.3 * bars + 0.05 * fine);

    float shimmer = 0.95 + 0.05 * sin(dyTitle * 10.0 - uTime * 0.3 + slitCoord * 4.0);

    // Letters cast god-ray shafts outward from the light
    float light = (halo + bloom + columns) * shimmer * (0.18 + 0.82 * visibility);
    light *= 1.0 - selfOcc * 0.99;

    // Exponential tone map: deep emerald at the edges, pale mint-white in the hot core
    vec3 color = vec3(1.0) - exp(-light * 1.35 * vec3(0.22, 1.0, 0.42));
    color += (jitter - 0.5) * (2.0 / 255.0);

    gl_FragColor = vec4(color, 1.0);
  }
`;

function drawOccludingText(
  ctx: CanvasRenderingContext2D,
  elements: HTMLElement[],
  width: number,
  height: number,
): { centerX: number; centerY: number; halfW: number; halfH: number } {
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = '#ffffff';

  let minX = width;
  let minY = height;
  let maxX = 0;
  let maxY = 0;

  for (const el of elements) {
    const computed = window.getComputedStyle(el);
    const fontSize = parseFloat(computed.fontSize) || 48;
    const fontWeight = computed.fontWeight || '700';
    const fontFamily = computed.fontFamily || 'sans-serif';
    const transform = computed.textTransform;

    ctx.font = `${fontWeight} ${fontSize}px ${fontFamily}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';

    const elRect = el.getBoundingClientRect();
    minX = Math.min(minX, elRect.left);
    minY = Math.min(minY, elRect.top);
    maxX = Math.max(maxX, elRect.right);
    maxY = Math.max(maxY, elRect.bottom);

    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    let node = walker.nextNode();

    while (node) {
      const rawText = node.textContent ?? '';
      for (let i = 0; i < rawText.length; i++) {
        const ch = rawText[i];
        if (!ch || ch.trim() === '') {
          continue;
        }
        range.setStart(node, i);
        range.setEnd(node, i + 1);
        const charRect = range.getBoundingClientRect();
        if (charRect.width === 0 && charRect.height === 0) {
          continue;
        }
        const glyph = transform === 'uppercase' ? ch.toUpperCase() : ch;
        const metrics = ctx.measureText(glyph);
        const fontAscent = metrics.fontBoundingBoxAscent ?? fontSize * 0.78;
        const fontDescent = metrics.fontBoundingBoxDescent ?? fontSize * 0.22;
        const totalBox = Math.max(1, fontAscent + fontDescent);

        const cx = charRect.left + charRect.width / 2;
        const baselineY = charRect.top + charRect.height * (fontAscent / totalBox);
        ctx.fillText(glyph, cx, baselineY);
      }
      node = walker.nextNode();
    }
  }

  if (maxX <= minX || maxY <= minY) {
    return { centerX: 0.5, centerY: 0.62, halfW: 0.25, halfH: 0.1 };
  }

  return {
    centerX: (minX + maxX) / 2 / width,
    centerY: 1 - (minY + maxY) / 2 / height,
    halfW: (maxX - minX) / 2 / width,
    halfH: (maxY - minY) / 2 / height,
  };
}

/** Three.js WebGL emerald diffraction light behind pure black canvas, occluded by title text. */
export function VolumetricTitleLight({ titleRefs }: VolumetricTitleLightProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: false,
        antialias: false,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    const occlusionCanvas = document.createElement('canvas');
    const occlusionCtx = occlusionCanvas.getContext('2d');
    if (!occlusionCtx) {
      renderer.dispose();
      return;
    }

    const createOcclusionTexture = () => {
      const tex = new THREE.CanvasTexture(occlusionCanvas);
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.wrapS = THREE.ClampToEdgeWrapping;
      tex.wrapT = THREE.ClampToEdgeWrapping;
      return tex;
    };

    let texture = createOcclusionTexture();

    const uniforms = {
      uOcclusionTex: { value: texture },
      uResolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
      uLightPos: { value: new THREE.Vector2(0.5, 0.62) },
      uTitleCenter: { value: new THREE.Vector2(0.5, 0.62) },
      uTitleSize: { value: new THREE.Vector2(0.3, 0.12) },
      uTime: { value: 0 },
    };

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const geometry = new THREE.PlaneGeometry(2, 2);
    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms,
      depthWrite: false,
      depthTest: false,
    });

    scene.add(new THREE.Mesh(geometry, material));

    let titleBounds = { centerX: 0.5, centerY: 0.62, halfW: 0.28, halfH: 0.1 };
    let rafId = 0;
    let isDisposed = false;

    const syncOcclusion = () => {
      if (isDisposed) {
        return;
      }
      const vw = Math.max(1, window.innerWidth);
      const vh = Math.max(1, window.innerHeight);
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

      renderer.setPixelRatio(dpr);
      renderer.setSize(vw, vh, false);

      const sizeChanged = occlusionCanvas.width !== vw || occlusionCanvas.height !== vh;
      if (sizeChanged) {
        occlusionCanvas.width = vw;
        occlusionCanvas.height = vh;
        const nextTex = createOcclusionTexture();
        texture.dispose();
        texture = nextTex;
        uniforms.uOcclusionTex.value = nextTex;
      }

      const elements = titleRefs
        .map((ref) => ref.current)
        .filter((el): el is HTMLElement => el !== null);

      titleBounds = drawOccludingText(occlusionCtx, elements, vw, vh);
      texture.needsUpdate = true;

      uniforms.uResolution.value.set(vw * dpr, vh * dpr);
      uniforms.uTitleCenter.value.set(titleBounds.centerX, titleBounds.centerY);
      uniforms.uTitleSize.value.set(
        Math.max(titleBounds.halfW, 0.08),
        Math.max(titleBounds.halfH, 0.05),
      );
    };

    syncOcclusion();
    void document.fonts.ready.then(() => {
      window.requestAnimationFrame(syncOcclusion);
    });

    const resizeObserver = new ResizeObserver(syncOcclusion);
    resizeObserver.observe(document.body);
    for (const ref of titleRefs) {
      if (ref.current) {
        resizeObserver.observe(ref.current);
      }
    }
    window.addEventListener('resize', syncOcclusion);

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const startMs = performance.now();

    const renderFrame = (nowMs: number) => {
      if (isDisposed) {
        return;
      }

      // Very slow, deliberate horizontal sweep behind the title letters
      const elapsedSec = motionQuery.matches ? 2.4 : (nowMs - startMs) / 1000;
      const sweepX = Math.sin(elapsedSec * 0.12) * titleBounds.halfW * 0.68;
      const sweepY = Math.cos(elapsedSec * 0.08) * titleBounds.halfH * 0.14;

      uniforms.uTime.value = elapsedSec;
      uniforms.uLightPos.value.set(
        titleBounds.centerX + sweepX,
        titleBounds.centerY + sweepY,
      );

      renderer.render(scene, camera);

      if (!motionQuery.matches) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    rafId = window.requestAnimationFrame(renderFrame);

    const handleMotionChange = () => {
      window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(renderFrame);
    };
    motionQuery.addEventListener('change', handleMotionChange);

    return () => {
      isDisposed = true;
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener('resize', syncOcclusion);
      motionQuery.removeEventListener('change', handleMotionChange);
      texture.dispose();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    };
  }, [titleRefs]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        width: '100%',
        height: '100%',
        zIndex: 0,
        pointerEvents: 'none',
      }}
    />
  );
}
