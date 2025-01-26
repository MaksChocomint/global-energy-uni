import React from "react";

type NewDataButtonProps = {
  text: string;
  onClick: () => void;
};

const NewDataButton: React.FC<NewDataButtonProps> = ({ text, onClick }) => {
  return (
    <div className="grid-col my-1 w-full">
      <button
        className="border-2 w-full rounded-md p-1 text-lg whitespace-pre-line"
        onClick={onClick}
      >
        {text}
      </button>
    </div>
  );
};

export default NewDataButton;
