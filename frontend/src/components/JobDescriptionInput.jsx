import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Textarea } from "./ui/textarea";

const placeholder = `Example:
Senior Frontend Engineer

Requirements:
- 4+ years with React and TypeScript
- Experience building design systems
- Strong understanding of performance optimization
- Familiarity with Node.js and REST APIs
- Experience collaborating with product and design teams`;

export default function JobDescriptionInput({ value, onChange }) {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Job Description</CardTitle>
        <CardDescription>Paste the full role description for the best ATS comparison.</CardDescription>
      </CardHeader>
      <CardContent>
        <Textarea
          className="min-h-[280px] resize-none"
          placeholder={placeholder}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      </CardContent>
    </Card>
  );
}
