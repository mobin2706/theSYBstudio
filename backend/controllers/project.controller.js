import Project from '../models/Project.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';

// @desc    Get all projects
// @route   GET /api/v1/projects
// @access  Public
export const getProjects = async (req, res, next) => {
  try {
    // Pagination and basic filtering
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const startIndex = (page - 1) * limit;

    const query = {};
    if (req.query.category) {
      query.category = req.query.category;
    }

    const total = await Project.countDocuments(query);
    const projects = await Project.find(query).skip(startIndex).limit(limit).sort('-createdAt');

    const pagination = {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit)
    };

    sendSuccess(res, 200, 'Projects retrieved successfully', { projects, pagination });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single project
// @route   GET /api/v1/projects/:id
// @access  Public
export const getProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return sendError(res, 404, 'Project not found');
    }

    sendSuccess(res, 200, 'Project retrieved successfully', project);
  } catch (error) {
    next(error);
  }
};

// @desc    Create new project
// @route   POST /api/v1/projects
// @access  Private/Admin
export const createProject = async (req, res, next) => {
  try {
    // Add user to req.body
    req.body.user = req.user.id;
    
    // If multer uploaded a file, use its path
    if (req.file) {
      req.body.image = `/uploads/${req.file.filename}`;
    }

    const project = await Project.create(req.body);

    sendSuccess(res, 201, 'Project created successfully', project);
  } catch (error) {
    next(error);
  }
};

// @desc    Update project
// @route   PUT /api/v1/projects/:id
// @access  Private/Admin
export const updateProject = async (req, res, next) => {
  try {
    let project = await Project.findById(req.params.id);

    if (!project) {
      return sendError(res, 404, 'Project not found');
    }

    if (req.file) {
      req.body.image = `/uploads/${req.file.filename}`;
    }

    project = await Project.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    sendSuccess(res, 200, 'Project updated successfully', project);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete project
// @route   DELETE /api/v1/projects/:id
// @access  Private/Admin
export const deleteProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return sendError(res, 404, 'Project not found');
    }

    await project.deleteOne(); // replace project.remove() which is deprecated

    sendSuccess(res, 200, 'Project deleted successfully', {});
  } catch (error) {
    next(error);
  }
};
