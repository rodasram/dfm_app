import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";

export const dynamic = "force-dynamic";

// POST - Update score
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const body = await req.json();
    const { puntosLocal, puntosVisitante } = body;

    const config = await prisma.configuracionOverlay.findFirst();
    if (!config) {
      return NextResponse.json(
        { error: "No hay configuración activa" },
        { status: 404 }
      );
    }

    const updated = await prisma.configuracionOverlay.update({
      where: { id: config.id },
      data: {
        puntosLocal: puntosLocal ?? config.puntosLocal,
        puntosVisitante: puntosVisitante ?? config.puntosVisitante
      },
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

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Error updating score:", error);
    return NextResponse.json(
      { error: "Error al actualizar marcador" },
      { status: 500 }
    );
  }
}
