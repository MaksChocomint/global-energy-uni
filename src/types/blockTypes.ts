// src/types/blockTypes.ts
export interface Chart {
  id: number;
  name: string;
  type: string;
  data: any;
  options: any;
  topicId: number;
  createdAt: string;
  updatedAt: string;
}

export interface Text {
  id: number;
  content: string;
  topicId: number;
  createdAt: string;
  updatedAt: string;
}

export interface Topic {
  id: number;
  name: string;
  texts: Text[];
  charts: Chart[];
  createdAt: Date;
  updatedAt: Date;
  blockId: number; // Добавьте это поле, если оно есть в данных
  blockName?: string; // Добавьте это поле, если оно есть в данных
}

export interface Block {
  id: number;
  name: string;
  imageUrl?: string;
  topics: Topic[];
  createdAt: Date;
  updatedAt: Date;
}