import React, { useState, useEffect } from "react";
import { useSession, signOut } from "next-auth/react";
import axios from "axios";
import Container from "@/components/Container";
import NewDataButton from "./NewDataButton";
import NewBlockForm from "./AddForms/NewBlockForm";
import NewTopicForm from "./AddForms/NewTopicForm";
import NewChartForm from "./AddForms/NewChartForm";
import NewTextForm from "./AddForms/NewTextForm";
import Login from "./Login";
import { ClientSafeProvider } from "next-auth/react";
import { useRouter } from "next/navigation";
import { FiLogOut, FiMenu, FiX } from "react-icons/fi";
import Controls from "../UI/Controls";
import UpdateText from "./UpdateForms/UpdateText";
import UpdateChart from "./UpdateForms/UpdateChart";
import DeleteComponentForm from "./DeleteData";
import NewSectionForm from "./AddForms/NewSectionForm";
import UpdateBlockForm from "./UpdateForms/UpdateBlock";
import UpdateTopicForm from "./UpdateForms/UpdateTopic";
import UpdateSectionForm from "./UpdateForms/UpdateSection";
import UpdateTextForm from "./UpdateForms/UpdateText";

type AdminProps = {
  providers: Record<string, ClientSafeProvider> | null;
};

const Admin: React.FC<AdminProps> = ({ providers }) => {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [message, setMessage] = useState<string>("");
  const [adminsExist, setAdminsExist] = useState<boolean>(true);
  const [selectedForm, setSelectedForm] = useState<
    | "block"
    | "section"
    | "topic"
    | "chart"
    | "text"
    | "update section"
    | "update block"
    | "update topic"
    | "update text"
    | "update chart"
    | "delete"
    | null
  >(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [isPanelOpen, setIsPanelOpen] = useState<boolean>(true); // Состояние для управления видимостью панели

  useEffect(() => {
    const checkAdmins = async () => {
      try {
        const response = await axios.post("/api/checkAdmins");
        setAdminsExist(response.data.adminsExist);
      } catch (error) {
        console.error("Ошибка при проверке наличия администраторов", error);
      }
    };

    checkAdmins();
  }, []);

  const createUser = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const name = formData.get("name") as string;
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    try {
      const response = await axios.post("/api/createAdmin", {
        name,
        email,
        password,
      });

      setMessage(response.data.message);
      setAdminsExist(true);
    } catch (error) {
      if (axios.isAxiosError(error)) {
        setMessage(
          error.response?.data.message || "Ошибка при создании пользователя"
        );
      } else {
        setMessage("Неизвестная ошибка");
      }
    } finally {
      setLoading(false);
    }
  };

  if (status === "loading" || loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  if (!session) {
    return (
      <Container styles="py-0 bg-white">
        <div className="relative grid place-items-center h-screen w-full px-4">
          <Controls />
          {!adminsExist ? (
            <form
              onSubmit={createUser}
              className="flex flex-col gap-4 justify-center items-center px-8 py-16 rounded-lg bg-gray-50 shadow-md text-2xl w-full max-w-md"
            >
              <input
                name="name"
                className="border-2 px-2 py-1 rounded-md w-full bg-white"
                placeholder="Имя"
                autoComplete="off"
                required
              />
              <input
                type="email"
                name="email"
                className="border-2 px-2 py-1 rounded-md w-full bg-white"
                placeholder="Email"
                autoComplete="off"
                required
              />
              <input
                type="password"
                name="password"
                className="border-2 px-2 py-1 rounded-md w-full bg-white"
                placeholder="Пароль"
                required
              />
              <button
                type="submit"
                className="max-w-[300px] bg-gray-600 hover:bg-gray-700 text-white font-bold py-3 px-12 rounded-md transition duration-300"
                disabled={loading}
              >
                {loading ? "Загрузка..." : "Создать админа"}
              </button>
            </form>
          ) : (
            <Login
              onLoginSuccess={() => window.location.reload()}
              providers={providers}
            />
          )}
        </div>
        {message && (
          <div className="text-red-500 text-center mt-4">{message}</div>
        )}
      </Container>
    );
  }

  return (
    <Container styles="py-0 bg-white">
      <div className="relative flex flex-col justify-center items-center pb-4">
        <Controls />
        <button
          className="absolute right-6 top-10 flex items-center gap-2 tracking-wider text-gray-700 hover:text-gray-900 transition duration-300"
          onClick={() => signOut({ callbackUrl: "/admin" })}
        >
          <FiLogOut className="text-xl" />
          Выйти
        </button>
        {/* Кнопка для открытия/закрытия панели */}

        {/* Панель админа */}
        <div
          className={`fixed w-44 left-0 top-1/2 -translate-y-1/2 p-3 border-2 rounded-r-xl border-l-0 bg-white shadow-md transition-transform duration-300 ${
            isPanelOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <button
            className="absolute left-44 top-1/4 -translate-y-1/2 p-3 bg-gray-100 border-2 border-gray-200 rounded-r-xl border-l-0 shadow-md z-50"
            onClick={() => setIsPanelOpen(!isPanelOpen)}
          >
            {isPanelOpen ? (
              <FiX className="text-xl" />
            ) : (
              <FiMenu className="text-xl" />
            )}
          </button>
          <h1 className="font-bold text-center text-2xl mb-2 text-gray-800">
            Админ панель
          </h1>
          <div className="grid grid-cols-1 3xl:gap-2 justify-items-center">
            <NewDataButton
              text="Новый раздел"
              onClick={() => setSelectedForm("section")}
            />
            <NewDataButton
              text="Новый блок"
              onClick={() => setSelectedForm("block")}
            />
            <NewDataButton
              text="Новый топик"
              onClick={() => setSelectedForm("topic")}
            />
            <NewDataButton
              text="Новый текст"
              onClick={() => setSelectedForm("text")}
            />
            <NewDataButton
              text="Новый график"
              onClick={() => setSelectedForm("chart")}
            />
            <br />
            <NewDataButton
              text="Обновить раздел"
              onClick={() => setSelectedForm("update section")}
            />
            <NewDataButton
              text="Обновить блок"
              onClick={() => setSelectedForm("update block")}
            />
            <NewDataButton
              text="Обновить топик"
              onClick={() => setSelectedForm("update topic")}
            />
            <NewDataButton
              text="Обновить текст"
              onClick={() => setSelectedForm("update text")}
            />
            <NewDataButton
              text="Обновить график"
              onClick={() => setSelectedForm("update chart")}
            />
            <br />
            <NewDataButton
              text="Удалить данные"
              onClick={() => setSelectedForm("delete")}
            />
          </div>
        </div>
        <div className="mt-12 w-full flex items-center justify-center">
          {selectedForm === "section" && <NewSectionForm />}
          {selectedForm === "block" && <NewBlockForm />}
          {selectedForm === "topic" && <NewTopicForm />}
          {selectedForm === "text" && <NewTextForm />}
          {selectedForm === "chart" && <NewChartForm />}
          {selectedForm === "update text" && <UpdateTextForm />}
          {selectedForm === "update chart" && <UpdateChart />}
          {selectedForm === "update section" && <UpdateSectionForm />}
          {selectedForm === "update block" && <UpdateBlockForm />}
          {selectedForm === "update topic" && <UpdateTopicForm />}
          {selectedForm === "delete" && <DeleteComponentForm />}
        </div>
      </div>
    </Container>
  );
};

export default Admin;
