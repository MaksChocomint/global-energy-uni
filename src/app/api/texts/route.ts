import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// GET: Получить все тексты
export async function GET() {
  try {
    const texts = await prisma.text.findMany({
      include: { topic: true },
    });
    return NextResponse.json(texts, { status: 200 });
  } catch (error) {
    console.error("Ошибка при получении текстов:", error);
    return NextResponse.json(
      { message: "Ошибка сервера" },
      { status: 500 }
    );
  }
}

// POST: Создать новый текст
export async function POST(request: Request) {
  try {
    const { content, topicId } = await request.json();

    if (!content || !topicId) {
      return NextResponse.json(
        { message: "Содержание и ID темы обязательны" },
        { status: 400 }
      );
    }

    const text = await prisma.text.create({
      data: {
        content,
        topic: { connect: { id: Number(topicId) } },
      },
    });

    return NextResponse.json(text, { status: 201 });
  } catch (error) {
    console.error("Ошибка при создании текста:", error);
    return NextResponse.json(
      { message: "Ошибка сервера" },
      { status: 500 }
    );
  }
}

// PUT: Обновить текст
export async function PUT(request: Request) {
  try {
    const { id, content } = await request.json();

    if (!id || !content) {
      return NextResponse.json(
        { message: "ID и содержание текста обязательны" },
        { status: 400 }
      );
    }

    const updatedText = await prisma.text.update({
      where: { id: Number(id) },
      data: { content },
    });

    return NextResponse.json(updatedText, { status: 200 });
  } catch (error) {
    console.error("Ошибка при обновлении текста:", error);
    return NextResponse.json(
      { message: "Ошибка сервера" },
      { status: 500 }
    );
  }
}

// DELETE: Удалить текст
export async function DELETE(request: Request) {
  try {
    const { id } = await request.json();

    if (!id) {
      return NextResponse.json(
        { message: "ID текста обязателен" },
        { status: 400 }
      );
    }

    await prisma.text.delete({
      where: { id: Number(id) },
    });

    return NextResponse.json(
      { message: "Текст успешно удален" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Ошибка при удалении текста:", error);
    return NextResponse.json(
      { message: "Ошибка сервера" },
      { status: 500 }
    );
  }
}