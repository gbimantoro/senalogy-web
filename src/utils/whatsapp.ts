import { SITE } from '@/data/site';

export interface WhatsAppLinkOptions {
  page: string;
  pos: string;
  message?: string;
}

export function normalizeRefPage(pathname: string): string {
  const cleaned = pathname.replace(/^\/|\/$/g, '').replace(/\//g, '-') || 'home';
  return cleaned.slice(0, 60);
}

export function buildWhatsAppUrl({ page, pos, message }: WhatsAppLinkOptions): string {
  const baseMessage =
    message ??
    'Halo Senalogy, saya ingin berdiskusi tentang solusi PACS, RIS, atau integrasi SATUSEHAT untuk fasilitas kesehatan kami.';
  const refTag = `[ref: ${normalizeRefPage(page)}|${pos}]`;
  const fullMessage = `${baseMessage} ${refTag}`;
  return `https://wa.me/${SITE.whatsappNumber}?text=${encodeURIComponent(fullMessage)}`;
}

export function buildPricingWhatsAppUrl(tierName: string, pos = 'pricing-card'): string {
  return buildWhatsAppUrl({
    page: 'harga',
    pos,
    message: `Halo Senalogy, saya ingin menanyakan penawaran harga dan skema paket ${tierName} untuk fasilitas kesehatan kami.`,
  });
}
