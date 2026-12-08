import type { Categoria } from '../logic/clasificar'

// [nombre, sinónimos separados por |, categoría, consejo]
type Fila = [string, string, Categoria, string]

const FILAS: Fila[] = [
  // PET
  ['Botella de agua', 'botella de plastico|botella pet|garrafon chico|botella de agua natural', 'pet', 'Vacíala, enjuágala y aplástala. La tapa va aparte en blanco.'],
  ['Botella de refresco', 'refresco de plastico|coca|botella de soda', 'pet', 'Vacíala y aplástala.'],
  ['Botella de jugo de plástico', 'jugo en botella|botella de te', 'pet', 'Enjuágala antes de tirarla.'],
  ['Envase de aceite de cocina (PET)', 'botella de aceite', 'pet', 'Escúrrela bien; si tiene mucho aceite va a gris.'],
  ['Envase de agua de sabor', 'botella de electrolitos|suero oral', 'pet', 'Vacía y aplasta.'],
  ['Vaso de plástico transparente', 'vaso de frappe|vaso de cafe frio|vaso transparente', 'pet', 'Sin popote ni tapa, enjuagado.'],
  ['Contenedor transparente de fruta', 'clamshell|caja de fresas', 'pet', 'Retira la etiqueta si puedes.'],
  // Papel y cartón
  ['Hoja de papel', 'papel|hojas|cuaderno|apuntes|impresiones|fotocopias', 'papel', 'Sin grapas, clips ni arillos.'],
  ['Caja de cartón', 'carton|caja|caja de zapatos|caja de amazon', 'papel', 'Desármala y quítale la cinta.'],
  ['Periódico', 'periodico|revista|folleto|volante', 'papel', 'Seco y limpio.'],
  ['Sobre de papel', 'sobre|bolsa de papel|bolsa de pan', 'papel', 'Sin restos de comida ni ventana de plástico.'],
  ['Rollo de papel de baño (tubo)', 'tubo de papel|rollo de carton', 'papel', 'Solo el tubo de cartón.'],
  ['Caja de cereal', 'caja de galletas|cajita', 'papel', 'Quita la bolsa de plástico de adentro.'],
  ['Cartón de huevo', 'huevera|carton de huevo', 'papel', 'Si está muy sucio va a gris.'],
  ['Libreta', 'libro|cuaderno viejo', 'papel', 'Quita el arillo y las pastas de plástico.'],
  // Otros valorizables (blanco)
  ['Lata de refresco', 'lata|lata de aluminio|lata de cerveza|lata de agua mineral', 'valorizable', 'Vacíala y aplástala.'],
  ['Lata de comida', 'lata de atun|lata de chiles|lata de verduras|lata de leche', 'valorizable', 'Enjuágala; cuidado con el filo.'],
  ['Botella de vidrio', 'vidrio|botella de cerveza|botella de vino|frasco', 'valorizable', 'Entera y vacía. Si está rota, envuélvela.'],
  ['Frasco de vidrio', 'frasco de mermelada|frasco de cafe', 'valorizable', 'Sin tapa y enjuagado.'],
  ['Tapa de botella', 'taparrosca|tapa de plastico|tapita', 'valorizable', 'Junta varias tapas; son plástico tipo 2 o 5.'],
  ['Envase de shampoo', 'botella de shampoo|envase de jabon|envase de detergente|cloro', 'valorizable', 'Plástico tipo 2: enjuágalo.'],
  ['Envase de leche (galón de plástico)', 'galon de leche|garrafa', 'valorizable', 'Plástico tipo 2: enjuágalo.'],
  ['Bolsa de plástico limpia', 'bolsa de super|bolsa de plastico|bolsa de mandado', 'valorizable', 'Plástico tipo 4, limpia y seca.'],
  ['Papel aluminio limpio', 'aluminio|papel aluminio', 'valorizable', 'Hazlo bolita; si tiene grasa va a gris.'],
  ['Tetrapak', 'brick|carton de leche|carton de jugo|envase de leche', 'valorizable', 'Enjuágalo y aplánalo.'],
  ['Gancho de metal', 'gancho de ropa|clip|alambre', 'valorizable', 'Metal limpio.'],
  // Orgánico (verde) — solo frutas y verduras
  ['Cáscara de plátano', 'platano|cascara|banana', 'organico', 'En la UAEM el verde es solo para frutas y verduras.'],
  ['Cáscara de naranja', 'naranja|mandarina|limon|toronja', 'organico', 'Solo cáscara, sin bolsa.'],
  ['Restos de fruta', 'fruta|manzana|mango|papaya|sandia|melon|pina|uvas', 'organico', 'Sin plástico ni servilletas.'],
  ['Restos de verdura', 'verdura|jitomate|lechuga|zanahoria|cebolla|papa|aguacate|chile', 'organico', 'Sin grasa ni carne.'],
  ['Hojas y pasto', 'hojas secas|poda|pasto|flores|planta', 'organico', 'Van a la composta.'],
  ['Semillas y huesos de fruta', 'hueso de aguacate|hueso de mango|semillas', 'organico', 'Van a la composta.'],
  ['Café molido', 'cafe|asientos de cafe|te', 'organico', 'Sin el filtro de plástico.'],
  ['Cáscara de huevo', 'huevo', 'organico', 'Fuera de la UAEM sí va a orgánico; en la UAEM pregunta en tu estación.'],
  // No valorizables (gris)
  ['Vaso de unicel', 'unicel|plato de unicel|charola de unicel|cafe en unicel|vaso de cafe', 'no_valorizable', 'El unicel casi no se recicla: mejor lleva tu termo.'],
  ['Servilleta usada', 'servilleta|papel sucio|kleenex|panuelo', 'no_valorizable', 'El papel sucio ya no se recicla.'],
  ['Papel de baño usado', 'papel higienico|toalla sanitaria|panal|cubrebocas|toallita humeda', 'no_valorizable', 'Envuélvelo bien.'],
  ['Envoltura de frituras', 'sabritas|papitas|bolsa metalizada|envoltura de galletas|envoltura|dulce', 'no_valorizable', 'Las bolsas metalizadas no se reciclan.'],
  ['Popote', 'popote|pajilla|cucharita de plastico|cubiertos de plastico|tenedor de plastico', 'no_valorizable', 'Mejor di "sin popote, por favor".'],
  ['Restos de comida con grasa', 'comida|carne|pollo|tortilla|arroz|frijoles|grasa|hueso de pollo', 'no_valorizable', 'En la UAEM el verde no recibe carne ni grasa.'],
  ['Chicle', 'goma de mascar', 'no_valorizable', 'Envuélvelo en papel.'],
  ['Colilla de cigarro', 'cigarro|colilla', 'no_valorizable', 'Nunca al piso: contamina el agua.'],
  ['Caja de pizza con grasa', 'caja de pizza', 'no_valorizable', 'La parte limpia sí va a amarillo.'],
  ['Vaso de papel para café', 'vaso de starbucks|vaso de cafe caliente|vaso de carton', 'no_valorizable', 'Tiene una capa de plástico por dentro.'],
  ['Ticket de compra', 'ticket|recibo|papel termico', 'no_valorizable', 'El papel térmico no se recicla.'],
  ['Cerámica o loza rota', 'plato roto|taza rota|ceramica', 'no_valorizable', 'Envuélvela para que nadie se corte.'],
  ['Esponja de cocina', 'esponja|fibra', 'no_valorizable', 'Ya no se recicla.'],
  ['Bolsa de plástico sucia', 'bolsa sucia|bolsa con comida', 'no_valorizable', 'Si la limpias, va a blanco.'],
  ['Etiqueta y cinta adhesiva', 'cinta|diurex|etiqueta|sticker', 'no_valorizable', 'Quítala de las cajas de cartón.'],
  ['Juguete de plástico roto', 'juguete', 'no_valorizable', 'Si funciona, regálalo.'],
  // Especiales (acopio)
  ['Pila', 'pilas|bateria|baterias|pila de reloj', 'especial', 'Nunca a la basura: llévalas a un punto de "Ponte Pilas".'],
  ['Celular o cargador', 'celular|cargador|cable|audifonos|electronico|computadora|tablet', 'especial', 'Electrónicos van a acopio especial o al Reciclatrón.'],
  ['Foco o lámpara', 'foco|lampara|foco ahorrador|tubo fluorescente', 'especial', 'Contienen mercurio: acopio especial.'],
  ['Llanta', 'llanta|neumatico|cámara de llanta', 'especial', 'Llévala al Llantatón.'],
  ['Medicamento caducado', 'medicina|pastillas|jarabe|medicamento', 'especial', 'Hay contenedores especiales en farmacias.'],
  ['Aceite de cocina usado', 'aceite usado|aceite quemado', 'especial', 'Guárdalo en una botella cerrada y llévalo a acopio; nunca al drenaje.'],
  ['Pintura o solvente', 'pintura|thinner|solvente|aerosol', 'especial', 'Residuo peligroso: acopio especial.'],
  ['Ropa usada', 'ropa|zapatos|tenis|textil', 'especial', 'Si está en buen estado, dónala o llévala a Trueque Verde.'],
  ['Escombro', 'cascajo|escombro|tabique|cemento', 'especial', 'El municipio tiene sitios para escombro; nunca a la barranca.'],
  ['Mueble viejo', 'colchon|mueble|sillon|refrigerador|tele', 'especial', 'Pregunta por recolección de voluminosos en tu municipio.'],
]

export type Residuo = { nombre: string; sinonimos: string[]; categoria: Categoria; consejo: string }

export const RESIDUOS: Residuo[] = FILAS.map(([nombre, sin, categoria, consejo]) => ({
  nombre,
  sinonimos: sin.split('|'),
  categoria,
  consejo,
}))

export const DESTINO: Record<Categoria, string> = {
  organico: 'Va a la planta de compostaje y se convierte en abono.',
  papel: 'Se junta, se pesa y lo recoge una empresa recicladora para hacer papel nuevo.',
  valorizable: 'Se separa por material (vidrio, aluminio, plástico) y se vende para reciclarse.',
  pet: 'Se compacta y se recicla para hacer nuevas botellas o fibras.',
  no_valorizable: 'Va al relleno sanitario. Entre menos generes, mejor.',
  especial: 'Necesita un manejo especial: llévalo a un punto de acopio o campaña.',
}
