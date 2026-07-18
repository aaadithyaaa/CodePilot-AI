const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true },
    originalFileName: { type: String },
    status: {
      type: String,
      enum: ['uploaded', 'processing', 'completed', 'failed'],
      default: 'uploaded',
    },
    errorMessage: { type: String, default: '' },

    // High level overview
    overview: {
      totalFiles: Number,
      totalFolders: Number,
      totalLinesOfCode: Number,
      primaryLanguage: String,
      languages: [{ name: String, files: Number, lines: Number, percentage: Number }],
      frameworks: [String],
      technologies: [String],
      sizeBytes: Number,
    },

    // Folder structure tree (nested)
    folderStructure: { type: mongoose.Schema.Types.Mixed },

    // Project statistics
    statistics: {
      totalFiles: Number,
      totalFolders: Number,
      totalLinesOfCode: Number,
      totalCodeLines: Number,
      totalCommentLines: Number,
      totalBlankLines: Number,
      commentRatio: Number,
      averageFileSize: Number,
      largestFiles: [{ path: String, lines: Number, sizeBytes: Number }],
      fileTypeDistribution: [{ extension: String, count: Number }],
    },

    // Code quality
    codeQuality: {
      score: Number, // 0-100
      maintainabilityIndex: Number,
      averageComplexity: Number,
      complexFunctions: [
        { file: String, functionName: String, complexity: Number, line: Number },
      ],
      namingIssues: [{ file: String, line: Number, issue: String }],
      longFunctions: [{ file: String, functionName: String, lines: Number, line: Number }],
      documentationScore: Number,
      grade: String, // A-F
    },

    // Security
    security: {
      score: Number,
      riskLevel: { type: String, enum: ['Low', 'Medium', 'High', 'Critical'] },
      issues: {
        type: [
          {
            severity: { type: String, enum: ['Low', 'Medium', 'High', 'Critical'], default: 'Low' },
            type: { type: String, default: 'Unknown' },
            file: { type: String, default: '' },
            line: { type: Number, default: 0 },
            description: { type: String, default: '' },
            recommendation: { type: String, default: '' },
          },
        ],
        default: [],
      },
      totalIssues: { type: Number, default: 0 },
    },

    // Duplicate code
    duplicates: {
      duplicateBlocks: Number,
      duplicatePercentage: Number,
      groups: [
        {
          lines: Number,
          occurrences: [{ file: String, startLine: Number, endLine: Number }],
        },
      ],
    },

    // AI-style suggestions
    suggestions: [
      {
        category: String,
        priority: { type: String, enum: ['Low', 'Medium', 'High'] },
        title: String,
        description: String,
      },
    ],

    reportPdfPath: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Project', projectSchema);
