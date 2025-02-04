import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import axios from "axios";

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

  export async function POST(request: Request) {
    try {
      const body = await request.json();
      
      // Валидация обязательных полей
      if (!body.name) {
        return NextResponse.json(
          { message: "Название раздела обязательно" },
          { status: 400 }
        );
      }
  
      // Создаем payload с учетом всех полей модели
      const payload = {
        name: body.name,
        subtitle: body.subtitle || null,
        linkName: body.linkName || null,
        imageUrl: body.imageUrl || null
      };
  
      const newSection = await prisma.section.create({
        data: payload
      });
  
      return NextResponse.json(newSection, { status: 201 });
    } catch (error) {
      console.error("Ошибка при создании раздела:", error);
      return NextResponse.json(
        { message: "Ошибка сервера" },
        { status: 500 }
      );
    }
  }
  
  // Аналогично обновите PUT-обработчик
 // app/api/sections/route.ts (PUT handler)
export async function PUT(request: Request) {
  try {
    const formData = await request.formData();
    
    const id = formData.get('id');
    const name = formData.get('name');
    const subtitle = formData.get('subtitle');
    const linkName = formData.get('linkName');
    const image = formData.get('image');

    if (!id || !name) {
      return NextResponse.json(
        { message: "ID и название раздела обязательны" },
        { status: 400 }
      );
    }

    const payload: any = {
      name,
      subtitle: subtitle || null,
      linkName: linkName || null
    };

    // Обработка загрузки изображения
    if (image instanceof File) {
      const uploadFormData = new FormData();
      uploadFormData.append('file', image);
      uploadFormData.append('folder', 'energy/sections');
      
      const uploadResponse = await axios.post('/api/uploadImage', uploadFormData);
      payload.imageUrl = uploadResponse.data.imageURL;
    }

    const updatedSection = await prisma.section.update({
      where: { id: Number(id) },
      data: payload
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