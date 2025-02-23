import React, { useState, useEffect } from "react";
import axios from "axios";
import MessageModal from "@/components/UI/MessageModal";

const UpdateTopicForm: React.FC = () => {
  const [topicId, setTopicId] = useState("");
  const [name, setName] = useState("");
  const [topics, setTopics] = useState<{ id: string; name: string }[]>([]);
  const [message, setMessage] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    axios.get("/api/topics").then((res) => setTopics(res.data));
  }, []);

  useEffect(() => {
    const selectedTopic = topics.find((t) => Number(t.id) === Number(topicId));
    if (selectedTopic) setName(selectedTopic.name);
  }, [topicId, topics]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.put("/api/topics", { id: topicId, name });
      setMessage("Топик успешно обновлён");
    } catch {
      setMessage("Ошибка при обновлении топика");
    } finally {
      setIsModalOpen(true);
    }
  };

  return (
    <div className="w-full max-w-4xl bg-white p-8 rounded-lg mx-auto">
      <form onSubmit={handleSubmit} className="space-y-6 w-full">
        <h2 className="text-3xl font-bold text-center mb-6">Обновить топик</h2>

        <div className="w-full">
          <label className="block text-lg mb-2">Выберите топик:</label>
          <select
            value={topicId}
            onChange={(e) => setTopicId(e.target.value)}
            required
            className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-500"
          >
            <option value="" disabled>
              Выберите топик
            </option>
            {topics.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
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

        <div className="w-full flex justify-center">
          <button
            type="submit"
            className="max-w-[300px] bg-gray-600 hover:bg-gray-700 text-white font-bold py-3 px-12 rounded-md transition duration-300"
          >
            Обновить топик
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

export default UpdateTopicForm;
