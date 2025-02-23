import React, { useState, useEffect } from "react";
import axios from "axios";
import MessageModal from "@/components/UI/MessageModal";

const UpdateTextForm: React.FC = () => {
  const [textId, setTextId] = useState("");
  const [content, setContent] = useState("");
  const [texts, setTexts] = useState<{ id: string; content: string }[]>([]);
  const [message, setMessage] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    axios.get("/api/texts").then((res) => setTexts(res.data));
  }, []);

  useEffect(() => {
    const selectedText = texts.find((t) => Number(t.id) === Number(textId));
    if (selectedText) setContent(selectedText.content);
  }, [textId, texts]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.put("/api/texts", { id: textId, content });
      setMessage("Текст успешно обновлён");
    } catch {
      setMessage("Ошибка при обновлении текста");
    } finally {
      setIsModalOpen(true);
    }
  };

  return (
    <div className="w-full max-w-4xl bg-white p-8 rounded-lg mx-auto">
      <form onSubmit={handleSubmit} className="space-y-6 w-full">
        <h2 className="text-3xl font-bold text-center mb-6">Обновить текст</h2>

        <div className="w-full">
          <label className="block text-lg mb-2">Выберите текст:</label>
          <select
            value={textId}
            onChange={(e) => setTextId(e.target.value)}
            required
            className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-500"
          >
            <option value="" disabled>
              Выберите текст
            </option>
            {texts.map((t) => (
              <option key={t.id} value={t.id}>
                {t.content.substring(0, 30)}...
              </option>
            ))}
          </select>
        </div>

        <div className="w-full">
          <label className="block text-lg mb-2">Содержание текста:</label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            required
            className="w-full h-96 px-4 py-2 bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-500"
          />
        </div>

        <div className="w-full flex justify-center">
          <button
            type="submit"
            className="max-w-[300px] bg-gray-600 hover:bg-gray-700 text-white font-bold py-3 px-12 rounded-md transition duration-300"
          >
            Обновить текст
          </button>
        </div>
      </form>

      {isModalOpen && (
        <MessageModal
          message={message}
          onClose={() => setIsModalOpen(false)}
          isOpen={isModalOpen}
        />
      )}
    </div>
  );
};

export default UpdateTextForm;
