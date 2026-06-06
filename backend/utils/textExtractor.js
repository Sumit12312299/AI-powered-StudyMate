const fs = require('fs');
const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');

/**
 * Extracts raw text from an uploaded file based on its type.
 * @param {string} filePath - Absolute path to the file.
 * @param {string} fileType - Extension / type of the file ('pdf', 'docx', 'txt').
 * @returns {Promise<string>} Extracted text.
 */
const extractTextFromFile = async (filePath, fileType) => {
  if (!fs.existsSync(filePath)) {
    throw new Error('File does not exist on disk');
  }

  try {
    switch (fileType) {
      case 'pdf': {
        const fileBuffer = fs.readFileSync(filePath);
        const data = await pdfParse(fileBuffer);
        return data.text || '';
      }
      case 'docx': {
        const result = await mammoth.extractRawText({ path: filePath });
        return result.value || '';
      }
      case 'txt': {
        return fs.readFileSync(filePath, 'utf-8');
      }
      default:
        throw new Error('Unsupported file type');
    }
  } catch (error) {
    console.error(`Error during text extraction: ${error.message}`);
    throw new Error(`Failed to extract text from file: ${error.message}`);
  }
};

module.exports = { extractTextFromFile };
