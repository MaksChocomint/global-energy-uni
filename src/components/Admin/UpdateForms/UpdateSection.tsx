import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import MessageModal from "@/components/UI/MessageModal";

const UpdateSectionForm: React.FC = () => {
  const [sectionId, setSectionId] = useState("");
  const [name, setName] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [linkName, setLinkName] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [sections, setSections] = useState<
    {
      id: string;
      name: string;
      subtitle: string;
      linkName: string;
    }[]
  >([]);
  const [message, setMessage] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    axios.get("/api/sections").then((res) => setSections(res.data));
  }, []);

  useEffect(() => {
    const selectedSection = sections.find(
      (s) => Number(s.id) === Number(sectionId)
    );
    if (selectedSection) {
      setName(selectedSection.name);
      setSubtitle(selectedSection.subtitle);
      setLinkName(selectedSection.linkName);
    }
  }, [sectionId, sections]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      let imageUrl = null;

      // Если есть новое изображение, загружаем его
      if (image) {
        const uploadFormData = new FormData();
        uploadFormData.append("file", image);
        uploadFormData.append("folder", "energy/sections");

        const uploadResponse = await axios.post(
          "/api/uploadImage",
          uploadFormData,
          {
            headers: { "Content-Type": "multipart/form-data" },
          }
        );
        imageUrl = uploadResponse.data.imageURL;
      }

      // Формируем payload для обновления секции
      const payload = {
        id: sectionId,
        name,
        subtitle,
        linkName,
        imageUrl: imageUrl || null, // Используем новое изображение или оставляем старое
      };

      // Отправляем данные на сервер как JSON
      await axios.put("/api/sections", payload, {
        headers: { "Content-Type": "application/json" },
      });

      setMessage("Секция успешно обновлена");
    } catch (error) {
      console.error(error);
      setMessage("Ошибка при обновлении секции");
    } finally {
      setIsModalOpen(true);
      setImage(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  return (
    <div className="w-full max-w-4xl bg-white p-8 rounded-lg mx-auto">
      <form onSubmit={handleSubmit} className="space-y-6 w-full">
        <h2 className="text-3xl font-bold text-center mb-6">Обновить раздел</h2>

        <div className="w-full">
          <label className="block text-lg mb-2">Выберите раздел:</label>
          <select
            value={sectionId}
            onChange={(e) => setSectionId(e.target.value)}
            required
            className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-500"
          >
            <option value="" disabled>
              Выберите раздел
            </option>
            {sections.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        <div className="w-full">
          <label className="block text-lg mb-2">Название:</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-500"
          />
        </div>

        <div className="w-full">
          <label className="block text-lg mb-2">Подзаголовок:</label>
          <input
            type="text"
            value={subtitle}
            onChange={(e) => setSubtitle(e.target.value)}
            className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-500"
          />
        </div>

        <div className="w-full">
          <label className="block text-lg mb-2">URL-имя:</label>
          <input
            type="text"
            value={linkName}
            onChange={(e) => setLinkName(e.target.value)}
            className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-500"
          />
        </div>

        <div className="w-full">
          <label className="block text-lg mb-2">Изображение:</label>
          <div className="flex items-center gap-4">
            <input
              type="file"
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

        <div className="w-full flex justify-center">
          <button
            type="submit"
            className="max-w-[300px] bg-gray-600 hover:bg-gray-700 text-white font-bold py-3 px-12 rounded-md transition duration-300"
          >
            Обновить секцию
          </button>
        </div>
      </form>

      <MessageModal
        message={message}
        onClose={() => setIsModalOpen(false)}
        isOpen={isModalOpen}
      />
    </div>
  );
};

export default UpdateSectionForm;
