"use strict";

// Each reader serves one camera or one side-by-side film. Callers serialize reads
// so the video stays on the returned frame until they copy it to their canvas.
window.RecordedFilm = class RecordedFilm {
  constructor(path, player = document.createElement("video")) {
    this.path = path;
    this.name = path.split("/").pop().replace(/\.mp4$/, "");
    const film = window.recordedFilms.films[this.name];
    this.frames = film.frames;
    this.fps = film.fps;
    this.player = player;
    this.packs = new Map();
    player.muted = true;
    player.playsInline = true;
    player.preload = "auto";
  }

  waitFor(event, start) {
    const player = this.player;
    return new Promise((resolve, reject) => {
      const finish = () => {
        clearTimeout(timeout);
        player.removeEventListener(event, done);
        player.removeEventListener("error", failed);
      };
      const done = () => {
        finish();
        resolve();
      };
      const failed = () => {
        finish();
        reject(new Error("Could not decode " + this.path));
      };
      const timeout = setTimeout(() => {
        finish();
        reject(new Error("Timed out waiting for " + event));
      }, 5000);
      player.addEventListener(event, done);
      player.addEventListener("error", failed);
      try {
        start();
      } catch (error) {
        finish();
        reject(error);
      }
    });
  }

  async openVideo() {
    const player = this.player;
    if (!player.canPlayType("video/mp4")) return false;
    let src = this.path;
    try {
      if (location.protocol !== "file:") {
        // Some static hosts serve whole files without byte range support.
        const response = await fetch(src);
        if (!response.ok) throw Error("HTTP " + response.status);
        src = URL.createObjectURL(await response.blob());
        addEventListener("pagehide", (event) => {
          if (!event.persisted) URL.revokeObjectURL(src);
        });
      }
      await this.waitFor("loadeddata", () => {
        player.src = src;
        player.load();
      });
      const probe = document.createElement("canvas");
      probe.width = probe.height = 1;
      const ctx = probe.getContext("2d");
      ctx.drawImage(player, 0, 0, 1, 1);
      if (
        location.protocol !== "file:" &&
        ctx.getImageData(0, 0, 1, 1).data[3] === 0
      )
        throw Error("The video decoder returned a transparent frame");
      return true;
    } catch (error) {
      console.warn("Reading recorded frames for " + this.name, error.message);
      return false;
    }
  }

  async loadPack(number) {
    const response = await fetch("media/frames/" + this.name + "/" + number + ".bin");
    if (!response.ok) throw Error("Frame pack HTTP " + response.status);
    const bytes = await response.arrayBuffer();
    const view = new DataView(bytes);
    const blob = new Blob([bytes]);
    const frames = [];
    // Each chunk contains complete, independently decodable RIFF WebP images.
    for (let offset = 0; offset < bytes.byteLength;) {
      const end = offset + 8 + view.getUint32(offset + 4, true);
      if (view.getUint32(offset) !== 0x52494646 || end > bytes.byteLength)
        throw Error("Invalid frame pack for " + this.name);
      frames.push(blob.slice(offset, end, "image/webp"));
      offset = end;
    }
    return frames;
  }

  async read(index) {
    this.ready ??= this.openVideo().then((native) => {
      this.native = native;
    });
    await this.ready;
    if (this.native) {
      try {
        const time = (index + 0.25) / this.fps;
        if (Math.floor(this.player.currentTime * this.fps) !== index)
          await this.waitFor("seeked", () => {
            this.player.currentTime = time;
          });
        return this.player;
      } catch (error) {
        console.warn("Reading recorded frames for " + this.name, error.message);
        this.native = false;
      }
    }
    const count = window.recordedFilms.framesPerPack;
    const number = Math.floor(index / count);
    if (!this.packs.has(number)) {
      const frames = await this.loadPack(number);
      if (this.packs.size === 2) this.packs.delete(this.packs.keys().next().value);
      this.packs.set(number, frames);
    }
    const frame = this.packs.get(number)[index % count];
    if (!frame) throw Error("Missing frame " + index + " in " + this.name);
    const image = new Image();
    const url = URL.createObjectURL(frame);
    try {
      image.src = url;
      await image.decode();
      return image;
    } finally {
      URL.revokeObjectURL(url);
    }
  }
};
