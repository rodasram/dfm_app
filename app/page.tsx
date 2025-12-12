import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PlayCircle, Video, Trophy, Users } from "lucide-react";
import { prisma } from "@/lib/db";
import { getFileUrl } from "@/lib/s3";
import Image from "next/image";

export const dynamic = "force-dynamic";

async function getRecentMatches() {
  const partidos = await prisma.partido.findMany({
    where: { activo: true, videoUrl: { not: null } },
    include: {
      deporte: true,
      equipoLocal: true,
      equipoVisitante: true
    },
    orderBy: { fecha: "desc" },
    take: 6
  });

  // Get video URLs
  const partidosWithUrls = await Promise.all(
    partidos.map(async (partido) => {
      let videoUrl = null;
      let thumbnailUrl = null;

      if (partido.videoUrl) {
        videoUrl = await getFileUrl(partido.videoUrl, partido.videoPublic);
      }
      if (partido.thumbnailUrl) {
        thumbnailUrl = await getFileUrl(partido.thumbnailUrl, true);
      }

      return {
        ...partido,
        videoUrl,
        thumbnailUrl
      };
    })
  );

  return partidosWithUrls;
}

async function getOverlayConfig() {
  return await prisma.configuracionOverlay.findFirst({
    include: {
      partidoActivo: {
        include: {
          deporte: true,
          equipoLocal: true,
          equipoVisitante: true
        }
      }
    }
  });
}

export default async function HomePage() {
  const recentMatches = await getRecentMatches();
  const overlayConfig = await getOverlayConfig();
  const hasLiveMatch = !!overlayConfig;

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
          <nav className="flex items-center gap-4">
            <Button variant="ghost" size="sm" asChild>
              <Link href="/videos">Videos</Link>
            </Button>
            <Button variant="outline" size="sm" asChild>
              <Link href="/admin">Admin</Link>
            </Button>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-6xl mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
            Transmisiones Deportivas <span className="text-green-400">en Vivo</span>
          </h2>
          <p className="text-lg text-slate-300 max-w-2xl mx-auto">
            Rugby, Hockey, Handball y Voley desde el fin del mundo
          </p>
        </div>

        {/* Live Match */}
        {hasLiveMatch && overlayConfig?.partidoActivo && (
          <Card className="bg-gradient-to-br from-green-900/30 to-blue-900/30 border-green-500/50 mb-12">
            <CardHeader>
              <div className="flex items-center gap-2 mb-2">
                <div className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                </div>
                <Badge className="bg-red-600 text-white">EN VIVO</Badge>
                <Badge variant="outline">{overlayConfig.partidoActivo.deporte?.nombre || ""}</Badge>
              </div>
              <CardTitle className="text-3xl text-white">
                {overlayConfig.partidoActivo.equipoLocal?.nombre || ""} vs {overlayConfig.partidoActivo.equipoVisitante?.nombre || ""}
              </CardTitle>
              <CardDescription className="text-slate-300">
                {overlayConfig.partidoActivo.titulo}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex gap-4">
                <Button size="lg" asChild>
                  <Link href="/overlay" target="_blank">
                    <PlayCircle className="mr-2" />
                    Ver Transmisión
                  </Link>
                </Button>
                <Button size="lg" variant="outline" asChild>
                  <Link href="/admin/overlay">
                    Control de Overlay
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <Card className="bg-slate-800/50 border-slate-700">
            <CardHeader>
              <PlayCircle className="h-12 w-12 text-green-400 mb-2" />
              <CardTitle className="text-white">Transmisiones en Vivo</CardTitle>
              <CardDescription>Seguí tus deportes favoritos en tiempo real</CardDescription>
            </CardHeader>
          </Card>

          <Card className="bg-slate-800/50 border-slate-700">
            <CardHeader>
              <Video className="h-12 w-12 text-blue-400 mb-2" />
              <CardTitle className="text-white">Galería de Videos</CardTitle>
              <CardDescription>Revisá partidos anteriores cuando quieras</CardDescription>
            </CardHeader>
          </Card>

          <Card className="bg-slate-800/50 border-slate-700">
            <CardHeader>
              <Users className="h-12 w-12 text-purple-400 mb-2" />
              <CardTitle className="text-white">Múltiples Deportes</CardTitle>
              <CardDescription>Rugby, Hockey, Handball y Voley</CardDescription>
            </CardHeader>
          </Card>
        </div>

        {/* Recent Matches */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-2xl font-bold text-white">Partidos Recientes</h3>
            <Button variant="outline" asChild>
              <Link href="/videos">Ver todos</Link>
            </Button>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recentMatches?.map((partido) => (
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
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800 mt-12">
        <div className="max-w-6xl mx-auto px-4 py-6 text-center text-slate-400 text-sm">
          <p>© 2025 DFM - Deportes del Fin del Mundo. Todos los derechos reservados.</p>
        </div>
      </footer>
    </div>
  );
}
