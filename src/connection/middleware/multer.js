
import multer from "multer";
import { randomUUID } from "crypto";
import fs from "node:fs";

export const multerLocal = ({ customPath = "general", customTypes = [] } = {}) => {
  const fullPath = `uploads/${customPath}`;
  
  if (!fs.existsSync(fullPath)) {
    fs.mkdirSync(fullPath, { recursive: true });
  }

  const storage = multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, fullPath);
    },
    filename: (req, file, cb) => {
      cb(null, randomUUID() + "__" + file.originalname);
    },
  });

  const fileFilter = (req, file, cb) => {
    if (!customTypes.includes(file.mimetype)) {
      cb(new Error(`invalid file!`));
    } else {
      cb(null, true);
    }
  };

  return multer({ storage, fileFilter });
};