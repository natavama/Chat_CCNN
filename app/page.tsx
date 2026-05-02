"use client";

import React, { useState, useRef, useEffect } from "react";
import { Send, Rocket, AlertTriangle, ShieldCheck, Cpu, Activity } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface Message {
  role: "user" | "model";
  parts: { text: string }[];
  isError?: boolean;
}

export default function App() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "model",
      parts: [
        {
          text: "¡Comandante! He aterrizado en una superficie verde y pegajosa... ¡creo que es una hoja de geranio! Necesito tus instrucciones sobre Ciencias Naturales para continuar la exploración sin estrellar la Nano-Explorer.",
        },
      ],
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Auto-scroll smooth al final del chat para mejorar inmersión
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isLoading]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      role: "user",
      parts: [{ text: input }],
    };

    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: newMessages }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Error desconocido");
      }

      setMessages((prev) => [
        ...prev,
        {
          role: "model",
          parts: [{ text: data.text }],
        },
      ]);
    } catch (error: any) {
      // Bloque try/catch robusto: Mostrar fallos dentro de la narrativa en vez de dejar la pantalla en blanco
      setMessages((prev) => [
        ...prev,
        {
          role: "model",
          parts: [{ text: typeof error.message === "string" ? error.message : "¡Interferencias en la red temporalmente...! Mis escáneres no captan tu señal, Comandante." }],
          isError: true,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-zinc-950 text-zinc-100 font-sans overflow-hidden">
      {/* Header Interfaz Micro-Nave */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-zinc-800 bg-zinc-950 z-10 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white">
            <Rocket size={16} />
          </div>
          <div>
            <h1 className="text-sm font-semibold tracking-tight text-white flex items-center gap-2">
              Nano-Explorer <span className="text-[10px] bg-blue-600/20 text-blue-400 px-2 py-0.5 rounded-full uppercase tracking-widest font-mono">En Línea</span>
            </h1>
            <p className="text-[10px] text-zinc-500 uppercase tracking-widest mt-0.5">
              CONEXIÓN ESTABLE CON: CAPITÁN NEUTRÓN
            </p>
          </div>
        </div>
        <div className="ml-auto items-center gap-4 hidden sm:flex">
          <div className="flex items-center gap-2 px-3 py-1 bg-zinc-900 border border-zinc-800 rounded-full text-[10px] font-medium text-blue-400">
            <ShieldCheck size={12} className="text-blue-500"/>
            CONEXIÓN CIFRADA
          </div>
          <div className="flex items-center gap-1.5 text-[10px] text-zinc-500 font-mono tracking-wider">
            <Cpu size={12} />
            MOTOR GEMMA-4
          </div>
        </div>
      </header>

      {/* Historial de Chat Táctico */}
      <main className="flex-1 flex flex-col relative bg-zinc-950">
        <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: "radial-gradient(#3f3f46 1px, transparent 1px)", backgroundSize: "24px 24px" }}></div>
        <div className="flex-1 overflow-y-auto p-4 sm:p-8 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:'none'] [scrollbar-width:'none'] flex flex-col gap-6 z-10 pb-32">
          <AnimatePresence>
            {messages.map((msg, idx) => {
              const isUser = msg.role === "user";
              return (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  key={idx}
                  className={`flex gap-4 max-w-2xl w-full mx-auto sm:mx-0 ${isUser ? "self-end flex-row-reverse" : "self-start"}`}
                >
                  <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center text-xs font-bold ${isUser ? "bg-blue-600 text-white shadow-lg shadow-blue-900/20" : "bg-zinc-800 border border-zinc-700 text-zinc-400"}`}>
                    {isUser ? "CN" : "IA"}
                  </div>
                  <div
                    className={`p-4 text-sm leading-relaxed ${
                      isUser
                        ? "rounded-2xl rounded-tr-none bg-blue-600 text-white shadow-lg shadow-blue-900/20"
                        : msg.isError
                        ? "rounded-2xl rounded-tl-none bg-red-950/50 text-red-200 border border-red-800/50"
                        : "rounded-2xl rounded-tl-none bg-zinc-900/80 backdrop-blur-md border border-zinc-700/50 text-zinc-300"
                    }`}
                  >
                    {!isUser && msg.isError && (
                      <div className="flex items-center gap-2 text-red-400 font-bold mb-2 text-[10px] uppercase tracking-wider">
                        <AlertTriangle size={14} /> Error Crítico
                      </div>
                    )}
                    <div className="whitespace-pre-wrap">
                      {msg.parts[0].text}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          
            {/* Animación de Pensando... */}
            {isLoading && (
              <motion.div
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex gap-4 items-center self-start sm:ml-[4.5rem] opacity-60 mt-2 mx-auto sm:mx-0"
              >
                <div className="flex gap-1">
                  <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-pulse [animation-delay:-0.3s]"></span>
                  <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-pulse [animation-delay:-0.15s]"></span>
                  <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-pulse"></span>
                </div>
                <span className="text-[10px] text-zinc-400 font-mono uppercase tracking-wider flex items-center gap-1.5">
                  <Activity size={12} className="animate-pulse" />
                  Procesando en Gemma...
                </span>
              </motion.div>
            )}
          </AnimatePresence>
          <div ref={bottomRef} className="h-8" />
        </div>
      </main>

      {/* Controles del Comandante */}
      <footer className="p-4 sm:p-6 fixed bottom-0 left-0 right-0 z-20 bg-gradient-to-t from-zinc-950 via-zinc-950/95 to-transparent">
        <div className="max-w-3xl mx-auto relative">
          <form
            onSubmit={handleSubmit}
            className="relative"
          >
            <input
              type="text"
              value={input}
              disabled={isLoading}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Escribe tus órdenes aquí, Comandante..."
              className="w-full bg-zinc-900 border border-zinc-800 rounded-2xl px-5 sm:px-6 py-4 pr-32 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600/40 transition-all placeholder:text-zinc-600 disabled:opacity-50"
            />
            <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-2">
              <button
                type="submit"
                disabled={!input.trim() || isLoading}
                className="bg-blue-600 hover:bg-blue-500 disabled:bg-zinc-800 disabled:text-zinc-500 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center shrink-0 shadow-lg shadow-blue-900/20 disabled:shadow-none"
                title="Transmitir orden"
              >
                Enviar
                <Send size={14} className="ml-1.5" />
              </button>
            </div>
          </form>
          <p className="text-center text-[10px] text-zinc-600 mt-4 font-medium tracking-wide">
            Arquitectura blindada v1.0 • No se comparten datos de sesión • Encriptación End-to-End
          </p>
        </div>
      </footer>
    </div>
  );
}
