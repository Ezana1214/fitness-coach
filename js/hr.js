// Fréquence cardiaque via Bluetooth (profil standard Heart Rate : Garmin CIRQA en mode diffusion, ceinture, etc.).
'use strict';

const HR = {
  device: null,
  char: null,
  bpm: null,
  lastAt: 0,
  listeners: new Set(),
  status: 'off', // off | connecting | on | lost

  supported() { return !!(navigator.bluetooth && navigator.bluetooth.requestDevice); },

  onChange(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); },
  _emit() { this.listeners.forEach((fn) => { try { fn(this); } catch (e) { console.error(e); } }); },

  live() { return this.status === 'on' && this.bpm && Date.now() - this.lastAt < 6000; },

  // all = true : liste tous les appareils Bluetooth (utile si la montre n'annonce pas le service cardio).
  async connect(all) {
    if (!this.supported()) throw new Error('Bluetooth non disponible dans ce navigateur');
    this.status = 'connecting'; this._emit();
    try {
      this.device = await navigator.bluetooth.requestDevice(all
        ? { acceptAllDevices: true, optionalServices: ['heart_rate'] }
        : { filters: [{ services: ['heart_rate'] }] });
      this.device.addEventListener('gattserverdisconnected', () => this._onDisconnect());
      await this._attach();
    } catch (e) {
      this.status = 'off'; this._emit();
      throw e;
    }
  },

  async _attach() {
    const server = await this.device.gatt.connect();
    let service;
    try { service = await server.getPrimaryService('heart_rate'); }
    catch (e) { try { server.disconnect(); } catch (x) { /* rien */ } throw new Error('cet appareil n\u2019envoie pas de fréquence cardiaque'); }
    this.char = await service.getCharacteristic('heart_rate_measurement');
    this.char.addEventListener('characteristicvaluechanged', (ev) => this._onValue(ev.target.value));
    await this.char.startNotifications();
    this.status = 'on'; this._emit();
  },

  _onValue(dv) {
    const flags = dv.getUint8(0);
    const bpm = flags & 0x1 ? dv.getUint16(1, true) : dv.getUint8(1);
    if (bpm > 25 && bpm < 240) {
      this.bpm = bpm; this.lastAt = Date.now();
      this._emit();
    }
  },

  async _onDisconnect() {
    if (this.status === 'off') return;
    this.status = 'lost'; this._emit();
    // Quelques tentatives de reconnexion silencieuse.
    for (let i = 0; i < 5 && this.device && this.status === 'lost'; i++) {
      await new Promise((r) => setTimeout(r, 1500 * (i + 1)));
      try { await this._attach(); return; } catch (e) { /* on réessaie */ }
    }
  },

  // Au démarrage : si Chrome se souvient d'un capteur déjà autorisé, on s'y reconnecte sans fenêtre de choix.
  async restore(name) {
    try {
      if (this.device || !navigator.bluetooth || !navigator.bluetooth.getDevices) return false;
      const list = await navigator.bluetooth.getDevices();
      const dev = list.find((d) => name && d.name === name) || (list.length === 1 ? list[0] : null);
      if (!dev) return false;
      this.device = dev;
      dev.addEventListener('gattserverdisconnected', () => this._onDisconnect());
      this.status = 'connecting'; this._emit();
      await this._attach();
      return true;
    } catch (e) { if (this.device) { this.status = 'lost'; this._emit(); } return false; }
  },

  // Reconnexion silencieuse au même capteur.
  async reconnect() {
    if (!this.device || this.status === 'on' || this.status === 'connecting') return false;
    try { this.status = 'connecting'; this._emit(); await this._attach(); return true; }
    catch (e) { this.status = 'lost'; this._emit(); return false; }
  },

  disconnect() {
    this.status = 'off';
    try { if (this.device && this.device.gatt.connected) this.device.gatt.disconnect(); } catch (e) { /* rien */ }
    this.device = null; this.char = null; this.bpm = null;
    this._emit();
  }
};
