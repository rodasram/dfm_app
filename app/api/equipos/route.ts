import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { uploadFile } from "@/lib/s3";

export const dynamic = "force-dynamic";

// GET - List all teams
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const deporteId = searchParams.get("deporteId");

    const where = deporteId ? { deporteId } : {};

    const equipos = await prisma.equipo.findMany({
      where,
      include: {
        deporte: true,
        _count: {
          select: {
            partidosLocal: true,
            partidosVisitante: true
          }
        }
      },
      orderBy: { nombre: "asc" }
    });

    return NextResponse.json(equipos);
  } catch (error) {
    console.error("Error fetching equipos:", error);
    return NextResponse.json(
      { error: "Error al obtener equipos" },
      { status: 500 }
    );
  }
}

// POST - Create new team
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const formData = await req.formData();
    const nombre = formData.get("nombre") as string;
    const deporteId = formData.get("deporteId") as string;
    const logo = formData.get("logo") as File | null;

    if (!nombre || !deporteId) {
      return NextResponse.json(
        { error: "Nombre y deporte son requeridos" },
        { status: 400 }
      );
    }

    let logoUrl = null;
    if (logo && logo.size > 0) {
      const buffer = Buffer.from(await logo.arrayBuffer());
      logoUrl = await uploadFile(buffer, logo.name, true, logo.type);
    }

    const equipo = await prisma.equipo.create({
      data: {
        nombre,
        deporteId,
        logoUrl
      },
      include: {
        deporte: true
      }
    });

    return NextResponse.json(equipo, { status: 201 });
  } catch (error) {
    console.error("Error creating equipo:", error);
    return NextResponse.json(
      { error: "Error al crear equipo" },
      { status: 500 }
    );
  }
}
