import type { Request, Response } from 'express';
import {
  addStudyTask,
  confirmAIDraftTasks,
  deleteStudyTask,
  generateAIPlanDraft,
  getStudyPlan,
  updatePlanSettingsAndExams,
  updateStudyTask,
} from '../services/planner.service.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/apiResponse.js';
import type {
  ConfirmDraftInput,
  CreateTaskInput,
  GeneratePlanInput,
  UpdateExamsInput,
  UpdateTaskInput,
} from '../validators/planner.validator.js';

export async function getPlanHandler(req: Request, res: Response): Promise<Response> {
  if (!req.authUser) throw new ApiError(401, 'UNAUTHORIZED', 'Authentication is required');
  const data = await getStudyPlan(req.authUser.userId, {
    subjectName: req.query.subjectName ? String(req.query.subjectName) : undefined,
    status: req.query.status ? String(req.query.status) : undefined,
    from: req.query.from ? String(req.query.from) : undefined,
    to: req.query.to ? String(req.query.to) : undefined,
  });
  return sendSuccess(req, res, 200, 'Study plan retrieved', data);
}

export async function createTaskHandler(req: Request, res: Response): Promise<Response> {
  if (!req.authUser) throw new ApiError(401, 'UNAUTHORIZED', 'Authentication is required');
  const data = await addStudyTask(req.authUser.userId, req.body as CreateTaskInput);
  return sendSuccess(req, res, 201, 'Study task created', data);
}

export async function updateTaskHandler(req: Request, res: Response): Promise<Response> {
  if (!req.authUser) throw new ApiError(401, 'UNAUTHORIZED', 'Authentication is required');
  const data = await updateStudyTask(
    req.authUser.userId,
    String(req.params.taskId),
    req.body as UpdateTaskInput,
  );
  return sendSuccess(req, res, 200, 'Study task updated', data);
}

export async function deleteTaskHandler(req: Request, res: Response): Promise<Response> {
  if (!req.authUser) throw new ApiError(401, 'UNAUTHORIZED', 'Authentication is required');
  const result = await deleteStudyTask(req.authUser.userId, String(req.params.taskId));
  return sendSuccess(req, res, 200, 'Study task deleted', result);
}

export async function updateExamsHandler(req: Request, res: Response): Promise<Response> {
  if (!req.authUser) throw new ApiError(401, 'UNAUTHORIZED', 'Authentication is required');
  const data = await updatePlanSettingsAndExams(
    req.authUser.userId,
    req.body as UpdateExamsInput,
  );
  return sendSuccess(req, res, 200, 'Study plan settings updated', data);
}

export async function generatePlanHandler(req: Request, res: Response): Promise<Response> {
  if (!req.authUser) throw new ApiError(401, 'UNAUTHORIZED', 'Authentication is required');
  const data = await generateAIPlanDraft(
    req.authUser.userId,
    req.authUser.subscriptionTier,
    req.body as GeneratePlanInput,
  );
  return sendSuccess(req, res, 200, 'AI study plan draft generated', data);
}

export async function confirmDraftHandler(req: Request, res: Response): Promise<Response> {
  if (!req.authUser) throw new ApiError(401, 'UNAUTHORIZED', 'Authentication is required');
  const data = await confirmAIDraftTasks(
    req.authUser.userId,
    req.body as ConfirmDraftInput,
  );
  return sendSuccess(req, res, 201, 'AI study plan saved', data);
}
