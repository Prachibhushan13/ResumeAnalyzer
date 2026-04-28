import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { Badge } from "./ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";

export default function SkillsList({ title, description, items, variant = "default" }) {
  const isDanger = variant === "danger";

  return (
    <Card className="h-full">
      <CardHeader>
        <div className="flex items-center gap-2">
          {isDanger ? (
            <AlertTriangle className="h-4 w-4 text-danger" />
          ) : (
            <CheckCircle2 className="h-4 w-4 text-success" />
          )}
          <CardTitle>{title}</CardTitle>
        </div>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-wrap gap-2">
        {items?.length ? (
          items.map((item) => (
            <Badge key={item} variant={isDanger ? "danger" : "success"}>
              {item}
            </Badge>
          ))
        ) : (
          <p className="text-sm text-muted-foreground">No items returned.</p>
        )}
      </CardContent>
    </Card>
  );
}
