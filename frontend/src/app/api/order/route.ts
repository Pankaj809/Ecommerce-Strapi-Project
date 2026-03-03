import { NextResponse } from "next/server";
import nodemailer from "nodemailer";

export async function POST(req: Request) {
  try {
    const data = await req.json();
    const { fullname, email, phone, address, paymentMethod, items, total } = data;

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { success: false, error: "Cart is empty. Cannot place order." },
        { status: 400 }
      );
    }

    // Use environment variables for Nodemailer transport
    // Fallback gracefully so build doesn't crash if secrets missing yet
    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_SERVER_HOST || "smtp.gmail.com",
      port: Number(process.env.EMAIL_SERVER_PORT) || 587,
      auth: {
        user: process.env.EMAIL_SERVER_USER || "codepariwar@gmail.com",
        pass: process.env.EMAIL_SERVER_PASSWORD || "your-app-password",
      },
    });

    const itemListHTML = items.map((i: any) => `
      <tr>
        <td style="padding: 8px; border-bottom: 1px solid #ddd;">${i.name}</td>
        <td style="padding: 8px; border-bottom: 1px solid #ddd; text-align: center;">${i.quantity}</td>
        <td style="padding: 8px; border-bottom: 1px solid #ddd; text-align: right;">Rs. ${(i.price * i.quantity).toLocaleString('en-IN')}</td>
      </tr>
    `).join('');

    const htmlContent = `
      <h2>New Order Application - Code Pariwar Shop</h2>
      <p><strong>Customer Name:</strong> ${fullname || 'Guest'}</p>
      <p><strong>Customer Email:</strong> ${email || 'N/A'}</p>
      <p><strong>Phone Number:</strong> ${phone}</p>
      <p><strong>Delivery Address:</strong> ${address}</p>
      
      <h3 style="margin-top: 30px;">Order Summary:</h3>
      <table style="width: 100%; border-collapse: collapse;">
        <thead>
          <tr>
             <th style="padding: 8px; border-bottom: 2px solid #ddd; text-align: left;">Item</th>
             <th style="padding: 8px; border-bottom: 2px solid #ddd;">Qty</th>
             <th style="padding: 8px; border-bottom: 2px solid #ddd; text-align: right;">Total</th>
          </tr>
        </thead>
        <tbody>
          ${itemListHTML}
        </tbody>
        <tfoot>
          <tr>
            <td colspan="2" style="padding: 16px 8px; font-weight: bold; text-align: right;">Grand Total:</td>
            <td style="padding: 16px 8px; font-weight: bold; text-align: right; color: #ef4444;">Rs. ${total.toLocaleString('en-IN')}</td>
          </tr>
        </tfoot>
      </table>
    `;

    // Send Mail (in production, we verify SMTP transport first, but we'll try directly here)
    if (process.env.EMAIL_SERVER_PASSWORD) {
      await transporter.sendMail({
        from: process.env.EMAIL_SERVER_USER || "codepariwar@gmail.com",
        to: "codepariwar@gmail.com",
        subject: `[NEW ORDER] Rs. ${total.toLocaleString('en-IN')} - ${fullname || 'Guest'}`,
        html: htmlContent,
      });
    }

    // Generate WhatsApp Direct Link (server-side so we can also return it to frontend)
    const orderSummaryList = items
      .map((i: any) => `${i.quantity}x ${i.name}`)
      .join('%0A');
    const waMessage = `*New Order Application*%0AName: ${fullname || 'Guest'}%0AEmail: ${email || 'N/A'}%0APhone: ${phone}%0AAddress: ${address}%0A%0A*Items:*%0A${orderSummaryList}%0A%0A*Total:* Rs. ${Number(total).toLocaleString('en-IN')}`;
    const waUrl = `https://wa.me/9779862663303?text=${waMessage}`;

    let createdOrderId: number | null = null;
    let createdOrderNumber: string | null = null;

    // Save Order to Strapi Backend (Postgres)
    if (process.env.STRAPI_API_URL && process.env.STRAPI_API_TOKEN) {
      try {
        let strapiUserId = null;
        let strapiCustomerId = null;

        // 1. Auto-Link or Create Auth User based on next-auth Google Session Email
        if (email && email !== 'Not Provided') {
          const findUserRes = await fetch(`${process.env.STRAPI_API_URL}/api/users?filters[email][$eq]=${email}`, {
            headers: { Authorization: `Bearer ${process.env.STRAPI_API_TOKEN}` }
          });

          if (findUserRes.ok) {
            const foundUsers = await findUserRes.json();
            if (foundUsers && foundUsers.length > 0) {
              strapiUserId = foundUsers[0].id;
            } else {
              // Background Create New Strapi Auth User
              const createRes = await fetch(`${process.env.STRAPI_API_URL}/api/users`, {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  Authorization: `Bearer ${process.env.STRAPI_API_TOKEN}`
                },
                body: JSON.stringify({
                  username: email.split('@')[0] + Math.floor(Math.random() * 10000),
                  email: email,
                  password: Math.random().toString(36).slice(-10) + 'A1!x', // Secure Random Fallback
                  confirmed: true,
                  role: 1 // Default Authenticated Role (usually 1)
                })
              });
              if (createRes.ok) {
                const newUser = await createRes.json();
                strapiUserId = newUser.id;
              }
            }
          }
        }

        // 2. Create Explicit Customer Record for this Order
        const phoneFormatted = phone.replace(/\D/g, ''); // Strip non-digits safely for DB inclusion
        const customerRes = await fetch(`${process.env.STRAPI_API_URL}/api/customers`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${process.env.STRAPI_API_TOKEN}`
          },
          body: JSON.stringify({
            data: {
              Fullname: fullname || 'Guest Internet User',
              Email: email,
              PhoneNumber: phoneFormatted,
              Address: address,
              UID: `${(fullname || 'guest').toLowerCase().replace(/\s+/g, '-')}-${Date.now().toString().slice(-6)}`
            }
          })
        });

        if (customerRes.ok) {
          const customerData = await customerRes.json();
          strapiCustomerId = customerData.data?.id || null;
        } else {
          const errText = await customerRes.text();
          console.error("Failed to create Customer record:", errText);
          return NextResponse.json(
            { success: false, error: "Failed to create customer record in backend." },
            { status: 502 }
          );
        }

        // 3. Create Final Order linked to both Auth User and dedicated Customer record
        createdOrderNumber = `ORD-${Date.now()}`;
        const strapiRes = await fetch(`${process.env.STRAPI_API_URL}/api/orders`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${process.env.STRAPI_API_TOKEN}`,
          },
          body: JSON.stringify({
            data: {
              order_number: createdOrderNumber,
              total_amount: total,
              // Store a FULL snapshot of order + customer details in JSON so admin can see everything in one place
              shipping_address: {
                address,
                phone,
                customerEmail: email,
                customerName: fullname,
                paymentMethod: paymentMethod || "Cash On Delivery",
                items: items.map((i: any) => ({
                  id: i.id,
                  name: i.name,
                  quantity: i.quantity,
                  price: i.price,
                  lineTotal: i.price * i.quantity,
                })),
                grandTotal: total,
                placedAt: new Date().toISOString(),
              },
              item_status: "pending",
              payment_status: "unpaid",
              payment_method: paymentMethod || "Cash On Delivery",
              users_permissions_user: strapiUserId ? strapiUserId : undefined,
              customer: strapiCustomerId ? strapiCustomerId : undefined
            }
          })
        });

        if (strapiRes.ok) {
          const orderData = await strapiRes.json();
          const orderId = orderData.data.id;
          createdOrderId = orderId;

          // 4. Create OrderItem records for each item in the cart
          for (const item of items) {
            try {
              await fetch(`${process.env.STRAPI_API_URL}/api/order-items`, {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  Authorization: `Bearer ${process.env.STRAPI_API_TOKEN}`,
                },
                body: JSON.stringify({
                  data: {
                    product_title: item.name,
                    quantity: item.quantity,
                    product_price: item.price,
                    subtotal: item.price * item.quantity,
                    order: orderId,
                    product: item.id // Ensure item.id is the Strapi ID
                  }
                })
              });
            } catch (err) {
              console.error(`Failed to create OrderItem for ${item.name}:`, err);
            }
          }
        } else {
          const errPayload = await strapiRes.json().catch(() => null);
          console.error("Failed to save order to Strapi:", JSON.stringify(errPayload));
          return NextResponse.json(
            { success: false, error: "Failed to save order in backend." },
            { status: 502 }
          );
        }
      } catch (err) {
        console.error("Strapi fetch error:", err);
        return NextResponse.json(
          { success: false, error: "Backend communication error while saving order." },
          { status: 502 }
        );
      }
    }

    return NextResponse.json({
      success: true,
      message: "Order processed successfully.",
      orderId: createdOrderId,
      orderNumber: createdOrderNumber,
      waUrl,
    });
  } catch (error) {
    console.error("Order processing error:", error);
    return NextResponse.json({ success: false, error: "Order failed to process." }, { status: 500 });
  }
}
