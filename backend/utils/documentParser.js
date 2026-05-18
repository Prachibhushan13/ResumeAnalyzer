import pdf from "pdf-parse";
import mammoth from "mammoth";

/**
 * Extracts raw text from a PDF file buffer.
 * @param {Buffer} buffer 
 * @returns {Promise<string>}
 */
export const extractTextFromPdf = async (buffer) => {
  try {
    const data = await pdf(buffer);
    return data.text?.replace(/\u0000/g, " ").trim() || "";
  } catch (err) {
    const error = new Error("Failed to parse PDF document. It might be corrupted or in an invalid format.");
    error.status = 400;
    throw error;
  }
};

/**
 * Extracts raw text from a DOCX file buffer.
 * @param {Buffer} buffer 
 * @returns {Promise<string>}
 */
export const extractTextFromDocx = async (buffer) => {
  try {
    const result = await mammoth.extractRawText({ buffer });
    return result.value?.trim() || "";
  } catch (err) {
    const error = new Error("Failed to parse DOCX document. It might be corrupted or in an invalid format.");
    error.status = 400;
    throw error;
  }
};
