import { NextResponse } from "next/server";
import cloudinary from "cloudinary";

// Конфигурация Cloudinary
cloudinary.v2.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function POST(request: Request) {
  const formData = await request.formData();
  const folder = formData.get("folder") as string;
  const file = formData.get("file") as File;
  console.log(file);

  if (!file) {
    return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
  }

  try {
    // Преобразуем файл в буфер
    const buffer = await file.arrayBuffer();
    const base64Image = Buffer.from(buffer).toString("base64");

    // Загружаем изображение в Cloudinary
    const result = await cloudinary.v2.uploader.upload(
      `data:${file.type};base64,${base64Image}`,
      {
        folder: folder, // Папка в Cloudinary
      }
    );

    // Возвращаем URL загруженного изображения
    return NextResponse.json({ imageURL: result.secure_url }, { status: 200 });
  } catch (error) {
    console.error("Error uploading to Cloudinary:", error);
    return NextResponse.json(
      { error: "Error uploading to Cloudinary" },
      { status: 500 }
    );
  }
}
