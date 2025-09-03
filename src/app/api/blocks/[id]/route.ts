import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

interface Params {
  id: string; // Динамический параметр [id]
}

export async function GET(
  request: Request,
  { params }: { params: Promise<Params> } // Обернули params в Promise
) {
  try {
    // Разрешаем Promise и получаем params
    const resolvedParams = await params;
    const { id } = resolvedParams;

    // Проверяем, что id является числом
    if (isNaN(Number(id))) {
      return NextResponse.json(
        { message: "Некорректный ID блока" },
        { status: 400 }
      );
    }

    // Fetch the specific block with all topics, texts, and charts
    const block = await prisma.block.findUnique({
      where: {
        id: Number(id), // Фильтруем по id блока
      },
      include: {
        topics: {
          include: {
            texts: true,
            charts: true, // Включаем тексты и графики
          },
        },
      },
    });

    if (!block) {
      return NextResponse.json(
        { message: "Блок не найден" },
        { status: 404 }
      );
    }

    // Получаем общее количество топиков
    const totalTopics = await prisma.topic.count({
      where: {
        blockId: Number(id),
      },
    });

    // Возвращаем блок со всеми топиками и общим количеством топиков
    return NextResponse.json({
      ...block,
      totalTopics,
    });
  } catch (error) {
    return NextResponse.json(
      { message: "Ошибка сервера" },
      { status: 500 }
    );
  }
}