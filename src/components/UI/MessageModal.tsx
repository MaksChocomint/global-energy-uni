import React from "react";
import Modal from "@/components/UI/Modal";

interface ModalProps {
  message: string | null;
  onClose: () => void;
  buttonColor?: string;
  isOpen: boolean;
  children?: React.ReactNode;
}

const MessageModal: React.FC<ModalProps> = ({
  message,
  onClose,
  buttonColor,
  isOpen,
  children,
}) => {
  return (
    <Modal
      onClose={onClose}
      buttonColor={buttonColor}
      isOpen={isOpen}
      hideCloseButton={true}
    >
      <div className="p-4 text-center max-w-full md:w-[768px]">
        <p className="text-xl">{message}</p>
        {children}
        <button
          onClick={onClose}
          className={`mt-4 px-4 py-2 bg-${buttonColor} border-2 rounded-md text-xl`}
        >
          Закрыть
        </button>
      </div>
    </Modal>
  );
};

export default MessageModal;
