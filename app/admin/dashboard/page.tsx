"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Trophy, LogOut } from "lucide-react";
import { signOut } from "next-auth/react";
import Link from "next/link";
import DeportesTab from "@/components/admin/deportes-tab";
import EquiposTab from "@/components/admin/equipos-tab";
import PartidosTab from "@/components/admin/partidos-tab";
import PublicidadesTab from "@/components/admin/publicidades-tab";

export default function AdminDashboard() {
  const { data: session, status } = useSession() || {};
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted && status === "unauthenticated") {
      router.replace("/admin/login");
    }
  }, [status, router, mounted]);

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
      {/* Header */}
      <header className="sticky top-0 z-50 backdrop-blur-md bg-slate-900/80 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <Trophy className="h-8 w-8 text-green-400" />
            <div>
              <h1 className="text-xl font-bold text-white">DFM Admin</h1>
              <p className="text-xs text-slate-400">Panel Administrativo</p>
            </div>
          </Link>
          <div className="flex items-center gap-4">
            <Button variant="outline" size="sm" asChild>
              <Link href="/admin/overlay">Control de Overlay</Link>
            </Button>
            <Button variant="outline" size="sm" asChild>
              <Link href="/">Ver Sitio Público</Link>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => signOut({ callbackUrl: "/" })}
            >
              <LogOut className="h-4 w-4 mr-2" />
              Cerrar Sesión
            </Button>
          </div>
        </div>
      </header>

      {/* Content */}
      <section className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-white mb-2">Panel de Gestión</h2>
          <p className="text-slate-400">Administrá deportes, equipos, partidos y publicidades</p>
        </div>

        <Tabs defaultValue="deportes" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 lg:w-auto lg:inline-grid bg-slate-800/50">
            <TabsTrigger value="deportes">Deportes</TabsTrigger>
            <TabsTrigger value="equipos">Equipos</TabsTrigger>
            <TabsTrigger value="partidos">Partidos</TabsTrigger>
            <TabsTrigger value="publicidades">Publicidades</TabsTrigger>
          </TabsList>

          <TabsContent value="deportes">
            <DeportesTab />
          </TabsContent>

          <TabsContent value="equipos">
            <EquiposTab />
          </TabsContent>

          <TabsContent value="partidos">
            <PartidosTab />
          </TabsContent>

          <TabsContent value="publicidades">
            <PublicidadesTab />
          </TabsContent>
        </Tabs>
      </section>
    </div>
  );
}
