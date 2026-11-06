const Project = require('../models/Project');

// @desc    Create a new project
// @route   POST /api/projects
// @access  Private (Admin, Manager)
const createProject = async (req, res) => {
  try {
    const { name, description, teamMembers } = req.body;

    const project = await Project.create({
      name,
      description,
      manager: req.user._id, // Set the logged-in user as the manager
      teamMembers,
    });

    res.status(201).json(project);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Get all projects
// @route   GET /api/projects
// @access  Private (All Roles)
const getProjects = async (req, res) => {
  try {
    const projects = await Project.find()
      .populate('manager', 'name email')
      .populate('teamMembers', 'name email');
    res.status(200).json(projects);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Update a project
// @route   PUT /api/projects/:id
// @access  Private (Admin, Manager)
const updateProject = async (req, res) => {
  try {
    const { name, description, status, teamMembers } = req.body;
    
    let project = await Project.findById(req.params.id);
    
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Update fields
    project.name = name || project.name;
    project.description = description || project.description;
    if (status) project.status = status;
    if (teamMembers) project.teamMembers = teamMembers;

    const updatedProject = await project.save();
    res.status(200).json(updatedProject);
  } catch (error) {
    res.status(500).json({ message: 'Server Error updating project', error: error.message });
  }
};

// @desc    Delete a project
// @route   DELETE /api/projects/:id
// @access  Private (Admin, Manager)
const deleteProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    await project.deleteOne(); // Project ডিলিট করে দেওয়া হলো
    res.status(200).json({ message: 'Project deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server Error deleting project', error: error.message });
  }
};

module.exports = { createProject, getProjects, updateProject, deleteProject };