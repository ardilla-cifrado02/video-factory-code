import type { Escena, Plantilla } from "../tipos";
import { Burbujas } from "./Burbujas";
import { Cierre } from "./Cierre";
import { Cifra } from "./Cifra";
import { Escribir } from "./Escribir";
import { Gancho } from "./Gancho";
import { Impacto } from "./Impacto";
import { Lista } from "./Lista";
import { Revelacion } from "./Revelacion";
import { Titular } from "./Titular";
import { Ilustrada } from "./Ilustrada";
import { HoyTeExplico } from "./HoyTeExplico";
import { TarjetaCancion } from "./TarjetaCancion";

export const PLANTILLA: Record<Plantilla, React.FC<{ e: Escena }>> = {
  titular: Titular, ilustrada: Ilustrada, hoy_te_explico: HoyTeExplico, tarjeta_cancion: TarjetaCancion, gancho: Gancho, escribir: Escribir, impacto: Impacto, burbujas: Burbujas,
  revelacion: Revelacion, lista: Lista, cifra: Cifra, cierre: Cierre,
};
