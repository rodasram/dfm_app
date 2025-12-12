import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { uploadFile, deleteFile } from "@/lib/s3";

export const dynamic = "force-dynamic";

// GET - Get single ad
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const publicidad = await prisma.publicidad.findUnique({
      where: { id: params.id }
    });

    if (!publicidad) {
      return NextResponse.json(
        { error: "Publicidad no encontrada" },
        { status: 404 }
      );
    }

    return NextResponse.json(publicidad);
  } catch (error) {
    console.error("Error fetching publicidad:", error);
    return NextResponse.json(
      { error: "Error al obtener publicidad" },
      { status: 500 }
    );
  }
}

// PUT - Update ad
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
    const nombreSponsor = formData.get("nombreSponsor") as string;
    const archivo = formData.get("archivo") as File | null;
    const tipo = formData.get("tipo") as string;
    const duracion = formData.get("duracion") as string;
    const orden = formData.get("orden") as string;
    const activo = formData.get("activo") === "true";

    const existingPublicidad = await prisma.publicidad.findUnique({
      where: { id: params.id }
    });

    if (!existingPublicidad) {
      return NextResponse.json(
        { error: "Publicidad no encontrada" },
        { status: 404 }
      );
    }

    let archivoUrl = existingPublicidad.archivoUrl;

    // Upload new file
    if (archivo && archivo.size > 0) {
      if (archivoUrl) {
        await deleteFile(archivoUrl);
      }
      const buffer = Buffer.from(await archivo.arrayBuffer());
      archivoUrl = await uploadFile(buffer, archivo.name, true, archivo.type);
    }

    const publicidad = await prisma.publicidad.update({
      where: { id: params.id },
      data: {
        nombreSponsor,
        archivoUrl,
        tipo,
        duracion: duracion ? parseInt(duracion) : 15,
        orden: orden ? parseInt(orden) : 0,
        activo
      }
    });

    return NextResponse.json(publicidad);
  } catch (error) {
    console.error("Error updating publicidad:", error);
    return NextResponse.json(
      { error: "Error al actualizar publicidad" },
      { status: 500 }
    );
  }
}

// DELETE - Delete ad
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const publicidad = await prisma.publicidad.findUnique({
      where: { id: params.id }
    });

    if (!publicidad) {
      return NextResponse.json(
        { error: "Publicidad no encontrada" },
        { status: 404 }
      );
    }

    // Delete file from S3
    if (publicidad.archivoUrl) {
      await deleteFile(publicidad.archivoUrl);
    }

    await prisma.publicidad.delete({
      where: { id: params.id }
    });

    return NextResponse.json({ message: "Publicidad eliminada" });
  } catch (error) {
    console.error("Error deleting publicidad:", error);
    return NextResponse.json(
      { error: "Error al eliminar publicidad" },
      { status: 500 }
    );
  }
}
