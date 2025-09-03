import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import axios from "axios";

export async function GET() {
  try {
    const blocks = await prisma.block.findMany({
      include: { section: true, topics: true },
    });
    return NextResponse.json(blocks, { status: 200 });
  } catch (error) {
    console.error("Ошибка при получении блоков:", error);
    return NextResponse.json({ message: "Ошибка сервера" }, { status: 500 });
  }
}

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
    return NextResponse.json({ message: "Ошибка сервера" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();

    if (!body.id || !body.name || !body.sectionId) {
      return NextResponse.json(
        { message: "ID, название блока и ID секции обязательны" },
        { status: 400 }
      );
    }

    const payload = {
      name: body.name,
      sectionId: Number(body.sectionId),
      imageUrl: body.imageUrl || null,
    };

    const updatedBlock = await prisma.block.update({
      where: { id: Number(body.id) },
      data: payload,
    });

    return NextResponse.json(updatedBlock, { status: 200 });
  } catch (error) {
    console.error("Ошибка при обновлении блока:", error);
    return NextResponse.json({ message: "Ошибка сервера" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { id } = await request.json();

    if (!id) {
      return NextResponse.json(
        { message: "ID блока обязателен" },
        { status: 400 }
      );
    }

    const topics = await prisma.topic.findMany({
      where: { blockId: Number(id) },
      select: { id: true },
    });

    const topicIds = topics.map((topic) => topic.id);

    if (topicIds.length > 0) {
      await prisma.text.deleteMany({ where: { topicId: { in: topicIds } } });
      await prisma.chart.deleteMany({ where: { topicId: { in: topicIds } } });

      await prisma.topic.deleteMany({ where: { id: { in: topicIds } } });
    }

    await prisma.block.delete({
      where: { id: Number(id) },
    });

    return NextResponse.json(
      { message: "Блок и все его данные успешно удалены" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Ошибка при удалении блока:", error);
    return NextResponse.json({ message: "Ошибка сервера" }, { status: 500 });
  }
}
