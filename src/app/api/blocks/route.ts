import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import axios from "axios";

// GET: Получить все блоки
export async function GET() {
  try {
    const blocks = await prisma.block.findMany({
      include: { section: true, topics: true },
    });
    return NextResponse.json(blocks, { status: 200 });
  } catch (error) {
    console.error("Ошибка при получении блоков:", error);
    return NextResponse.json(
      { message: "Ошибка сервера" },
      { status: 500 }
    );
  }
}

// POST: Создать новый блок
export async function POST(request: Request) {
  try {
    const { name, imageUrl, sectionId } = await request.json();

    if (!name || !sectionId) {
      return NextResponse.json(
        { message: "Имя и ID секции обязательны" },
        { status: 400 }
      );
    }

    const block = await prisma.block.create({
      data: {
        name,
        imageUrl,
        section: { connect: { id: Number(sectionId) } },
      },
    });

    return NextResponse.json(block, { status: 201 });
  } catch (error) {
    console.error("Ошибка при создании блока:", error);
    return NextResponse.json(
      { message: "Ошибка сервера" },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();

    // Валидация обязательных полей
    if (!body.id || !body.name || !body.sectionId) {
      return NextResponse.json(
        { message: "ID, название блока и ID секции обязательны" },
        { status: 400 }
      );
    }

    // Формируем payload
    const payload = {
      name: body.name,
      sectionId: Number(body.sectionId),
      imageUrl: body.imageUrl || null,
    };

    // Обновляем блок в базе данных
    const updatedBlock = await prisma.block.update({
      where: { id: Number(body.id) },
      data: payload,
    });

    return NextResponse.json(updatedBlock, { status: 200 });
  } catch (error) {
    console.error("Ошибка при обновлении блока:", error);
    return NextResponse.json(
      { message: "Ошибка сервера" },
      { status: 500 }
    );
  }
}

// DELETE: Удалить блок
export async function DELETE(request: Request) {
  try {
    const { id } = await request.json();

    if (!id) {
      return NextResponse.json(
        { message: "ID блока обязателен" },
        { status: 400 }
      );
    }

    await prisma.block.delete({
      where: { id: Number(id) },
    });

    return NextResponse.json(
      { message: "Блок успешно удален" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Ошибка при удалении блока:", error);
    return NextResponse.json(
      { message: "Ошибка сервера" },
      { status: 500 }
    );
  }
}