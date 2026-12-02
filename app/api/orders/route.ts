import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { products, INVENTORY_SIZE } from "@/lib/products";
import { SHIPPING_FEE, SITE_NAME } from "@/lib/config";
import { DIR, formatPrice } from "@/lib/i18n";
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

function row(label: string, value: string, highlight = false) {
  return `
    <tr>
      <td style="padding: 6px 0; color: #6b7280; width: 140px;">${label}</td>
      <td style="padding: 6px 0; font-weight: bold; color: ${highlight ? ACCENT : "#111827"};">${value}</td>
    </tr>`;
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
    const paymentMethod = "COD"; // Cash on delivery is the only payment method.

    const product = products.find((p) => p.id === productId);

    if (!name || !email || !phone || !address || !city || !product) {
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
              customer_email: email,
              phone,
              address,
              city,
              product_name: productName,
              size: null,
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
      if (!bostaApiKey) {
        console.error("Bosta API Key is missing in environment variables.");
      } else {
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

    // 3. Emails via Resend
    const resendKey = process.env.RESEND_API_KEY;
    const fromEmail = process.env.ORDER_FROM_EMAIL;
    const notificationEmail = process.env.NOTIFICATION_EMAIL;
    const resend = resendKey ? new Resend(resendKey) : null;
    const from = fromEmail ? `${SITE_NAME} <${fromEmail}>` : "";

    const e = {
      name: escapeHtml(name),
      phone: escapeHtml(phone),
      city: escapeHtml(city),
      address: escapeHtml(address),
      email: escapeHtml(email),
      product: escapeHtml(productName),
      tracking: escapeHtml(bostaTrackingNumber),
    };

    const wrapperStart = `<div dir="${DIR}" style="font-family: Tahoma, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 8px; text-align: ${DIR === "rtl" ? "right" : "left"};">`;

    // 3a. Owner notification
    if (resend && from && notificationEmail) {
      try {
        const html = `
          ${wrapperStart}
            ${
              saved
                ? ""
                : `<p style="background-color: #fee2e2; border: 1px solid #fca5a5; color: #991b1b; padding: 12px; border-radius: 6px; font-weight: bold; margin-top: 0; margin-bottom: 20px;">Order could NOT be saved to the database. No Bosta shipment was created and the customer was told the order failed. Contact the customer to complete it.</p>`
            }
            ${saved ? `<p style="background-color: #fef3c7; border: 1px solid #fde68a; color: #92400e; padding: 12px; border-radius: 6px; font-weight: bold; margin-top: 0; margin-bottom: 20px;">
              تم إنشاء الشحنة في بوسطة بمدينة القاهرة. المدينة التي كتبها العميل: ${e.city}. عدّل المدينة في بوسطة لو مش القاهرة.
            </p>` : ""}
            <h2 style="color: ${ACCENT}; border-bottom: 2px solid #f3f4f6; padding-bottom: 10px; margin-top: 0;">طلب جديد</h2>
            <p style="color: #6b7280; font-size: 14px;"><strong>وقت الطلب:</strong> ${escapeHtml(new Date().toLocaleString("en-GB", { timeZone: "Africa/Cairo" }))}</p>

            <h3 style="color: #1f2937; border-bottom: 1px solid #f3f4f6; padding-bottom: 5px; margin-top: 25px;">بيانات العميل</h3>
            <table style="width: 100%; border-collapse: collapse;">
              ${row("الاسم:", e.name)}
              ${row("الموبايل:", e.phone)}
              ${row("البريد:", e.email)}
              ${row("المدينة:", e.city)}
              ${row("العنوان:", e.address)}
            </table>

            <h3 style="color: #1f2937; border-bottom: 1px solid #f3f4f6; padding-bottom: 5px; margin-top: 25px;">المنتج</h3>
            <table style="width: 100%; border-collapse: collapse;">
              ${row("المنتج:", e.product)}
              ${row("سعر المنتج:", formatPrice(itemPrice))}
              ${row("الشحن:", formatPrice(shippingFee))}
              ${row("الإجمالي:", formatPrice(totalPrice), true)}
            </table>

            <h3 style="color: #1f2937; border-bottom: 1px solid #f3f4f6; padding-bottom: 5px; margin-top: 25px;">الدفع والشحن</h3>
            <table style="width: 100%; border-collapse: collapse;">
              ${row("طريقة الدفع:", "الدفع عند الاستلام")}
              ${bostaTrackingNumber ? row("رقم تتبع بوسطة:", e.tracking, true) : ""}
            </table>
          </div>`;

        await resend.emails.send({
          from,
          to: notificationEmail,
          subject: saved ? `طلب جديد - ${name}` : `[NOT SAVED] طلب جديد - ${name}`,
          html,
        });
      } catch (emailErr) {
        console.error("Failed to send owner notification email:", emailErr);
      }
    } else {
      console.warn("RESEND_API_KEY, ORDER_FROM_EMAIL or NOTIFICATION_EMAIL is missing; owner email skipped.");
    }

    if (!saved) {
      return NextResponse.json(
        { success: false, message: "تعذر تسجيل طلبك. حاول مرة أخرى أو تواصل معنا." },
        { status: 500 }
      );
    }

    // 3b. Customer confirmation
    if (resend && from && email) {
      try {
        const trackingNote = bostaTrackingNumber
          ? `<p>تم تسجيل طلبك للشحن مع بوسطة. رقم التتبع: <strong style="color: ${ACCENT};">${e.tracking}</strong></p>`
          : "";

        const html = `
          ${wrapperStart}
            <h2 style="color: #111827; margin-top: 0;">شكراً لطلبك من ${SITE_NAME}!</h2>
            <p>أهلاً ${e.name}،</p>
            <p>استلمنا طلبك وبنجهزه. ده ملخص الطلب:</p>

            <h3 style="color: #374151; border-bottom: 1px solid #eee; padding-bottom: 5px; margin-top: 25px;">ملخص الطلب</h3>
            <table style="width: 100%; border-collapse: collapse;">
              ${row("المنتج:", e.product)}
              ${row("سعر المنتج:", formatPrice(itemPrice))}
              ${row("الشحن:", formatPrice(shippingFee))}
              ${row("الإجمالي:", formatPrice(totalPrice))}
              ${row("طريقة الدفع:", "الدفع عند الاستلام")}
            </table>

            <h3 style="color: #374151; border-bottom: 1px solid #eee; padding-bottom: 5px; margin-top: 25px;">بيانات التوصيل</h3>
            <table style="width: 100%; border-collapse: collapse;">
              ${row("المدينة:", e.city)}
              ${row("العنوان:", e.address)}
            </table>

            <p>هيتم شحن طلبك قريباً، وهتدفع المبلغ نقداً عند الاستلام.</p>
            ${trackingNote}

            <p style="margin-top: 30px; border-top: 1px solid #eee; padding-top: 20px; font-size: 14px; color: #6b7280;">
              لو عندك أي سؤال، رد على الإيميل ده مباشرة.
            </p>
          </div>`;

        await resend.emails.send({
          from,
          to: email,
          subject: `تأكيد طلبك من ${SITE_NAME}`,
          html,
        });
      } catch (customerEmailErr) {
        console.error("Failed to send customer confirmation email:", customerEmailErr);
      }
    }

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
