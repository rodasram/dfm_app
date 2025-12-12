"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Plus, Edit, Trash2, Save, X } from "lucide-react";

interface Deporte {
  id: string;
  nombre: string;
  descripcion: string | null;
  icono: string | null;
  _count?: { equipos: number; partidos: number };
}

export default function DeportesTab() {
  const [deportes, setDeportes] = useState<Deporte[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [formData, setFormData] = useState({
    nombre: "",
    descripcion: "",
    icono: ""
  });

  useEffect(() => {
    loadDeportes();
  }, []);

  async function loadDeportes() {
    try {
      const res = await fetch("/api/deportes");
      const data = await res.json();
      setDeportes(data || []);
    } catch (error) {
      console.error("Error loading deportes:", error);
    } finally {
      setLoading(false);
    }
  }

  async function handleCreate() {
    try {
      const res = await fetch("/api/deportes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        setFormData({ nombre: "", descripcion: "", icono: "" });
        setCreating(false);
        await loadDeportes();
      }
    } catch (error) {
      console.error("Error creating deporte:", error);
    }
  }

  async function handleUpdate(id: string) {
    try {
      const res = await fetch(`/api/deportes/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        setEditing(null);
        setFormData({ nombre: "", descripcion: "", icono: "" });
        await loadDeportes();
      }
    } catch (error) {
      console.error("Error updating deporte:", error);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("¿Estás seguro de eliminar este deporte?")) return;
    try {
      const res = await fetch(`/api/deportes/${id}`, { method: "DELETE" });
      if (res.ok) {
        await loadDeportes();
      }
    } catch (error) {
      console.error("Error deleting deporte:", error);
    }
  }

  function startEdit(deporte: Deporte) {
    setEditing(deporte.id);
    setFormData({
      nombre: deporte.nombre,
      descripcion: deporte.descripcion || "",
      icono: deporte.icono || ""
    });
  }

  function cancelEdit() {
    setEditing(null);
    setCreating(false);
    setFormData({ nombre: "", descripcion: "", icono: "" });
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
              <CardTitle className="text-white">Deportes</CardTitle>
              <CardDescription>Administrá los deportes disponibles</CardDescription>
            </div>
            <Button onClick={() => setCreating(true)} disabled={creating}>
              <Plus className="h-4 w-4 mr-2" />
              Nuevo Deporte
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {creating && (
            <Card className="bg-slate-900 border-slate-600 mb-4">
              <CardHeader>
                <CardTitle className="text-white text-lg">Crear Deporte</CardTitle>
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
                  <Label htmlFor="descripcion" className="text-white">Descripción</Label>
                  <Input
                    id="descripcion"
                    value={formData.descripcion}
                    onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                    className="bg-slate-800 border-slate-700 text-white"
                  />
                </div>
                <div>
                  <Label htmlFor="icono" className="text-white">Icono (lucide-react)</Label>
                  <Input
                    id="icono"
                    value={formData.icono}
                    onChange={(e) => setFormData({ ...formData, icono: e.target.value })}
                    className="bg-slate-800 border-slate-700 text-white"
                    placeholder="Trophy, Play, etc."
                  />
                </div>
                <div className="flex gap-2">
                  <Button onClick={handleCreate}>
                    <Save className="h-4 w-4 mr-2" />
                    Guardar
                  </Button>
                  <Button variant="outline" onClick={cancelEdit}>
                    <X className="h-4 w-4 mr-2" />
                    Cancelar
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          <div className="space-y-3">
            {deportes?.map((deporte) => (
              <Card key={deporte.id} className="bg-slate-900 border-slate-600">
                {editing === deporte.id ? (
                  <CardContent className="pt-6 space-y-4">
                    <div>
                      <Label htmlFor={`edit-nombre-${deporte.id}`} className="text-white">Nombre</Label>
                      <Input
                        id={`edit-nombre-${deporte.id}`}
                        value={formData.nombre}
                        onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                        className="bg-slate-800 border-slate-700 text-white"
                      />
                    </div>
                    <div>
                      <Label htmlFor={`edit-descripcion-${deporte.id}`} className="text-white">Descripción</Label>
                      <Input
                        id={`edit-descripcion-${deporte.id}`}
                        value={formData.descripcion}
                        onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                        className="bg-slate-800 border-slate-700 text-white"
                      />
                    </div>
                    <div>
                      <Label htmlFor={`edit-icono-${deporte.id}`} className="text-white">Icono</Label>
                      <Input
                        id={`edit-icono-${deporte.id}`}
                        value={formData.icono}
                        onChange={(e) => setFormData({ ...formData, icono: e.target.value })}
                        className="bg-slate-800 border-slate-700 text-white"
                      />
                    </div>
                    <div className="flex gap-2">
                      <Button onClick={() => handleUpdate(deporte.id)} size="sm">
                        <Save className="h-4 w-4 mr-2" />
                        Guardar
                      </Button>
                      <Button variant="outline" size="sm" onClick={cancelEdit}>
                        <X className="h-4 w-4 mr-2" />
                        Cancelar
                      </Button>
                    </div>
                  </CardContent>
                ) : (
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-lg font-semibold text-white">{deporte.nombre}</h3>
                        {deporte.descripcion && (
                          <p className="text-sm text-slate-400">{deporte.descripcion}</p>
                        )}
                        <div className="flex gap-2 mt-2">
                          <Badge variant="secondary">
                            {deporte._count?.equipos || 0} equipos
                          </Badge>
                          <Badge variant="secondary">
                            {deporte._count?.partidos || 0} partidos
                          </Badge>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => startEdit(deporte)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleDelete(deporte.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                )}
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
