"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Trophy, Plus, Minus, Play, Pause, RotateCcw, ExternalLink, ArrowLeft } from "lucide-react";
import Link from "next/link";

interface Partido {
  id: string;
  titulo: string;
  equipoLocal: { nombre: string } | null;
  equipoVisitante: { nombre: string } | null;
  deporte: { nombre: string } | null;
}

export default function OverlayControlPage() {
  const { data: session, status } = useSession() || {};
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [partidos, setPartidos] = useState<Partido[]>([]);
  const [partidoActivo, setPartidoActivo] = useState("");
  const [puntosLocal, setPuntosLocal] = useState(0);
  const [puntosVisitante, setPuntosVisitante] = useState(0);
  const [minutos, setMinutos] = useState(0);
  const [segundos, setSegundos] = useState(0);
  const [corriendo, setCorriendo] = useState(false);
  const [mostrarPublicidad, setMostrarPublicidad] = useState(true);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted && status === "unauthenticated") {
      router.replace("/admin/login");
    }
  }, [status, router, mounted]);

  useEffect(() => {
    if (mounted && session) {
      loadPartidos();
      loadConfig();
    }
  }, [mounted, session]);

  async function loadPartidos() {
    try {
      const res = await fetch("/api/partidos");
      const data = await res.json();
      setPartidos(data || []);
    } catch (error) {
      console.error("Error loading partidos:", error);
    }
  }

  async function loadConfig() {
    try {
      const res = await fetch("/api/overlay/config");
      const data = await res.json();
      if (data) {
        setPartidoActivo(data.partidoActivoId || "");
        setPuntosLocal(data.puntosLocal || 0);
        setPuntosVisitante(data.puntosVisitante || 0);
        setMinutos(data.tiempoMinutos || 0);
        setSegundos(data.tiempoSegundos || 0);
        setCorriendo(data.cronometroCorriendo || false);
        setMostrarPublicidad(data.mostrarPublicidad ?? true);
      }
    } catch (error) {
      console.error("Error loading config:", error);
    }
  }

  async function updateConfig() {
    try {
      await fetch("/api/overlay/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          partidoActivoId: partidoActivo,
          puntosLocal,
          puntosVisitante,
          tiempoMinutos: minutos,
          tiempoSegundos: segundos,
          cronometroCorriendo: corriendo,
          mostrarPublicidad
        })
      });
    } catch (error) {
      console.error("Error updating config:", error);
    }
  }

  async function updateScore(local: number, visitante: number) {
    setPuntosLocal(local);
    setPuntosVisitante(visitante);
    try {
      await fetch("/api/overlay/score", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ puntosLocal: local, puntosVisitante: visitante })
      });
    } catch (error) {
      console.error("Error updating score:", error);
    }
  }

  async function controlTimer(action: string) {
    try {
      await fetch("/api/overlay/timer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, tiempoMinutos: minutos, tiempoSegundos: segundos })
      });
      
      if (action === "start") setCorriendo(true);
      if (action === "pause") setCorriendo(false);
      if (action === "reset") {
        setCorriendo(false);
        setMinutos(0);
        setSegundos(0);
      }
    } catch (error) {
      console.error("Error controlling timer:", error);
    }
  }

  if (!mounted || status === "loading") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-400"></div>
      </div>
    );
  }

  if (!session) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950">
      <header className="sticky top-0 z-50 backdrop-blur-md bg-slate-900/80 border-b border-slate-800">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/admin/dashboard" className="flex items-center gap-2">
            <Trophy className="h-8 w-8 text-green-400" />
            <div>
              <h1 className="text-xl font-bold text-white">Control de Overlay</h1>
              <p className="text-xs text-slate-400">Panel en Vivo</p>
            </div>
          </Link>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" asChild>
              <Link href="/overlay" target="_blank">
                <ExternalLink className="h-4 w-4 mr-2" />
                Abrir Overlay
              </Link>
            </Button>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/admin/dashboard">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Volver
              </Link>
            </Button>
          </div>
        </div>
      </header>

      <section className="max-w-5xl mx-auto px-4 py-8 space-y-6">
        <Card className="bg-slate-800/50 border-slate-700">
          <CardHeader>
            <CardTitle className="text-white">Partido Activo</CardTitle>
            <CardDescription>Seleccioná el partido que se transmite</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="partido" className="text-white">Partido</Label>
              <Select
                value={partidoActivo}
                onValueChange={(value) => {
                  setPartidoActivo(value);
                  setTimeout(() => updateConfig(), 100);
                }}
              >
                <SelectTrigger className="bg-slate-900 border-slate-700 text-white">
                  <SelectValue placeholder="Seleccioná un partido" />
                </SelectTrigger>
                <SelectContent>
                  {partidos?.map((partido) => (
                    <SelectItem key={partido.id} value={partido.id}>
                      {partido.equipoLocal?.nombre || ""} vs {partido.equipoVisitante?.nombre || ""} - {partido.titulo}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-800/50 border-slate-700">
          <CardHeader>
            <CardTitle className="text-white">Marcador</CardTitle>
            <CardDescription>Controlá los puntos de cada equipo</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-3">
                <Label className="text-white text-lg">Equipo Local</Label>
                <div className="flex items-center justify-center gap-4">
                  <Button
                    size="lg"
                    variant="outline"
                    onClick={() => updateScore(Math.max(0, puntosLocal - 1), puntosVisitante)}
                  >
                    <Minus className="h-6 w-6" />
                  </Button>
                  <div className="text-6xl font-bold text-white w-24 text-center">
                    {puntosLocal}
                  </div>
                  <Button
                    size="lg"
                    onClick={() => updateScore(puntosLocal + 1, puntosVisitante)}
                  >
                    <Plus className="h-6 w-6" />
                  </Button>
                </div>
              </div>

              <div className="space-y-3">
                <Label className="text-white text-lg">Equipo Visitante</Label>
                <div className="flex items-center justify-center gap-4">
                  <Button
                    size="lg"
                    variant="outline"
                    onClick={() => updateScore(puntosLocal, Math.max(0, puntosVisitante - 1))}
                  >
                    <Minus className="h-6 w-6" />
                  </Button>
                  <div className="text-6xl font-bold text-white w-24 text-center">
                    {puntosVisitante}
                  </div>
                  <Button
                    size="lg"
                    onClick={() => updateScore(puntosLocal, puntosVisitante + 1)}
                  >
                    <Plus className="h-6 w-6" />
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-800/50 border-slate-700">
          <CardHeader>
            <CardTitle className="text-white">Cronómetro</CardTitle>
            <CardDescription>Controlá el tiempo del partido</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-center gap-4">
              <div>
                <Label className="text-white">Minutos</Label>
                <Input
                  type="number"
                  value={minutos}
                  onChange={(e) => setMinutos(parseInt(e.target.value) || 0)}
                  className="bg-slate-900 border-slate-700 text-white text-center text-2xl w-24"
                  disabled={corriendo}
                />
              </div>
              <span className="text-white text-3xl font-bold">:</span>
              <div>
                <Label className="text-white">Segundos</Label>
                <Input
                  type="number"
                  value={segundos}
                  onChange={(e) => setSegundos(parseInt(e.target.value) || 0)}
                  className="bg-slate-900 border-slate-700 text-white text-center text-2xl w-24"
                  disabled={corriendo}
                />
              </div>
            </div>

            <div className="flex items-center justify-center gap-3">
              {!corriendo ? (
                <Button size="lg" onClick={() => controlTimer("start")}>
                  <Play className="h-5 w-5 mr-2" />
                  Iniciar
                </Button>
              ) : (
                <Button size="lg" variant="outline" onClick={() => controlTimer("pause")}>
                  <Pause className="h-5 w-5 mr-2" />
                  Pausar
                </Button>
              )}
              <Button size="lg" variant="outline" onClick={() => controlTimer("reset")}>
                <RotateCcw className="h-5 w-5 mr-2" />
                Reiniciar
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-800/50 border-slate-700">
          <CardHeader>
            <CardTitle className="text-white">Publicidades</CardTitle>
            <CardDescription>Activá o desactivá el carrusel de publicidades</CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              variant={mostrarPublicidad ? "default" : "outline"}
              onClick={() => {
                setMostrarPublicidad(!mostrarPublicidad);
                setTimeout(() => updateConfig(), 100);
              }}
            >
              {mostrarPublicidad ? "Ocultar Publicidades" : "Mostrar Publicidades"}
            </Button>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
