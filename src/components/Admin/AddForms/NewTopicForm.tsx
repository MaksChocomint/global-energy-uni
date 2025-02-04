import React, { useState, useEffect } from "react";
import axios from "axios";
import MessageModal from "@/components/UI/MessageModal";

const NewTopicForm: React.FC = () => {
  const [name, setName] = useState("");
  const [block, setBlock] = useState("");
  const [blocks, setBlocks] = useState<{ id: string; name: string }[]>([]);
  const [message, setMessage] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    const fetchBlocks = async () => {
      try {
        const response = await axios.get("/api/getBlocks");
        setBlocks(response.data);
      } catch (error) {
        console.error("Ошибка при загрузке блоков", error);
      }
    };

    fetchBlocks();
  }, []);

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const response = await axios.post("/api/createTopic", {
        name,
        blockId: block,
      });

      setMessage("Топик создан успешно");
    } catch (error) {
      console.error(error);
      setMessage("Ошибка при создании топика");
    } finally {
      setIsModalOpen(true);
      setName("");
      setBlock("");
    }
  };

  return (
    <div className="w-full max-w-4xl bg-white p-8 rounded-lg mx-auto">
      <form onSubmit={handleSubmit} className="space-y-6 w-full">
        <h2 className="text-3xl font-bold text-center mb-6">Новый топик</h2>
        <div className="w-full">
          <label htmlFor="name" className="block text-lg mb-2">
            Название топика:
          </label>
          <input
            type="text"
            id="name"
            value={name}
            autoComplete="off"
            onChange={(e) => setName(e.target.value)}
            required
            className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-500"
          />
        </div>
        <div className="w-full">
          <label htmlFor="block" className="block text-lg mb-2">
            Блок:
          </label>
          <select
            id="block"
            value={block}
            onChange={(e) => setBlock(e.target.value)}
            required
            className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-500"
          >
            <option value="" disabled>
              Выберите блок
            </option>
            {blocks.map((block) => (
              <option key={block.id} value={block.id}>
                {block.name}
              </option>
            ))}
          </select>
        </div>
        <div className="w-full flex justify-center">
          <button
            type="submit"
            className="max-w-[300px] bg-gray-600 hover:bg-gray-700 text-white font-bold py-3 px-12 rounded-md transition duration-300"
          >
            Создать топик
          </button>
        </div>
      </form>
      {isModalOpen && (
        <MessageModal
          message={message}
          onClose={handleCloseModal}
          isOpen={isModalOpen}
        />
      )}
    </div>
  );
};

export default NewTopicForm;
