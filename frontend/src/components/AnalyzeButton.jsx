import { LoaderCircle, Sparkles } from "lucide-react";
import { Button } from "./ui/button";

export default function AnalyzeButton({ disabled, isLoading, onClick }) {
  return (
    <Button
      size="lg"
      className="min-w-[220px] rounded-2xl"
      disabled={disabled || isLoading}
      onClick={onClick}
    >
      {isLoading ? (
        <>
          <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
          Analyzing...
        </>
      ) : (
        <>
          <Sparkles className="mr-2 h-4 w-4" />
          Analyze Resume
        </>
      )}
    </Button>
  );
}
