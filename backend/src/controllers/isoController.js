import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import https from "https";
import http from "http";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ISO storage directory
const ISO_DIR = path.join(__dirname, "../../database/isos");

// Ensure ISO directory exists
if (!fs.existsSync(ISO_DIR)) {
  fs.mkdirSync(ISO_DIR, { recursive: true });
}

// Download ISO from URL
export const downloadISO = async (req, res) => {
  try {
    const { url } = req.body;

    if (!url) {
      return res
        .status(400)
        .json({ success: false, message: "URL is required" });
    }

    // Extract filename from URL
    const filename = path.basename(new URL(url).pathname) || "image.iso";
    const filepath = path.join(ISO_DIR, filename);

    // Check if ISO already exists
    if (fs.existsSync(filepath)) {
      return res.status(200).json({
        success: true,
        data: { path: filepath, filename },
        message: "ISO already exists",
      });
    }

    // Download ISO
    const protocol = url.startsWith("https") ? https : http;

    return new Promise((resolve, reject) => {
      const file = fs.createWriteStream(filepath);

      protocol
        .get(url, (response) => {
          response.pipe(file);

          file.on("finish", () => {
            file.close();
            res.status(200).json({
              success: true,
              data: { path: filepath, filename },
              message: "ISO downloaded successfully",
            });
            resolve();
          });
        })
        .on("error", (err) => {
          fs.unlink(filepath, () => {}); // Delete incomplete file
          console.error("Download error:", err);
          res.status(500).json({
            success: false,
            message: "Failed to download ISO",
            error: err.message,
          });
          reject(err);
        });
    });
  } catch (error) {
    console.error("Error downloading ISO:", error);
    res.status(500).json({
      success: false,
      message: "Failed to process ISO download",
      error: error.message,
    });
  }
};

// Upload ISO file
export const uploadISO = async (req, res) => {
  try {
    if (!req.file) {
      return res
        .status(400)
        .json({ success: false, message: "No file uploaded" });
    }

    // Validate file extension
    const filename = req.file.originalname;
    if (!filename.toLowerCase().endsWith(".iso")) {
      return res
        .status(400)
        .json({ success: false, message: "Only .iso files are allowed" });
    }

    // Move file to ISO directory
    const filepath = path.join(ISO_DIR, filename);

    // Check if file already exists
    if (fs.existsSync(filepath)) {
      // Remove the temporary file
      fs.unlinkSync(req.file.path);
      return res.status(200).json({
        success: true,
        data: { path: filepath, filename },
        message: "ISO file already exists",
      });
    }

    // Move file
    fs.renameSync(req.file.path, filepath);

    res.status(201).json({
      success: true,
      data: { path: filepath, filename },
      message: "ISO uploaded successfully",
    });
  } catch (error) {
    console.error("Error uploading ISO:", error);
    res.status(500).json({
      success: false,
      message: "Failed to upload ISO",
      error: error.message,
    });
  }
};

// Get all ISOs
export const getAllISOs = async (req, res) => {
  try {
    const files = fs.readdirSync(ISO_DIR);
    const isos = files
      .filter((file) => file.toLowerCase().endsWith(".iso"))
      .map((file) => ({
        filename: file,
        path: path.join(ISO_DIR, file),
        size: fs.statSync(path.join(ISO_DIR, file)).size,
      }));

    res.status(200).json({
      success: true,
      data: isos,
    });
  } catch (error) {
    console.error("Error getting ISOs:", error);
    res.status(500).json({
      success: false,
      message: "Failed to retrieve ISOs",
      error: error.message,
    });
  }
};

// Delete ISO
export const deleteISO = async (req, res) => {
  try {
    const { filename } = req.params;
    const filepath = path.join(ISO_DIR, filename);

    // Security check: ensure path is within ISO directory
    if (!filepath.startsWith(ISO_DIR)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid ISO path" });
    }

    if (!fs.existsSync(filepath)) {
      return res.status(404).json({ success: false, message: "ISO not found" });
    }

    fs.unlinkSync(filepath);

    res.status(200).json({
      success: true,
      message: "ISO deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting ISO:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete ISO",
      error: error.message,
    });
  }
};
