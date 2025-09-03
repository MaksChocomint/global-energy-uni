import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(request: Request) {
  try {
    const sections = await prisma.section.findMany({
      include: {
        blocks: true,
      },
    });

    return NextResponse.json(sections, { status: 200 });
  } catch (error) {
    console.error("Ошибка при получении разделов:", error);
    return NextResponse.json({ message: "Ошибка сервера" }, { status: 500 });
  }
}
