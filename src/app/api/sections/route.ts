import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import axios from "axios";

export async function GET(request: Request) {
  try {
    const sections = await prisma.section.findMany({
      include: {
        blocks: {
          include: {
            topics: {
              include: {
                texts: true,
                charts: true,
              },
            },
          },
        },
      },
    });

    return NextResponse.json(sections, { status: 200 });
  } catch (error) {
    console.error("Ошибка при получении разделов:", error);
    return NextResponse.json({ message: "Ошибка сервера" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    if (!body.name) {
      return NextResponse.json(
        { message: "Название раздела обязательно" },
        { status: 400 }
      );
    }

    const payload = {
      name: body.name,
      subtitle: body.subtitle || null,
      linkName: body.linkName || null,
      imageUrl: body.imageUrl || null,
    };

    const newSection = await prisma.section.create({
      data: payload,
    });

    return NextResponse.json(newSection, { status: 201 });
  } catch (error) {
    console.error("Ошибка при создании раздела:", error);
    return NextResponse.json({ message: "Ошибка сервера" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();

    if (!body.id || !body.name) {
      return NextResponse.json(
        { message: "ID и название раздела обязательны" },
        { status: 400 }
      );
    }

    const payload = {
      name: body.name,
      subtitle: body.subtitle || null,
      linkName: body.linkName || null,
      imageUrl: body.imageUrl || null,
    };

    const updatedSection = await prisma.section.update({
      where: { id: Number(body.id) },
      data: payload,
    });

    return NextResponse.json(updatedSection, { status: 200 });
  } catch (error) {
    console.error("Ошибка при обновлении раздела:", error);
    return NextResponse.json({ message: "Ошибка сервера" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { id } = await request.json();

    if (!id) {
      return NextResponse.json(
        { message: "Необходимо указать id" },
        { status: 400 }
      );
    }

    const blocks = await prisma.block.findMany({
      where: { sectionId: Number(id) },
      select: { id: true },
    });

    const blockIds = blocks.map((block) => block.id);

    if (blockIds.length > 0) {
      const topics = await prisma.topic.findMany({
        where: { blockId: { in: blockIds } },
        select: { id: true },
      });

      const topicIds = topics.map((topic) => topic.id);

      if (topicIds.length > 0) {
        await prisma.text.deleteMany({ where: { topicId: { in: topicIds } } });
        await prisma.chart.deleteMany({ where: { topicId: { in: topicIds } } });

        await prisma.topic.deleteMany({ where: { id: { in: topicIds } } });
      }

      await prisma.block.deleteMany({ where: { id: { in: blockIds } } });
    }

    await prisma.section.delete({
      where: { id: Number(id) },
    });

    return NextResponse.json(
      { message: "Раздел и все связанные данные успешно удалены" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Ошибка при удалении раздела:", error);
    return NextResponse.json({ message: "Ошибка сервера" }, { status: 500 });
  }
}
