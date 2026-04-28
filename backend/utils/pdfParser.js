import pdf from "pdf-parse";

export const extractTextFromPdf = async (buffer) => {
  try {
    const data = await pdf(buffer);
    return data.text?.replace(/\u0000/g, " ").trim() || "";
  } catch {
    const error = new Error("Invalid PDF");
    error.status = 400;
    throw error;
  }
};
