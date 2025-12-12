"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

interface OverlayConfig {
  partidoActivo: {
    deporte: { nombre: string } | null;
    equipoLocal: { nombre: string; logoUrl: string | null } | null;
    equipoVisitante: { nombre: string; logoUrl: string | null } | null;
  } | null;
  puntosLocal: number;
  puntosVisitante: number;
  tiempoMinutos: number;
  tiempoSegundos: number;
  cronometroCorriendo: boolean;
  cronometroInicio: string | null;
  mostrarPublicidad: boolean;
}

interface Publicidad {
  id: string;
  nombreSponsor: string;
  archivoUrl: string;
  tipo: string;
  duracion: number;
}

export default function OverlayPage() {
  const [config, setConfig] = useState<OverlayConfig | null>(null);
  const [publicidades, setPublicidades] = useState<Publicidad[]>([]);
  const [currentAdIndex, setCurrentAdIndex] = useState(0);
  const [tiempo, setTiempo] = useState({ minutos: 0, segundos: 0 });

  useEffect(() => {
    loadConfig();
    loadAds();
    const interval = setInterval(loadConfig, 2000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (config?.cronometroCorriendo && config?.cronometroInicio) {
      const interval = setInterval(() => {
        const inicio = new Date(config.cronometroInicio!).getTime();
        const ahora = new Date().getTime();
        const diff = Math.floor((ahora - inicio) / 1000);
        const totalSegundos = config.tiempoMinutos * 60 + config.tiempoSegundos + diff;
        setTiempo({
          minutos: Math.floor(totalSegundos / 60),
          segundos: totalSegundos % 60
        });
      }, 1000);
      return () => clearInterval(interval);
    } else if (config) {
      setTiempo({
        minutos: config.tiempoMinutos,
        segundos: config.tiempoSegundos
      });
    }
  }, [config]);

  useEffect(() => {
    if (publicidades?.length > 0 && config?.mostrarPublicidad) {
      const currentAd = publicidades[currentAdIndex];
      const duration = (currentAd?.duracion || 15) * 1000;
      const timer = setTimeout(() => {
        setCurrentAdIndex((prev) => (prev + 1) % (publicidades?.length || 1));
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [currentAdIndex, publicidades, config?.mostrarPublicidad]);

  async function loadConfig() {
    try {
      const res = await fetch("/api/overlay/config");
      const data = await res.json();
      setConfig(data);
    } catch (error) {
      console.error("Error loading config:", error);
    }
  }

  async function loadAds() {
    try {
      const res = await fetch("/api/publicidades?activo=true");
      const data = await res.json();
      setPublicidades(data || []);
    } catch (error) {
      console.error("Error loading ads:", error);
    }
  }

  if (!config?.partidoActivo) {
    return (
      <div className="fixed inset-0 bg-black flex items-center justify-center">
        <p className="text-white text-2xl">No hay partido activo</p>
      </div>
    );
  }

  const currentAd = publicidades?.[currentAdIndex];

  return (
    <div className="fixed inset-0 pointer-events-none">
      {/* Score & Timer Overlay */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-gradient-to-r from-blue-900/90 via-slate-900/90 to-green-900/90 backdrop-blur-sm rounded-lg shadow-2xl border border-slate-700 p-4 min-w-[500px]">
        <div className="flex items-center justify-between gap-6">
          {/* Local Team */}
          <div className="flex-1 flex items-center gap-3">
            <div className="text-right flex-1">
              <p className="text-white font-bold text-lg">{config.partidoActivo.equipoLocal?.nombre || ""}</p>
            </div>
            <div className="bg-blue-600 rounded-lg px-6 py-3 min-w-[60px] text-center">
              <p className="text-white font-bold text-3xl">{config.puntosLocal}</p>
            </div>
          </div>

          {/* Timer */}
          <div className="bg-slate-800 rounded-lg px-4 py-2 min-w-[100px] text-center">
            <p className="text-green-400 font-mono text-2xl font-bold">
              {String(tiempo.minutos).padStart(2, "0")}:{String(tiempo.segundos).padStart(2, "0")}
            </p>
          </div>

          {/* Visiting Team */}
          <div className="flex-1 flex items-center gap-3">
            <div className="bg-green-600 rounded-lg px-6 py-3 min-w-[60px] text-center">
              <p className="text-white font-bold text-3xl">{config.puntosVisitante}</p>
            </div>
            <div className="flex-1">
              <p className="text-white font-bold text-lg">{config.partidoActivo.equipoVisitante?.nombre || ""}</p>
            </div>
          </div>
        </div>

        {/* Sport */}
        <div className="text-center mt-2">
          <p className="text-slate-300 text-sm font-medium">{config.partidoActivo.deporte?.nombre || ""}</p>
        </div>
      </div>

      {/* Advertisement */}
      {config.mostrarPublicidad && currentAd && (
        <div className="absolute bottom-4 right-4 bg-white/95 backdrop-blur-sm rounded-lg shadow-2xl p-4 max-w-[300px]">
          <div className="relative aspect-video bg-slate-100 rounded overflow-hidden">
            {currentAd.tipo === "imagen" ? (
              <Image
                src={currentAd.archivoUrl}
                alt={currentAd.nombreSponsor}
                fill
                className="object-contain"
              />
            ) : (
              <video
                src={currentAd.archivoUrl}
                autoPlay
                muted
                loop
                className="w-full h-full object-contain"
              />
            )}
          </div>
          <p className="text-center text-slate-800 font-semibold text-sm mt-2">{currentAd.nombreSponsor}</p>
        </div>
      )}
    </div>
  );
}
