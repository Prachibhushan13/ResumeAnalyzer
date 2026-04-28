import { FileText, UploadCloud } from "lucide-react";
import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { cn } from "../lib/utils";

export default function FileUpload({ file, onFileChange, error }) {
  const inputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFiles = (selectedFile) => {
    if (!selectedFile) return;
    onFileChange(selectedFile);
  };

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Upload Resume</CardTitle>
        <CardDescription>PDF only. Drag and drop or browse your file.</CardDescription>
      </CardHeader>
      <CardContent>
        <motion.div
          whileHover={{ y: -2 }}
          onClick={() => inputRef.current?.click()}
          onDragOver={(event) => {
            event.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setIsDragging(false);
            handleFiles(event.dataTransfer.files?.[0]);
          }}
          className={cn(
            "flex min-h-[280px] cursor-pointer flex-col items-center justify-center rounded-[28px] border border-dashed px-6 text-center transition-all",
            isDragging
              ? "border-primary bg-primary/5"
              : "border-border bg-background/50 hover:border-primary/50 hover:bg-secondary/40",
          )}
        >
          <input
            ref={inputRef}
            type="file"
            accept="application/pdf,.pdf"
            className="hidden"
            onChange={(event) => handleFiles(event.target.files?.[0])}
          />
          <div className="mb-5 rounded-2xl bg-primary/10 p-4 text-primary">
            <UploadCloud className="h-8 w-8" />
          </div>
          <p className="text-base font-semibold">
            {file ? "Resume attached" : "Drop your resume here"}
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            {file ? file.name : "Click to select a PDF file"}
          </p>

          {file && (
            <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-secondary px-4 py-2 text-sm">
              <FileText className="h-4 w-4" />
              <span className="max-w-[220px] truncate">{file.name}</span>
            </div>
          )}
        </motion.div>
        {error ? <p className="mt-3 text-sm text-danger">{error}</p> : null}
      </CardContent>
    </Card>
  );
}
