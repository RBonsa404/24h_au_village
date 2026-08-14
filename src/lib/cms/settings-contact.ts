import type { SiteSettingsMap } from "@/lib/cms/queries";
import { formatPhoneDisplay } from "@/lib/utils";

export function settingsToContact(settings: SiteSettingsMap) {
  const phone1 = formatPhoneDisplay(settings.contact_phone_1);
  const phone2 = formatPhoneDisplay(settings.contact_phone_2);
  const tel1 = settings.contact_phone_1.startsWith("+")
    ? `tel:${settings.contact_phone_1.replace(/\s/g, "")}`
    : `tel:${settings.contact_phone_1}`;
  const tel2 = settings.contact_phone_2.startsWith("+")
    ? `tel:${settings.contact_phone_2.replace(/\s/g, "")}`
    : `tel:${settings.contact_phone_2}`;

  return {
    presidentName: settings.contact_president,
    phone1,
    phone2,
    tel1,
    tel2,
    whatsapp: settings.whatsapp,
    facebook: settings.social_facebook,
    tiktok: settings.social_tiktok,
    footerTagline: settings.footer_tagline,
  };
}
