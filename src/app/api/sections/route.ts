import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// Обработка GET-запроса для получения всех разделов
export async function GET(request: Request) {
    try {
      // Получаем все разделы с их блоками, топиками, текстами и графиками
      const sections = await prisma.section.findMany({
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

// Обработка POST-запроса для создания нового раздела
export async function POST(request: Request) {
  try {
    // Парсим тело запроса
    const body = await request.json();
    const { name} = body;

    // Проверяем, что name и image переданы
    if (!name ) {
      return NextResponse.json(
        { message: "Необходимо указать name и image" },
        { status: 400 }
      );
    }

    // Создаем новый раздел
    const newSection = await prisma.section.create({
      data: {
        name,
       
      },
    });

    // Возвращаем созданный раздел
    return NextResponse.json(newSection, { status: 201 });
  } catch (error) {
    console.error("Ошибка при создании раздела:", error);
    return NextResponse.json(
      { message: "Ошибка сервера" },
      { status: 500 }
    );
  }
}

// Обработка PUT-запроса для обновления раздела
export async function PUT(request: Request) {
    try {
      const body = await request.json();
      const { id, name } = body;
  
      if (!id || !name ) {
        return NextResponse.json(
          { message: "Необходимо указать id, name и image" },
          { status: 400 }
        );
      }
  
      const updatedSection = await prisma.section.update({
        where: { id: Number(id) },
        data: { name},
      });
  
      return NextResponse.json(updatedSection, { status: 200 });
    } catch (error) {
      console.error("Ошибка при обновлении раздела:", error);
      return NextResponse.json(
        { message: "Ошибка сервера" },
        { status: 500 }
      );
    }
  }
  
  // Обработка DELETE-запроса для удаления раздела
  export async function DELETE(request: Request) {
    try {
      const body = await request.json();
      const { id } = body;
  
      if (!id) {
        return NextResponse.json(
          { message: "Необходимо указать id" },
          { status: 400 }
        );
      }
  
      await prisma.section.delete({
        where: { id: Number(id) },
      });
  
      return NextResponse.json(
        { message: "Раздел успешно удален" },
        { status: 200 }
      );
    } catch (error) {
      console.error("Ошибка при удалении раздела:", error);
      return NextResponse.json(
        { message: "Ошибка сервера" },
        { status: 500 }
      );
    }
  }