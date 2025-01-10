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
    const page = parseInt(searchParams.get("page") || "1", 10);
    const limit = parseInt(searchParams.get("limit") || "3", 10);
    const offset = (page - 1) * limit;

    // Fetch the specific block with topics, texts, and charts
    const block = await prisma.block.findUnique({
      where: {
        id: Number(id), // Фильтруем по id блока
      },
      include: {
        topics: {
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

    return NextResponse.json(block);
  } catch (error) {
    return NextResponse.json(
      { message: "Ошибка сервера" },
      { status: 500 }
    );
  }
}