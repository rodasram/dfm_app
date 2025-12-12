import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";

export const dynamic = "force-dynamic";

// POST - Control timer
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const body = await req.json();
    const { action, tiempoMinutos, tiempoSegundos } = body;

    const config = await prisma.configuracionOverlay.findFirst();
    if (!config) {
      return NextResponse.json(
        { error: "No hay configuración activa" },
        { status: 404 }
      );
    }

    let updateData: any = {};

    switch (action) {
      case "start":
        updateData = {
          cronometroCorriendo: true,
          cronometroInicio: new Date()
        };
        break;
      case "pause":
        updateData = {
          cronometroCorriendo: false,
          cronometroInicio: null
        };
        break;
      case "reset":
        updateData = {
          cronometroCorriendo: false,
          cronometroInicio: null,
          tiempoMinutos: tiempoMinutos ?? 0,
          tiempoSegundos: tiempoSegundos ?? 0
        };
        break;
      case "set":
        updateData = {
          tiempoMinutos: tiempoMinutos ?? config.tiempoMinutos,
          tiempoSegundos: tiempoSegundos ?? config.tiempoSegundos
        };
        break;
      default:
        return NextResponse.json(
          { error: "Acción inválida" },
          { status: 400 }
        );
    }

    const updated = await prisma.configuracionOverlay.update({
      where: { id: config.id },
      data: updateData,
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
    console.error("Error controlling timer:", error);
    return NextResponse.json(
      { error: "Error al controlar cronómetro" },
      { status: 500 }
    );
  }
}
