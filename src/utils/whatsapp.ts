import { CartItem, Product, STORE_INFO } from '../types';

export function formatOrderMessage(
  items: { product: Product; quantity: number }[],
  customerName?: string,
  customerAddress?: string,
  note?: string
): string {
  const lines: string[] = [
    `नमस्ते *${STORE_INFO.name}*,`,
    `मुझे नीचे दिए गए सामान की लिस्ट / जानकारी चाहिए:`,
    '',
  ];

  let total = 0;
  items.forEach(({ product, quantity }, idx) => {
    const sub = product.price * quantity;
    total += sub;
    lines.push(
      `${idx + 1}. *${product.name}* (${product.unit}) × ${quantity} = ₹${sub}`
    );
  });

  lines.push('');
  lines.push(`*अनुमानित कुल राशि: ₹${total}*`);

  if (customerName?.trim()) {
    lines.push(`नाम: ${customerName.trim()}`);
  }
  if (customerAddress?.trim()) {
    lines.push(`पता / लैंडमार्क: ${customerAddress.trim()}`);
  }
  if (note?.trim()) {
    lines.push(`सवाल / नोट: ${note.trim()}`);
  }

  lines.push('');
  lines.push('कृपया बताएं सामान कब तक तैयार रहेगा। धन्यवाद!');

  return lines.join('\n');
}

export function buildWhatsAppOrderUrl(
  cart: CartItem[],
  products: Product[],
  customerName?: string,
  customerAddress?: string,
  note?: string
): string {
  const mapped = cart
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      return product ? { product, quantity: item.quantity } : null;
    })
    .filter((entry): entry is { product: Product; quantity: number } => entry !== null);

  const text = formatOrderMessage(mapped, customerName, customerAddress, note);
  return `https://wa.me/${STORE_INFO.whatsappNumber}?text=${encodeURIComponent(text)}`;
}

export function buildWhatsAppProductInquiryUrl(product: Product): string {
  const statusText = product.inStock
    ? `₹${product.price} (${product.unit}) के बारे में पूछना है।`
    : `अभी Out of Stock दिख रहा है — यह कब तक उपलब्ध होगा?`;
  const text = `नमस्ते ${STORE_INFO.name}, मुझे *${product.name}* (${product.unit}) — ${statusText}`;
  return `https://wa.me/${STORE_INFO.whatsappNumber}?text=${encodeURIComponent(text)}`;
}

export function buildWhatsAppGeneralUrl(): string {
  const text = `नमस्ते ${STORE_INFO.name}, मुझे दुकान से सामान और रेट के बारे में पूछना है।`;
  return `https://wa.me/${STORE_INFO.whatsappNumber}?text=${encodeURIComponent(text)}`;
}
