import { t } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export default function ContactPage() {
  return (
    <article className="mx-auto max-w-xl px-4 py-16">
      <h1 className="text-3xl font-bold">{t("ar", "legal.contact.title")}</h1>
      <form className="mt-8 space-y-4" action="mailto:hello@pagemax.ai" method="get">
        <div className="space-y-2">
          <Label htmlFor="email">{t("ar", "legal.contact.email")}</Label>
          <Input id="email" name="email" type="email" required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="body">{t("ar", "legal.contact.message")}</Label>
          <Textarea id="body" name="body" required />
        </div>
        <Button type="submit">{t("ar", "legal.contact.send")}</Button>
      </form>
    </article>
  );
}
