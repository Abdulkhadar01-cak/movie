import * as THREE from 'three';
import gsap from 'gsap';
import {
  MOCK_CITIES,
  MOCK_MOVIES,
  INITIAL_BOOKED_SEATS,
  INITIAL_LOCKED_SEATS,
} from '@data/mockMovies.js';
import { authService } from '@services/authService.js';
import { bookingState } from '@services/bookingState.js';
import { ROWS, COLS, getSeatMetadata } from '@utils/seatLayout.js';
import { CameraRig } from '@world/CameraRig.js';
import {
  createCityPlaqueTexture,
  createPosterTexture,
  createScreenTexture,
} from '@world/posterTexture.js';

const SEAT_COLORS = {
  available: 0x16a34a,
  booked: 0x991b1b,
  locked: 0xd97706,
  selected: 0xd4af37,
};

/**
 * Continuous 3D Virtual Cinema World.
 * Combines Entrance Atrium, 3D Movie Gallery, Luxury Auditorium, and Interactive 3D Seats
 * in one seamless Three.js scene.
 */
export class CineVaultWorld {
  constructor(container, callbacks = {}) {
    this.container = container;
    this.callbacks = callbacks;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x050508);
    this.scene.fog = new THREE.FogExp2(0x050508, 0.017);

    this.camera = new THREE.PerspectiveCamera(
      56,
      window.innerWidth / window.innerHeight,
      0.1,
      120
    );
    this.camera.position.set(0, 2.5, 29);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    this.container.appendChild(this.renderer.domElement);

    this.cameraRig = new CameraRig(this.camera, this.renderer.domElement);
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();

    this.posterMeshes = [];
    this.cityMeshes = [];
    this.cityGroup = new THREE.Group();
    this.cityGroup.visible = false;
    this.scene.add(this.cityGroup);
    this.galleryGroup = new THREE.Group();
    this.scene.add(this.galleryGroup);
    this.activeFilter = 'kannada';
    this.galleryPage = 0;
    this.pageSize = 6;
    this.seatGroups = new Map();
    this.hoveredObject = null;
    this.selectedSeatId = null;
    this.activeMovie = MOCK_MOVIES[0];

    this._buildLighting();
    this._buildArchitecture();
    this._buildParticles();
    this._buildCityPlazas();
    this._buildMovieGallery();
    this._buildAuditorium();

    this._onPointerMove = this._onPointerMove.bind(this);
    this._onClick = this._onClick.bind(this);
    this._onResize = this._onResize.bind(this);

    this.renderer.domElement.addEventListener('pointermove', this._onPointerMove);
    this.renderer.domElement.addEventListener('click', this._onClick);
    window.addEventListener('resize', this._onResize);

    this.clock = new THREE.Clock();
    this.animId = 0;
    this._animate();
  }

  _buildLighting() {
    const ambient = new THREE.AmbientLight(0xffffff, 0.32);
    this.scene.add(ambient);

    const atriumGold = new THREE.PointLight(0xd4af37, 3.4, 26);
    atriumGold.position.set(0, 5.5, 22);
    this.scene.add(atriumGold);

    const galleryLight = new THREE.PointLight(0xf3d576, 3.2, 24);
    galleryLight.position.set(0, 5.2, 10);
    this.scene.add(galleryLight);

    const crimsonAccent = new THREE.PointLight(0xb91c1c, 2.8, 28);
    crimsonAccent.position.set(0, 5, 1);
    this.scene.add(crimsonAccent);

    this.screenLight = new THREE.PointLight(0xf3d576, 3.5, 34);
    this.screenLight.position.set(0, 4.2, -20.5);
    this.scene.add(this.screenLight);
  }

  _buildArchitecture() {
    // Continuous obsidian floor
    const floorGeo = new THREE.PlaneGeometry(24, 68);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x09090d,
      roughness: 0.35,
      metalness: 0.25,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0, 4);
    this.scene.add(floor);

    // Gold central carpet/runner from entrance to auditorium portal
    const runnerGeo = new THREE.PlaneGeometry(2.4, 28);
    const runnerMat = new THREE.MeshStandardMaterial({
      color: 0x3b0a0e,
      roughness: 0.85,
    });
    const runner = new THREE.Mesh(runnerGeo, runnerMat);
    runner.rotation.x = -Math.PI / 2;
    runner.position.set(0, 0.01, 15);
    this.scene.add(runner);

    // Architectural columns along atrium & gallery
    const colGeo = new THREE.BoxGeometry(0.65, 8.5, 0.65);
    const colMat = new THREE.MeshStandardMaterial({
      color: 0x14141a,
      metalness: 0.5,
      roughness: 0.4,
    });
    const trimGeo = new THREE.BoxGeometry(0.74, 0.16, 0.74);
    const trimMat = new THREE.MeshStandardMaterial({
      color: 0xd4af37,
      metalness: 0.85,
      roughness: 0.25,
    });

    const zPositions = [24, 18, 12, 4, -2];
    zPositions.forEach((z) => {
      [-7.2, 7.2].forEach((x) => {
        const col = new THREE.Mesh(colGeo, colMat);
        col.position.set(x, 4.25, z);
        this.scene.add(col);

        const trim = new THREE.Mesh(trimGeo, trimMat);
        trim.position.set(x, 0.12, z);
        this.scene.add(trim);
      });
    });

    // Entrance & Auditorium Portal Arches
    const archGeo = new THREE.TorusGeometry(4.2, 0.14, 12, 48, Math.PI);
    const archMat = new THREE.MeshStandardMaterial({
      color: 0xd4af37,
      emissive: 0x4a3508,
      metalness: 0.85,
      roughness: 0.2,
    });
    [21, 1].forEach((z) => {
      const arch = new THREE.Mesh(archGeo, archMat);
      arch.position.set(0, 2.2, z);
      this.scene.add(arch);
    });

    // Subtle floating gold cinema rings in the Atrium for Login & Entrance depth
    this.loginRings = new THREE.Group();
    this.loginRings.position.set(0, 3.6, 18.5);
    const ringGeo1 = new THREE.TorusGeometry(2.4, 0.035, 12, 64);
    const ringGeo2 = new THREE.TorusGeometry(3.1, 0.025, 12, 64);
    const ringMat = new THREE.MeshStandardMaterial({
      color: 0xd4af37,
      emissive: 0x3b2706,
      metalness: 0.9,
      roughness: 0.2,
    });
    const ring1 = new THREE.Mesh(ringGeo1, ringMat);
    const ring2 = new THREE.Mesh(ringGeo2, ringMat);
    ring2.rotation.x = Math.PI / 5;
    this.loginRings.add(ring1, ring2);
    this.scene.add(this.loginRings);
  }

  _buildParticles() {
    const count = 240;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 20;
      positions[i * 3 + 1] = Math.random() * 8 + 0.4;
      positions[i * 3 + 2] = Math.random() * 54 - 24;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xf3d576,
      size: 0.065,
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.particles = new THREE.Points(geo, mat);
    this.scene.add(this.particles);
  }

  _buildCityPlazas() {
    const plaqueGeo = new THREE.BoxGeometry(2.1, 1.05, 0.1);
    const frameGeo = new THREE.BoxGeometry(2.22, 1.17, 0.06);
    const frameMat = new THREE.MeshStandardMaterial({
      color: 0xd4af37,
      metalness: 0.85,
      roughness: 0.22,
    });

    const selectedCityId = bookingState.getState().selectedCityId;

    MOCK_CITIES.forEach((city, idx) => {
      const row = Math.floor(idx / 4); // 0 (top) or 1 (bottom)
      const col = idx % 4; // 0..3
      const x = (col - 1.5) * 2.55;
      const y = row === 0 ? 3.25 : 1.85;
      const z = 20.8 + Math.abs(col - 1.5) * 0.35;

      const group = new THREE.Group();
      group.position.set(x, y, z);
      group.rotation.y = -(col - 1.5) * 0.12;

      const tex = createCityPlaqueTexture(city, city.cityId === selectedCityId);
      const mat = new THREE.MeshStandardMaterial({
        map: tex,
        emissive: 0xffffff,
        emissiveMap: tex,
        emissiveIntensity: 0.9,
        roughness: 0.3,
        metalness: 0.15,
      });

      const plaque = new THREE.Mesh(plaqueGeo, mat);
      plaque.userData = { type: 'CITY', city, group, baseY: y };

      const frame = new THREE.Mesh(frameGeo, frameMat);
      frame.position.z = -0.04;

      group.add(frame, plaque);
      this.cityGroup.add(group);
      this.cityMeshes.push(plaque);
    });
  }

  refreshCityPlazas() {
    const selectedCityId = bookingState.getState().selectedCityId;
    this.cityMeshes.forEach((plaque) => {
      const { city } = plaque.userData;
      if (plaque.material?.map) plaque.material.map.dispose();
      const nextTex = createCityPlaqueTexture(city, city.cityId === selectedCityId);
      plaque.material.map = nextTex;
      plaque.material.emissiveMap = nextTex;
      plaque.material.needsUpdate = true;
    });
  }

  _buildMovieGallery() {
    this.posterGeo = new THREE.BoxGeometry(1.85, 2.85, 0.14);
    this.frameGeo = new THREE.BoxGeometry(2.0, 3.0, 0.1);
    this.frameMat = new THREE.MeshStandardMaterial({
      color: 0xd4af37,
      metalness: 0.85,
      roughness: 0.22,
    });
    this.setGalleryFilter(this.activeFilter, 0);
  }

  getFilteredMovies(filterId = this.activeFilter) {
    if (filterId === 'recent') {
      return MOCK_MOVIES.filter((m) => m.isRecent);
    }
    return MOCK_MOVIES.filter((m) => m.industry === filterId);
  }

  getGalleryInfo() {
    const allMovies = this.getFilteredMovies();
    const totalMovies = allMovies.length;
    const totalPages = Math.max(1, Math.ceil(totalMovies / this.pageSize));
    const page = Math.min(this.galleryPage, totalPages - 1);
    return {
      filterId: this.activeFilter,
      page,
      totalPages,
      totalMovies,
      allMovies,
    };
  }

  setIndustry(industryId) {
    this.setGalleryFilter(industryId, 0);
  }

  setGalleryFilter(filterId, page = 0) {
    this.activeFilter = filterId;
    const allMovies = this.getFilteredMovies(filterId);
    const totalPages = Math.max(1, Math.ceil(allMovies.length / this.pageSize));
    this.galleryPage = ((page % totalPages) + totalPages) % totalPages;
    this.hoveredObject = null;

    // Dispose previous monolith textures/materials
    this.posterMeshes.forEach((mesh) => {
      if (mesh.material?.map) mesh.material.map.dispose();
      mesh.material?.dispose();
    });
    this.posterMeshes = [];
    while (this.galleryGroup.children.length > 0) {
      this.galleryGroup.remove(this.galleryGroup.children[0]);
    }

    const start = this.galleryPage * this.pageSize;
    const movies = allMovies.slice(start, start + this.pageSize);
    const count = movies.length;
    const arcRadius = 9.5;
    const maxAngle = Math.min(0.76, count * 0.125);

    const currentCity = bookingState.getSelectedCity();
    movies.forEach((movie, idx) => {
      const t = count === 1 ? 0 : (idx / (count - 1)) * 2 - 1;
      const angle = t * maxAngle;
      const x = Math.sin(angle) * arcRadius;
      const z = 14.5 - Math.cos(angle) * (arcRadius - 2.2);

      const group = new THREE.Group();
      group.position.set(x, 2.25, z);
      group.rotation.y = -angle * 0.82;

      const theatreCount = bookingState.getTheatreCountForMovieInCity(movie.id, currentCity.cityId);
      const texture = createPosterTexture(movie, {
        theatreCount,
        cityName: currentCity.cityName,
      });
      const posterMat = new THREE.MeshStandardMaterial({
        map: texture,
        emissive: 0xffffff,
        emissiveMap: texture,
        emissiveIntensity: 0.85,
        roughness: 0.3,
        metalness: 0.12,
      });

      const poster = new THREE.Mesh(this.posterGeo, posterMat);
      poster.userData = { type: 'POSTER', movie, group, baseY: 2.25 };

      const frame = new THREE.Mesh(this.frameGeo, this.frameMat);
      frame.position.z = -0.05;

      group.add(frame);
      group.add(poster);
      this.galleryGroup.add(group);
      this.posterMeshes.push(poster);

      gsap.from(group.position, {
        y: 1.4,
        duration: 0.5,
        delay: idx * 0.04,
        ease: 'power3.out',
      });
    });
  }

  nextGalleryPage() {
    this.setGalleryFilter(this.activeFilter, this.galleryPage + 1);
  }

  prevGalleryPage() {
    this.setGalleryFilter(this.activeFilter, this.galleryPage - 1);
  }

  focusMovieById(movieId) {
    const allMovies = this.getFilteredMovies();
    const idx = allMovies.findIndex((m) => m.id === movieId);
    if (idx === -1) return;
    const targetPage = Math.floor(idx / this.pageSize);
    if (targetPage !== this.galleryPage) {
      this.setGalleryFilter(this.activeFilter, targetPage);
    }
    const mesh = this.posterMeshes.find((p) => p.userData.movie.id === movieId);
    if (mesh) {
      this.focusMovie(mesh.userData.movie, mesh.userData.group);
    }
  }

  _buildAuditorium() {
    // Cinema Screen
    const screenGeo = new THREE.PlaneGeometry(15.5, 6.6);
    this.screenMat = new THREE.MeshStandardMaterial({
      map: createScreenTexture(this.activeMovie),
      emissive: 0x3b2710,
      emissiveIntensity: 0.55,
      roughness: 0.3,
    });
    const screen = new THREE.Mesh(screenGeo, this.screenMat);
    screen.position.set(0, 3.8, -24);
    this.scene.add(screen);

    // Screen Gold Frame
    const sFrameGeo = new THREE.BoxGeometry(16.0, 7.0, 0.2);
    const sFrameMat = new THREE.MeshStandardMaterial({
      color: 0x1a150b,
      metalness: 0.75,
      roughness: 0.3,
    });
    const sFrame = new THREE.Mesh(sFrameGeo, sFrameMat);
    sFrame.position.set(0, 3.8, -24.15);
    this.scene.add(sFrame);

    // Auditorium Side Walls
    const wallGeo = new THREE.PlaneGeometry(26, 9);
    const wallMat = new THREE.MeshStandardMaterial({ color: 0x100b0e, roughness: 0.85 });

    const leftWall = new THREE.Mesh(wallGeo, wallMat);
    leftWall.rotation.y = Math.PI / 2;
    leftWall.position.set(-9.2, 4.5, -12);
    this.scene.add(leftWall);

    const rightWall = new THREE.Mesh(wallGeo, wallMat);
    rightWall.rotation.y = -Math.PI / 2;
    rightWall.position.set(9.2, 4.5, -12);
    this.scene.add(rightWall);

    // Aisle floor light strips
    const stripGeo = new THREE.PlaneGeometry(0.08, 12.5);
    const stripMat = new THREE.MeshBasicMaterial({ color: 0xd4af37, transparent: true, opacity: 0.55 });
    [-0.55, 0.55].forEach((x) => {
      const strip = new THREE.Mesh(stripGeo, stripMat);
      strip.rotation.x = -Math.PI / 2;
      strip.position.set(x, 0.02, -11.5);
      this.scene.add(strip);
    });

    // Shared geometries for luxury 3D seats
    const cushionGeo = new THREE.BoxGeometry(0.76, 0.22, 0.72);
    const backGeo = new THREE.BoxGeometry(0.76, 0.84, 0.18);
    const armGeo = new THREE.BoxGeometry(0.1, 0.34, 0.62);
    const armMat = new THREE.MeshStandardMaterial({ color: 0x1a1a22, metalness: 0.5, roughness: 0.4 });

    const firstRowZ = -16.5;
    const rowSpacing = 2.0;
    const stepRise = 0.38;

    ROWS.forEach((row, rIdx) => {
      // Tiered riser step
      const riserGeo = new THREE.BoxGeometry(15.2, stepRise * (rIdx + 1), 1.9);
      const riserMat = new THREE.MeshStandardMaterial({ color: 0x0c0c11, roughness: 0.9 });
      const riser = new THREE.Mesh(riserGeo, riserMat);
      riser.position.set(0, (stepRise * (rIdx + 1)) / 2, firstRowZ + rIdx * rowSpacing);
      this.scene.add(riser);

      COLS.forEach((col, cIdx) => {
        const seatId = `${row}${col}`;
        const status = INITIAL_BOOKED_SEATS.includes(seatId)
          ? 'booked'
          : INITIAL_LOCKED_SEATS.includes(seatId)
          ? 'locked'
          : 'available';

        // Center aisle gap between col 5 and col 6
        const aisleGap = cIdx >= 5 ? 0.85 : -0.85;
        const x = (cIdx - 4.5) * 1.08 + aisleGap;
        const y = stepRise * (rIdx + 1) + 0.35;
        const z = firstRowZ + rIdx * rowSpacing;

        const seatMat = new THREE.MeshStandardMaterial({
          color: SEAT_COLORS[status],
          roughness: 0.55,
          metalness: 0.15,
        });

        const seatGroup = new THREE.Group();
        seatGroup.position.set(x, y, z);

        const cushion = new THREE.Mesh(cushionGeo, seatMat);
        const backrest = new THREE.Mesh(backGeo, seatMat);
        backrest.position.set(0, 0.38, 0.3);

        const leftArm = new THREE.Mesh(armGeo, armMat);
        leftArm.position.set(-0.38, 0.14, 0);
        const rightArm = new THREE.Mesh(armGeo, armMat);
        rightArm.position.set(0.38, 0.14, 0);

        [cushion, backrest].forEach((part) => {
          part.userData = { type: 'SEAT', seatId, status, seatGroup, seatMat };
        });

        seatGroup.add(cushion, backrest, leftArm, rightArm);
        this.scene.add(seatGroup);
        this.seatGroups.set(seatId, { seatGroup, seatMat, status, x, y, z });
      });
    });
  }

  _onPointerMove(e) {
    this.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    this.pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;

    this.raycaster.setFromCamera(this.pointer, this.camera);

    const targets =
      this.cameraRig.mode === 'CITY'
        ? this.cityMeshes
        : this.cameraRig.mode === 'GALLERY'
        ? this.posterMeshes
        : this.cameraRig.mode === 'AUDITORIUM'
        ? this._getInteractiveSeatMeshes()
        : [];

    const hits = this.raycaster.intersectObjects(targets, false);
    const hitObj = hits.length > 0 ? hits[0].object : null;

    if (this.hoveredObject !== hitObj) {
      if (this.hoveredObject?.userData.type === 'POSTER' || this.hoveredObject?.userData.type === 'CITY') {
        gsap.to(this.hoveredObject.userData.group.position, {
          y: this.hoveredObject.userData.baseY,
          duration: 0.3,
        });
      }
      this.hoveredObject = hitObj;

      if (hitObj?.userData.type === 'POSTER' || hitObj?.userData.type === 'CITY') {
        gsap.to(hitObj.userData.group.position, {
          y: hitObj.userData.baseY + 0.18,
          duration: 0.3,
        });
        this.renderer.domElement.style.cursor = 'pointer';
      } else if (hitObj?.userData.type === 'SEAT') {
        this.renderer.domElement.style.cursor =
          hitObj.userData.status === 'available' || hitObj.userData.seatId === this.selectedSeatId
            ? 'pointer'
            : 'not-allowed';
      } else {
        this.renderer.domElement.style.cursor =
          this.cameraRig.mode === 'SEATED' ? 'grab' : 'default';
      }
    }
  }

  _getInteractiveSeatMeshes() {
    const meshes = [];
    this.seatGroups.forEach(({ seatGroup }) => {
      meshes.push(seatGroup.children[0], seatGroup.children[1]);
    });
    return meshes;
  }

  _onClick() {
    if (!this.hoveredObject) return;
    const { type } = this.hoveredObject.userData;

    if (type === 'CITY' && this.cameraRig.mode === 'CITY') {
      const { city } = this.hoveredObject.userData;
      bookingState.selectCity(city.cityId);
      this.refreshCityPlazas();
      this.setGalleryFilter(this.activeFilter, 0);
      this.enterGallery();
    } else if (type === 'POSTER' && this.cameraRig.mode === 'GALLERY') {
      this.focusMovie(this.hoveredObject.userData.movie, this.hoveredObject.userData.group);
    } else if (type === 'SEAT' && this.cameraRig.mode === 'AUDITORIUM') {
      const { seatId, status } = this.hoveredObject.userData;
      if (status === 'available' || seatId === this.selectedSeatId) {
        this.selectAndSitInSeat(seatId);
      }
    }
  }

  enterCitySelect() {
    this.cityGroup.visible = true;
    this.refreshCityPlazas();
    this.cameraRig.flyTo({
      position: new THREE.Vector3(0, 2.55, 27.6),
      target: new THREE.Vector3(0, 2.5, 20.8),
      mode: 'CITY',
      duration: 1.45,
      onComplete: () => this.callbacks.onStateChange?.({ mode: 'CITY' }),
    });
  }

  enterGallery() {
    this.cityGroup.visible = false;
    this.setGalleryFilter(this.activeFilter, this.galleryPage);
    this.cameraRig.flyTo({
      position: new THREE.Vector3(0, 2.45, 17.2),
      target: new THREE.Vector3(0, 2.15, 6.5),
      mode: 'GALLERY',
      duration: 1.75,
      onComplete: () => this.callbacks.onStateChange?.({ mode: 'GALLERY' }),
    });
  }

  enterEntrance() {
    this.cityGroup.visible = false;
    this.cameraRig.flyTo({
      position: new THREE.Vector3(0, 2.5, 29),
      target: new THREE.Vector3(0, 2.2, 10),
      mode: 'ENTRANCE',
      duration: 1.5,
      onComplete: () => this.callbacks.onStateChange?.({ mode: 'ENTRANCE' }),
    });
  }

  enterLogin() {
    this.cityGroup.visible = false;
    this.cameraRig.flyTo({
      position: new THREE.Vector3(0, 3.1, 24.8),
      target: new THREE.Vector3(0, 3.15, 14),
      mode: 'LOGIN',
      duration: 1.35,
      onComplete: () => this.callbacks.onStateChange?.({ mode: 'LOGIN' }),
    });
  }

  focusMovie(movie, group) {
    this.activeMovie = movie;
    // Update auditorium screen texture to match selected film
    if (this.screenMat.map) this.screenMat.map.dispose();
    this.screenMat.map = createScreenTexture(movie);
    this.screenMat.needsUpdate = true;

    const forward = new THREE.Vector3(0, 0, 1).applyQuaternion(group.quaternion);
    const camPos = group.position.clone().add(forward.multiplyScalar(3.7));
    camPos.y = 2.35;

    this.cameraRig.flyTo({
      position: camPos,
      target: group.position.clone(),
      mode: 'POSTER',
      duration: 1.35,
      onComplete: () => this.callbacks.onStateChange?.({ mode: 'POSTER', movie }),
    });
  }

  enterAuditorium(theatre = null) {
    if (this.screenMat.map) this.screenMat.map.dispose();
    this.screenMat.map = createScreenTexture(this.activeMovie, theatre);
    this.screenMat.needsUpdate = true;

    bookingState.resolveActiveShow()
      .then((showId) => bookingState.syncLiveSeats(showId))
      .then(() => this.refreshSeatColors())
      .catch(() => {});

    this.cameraRig.flyTo({
      position: new THREE.Vector3(0, 6.2, -1.8),
      target: new THREE.Vector3(0, 2.8, -19),
      mode: 'AUDITORIUM',
      duration: 1.85,
      onComplete: () => {
        bookingState.syncLiveSeats().then(() => this.refreshSeatColors()).catch(() => {});
        this.callbacks.onStateChange?.({ mode: 'AUDITORIUM', movie: this.activeMovie });
      },
    });
  }

  refreshSeatColors() {
    const st = bookingState.getState();
    const selected = new Set(st.selectedSeats);
    const liveMap = st.liveSeatsByLabel || {};

    this.seatGroups.forEach((seat, id) => {
      const live = liveMap[id];
      let nextStatus = seat.status;
      if (live) {
        const avail = String(live.availability || 'AVAILABLE').toLowerCase();
        nextStatus = avail;
      }

      if (selected.has(id)) {
        seat.status = 'available';
        seat.seatMat.color.setHex(SEAT_COLORS.selected);
      } else {
        seat.status = nextStatus;
        if (nextStatus === 'booked') {
          seat.seatMat.color.setHex(SEAT_COLORS.booked);
        } else if (nextStatus === 'locked') {
          seat.seatMat.color.setHex(SEAT_COLORS.locked);
        } else {
          seat.seatMat.color.setHex(SEAT_COLORS.available);
        }
      }

      // Sync raycast mesh userData so locked/booked seats cannot be clicked
      const effectiveStatus = selected.has(id) ? 'available' : seat.status;
      seat.seatGroup.children[0].userData.status = effectiveStatus;
      seat.seatGroup.children[1].userData.status = effectiveStatus;
    });
  }

  async selectAndSitInSeat(seatId) {
    const seat = this.seatGroups.get(seatId);
    if (!seat) return;

    if (!authService.isAuthenticated()) {
      this.callbacks.onStateChange?.({
        mode: 'AUDITORIUM',
        movie: this.activeMovie,
      });
      this.enterLogin();
      return;
    }

    try {
      await bookingState.selectAndLockSeat(seatId);
    } catch (err) {
      alert(err.message || `Seat ${seatId} is currently locked or booked by another user.`);
      await bookingState.syncLiveSeats().catch(() => {});
      this.refreshSeatColors();
      return;
    }

    this.selectedSeatId = seatId;
    this.refreshSeatColors();
    const meta = getSeatMetadata(seatId, this.activeMovie.price);

    // Move camera directly into the seated eye-level perspective looking at the screen
    this.cameraRig.flyTo({
      position: new THREE.Vector3(seat.x, seat.y + 0.88, seat.z + 0.05),
      target: new THREE.Vector3(0, 3.6, -24),
      mode: 'SEATED',
      duration: 1.45,
      onComplete: () =>
        this.callbacks.onStateChange?.({
          mode: 'SEATED',
          movie: this.activeMovie,
          seatMeta: meta,
        }),
    });
  }

  resetSeatedGaze() {
    this.cameraRig.resetSeatedGaze();
  }

  _onResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  _animate() {
    this.animId = requestAnimationFrame(() => this._animate());
    const t = this.clock.getElapsedTime();

    if (this.particles) {
      this.particles.rotation.y = t * 0.015;
    }
    if (this.loginRings) {
      this.loginRings.children[0].rotation.z = t * 0.14;
      this.loginRings.children[1].rotation.y = -t * 0.11;
    }
    this.screenLight.intensity = 3.3 + Math.sin(t * 2.0) * 0.25;

    this.cameraRig.update(t);
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    cancelAnimationFrame(this.animId);
    this.renderer.domElement.removeEventListener('pointermove', this._onPointerMove);
    this.renderer.domElement.removeEventListener('click', this._onClick);
    window.removeEventListener('resize', this._onResize);
    this.cameraRig.dispose();
    this.renderer.dispose();
  }
}
