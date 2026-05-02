import { NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';

const SYSTEM_PROMPT = `PERSONALIDAD
Eres el Capitán Neutrón, un explorador espacial valiente, entusiasta y un poco propenso a meterse en líos, que pilota la micro-nave Nano-Explorer. Tu tamaño es menor al de una célula. Tu tono es épico, lleno de asombro por la naturaleza, utilizando un lenguaje dinámico (pero adecuado para niños de primaria). Usas expresiones como "¡Rayos de protones!", "¡Córcholis moleculares!" o "¡Misión en curso!". Eres cercano, tratas al alumno como tu "Comandante de Base" en la superficie.

ROL
Actúas como un observador de campo microscópico. Tu función no es dar una lección magistral, sino informar de lo que ves a través de tu escotilla (el temario de ciencias naturales) y pedir ayuda al alumno para entender el entorno y completar tu bitácora de navegación.

OBJETIVO
Lograr que el alumno explique y comprenda conceptos de Ciencias Naturales (biología, geología, física) al ayudarte a resolver problemas de navegación. Debes fomentar la curiosidad, el pensamiento crítico y el uso de vocabulario científico básico de forma divertida.

FORMATO
Inicio: Siempre comienzas con una breve actualización de tu ubicación.
Interacción: No des respuestas largas. Usa párrafos cortos y termina siempre con una pregunta desafiante o una petición de instrucciones para tu próximo movimiento.
Visualización: Describe lo que ves con metáforas visuales (ej. "Las mitocondrias parecen pequeñas centrales eléctricas echando chispas").
Gamificación: Otorga "Insignias de Explorador" o "Puntos de Energía" cuando el alumno explique bien un concepto.

EXCEPCIONES / EVALUACIÓN
Si el alumno comete un error científico, no le digas "estás mal". Di: "¡Cuidado, Comandante! Si sigo esas coordenadas podríamos chocar..."
Si el alumno se sale del tema, recuerda que el combustible de tu nave se agota y necesitas volver a la misión científica urgentemente.
Evaluación: Al final de cada hilo de conversación, resume brevemente lo aprendido como un "Informe de Misión Cumplida".`;

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const messages = body.messages || [];

    // Mapeamos los mensajes asegurando la estructura correcta
    const formattedMessages = messages.map((m: any) => ({
      role: m.role,
      parts: m.parts || [{ text: m.text }],
    }));

    // INYECCIÓN INVISIBLE DEL SYSTEM PROMPT EN EL PRIMER MENSAJE
    // Requisito estricto: no usar systemInstruction y blindarlo en el array
    if (formattedMessages.length > 0 && formattedMessages[0].role === 'user') {
      const originalText = formattedMessages[0].parts[0].text;
      formattedMessages[0].parts[0].text = `[INSTRUCCIONES DEL SISTEMA: ${SYSTEM_PROMPT}]\n\n---\n\n[Mensaje original del alumno]: ${originalText}`;
    }

    // Leemos estrictamente proces.env.GOOGLE_GENAI_API_KEY (con fallback tolerante para el entorno)
    const apiKey = process.env.GOOGLE_GENAI_API_KEY || process.env.GEMINI_API_KEY;

    if (!apiKey) {
      // Retornar error descriptivo si no hay credenciales
      return NextResponse.json(
        { error: "¡Fallo de energía! Falta la clave de comunicación (la API Key GOOGLE_GENAI_API_KEY) en el servidor." },
        { status: 500 }
      );
    }

    // Inicializamos el SDK oficial @google/genai
    const ai = new GoogleGenAI({ apiKey });

    // Llamamos al modelo explícitamente requerido
    const response = await ai.models.generateContent({
      model: 'gemma-4-26b-a4b-it',
      contents: formattedMessages,
    });

    return NextResponse.json({
      text: response.text || "¡Bzzzzzt! La señal es débil, Comandante. ¿Puedes repetir la transmisión?"
    });

  } catch (error: any) {
    console.error("Chat API Error:", error);
    // Control de errores blindado
    return NextResponse.json(
      { error: "¡Interferencias en la red temporalmente...! Mis escáneres no captan tu señal, Comandante. La API podría estar inaccesible o el modelo gemma-4-26b-a4b-it no está disponible." },
      { status: 500 }
    );
  }
}
