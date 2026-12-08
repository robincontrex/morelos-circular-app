import { createClient } from 'npm:@supabase/supabase-js@2'
// Supabase Edge Function "ia": guarda la clave de Gemini en el servidor.
// Acciones: clasificar (qué es y en qué categoría va) y leerFecha (fecha del sello del acuse).
const CATEGORIAS = ['organico', 'papel', 'valorizable', 'pet', 'no_valorizable', 'especial']
// gemini-2.5-flash se retiró en noviembre de 2026. Se prueba en orden; si uno falla, se usa el siguiente.
const MODELOS = ['gemini-3.6-flash', 'gemini-3.5-flash-lite']
const LIMITE_DIARIO = 30 // fotos por persona al día, para no agotar la cuota gratuita

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

const PROMPTS: Record<string, string> = {
  clasificar: `Eres experto en separación de residuos en Morelos, México. Mira la foto e identifica el objeto principal que la persona quiere tirar.
Responde SOLO JSON: {"objeto": "<nombre corto en español, ej. 'botella de agua'>", "categoria": "<una de: ${CATEGORIAS.join(', ')}>"}.
Reglas: organico = solo restos de frutas, verduras, hojas o café (sin carne ni grasa); papel = papel y cartón limpios; pet = botellas o vasos de PET transparente;
valorizable = vidrio, aluminio, latas, tetrapak, plásticos 2 y 4, bolsas limpias; no_valorizable = unicel, servilletas, envolturas metalizadas, comida con grasa, sanitarios;
especial = pilas, electrónicos, focos, llantas, medicinas, aceite usado, pintura, escombro, muebles.
Si la foto muestra basura tirada en la calle, usa como objeto el tipo de residuo (ej. "escombro", "bolsas de basura", "llantas").
Si no estás seguro de qué es o de en qué categoría va, responde {"objeto": "<lo que creas que es>", "categoria": null}. Es mejor decir que no sabes que mandar algo al bote equivocado.`,
  leerFecha: `Esta es la foto de un acuse de recibido de un oficio en México. Busca la fecha del sello de recibido.
Responde SOLO JSON: {"fecha": "YYYY-MM-DD"} o {"fecha": null} si no se lee con claridad.`,
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  const json = (b: unknown, s = 200) =>
    new Response(JSON.stringify(b), { status: s, headers: { ...cors, 'Content-Type': 'application/json' } })
  try {
    // Solo personas con cuenta, y con límite diario
    const auth = req.headers.get('Authorization') ?? ''
    const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: auth } } })
    const { data: u } = await sb.auth.getUser(auth.replace(/^Bearer\s+/i, ''))
    if (!u?.user) return json({ error: 'necesitas_cuenta' }, 401)
    const { data: usos, error: eUso } = await sb.rpc('contar_ia')
    if (eUso) return json({ error: 'error_interno' }, 500)
    if (typeof usos === 'number' && usos > LIMITE_DIARIO) return json({ error: 'limite_diario' }, 429)

    const { accion, imagen_base64 } = await req.json()
    const prompt = PROMPTS[accion]
    if (!prompt || typeof imagen_base64 !== 'string' || imagen_base64.length > 6_000_000) {
      return json({ error: 'solicitud inválida' }, 400)
    }
    const clave = Deno.env.get('GEMINI_API_KEY')
    if (!clave) return json({ error: 'falta GEMINI_API_KEY' }, 500)
    // Respuesta corta y sin "pensar" de más: así contesta en 1 a 3 segundos
    const armar = (rapido: boolean) => JSON.stringify({
      contents: [{ parts: [{ text: prompt }, { inline_data: { mime_type: 'image/jpeg', data: imagen_base64 } }] }],
      generationConfig: {
        responseMimeType: 'application/json', temperature: 0.1,
        ...(rapido ? { maxOutputTokens: 300, thinkingConfig: { thinkingLevel: 'minimal' } } : {}),
      },
    })
    let datos: any = null
    let ultimoEstado = 0
    for (const modelo of MODELOS) {
      for (const rapido of [true, false]) {
        const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${modelo}:generateContent`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': clave },
          body: armar(rapido),
        })
        if (r.ok) { datos = await r.json(); break }
        ultimoEstado = r.status
        console.error(`Gemini ${modelo} (rapido=${rapido}) respondió ${r.status}: ${(await r.text()).slice(0, 300)}`)
        if (r.status !== 400) break // solo reintenta sin el modo rápido si el modelo no lo acepta
      }
      if (datos) break
    }
    if (!datos) return json({ error: 'ia_no_disponible', estado: ultimoEstado }, 502)
    const texto = String(datos?.candidates?.[0]?.content?.parts?.[0]?.text ?? '{}').replace(/^```(json)?\s*|\s*```$/g, '')
    const salida = JSON.parse(texto)
    if (accion === 'clasificar') {
      // Categoría inválida o dudosa → null: la app dice "No lo reconocí, búscalo escribiendo"
      const categoria = CATEGORIAS.includes(salida.categoria) ? salida.categoria : null
      return json({ objeto: String(salida.objeto ?? ''), categoria })
    }
    const f = typeof salida.fecha === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(salida.fecha) ? salida.fecha : null
    return json({ fecha: f })
  } catch (e) {
    console.error('ia error_interno:', (e as Error)?.message)
    return json({ error: 'error_interno' }, 500)
  }
})
