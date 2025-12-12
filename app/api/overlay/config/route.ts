import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";

export const dynamic = "force-dynamic";

// GET - Get overlay configuration
export async function GET() {
  try {
    const config = await prisma.configuracionOverlay.findFirst({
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

    return NextResponse.json(config);
  } catch (error) {
    console.error("Error fetching overlay config:", error);
    return NextResponse.json(
      { error: "Error al obtener configuración" },
      { status: 500 }
    );
  }
}

// POST - Create or update overlay configuration
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const body = await req.json();
    const {
      partidoActivoId,
      puntosLocal,
      puntosVisitante,
      tiempoMinutos,
      tiempoSegundos,
      cronometroCorriendo,
      mostrarPublicidad
    } = body;

    // Check if config exists
    const existingConfig = await prisma.configuracionOverlay.findFirst();

    let config;
    if (existingConfig) {
      config = await prisma.configuracionOverlay.update({
        where: { id: existingConfig.id },
        data: {
          partidoActivoId,
          puntosLocal: puntosLocal ?? 0,
          puntosVisitante: puntosVisitante ?? 0,
          tiempoMinutos: tiempoMinutos ?? 0,
          tiempoSegundos: tiempoSegundos ?? 0,
          cronometroCorriendo: cronometroCorriendo ?? false,
          cronometroInicio: cronometroCorriendo ? new Date() : null,
          mostrarPublicidad: mostrarPublicidad ?? true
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
    } else {
      config = await prisma.configuracionOverlay.create({
        data: {
          partidoActivoId,
          puntosLocal: puntosLocal ?? 0,
          puntosVisitante: puntosVisitante ?? 0,
          tiempoMinutos: tiempoMinutos ?? 0,
          tiempoSegundos: tiempoSegundos ?? 0,
          cronometroCorriendo: cronometroCorriendo ?? false,
          cronometroInicio: cronometroCorriendo ? new Date() : null,
          mostrarPublicidad: mostrarPublicidad ?? true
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
    }

    return NextResponse.json(config);
  } catch (error) {
    console.error("Error updating overlay config:", error);
    return NextResponse.json(
      { error: "Error al actualizar configuración" },
      { status: 500 }
    );
  }
}
