import React, { useState, useEffect } from "react";
import axios from "axios";
import MessageModal from "@/components/UI/MessageModal";

const NewBlockForm = () => {
  const [name, setName] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [sectionId, setSectionId] = useState("");
  const [sections, setSections] = useState<{ id: string; name: string }[]>([]); // Список секций
  const [message, setMessage] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Загрузка списка секций при монтировании компонента
  useEffect(() => {
    const fetchSections = async () => {
      try {
        const response = await axios.get("/api/noTopicsSections");
        setSections(response.data);
      } catch (error) {
        console.error("Ошибка при загрузке секций", error);
      }
    };

    fetchSections();
  }, []);

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const formData = new FormData();
    formData.append("name", name);
    formData.append("sectionId", sectionId);
    if (image) {
      formData.append("file", image);
    }

    try {
      const uploadResponse = await axios.post("/api/uploadImage", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      const imageUrl = uploadResponse.data.imageURL;

      const response = await axios.post("/api/createBlock", {
        name,
        imageUrl,
        sectionId,
      });

      setMessage("Блок создан успешно");
    } catch (error) {
      console.error(error);
      setMessage("Ошибка при создании блока");
    } finally {
      setIsModalOpen(true);
      setName("");
      setImage(null);
      setSectionId("");
    }
  };

  return (
    <div className="w-full max-w-4xl bg-white p-8 rounded-lg mx-auto">
      <form onSubmit={handleSubmit} className="space-y-6 w-full">
        <h2 className="text-3xl font-bold text-center mb-6">Новый блок</h2>
        <div className="w-full">
          <label htmlFor="name" className="block text-lg mb-2">
            Название блока:
          </label>
          <input
            type="text"
            id="name"
            autoComplete="off"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-500"
          />
        </div>
        <div className="w-full">
          <label htmlFor="sectionId" className="block text-lg mb-2">
            Секция:
          </label>
          <select
            id="sectionId"
            value={sectionId}
            onChange={(e) => setSectionId(e.target.value)}
            required
            className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-500"
          >
            <option value="" disabled>
              Выберите секцию
            </option>
            {sections.map((section) => (
              <option key={section.id} value={section.id}>
                {section.name}
              </option>
            ))}
          </select>
        </div>
        <div className="w-full">
          <label htmlFor="image" className="block text-lg mb-2">
            Изображение:
          </label>
          <input
            type="file"
            id="image"
            onChange={(e) => setImage(e.target.files?.[0] || null)}
            className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-500"
          />
        </div>
        <div className="w-full flex justify-center">
          <button
            type="submit"
            className="max-w-[300px] bg-gray-600 hover:bg-gray-700 text-white font-bold py-3 px-12 rounded-md transition duration-300"
          >
            Создать блок
          </button>
        </div>
      </form>
      {isModalOpen && (
        <MessageModal
          message={message}
          onClose={handleCloseModal}
          buttonColor="white"
          isOpen={isModalOpen}
        />
      )}
    </div>
  );
};

export default NewBlockForm;
