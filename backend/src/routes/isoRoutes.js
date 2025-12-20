import express from "express";
import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";
import {
  downloadISO,
  uploadISO,
  getAllISOs,
  deleteISO,
} from "../controllers/isoController.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, "../../uploads"));
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    if (file.originalname.toLowerCase().endsWith(".iso")) {
      cb(null, true);
    } else {
      cb(new Error("Only .iso files are allowed"));
    }
  },
});

// Download ISO from URL
router.post("/download", downloadISO);

// Upload ISO file
router.post("/upload", upload.single("iso"), uploadISO);

// Get all ISOs
router.get("/", getAllISOs);

// Delete ISO
router.delete("/:filename", deleteISO);

export default router;
