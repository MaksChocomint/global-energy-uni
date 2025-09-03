import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

interface Params {
  id: string;
}

export async function GET(
  request: Request,
  { params }: { params: Promise<Params> }
) {
  try {
    const resolvedParams = await params;
    const { id } = resolvedParams;

    if (isNaN(Number(id))) {
      return NextResponse.json(
        { message: "Некорректный ID блока" },
        { status: 400 }
      );
    }

    const block = await prisma.block.findUnique({
      where: {
        id: Number(id),
      },
      include: {
        topics: {
          include: {
            texts: true,
            charts: true,
          },
        },
      },
    });

    if (!block) {
      return NextResponse.json({ message: "Блок не найден" }, { status: 404 });
    }

    const totalTopics = await prisma.topic.count({
      where: {
        blockId: Number(id),
      },
    });

    return NextResponse.json({
      ...block,
      totalTopics,
    });
  } catch (error) {
    return NextResponse.json({ message: "Ошибка сервера" }, { status: 500 });
  }
}
