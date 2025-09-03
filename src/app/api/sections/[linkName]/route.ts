import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

interface Params {
  linkName: string;
}

export async function GET(
  request: Request,
  { params }: { params: Promise<Params> }
) {
  try {
    const { linkName } = await params;

    const section = await prisma.section.findUnique({
      where: {
        linkName: linkName,
      },
      include: {
        blocks: {
          include: {
            topics: {
              include: {
                texts: true,
                charts: true,
              },
            },
          },
        },
      },
    });

    if (!section) {
      return NextResponse.json(
        { message: "Секция не найдена" },
        { status: 404 }
      );
    }

    return NextResponse.json(section, { status: 200 });
  } catch (error) {
    console.error("Ошибка при получении секции:", error);
    return NextResponse.json({ message: "Ошибка сервера" }, { status: 500 });
  }
}
