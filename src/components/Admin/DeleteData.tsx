import React, { useState, useEffect } from "react";
import axios from "axios";
import MessageModal from "@/components/UI/MessageModal";

const DeleteComponentForm: React.FC = () => {
  const [componentType, setComponentType] = useState("text");
  const [componentId, setComponentId] = useState("");
  const [components, setComponents] = useState<
    { id: string; content: string; name: string }[]
  >([]);
  const [message, setMessage] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const fetchComponents = async (type: string) => {
    setIsLoading(true);
    try {
      const endpoint =
        type === "section"
          ? "/api/sections"
          : `/api/get${type.charAt(0).toUpperCase() + type.slice(1)}s`;
      const response = await axios.get(endpoint);
      setComponents(response.data);
    } catch (error) {
      console.error(`Ошибка при загрузке ${type}s`, error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchComponents(componentType);
  }, [componentType]);

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  const handleDelete = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await axios.delete(
        `/api/${
          componentType.charAt(0).toLowerCase() + componentType.slice(1)
        }s`, // URL без ID
        { data: { id: componentId } } // Передаем ID в теле запроса
      );

      setMessage(
        `${
          componentType.charAt(0).toUpperCase() + componentType.slice(1)
        } успешно удален`
      );

      // Удаляем удаленный компонент из состояния
      setComponents((prevComponents) =>
        prevComponents.filter((comp) => comp.id !== componentId)
      );
      // После удаления снова загружаем данные
      await fetchComponents(componentType);
    } catch (error) {
      console.error(error);
      setMessage(`Ошибка при удалении ${componentType}`);
    } finally {
      setIsModalOpen(true);
      setComponentId("");
      setIsLoading(false);
    }
  };

  return (
    <>
      <form
        onSubmit={handleDelete}
        className="w-full max-w-4xl bg-white p-8 rounded-lg mx-auto space-y-6"
      >
        <h2 className="text-3xl font-bold text-center mb-6">
          Удалить компонент
        </h2>

        {/* Выбор типа компонента */}
        <div>
          <label htmlFor="componentType" className="block text-lg mb-2">
            Тип компонента:
          </label>
          <select
            id="componentType"
            value={componentType}
            onChange={(e) => setComponentType(e.target.value)}
            required
            className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-500"
          >
            <option value="text">Текст</option>
            <option value="chart">График</option>
            <option value="topic">Топик</option>
            <option value="block">Блок</option>
            <option value="section">Раздел</option>
          </select>
        </div>

        {/* Выбор компонента */}
        <div>
          <label htmlFor="componentId" className="block text-lg mb-2">
            Выберите компонент:
          </label>
          <select
            id="componentId"
            value={componentId}
            onChange={(e) => setComponentId(e.target.value)}
            required
            className="w-full px-4 py-2 bg-gray-50 border border-gray-300 rounded-md focus:outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-500"
          >
            <option value="" disabled>
              Выберите компонент для удаления
            </option>
            {components.map((comp) => (
              <option key={comp.id} value={comp.id}>
                {comp.content?.substring(0, 70) || comp.name}
              </option>
            ))}
          </select>
        </div>

        {/* Кнопка удаления */}
        <button
          type="submit"
          disabled={isLoading}
          className="w-full px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white font-bold rounded-md transition duration-300"
        >
          {isLoading ? "Загрузка..." : "Удалить компонент"}
        </button>
      </form>

      {/* Модальное окно */}
      {isModalOpen && (
        <MessageModal
          message={message}
          onClose={handleCloseModal}
          isOpen={isModalOpen}
        />
      )}

      {/* Индикатор загрузки */}
      {isLoading && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center">
          <div className="flex justify-center items-center h-screen">
            <div className="flex justify-center items-center h-32 w-32 rounded-2xl bg-white/50">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default DeleteComponentForm;
