// Efeitos visuais: texturas PBR, reflexo planar, céu HDR, sombras, oclusão, luz volumétrica,
// brilho, desfoque de movimento e correção de cor. A cena é desenhada em HDR e tratada em passos.
const Graficos = (() => {
  // Todos os efeitos ficam ligados em todos os níveis; muda só a quantidade de amostras.
  // px: pontos desenhados na cena 3D, depois ampliados com nitidez até a tela (telaMax pontos por ponto CSS).
  const NIVEIS = [
    { nome: 'Leve', px: .66e6, telaMax: 2, msaa: 2, sombra: 1024, reflexo: .3, refCada: 2, ao: 5, borrao: 5, raios: 12, campo: .4 },
    { nome: 'Média', px: 1.05e6, telaMax: 2.5, msaa: 4, sombra: 1024, reflexo: .38, refCada: 2, ao: 7, borrao: 6, raios: 16, campo: .7 },
    { nome: 'Alta', px: 2.3e6, telaMax: 3, msaa: 4, sombra: 2048, reflexo: .5, refCada: 1, ao: 12, borrao: 10, raios: 28, campo: 1 },
  ];
  // Sombra suave: disco de amostras girado a cada ponto, no lugar das 17 leituras do filtro padrão
  const TAPS = matchMedia('(pointer:coarse)').matches ? 6 : 12;
  { const a = THREE.ShaderChunk.shadowmap_pars_fragment, i = a.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )'), j = a.indexOf('#elif defined( SHADOWMAP_TYPE_VSM )');
    if (i > 0 && j > i) THREE.ShaderChunk.shadowmap_pars_fragment = a.slice(0, i) + `#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
      { float g=6.2832*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),q=0.;vec2 px=vec2(1.9)/shadowMapSize;
        for(int i=0;i<${TAPS};i++){float r=sqrt((float(i)+.5)/float(${TAPS})),t=g+float(i)*2.39996;q+=texture2DCompare(shadowMap,shadowCoord.xy+vec2(cos(t),sin(t))*r*px,shadowCoord.z);}
        shadow=q/float(${TAPS}); }
    ` + a.slice(j); }
  // Uniformes compartilhados pelos materiais da cena
  const u = { tRef: { value: null }, mRef: { value: new THREE.Matrix4() }, kRef: { value: 0 }, foco: { value: new THREE.Vector3() }, tempo: { value: 0 } };
  let R, nivel = 2, tipo = THREE.HalfFloatType, W = 1, H = 1, corteRes = 1, quadroN = 0, temRef = 0, alvos = null;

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
  // Fotos de superfícies reais (ver img/tex/LICENCAS.txt): cor dividida pela média, e normal (rg) com rugosidade (b).
  // Sem a foto, vale o relevo gerado abaixo.
  const FOTOS = ['asfalto', 'rocha', 'areia', 'neve', 'concreto', 'casca', 'grama', 'terra', 'pedra', 'folhas', 'madeira', 'metal'], fotos = {}, IGUAL = { grama: 'folha', terra: 'areia', pedra: 'concreto', folhas: 'folha', madeira: 'casca', metal: 'asfalto' };
  // Cada foto tem 25 s para chegar e uma segunda chance, para internet ruim não deixar a tela parada
  const baixar = url => new Promise((ok, erro) => { const i = new Image(), fim = setTimeout(() => { i.onload = i.onerror = null; i.src = ''; erro(new Error(url)); }, 25000); i.onload = () => { clearTimeout(fim); ok(i); }; i.onerror = () => { clearTimeout(fim); erro(new Error(url)); }; i.src = url; }), imagem = url => baixar(url).catch(() => baixar(url));
  const deImagem = (img, o) => { const t = new THREE.Texture(img); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; Object.assign(t, o); t.needsUpdate = true; return t; };
  const buscar = nome => fotos[nome] ||= Promise.all([imagem(`img/tex/${nome}-cor.jpg`), imagem(`img/tex/${nome}-nor.jpg`)]).then(([c, n]) => { fotos[nome].cor = deImagem(c); fotos[nome].nor = deImagem(n); }).catch(() => { delete fotos[nome]; });
  function detalhe(nome) {
    if (fotos[nome]?.nor) return fotos[nome].nor; nome = IGUAL[nome] || nome;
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
  const detalheGerado = nome => { const g = fotos[nome]; delete fotos[nome]; const t = detalhe(nome); if (g) fotos[nome] = g; return t; };
  // Material PBR com o detalhe projetado nos três eixos do mundo, sem precisar de UV.
  // det: { tipo, escala, forca, molhado (0 a 1, liga o reflexo planar), pocas, vento }
  function pbr(o = {}, det = null) {
    o = { ...o }; if ('shininess' in o) { o.roughness = clamp(.62 - o.shininess / 240, .1, 1); delete o.shininess; }
    const m = new THREE.MeshStandardMaterial({ roughness: .8, metalness: 0, ...o }); if (!det) return m;
    const verde = !!(det.verde && fotos.grama?.cor), temTex = !!det.tipo, foto = temTex && !!fotos[det.tipo]?.cor, plano = !!det.plano, molhado = 'molhado' in det, loc = { dt: { value: temTex ? detalhe(det.tipo) : null }, esc: { value: det.escala || .25 }, frc: { value: det.forca ?? 1 }, mol: { value: det.molhado || 0 }, poc: { value: det.pocas || 0 }, da: { value: foto ? fotos[det.tipo].cor : null }, da2: { value: det.verde && fotos.grama?.cor || null }, dt2: { value: det.verde && fotos.grama?.nor || null }, dn: { value: molhado ? detalheGerado('asfalto') : null } };
    m.customProgramCacheKey = () => `nm${+!!det.camadas}${+verde}${+foto}${+plano}${+temTex}${+molhado}${det.vento || 0}${+!!det.folhagem}`;
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, u, loc);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPw;uniform float tempo;')
        .replace('#include <project_vertex>', `vec4 pw=vec4(transformed,1.);\n#ifdef USE_INSTANCING\npw=instanceMatrix*pw;\n${det.vento === 'arvore' ? `float fa=instanceMatrix[3].x*.13+instanceMatrix[3].z*.09,am=max(transformed.y,0.)*.013;transformed.x+=(sin(tempo*1.3+fa)+.4*sin(tempo*2.9+fa*3.))*am;transformed.z+=cos(tempo*1.1+fa*1.7)*am*.7;${det.folhagem ? 'transformed.y+=sin(tempo*4.3+position.x*2.7+position.z*3.1+fa)*.045;' : ''}` : det.vento ? 'float bal=transformed.y*transformed.y*.35;transformed.x+=sin(tempo*2.3+instanceMatrix[3].x*.4)*bal;transformed.z+=cos(tempo*1.7+instanceMatrix[3].z*.5)*bal;' : ''}\n#endif\nvPw=(modelMatrix*pw).xyz;\n#include <project_vertex>`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vPw;uniform sampler2D dt,da,dn,da2,dt2,tRef;uniform mat4 mRef;uniform float esc,frc,mol,poc,kRef;uniform vec3 foco;')
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
          vec3 nW=inverseTransformDirection(normal,viewMatrix);float agua=0.;
          ${temTex ? `{vec3 q=vPw*esc;vec4 dd;vec3 per,ft=vec3(.5);
          ${plano ? `dd=texture2D(dt,q.xz);per=vec3(dd.r-.5,0.,dd.g-.5);${foto ? 'ft=texture2D(da,q.xz).rgb;{vec2 q2=vec2(q.z*.83+q.x*.56,q.z*-.56+q.x*.83)*.23;vec3 f2=texture2D(da,q2).rgb;ft=mix(ft,f2,.42)+(ft-.5)*.16;}' : ''}${verde ? '{float gv=smoothstep(.02,.16,vColor.g-vColor.r);vec4 d2=texture2D(dt2,q.xz*1.2);vec3 g1=mix(texture2D(da2,q.xz*1.2).rgb,texture2D(da2,q.zx*.31).rgb,.4);ft=mix(ft,g1,gv);dd=mix(dd,d2,gv);per=vec3(dd.r-.5,0.,dd.g-.5);}' : ''}`
          : `vec3 b=pow(abs(nW),vec3(4.));b/=b.x+b.y+b.z;vec4 dx=texture2D(dt,q.zy),dy=texture2D(dt,q.xz),dz=texture2D(dt,q.xy);dd=dx*b.x+dy*b.y+dz*b.z;
          per=vec3(0.,dx.g-.5,dx.r-.5)*b.x+vec3(dy.r-.5,0.,dy.g-.5)*b.y+vec3(dz.rg-.5,0.)*b.z;${foto ? 'ft=texture2D(da,q.zy).rgb*b.x+texture2D(da,q.xz).rgb*b.y+texture2D(da,q.xy).rgb*b.z;' : ''}`}
          ${molhado ? 'agua=mol*mix(1.,smoothstep(.5,.62,texture2D(dn,vPw.xz*.021).a*.6+texture2D(dn,vPw.zx*.0083).a*.4),poc);' : ''}
          nW=normalize(nW+per*2.*frc*(1.-agua*.85));normal=normalize((viewMatrix*vec4(nW,0.)).xyz);
          roughnessFactor=clamp(mix(dd.b*(roughnessFactor*1.25),.16,agua),.04,1.);
          ${foto ? `ft*=2.;diffuseColor.rgb*=ft*ft*(1.-agua*.42);${det.camadas ? 'float ond=texture2D(da,vPw.xz*.006).g;vec3 cam=texture2D(da,vec2(vPw.y*.011+ond*.05,.31+vPw.x*.0003)).rgb*2.;diffuseColor.rgb*=mix(vec3(.62,.55,.5),vec3(1.38,1.3,1.2),smoothstep(.72,1.25,cam.g));' : ''}` : 'diffuseColor.rgb*=mix(1.,.72+dd.a*.56,min(frc,1.))*(1.-agua*.35);'}}` : 'agua=mol;'}`);
      if (det.tipo && !molhado) s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight=min(outgoingLight,vec3(1.3)+totalEmissiveRadiance);\n#include <opaque_fragment>');
      if (molhado) s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `
          {vec4 rc=mRef*vec4(vPw,1.);vec2 ru=rc.xy/rc.w+nW.xz*.05;float fr=.05+.95*pow(1.-clamp(dot(normalize(cameraPosition-vPw),nW),0.,1.),4.);
          float per=1.-smoothstep(35.,95.,distance(vPw,foco)),borda=smoothstep(0.,.05,min(min(ru.x,1.-ru.x),min(ru.y,1.-ru.y)));
          outgoingLight=min(outgoingLight,vec3(1.5)+totalEmissiveRadiance);outgoingLight=mix(outgoingLight,min(textureLod(tRef,ru,roughnessFactor*3.5).rgb,vec3(1.8)),clamp(kRef*per*borda*(agua*(.22+fr)+fr*.12),0.,.8));}
          #include <opaque_fragment>`);
    };
    if (det.folhagem) { m.alphaToCoverage = true; const antes = m.onBeforeCompile; m.onBeforeCompile = s => { antes(s); s.fragmentShader = s.fragmentShader
      .replace('#include <map_fragment>', '#include <map_fragment>\n{vec2 ta=vMapUv*vec2(textureSize(map,0)),dx=dFdx(ta),dy=dFdy(ta);diffuseColor.a*=1.+max(0.,.5*log2(max(dot(dx,dx),dot(dy,dy))))*.22;}') // a copa não rareia de longe
      .replace('#include <alphatest_fragment>', 'diffuseColor.a=(diffuseColor.a-alphaTest)/max(fwidth(diffuseColor.a),.001)+.5;if(diffuseColor.a<.08)discard;float cob=clamp(diffuseColor.a,0.,1.);')
      .replace('#include <dithering_fragment>', 'gl_FragColor.a=cob;')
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
  const passo = (uni, fs, def) => new THREE.ShaderMaterial({ uniforms: Object.fromEntries(Object.entries(uni).map(([k, x]) => [k, { value: x }])), ...(def && { defines: def }), vertexShader: VS, fragmentShader: 'varying vec2 v;\n' + fs, depthTest: false, depthWrite: false });
  const POS = 'uniform sampler2D tD;uniform mat4 iP;vec3 pv(vec2 p){vec4 q=iP*vec4(vec3(p,texture2D(tD,p).r)*2.-1.,1.);return q.xyz/q.w;}\nfloat ruid(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}\n';
  const v2 = () => new THREE.Vector2(), m4 = () => new THREE.Matrix4();
  const mAO = passo({ tD: null, iP: m4(), P: m4(), raio: .9 }, POS + `uniform mat4 P;uniform float raio;
    void main(){float d=texture2D(tD,v).r;if(d>.99999){gl_FragColor=vec4(1.,-999.,0.,1.);return;}vec3 p=pv(v),n=normalize(cross(dFdx(p),dFdy(p)));if(dot(n,p)>0.)n=-n;float dist=-p.z;
      if(dist>90.){gl_FragColor=vec4(1.,p.z,0.,1.);return;}float g=ruid(gl_FragCoord.xy)*6.2832,oc=0.;p+=n*(.012+dist*.0025);
      for(int i=0;i<N;i++){float t=(float(i)+.5)/float(N),a=g+float(i)*2.39996,z=1.-t*.85,r=sqrt(1.-z*z);vec3 h=vec3(cos(a)*r,sin(a)*r,z);
        vec3 up=abs(n.y)<.9?vec3(0,1,0):vec3(1,0,0),tx=normalize(cross(up,n)),ty=cross(n,tx);vec3 s=p+(tx*h.x+ty*h.y+n*h.z)*raio*mix(.15,1.,t*t);
        vec4 c=P*vec4(s,1.);vec2 q=c.xy/c.w*.5+.5;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)continue;float zs=pv(q).z;oc+=step(s.z+.01+dist*.001,zs)*smoothstep(0.,1.,raio/max(abs(p.z-zs),.001));}
      float ao=1.-oc/float(N);gl_FragColor=vec4(mix(ao*ao,1.,smoothstep(50.,90.,dist)),p.z,0.,1.);}`, { N: 12 });
  const mAOb = passo({ t: null, px: v2() }, 'uniform sampler2D t;uniform vec2 px;void main(){float z=texture2D(t,v).g,s=0.,w=0.;for(int i=-2;i<=1;i++)for(int j=-2;j<=1;j++){vec2 a=texture2D(t,v+(vec2(i,j)+.5)*px).rg;float k=max(.001,1.-abs(a.g-z)/(.2-z*.02));s+=a.r*k;w+=k;}gl_FragColor=vec4(vec3(s/w),1.);}');
  // Velocidade de cada ponto da tela e máscara dos carros, em meia resolução; o borrão só consulta o resultado
  const mVel = passo({ tD: null, iVP: m4(), aVP: m4(), carros: Array.from({ length: 6 }, m4), meia: Array.from({ length: 6 }, () => new THREE.Vector3()), k: 0 }, `uniform sampler2D tD;uniform mat4 iVP,aVP,carros[6];uniform vec3 meia[6];uniform float k;
    void main(){vec4 w=iVP*vec4(vec3(v,texture2D(tD,v).r)*2.-1.,1.);w/=w.w;float livre=1.;for(int i=0;i<6;i++){vec3 l=abs((carros[i]*vec4(w.xyz,1.)).xyz-vec3(0.,meia[i].y+.14,0.));if(all(lessThan(l,meia[i])))livre=0.;}
      vec4 a=aVP*w;vec2 vel=(v-(a.xy/a.w*.5+.5))*k*livre;float m=length(vel);if(m>.022)vel*=.022/m;gl_FragColor=vec4(vel,livre,1.);}`);
  const mBor = passo({ t: null, tAO: null, tV: null, k: 0, kAO: 1 }, `uniform sampler2D t,tAO,tV;uniform float k,kAO;
    void main(){vec3 c=texture2D(t,v).rgb;
      if(k>0.){vec3 vz=texture2D(tV,v).xyz;vec2 vel=vz.xy*smoothstep(.55,1.,vz.z);if(dot(vel,vel)>3.6e-7){float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5,s=1.;for(int i=0;i<N;i++){vec2 q=v+vel*((float(i)+.5+j)/float(N)-.5);float ok=texture2D(tV,q).z;c+=texture2D(t,q).rgb*ok;s+=ok;}c/=s;}}
      gl_FragColor=vec4(min(c*mix(1.,texture2D(tAO,v).r,kAO),vec3(60.)),1.);}`, { N: 10 });
  const mRai = passo({ tD: null, sol: v2(), cor: new THREE.Color(), asp: 1 }, `uniform sampler2D tD;uniform vec2 sol;uniform vec3 cor;uniform float asp;
    void main(){vec2 d=(sol-v)*.92/float(N);float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),s=0.,p=1.;vec2 q=v+d*j;
      for(int i=0;i<N;i++){vec2 e=(q-sol)*vec2(asp,1.);float dentro=step(0.,q.x)*step(q.x,1.)*step(0.,q.y)*step(q.y,1.);s+=step(.99999,texture2D(tD,clamp(q,0.,1.)).r)*exp(-dot(e,e)*7.)*p*mix(.6,1.,dentro);p*=.965;q+=d;}
      gl_FragColor=vec4(cor*s/float(N),1.);}`, { N: 28 });
  const mClaro = passo({ t: null, px: v2(), lim: 1 }, 'uniform sampler2D t;uniform vec2 px;uniform float lim;vec3 c(vec2 o){vec3 x=min(texture2D(t,v+o*px).rgb,vec3(20.));float l=max(x.r,max(x.g,x.b));return x*smoothstep(lim,lim+.7,l)/(1.+l*.08);}void main(){gl_FragColor=vec4((c(vec2(-1,-1))+c(vec2(1,-1))+c(vec2(-1,1))+c(vec2(1,1)))*.25,1.);}');
  const mDes = passo({ t: null, px: v2() }, 'uniform sampler2D t;uniform vec2 px;void main(){vec3 s=texture2D(t,v).rgb*4.;s+=texture2D(t,v+px).rgb+texture2D(t,v-px).rgb+texture2D(t,v+vec2(px.x,-px.y)).rgb+texture2D(t,v+vec2(-px.x,px.y)).rgb;gl_FragColor=vec4(s/8.,1.);}');
  const mSob = passo({ t: null, px: v2() }, 'uniform sampler2D t;uniform vec2 px;void main(){vec3 s=vec3(0.);for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)s+=texture2D(t,v+vec2(i,j)*px).rgb*float((2-abs(i))*(2-abs(j)));gl_FragColor=vec4(s/16.,1.);}'); mSob.blending = THREE.AdditiveBlending; mSob.transparent = true;
  const mFim = passo({ t: null, tB: null, tR: null, kB: .3, kR: 0, exp: 1, con: 1, sat: 1, px: v2(), nit: .5, sombra: new THREE.Color(1, 1, 1), luz: new THREE.Color(1, 1, 1), vin: .3 }, `uniform vec2 px;uniform float nit;uniform sampler2D t,tB,tR;uniform float kB,kR,exp_,con,sat,vin;uniform vec3 sombra,luz;
    vec3 T(vec2 o){vec3 x=texture2D(t,v+o*px).rgb;return x/(1.+max(x.r,max(x.g,x.b)));}
    void main(){vec3 m=T(vec2(0.)),n1=T(vec2(0.,1.)),n2=T(vec2(0.,-1.)),n3=T(vec2(1.,0.)),n4=T(vec2(-1.,0.)),lo=min(m,min(min(n1,n2),min(n3,n4))),hi=max(m,max(max(n1,n2),max(n3,n4)));
      m=clamp(m+(m-(n1+n2+n3+n4)*.25)*nit,lo,hi);m/=max(1.-max(m.r,max(m.g,m.b)),.015);vec3 c=m+texture2D(tB,v).rgb*kB+texture2D(tR,v).rgb*kR;c*=exp_;vec3 a=vec3(.68);c=mix(c,a+(1.-a)*(1.-exp(-(c-a)/(1.-a))),step(a,c));
      float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,sat);c*=mix(sombra,luz,smoothstep(0.,.7,l));c=pow(max(c,0.),vec3(1./2.2));c=clamp((c-.5)*con+.5,0.,1.);
      vec2 q=v-.5;c*=1.-vin*smoothstep(.15,.75,dot(q,q)*1.6);c+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.;gl_FragColor=vec4(c,1.);}`);
  mFim.uniforms.exp_ = mFim.uniforms.exp; delete mFim.uniforms.exp;
  const pintar = (m, alvo) => { quad.material = m; R.setRenderTarget(alvo); R.render(cenaT, camT); };

  const rt = (w, h, o) => new THREE.WebGLRenderTarget(Math.max(1, Math.round(w)), Math.max(1, Math.round(h)), { type: tipo, depthBuffer: false, ...o });
  function soltarAlvos() { if (!alvos) return; for (const a of Object.values(alvos).flat()) { a.depthTexture?.dispose(); a.dispose(); } alvos = null; }
  function criarAlvos() {
    soltarAlvos(); const q = NIVEIS[nivel], prof = new THREE.DepthTexture(W, H, THREE.UnsignedIntType); prof.minFilter = prof.magFilter = THREE.NearestFilter;
    alvos = { cena: rt(W, H, { depthBuffer: true, depthTexture: prof, samples: q.msaa }), cor: rt(W, H), vel: rt(W / 2, H / 2), ao: rt(W / 2, H / 2, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }), ao2: rt(W / 2, H / 2, { type: THREE.UnsignedByteType }), raios: rt(W / 4, H / 4), bloom: [1, 2, 3, 4, 5].map(i => rt(W / 2 ** i, H / 2 ** i)), ref: rt(W * (q.reflexo || .01), H * (q.reflexo || .01), { depthBuffer: true, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }) };
    u.tRef.value = alvos.ref.texture; temRef = 0;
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
    // Corte de resolução, usado só se o aparelho não acompanhar; nunca abaixo de 80% por lado
    get corteRes() { return corteRes; }, set corteRes(x) { corteRes = clamp(x, .8, 1); },
    // Tira da memória do aparelho as fotos que a próxima pista não usa (voltam sozinhas quando precisar)
    aliviar(usa) { for (const n in fotos) if (!usa.includes(n)) { fotos[n].cor?.dispose(); fotos[n].nor?.dispose(); } },
    // Luz de estúdio fotografada, para a garagem
    estudio(foto) {
      const t = new THREE.Texture(foto); t.needsUpdate = true; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter;
      const m = new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { t: { value: t } }, vertexShader: 'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 v;uniform sampler2D t;void main(){vec3 n=normalize(v);vec3 k=pow(textureLod(t,vec2(atan(n.z,n.x)/6.28319+.5,1.-acos(clamp(n.y,-1.,1.))/3.14159),0.).rgb,vec3(2.2));gl_FragColor=vec4(k/max(1.-k,.03)*vec3(.92,1.,1.06),1.);}' });
      const s = new THREE.Scene(), e = new THREE.Mesh(new THREE.SphereGeometry(10, 32, 20), m), pm = new THREE.PMREMGenerator(R); s.add(e); const l = pm.fromScene(s, 0).texture; pm.dispose(); t.dispose(); m.dispose(); e.geometry.dispose(); return l;
    },
    get altura() { return H; }, fotos: lista => Promise.all(lista.filter(n => FOTOS.includes(n)).map(buscar)), imagem, deImagem,
    tamanho() { const s = R.getDrawingBufferSize(v2()), e = Math.min(1, Math.sqrt(NIVEIS[nivel].px / (s.x * s.y))) * corteRes, w = Math.round(s.x * e), h = Math.round(s.y * e); if (w !== W || h !== H || !alvos) { W = w; H = h; criarAlvos(); } },
    corte() { cenaAntes = null; temRef = 0; }, // troca brusca de câmera: não borrar
    // Monta a cúpula do céu e assa a luz ambiente a partir dela
    assarCeu(material) {
      const c = new THREE.WebGLCubeRenderTarget(256, { type: tipo, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }), s = new THREE.Scene(), e = new THREE.Mesh(new THREE.SphereGeometry(10, 32, 20), material); e.frustumCulled = false; e.renderOrder = 1; s.add(e);
      new THREE.CubeCamera(.1, 50, c).update(R, s); const pm = new THREE.PMREMGenerator(R), amb = pm.fromCubemap(c.texture); pm.dispose(); c.dispose();
      return { cupula: e, luz: amb.texture, soltar() { amb.dispose(); e.geometry.dispose(); material.uniforms.t.value.dispose(); material.dispose(); } };
    },
    // o: { espelho:{ponto,normal}, sol:{dir,cor,forca}, cor:{...}, carros:[], dt, borrao, raioAO }
    desenhar(cena, cam, o = {}) {
      this.tamanho(); const q = NIVEIS[nivel], g = { ...NEUTRA, ...o.cor }, a = alvos; cam.layers.enable(1); cam.updateMatrixWorld(); cena.updateMatrixWorld();
      if (!o.espelho) temRef = 0; else if (!temRef || ++quadroN % q.refCada === 0) temRef = refletir(cena, cam, o.espelho.ponto, o.espelho.normal) ? 1 : 0; u.kRef.value = temRef; if (o.espelho) u.foco.value.copy(o.espelho.ponto);
      R.setRenderTarget(a.cena); R.clear(); R.render(cena, cam); const D = a.cena.depthTexture;
      if (q.ao) { const x = mAO.uniforms; x.tD.value = D; x.iP.value.copy(cam.projectionMatrixInverse); x.P.value.copy(cam.projectionMatrix); x.raio.value = o.raioAO || .9; pintar(mAO, a.ao); const y = mAOb.uniforms; y.t.value = a.ao.texture; y.px.value.set(1 / a.ao.width, 1 / a.ao.height); pintar(mAOb, a.ao2); }
      VP.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); const b = mVel.uniforms, z = mBor.uniforms; z.t.value = a.cena.texture; z.tV.value = a.vel.texture; b.tD.value = D; z.tAO.value = a.ao2.texture; z.kAO.value = q.ao ? .85 : 0; b.iVP.value.copy(VP).invert(); b.aVP.value.copy(antes); b.k.value = o.borrao && cenaAntes === cena ? o.borrao * clamp(.0167 / Math.max(o.dt || .0167, .004), .2, 2) : 0;
      (o.carros || []).slice(0, 6).forEach((k, i) => { b.carros.value[i].copy(k.m.matrixWorld).invert(); b.meia.value[i].set(k.c.W / 2 + .2, 1, k.c.L / 2 + (k.usando ? 1.5 : .25)); }); z.k.value = b.k.value; if (z.k.value) pintar(mVel, a.vel); pintar(mBor, a.cor); antes.copy(VP); cenaAntes = cena;
      let kR = 0; if (q.raios && o.sol) { const f = dirV.copy(o.sol.dir).transformDirection(cam.matrixWorldInverse).z; if (f < -.05) { dirV.copy(o.sol.dir).multiplyScalar(1000).add(cam.position).project(cam); const x = mRai.uniforms; x.tD.value = D; x.sol.value.set(dirV.x * .5 + .5, dirV.y * .5 + .5); x.cor.value.set(o.sol.cor); x.asp.value = W / H; pintar(mRai, a.raios); kR = o.sol.forca * smooth(.05, .5, -f); } }
      mClaro.uniforms.t.value = a.cor.texture; mClaro.uniforms.lim.value = g.lim; mClaro.uniforms.px.value.set(.75 / W, .75 / H); pintar(mClaro, a.bloom[0]);
      for (let i = 1; i < 5; i++) { const s = a.bloom[i - 1]; mDes.uniforms.t.value = s.texture; mDes.uniforms.px.value.set(1 / s.width, 1 / s.height); pintar(mDes, a.bloom[i]); }
      R.autoClear = false; for (let i = 4; i > 0; i--) { const s = a.bloom[i]; mSob.uniforms.t.value = s.texture; mSob.uniforms.px.value.set(1 / s.width, 1 / s.height); pintar(mSob, a.bloom[i - 1]); } R.autoClear = true;
      const f = mFim.uniforms; f.t.value = a.cor.texture; f.tB.value = a.bloom[0].texture; f.tR.value = a.raios.texture; f.kB.value = g.brilho; f.kR.value = kR; f.exp_.value = g.exp; f.con.value = g.con; f.sat.value = g.sat; f.vin.value = g.vin; f.sombra.value.set(g.sombra); f.luz.value.set(g.luz); f.px.value.set(1 / W, 1 / H); f.nit.value = .55; pintar(mFim, null);
    },
  };
})();
const pbr = Graficos.pbr;

// Céu HDRI: fotografia em alta faixa dinâmica (img/ceu), guardada como x/(1+x) e desfeita aqui.
// A cúpula fica sempre no infinito e serve de fundo, de reflexo e de luz ambiente.
const CEUS = { // u e altura do sol na foto, cor do horizonte, tinta e força
  praia: { u: .595, alto: 47.9, hor: [.5, .54, .65], tinta: [1.02, 1, .98], f: 1.25 }, canion: { u: .612, alto: 9, hor: [.7, .55, .46], tinta: [1.16, .98, .8], f: 1.15 },
  doce: { u: .6, alto: 43.1, hor: [.6, .65, .58], tinta: [1.12, .92, 1.06], f: 1.1 }, gelo: { u: .599, alto: 17.1, hor: [.98, 1.15, 1.34], tinta: [.5, .72, 1], f: .3 },
  apocalipse: { u: .467, alto: 20, hor: [.25, .23, .21], tinta: [1.5, .86, .52], f: 1.05 }, neon: { u: .604, alto: 15.9, hor: [.42, .29, .36], tinta: [.62, .42, 1.15], f: .3 },
  trem: { u: .6, alto: 9, hor: [1.59, 1.15, .73], tinta: [1.12, .92, .86], f: .5 }, floresta: { u: .6, alto: 39.5, hor: [.3, .42, .2], tinta: [1, 1.04, .86], f: 1.15 },
  vulcao: { u: .582, alto: 23, hor: [.2, .17, .15], tinta: [1.12, .84, .76], f: .9 }, carnaval: { u: .597, alto: 28.3, hor: [1.76, 2.12, 2.49], tinta: [1.02, 1, 1], f: .3 },
  orbital: { u: .6, alto: 24, hor: [.041, .038, .059], tinta: [1, 1, 1.05], f: 1 }, geleira: { u: .639, alto: 9, hor: [1.13, .9, .71], tinta: [.92, 1.02, 1.2], f: .62 },
  submerso: { u: .626, alto: 47, hor: [.29, .33, .39], tinta: [.98, 1.08, 1], f: 1.35 }, fabrica: { u: .684, alto: 40, hor: [1.63, 1.47, 1.14], tinta: [1.02, .98, .94], f: .42 },
  ilhas: { u: .701, alto: 20, hor: [.22, .23, .26], tinta: [.78, .84, 1.12], f: .8 },
};
const corHorizonte = id => { const c = CEUS[id]; return new THREE.Color().setRGB(...c.hor.map((h, i) => h * c.tinta[i] * c.f)); };
function materialCeu(p, dirSol, foto) {
  const c = CEUS[p.id], t = new THREE.Texture(foto); t.wrapS = THREE.RepeatWrapping; t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; t.needsUpdate = true;
  return new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false,
    uniforms: { t: { value: t }, giro: { value: c.u - Math.atan2(dirSol.z, dirSol.x) / 6.28319 }, tinta: { value: new THREE.Vector3(...c.tinta).multiplyScalar(c.f) }, hor: { value: corHorizonte(p.id) } },
    vertexShader: 'varying vec3 v;void main(){v=position;vec4 q=projectionMatrix*vec4(mat3(modelViewMatrix)*position,1.);gl_Position=q.xyww;}',
    fragmentShader: `varying vec3 v;uniform sampler2D t;uniform float giro;uniform vec3 tinta,hor;
      void main(){vec3 n=normalize(v);float y=max(n.y,.006);vec2 q=vec2(atan(n.z,n.x)/6.28319+giro,1.-acos(clamp(y,-1.,1.))/3.14159*(180./95.6));
        vec3 k=pow(textureLod(t,q,0.).rgb,vec3(2.2));k=k/max(1.-k,.024);k*=tinta;k=mix(hor,k,smoothstep(-.02,.075,n.y));gl_FragColor=vec4(k,1.);}` });
}
