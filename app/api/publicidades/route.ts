import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth-options";
import { uploadFile } from "@/lib/s3";

export const dynamic = "force-dynamic";

// GET - List all ads
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const activoOnly = searchParams.get("activo") === "true";

    const where = activoOnly ? { activo: true } : {};

    const publicidades = await prisma.publicidad.findMany({
      where,
      orderBy: [{ orden: "asc" }, { createdAt: "desc" }]
    });

    return NextResponse.json(publicidades);
  } catch (error) {
    console.error("Error fetching publicidades:", error);
    return NextResponse.json(
      { error: "Error al obtener publicidades" },
      { status: 500 }
    );
  }
}

// POST - Create new ad
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const formData = await req.formData();
    const nombreSponsor = formData.get("nombreSponsor") as string;
    const archivo = formData.get("archivo") as File;
    const tipo = formData.get("tipo") as string;
    const duracion = formData.get("duracion") as string;
    const orden = formData.get("orden") as string;

    if (!nombreSponsor || !archivo || !tipo) {
      return NextResponse.json(
        { error: "Nombre de sponsor, archivo y tipo son requeridos" },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await archivo.arrayBuffer());
    const archivoUrl = await uploadFile(buffer, archivo.name, true, archivo.type);

    const publicidad = await prisma.publicidad.create({
      data: {
        nombreSponsor,
        archivoUrl,
        archivoPublic: true,
        tipo,
        duracion: duracion ? parseInt(duracion) : 15,
        orden: orden ? parseInt(orden) : 0
      }
    });

    return NextResponse.json(publicidad, { status: 201 });
  } catch (error) {
    console.error("Error creating publicidad:", error);
    return NextResponse.json(
      { error: "Error al crear publicidad" },
      { status: 500 }
    );
  }
}
