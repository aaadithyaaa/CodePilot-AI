const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');
const unzipper = require('unzipper');

const ANALYSIS_ENGINE_DIR = path.join(__dirname, '..', '..', 'analysis-engine');
const EXTRACT_ROOT = path.join(__dirname, '..', 'uploads', 'extracted');
const RESULTS_ROOT = path.join(__dirname, '..', 'uploads', 'results');
const REPORTS_ROOT = path.join(__dirname, '..', 'uploads', 'reports');

fs.mkdirSync(EXTRACT_ROOT, { recursive: true });
fs.mkdirSync(RESULTS_ROOT, { recursive: true });
fs.mkdirSync(REPORTS_ROOT, { recursive: true });

function runPython(scriptPath, args) {
  return new Promise((resolve, reject) => {
    const bin = process.env.PYTHON_PATH || process.env.PYTHON_BIN || 'python3';
    const proc = spawn(bin, [scriptPath, ...args]);
    let stderr = '';
    proc.stderr.on('data', (d) => (stderr += d.toString()));
    proc.on('close', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`Python process exited with code ${code}: ${stderr}`));
    });
    proc.on('error', reject);
  });
}

async function extractZip(zipPath, destDir) {
  fs.mkdirSync(destDir, { recursive: true });
  await fs
    .createReadStream(zipPath)
    .pipe(unzipper.Extract({ path: destDir }))
    .promise();
}

/**
 * Runs the full analysis pipeline for a given project.
 * @param {string} projectId - Mongo project _id (string)
 * @param {string} zipPath - absolute path to the uploaded zip file
 * @param {string} projectName - human-readable project name (used in PDF report)
 * @returns {Promise<{analysis: object, reportPdfPath: string}>}
 */
async function analyzeProject(projectId, zipPath, projectName) {
  const extractDir = path.join(EXTRACT_ROOT, projectId);
  const resultJsonPath = path.join(RESULTS_ROOT, `${projectId}.json`);
  const reportPdfPath = path.join(REPORTS_ROOT, `${projectId}.pdf`);

  await extractZip(zipPath, extractDir);

  await runPython(path.join(ANALYSIS_ENGINE_DIR, 'analyze.py'), [extractDir, resultJsonPath]);

  const analysis = JSON.parse(fs.readFileSync(resultJsonPath, 'utf-8'));

  await runPython(path.join(ANALYSIS_ENGINE_DIR, 'generate_report.py'), [
    resultJsonPath,
    projectName,
    reportPdfPath,
  ]);

  return { analysis, reportPdfPath };
}

module.exports = { analyzeProject };
