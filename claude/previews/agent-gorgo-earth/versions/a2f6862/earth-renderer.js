import * as THREE from 'three';

// All image assets are bundled locally: no tile service, API key or runtime CDN.
export async function createEarth({scene, renderer, radius}) {
 const loader = new THREE.TextureLoader();
 const paths = ['surface-nasa-5400.jpg', 'ocean-mask.jpg', 'clouds.png'];
 const [surface, ocean, clouds] = await Promise.all(paths.map(file => loader.loadAsync('assets/earth/' + file)));
 for (const texture of [surface, ocean, clouds]) {
  texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = true;
 }
 surface.colorSpace = THREE.SRGBColorSpace;
 clouds.colorSpace = THREE.SRGBColorSpace;
 // SphereGeometry's default meridian is 90 degrees away from our geographic axes.
 // Rotate geometry, not UVs, so interpolation stays continuous at the date line.
 const geometry = new THREE.SphereGeometry(radius, 192, 96).rotateY(-Math.PI / 2);
 const material = new THREE.MeshPhongMaterial({
  map: surface,
  specularMap: ocean, specular: new THREE.Color('#3e5d72'), shininess: 34,
 });
 material.onBeforeCompile = shader => {
  shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', `
   float limb = pow(1.0 - max(0.0, dot(normalize(normal), normalize(vViewPosition))), 3.5);
   outgoingLight += vec3(0.06, 0.22, 0.46) * limb * 0.46;
   #include <opaque_fragment>`);
 };
 const terrain = new THREE.Mesh(geometry, material);
 terrain.name = 'NASA Blue Marble surface';
 scene.add(terrain);
 const cloudLayer = new THREE.Mesh(geometry.clone(), new THREE.MeshPhongMaterial({
  map: clouds, transparent: true, opacity: 0.36, depthWrite: false,
  shininess: 0, color: '#f2f7ff',
 }));
 cloudLayer.scale.setScalar(1.004);
 cloudLayer.name = 'Cloud cover';
 cloudLayer.renderOrder = 1;
 scene.add(cloudLayer);
 // Fresnel falloff produces a thin luminous limb, without a flat translucent shell.
 const atmosphere = new THREE.Mesh(new THREE.SphereGeometry(radius * 1.025, 128, 64), new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, side: THREE.BackSide,
  blending: THREE.AdditiveBlending, toneMapped: false,
  vertexShader: `varying vec3 vNormal; varying vec3 vView;
   void main(){ vec4 p=modelViewMatrix*vec4(position,1.0);
    vNormal=normalize(normalMatrix*normal); vView=-p.xyz; gl_Position=projectionMatrix*p; }`,
  fragmentShader: `varying vec3 vNormal; varying vec3 vView;
   void main(){ float facing=abs(dot(normalize(vNormal),normalize(vView)));
    float glow=pow(1.0-facing,5.4);
    gl_FragColor=vec4(vec3(0.13,0.39,0.85),glow*0.58); }`,
 }));
 atmosphere.name = 'Atmospheric scattering';
 atmosphere.renderOrder = 2;
 scene.add(atmosphere);
 scene.add(new THREE.AmbientLight('#d8e5f5', 1.42));
 const sun = new THREE.DirectionalLight('#fff6eb', 1.68);
 scene.add(sun);
 // Dim, deterministic stars keep the planet as the focal point.
 const starPositions = [], starColors = [];
 let seed = 7321;
 const random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
 for (let i = 0; i < 850; i++) {
  const y = random()*2-1, angle=random()*Math.PI*2, ring=Math.sqrt(1-y*y);
  starPositions.push(Math.cos(angle)*ring*210,y*210,Math.sin(angle)*ring*210);
  const brightness=.15+random()*.3;starColors.push(brightness*.75,brightness*.86,brightness);
 }
 const starsGeometry = new THREE.BufferGeometry();
 starsGeometry.setAttribute('position',new THREE.Float32BufferAttribute(starPositions,3));
 starsGeometry.setAttribute('color',new THREE.Float32BufferAttribute(starColors,3));
 const stars = new THREE.Points(starsGeometry,new THREE.PointsMaterial({vertexColors:true,size:.6,sizeAttenuation:false,depthWrite:false,toneMapped:false}));
 stars.name='Distant stars';scene.add(stars);
 const right=new THREE.Vector3(),up=new THREE.Vector3(),direction=new THREE.Vector3();
 return {
  terrain, clouds:cloudLayer, atmosphere,
  update(camera) {
   // A fixed studio light relative to the view keeps destinations readable while orbiting.
   direction.copy(camera.position).normalize();
   right.setFromMatrixColumn(camera.matrixWorld,0);up.setFromMatrixColumn(camera.matrixWorld,1);
   sun.position.copy(direction).multiplyScalar(80).addScaledVector(right,-35).addScaledVector(up,40);
  },
 };
}
