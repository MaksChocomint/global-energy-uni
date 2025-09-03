import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// Обработка GET-запроса для получения всех разделов
export async function GET(request: Request) {
    try {
      // Получаем все разделы с их блоками, топиками, текстами и графиками
      const sections = await prisma.section.findMany({
        include: {
          blocks: true
        },
      });
  
      // Возвращаем разделы
      return NextResponse.json(sections, { status: 200 });
    } catch (error) {
      console.error("Ошибка при получении разделов:", error);
      return NextResponse.json(
        { message: "Ошибка сервера" },
        { status: 500 }
      );
    }
  }