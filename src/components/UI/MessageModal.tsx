import React from "react";
import Modal from "@/components/UI/Modal";

interface ModalProps {
  message: string | null;
  onClose: () => void;
  isOpen: boolean;
  children?: React.ReactNode;
}

const MessageModal: React.FC<ModalProps> = ({
  message,
  onClose,

  isOpen,
  children,
}) => {
  return (
    <Modal onClose={onClose} isOpen={isOpen} hideCloseButton={true}>
      <div className="p-4 text-center max-w-full md:w-[768px]">
        <p className="text-xl">{message}</p>
        {children}
        <button
          onClick={onClose}
          className="mt-4 max-w-[300px] bg-gray-600 hover:bg-gray-700 text-white font-bold py-3 px-12 rounded-md transition duration-300"
        >
          Закрыть
        </button>
      </div>
    </Modal>
  );
};

export default MessageModal;
