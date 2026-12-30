import { Button } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <main className="container section-space not-found">
      <p className="eyebrow">Venky Traders · 404</p>
      <h1>Page not found</h1>
      <Button href="/" variant="dark">
        Back to home
      </Button>
    </main>
  );
}
