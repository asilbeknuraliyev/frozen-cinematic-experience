import { useEffect, useRef } from "react";
import * as T from "three";

export default function Sky() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const gl = canvas.getContext("webgl2", { alpha: true, antialias: false });
    if (!gl) return;
    const renderer = new T.WebGLRenderer({
      canvas,
      context: gl,
      alpha: true,
      antialias: false,
    });
    const scene = new T.Scene(),
      camera = new T.PerspectiveCamera(60, 1, 0.1, 50);
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const uniforms = {
      clock: { value: 0 },
      cursor: { value: new T.Vector2(-2, -2) },
      aspect: { value: 1 },
      strength: { value: 1 },
      pixel: { value: 1 },
    };
    const plane = new T.PlaneGeometry(2, 2);
    const lights = new T.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
      fragmentShader: `varying vec2 v;
 uniform float clock,aspect;uniform vec2 cursor;
 void main(){
 float x=v.x,t=clock*.14;
 float h=.78+.115*sin(4.*x+t)+.035*sin(13.*x-t);
 float a=v.y-h;
 float ribbons=.52+.17*sin(34.*x+t)+.15*sin(127.*x+t+sin(x*39.))+.1*sin(x*320.+t);
 float intensity=exp(-abs(a)*12.)*ribbons*smoothstep(.0,.32,x);
 vec3 color=mix(vec3(.11,.94,.88),vec3(.63,.29,1.),.5+.5*sin(x*6.-t));
 float d=length((cursor-v)*vec2(aspect,1.));
 float circle=(.55+.45*cos(d*130.-clock*4.))*exp(-d*19.);
 gl_FragColor=vec4(color*intensity*.34+vec3(.45,.8,1.)*circle*.17,1.);
 }`,
      blending: T.AdditiveBlending,
    });
    const aurora = new T.Mesh(plane, lights);
    aurora.frustumCulled = false;
    aurora.renderOrder = -2;
    scene.add(aurora);
    const snowGeo = new T.BufferGeometry();
    const seeds = new Float32Array(1100 * 3);
    for (let i = 0; i < seeds.length; i++) seeds[i] = Math.random();
    snowGeo.setAttribute("position", new T.BufferAttribute(seeds, 3));
    const snow = new T.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `uniform float clock,aspect,strength,pixel;uniform vec2 cursor;
 varying float opacity; varying float flake;
 void main(){
 float z=position.z;
 float depth=2.+24.*z;
 float x=fract(position.x+clock*.007+sin(clock*.5+position.y*98.)*.025);
 float y=fract(position.y-clock*(.017+.045*(1.-z)));
 vec2 p=vec2(x,y);vec2 delta=p-cursor;
 p+=delta*exp(-length(delta)*15.)*.85;
 gl_Position=projectionMatrix*vec4((p-.5)*vec2(aspect,1.)*1.155*depth,-depth,1.);
 gl_PointSize=pixel*(1.+pow(1.-z,5.)*6.+step(.989,position.y)*9.);
 opacity=(.18+.57*pow(.5+.5*sin(clock*1.35+position.x*890.),2.))*smoothstep(0.,.06,y)*smoothstep(1.-strength*.8,1.1,fract(position.y*58.)+.34);
 flake=step(.989,position.y);
 }`,
      fragmentShader: `varying float opacity;varying float flake;
 void main(){vec2 p=gl_PointCoord-.5;float r=length(p)*2.;
 float a=atan(p.y,p.x);float arms=pow(abs(cos(a*3.)),12.);
 float m=mix(1.-smoothstep(.03,1.,r),(.2+arms)*(1.-smoothstep(.6,1.,r)),flake);
 gl_FragColor=vec4(.78,.93,1.,opacity*m);}`,
    });
    const snowfield = new T.Points(snowGeo, snow);
    snowfield.frustumCulled = false;
    scene.add(snowfield);
    const shard = new T.OctahedronGeometry(0.045),
      ice = new T.MeshNormalMaterial({
        transparent: true,
        opacity: 0.24,
        flatShading: true,
        blending: T.AdditiveBlending,
        depthWrite: false,
      });
    const crystals = Array.from({ length: 14 }, (_, i) => {
      const m = new T.Mesh(shard, ice);
      m.scale.set(0.57, 2.3, 1);
      m.rotation.z = i * 5.3;
      scene.add(m);
      return m;
    });
    let quality = 1;
    function resize() {
      const { innerWidth: w, innerHeight: h } = window;
      camera.aspect = uniforms.aspect.value = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(
        (uniforms.pixel.value = Math.min(devicePixelRatio, 1.5) * quality),
      );
      renderer.setSize(w, h, false);
      snowGeo.setDrawRange(0, w < 700 ? 480 : 1100);
    }
    const target = new T.Vector2(-2, -2);
    function move(e: PointerEvent) {
      target.set(e.clientX / innerWidth, 1 - e.clientY / innerHeight);
    }
    resize();
    let frame = 0,
      last = -100,
      slowFrames = 0;
    function draw(time: number) {
      frame = requestAnimationFrame(draw);
      if (time - last < 1000 / 60 - 0.65 || document.hidden) return;
      if (time - last > 27 && time - last < 500) slowFrames++;
      else slowFrames = Math.max(0, slowFrames - 1);
      if (slowFrames > 14 && quality > 0.56) {
        quality *= 0.74;
        resize();
        slowFrames = 0;
      }
      last = time;
      const t = (uniforms.clock.value = reduce.matches ? 0 : time * 0.001);
      uniforms.cursor.value.lerp(target, 0.09);
      uniforms.strength.value +=
        (Number(document.body.dataset.snow || 1) - uniforms.strength.value) *
        0.05;
      crystals.forEach((m, i) => {
        const depth = 5 + i * 0.65;
        m.position.set(
          (Math.sin(i * 73.7) * 0.48 + Math.sin(t * 0.17 + i) * 0.04) *
            depth *
            camera.aspect,
          (((i * 0.37 + t * 0.014) % 1) - 0.5) * depth * 1.3,
          -depth,
        );
        m.rotation.y = t * 0.47 + i;
        m.rotation.x = Math.sin(i + t * 0.52) * 0.55;
      });
      renderer.render(scene, camera);
    }
    draw(0);
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", move);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", move);
      [snow, snowGeo, lights, plane, ice, shard].forEach((a) => a.dispose());
      scene.clear();
      renderer.dispose();
    };
  }, []);
  return <canvas className="sky" aria-hidden ref={ref} />;
}
