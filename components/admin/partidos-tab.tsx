"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Trash2, Save, X } from "lucide-react";

interface Partido {
  id: string;
  titulo: string;
  fecha: string;
  deporte: { nombre: string } | null;
  equipoLocal: { nombre: string } | null;
  equipoVisitante: { nombre: string } | null;
}

interface Deporte {
  id: string;
  nombre: string;
}

interface Equipo {
  id: string;
  nombre: string;
  deporteId: string;
}

export default function PartidosTab() {
  const [partidos, setPartidos] = useState<Partido[]>([]);
  const [deportes, setDeportes] = useState<Deporte[]>([]);
  const [equipos, setEquipos] = useState<Equipo[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [formData, setFormData] = useState({
    titulo: "",
    deporteId: "",
    equipoLocalId: "",
    equipoVisitanteId: "",
    fecha: "",
    video: null as File | null,
    thumbnail: null as File | null
  });

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const [partidosRes, deportesRes, equiposRes] = await Promise.all([
        fetch("/api/partidos"),
        fetch("/api/deportes"),
        fetch("/api/equipos")
      ]);
      const partidosData = await partidosRes.json();
      const deportesData = await deportesRes.json();
      const equiposData = await equiposRes.json();
      setPartidos(partidosData || []);
      setDeportes(deportesData || []);
      setEquipos(equiposData || []);
    } catch (error) {
      console.error("Error loading data:", error);
    } finally {
      setLoading(false);
    }
  }

  async function handleCreate() {
    try {
      const formDataToSend = new FormData();
      formDataToSend.append("titulo", formData.titulo);
      formDataToSend.append("deporteId", formData.deporteId);
      formDataToSend.append("equipoLocalId", formData.equipoLocalId);
      formDataToSend.append("equipoVisitanteId", formData.equipoVisitanteId);
      formDataToSend.append("fecha", formData.fecha);
      if (formData.video) {
        formDataToSend.append("video", formData.video);
      }
      if (formData.thumbnail) {
        formDataToSend.append("thumbnail", formData.thumbnail);
      }

      const res = await fetch("/api/partidos", {
        method: "POST",
        body: formDataToSend
      });
      if (res.ok) {
        setFormData({
          titulo: "",
          deporteId: "",
          equipoLocalId: "",
          equipoVisitanteId: "",
          fecha: "",
          video: null,
          thumbnail: null
        });
        setCreating(false);
        await loadData();
      }
    } catch (error) {
      console.error("Error creating partido:", error);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("¿Estás seguro de eliminar este partido?")) return;
    try {
      const res = await fetch(`/api/partidos/${id}`, { method: "DELETE" });
      if (res.ok) {
        await loadData();
      }
    } catch (error) {
      console.error("Error deleting partido:", error);
    }
  }

  const filteredEquipos = formData.deporteId
    ? equipos?.filter((e) => e.deporteId === formData.deporteId)
    : [];

  if (loading) {
    return <div className="text-center py-8"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-400 mx-auto"></div></div>;
  }

  return (
    <div className="space-y-6">
      <Card className="bg-slate-800/50 border-slate-700">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-white">Partidos</CardTitle>
              <CardDescription>Administrá los videos de partidos</CardDescription>
            </div>
            <Button onClick={() => setCreating(true)} disabled={creating}>
              <Plus className="h-4 w-4 mr-2" />
              Nuevo Partido
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {creating && (
            <Card className="bg-slate-900 border-slate-600 mb-4">
              <CardHeader>
                <CardTitle className="text-white text-lg">Crear Partido</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="titulo" className="text-white">Título</Label>
                  <Input
                    id="titulo"
                    value={formData.titulo}
                    onChange={(e) => setFormData({ ...formData, titulo: e.target.value })}
                    className="bg-slate-800 border-slate-700 text-white"
                  />
                </div>
                <div>
                  <Label htmlFor="deporteId" className="text-white">Deporte</Label>
                  <Select
                    value={formData.deporteId}
                    onValueChange={(value) => setFormData({ ...formData, deporteId: value, equipoLocalId: "", equipoVisitanteId: "" })}
                  >
                    <SelectTrigger className="bg-slate-800 border-slate-700 text-white">
                      <SelectValue placeholder="Seleccioná un deporte" />
                    </SelectTrigger>
                    <SelectContent>
                      {deportes?.map((deporte) => (
                        <SelectItem key={deporte.id} value={deporte.id}>
                          {deporte.nombre}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="equipoLocalId" className="text-white">Equipo Local</Label>
                  <Select
                    value={formData.equipoLocalId}
                    onValueChange={(value) => setFormData({ ...formData, equipoLocalId: value })}
                    disabled={!formData.deporteId}
                  >
                    <SelectTrigger className="bg-slate-800 border-slate-700 text-white">
                      <SelectValue placeholder="Seleccioná equipo local" />
                    </SelectTrigger>
                    <SelectContent>
                      {filteredEquipos?.map((equipo) => (
                        <SelectItem key={equipo.id} value={equipo.id}>
                          {equipo.nombre}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="equipoVisitanteId" className="text-white">Equipo Visitante</Label>
                  <Select
                    value={formData.equipoVisitanteId}
                    onValueChange={(value) => setFormData({ ...formData, equipoVisitanteId: value })}
                    disabled={!formData.deporteId}
                  >
                    <SelectTrigger className="bg-slate-800 border-slate-700 text-white">
                      <SelectValue placeholder="Seleccioná equipo visitante" />
                    </SelectTrigger>
                    <SelectContent>
                      {filteredEquipos?.map((equipo) => (
                        <SelectItem key={equipo.id} value={equipo.id}>
                          {equipo.nombre}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="fecha" className="text-white">Fecha</Label>
                  <Input
                    id="fecha"
                    type="datetime-local"
                    value={formData.fecha}
                    onChange={(e) => setFormData({ ...formData, fecha: e.target.value })}
                    className="bg-slate-800 border-slate-700 text-white"
                  />
                </div>
                <div>
                  <Label htmlFor="video" className="text-white">Video</Label>
                  <Input
                    id="video"
                    type="file"
                    accept="video/*"
                    onChange={(e) => setFormData({ ...formData, video: e.target.files?.[0] || null })}
                    className="bg-slate-800 border-slate-700 text-white"
                  />
                </div>
                <div>
                  <Label htmlFor="thumbnail" className="text-white">Thumbnail (opcional)</Label>
                  <Input
                    id="thumbnail"
                    type="file"
                    accept="image/*"
                    onChange={(e) => setFormData({ ...formData, thumbnail: e.target.files?.[0] || null })}
                    className="bg-slate-800 border-slate-700 text-white"
                  />
                </div>
                <div className="flex gap-2">
                  <Button onClick={handleCreate}>
                    <Save className="h-4 w-4 mr-2" />
                    Guardar
                  </Button>
                  <Button variant="outline" onClick={() => setCreating(false)}>
                    <X className="h-4 w-4 mr-2" />
                    Cancelar
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          <div className="space-y-3">
            {partidos?.map((partido) => (
              <Card key={partido.id} className="bg-slate-900 border-slate-600">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-semibold text-white">{partido.titulo}</h3>
                      <p className="text-sm text-slate-400">
                        {partido.equipoLocal?.nombre || ""} vs {partido.equipoVisitante?.nombre || ""} • {partido.deporte?.nombre || ""}
                      </p>
                      <p className="text-xs text-slate-500">
                        {new Date(partido.fecha).toLocaleDateString("es-AR")}
                      </p>
                    </div>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDelete(partido.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
