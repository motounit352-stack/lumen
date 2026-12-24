import { Schema, model, type Document, type Types } from 'mongoose';

export interface IMindMapNode {
  id: string;
  label: string;
  parentId: string | null;
  collapsed?: boolean;
  note?: string;
}

export interface IMindMapEdge {
  id: string;
  source: string;
  target: string;
}

export interface IMindMap extends Document {
  userId: Types.ObjectId;
  title: string;
  subjectName?: string;
  topicName?: string;
  sourceNoteId?: Types.ObjectId;
  nodes: IMindMapNode[];
  edges: IMindMapEdge[];
  createdAt: Date;
  updatedAt: Date;
}

const mindMapNodeSchema = new Schema<IMindMapNode>(
  {
    id: { type: String, required: true },
    label: { type: String, required: true, trim: true, maxlength: 160 },
    parentId: { type: String, default: null },
    collapsed: { type: Boolean, default: false },
    note: { type: String, trim: true, maxlength: 400 },
  },
  { _id: false },
);

const mindMapEdgeSchema = new Schema<IMindMapEdge>(
  {
    id: { type: String, required: true },
    source: { type: String, required: true },
    target: { type: String, required: true },
  },
  { _id: false },
);

const mindMapSchema = new Schema<IMindMap>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    subjectName: { type: String, trim: true, maxlength: 120 },
    topicName: { type: String, trim: true, maxlength: 150 },
    sourceNoteId: { type: Schema.Types.ObjectId, ref: 'Note' },
    nodes: { type: [mindMapNodeSchema], default: [] },
    edges: { type: [mindMapEdgeSchema], default: [] },
  },
  { timestamps: true },
);

mindMapSchema.index({ userId: 1, updatedAt: -1 });

export const MindMapModel = model<IMindMap>('MindMap', mindMapSchema);
