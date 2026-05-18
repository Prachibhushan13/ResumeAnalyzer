import { CheckSquare, Star } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";

function Section({ icon: Icon, title, items, isDanger }) {
  return (
    <div className="rounded-2xl border border-border bg-background/40 p-4">
      <div className="mb-3 flex items-center gap-2">
        <Icon className={`h-4 w-4 ${isDanger ? "text-red-500" : "text-primary"}`} />
        <h4 className="font-semibold">{title}</h4>
      </div>
      {items?.length ? (
        <ul className="space-y-2 text-sm text-muted-foreground">
          {items.map((item) => (
            <li key={item} className="flex gap-2 select-text">
              <span className={`mt-[7px] h-1.5 w-1.5 rounded-full ${isDanger ? "bg-red-500" : "bg-primary"}`} />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted-foreground">No items returned.</p>
      )}
    </div>
  );
}

export default function SuggestionsPanel({ strengths = [], improvements = [], summary }) {
  return (
    <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
      
      {/* Strengths & Improvements Card */}
      <Card>
        <CardHeader>
          <CardTitle>Strengths & Areas of Improvement</CardTitle>
          <CardDescription>Actionable insights designed to optimize ATS fit and impress hiring teams.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          <Section icon={Star} title="Key Strengths" items={strengths} isDanger={false} />
          <Section icon={CheckSquare} title="Areas to Improve" items={improvements} isDanger={true} />
        </CardContent>
      </Card>

      {/* Recruiter Summary Card */}
      <Card>
        <CardHeader>
          <CardTitle>Recruiter Summary</CardTitle>
          <CardDescription>Professional verdict of role alignment.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-2xl border border-border bg-background/40 p-4 text-sm leading-7 text-muted-foreground select-text">
            {summary || "No summary analysis available."}
          </div>
        </CardContent>
      </Card>
      
    </div>
  );
}
