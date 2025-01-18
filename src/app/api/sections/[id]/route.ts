import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

interface Params {
  id: string; // Динамический параметр [id]
}

export async function GET(
  request: Request,
  { params }: { params: Promise<Params> }
) {
  try {
    const { id } = await params;

    // Проверяем, что id является числом
    if (isNaN(Number(id))) {
      return NextResponse.json(
        { message: "Некорректный ID секции" },
        { status: 400 }
      );
    }

    // Получаем секцию по её id
    const section = await prisma.section.findUnique({
      where: {
        id: Number(id), // Фильтруем по id секции
      },
      include: {
        blocks: {
          include: {
            topics: {
              include: {
                texts: true, // Включаем тексты
                charts: true, // Включаем графики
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

    // Возвращаем секцию с её блоками и топиками
    return NextResponse.json(section, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { message: "Ошибка сервера" },
      { status: 500 }
    );
  }
}