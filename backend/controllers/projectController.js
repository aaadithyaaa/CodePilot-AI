const fs = require('fs');
const path = require('path');
const Project = require('../models/Project');
const { analyzeProject } = require('../utils/analysisRunner');

function parseIssueList(value) {
  if (Array.isArray(value)) {
    return value;
  }

  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) {
      return [];
    }

    try {
      const parsed = JSON.parse(trimmed);
      return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
      return [];
    }
  }

  return [];
}

function normalizeSecurityIssues(security) {
  if (!security || typeof security !== 'object') {
    return { score: 0, riskLevel: 'Low', issues: [], totalIssues: 0 };
  }

  const issueList = parseIssueList(security.issues);
  const normalizedIssues = issueList
    .filter(Boolean)
    .map((issue) => {
      if (!issue || typeof issue !== 'object') {
        return null;
      }

      return {
        severity: issue.severity || 'Low',
        type: issue.type || 'Unknown',
        file: issue.file || '',
        line: typeof issue.line === 'number' ? issue.line : 0,
        description: issue.description || '',
        recommendation: issue.recommendation || '',
      };
    })
    .filter(Boolean);

  return {
    score: typeof security.score === 'number' ? security.score : 0,
    riskLevel: security.riskLevel || 'Low',
    issues: normalizedIssues,
    totalIssues: normalizedIssues.length,
  };
}

function normalizeProject(project) {
  if (!project) return project;
  const plain = project.toObject ? project.toObject() : project;
  if (plain.security) {
    plain.security = normalizeSecurityIssues(plain.security);
  }
  return plain;
}

exports.uploadProject = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No project ZIP file was uploaded' });
    }

    const projectName = req.body.name || path.basename(req.file.originalname, '.zip');

    const project = await Project.create({
      user: req.user._id,
      name: projectName,
      originalFileName: req.file.originalname,
      status: 'uploaded',
    });

    project.status = 'processing';
    await project.save();

    try {
      const { analysis, reportPdfPath } = await analyzeProject(
        project._id.toString(),
        req.file.path,
        projectName
      );

      console.log('analysis security payload', JSON.stringify(analysis.security));
      project.overview = analysis.overview;
      project.folderStructure = analysis.folderStructure;
      project.statistics = analysis.statistics;
      project.codeQuality = analysis.codeQuality;
      project.security = normalizeSecurityIssues(analysis.security);
      project.duplicates = analysis.duplicates;
      project.suggestions = analysis.suggestions;
      project.reportPdfPath = reportPdfPath;
      project.status = 'completed';
      project.errorMessage = '';
      await project.save();

      return res.status(201).json({ project });
    } catch (analysisErr) {
      project.status = 'failed';
      project.errorMessage = analysisErr.message || 'Analysis failed';
      await project.save();
      console.error('Analysis failed:', analysisErr);

      return res.status(500).json({
        message: 'Analysis failed while processing the uploaded project',
        details: analysisErr.message || 'Unknown analysis error',
        project: project.toObject ? project.toObject() : project,
      });
    }
  } catch (err) {
    console.error('Upload failed:', err);
    return next(err);
  }
};

exports.listProjects = async (req, res, next) => {
  try {
    const projects = await Project.find({ user: req.user._id })
      .select(
        'name status createdAt overview.primaryLanguage overview.languages overview.totalFiles codeQuality.score security.score security.riskLevel duplicates.duplicatePercentage suggestions'
      )
      .sort({ createdAt: -1 });
    res.json({ projects: projects.map(normalizeProject) });
  } catch (err) {
    next(err);
  }
};

exports.getProject = async (req, res, next) => {
  try {
    const project = await Project.findOne({ _id: req.params.id, user: req.user._id });
    if (!project) return res.status(404).json({ message: 'Project not found' });
    res.json({ project: normalizeProject(project) });
  } catch (err) {
    next(err);
  }
};

exports.deleteProject = async (req, res, next) => {
  try {
    const project = await Project.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!project) return res.status(404).json({ message: 'Project not found' });

    if (project.reportPdfPath && fs.existsSync(project.reportPdfPath)) {
      fs.unlinkSync(project.reportPdfPath);
    }
    res.json({ message: 'Project deleted successfully' });
  } catch (err) {
    next(err);
  }
};

exports.downloadReport = async (req, res, next) => {
  try {
    const project = await Project.findOne({ _id: req.params.id, user: req.user._id });
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (!project.reportPdfPath || !fs.existsSync(project.reportPdfPath)) {
      return res.status(404).json({ message: 'The PDF report is not available for this project yet.' });
    }

    const safeName = (project.name || 'codepilot')
      .replace(/[^a-z0-9]+/gi, '-')
      .replace(/(^-|-$)/g, '')
      .toLowerCase() || 'codepilot';

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${safeName}-report.pdf"`);
    res.download(project.reportPdfPath, `${safeName}-report.pdf`);
  } catch (err) {
    next(err);
  }
};

exports.renameProject = async (req, res, next) => {
  try {
    const { name } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'Project name is required' });
    }

    const project = await Project.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { $set: { name: name.trim() } },
      { new: true }
    );

    if (!project) return res.status(404).json({ message: 'Project not found' });
    res.json({ project });
  } catch (err) {
    next(err);
  }
};
