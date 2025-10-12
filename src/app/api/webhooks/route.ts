import prisma from "@/lib/prisma";
import { verifyWebhook } from "@clerk/nextjs/webhooks";
import { NextRequest } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const secret = process.env.CLERK_WEBHOOK_SIGNING_SECRET;
    if (!secret) return new Response("Missing secret", { status: 500 });

    const evt = await verifyWebhook(req);

    if (evt.type === "user.created") {
      const {
        id,
        email_addresses,
        first_name,
        last_name,
        image_url,
        username,
      } = evt.data;
      try {
        const user = await prisma.user.create({
          data: {
            clerkId: id,
            email: email_addresses?.[0]?.email_address || "",
            firstName: first_name || "",
            lastName: last_name || "",
            img: image_url || "",
            username: username || "",
          },
        });

        if (!user) {
          return new Response("User creation failed", { status: 500 });
        }

        return new Response("User created successfully", { status: 200 });
      } catch (error) {
        console.error("Error creating user:", error);
        return new Response("Error creating user", { status: 500 });
      }
    }

    if (evt.type === "user.deleted") {
      const { id } = evt.data;
      try {
        if (!id) {
          return new Response("User ID is required", { status: 400 });
        }

        // Xóa user khỏi Redis
        await prisma.user.delete({
          where: { id },
        });
        console.log(`User ${id} deleted from database successfully`);

        return new Response("User deleted successfully", { status: 200 });
      } catch (error) {
        console.error("Error deleting user:", error);
        return new Response("Error deleting user", { status: 500 });
      }
    }
    if (evt.type === "user.updated") {
      const {
        id,
        email_addresses,
        first_name,
        last_name,
        image_url,
        username,
      } = evt.data;
      try {
        const user = await prisma.user.update({
          where: { clerkId: id },
          data: {
            email: email_addresses?.[0]?.email_address || "",
            firstName: first_name || "",
            lastName: last_name || "",
            img: image_url || "",
            username: username || "",
          },
        });
        if (!user) {
          return new Response("User update failed", { status: 500 });
        }
        return new Response("User updated successfully", { status: 200 });
      } catch (error) {
        console.error("Error updating user:", error);
        return new Response("Error updating user", { status: 500 });
      }
    }

    return new Response("Webhook received", { status: 200 });
  } catch (err) {
    console.error("Error verifying webhook:", err);
    return new Response("Error verifying webhook", { status: 400 });
  }
}
