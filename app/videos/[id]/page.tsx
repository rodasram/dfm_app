import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Trophy, ArrowLeft, Calendar, Eye } from "lucide-react";
import { prisma } from "@/lib/db";
import { getFileUrl } from "@/lib/s3";

export const dynamic = "force-dynamic";

async function getPartido(id: string) {
  const partido = await prisma.partido.findUnique({
    where: { id },
    include: {
      deporte: true,
      equipoLocal: true,
      equipoVisitante: true
    }
  });

  if (!partido) return null;

  let videoUrl = null;
  if (partido.videoUrl) {
    videoUrl = await getFileUrl(partido.videoUrl, partido.videoPublic);
  }

  return {
    ...partido,
    videoUrl
  };
}

export default async function VideoPlayerPage({ params }: { params: { id: string } }) {
  const partido = await getPartido(params.id);

  if (!partido) {
    notFound();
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
            <Link href="/videos">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Volver a Videos
            </Link>
          </Button>
        </div>
      </header>

      {/* Content */}
      <section className="max-w-5xl mx-auto px-4 py-8">
        {/* Video Player */}
        <Card className="bg-slate-800/50 border-slate-700 mb-6">
          <div className="relative aspect-video bg-black">
            {partido.videoUrl ? (
              <video
                controls
                className="w-full h-full"
                src={partido.videoUrl}
              >
                Tu navegador no soporta el elemento de video.
              </video>
            ) : (
              <div className="flex items-center justify-center h-full text-slate-500">
                <p>Video no disponible</p>
              </div>
            )}
          </div>
        </Card>

        {/* Match Info */}
        <Card className="bg-slate-800/50 border-slate-700">
          <CardHeader>
            <div className="flex items-center gap-2 mb-2">
              <Badge>{partido.deporte?.nombre || ""}</Badge>
              <Badge variant="outline" className="flex items-center gap-1">
                <Eye className="h-3 w-3" />
                {partido.vistas} vistas
              </Badge>
            </div>
            <CardTitle className="text-2xl text-white">
              {partido.equipoLocal?.nombre || ""} vs {partido.equipoVisitante?.nombre || ""}
            </CardTitle>
            <CardDescription className="text-lg">{partido.titulo}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4 text-slate-400">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                <span>
                  {new Date(partido.fecha).toLocaleDateString("es-AR", {
                    day: "numeric",
                    month: "long",
                    year: "numeric"
                  })}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
