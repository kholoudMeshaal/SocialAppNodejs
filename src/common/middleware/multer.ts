import multer from "multer";
import { randomUUID } from "node:crypto";
import fs from "node:fs";

export const multerLocal = ({
  customPath = "general",
  customTypes = [],
}: { customPath?: string; customTypes?: string[] } = {}) => {
  const fullPath = `uploads/${customPath}`;
  fs.mkdirSync(fullPath, { recursive: true });

  const storage = multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, fullPath),
    filename: (_req, file, cb) => cb(null, `${randomUUID()}__${file.originalname}`),
  });

  const fileFilter: multer.Options["fileFilter"] = (_req, file, cb) => {
    if (!customTypes.includes(file.mimetype)) {
      cb(new Error("invalid file!", { cause: 400 }));
    } else {
      cb(null, true);
    }
  };

  return multer({ storage, fileFilter });
};