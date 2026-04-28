import { CheckSquare, FileWarning } from "lucide-react";
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";

function Section({ icon: Icon, title, items }) {
  return (
    <div className="rounded-2xl border border-border bg-background/40 p-4">
      <div className="mb-3 flex items-center gap-2">
        <Icon className="h-4 w-4 text-primary" />
        <h4 className="font-semibold">{title}</h4>
      </div>
      {items?.length ? (
        <ul className="space-y-2 text-sm text-muted-foreground">
          {items.map((item) => (
            <li key={item} className="flex gap-2">
              <span className="mt-[7px] h-1.5 w-1.5 rounded-full bg-primary" />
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

export default function SuggestionsPanel({
  analysis,
  onImproveResume,
  improvingResume,
  improvements,
}) {
  return (
    <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-4">
            <div>
              <CardTitle>Improvement Roadmap</CardTitle>
              <CardDescription>Actionable changes to raise ATS relevance and recruiter confidence.</CardDescription>
            </div>
            <Button variant="outline" onClick={onImproveResume} disabled={improvingResume}>
              {improvingResume ? "Improving..." : "Improve Resume"}
            </Button>
          </div>
        </CardHeader>
        <CardContent className="grid gap-4">
          <Section icon={FileWarning} title="Experience Gaps" items={analysis.experience_gap} />
          <Section icon={CheckSquare} title="Suggestions" items={analysis.suggestions} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Final Verdict</CardTitle>
          <CardDescription>Recruiter-style summary of role fit.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-2xl border border-border bg-background/40 p-4 text-sm leading-7 text-muted-foreground">
            {analysis.final_verdict}
          </div>

          {improvements ? (
            <div className="space-y-4">
              <div className="rounded-2xl border border-border bg-background/40 p-4">
                <div className="mb-3 flex items-center gap-2">
                  <CheckSquare className="h-4 w-4 text-primary" />
                  <h4 className="font-semibold">Improved Resume Points</h4>
                </div>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  {improvements.improved_points?.map((item) => (
                    <li key={item} className="flex gap-2">
                      <span className="mt-[7px] h-1.5 w-1.5 rounded-full bg-primary" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}
