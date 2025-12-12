"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Plus, Trash2, Save, X, Eye, EyeOff } from "lucide-react";

interface Publicidad {
  id: string;
  nombreSponsor: string;
  tipo: string;
  duracion: number;
  activo: boolean;
  orden: number;
}

export default function PublicidadesTab() {
  const [publicidades, setPublicidades] = useState<Publicidad[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [formData, setFormData] = useState({
    nombreSponsor: "",
    tipo: "imagen",
    duracion: "15",
    orden: "0",
    archivo: null as File | null
  });

  useEffect(() => {
    loadPublicidades();
  }, []);

  async function loadPublicidades() {
    try {
      const res = await fetch("/api/publicidades");
      const data = await res.json();
      setPublicidades(data || []);
    } catch (error) {
      console.error("Error loading publicidades:", error);
    } finally {
      setLoading(false);
    }
  }

  async function handleCreate() {
    try {
      const formDataToSend = new FormData();
      formDataToSend.append("nombreSponsor", formData.nombreSponsor);
      formDataToSend.append("tipo", formData.tipo);
      formDataToSend.append("duracion", formData.duracion);
      formDataToSend.append("orden", formData.orden);
      if (formData.archivo) {
        formDataToSend.append("archivo", formData.archivo);
      }

      const res = await fetch("/api/publicidades", {
        method: "POST",
        body: formDataToSend
      });
      if (res.ok) {
        setFormData({ nombreSponsor: "", tipo: "imagen", duracion: "15", orden: "0", archivo: null });
        setCreating(false);
        await loadPublicidades();
      }
    } catch (error) {
      console.error("Error creating publicidad:", error);
    }
  }

  async function handleToggleActive(id: string, activo: boolean) {
    try {
      const formDataToSend = new FormData();
      formDataToSend.append("activo", (!activo).toString());
      
      const res = await fetch(`/api/publicidades/${id}`, {
        method: "PUT",
        body: formDataToSend
      });
      if (res.ok) {
        await loadPublicidades();
      }
    } catch (error) {
      console.error("Error toggling publicidad:", error);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("¿Estás seguro de eliminar esta publicidad?")) return;
    try {
      const res = await fetch(`/api/publicidades/${id}`, { method: "DELETE" });
      if (res.ok) {
        await loadPublicidades();
      }
    } catch (error) {
      console.error("Error deleting publicidad:", error);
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
              <CardTitle className="text-white">Publicidades</CardTitle>
              <CardDescription>Administrá las publicidades del overlay</CardDescription>
            </div>
            <Button onClick={() => setCreating(true)} disabled={creating}>
              <Plus className="h-4 w-4 mr-2" />
              Nueva Publicidad
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {creating && (
            <Card className="bg-slate-900 border-slate-600 mb-4">
              <CardHeader>
                <CardTitle className="text-white text-lg">Crear Publicidad</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="nombreSponsor" className="text-white">Nombre del Sponsor</Label>
                  <Input
                    id="nombreSponsor"
                    value={formData.nombreSponsor}
                    onChange={(e) => setFormData({ ...formData, nombreSponsor: e.target.value })}
                    className="bg-slate-800 border-slate-700 text-white"
                  />
                </div>
                <div>
                  <Label htmlFor="tipo" className="text-white">Tipo</Label>
                  <Select
                    value={formData.tipo}
                    onValueChange={(value) => setFormData({ ...formData, tipo: value })}
                  >
                    <SelectTrigger className="bg-slate-800 border-slate-700 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="imagen">Imagen</SelectItem>
                      <SelectItem value="video">Video</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="duracion" className="text-white">Duración (segundos)</Label>
                  <Input
                    id="duracion"
                    type="number"
                    value={formData.duracion}
                    onChange={(e) => setFormData({ ...formData, duracion: e.target.value })}
                    className="bg-slate-800 border-slate-700 text-white"
                  />
                </div>
                <div>
                  <Label htmlFor="orden" className="text-white">Orden</Label>
                  <Input
                    id="orden"
                    type="number"
                    value={formData.orden}
                    onChange={(e) => setFormData({ ...formData, orden: e.target.value })}
                    className="bg-slate-800 border-slate-700 text-white"
                  />
                </div>
                <div>
                  <Label htmlFor="archivo" className="text-white">Archivo</Label>
                  <Input
                    id="archivo"
                    type="file"
                    accept={formData.tipo === "imagen" ? "image/*" : "video/*"}
                    onChange={(e) => setFormData({ ...formData, archivo: e.target.files?.[0] || null })}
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
            {publicidades?.map((publicidad) => (
              <Card key={publicidad.id} className="bg-slate-900 border-slate-600">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-semibold text-white">{publicidad.nombreSponsor}</h3>
                      <div className="flex gap-2 mt-2">
                        <Badge variant={publicidad.activo ? "default" : "secondary"}>
                          {publicidad.activo ? "Activo" : "Inactivo"}
                        </Badge>
                        <Badge variant="outline">{publicidad.tipo}</Badge>
                        <Badge variant="outline">{publicidad.duracion}s</Badge>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleToggleActive(publicidad.id, publicidad.activo)}
                      >
                        {publicidad.activo ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDelete(publicidad.id)}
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
