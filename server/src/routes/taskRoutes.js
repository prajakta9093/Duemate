/**
 * taskRoutes.js – Protected routes for Tasks and task attachments.
 */
import { Router } from 'express';
import { body, param, query } from 'express-validator';
import * as taskController from '../controllers/taskController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import { uploadAttachmentMiddleware } from '../middleware/uploadMiddleware.js';

const router = Router();

// All task routes require authentication and scope queries to req.userId
router.use(protect);

const taskIdParam = param('id').isMongoId().withMessage('Invalid task ID');
const attachmentIdParam = param('attachmentId').isMongoId().withMessage('Invalid attachment ID');

const listValidation = [
  query('status')
    .optional({ values: 'falsy' })
    .isIn(['todo', 'in-progress', 'completed', 'overdue'])
    .withMessage('Invalid status filter'),
  query('priority')
    .optional({ values: 'falsy' })
    .isIn(['low', 'medium', 'high', 'urgent'])
    .withMessage('Invalid priority filter'),
  query('sortBy')
    .optional({ values: 'falsy' })
    .isIn(['deadline', 'priority', 'createdAt', 'updatedAt', 'title'])
    .withMessage('Invalid sort field'),
  query('sortOrder')
    .optional({ values: 'falsy' })
    .isIn(['asc', 'desc'])
    .withMessage('Invalid sort order'),
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be >= 1'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be 1–100'),
];

const createValidation = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Task title is required')
    .isLength({ max: 200 })
    .withMessage('Task title must be at most 200 characters'),
  body('description')
    .optional()
    .isString()
    .isLength({ max: 5000 })
    .withMessage('Description must be at most 5000 characters'),
  body('startDate')
    .optional({ values: 'null' })
    .isISO8601()
    .withMessage('Invalid start date'),
  body('deadline')
    .optional({ values: 'null' })
    .isISO8601()
    .withMessage('Invalid deadline date'),
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high', 'urgent'])
    .withMessage('Priority must be low, medium, high, or urgent'),
  body('status')
    .optional()
    .isIn(['todo', 'in-progress', 'completed'])
    .withMessage('Status must be todo, in-progress, or completed'),
  body('category')
    .optional()
    .isString()
    .trim()
    .isLength({ max: 60 })
    .withMessage('Category must be at most 60 characters'),
  body('tags').optional().isArray().withMessage('Tags must be an array of strings'),
];

const updateValidation = [
  taskIdParam,
  body('title')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Task title cannot be empty')
    .isLength({ max: 200 })
    .withMessage('Task title must be at most 200 characters'),
  body('description')
    .optional()
    .isString()
    .isLength({ max: 5000 })
    .withMessage('Description must be at most 5000 characters'),
  body('startDate')
    .optional({ values: 'null' })
    .isISO8601()
    .withMessage('Invalid start date'),
  body('deadline')
    .optional({ values: 'null' })
    .isISO8601()
    .withMessage('Invalid deadline date'),
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high', 'urgent'])
    .withMessage('Priority must be low, medium, high, or urgent'),
  body('status')
    .optional()
    .isIn(['todo', 'in-progress', 'completed'])
    .withMessage('Status must be todo, in-progress, or completed'),
  body('category')
    .optional()
    .isString()
    .trim()
    .isLength({ max: 60 })
    .withMessage('Category must be at most 60 characters'),
  body('tags').optional().isArray().withMessage('Tags must be an array of strings'),
];

router.get('/', listValidation, validate, taskController.listTasks);
router.post('/', createValidation, validate, taskController.createTask);
router.get('/:id', taskIdParam, validate, taskController.getTaskById);
router.patch('/:id', updateValidation, validate, taskController.updateTask);
router.delete('/:id', taskIdParam, validate, taskController.deleteTask);

router.post(
  '/:id/attachments',
  taskIdParam,
  validate,
  uploadAttachmentMiddleware,
  taskController.addAttachment,
);
router.delete(
  '/:id/attachments/:attachmentId',
  taskIdParam,
  attachmentIdParam,
  validate,
  taskController.removeAttachment,
);

export default router;
