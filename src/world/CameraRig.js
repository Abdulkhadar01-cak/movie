import * as THREE from 'three';
import gsap from 'gsap';

/**
 * Manages continuous camera movement, look-at target interpolation,
 * subtle ambient parallax, and constrained first-person look when seated.
 */
export class CameraRig {
  constructor(camera, domElement) {
    this.camera = camera;
    this.domElement = domElement;

    this.lookTarget = new THREE.Vector3(0, 2.5, 10);
    this.mode = 'ENTRANCE'; // 'ENTRANCE' | 'GALLERY' | 'POSTER' | 'AUDITORIUM' | 'SEATED'

    this.mouseX = 0;
    this.mouseY = 0;

    // Seated first-person look offsets
    this.isDragging = false;
    this.lastPointerX = 0;
    this.lastPointerY = 0;
    this.yawOffset = 0;
    this.pitchOffset = 0;
    this.baseSeatPos = new THREE.Vector3();
    this.baseLookTarget = new THREE.Vector3(0, 2.6, -24);

    this.activeTween = null;

    this._onPointerMove = this._onPointerMove.bind(this);
    this._onPointerDown = this._onPointerDown.bind(this);
    this._onPointerUp = this._onPointerUp.bind(this);

    window.addEventListener('pointermove', this._onPointerMove, { passive: true });
    this.domElement.addEventListener('pointerdown', this._onPointerDown);
    window.addEventListener('pointerup', this._onPointerUp);
  }

  _onPointerDown(e) {
    if (this.mode !== 'SEATED') return;
    this.isDragging = true;
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;
  }

  _onPointerMove(e) {
    this.mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
    this.mouseY = (e.clientY / window.innerHeight - 0.5) * 2;

    if (this.mode === 'SEATED' && this.isDragging) {
      const dx = e.clientX - this.lastPointerX;
      const dy = e.clientY - this.lastPointerY;
      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;

      this.yawOffset = THREE.MathUtils.clamp(this.yawOffset + dx * 0.003, -0.45, 0.45);
      this.pitchOffset = THREE.MathUtils.clamp(this.pitchOffset + dy * 0.0024, -0.26, 0.26);
    }
  }

  _onPointerUp() {
    this.isDragging = false;
  }

  flyTo({ position, target, mode, duration = 1.65, onComplete }) {
    if (this.activeTween) this.activeTween.kill();

    this.mode = mode;
    this.yawOffset = 0;
    this.pitchOffset = 0;

    if (mode === 'SEATED') {
      this.baseSeatPos.copy(position);
      this.baseLookTarget.copy(target);
    }

    const tl = gsap.timeline({ onComplete });
    tl.to(
      this.camera.position,
      {
        x: position.x,
        y: position.y,
        z: position.z,
        duration,
        ease: 'power3.inOut',
      },
      0
    );
    tl.to(
      this.lookTarget,
      {
        x: target.x,
        y: target.y,
        z: target.z,
        duration,
        ease: 'power3.inOut',
      },
      0
    );

    this.activeTween = tl;
  }

  resetSeatedGaze() {
    if (this.mode !== 'SEATED') return;
    gsap.to(this, {
      yawOffset: 0,
      pitchOffset: 0,
      duration: 0.6,
      ease: 'power2.out',
    });
  }

  update(elapsedTime) {
    if (this.mode === 'SEATED') {
      const dir = new THREE.Vector3().subVectors(this.baseLookTarget, this.baseSeatPos).normalize();
      const spherical = new THREE.Spherical().setFromVector3(dir);
      spherical.theta -= this.yawOffset;
      spherical.phi = THREE.MathUtils.clamp(spherical.phi - this.pitchOffset, 0.65, 2.25);

      const rotatedDir = new THREE.Vector3().setFromSpherical(spherical);
      const finalTarget = new THREE.Vector3().copy(this.camera.position).add(rotatedDir.multiplyScalar(10));
      this.camera.lookAt(finalTarget);
      return;
    }

    // Subtle breathing / mouse parallax for non-seated modes
    const parallaxX = this.mouseX * 0.28;
    const parallaxY = -this.mouseY * 0.16 + Math.sin(elapsedTime * 0.7) * 0.04;
    const tempTarget = new THREE.Vector3(
      this.lookTarget.x + parallaxX,
      this.lookTarget.y + parallaxY,
      this.lookTarget.z
    );
    this.camera.lookAt(tempTarget);
  }

  dispose() {
    if (this.activeTween) this.activeTween.kill();
    window.removeEventListener('pointermove', this._onPointerMove);
    this.domElement.removeEventListener('pointerdown', this._onPointerDown);
    window.removeEventListener('pointerup', this._onPointerUp);
  }
}
