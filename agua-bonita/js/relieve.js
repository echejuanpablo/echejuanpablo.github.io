/* Relieve del terreno (web/data/relieve.json, hecho con tools/relieve_web.py).
   Convierte un toque en la esfera (yaw, pitch) en el punto del terreno que se está viendo, y al revés.
   Los puntos van en metros: e = oriente, n = norte, z = altura sobre el nivel del mar. */
const RAD = Math.PI / 180;
const M_LAT = 111320;

export class Relieve {
  constructor(g) { this.g = g; this.mLon = M_LAT * Math.cos((g.sur + g.dlat * g.ny / 2) * RAD); }

  /** Altura del terreno en (lat, lon), interpolada; null fuera de la grilla. */
  altura(lat, lon) {
    const { sur, oeste, dlat, dlon, nx, ny, z } = this.g;
    const x = (lon - oeste) / dlon, y = (lat - sur) / dlat;
    if (!(x >= 0 && y >= 0 && x < nx - 1 && y < ny - 1)) return null;
    const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, k = j * nx + i;
    return (z[k] * (1 - fx) + z[k + 1] * fx) * (1 - fy) + (z[k + nx] * (1 - fx) + z[k + nx + 1] * fx) * fy;
  }

  camara(esc) {
    return { lat: esc.lat, lon: esc.lon, h: (esc.cota_suelo_m || 0) + (esc.altura_dron_m || 0), rumbo: rumboEscena(esc) };
  }

  alturaEn(esc, e, n) { return this.altura(esc.lat + n / M_LAT, esc.lon + e / this.mLon); }

  /** Primer punto del terreno en la dirección que se tocó; null si es cielo o queda fuera de la grilla. */
  punto(esc, yaw, pitch) {
    const c = this.camara(esc), az = yaw + c.rumbo;
    const se = Math.sin(az), cn = Math.cos(az), tan = Math.tan(pitch);
    if (pitch < -1.55) { const z = this.alturaEn(esc, 0, 0); return z == null ? null : { e: 0, n: 0, z }; }
    const bajo = (d) => { const z = this.alturaEn(esc, d * se, d * cn); return z == null ? null : c.h + d * tan - z; };
    let a = 0, paso = 3;
    for (let d = paso; d < 6000; d += paso) {
      const v = bajo(d);
      if (v == null) return null;
      if (v <= 0) {
        let b = d;
        for (let i = 0; i < 12; i++) { const m = (a + b) / 2; if (bajo(m) <= 0) b = m; else a = m; }
        return { e: b * se, n: b * cn, z: this.alturaEn(esc, b * se, b * cn) };
      }
      a = d;
    }
    return null;
  }

  /** Dirección (yaw, pitch) en la que se ve un punto del terreno. */
  direccion(esc, e, n) {
    const c = this.camara(esc), z = this.alturaEn(esc, e, n) ?? esc.cota_suelo_m ?? 0;
    return [Math.atan2(e, n) - c.rumbo, Math.atan2(z - c.h, Math.max(Math.hypot(e, n), 0.01))];
  }
}

/** Rumbo del centro de la imagen en radianes (incluye la corrección fina de cada esfera). */
export function rumboEscena(esc) {
  return ((esc.heading || 0) + (esc.correccion?.yaw_deg || 0)) * RAD;
}
