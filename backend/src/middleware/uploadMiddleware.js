const multer = require('multer');
const path = require('path');
const fs = require('fs');

const postersDir = path.join(__dirname, '..', '..', 'uploads', 'posters');
fs.mkdirSync(postersDir, { recursive: true });

const extByType = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' };

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, postersDir),
  filename: (req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `poster-${unique}${extByType[file.mimetype]}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024, files: 1 }, // 2 MB, one file
  fileFilter: (req, file, cb) => {
    if (extByType[file.mimetype]) return cb(null, true);
    cb(new Error('Only JPG, PNG or WEBP images are allowed'));
  },
});

// The browser-sent mimetype can be faked, so also check the real file signature
const looksLikeImage = (filePath) => {
  const head = Buffer.alloc(12);
  const fd = fs.openSync(filePath, 'r');
  fs.readSync(fd, head, 0, 12, 0);
  fs.closeSync(fd);
  const isJpeg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
  const isPng = head.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]));
  const isWebp = head.subarray(0, 4).toString() === 'RIFF' && head.subarray(8, 12).toString() === 'WEBP';
  return isJpeg || isPng || isWebp;
};

// Use before validation: accepts one file in the form field "poster"
exports.uploadPoster = (req, res, next) => {
  upload.single('poster')(req, res, (err) => {
    if (err) {
      const message = err.code === 'LIMIT_FILE_SIZE' ? 'Poster must be 2 MB or smaller' : err.message;
      return res.status(400).json({ message });
    }
    if (req.file && !looksLikeImage(req.file.path)) {
      fs.unlink(req.file.path, () => {});
      return res.status(400).json({ message: 'The uploaded file is not a valid image' });
    }
    next();
  });
};

// Full URL that the frontend can use directly in <img src="...">
exports.posterUrlFor = (req) => `${req.protocol}://${req.get('host')}/uploads/posters/${req.file.filename}`;

// Delete a poster from disk (only files inside uploads/posters)
exports.removePoster = (url) => {
  if (!url || !url.includes('/uploads/posters/')) return;
  fs.unlink(path.join(postersDir, path.basename(url)), () => {});
};

// Delete the file that was just uploaded in this request (used when the request fails)
exports.discardUpload = (req) => {
  if (req.file) fs.unlink(req.file.path, () => {});
};