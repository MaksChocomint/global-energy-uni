import React, { useState, useRef } from "react";
import axios from "axios";
import MessageModal from "@/components/UI/MessageModal";

const NewSectionForm = () => {
  const [formData, setFormData] = useState({
    name: "",
    subtitle: "",
    linkName: "",
  });
  const [image, setImage] = useState<File | null>(null);
  const [message, setMessage] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleCloseModal = () => setIsModalOpen(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const formPayload = new FormData();
    formPayload.append("folder", "energy/sections");
    if (image) formPayload.append("file", image);

    try {
      // Загрузка изображения (если есть)
      const uploadResponse = image
        ? await axios.post("/api/uploadImage", formPayload, {
            headers: { "Content-Type": "multipart/form-data" },
          })
        : null;

      // Формируем payload согласно модели Section
      const payload = {
        ...formData,
        imageUrl: uploadResponse?.data.imageURL || null,
      };

      // Отправляем данные
      await axios.post("/api/sections", payload);

      setMessage("Раздел успешно создан");
    } catch (error) {
      console.error(error);
      setMessage("Ошибка при создании раздела");
    } finally {
      setIsModalOpen(true);
      setFormData({ name: "", subtitle: "", linkName: "" });
      setImage(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  return (
    <div className="w-full max-w-4xl bg-white p-8 rounded-lg mx-auto">
      <form onSubmit={handleSubmit} className="space-y-6 w-full">
        <h2 className="text-3xl font-bold text-center mb-6">Новый раздел</h2>

        {/* Название раздела */}
        <div className="w-full">
          <label htmlFor="name" className="block text-lg mb-2">
            Название раздела:
          </label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
            className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-500"
          />
        </div>

        {/* Подзаголовок */}
        <div className="w-full">
          <label htmlFor="subtitle" className="block text-lg mb-2">
            Подзаголовок:
          </label>
          <input
            type="text"
            id="subtitle"
            name="subtitle"
            value={formData.subtitle}
            onChange={handleChange}
            className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-500"
          />
        </div>

        {/* URL-имя */}
        <div className="w-full">
          <label htmlFor="linkName" className="block text-lg mb-2">
            URL-имя (латиница, без пробелов):
          </label>
          <input
            type="text"
            id="linkName"
            name="linkName"
            value={formData.linkName}
            onChange={handleChange}
            className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-500"
          />
        </div>

        {/* Изображение */}
        <div className="w-full">
          <label htmlFor="image" className="block text-lg mb-2">
            Изображение:
          </label>
          <div className="flex items-center gap-4">
            <input
              type="file"
              id="image"
              ref={fileInputRef}
              onChange={(e) => setImage(e.target.files?.[0] || null)}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white font-bold rounded-md transition duration-300"
            >
              Выберите файл
            </button>
            {image && <span className="text-gray-700">{image.name}</span>}
          </div>
        </div>

        {/* Кнопка отправки */}
        <div className="w-full flex justify-center">
          <button
            type="submit"
            className="max-w-[300px] bg-gray-600 hover:bg-gray-700 text-white font-bold py-3 px-12 rounded-md transition duration-300"
          >
            Создать раздел
          </button>
        </div>
      </form>

      <MessageModal
        message={message}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
      />
    </div>
  );
};

export default NewSectionForm;
