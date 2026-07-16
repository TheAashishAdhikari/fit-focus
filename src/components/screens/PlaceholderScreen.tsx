import Card from "@/components/ui/Card";

export default function PlaceholderScreen({ title }: { title: string }) {
  return (
    <Card>
      <h2 className="text-base font-semibold">{title}</h2>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-300">This screen is queued for the next build step.</p>
    </Card>
  );
}
