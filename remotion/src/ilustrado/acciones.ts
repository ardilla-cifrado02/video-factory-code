// Acciones del muneco: pose animada en el tiempo. Angulos: 0 = abajo, 90 = adelante, 180 = arriba.
// Brazos: relativos al torso. Piernas: absolutos.
import type { Accion, Cejas } from "./tipos";

export type Pose = {
  torso: number; cabeza: number;
  brazoAtras: [number, number]; brazoFrente: [number, number];
  piernaAtras: [number, number]; piernaFrente: [number, number];
};
export type Estado = { pose: Pose; dx: number; dy: number; frente: boolean; cejas: Cejas; ojos: "abiertos" | "cerrados"; boca: number; sonrisa: number };

const s = Math.sin;
export function estadoDe(accion: Accion, f: number, voz: number): Estado {
  const respira = s(f / 22) * 1.5;
  const base: Estado = {
    pose: { torso: respira, cabeza: 0, brazoAtras: [-10, 6], brazoFrente: [10, -6], piernaAtras: [-6, 2], piernaFrente: [6, -2] },
    dx: 0, dy: 0, frente: false, cejas: "neutral", ojos: "abiertos", boca: voz, sonrisa: 0,
  };
  const p = base.pose;
  switch (accion) {
    case "hablar":
      p.cabeza = -3 + voz * 7;
      p.brazoFrente = [32 + voz * 38 + s(f / 7) * 8, 50 + voz * 22];
      return base;
    case "caminar": {
      const ph = f * 0.26;
      p.piernaFrente = [26 * s(ph), -12 - 18 * Math.max(0, s(ph + 1.6))];
      p.piernaAtras = [-26 * s(ph), -12 - 18 * Math.max(0, -s(ph + 1.6))];
      p.brazoFrente = [-24 * s(ph), 18];
      p.brazoAtras = [24 * s(ph), 18];
      p.torso = 4;
      base.dy = -Math.abs(s(ph)) * 7;
      return base;
    }
    case "correr": {
      const ph = f * 0.48;
      p.piernaFrente = [44 * s(ph), -30 - 40 * Math.max(0, s(ph + 1.4))];
      p.piernaAtras = [-44 * s(ph), -30 - 40 * Math.max(0, -s(ph + 1.4))];
      p.brazoFrente = [-50 * s(ph) + 10, 80];
      p.brazoAtras = [50 * s(ph) + 10, 80];
      p.torso = 14;
      base.dy = -Math.abs(s(ph)) * 16;
      base.cejas = "susto";
      return base;
    }
    case "senalar":
      p.brazoFrente = [96 + s(f / 5) * 3, -4];
      p.torso = 5;
      p.cabeza = -2;
      return base;
    case "brazos_cruzados":
      base.frente = true;
      p.brazoAtras = [-22, 122];
      p.brazoFrente = [22, -122];
      base.cejas = "enojo";
      return base;
    case "sentado":
      p.piernaAtras = [78, -80];
      p.piernaFrente = [84, -84];
      p.brazoFrente = [40, 24];
      p.brazoAtras = [34, 24];
      base.dy = 86;
      return base;
    case "dormido":
      p.torso = -92;
      p.cabeza = -6;
      p.brazoAtras = [184, 0];
      p.brazoFrente = [190, -8];
      p.piernaAtras = [88, 2];
      p.piernaFrente = [94, -4];
      base.dy = 150 + s(f / 14) * 2;
      base.ojos = "cerrados";
      base.boca = 0.1 + 0.15 * Math.max(0, s(f / 14));
      return base;
    case "saludar":
      p.brazoFrente = [112, 50 + s(f / 3.5) * 24];
      base.sonrisa = 1;
      base.cejas = "alegre";
      return base;
    case "celebrar":
      p.brazoAtras = [-118, -45];
      p.brazoFrente = [118, 45];
      base.dy = -Math.abs(s(f / 6)) * 42;
      base.cejas = "alegre";
      base.sonrisa = 1;
      base.boca = Math.max(voz, 0.35);
      return base;
    case "asustado":
      p.brazoAtras = [150, 40];
      p.brazoFrente = [140, 50];
      p.torso = -10;
      base.dx = s(f * 2.3) * 4;
      base.cejas = "susto";
      base.boca = Math.max(voz, 0.6);
      return base;
    case "caido": // tumbado en el piso (la escena lo gira 90 grados)
      p.torso = 0; p.brazoAtras = [-60, 20]; p.brazoFrente = [60, -20]; p.piernaAtras = [-14, 18]; p.piernaFrente = [12, -8];
      return base;
    case "caido": // tumbado en el piso (la escena lo gira 90 grados)
      p.torso = 0; p.brazoAtras = [-60, 20]; p.brazoFrente = [60, -20]; p.piernaAtras = [-14, 18]; p.piernaFrente = [12, -8];
      return base;
    case "pensar":
      p.brazoFrente = [58, 118];
      p.brazoAtras = [24, 74];
      p.cabeza = 8;
      base.cejas = "triste";
      return base;
    default:
      return base;
  }
}
