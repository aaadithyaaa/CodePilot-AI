const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');

const uploadBaseDir = process.env.UPLOAD_PATH
  ? path.isAbsolute(process.env.UPLOAD_PATH)
    ? process.env.UPLOAD_PATH
    : path.join(__dirname, '..', process.env.UPLOAD_PATH)
  : path.join(__dirname, '..', 'uploads');
const uploadDir = path.join(uploadBaseDir, 'projects');
fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const id = uuidv4();
    cb(null, `${id}-${file.originalname}`);
  },
});

function fileFilter(req, file, cb) {
  const allowed = ['.zip'];
  const ext = path.extname(file.originalname).toLowerCase();
  if (!allowed.includes(ext)) {
    return cb(new Error('Only .zip project archives are allowed'));
  }
  cb(null, true);
}

const maxSizeMb = parseInt(process.env.UPLOAD_MAX_SIZE_MB || '200', 10);

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: maxSizeMb * 1024 * 1024 },
});

module.exports = upload;
