import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// GET: Получить все графики
export async function GET() {
  try {
    const charts = await prisma.chart.findMany({
      include: { topic: true },
    });
    return NextResponse.json(charts, { status: 200 });
  } catch (error) {
    console.error("Ошибка при получении графиков:", error);
    return NextResponse.json(
      { message: "Ошибка сервера" },
      { status: 500 }
    );
  }
}

// POST: Создать новый график
export async function POST(request: Request) {
  try {
    const { name, type, data, options, topicId } = await request.json();

    if (!name || !topicId) {
      return NextResponse.json(
        { message: "Имя и ID темы обязательны" },
        { status: 400 }
      );
    }

    const chart = await prisma.chart.create({
      data: {
        name,
        type,
        data,
        options,
        topic: { connect: { id: Number(topicId) } },
      },
    });

    return NextResponse.json(chart, { status: 201 });
  } catch (error) {
    console.error("Ошибка при создании графика:", error);
    return NextResponse.json(
      { message: "Ошибка сервера" },
      { status: 500 }
    );
  }
}

// PUT: Обновить график
export async function PUT(request: Request) {
  try {
    const { id, name, type, data, options } = await request.json();

    if (!id || !name) {
      return NextResponse.json(
        { message: "ID и имя графика обязательны" },
        { status: 400 }
      );
    }

    const updatedChart = await prisma.chart.update({
      where: { id: Number(id) },
      data: { name, type, data, options },
    });

    return NextResponse.json(updatedChart, { status: 200 });
  } catch (error) {
    console.error("Ошибка при обновлении графика:", error);
    return NextResponse.json(
      { message: "Ошибка сервера" },
      { status: 500 }
    );
  }
}

// DELETE: Удалить график
export async function DELETE(request: Request) {
  try {
    const { id } = await request.json();

    if (!id) {
      return NextResponse.json(
        { message: "ID графика обязателен" },
        { status: 400 }
      );
    }

    await prisma.chart.delete({
      where: { id: Number(id) },
    });

    return NextResponse.json(
      { message: "График успешно удален" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Ошибка при удалении графика:", error);
    return NextResponse.json(
      { message: "Ошибка сервера" },
      { status: 500 }
    );
  }
}