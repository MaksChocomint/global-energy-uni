import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    // Проверяем, есть ли администраторы в базе данных
    const admins = await prisma.admin.findMany();
    const adminsExist = admins.length > 0;

    // Возвращаем результат
    return NextResponse.json({ adminsExist });
  } catch (error) {
    console.error("Ошибка при проверке администраторов:", error);
    return NextResponse.json(
      { adminsExist: false, error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
