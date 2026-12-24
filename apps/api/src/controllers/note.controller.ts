import type { Request, Response } from 'express';
import {
  createNote,
  deleteNote,
  generateAINoteDraft,
  getNoteById,
  listNotes,
  updateNote,
} from '../services/note.service.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/apiResponse.js';
import type {
  CreateNoteInput,
  GenerateNoteInput,
  UpdateNoteInput,
} from '../validators/note.validator.js';

export async function listNotesHandler(req: Request, res: Response): Promise<Response> {
  if (!req.authUser) throw new ApiError(401, 'UNAUTHORIZED', 'Authentication is required');
  const data = await listNotes(req.authUser.userId, {
    search: req.query.search ? String(req.query.search) : undefined,
    subjectName: req.query.subjectName ? String(req.query.subjectName) : undefined,
    topicName: req.query.topicName ? String(req.query.topicName) : undefined,
    archived: req.query.archived === 'true' ? true : req.query.archived === 'false' ? false : undefined,
    favourite: req.query.favourite === 'true' ? true : undefined,
    page: Number(req.query.page) || 1,
    limit: Number(req.query.limit) || 20,
  });
  return sendSuccess(req, res, 200, 'Notes retrieved', data);
}

export async function getNoteHandler(req: Request, res: Response): Promise<Response> {
  if (!req.authUser) throw new ApiError(401, 'UNAUTHORIZED', 'Authentication is required');
  const note = await getNoteById(req.authUser.userId, String(req.params.id));
  return sendSuccess(req, res, 200, 'Note retrieved', { note });
}

export async function createNoteHandler(req: Request, res: Response): Promise<Response> {
  if (!req.authUser) throw new ApiError(401, 'UNAUTHORIZED', 'Authentication is required');
  const note = await createNote(req.authUser.userId, req.body as CreateNoteInput);
  return sendSuccess(req, res, 201, 'Note created', { note });
}

export async function updateNoteHandler(req: Request, res: Response): Promise<Response> {
  if (!req.authUser) throw new ApiError(401, 'UNAUTHORIZED', 'Authentication is required');
  const note = await updateNote(
    req.authUser.userId,
    String(req.params.id),
    req.body as UpdateNoteInput,
  );
  return sendSuccess(req, res, 200, 'Note updated', { note });
}

export async function deleteNoteHandler(req: Request, res: Response): Promise<Response> {
  if (!req.authUser) throw new ApiError(401, 'UNAUTHORIZED', 'Authentication is required');
  const result = await deleteNote(req.authUser.userId, String(req.params.id));
  return sendSuccess(req, res, 200, 'Note deleted', result);
}

export async function generateNoteHandler(req: Request, res: Response): Promise<Response> {
  if (!req.authUser) throw new ApiError(401, 'UNAUTHORIZED', 'Authentication is required');
  const data = await generateAINoteDraft(
    req.authUser.userId,
    req.authUser.subscriptionTier,
    req.body as GenerateNoteInput,
  );
  return sendSuccess(req, res, 200, 'AI note draft generated', data);
}
