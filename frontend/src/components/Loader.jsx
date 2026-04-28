import { Card, CardContent, CardHeader } from "./ui/card";

export default function Loader() {
  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <div className="h-6 w-32 animate-pulse rounded-full bg-secondary" />
        </CardHeader>
        <CardContent className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
          <div className="h-40 animate-pulse rounded-3xl bg-secondary" />
          <div className="space-y-4">
            <div className="h-5 w-32 animate-pulse rounded-full bg-secondary" />
            <div className="h-4 w-full animate-pulse rounded-full bg-secondary" />
            <div className="h-4 w-4/5 animate-pulse rounded-full bg-secondary" />
            <div className="h-4 w-2/3 animate-pulse rounded-full bg-secondary" />
          </div>
        </CardContent>
      </Card>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardContent className="space-y-3 pt-6">
            <div className="h-5 w-40 animate-pulse rounded-full bg-secondary" />
            <div className="h-16 animate-pulse rounded-2xl bg-secondary" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="space-y-3 pt-6">
            <div className="h-5 w-40 animate-pulse rounded-full bg-secondary" />
            <div className="h-16 animate-pulse rounded-2xl bg-secondary" />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
