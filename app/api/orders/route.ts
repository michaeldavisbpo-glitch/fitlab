import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { products, INVENTORY_SIZE } from "@/lib/products";
import { SHIPPING_FEE, SITE_NAME } from "@/lib/config";
import { getSupabaseAdmin } from "@/lib/supabaseAdmin";

const ACCENT = "#e3368a";

function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function clean(value: unknown, max = 300): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const name = clean(body.name, 120);
    const email = clean(body.email, 200);
    const phone = clean(body.phone, 40);
    const address = clean(body.address, 500);
    const city = clean(body.city, 120);
    const productId = clean(body.productId, 100);
    const variant = clean(body.variant ?? body.size, 60);
    const paymentMethod = "COD"; // Cash on delivery is the only payment method.

    const product = products.find((p) => p.id === productId);

    if (!name || !phone || !address || !city || !product) {
      return NextResponse.json({ success: false, message: "بيانات ناقصة. راجع الحقول وحاول مرة أخرى." }, { status: 400 });
    }

    // Total is always computed on the server from lib/products.ts (price, not originalPrice) + SHIPPING_FEE.
    const itemPrice = product.price;
    const shippingFee = SHIPPING_FEE;
    const totalPrice = itemPrice + shippingFee;
    const productName = product.name;

    let bostaTrackingNumber: string | null = null;

    // 1. Save the order in Supabase FIRST. If this fails, nothing else that makes
    //    it look like a placed order (Bosta shipment, customer email) happens.
    const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || "";
    let supabaseHost = "(not set)";
    try {
      if (supabaseUrl) supabaseHost = new URL(supabaseUrl).host;
    } catch {
      supabaseHost = "(invalid URL)";
    }
    console.log(
      `[orders] Supabase host: ${supabaseHost}; SUPABASE_SERVICE_ROLE_KEY set: ${Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY)}`
    );

    const supabase = getSupabaseAdmin();
    let orderId: number | null = null;

    if (!supabase) {
      console.error("[orders] Supabase admin client not configured; order NOT saved.");
    } else {
      try {
        const { data, error } = await supabase
          .from("orders")
          .insert([
            {
              customer_name: name,
              customer_email: email || null,
              phone,
              address,
              city,
              product_name: productName,
              size: variant || null,
              color: null,
              price: totalPrice,
              payment_method: paymentMethod,
              bosta_tracking_number: null,
            },
          ])
          .select("id")
          .single();

        if (error) {
          console.error("[orders] Supabase insert error:", {
            message: error.message,
            code: error.code,
            details: error.details,
            hint: error.hint,
          });
        } else {
          orderId = data?.id ?? null;
          console.log("[orders] Order saved to Supabase. id:", orderId);
        }
      } catch (supabaseErr) {
        console.error("[orders] Supabase insert threw:", supabaseErr);
      }
    }

    const saved = orderId !== null;

    if (saved && supabase) {
      // 2. Push the COD shipment to Bosta (only for saved orders)
      const bostaApiKey = process.env.BOSTA_API_KEY;
      // Bosta is optional: without BOSTA_API_KEY this step is skipped silently.
      if (bostaApiKey) {
        // Always send Cairo cityId regardless of what customer typed (owner email flags this)
        const cityId = "FceDyHXwpSYYF9zGW"; // Cairo
        const districtName = "Maadi";

        const nameParts = name.split(/\s+/);
        const firstName = nameParts[0] || "";
        const lastName = nameParts.slice(1).join(" ") || ".";

        const bostaPayload = {
          type: 10, // Delivery
          cod: totalPrice,
          receiver: { firstName, lastName, phone },
          dropOffAddress: {
            cityId,
            districtName,
            firstLine: `Customer city: ${city} - ${address}`,
          },
          specs: {
            packageDetails: {
              itemsCount: 1,
              description: `${productName} (${product.id})`,
            },
          },
          notes: `Customer city: ${city}`,
        };

        try {
          const bostaResponse = await fetch("https://app.bosta.co/api/v2/deliveries?apiVersion=1", {
            method: "POST",
            headers: {
              Authorization: bostaApiKey,
              "Content-Type": "application/json",
            },
            body: JSON.stringify(bostaPayload),
          });

          if (!bostaResponse.ok) {
            const errorText = await bostaResponse.text();
            console.error(`Bosta API returned status ${bostaResponse.status}:`, errorText);
          } else {
            const bostaData = await bostaResponse.json();
            bostaTrackingNumber = bostaData.data?.trackingNumber || bostaData.trackingNumber || null;
            console.log("Successfully pushed to Bosta. Tracking #:", bostaTrackingNumber);
          }
        } catch (bostaErr) {
          console.error("Failed to push to Bosta:", bostaErr);
        }
      }

      if (bostaTrackingNumber) {
        const { error: trackErr } = await supabase
          .from("orders")
          .update({ bosta_tracking_number: bostaTrackingNumber })
          .eq("id", orderId);
        if (trackErr) {
          console.error("[orders] Failed to save Bosta tracking number:", {
            message: trackErr.message,
            code: trackErr.code,
            details: trackErr.details,
            hint: trackErr.hint,
          });
        }
      }

      // Decrement stock (tracked under size = 0)
      try {
        const { error: rpcError } = await supabase.rpc("decrement_stock", {
          p_product_id: product.id,
          p_size: INVENTORY_SIZE,
        });

        if (rpcError) {
          // Fallback if the RPC function does not exist
          const { data: inventoryItem } = await supabase
            .from("inventory")
            .select("stock")
            .eq("product_id", product.id)
            .eq("size", INVENTORY_SIZE)
            .maybeSingle();

          if (inventoryItem) {
            const updatedStock = Math.max(0, inventoryItem.stock - 1);
            await supabase
              .from("inventory")
              .update({ stock: updatedStock })
              .eq("product_id", product.id)
              .eq("size", INVENTORY_SIZE);
          }
        }
      } catch (stockErr) {
        console.error("Error decrementing inventory stock:", stockErr);
      }
    }

    if (!saved) {
      return NextResponse.json(
        { success: false, message: "تعذر تسجيل طلبك. حاول مرة أخرى أو تواصل معنا." },
        { status: 500 }
      );
    }

    // 3. Owner notification via Resend. Never blocks or breaks the order.
    await sendOwnerNotification({
      orderId,
      name,
      phone,
      address,
      city,
      productName,
      quantity: 1,
      variant,
      subtotal: itemPrice,
      shippingFee,
      total: totalPrice,
      paymentMethod: "Cash on delivery (COD)",
      bostaTrackingNumber,
      orderedAt: new Date(),
    });

    return NextResponse.json({
      success: true,
      message: "Order processed successfully",
      bostaTrackingNumber,
    });
  } catch (error: unknown) {
    console.error("Error processing order in API route:", error);
    return NextResponse.json({ success: false, message: "حدث خطأ. حاول مرة أخرى." }, { status: 500 });
  }
}

type OwnerNotification = {
  orderId: number | null;
  name: string;
  phone: string;
  address: string;
  city: string;
  productName: string;
  quantity: number;
  variant: string;
  subtotal: number;
  shippingFee: number;
  total: number;
  paymentMethod: string;
  bostaTrackingNumber: string | null;
  orderedAt: Date;
};

const egp = (value: number) => `${value.toLocaleString("en-US")} EGP`;

async function sendOwnerNotification(order: OwnerNotification) {
  const apiKey = process.env.RESEND_API_KEY;
  const notificationEmail = process.env.NOTIFICATION_EMAIL;
  const fromEmail = process.env.ORDER_FROM_EMAIL;

  if (!apiKey || !notificationEmail || !fromEmail) {
    console.warn(
      "[orders] Owner email skipped: RESEND_API_KEY, NOTIFICATION_EMAIL or ORDER_FROM_EMAIL is not set."
    );
    return;
  }

  try {
    const resend = new Resend(apiKey);
    const from = fromEmail.includes("<") ? fromEmail : `${SITE_NAME} <${fromEmail}>`;
    const orderTime = order.orderedAt.toLocaleString("en-GB", { timeZone: "Africa/Cairo" }) + " (Cairo)";

    const rows: [string, string, boolean?][] = [
      ["Order ID", order.orderId !== null ? `#${order.orderId}` : "-"],
      ["Time of order", orderTime],
      ["Customer name", order.name],
      ["Phone", order.phone],
      ["Address", order.address],
      ["City", order.city],
      ["Product", order.productName],
      ["Quantity", String(order.quantity)],
      ...(order.variant ? [["Size / variant", order.variant] as [string, string]] : []),
      ["Subtotal", egp(order.subtotal)],
      ["Shipping fee", egp(order.shippingFee)],
      ["Total", egp(order.total), true],
      ["Payment method", order.paymentMethod],
      ...(order.bostaTrackingNumber
        ? [["Bosta tracking #", order.bostaTrackingNumber] as [string, string]]
        : []),
    ];

    const html = `
      <div style="font-family: Arial, Helvetica, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; border: 1px solid #e5e7eb; border-radius: 8px; color: #111827;">
        <h2 style="margin: 0 0 4px; color: ${ACCENT};">New ${escapeHtml(SITE_NAME)} order</h2>
        <p style="margin: 0 0 20px; color: #6b7280; font-size: 14px;">A customer just placed an order. Details below.</p>
        <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
          ${rows
            .map(
              ([label, value, highlight]) => `
          <tr>
            <td style="padding: 8px 0; border-bottom: 1px solid #f3f4f6; color: #6b7280; width: 150px; vertical-align: top;">${escapeHtml(label)}</td>
            <td style="padding: 8px 0; border-bottom: 1px solid #f3f4f6; font-weight: bold; color: ${highlight ? ACCENT : "#111827"};">${escapeHtml(value)}</td>
          </tr>`
            )
            .join("")}
        </table>
      </div>`;

    const { error } = await resend.emails.send({
      from,
      to: notificationEmail,
      subject: `New ${SITE_NAME} order - ${order.name} - ${order.total.toLocaleString("en-US")} EGP`,
      html,
    });

    if (error) {
      console.error("[orders] Failed to send owner notification email:", error.message);
    } else {
      console.log("[orders] Owner notification email sent for order", order.orderId);
    }
  } catch (err) {
    console.error(
      "[orders] Failed to send owner notification email:",
      err instanceof Error ? err.message : err
    );
  }
}
