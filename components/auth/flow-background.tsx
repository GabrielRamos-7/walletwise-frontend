"use client";

import { useEffect, useRef } from "react";

const VERTEX = "attribute vec2 position; void main(){ gl_Position = vec4(position, 0.0, 1.0); }";

/** The login's flowing light strands, a fragment shader ported from the design. */
const FRAGMENT = `
  precision highp float;
  uniform vec2 u_resolution; uniform float u_time; uniform vec2 u_mouse;
  uniform float u_intro; uniform float u_burst; uniform float u_scroll; uniform float u_mix;
  float random(float n) { return fract(sin(n) * 43758.5453123); }
  void main() {
      vec2 uv = gl_FragCoord.xy / u_resolution.xy;
      vec2 p = uv;
      vec2 center = vec2(0.55, 0.48);
      vec2 mouse = u_mouse / u_resolution.xy;
      mouse.y = 1.0 - mouse.y;
      vec3 color = vec3(0.0);
      vec3 gA = mix(vec3(0.02, 0.12, 0.15), vec3(0.02, 0.14, 0.10), u_mix);
      vec3 gB = mix(vec3(0.02, 0.10, 0.12), vec3(0.01, 0.11, 0.08), u_mix);
      float bgGlow = max(0.0, 1.0 - distance(p, vec2(-0.1, 0.5)));
      color += gA * pow(bgGlow, 2.0) * 0.5 * u_intro;
      float rightGlow = max(0.0, 1.0 - distance(p, vec2(1.08, 0.35)));
      color += gB * pow(rightGlow, 2.0) * 0.35;
      float particleNoise = fract(sin(dot(p + u_time * 0.015, vec2(12.9898, 78.233))) * 43758.5453);
      color += vec3(0.6, 0.8, 1.0) * pow(particleNoise, 90.0) * 0.2 * u_intro;
      float radial = distance(p, center);
      float radialBurst = smoothstep(0.55, 0.0, radial);
      color += vec3(0.05, 0.15, 0.18) * radialBurst * 0.4 * u_burst;
      float ring1 = abs(radial - (0.08 + u_burst * 0.26));
      float ring2 = abs(radial - (0.18 + u_burst * 0.32));
      float burstRing = smoothstep(0.035, 0.0, ring1) + smoothstep(0.05, 0.0, ring2);
      color += mix(vec3(0.40, 0.90, 0.95), vec3(0.45, 0.95, 0.75), u_mix) * burstRing * 0.22 * u_burst;
      float globalDriftY = sin(p.x * 2.0 - u_time * 0.4) * 0.15;
      float globalDriftX = cos(p.y * 1.5 + u_time * 0.3) * 0.05;
      p.y += globalDriftY * p.x;
      p.x += globalDriftX; p.x = max(p.x, 0.0);
      p.y += sin((p.x + u_scroll * 0.65) * 8.0) * 0.015 * u_burst;
      float lineCount = 45.0;
      vec3 colDeepAqua = mix(vec3(0.05, 0.60, 0.65), vec3(0.02, 0.59, 0.41), u_mix);
      vec3 colTeal = mix(vec3(0.10, 0.85, 0.75), vec3(0.20, 0.83, 0.60), u_mix);
      vec3 colBrightCyan = mix(vec3(0.20, 0.95, 0.85), vec3(0.43, 0.91, 0.72), u_mix);
      for(float i = 0.0; i < 45.0; i++) {
          float seed = i / lineCount;
          float speed = 0.05 + random(seed) * 0.1;
          float phase = seed * 6.2831;
          float startY = 0.5;
          float strandDelay = random(seed + 5.0) * 0.4;
          float localIntro = clamp((u_intro - strandDelay) * 1.6, 0.0, 1.0);
          localIntro = localIntro * localIntro * (3.0 - 2.0 * localIntro);
          float spread = pow(p.x, 1.2) * 0.7 * localIntro;
          float wave1 = sin(p.x * (1.8 + random(seed)*1.2) - u_time * speed + phase);
          float wave2 = cos(p.x * 2.5 + u_time * speed * 0.7 - phase * 1.1);
          float explosionWave = sin((p.x * 10.0) - u_time * 2.0 + seed * 14.0) * 0.08 * u_burst * pow(p.x, 1.4);
          float yPos = startY + (wave1 * 0.5 + wave2 * 0.3) * spread + explosionWave;
          vec2 linePoint = vec2(p.x, yPos);
          float distToMouse = distance(linePoint, mouse);
          float hoverInfluence = smoothstep(0.4, 0.0, distToMouse);
          float dy = mouse.y - yPos;
          float ripple = sin(distToMouse * 12.0 - u_time * 3.0) * 0.03 * hoverInfluence;
          yPos += dy * hoverInfluence * 0.4 * localIntro + ripple;
          float centerPush = smoothstep(0.38, 0.0, distance(vec2(p.x, yPos), center));
          yPos += (yPos - center.y) * centerPush * 0.45 * u_burst;
          float distToLine = abs(p.y - yPos);
          float thickness = 0.001 + p.x * 0.005 + u_burst * 0.002;
          float intensity = 0.0007 / (distToLine + thickness);
          float edgeFade = smoothstep(1.0, 0.1, p.x);
          float lengthFade = smoothstep(u_intro * 1.5, (u_intro * 1.5) - 0.35, p.x);
          vec3 lineColor = mix(colDeepAqua, colTeal, random(seed + 1.0));
          lineColor = mix(lineColor, colBrightCyan, random(seed + 2.0) * 0.4);
          lineColor += vec3(0.4, 0.9, 1.0) * centerPush * u_burst * 0.7;
          float coreGlow = smoothstep(0.015, 0.0, distToLine);
          lineColor += vec3(0.8, 0.9, 1.0) * coreGlow * 0.5;
          color += lineColor * intensity * edgeFade * lengthFade * localIntro;
      }
      gl_FragColor = vec4(color, 1.0);
  }`;

/**
 * Full-screen WebGL backdrop for the auth screens. It fades its strands in over
 * a few seconds, follows the pointer, pauses with the tab and draws a single
 * still frame when the user asks for reduced motion. Without WebGL it simply
 * renders nothing and the CSS aurora behind it carries the page.
 */
export function FlowBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl");
    if (!gl) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function compile(type: number, source: string) {
      const shader = gl!.createShader(type)!;
      gl!.shaderSource(shader, source);
      gl!.compileShader(shader);
      return shader;
    }

    const program = gl.createProgram()!;
    gl.attachShader(program, compile(gl.VERTEX_SHADER, VERTEX));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAGMENT));
    gl.linkProgram(program);
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW,
    );
    const position = gl.getAttribLocation(program, "position");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

    const uniform = (name: string) => gl.getUniformLocation(program, name);
    const U = {
      resolution: uniform("u_resolution"),
      time: uniform("u_time"),
      mouse: uniform("u_mouse"),
      intro: uniform("u_intro"),
      burst: uniform("u_burst"),
      scroll: uniform("u_scroll"),
      mix: uniform("u_mix"),
    };

    const scale = 0.55;
    let mx = window.innerWidth / 2;
    let my = window.innerHeight / 2;
    let tx = mx;
    let ty = my;
    const start = performance.now();
    let frame = 0;

    const onPointer = (event: PointerEvent) => {
      tx = event.clientX;
      ty = event.clientY;
    };

    function resize() {
      canvas!.width = Math.max(2, Math.round(window.innerWidth * scale));
      canvas!.height = Math.max(2, Math.round(window.innerHeight * scale));
      gl!.viewport(0, 0, canvas!.width, canvas!.height);
      if (reduced) draw(performance.now());
    }

    function draw(now: number) {
      mx += (tx - mx) * 0.04;
      my += (ty - my) * 0.04;
      // The strands ease in over 3.5s, like the design's intro tween.
      const t = Math.min(1, (now - start) / 3500);
      const intro = reduced ? 1 : t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

      gl!.uniform2f(U.resolution, canvas!.width, canvas!.height);
      gl!.uniform1f(U.time, (now - start) * 1e-3);
      gl!.uniform2f(U.mouse, mx * scale, my * scale);
      gl!.uniform1f(U.intro, intro);
      gl!.uniform1f(U.burst, 0);
      gl!.uniform1f(U.scroll, 0);
      gl!.uniform1f(U.mix, 0.35);
      gl!.drawArrays(gl!.TRIANGLES, 0, 6);
    }

    function loop(now: number) {
      draw(now);
      frame = requestAnimationFrame(loop);
    }

    function onVisibility() {
      if (reduced) return;
      cancelAnimationFrame(frame);
      if (!document.hidden) frame = requestAnimationFrame(loop);
    }

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointer, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    if (!reduced) frame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
