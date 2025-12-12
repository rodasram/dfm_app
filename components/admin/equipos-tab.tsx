"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Edit, Trash2, Save, X } from "lucide-react";

interface Equipo {
  id: string;
  nombre: string;
  logoUrl: string | null;
  deporteId: string;
  deporte: { nombre: string } | null;
}

interface Deporte {
  id: string;
  nombre: string;
}

export default function EquiposTab() {
  const [equipos, setEquipos] = useState<Equipo[]>([]);
  const [deportes, setDeportes] = useState<Deporte[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [formData, setFormData] = useState({
    nombre: "",
    deporteId: "",
    logo: null as File | null
  });

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const [equiposRes, deportesRes] = await Promise.all([
        fetch("/api/equipos"),
        fetch("/api/deportes")
      ]);
      const equiposData = await equiposRes.json();
      const deportesData = await deportesRes.json();
      setEquipos(equiposData || []);
      setDeportes(deportesData || []);
    } catch (error) {
      console.error("Error loading data:", error);
    } finally {
      setLoading(false);
    }
  }

  async function handleCreate() {
    try {
      const formDataToSend = new FormData();
      formDataToSend.append("nombre", formData.nombre);
      formDataToSend.append("deporteId", formData.deporteId);
      if (formData.logo) {
        formDataToSend.append("logo", formData.logo);
      }

      const res = await fetch("/api/equipos", {
        method: "POST",
        body: formDataToSend
      });
      if (res.ok) {
        setFormData({ nombre: "", deporteId: "", logo: null });
        setCreating(false);
        await loadData();
      }
    } catch (error) {
      console.error("Error creating equipo:", error);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("¿Estás seguro de eliminar este equipo?")) return;
    try {
      const res = await fetch(`/api/equipos/${id}`, { method: "DELETE" });
      if (res.ok) {
        await loadData();
      }
    } catch (error) {
      console.error("Error deleting equipo:", error);
    }
  }

  if (loading) {
    return <div className="text-center py-8"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-400 mx-auto"></div></div>;
  }

  return (
    <div className="space-y-6">
      <Card className="bg-slate-800/50 border-slate-700">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-white">Equipos</CardTitle>
              <CardDescription>Administrá los equipos de cada deporte</CardDescription>
            </div>
            <Button onClick={() => setCreating(true)} disabled={creating}>
              <Plus className="h-4 w-4 mr-2" />
              Nuevo Equipo
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {creating && (
            <Card className="bg-slate-900 border-slate-600 mb-4">
              <CardHeader>
                <CardTitle className="text-white text-lg">Crear Equipo</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="nombre" className="text-white">Nombre</Label>
                  <Input
                    id="nombre"
                    value={formData.nombre}
                    onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                    className="bg-slate-800 border-slate-700 text-white"
                  />
                </div>
                <div>
                  <Label htmlFor="deporteId" className="text-white">Deporte</Label>
                  <Select
                    value={formData.deporteId}
                    onValueChange={(value) => setFormData({ ...formData, deporteId: value })}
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
                  <Label htmlFor="logo" className="text-white">Logo (opcional)</Label>
                  <Input
                    id="logo"
                    type="file"
                    accept="image/*"
                    onChange={(e) => setFormData({ ...formData, logo: e.target.files?.[0] || null })}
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
            {equipos?.map((equipo) => (
              <Card key={equipo.id} className="bg-slate-900 border-slate-600">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-semibold text-white">{equipo.nombre}</h3>
                      <p className="text-sm text-slate-400">{equipo.deporte?.nombre || ""}</p>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDelete(equipo.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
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
