import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { uploadFile, deleteFile } from "@/lib/s3";

export const dynamic = "force-dynamic";

// GET - Get single match
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const partido = await prisma.partido.findUnique({
      where: { id: params.id },
      include: {
        deporte: true,
        equipoLocal: true,
        equipoVisitante: true
      }
    });

    if (!partido) {
      return NextResponse.json(
        { error: "Partido no encontrado" },
        { status: 404 }
      );
    }

    // Increment views
    await prisma.partido.update({
      where: { id: params.id },
      data: { vistas: { increment: 1 } }
    });

    return NextResponse.json(partido);
  } catch (error) {
    console.error("Error fetching partido:", error);
    return NextResponse.json(
      { error: "Error al obtener partido" },
      { status: 500 }
    );
  }
}

// PUT - Update match
export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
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
    const activo = formData.get("activo") === "true";

    const existingPartido = await prisma.partido.findUnique({
      where: { id: params.id }
    });

    if (!existingPartido) {
      return NextResponse.json(
        { error: "Partido no encontrado" },
        { status: 404 }
      );
    }

    let videoUrl = existingPartido.videoUrl;
    let thumbnailUrl = existingPartido.thumbnailUrl;

    // Upload new video
    if (video && video.size > 0) {
      if (videoUrl) {
        await deleteFile(videoUrl);
      }
      const buffer = Buffer.from(await video.arrayBuffer());
      videoUrl = await uploadFile(buffer, video.name, true, video.type);
    }

    // Upload new thumbnail
    if (thumbnail && thumbnail.size > 0) {
      if (thumbnailUrl) {
        await deleteFile(thumbnailUrl);
      }
      const buffer = Buffer.from(await thumbnail.arrayBuffer());
      thumbnailUrl = await uploadFile(buffer, thumbnail.name, true, thumbnail.type);
    }

    const partido = await prisma.partido.update({
      where: { id: params.id },
      data: {
        titulo,
        deporteId,
        equipoLocalId,
        equipoVisitanteId,
        fecha: new Date(fecha),
        videoUrl,
        thumbnailUrl,
        activo
      },
      include: {
        deporte: true,
        equipoLocal: true,
        equipoVisitante: true
      }
    });

    return NextResponse.json(partido);
  } catch (error) {
    console.error("Error updating partido:", error);
    return NextResponse.json(
      { error: "Error al actualizar partido" },
      { status: 500 }
    );
  }
}

// DELETE - Delete match
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const partido = await prisma.partido.findUnique({
      where: { id: params.id }
    });

    if (!partido) {
      return NextResponse.json(
        { error: "Partido no encontrado" },
        { status: 404 }
      );
    }

    // Delete files from S3
    if (partido.videoUrl) {
      await deleteFile(partido.videoUrl);
    }
    if (partido.thumbnailUrl) {
      await deleteFile(partido.thumbnailUrl);
    }

    await prisma.partido.delete({
      where: { id: params.id }
    });

    return NextResponse.json({ message: "Partido eliminado" });
  } catch (error) {
    console.error("Error deleting partido:", error);
    return NextResponse.json(
      { error: "Error al eliminar partido" },
      { status: 500 }
    );
  }
}
