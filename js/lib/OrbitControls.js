class SimpleVector {
  constructor(x = 0, y = 0, z = 0) {
    this.x = x;
    this.y = y;
    this.z = z;
  }

  set(x, y, z) {
    this.x = x;
    this.y = y;
    this.z = z;
    return this;
  }

  copy(vec) {
    this.x = vec.x;
    this.y = vec.y;
    this.z = vec.z;
    return this;
  }

  clone() {
    return new SimpleVector(this.x, this.y, this.z);
  }
}

class OrbitControls {
  constructor(camera, domElement) {
    this.camera = camera;
    this.domElement = domElement || document;
    this.target = new SimpleVector(0, 0, 0);

    this.enableDamping = false;
    this.dampingFactor = 0.08;
    this.enablePan = false;
    this.minDistance = 0.5;
    this.maxDistance = 10;
    this.rotateSpeed = 0.005;
    this.zoomSpeed = 0.1;

    this._state = { dragging: false, startX: 0, startY: 0 };
    this._spherical = { radius: 1, theta: 0, phi: Math.PI / 2 };
    this._sphericalDelta = { theta: 0, phi: 0 };
    this._zoomDelta = 0;
    this._initialPosition = camera.position.clone ? camera.position.clone() : camera.position;
    this._initialTarget = this.target.clone();

    this._syncSphericalFromCamera();
    this._addEventListeners();
  }

  _syncSphericalFromCamera() {
    const offsetX = this.camera.position.x - this.target.x;
    const offsetY = this.camera.position.y - this.target.y;
    const offsetZ = this.camera.position.z - this.target.z;
    const radius = Math.sqrt(offsetX * offsetX + offsetY * offsetY + offsetZ * offsetZ) || 1;
    const theta = Math.atan2(offsetX, offsetZ);
    const phi = Math.acos(Math.min(Math.max(offsetY / radius, -1), 1));

    this._spherical.radius = radius;
    this._spherical.theta = theta;
    this._spherical.phi = phi;
  }

  _addEventListeners() {
    this._onPointerDown = (event) => {
      if (event.button !== 0) return;
      this._state.dragging = true;
      this._state.startX = event.clientX;
      this._state.startY = event.clientY;
    };

    this._onPointerMove = (event) => {
      if (!this._state.dragging) return;
      const dx = event.clientX - this._state.startX;
      const dy = event.clientY - this._state.startY;
      this._state.startX = event.clientX;
      this._state.startY = event.clientY;

      this._sphericalDelta.theta -= dx * this.rotateSpeed;
      this._sphericalDelta.phi -= dy * this.rotateSpeed;
      this.update();
    };

    this._onPointerUp = () => {
      this._state.dragging = false;
    };

    this._onWheel = (event) => {
      event.preventDefault();
      const delta = Math.sign(event.deltaY) * this.zoomSpeed;
      this._zoomDelta += delta;
      this.update();
    };

    this.domElement.addEventListener('pointerdown', this._onPointerDown);
    window.addEventListener('pointermove', this._onPointerMove);
    window.addEventListener('pointerup', this._onPointerUp);
    this.domElement.addEventListener('wheel', this._onWheel, { passive: false });
  }

  update() {
    const damping = this.enableDamping ? this.dampingFactor : 1;
    this._spherical.theta += this._sphericalDelta.theta * damping;
    this._spherical.phi += this._sphericalDelta.phi * damping;
    this._sphericalDelta.theta *= this.enableDamping ? 1 - this.dampingFactor : 0;
    this._sphericalDelta.phi *= this.enableDamping ? 1 - this.dampingFactor : 0;

    this._spherical.phi = Math.max(0.05, Math.min(Math.PI - 0.05, this._spherical.phi));

    if (this._zoomDelta !== 0) {
      const zoomFactor = 1 + this._zoomDelta;
      this._spherical.radius *= zoomFactor;
      this._zoomDelta = 0;
    }

    this._spherical.radius = Math.max(this.minDistance, Math.min(this.maxDistance, this._spherical.radius));

    const sinPhiRadius = Math.sin(this._spherical.phi) * this._spherical.radius;
    this.camera.position.x = this.target.x + sinPhiRadius * Math.sin(this._spherical.theta);
    this.camera.position.y = this.target.y + Math.cos(this._spherical.phi) * this._spherical.radius;
    this.camera.position.z = this.target.z + sinPhiRadius * Math.cos(this._spherical.theta);
    if (typeof this.camera.lookAt === 'function') {
      this.camera.lookAt(this.target.x, this.target.y, this.target.z);
    }
  }

  reset() {
    if (this.camera.position.copy) {
      this.camera.position.copy(this._initialPosition);
    } else {
      this.camera.position.x = this._initialPosition.x;
      this.camera.position.y = this._initialPosition.y;
      this.camera.position.z = this._initialPosition.z;
    }
    this.target.copy(this._initialTarget);
    this._syncSphericalFromCamera();
    this.update();
  }

  dispose() {
    this.domElement.removeEventListener('pointerdown', this._onPointerDown);
    window.removeEventListener('pointermove', this._onPointerMove);
    window.removeEventListener('pointerup', this._onPointerUp);
    this.domElement.removeEventListener('wheel', this._onWheel);
  }
}

export { OrbitControls };
