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

export interface Section {
  id: number;
  name: string;
  subtitle?: string;
  imageUrl?: string;
  linkName?: string;
  blocks: Block[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Block {
  id: number;
  name: string;
  imageUrl?: string;
  topics: Topic[];
  sectionId: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Topic {
  id: number;
  name: string;
  blockId: number;
  texts: Text[];
  charts: Chart[];
  createdAt: Date;
  updatedAt: Date;
  blockName?: string;
}

export interface Text {
  id: number;
  content: string;
  topicId: number;
  createdAt: Date;
  updatedAt: Date;
}
