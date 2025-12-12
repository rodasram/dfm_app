import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";

export const dynamic = "force-dynamic";

// GET - List all sports
export async function GET() {
  try {
    const deportes = await prisma.deporte.findMany({
      orderBy: { nombre: "asc" },
      include: {
        _count: {
          select: { equipos: true, partidos: true }
        }
      }
    });
    return NextResponse.json(deportes);
  } catch (error) {
    console.error("Error fetching deportes:", error);
    return NextResponse.json(
      { error: "Error al obtener deportes" },
      { status: 500 }
    );
  }
}

// POST - Create new sport
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const body = await req.json();
    const { nombre, descripcion, icono } = body;

    if (!nombre) {
      return NextResponse.json(
        { error: "El nombre es requerido" },
        { status: 400 }
      );
    }

    const deporte = await prisma.deporte.create({
      data: { nombre, descripcion, icono }
    });

    return NextResponse.json(deporte, { status: 201 });
  } catch (error) {
    console.error("Error creating deporte:", error);
    return NextResponse.json(
      { error: "Error al crear deporte" },
      { status: 500 }
    );
  }
}
