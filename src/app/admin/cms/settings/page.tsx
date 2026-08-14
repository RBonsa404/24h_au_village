import { getSiteSettings } from "@/lib/cms/queries";
import { saveSiteSettings } from "@/lib/cms/actions";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";

export default async function AdminSettingsPage() {
  const settings = await getSiteSettings();

  async function updateSettings(formData: FormData) {
    "use server";
    await saveSiteSettings({
      contact_phone_1: formData.get("contact_phone_1") as string,
      contact_phone_2: formData.get("contact_phone_2") as string,
      contact_president: formData.get("contact_president") as string,
      social_facebook: formData.get("social_facebook") as string,
      social_tiktok: formData.get("social_tiktok") as string,
      whatsapp: formData.get("whatsapp") as string,
      footer_tagline: formData.get("footer_tagline") as string,
    });
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-earth">Réglages du site</h2>
      <p className="mt-2 text-warm-gray">Contact, réseaux sociaux et pied de page.</p>

      <form action={updateSettings} className="mt-8 space-y-4">
        <div>
          <Label htmlFor="contact_president">Présidente</Label>
          <Input id="contact_president" name="contact_president" defaultValue={settings.contact_president} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="contact_phone_1">Téléphone 1 (format +226…)</Label>
            <Input id="contact_phone_1" name="contact_phone_1" defaultValue={settings.contact_phone_1} />
          </div>
          <div>
            <Label htmlFor="contact_phone_2">Téléphone 2</Label>
            <Input id="contact_phone_2" name="contact_phone_2" defaultValue={settings.contact_phone_2} />
          </div>
        </div>
        <div>
          <Label htmlFor="whatsapp">Lien WhatsApp (wa.me)</Label>
          <Input id="whatsapp" name="whatsapp" defaultValue={settings.whatsapp} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="social_facebook">Facebook</Label>
            <Input id="social_facebook" name="social_facebook" defaultValue={settings.social_facebook} />
          </div>
          <div>
            <Label htmlFor="social_tiktok">TikTok</Label>
            <Input id="social_tiktok" name="social_tiktok" defaultValue={settings.social_tiktok} />
          </div>
        </div>
        <div>
          <Label htmlFor="footer_tagline">Texte pied de page</Label>
          <Input id="footer_tagline" name="footer_tagline" defaultValue={settings.footer_tagline} />
        </div>
        <Button type="submit">Enregistrer les réglages</Button>
      </form>
    </div>
  );
}
