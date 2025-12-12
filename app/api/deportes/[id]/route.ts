import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";

export const dynamic = "force-dynamic";

// GET - Get single sport
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const deporte = await prisma.deporte.findUnique({
      where: { id: params.id },
      include: {
        equipos: true,
        partidos: {
          include: {
            equipoLocal: true,
            equipoVisitante: true
          },
          orderBy: { fecha: "desc" }
        }
      }
    });

    if (!deporte) {
      return NextResponse.json(
        { error: "Deporte no encontrado" },
        { status: 404 }
      );
    }

    return NextResponse.json(deporte);
  } catch (error) {
    console.error("Error fetching deporte:", error);
    return NextResponse.json(
      { error: "Error al obtener deporte" },
      { status: 500 }
    );
  }
}

// PUT - Update sport
export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const body = await req.json();
    const { nombre, descripcion, icono } = body;

    const deporte = await prisma.deporte.update({
      where: { id: params.id },
      data: { nombre, descripcion, icono }
    });

    return NextResponse.json(deporte);
  } catch (error) {
    console.error("Error updating deporte:", error);
    return NextResponse.json(
      { error: "Error al actualizar deporte" },
      { status: 500 }
    );
  }
}

// DELETE - Delete sport
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    await prisma.deporte.delete({
      where: { id: params.id }
    });

    return NextResponse.json({ message: "Deporte eliminado" });
  } catch (error) {
    console.error("Error deleting deporte:", error);
    return NextResponse.json(
      { error: "Error al eliminar deporte" },
      { status: 500 }
    );
  }
}
