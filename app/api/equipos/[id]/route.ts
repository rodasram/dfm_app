import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { uploadFile, deleteFile } from "@/lib/s3";

export const dynamic = "force-dynamic";

// GET - Get single team
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const equipo = await prisma.equipo.findUnique({
      where: { id: params.id },
      include: {
        deporte: true,
        partidosLocal: {
          include: { equipoVisitante: true, deporte: true },
          orderBy: { fecha: "desc" }
        },
        partidosVisitante: {
          include: { equipoLocal: true, deporte: true },
          orderBy: { fecha: "desc" }
        }
      }
    });

    if (!equipo) {
      return NextResponse.json(
        { error: "Equipo no encontrado" },
        { status: 404 }
      );
    }

    return NextResponse.json(equipo);
  } catch (error) {
    console.error("Error fetching equipo:", error);
    return NextResponse.json(
      { error: "Error al obtener equipo" },
      { status: 500 }
    );
  }
}

// PUT - Update team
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
    const nombre = formData.get("nombre") as string;
    const deporteId = formData.get("deporteId") as string;
    const logo = formData.get("logo") as File | null;
    const deleteLogo = formData.get("deleteLogo") === "true";

    const existingEquipo = await prisma.equipo.findUnique({
      where: { id: params.id }
    });

    if (!existingEquipo) {
      return NextResponse.json(
        { error: "Equipo no encontrado" },
        { status: 404 }
      );
    }

    let logoUrl = existingEquipo.logoUrl;

    // Delete old logo if requested
    if (deleteLogo && logoUrl) {
      await deleteFile(logoUrl);
      logoUrl = null;
    }

    // Upload new logo
    if (logo && logo.size > 0) {
      if (logoUrl) {
        await deleteFile(logoUrl);
      }
      const buffer = Buffer.from(await logo.arrayBuffer());
      logoUrl = await uploadFile(buffer, logo.name, true, logo.type);
    }

    const equipo = await prisma.equipo.update({
      where: { id: params.id },
      data: {
        nombre,
        deporteId,
        logoUrl
      },
      include: {
        deporte: true
      }
    });

    return NextResponse.json(equipo);
  } catch (error) {
    console.error("Error updating equipo:", error);
    return NextResponse.json(
      { error: "Error al actualizar equipo" },
      { status: 500 }
    );
  }
}

// DELETE - Delete team
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const equipo = await prisma.equipo.findUnique({
      where: { id: params.id }
    });

    if (!equipo) {
      return NextResponse.json(
        { error: "Equipo no encontrado" },
        { status: 404 }
      );
    }

    // Delete logo from S3
    if (equipo.logoUrl) {
      await deleteFile(equipo.logoUrl);
    }

    await prisma.equipo.delete({
      where: { id: params.id }
    });

    return NextResponse.json({ message: "Equipo eliminado" });
  } catch (error) {
    console.error("Error deleting equipo:", error);
    return NextResponse.json(
      { error: "Error al eliminar equipo" },
      { status: 500 }
    );
  }
}
