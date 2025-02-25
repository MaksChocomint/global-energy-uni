import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// GET: Получить все темы
export async function GET() {
  try {
    const topics = await prisma.topic.findMany({
      include: { block: true, texts: true, charts: true },
    });
    return NextResponse.json(topics, { status: 200 });
  } catch (error) {
    console.error("Ошибка при получении тем:", error);
    return NextResponse.json({ message: "Ошибка сервера" }, { status: 500 });
  }
}

// POST: Создать новую тему
export async function POST(request: Request) {
  try {
    const { name, blockId } = await request.json();

    if (!name || !blockId) {
      return NextResponse.json(
        { message: "Имя и ID блока обязательны" },
        { status: 400 }
      );
    }

    const topic = await prisma.topic.create({
      data: {
        name,
        block: { connect: { id: Number(blockId) } },
      },
    });

    return NextResponse.json(topic, { status: 201 });
  } catch (error) {
    console.error("Ошибка при создании темы:", error);
    return NextResponse.json({ message: "Ошибка сервера" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const { id, name } = await request.json(); // Ожидаем поля id и name

    if (!id || !name) {
      return NextResponse.json(
        { message: "ID и имя темы обязательны" },
        { status: 400 }
      );
    }

    const updatedTopic = await prisma.topic.update({
      where: { id: Number(id) }, // Используем id для поиска темы
      data: { name }, // Обновляем имя темы
    });

    return NextResponse.json(updatedTopic, { status: 200 });
  } catch (error) {
    console.error("Ошибка при обновлении темы:", error);
    return NextResponse.json({ message: "Ошибка сервера" }, { status: 500 });
  }
}

// DELETE: Удалить тему и все связанные тексты и графики
export async function DELETE(request: Request) {
  try {
    const { id } = await request.json();

    if (!id) {
      return NextResponse.json(
        { message: "ID темы обязателен" },
        { status: 400 }
      );
    }

    // Удалить все тексты и графики, связанные с этой темой
    await prisma.text.deleteMany({ where: { topicId: Number(id) } });
    await prisma.chart.deleteMany({ where: { topicId: Number(id) } });

    // Удалить саму тему
    await prisma.topic.delete({
      where: { id: Number(id) },
    });

    return NextResponse.json(
      { message: "Тема и все связанные данные успешно удалены" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Ошибка при удалении темы:", error);
    return NextResponse.json({ message: "Ошибка сервера" }, { status: 500 });
  }
}
