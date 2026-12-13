// Formato de una escena ilustrada (lo escribe Claude en guion.json -> escena.ilustracion).
export const VESTUARIOS = [
  "casual", "explorador", "caballero", "soldado", "general", "romano", "vikingo", "pirata",
  "rey", "reina", "campesino", "cientifico", "egipcio", "astronauta", "chef", "medico",
  "urbano", "chica", "chamarra", "vestido",
] as const;
export type Vestuario = (typeof VESTUARIOS)[number];

export const ACCIONES = [
  "quieto", "hablar", "caminar", "correr", "senalar", "brazos_cruzados", "sentado", "dormido",
  "saludar", "celebrar", "asustado", "pensar", "caido",
] as const;
export type Accion = (typeof ACCIONES)[number];

export const ANIMALES = ["capibara", "conejo", "perro", "gato", "caballo", "loro", "pato", "mono", "oveja", "vaca", "cerdo", "gallina"] as const;
export type Animal = (typeof ANIMALES)[number];
export type AccionAnimal = "quieto" | "saltar" | "correr" | "susto" | "comer";

export const ESCENARIOS = ["bosque", "campo", "desierto", "ciudad", "castillo", "playa", "interior", "montana", "azotea", "cuarto", "fiesta", "calle"] as const;
export type EscenarioTipo = (typeof ESCENARIOS)[number];
export type Hora = "dia" | "atardecer" | "noche";

export const OBJETOS = ["rosa", "reloj", "vela", "foto", "taza", "planta", "globo", "lampara", "fogata", "carpa", "roca", "arbol", "pino", "cartel", "cofre", "mesa", "barril", "bandera", "carruaje", "cama", "rosas", "farol", "maceta"] as const;
export type ObjetoTipo = (typeof OBJETOS)[number];
export const EN_MANO = ["antorcha", "espada", "lanza", "bandera", "libro", "mapa", "telefono", "taza", "pergamino"] as const;
export type EnMano = (typeof EN_MANO)[number];

export type Cejas = "neutral" | "enojo" | "aburrido" | "susto" | "triste" | "alegre" | "llorando" | "enamorado";
export type Reaccion = "!" | "?" | "zzz" | "sudor" | "corazon" | "enojo" | "idea";
export type Fila = "fondo" | "medio" | "frente";
export type Lado = "izq" | "der";

export type PersonajeSpec = {
  vestuario: Vestuario;
  accion: Accion;
  x: number; // 0..100 (porcentaje del ancho)
  fila?: Fila;
  lado?: Lado; // hacia donde mira
  hastaX?: number; // se desplaza durante la escena (caminar / correr)
  expresion?: Cejas;
  habla?: boolean; // su boca sigue la voz
  enMano?: EnMano;
  barba?: boolean | string; // true o un color
  pelo?: "corto" | "largo" | "alborotado" | "calvo" | "moño" | "coletas";
  piel?: string;
  dialogo?: string; // globo de texto corto (máx. 4 palabras)
  reaccion?: Reaccion;
  reaccionEn?: number | string; // palabra de la narracion (o 0..1)
  dialogoEn?: number | string;
  escala?: number;
  pasos?: Paso[]; // cambios sincronizados con palabras
};
// Cambio en un momento exacto: lo indicado reemplaza al valor anterior (x y escala se animan)
export type Paso = { en: string | number; accion?: Accion; expresion?: Cejas; x?: number; escala?: number; enMano?: EnMano | null; lado?: Lado; reaccion?: Reaccion; dialogo?: string; estado?: string; texto?: string };
export type AnimalSpec = { tipo: Animal; x: number; fila?: Fila; lado?: Lado; accion?: AccionAnimal; hastaX?: number; reaccion?: Reaccion; reaccionEn?: number | string; escala?: number };
export type ObjetoSpec = { tipo: ObjetoTipo; x: number; fila?: Fila; texto?: string; escala?: number; lado?: Lado; variante?: string; estado?: string; pasos?: Paso[]; y?: number };
export const ESTADOS_ROSA = ["capullo", "florecida", "espinas", "deshojada", "marchita", "renace"] as const;
export type EstadoRosa = (typeof ESTADOS_ROSA)[number];

export const METAFORAS = ["caer", "flechazo", "conciencia", "bandera_roja", "hilos", "mente", "corazon", "contador", "multiplicar", "cadenas", "preguntas", "nube"] as const;
export type MetaforaTipo = (typeof METAFORAS)[number];
export type MetaforaSpec = {
  tipo: MetaforaTipo;
  en?: string | number; // cuando empieza
  fin?: string | number; // cuando termina o cambia (cortar hilos, apartar conciencia, romper corazon)
  objetivo?: number; // indice del personaje afectado (por defecto 0)
  desde?: number; // indice de otro personaje (quien mueve los hilos)
  contenido?: "espina" | "corazon" | "rosa" | "telefono" | "ella" | "mensaje"; // mente, multiplicar
  valores?: [number, number]; // contador: de..a
  textos?: string[]; // preguntas (max. 3 palabras cada una)
  x?: number; y?: number; // posicion libre (0..100)
};
export type Foco = { objetivo: string; en?: string | number; fin?: string | number; zoom?: number }; // "personaje:0", "objeto:1", "celular", "metafora:0"

export type Camara = "fija" | "acercar" | "alejar" | "paneo_izq" | "paneo_der" | "temblor";
export type Mensaje = { de: "yo" | "otro"; texto: string; en?: string | number };
export type CelularSpec = {
  tipo: "chat" | "historia" | "en_linea" | "notificacion" | "llamada_perdida";
  nombre: string; // contacto
  mensajes?: Mensaje[]; // chat: aparecen uno por uno
  escribiendo?: string; // chat: texto que se escribe en la caja
  borrar?: boolean; // chat: lo escrito se borra (se arrepiente)
  visto?: boolean; // chat: muestra "Visto" sin respuesta
  texto?: string; // notificacion / historia
  en?: string | number; // cuando aparece el celular (o llega la notificacion)
  vistoEn?: string | number;
  escribirEn?: string | number;
  x?: number; // 0..100, por defecto 60 (fuera de los botones de TikTok)
};

export type Emocion = "enamoramiento" | "duda" | "ruptura" | "recaida" | "neutra";
export type Ilustracion = {
  escenario: EscenarioTipo;
  relleno?: boolean; // false = sin muebles ni decoracion automatica
  emocion?: Emocion; // tine la luz: calida, fria, gris o calida apagada
  metaforas?: MetaforaSpec[];
  foco?: Foco;
  texto?: { texto: string; en?: string | number; y?: number }; // texto clave en pantalla (max. 4 palabras)
  clima?: "lluvia" | "nieve";
  animo?: "normal" | "triste"; // triste = colores apagados
  particulas?: "petalos" | "corazones" | "chispas";
  celular?: CelularSpec;
  hora?: Hora;
  camara?: Camara;
  personajes?: PersonajeSpec[];
  animales?: AnimalSpec[];
  objetos?: ObjetoSpec[];
};
