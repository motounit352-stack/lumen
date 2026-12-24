import { Schema, model, type Document, type Types } from 'mongoose';

export type RootConceptLevel = 'foundational' | 'prerequisite' | 'core' | 'advanced';

export interface IRootTreeNode {
  id: string;
  label: string;
  parentId: string | null;
  level: RootConceptLevel;
  whyItMatters: string;
  understood: boolean;
}

export interface IRootTree extends Document {
  userId: Types.ObjectId;
  title: string;
  mainConcept: string;
  subjectName?: string;
  nodes: IRootTreeNode[];
  createdAt: Date;
  updatedAt: Date;
}

const rootNodeSchema = new Schema<IRootTreeNode>(
  {
    id: { type: String, required: true },
    label: { type: String, required: true, trim: true, maxlength: 160 },
    parentId: { type: String, default: null },
    level: {
      type: String,
      enum: ['foundational', 'prerequisite', 'core', 'advanced'],
      default: 'prerequisite',
      required: true,
    },
    whyItMatters: { type: String, required: true, trim: true, maxlength: 500 },
    understood: { type: Boolean, default: false, required: true },
  },
  { _id: false },
);

const rootTreeSchema = new Schema<IRootTree>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    mainConcept: { type: String, required: true, trim: true, maxlength: 160 },
    subjectName: { type: String, trim: true, maxlength: 120 },
    nodes: { type: [rootNodeSchema], default: [] },
  },
  { timestamps: true },
);

rootTreeSchema.index({ userId: 1, updatedAt: -1 });

export const RootTreeModel = model<IRootTree>('RootTree', rootTreeSchema);
