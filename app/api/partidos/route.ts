import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { uploadFile } from "@/lib/s3";

export const dynamic = "force-dynamic";

// GET - List all matches
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const deporteId = searchParams.get("deporteId");
    const limit = searchParams.get("limit");

    const where: any = { activo: true };
    if (deporteId) {
      where.deporteId = deporteId;
    }

    const partidos = await prisma.partido.findMany({
      where,
      include: {
        deporte: true,
        equipoLocal: true,
        equipoVisitante: true
      },
      orderBy: { fecha: "desc" },
      take: limit ? parseInt(limit) : undefined
    });

    return NextResponse.json(partidos);
  } catch (error) {
    console.error("Error fetching partidos:", error);
    return NextResponse.json(
      { error: "Error al obtener partidos" },
      { status: 500 }
    );
  }
}

// POST - Create new match
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const formData = await req.formData();
    const titulo = formData.get("titulo") as string;
    const deporteId = formData.get("deporteId") as string;
    const equipoLocalId = formData.get("equipoLocalId") as string;
    const equipoVisitanteId = formData.get("equipoVisitanteId") as string;
    const fecha = formData.get("fecha") as string;
    const video = formData.get("video") as File | null;
    const thumbnail = formData.get("thumbnail") as File | null;

    if (!titulo || !deporteId || !equipoLocalId || !equipoVisitanteId || !fecha) {
      return NextResponse.json(
        { error: "Todos los campos son requeridos" },
        { status: 400 }
      );
    }

    let videoUrl = null;
    let thumbnailUrl = null;

    if (video && video.size > 0) {
      const buffer = Buffer.from(await video.arrayBuffer());
      videoUrl = await uploadFile(buffer, video.name, true, video.type);
    }

    if (thumbnail && thumbnail.size > 0) {
      const buffer = Buffer.from(await thumbnail.arrayBuffer());
      thumbnailUrl = await uploadFile(buffer, thumbnail.name, true, thumbnail.type);
    }

    const partido = await prisma.partido.create({
      data: {
        titulo,
        deporteId,
        equipoLocalId,
        equipoVisitanteId,
        fecha: new Date(fecha),
        videoUrl,
        videoPublic: true,
        thumbnailUrl
      },
      include: {
        deporte: true,
        equipoLocal: true,
        equipoVisitante: true
      }
    });

    return NextResponse.json(partido, { status: 201 });
  } catch (error) {
    console.error("Error creating partido:", error);
    return NextResponse.json(
      { error: "Error al crear partido" },
      { status: 500 }
    );
  }
}
