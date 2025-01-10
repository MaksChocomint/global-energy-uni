import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { Block, Topic, Text, Chart } from "@/types/blockTypes";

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

    // Получаем параметры запроса (page и limit)
    const { searchParams } = new URL(request.url);
    const page = searchParams.get("page");
    const limit = searchParams.get("limit");

    // Если page и limit не указаны, возвращаем все топики
    const shouldPaginate = page !== null && limit !== null;

    // Вычисляем offset и limit для пагинации
    const offset = shouldPaginate ? (parseInt(page, 10) - 1) * parseInt(limit, 10) : 0;
    const take = shouldPaginate ? parseInt(limit, 10) : undefined;

    // Fetch the specific block with topics, texts, and charts
    const block = await prisma.block.findUnique({
      where: {
        id: Number(id), // Фильтруем по id блока
      },
      include: {
        topics: {
          skip: shouldPaginate ? offset : undefined, // Пропускаем топики до offset, если пагинация включена
          take, // Ограничиваем количество топиков, если пагинация включена
          include: {
            texts: true,
            charts: true, // Ensure charts are included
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

    // Возвращаем блок с пагинированными топиками и общим количеством топиков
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