// Efeitos visuais: texturas PBR, reflexo planar, céu HDR, sombras, oclusão, luz volumétrica,
// brilho, desfoque de movimento e correção de cor. A cena é desenhada em HDR e tratada em passos.
const Graficos = (() => {
  const NIVEIS = [
    { nome: 'Baixa', dpr: 1, msaa: 0, sombra: 0, reflexo: 0, ao: 0, borrao: 0, raios: 0, campo: 0, ceu: 512 },
    { nome: 'Média', dpr: 1.25, msaa: 2, sombra: 1024, reflexo: .35, ao: 6, borrao: 6, raios: 16, campo: .5, ceu: 512 },
    { nome: 'Alta', dpr: 2, msaa: 4, sombra: 2048, reflexo: .5, ao: 12, borrao: 10, raios: 28, campo: 1, ceu: 1024 },
  ];
  // Uniformes compartilhados pelos materiais da cena
  const u = { tRef: { value: null }, mRef: { value: new THREE.Matrix4() }, kRef: { value: 0 }, foco: { value: new THREE.Vector3() }, tempo: { value: 0 } };
  let R, nivel = 2, tipo = THREE.HalfFloatType, W = 1, H = 1, alvos = null;

  // ---------- Texturas PBR geradas: normal (rg), rugosidade (b) e relevo (a) ----------
  const RELEVOS = {
    tecido: [(f, x, y) => .5 + .25 * Math.sin(x * 6.2832 * 40) * Math.cos(y * 6.2832 * 40) + f(x, y, 24) * .3, .5, .8, .15],
    casca: [(f, x, y) => (1 - Math.abs(f(x * 4 + f(x, y, 8) * .12, y, 6) * 2 - 1)) * .8 + f(x, y, 40) * .3 + f(x * 2, y, 12) * .3, 2.4, .85, .2],
    asfalto: [(f, x, y) => f(x, y, 64) * .55 + f(x, y, 32) * .3 + f(x, y, 5) * .35, 1.5, .62, .35],
    rocha: [(f, x, y) => (1 - Math.abs(f(x, y, 5) * 2 - 1)) * .7 + (1 - Math.abs(f(x, y, 13) * 2 - 1)) * .35 + f(x, y, 40) * .2, 3, .72, .25],
    areia: [(f, x, y) => .3 * (.5 + .5 * Math.sin((y * 9 + f(x, y, 4) * 1.6) * 6.2832)) + f(x, y, 60) * .3 + f(x, y, 6) * .35, 1.5, .85, .15],
    neve: [(f, x, y) => f(x, y, 5) * .7 + f(x, y, 14) * .25 + f(x, y, 64) * .14, 1.3, .62, .4],
    concreto: [(f, x, y) => f(x, y, 7) * .3 + f(x, y, 60) * .2 - Math.max(0, .07 - Math.abs(f(x, y, 4) - .5)) * 7, 2, .7, .3],
    folha: [(f, x, y) => f(x, y, 24) * .5 + f(x, y, 60) * .4, 1.8, .6, .3],
    creme: [(f, x, y) => f(x, y, 6) * .6 + f(x, y, 18) * .25, 1.1, .32, .3],
  }, prontas = {};
  function detalhe(nome) {
    if (prontas[nome]) return prontas[nome];
    const N = 256, [h, forca, rug, var_] = RELEVOS[nome], a = new Float32Array(N * N), d = new Uint8Array(N * N * 4);
    const f = (x, y, n) => { const px = x * n, py = y * n, i = Math.floor(px), j = Math.floor(py), u1 = px - i, v1 = py - j, s = u1 * u1 * (3 - 2 * u1), t = v1 * v1 * (3 - 2 * v1), q = (k, l) => hash2(mod(k, n) + n * 1.37, mod(l, n) + 3.1); return lerp(lerp(q(i, j), q(i + 1, j), s), lerp(q(i, j + 1), q(i + 1, j + 1), s), t); };
    let lo = 1e9, hi = -1e9; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const v = a[j * N + i] = h(f, i / N, j / N); lo = Math.min(lo, v); hi = Math.max(hi, v); }
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const g = (x, y) => a[mod(y, N) * N + mod(x, N)], k = (j * N + i) * 4, v = (a[j * N + i] - lo) / (hi - lo);
      d[k] = clamp(128 + (g(i - 1, j) - g(i + 1, j)) * forca * 200, 0, 255); d[k + 1] = clamp(128 + (g(i, j - 1) - g(i, j + 1)) * forca * 200, 0, 255); d[k + 2] = clamp(rug + (v - .5) * var_, .04, 1) * 255; d[k + 3] = v * 255;
    }
    const t = new THREE.DataTexture(d, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true;
    return prontas[nome] = t;
  }
  // Material PBR com o detalhe projetado nos três eixos do mundo, sem precisar de UV.
  // det: { tipo, escala, forca, molhado (0 a 1, liga o reflexo planar), pocas, vento }
  function pbr(o = {}, det = null) {
    o = { ...o }; if ('shininess' in o) { o.roughness = clamp(.62 - o.shininess / 240, .1, 1); delete o.shininess; }
    const m = new THREE.MeshStandardMaterial({ roughness: .8, metalness: 0, ...o }); if (!det) return m;
    const temTex = !!det.tipo, molhado = 'molhado' in det, loc = { dt: { value: temTex ? detalhe(det.tipo) : null }, esc: { value: det.escala || .25 }, frc: { value: det.forca ?? 1 }, mol: { value: det.molhado || 0 }, poc: { value: det.pocas || 0 } };
    m.customProgramCacheKey = () => `nm${+temTex}${+molhado}${det.vento || 0}${+!!det.folhagem}`;
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, u, loc);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPw;uniform float tempo;')
        .replace('#include <project_vertex>', `vec4 pw=vec4(transformed,1.);\n#ifdef USE_INSTANCING\npw=instanceMatrix*pw;\n${det.vento === 'arvore' ? `float fa=instanceMatrix[3].x*.13+instanceMatrix[3].z*.09,am=max(transformed.y,0.)*.013;transformed.x+=(sin(tempo*1.3+fa)+.4*sin(tempo*2.9+fa*3.))*am;transformed.z+=cos(tempo*1.1+fa*1.7)*am*.7;${det.folhagem ? 'transformed.y+=sin(tempo*4.3+position.x*2.7+position.z*3.1+fa)*.045;' : ''}` : det.vento ? 'float bal=transformed.y*transformed.y*.35;transformed.x+=sin(tempo*2.3+instanceMatrix[3].x*.4)*bal;transformed.z+=cos(tempo*1.7+instanceMatrix[3].z*.5)*bal;' : ''}\n#endif\nvPw=(modelMatrix*pw).xyz;\n#include <project_vertex>`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vPw;uniform sampler2D dt,tRef;uniform mat4 mRef;uniform float esc,frc,mol,poc,kRef;uniform vec3 foco;')
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
          vec3 nW=inverseTransformDirection(normal,viewMatrix);float agua=0.;
          ${temTex ? `{vec3 b=pow(abs(nW),vec3(4.));b/=b.x+b.y+b.z;vec3 q=vPw*esc;
          vec4 dx=texture2D(dt,q.zy),dy=texture2D(dt,q.xz),dz=texture2D(dt,q.xy),dd=dx*b.x+dy*b.y+dz*b.z;
          ${molhado ? 'agua=mol*mix(1.,smoothstep(.5,.62,texture2D(dt,vPw.xz*.021).a*.6+texture2D(dt,vPw.zx*.0083).a*.4),poc);' : ''}
          vec3 per=vec3(0.,dx.g-.5,dx.r-.5)*b.x+vec3(dy.r-.5,0.,dy.g-.5)*b.y+vec3(dz.rg-.5,0.)*b.z;
          nW=normalize(nW+per*2.*frc*(1.-agua*.85));normal=normalize((viewMatrix*vec4(nW,0.)).xyz);
          roughnessFactor=clamp(mix(dd.b*(roughnessFactor*1.25),.2,agua),.04,1.);diffuseColor.rgb*=mix(1.,.72+dd.a*.56,min(frc,1.))*(1.-agua*.35);}` : 'agua=mol;'}`);
      if (det.tipo && !molhado) s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight=min(outgoingLight,vec3(1.3)+totalEmissiveRadiance);\n#include <opaque_fragment>');
      if (molhado) s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `
          {vec4 rc=mRef*vec4(vPw,1.);vec2 ru=rc.xy/rc.w+nW.xz*.05;float fr=.05+.95*pow(1.-clamp(dot(normalize(cameraPosition-vPw),nW),0.,1.),4.);
          float per=1.-smoothstep(35.,95.,distance(vPw,foco)),borda=smoothstep(0.,.05,min(min(ru.x,1.-ru.x),min(ru.y,1.-ru.y)));
          outgoingLight=min(outgoingLight,vec3(1.5)+totalEmissiveRadiance);outgoingLight=mix(outgoingLight,min(textureLod(tRef,ru,roughnessFactor*3.5).rgb,vec3(1.8)),clamp(kRef*per*borda*(agua*(.22+fr)+fr*.12),0.,.8));}
          #include <opaque_fragment>`);
    };
    if (det.folhagem) { const antes = m.onBeforeCompile; m.onBeforeCompile = s => { antes(s); s.fragmentShader = s.fragmentShader
      .replace('#include <map_fragment>', '#include <map_fragment>\n{vec2 ta=vMapUv*vec2(textureSize(map,0)),dx=dFdx(ta),dy=dFdy(ta);diffuseColor.a*=1.+max(0.,.5*log2(max(dot(dx,dx),dot(dy,dy))))*.22;}') // a copa não rareia de longe
      .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal=normalize(vNormal);')
      .replace('#include <opaque_fragment>', `
        #if NUM_DIR_LIGHTS>0
        outgoingLight+=diffuseColor.rgb*directionalLights[0].color*.16*pow(clamp(dot(-normalize(vViewPosition),directionalLights[0].direction)*.5+.5,0.,1.),4.); // sol atravessando a folha
        #endif
        outgoingLight=min(outgoingLight,vec3(1.3));
        #include <opaque_fragment>`); }; }
    return m;
  }

  // ---------- Passos de tela cheia ----------
  const camT = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), cenaT = new THREE.Scene(), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quad.frustumCulled = false; cenaT.add(quad);
  const VS = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
  const passo = (uni, fs, def) => new THREE.ShaderMaterial({ uniforms: Object.fromEntries(Object.entries(uni).map(([k, x]) => [k, { value: x }])), defines: def, vertexShader: VS, fragmentShader: 'varying vec2 v;\n' + fs, depthTest: false, depthWrite: false });
  const POS = 'uniform sampler2D tD;uniform mat4 iP;vec3 pv(vec2 p){vec4 q=iP*vec4(vec3(p,texture2D(tD,p).r)*2.-1.,1.);return q.xyz/q.w;}\nfloat ruid(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}\n';
  const v2 = () => new THREE.Vector2(), m4 = () => new THREE.Matrix4();
  const mAO = passo({ tD: null, iP: m4(), P: m4(), raio: .9 }, POS + `uniform mat4 P;uniform float raio;
    void main(){float d=texture2D(tD,v).r;if(d>.99999){gl_FragColor=vec4(1.);return;}vec3 p=pv(v),n=normalize(cross(dFdx(p),dFdy(p)));if(dot(n,p)>0.)n=-n;float dist=-p.z;
      if(dist>90.){gl_FragColor=vec4(1.);return;}float g=ruid(gl_FragCoord.xy)*6.2832,oc=0.;p+=n*(.012+dist*.0025);
      for(int i=0;i<N;i++){float t=(float(i)+.5)/float(N),a=g+float(i)*2.39996,z=1.-t*.85,r=sqrt(1.-z*z);vec3 h=vec3(cos(a)*r,sin(a)*r,z);
        vec3 up=abs(n.y)<.9?vec3(0,1,0):vec3(1,0,0),tx=normalize(cross(up,n)),ty=cross(n,tx);vec3 s=p+(tx*h.x+ty*h.y+n*h.z)*raio*mix(.15,1.,t*t);
        vec4 c=P*vec4(s,1.);vec2 q=c.xy/c.w*.5+.5;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)continue;float zs=pv(q).z;oc+=step(s.z+.01+dist*.001,zs)*smoothstep(0.,1.,raio/max(abs(p.z-zs),.001));}
      float ao=1.-oc/float(N);gl_FragColor=vec4(vec3(mix(ao*ao,1.,smoothstep(50.,90.,dist))),1.);}`, { N: 12 });
  const mAOb = passo({ t: null, tD: null, iP: m4(), px: v2() }, POS + `uniform sampler2D t;uniform vec2 px;void main(){float z=pv(v).z,s=0.,w=0.;for(int i=-2;i<=1;i++)for(int j=-2;j<=1;j++){vec2 q=v+(vec2(i,j)+.5)*px;float k=max(.001,1.-abs(pv(q).z-z)/(.2-z*.02));s+=texture2D(t,q).r*k;w+=k;}gl_FragColor=vec4(vec3(s/w),1.);}`);
  const mBor = passo({ t: null, tAO: null, tD: null, iVP: m4(), aVP: m4(), carros: Array.from({ length: 6 }, m4), meia: Array.from({ length: 6 }, () => new THREE.Vector3()), k: 0, kAO: 1 }, `uniform sampler2D t,tAO,tD;uniform mat4 iVP,aVP,carros[6];uniform vec3 meia[6];uniform float k,kAO;
    float ruid(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
    void main(){vec3 c=texture2D(t,v).rgb;
      #if N>0
      if(k>0.){vec4 w=iVP*vec4(vec3(v,texture2D(tD,v).r)*2.-1.,1.);w/=w.w;float movel=1.;for(int i=0;i<6;i++){vec3 l=abs((carros[i]*vec4(w.xyz,1.)).xyz-vec3(0.,meia[i].y+.14,0.));if(all(lessThan(l,meia[i])))movel=0.;}
        vec4 a=aVP*w;vec2 vel=(v-(a.xy/a.w*.5+.5))*k*movel;float m=length(vel);if(m>.035)vel*=.035/m;
        if(m>.0006){float j=ruid(gl_FragCoord.xy)-.5,s=1.;for(int i=0;i<N;i++){vec2 q=v+vel*((float(i)+.5+j)/float(N)-.5);vec4 e=iVP*vec4(vec3(q,texture2D(tD,q).r)*2.-1.,1.);e/=e.w;float ok=1.;for(int n=0;n<2;n++){int id=n==0?5:0;vec3 l=abs((carros[id]*vec4(e.xyz,1.)).xyz-vec3(0.,meia[id].y+.14,0.));if(all(lessThan(l,meia[id])))ok=0.;}c+=texture2D(t,q).rgb*ok;s+=ok;}c/=s;}}
      #endif
      gl_FragColor=vec4(min(c*mix(1.,texture2D(tAO,v).r,kAO),vec3(60.)),1.);}`, { N: 10 });
  const mRai = passo({ tD: null, sol: v2(), cor: new THREE.Color(), asp: 1 }, `uniform sampler2D tD;uniform vec2 sol;uniform vec3 cor;uniform float asp;
    void main(){vec2 d=(sol-v)*.92/float(N);float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),s=0.,p=1.;vec2 q=v+d*j;
      for(int i=0;i<N;i++){vec2 e=(q-sol)*vec2(asp,1.);float dentro=step(0.,q.x)*step(q.x,1.)*step(0.,q.y)*step(q.y,1.);s+=step(.99999,texture2D(tD,clamp(q,0.,1.)).r)*exp(-dot(e,e)*7.)*p*mix(.6,1.,dentro);p*=.965;q+=d;}
      gl_FragColor=vec4(cor*s/float(N),1.);}`, { N: 28 });
  const mClaro = passo({ t: null, px: v2(), lim: 1 }, 'uniform sampler2D t;uniform vec2 px;uniform float lim;vec3 c(vec2 o){vec3 x=min(texture2D(t,v+o*px).rgb,vec3(20.));float l=max(x.r,max(x.g,x.b));return x*smoothstep(lim,lim+.7,l)/(1.+l*.08);}void main(){gl_FragColor=vec4((c(vec2(-1,-1))+c(vec2(1,-1))+c(vec2(-1,1))+c(vec2(1,1)))*.25,1.);}');
  const mDes = passo({ t: null, px: v2() }, 'uniform sampler2D t;uniform vec2 px;void main(){vec3 s=texture2D(t,v).rgb*4.;s+=texture2D(t,v+px).rgb+texture2D(t,v-px).rgb+texture2D(t,v+vec2(px.x,-px.y)).rgb+texture2D(t,v+vec2(-px.x,px.y)).rgb;gl_FragColor=vec4(s/8.,1.);}');
  const mSob = passo({ t: null, px: v2() }, 'uniform sampler2D t;uniform vec2 px;void main(){vec3 s=vec3(0.);for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)s+=texture2D(t,v+vec2(i,j)*px).rgb*float((2-abs(i))*(2-abs(j)));gl_FragColor=vec4(s/16.,1.);}'); mSob.blending = THREE.AdditiveBlending; mSob.transparent = true;
  const mFim = passo({ t: null, tB: null, tR: null, kB: .3, kR: 0, exp: 1, con: 1, sat: 1, sombra: new THREE.Color(1, 1, 1), luz: new THREE.Color(1, 1, 1), vin: .3 }, `uniform sampler2D t,tB,tR;uniform float kB,kR,exp_,con,sat,vin;uniform vec3 sombra,luz;
    void main(){vec3 c=texture2D(t,v).rgb+texture2D(tB,v).rgb*kB+texture2D(tR,v).rgb*kR;c*=exp_;vec3 a=vec3(.68);c=mix(c,a+(1.-a)*(1.-exp(-(c-a)/(1.-a))),step(a,c));
      float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,sat);c*=mix(sombra,luz,smoothstep(0.,.7,l));c=pow(max(c,0.),vec3(1./2.2));c=clamp((c-.5)*con+.5,0.,1.);
      vec2 q=v-.5;c*=1.-vin*smoothstep(.15,.75,dot(q,q)*1.6);c+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.;gl_FragColor=vec4(c,1.);}`);
  mFim.uniforms.exp_ = mFim.uniforms.exp; delete mFim.uniforms.exp;
  const pintar = (m, alvo) => { quad.material = m; R.setRenderTarget(alvo); R.render(cenaT, camT); };

  const rt = (w, h, o) => new THREE.WebGLRenderTarget(Math.max(1, Math.round(w)), Math.max(1, Math.round(h)), { type: tipo, depthBuffer: false, ...o });
  function soltarAlvos() { if (!alvos) return; for (const a of Object.values(alvos).flat()) { a.depthTexture?.dispose(); a.dispose(); } alvos = null; }
  function criarAlvos() {
    soltarAlvos(); const q = NIVEIS[nivel], prof = new THREE.DepthTexture(W, H, THREE.UnsignedIntType); prof.minFilter = prof.magFilter = THREE.NearestFilter;
    alvos = { cena: rt(W, H, { depthBuffer: true, depthTexture: prof, samples: q.msaa }), cor: rt(W, H), ao: rt(W / 2, H / 2, { type: THREE.UnsignedByteType }), ao2: rt(W / 2, H / 2, { type: THREE.UnsignedByteType }), raios: rt(W / 4, H / 4), bloom: [1, 2, 3, 4, 5].map(i => rt(W / 2 ** i, H / 2 ** i)), ref: rt(W * (q.reflexo || .01), H * (q.reflexo || .01), { depthBuffer: true, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }) };
    u.tRef.value = alvos.ref.texture;
    for (const [m, n] of [[mAO, q.ao], [mRai, q.raios], [mBor, q.borrao]]) if (m.defines.N !== n) { m.defines.N = n; m.needsUpdate = true; }
  }

  // ---------- Reflexo planar: a cena vista por uma câmera espelhada no plano do chão ----------
  const camR = new THREE.PerspectiveCamera(), pl = new THREE.Plane(), v4 = new THREE.Vector4(), qv = new THREE.Vector4(), a3 = new THREE.Vector3(), b3 = new THREE.Vector3(), c3 = new THREE.Vector3(), rot = new THREE.Matrix4();
  function refletir(cena, cam, ponto, normal) {
    a3.setFromMatrixPosition(cam.matrixWorld); if (b3.copy(a3).sub(ponto).dot(normal) < .02) return false;
    rot.extractRotation(cam.matrixWorld); camR.position.copy(ponto).sub(a3).reflect(normal).negate().add(ponto);
    c3.set(0, 0, -1).applyMatrix4(rot).add(a3); b3.copy(ponto).sub(c3).reflect(normal).negate().add(ponto); camR.up.set(0, 1, 0).applyMatrix4(rot).reflect(normal); camR.lookAt(b3); camR.near = cam.near; camR.far = cam.far; camR.updateMatrixWorld(); camR.projectionMatrix.copy(cam.projectionMatrix);
    u.mRef.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(camR.projectionMatrix).multiply(camR.matrixWorldInverse);
    pl.setFromNormalAndCoplanarPoint(normal, ponto).applyMatrix4(camR.matrixWorldInverse); v4.set(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant); // corta o que está abaixo do chão
    const e = camR.projectionMatrix.elements; qv.set((Math.sign(v4.x) + e[8]) / e[0], (Math.sign(v4.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); v4.multiplyScalar(2 / v4.dot(qv)); e[2] = v4.x; e[6] = v4.y; e[10] = v4.z + 1; e[14] = v4.w; camR.projectionMatrixInverse.copy(camR.projectionMatrix).invert();
    R.shadowMap.autoUpdate = false; R.setRenderTarget(alvos.ref); R.clear(); R.render(cena, camR); R.shadowMap.autoUpdate = true; return true;
  }

  const VP = m4(), antes = m4(), dirV = new THREE.Vector3(), NEUTRA = { exp: .86, con: 1.04, sat: 1.05, sombra: '#ffffff', luz: '#ffffff', vin: .16, brilho: .16, lim: 1.15 }; let cenaAntes = null;
  return {
    u, pbr, NIVEIS, get nivel() { return nivel; }, get config() { return NIVEIS[nivel]; },
    iniciar(r) { R = r; if (!R.extensions.has('EXT_color_buffer_float') && !R.extensions.has('EXT_color_buffer_half_float')) tipo = THREE.UnsignedByteType; R.toneMapping = THREE.NoToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; camR.layers.set(0); },
    definirNivel(n) { nivel = clamp(n, 0, 2); soltarAlvos(); },
    tamanho() { const s = R.getDrawingBufferSize(v2()); if (s.x !== W || s.y !== H || !alvos) { W = s.x; H = s.y; criarAlvos(); } },
    corte() { cenaAntes = null; }, // troca brusca de câmera: não borrar
    // Assa um céu HDR (valores acima de 1 no sol) em cubo; serve de fundo e de luz ambiente
    assarCeu(material) {
      const c = new THREE.WebGLCubeRenderTarget(NIVEIS[nivel].ceu, { type: tipo, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }), s = new THREE.Scene(), e = new THREE.Mesh(new THREE.SphereGeometry(10, 48, 32), material); s.add(e);
      new THREE.CubeCamera(.1, 50, c).update(R, s); const pm = new THREE.PMREMGenerator(R), amb = pm.fromCubemap(c.texture); pm.dispose(); e.geometry.dispose(); material.dispose();
      return { fundo: c.texture, luz: amb.texture, soltar() { c.dispose(); amb.dispose(); } };
    },
    // o: { espelho:{ponto,normal}, sol:{dir,cor,forca}, cor:{...}, carros:[], dt, borrao, raioAO }
    desenhar(cena, cam, o = {}) {
      this.tamanho(); const q = NIVEIS[nivel], g = { ...NEUTRA, ...o.cor }, a = alvos; cam.layers.enable(1); cam.updateMatrixWorld(); cena.updateMatrixWorld();
      u.kRef.value = q.reflexo && o.espelho && refletir(cena, cam, o.espelho.ponto, o.espelho.normal) ? 1 : 0; if (o.espelho) u.foco.value.copy(o.espelho.ponto);
      R.setRenderTarget(a.cena); R.clear(); R.render(cena, cam); const D = a.cena.depthTexture;
      if (q.ao) { const x = mAO.uniforms; x.tD.value = D; x.iP.value.copy(cam.projectionMatrixInverse); x.P.value.copy(cam.projectionMatrix); x.raio.value = o.raioAO || .9; pintar(mAO, a.ao); const y = mAOb.uniforms; y.t.value = a.ao.texture; y.tD.value = D; y.iP.value.copy(cam.projectionMatrixInverse); y.px.value.set(1 / a.ao.width, 1 / a.ao.height); pintar(mAOb, a.ao2); }
      VP.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); const b = mBor.uniforms; b.t.value = a.cena.texture; b.tD.value = D; b.tAO.value = a.ao2.texture; b.kAO.value = q.ao ? .85 : 0; b.iVP.value.copy(VP).invert(); b.aVP.value.copy(antes); b.k.value = o.borrao && cenaAntes === cena ? o.borrao * clamp(.0167 / Math.max(o.dt || .0167, .004), .2, 2) : 0;
      (o.carros || []).slice(0, 6).forEach((k, i) => { b.carros.value[i].copy(k.m.matrixWorld).invert(); b.meia.value[i].set(k.c.W / 2 + .2, 1, k.c.L / 2 + (k.usando ? 1.5 : .25)); }); pintar(mBor, a.cor); antes.copy(VP); cenaAntes = cena;
      let kR = 0; if (q.raios && o.sol) { const f = dirV.copy(o.sol.dir).transformDirection(cam.matrixWorldInverse).z; if (f < -.05) { dirV.copy(o.sol.dir).multiplyScalar(1000).add(cam.position).project(cam); const x = mRai.uniforms; x.tD.value = D; x.sol.value.set(dirV.x * .5 + .5, dirV.y * .5 + .5); x.cor.value.set(o.sol.cor); x.asp.value = W / H; pintar(mRai, a.raios); kR = o.sol.forca * smooth(.05, .5, -f); } }
      mClaro.uniforms.t.value = a.cor.texture; mClaro.uniforms.lim.value = g.lim; mClaro.uniforms.px.value.set(.75 / W, .75 / H); pintar(mClaro, a.bloom[0]);
      for (let i = 1; i < 5; i++) { const s = a.bloom[i - 1]; mDes.uniforms.t.value = s.texture; mDes.uniforms.px.value.set(1 / s.width, 1 / s.height); pintar(mDes, a.bloom[i]); }
      R.autoClear = false; for (let i = 4; i > 0; i--) { const s = a.bloom[i]; mSob.uniforms.t.value = s.texture; mSob.uniforms.px.value.set(1 / s.width, 1 / s.height); pintar(mSob, a.bloom[i - 1]); } R.autoClear = true;
      const f = mFim.uniforms; f.t.value = a.cor.texture; f.tB.value = a.bloom[0].texture; f.tR.value = a.raios.texture; f.kB.value = g.brilho; f.kR.value = kR; f.exp_.value = g.exp; f.con.value = g.con; f.sat.value = g.sat; f.vin.value = g.vin; f.sombra.value.set(g.sombra); f.luz.value.set(g.luz); pintar(mFim, null);
    },
  };
})();
const pbr = Graficos.pbr;

// Céu HDR gerado: degradê, sol muito acima de 1, nuvens e estrelas
function materialCeu(p, dirSol, chao) {
  const c = x => new THREE.Color(x), v = p.visual;
  return new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false,
    uniforms: { a: { value: c(p.ceu[0]) }, b: { value: c(p.ceu[1]) }, c: { value: c(p.ceu[2]) }, s: { value: c(p.sol[0]) }, g: { value: c(chao) }, d: { value: dirSol }, e: { value: p.estrelas || 0 }, nu: { value: v.nuvem }, cn: { value: c(v.corNuvem) } },
    vertexShader: 'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 v;uniform vec3 a,b,c,s,g,d,cn;uniform float e,nu;
      float h(vec3 q){q=fract(q*.3183+.1);q*=17.;return fract(q.x*q.y*q.z*(q.x+q.y+q.z));}
      float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
      float fb(vec3 p){float t=0.,k=.5;for(int i=0;i<6;i++){t+=k*n3(p);p=p*2.03+7.;k*=.5;}return t;}
      void main(){vec3 n=normalize(v);float y=max(n.y,0.),q=dot(n,d);vec3 k=mix(c,b,smoothstep(0.,.22,y));k=mix(k,a,smoothstep(.15,.75,y));
        if(e>.5){vec3 z=n*150.,f=floor(z);float r=h(f);k+=step(.985,r)*smoothstep(.45,.05,length(fract(z)-.5))*smoothstep(.08,.4,y)*3.;}
        k+=s*(.5*pow(max(q,0.),12.)*.35+pow(max(q,0.),180.)*.8);k=mix(k,s*14.,smoothstep(.9988,.9993,q));
        vec3 pn=vec3(n.xz/(y+.16)*1.15,2.);float m=fb(pn+fb(pn*1.7)*.6),w=smoothstep(1.-nu,1.35-nu,m+.25)*smoothstep(.015,.14,y);float som=fb(pn+d*.35);
        k=mix(k,cn*mix(.62,1.15,smoothstep(-.12,.18,m-som))+s*pow(max(q,0.),6.)*.8,w*.88);
        k=mix(k,g*.55,smoothstep(-.03,-.3,n.y));gl_FragColor=vec4(k,1.);}` });
}
