import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// Тип для параметров
interface Params {
  linkName: string; // Динамический параметр [linkName]
}

export async function GET(
  request: Request,
  { params }: { params: Promise<Params> } // Параметры не являются Promise
) {
  try {
    const { linkName } = await params; // Получаем linkName из параметров

    // Получаем секцию по её linkName
    const section = await prisma.section.findUnique({
      where: {
        linkName: linkName, // Фильтруем по linkName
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

    // Если секция не найдена, возвращаем 404
    if (!section) {
      return NextResponse.json(
        { message: "Секция не найдена" },
        { status: 404 }
      );
    }

    // Возвращаем секцию с её блоками и топиками
    return NextResponse.json(section, { status: 200 });
  } catch (error) {
    console.error("Ошибка при получении секции:", error); // Логируем ошибку
    return NextResponse.json(
      { message: "Ошибка сервера" },
      { status: 500 }
    );
  }
}