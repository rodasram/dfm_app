"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Video, Trophy, ArrowLeft } from "lucide-react";
import Image from "next/image";

interface Partido {
  id: string;
  titulo: string;
  fecha: string;
  videoUrl: string | null;
  thumbnailUrl: string | null;
  deporte: { nombre: string } | null;
  equipoLocal: { nombre: string } | null;
  equipoVisitante: { nombre: string } | null;
}

interface Deporte {
  id: string;
  nombre: string;
}

export default function VideosPage() {
  const [deportes, setDeportes] = useState<Deporte[]>([]);
  const [partidos, setPartidos] = useState<Partido[]>([]);
  const [selectedDeporte, setSelectedDeporte] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [selectedDeporte]);

  async function loadData() {
    try {
      setLoading(true);
      // Load deportes
      const deportesRes = await fetch("/api/deportes");
      const deportesData = await deportesRes.json();
      setDeportes(deportesData || []);

      // Load partidos
      const url = selectedDeporte
        ? `/api/partidos?deporteId=${selectedDeporte}`
        : "/api/partidos";
      const partidosRes = await fetch(url);
      const partidosData = await partidosRes.json();
      setPartidos(partidosData || []);
    } catch (error) {
      console.error("Error loading data:", error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950">
      {/* Header */}
      <header className="sticky top-0 z-50 backdrop-blur-md bg-slate-900/80 border-b border-slate-800">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <Trophy className="h-8 w-8 text-green-400" />
            <div>
              <h1 className="text-xl font-bold text-white">DFM</h1>
              <p className="text-xs text-slate-400">Deportes del Fin del Mundo</p>
            </div>
          </Link>
          <Button variant="outline" size="sm" asChild>
            <Link href="/">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Volver
            </Link>
          </Button>
        </div>
      </header>

      {/* Content */}
      <section className="max-w-6xl mx-auto px-4 py-12">
        <h2 className="text-3xl font-bold text-white mb-6">Galería de Videos</h2>

        {/* Sport filters */}
        <div className="flex flex-wrap gap-3 mb-8">
          <Button
            variant={selectedDeporte === null ? "default" : "outline"}
            onClick={() => setSelectedDeporte(null)}
          >
            Todos
          </Button>
          {deportes?.map((deporte) => (
            <Button
              key={deporte.id}
              variant={selectedDeporte === deporte.id ? "default" : "outline"}
              onClick={() => setSelectedDeporte(deporte.id)}
            >
              {deporte.nombre}
            </Button>
          ))}
        </div>

        {/* Videos grid */}
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-400 mx-auto"></div>
            <p className="text-slate-400 mt-4">Cargando videos...</p>
          </div>
        ) : partidos?.length === 0 ? (
          <div className="text-center py-12">
            <Video className="h-16 w-16 text-slate-600 mx-auto mb-4" />
            <p className="text-slate-400 text-lg">No hay videos disponibles</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {partidos?.map((partido) => (
              <Link href={`/videos/${partido.id}`} key={partido.id}>
                <Card className="bg-slate-800/50 border-slate-700 hover:border-green-500/50 transition-all hover:scale-105 cursor-pointer group">
                  <div className="relative aspect-video bg-slate-900 overflow-hidden rounded-t-lg">
                    {partido.thumbnailUrl ? (
                      <Image
                        src={partido.thumbnailUrl}
                        alt={partido.titulo}
                        fill
                        className="object-cover group-hover:scale-110 transition-transform"
                      />
                    ) : (
                      <div className="flex items-center justify-center h-full">
                        <Video className="h-16 w-16 text-slate-600" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                    <div className="absolute bottom-2 left-2">
                      <Badge variant="secondary">{partido.deporte?.nombre || ""}</Badge>
                    </div>
                  </div>
                  <CardHeader>
                    <CardTitle className="text-white text-lg line-clamp-2">
                      {partido.equipoLocal?.nombre || ""} vs {partido.equipoVisitante?.nombre || ""}
                    </CardTitle>
                    <CardDescription>
                      {new Date(partido.fecha).toLocaleDateString("es-AR", {
                        day: "numeric",
                        month: "long",
                        year: "numeric"
                      })}
                    </CardDescription>
                  </CardHeader>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
