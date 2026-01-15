import "jsr:@supabase/functions-js/edge-runtime.d.ts";

console.log("Serverless function for new notifications is running.");

export const config = {
  verifyJWT: false,
};

const TWILIO_ACCOUNT_SID = Deno.env.get("TWILIO_ACCOUNT_SID");
const TWILIO_AUTH_TOKEN = Deno.env.get("TWILIO_AUTH_TOKEN");
const TWILIO_WHATSAPP_FROM = Deno.env.get("TWILIO_WHATSAPP_FROM");
const TWILIO_WHATSAPP_TO = Deno.env.get("TWILIO_WHATSAPP_TO");

Deno.serve(async (req: any) => {
  console.log("Received request:", req);

  if (req.method !== "GET") {
    return new Response("Method not allowed", { status: 405 });
  }

  try {
    const params = new URL(req.url).searchParams;

    const id = params.get("id");
    const status = params.get("status");
    const message = params.get("message");
    const detected_at = params.get("detected_at");

    const finalMessage = `
New Notification
ID: ${id}
Status: ${status}
Message: ${message}
Detected At: ${detected_at}
`.trim();

    if (!TWILIO_ACCOUNT_SID || !TWILIO_AUTH_TOKEN || !TWILIO_WHATSAPP_TO) {
      throw new Error("Twilio credentials not configured. Please set TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, and TWILIO_WHATSAPP_TO environment variables.");
    }

    const twilioUrl = `https://api.twilio.com/2010-04-01/Accounts/${TWILIO_ACCOUNT_SID}/Messages.json`;

    const credentials = btoa(`${TWILIO_ACCOUNT_SID}:${TWILIO_AUTH_TOKEN}`);

    const formData = new URLSearchParams();
    formData.append("From", TWILIO_WHATSAPP_FROM);
    formData.append("To", TWILIO_WHATSAPP_TO);
    formData.append("Body", finalMessage);

    console.log("Sending WhatsApp message via Twilio to:", TWILIO_WHATSAPP_TO);

    const response = await fetch(twilioUrl, {
      method: "POST",
      headers: {
        "Authorization": `Basic ${credentials}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: formData.toString(),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Twilio API Error: ${response.status} ${response.statusText} - ${errorText}`);
    }

    const responseData = await response.json();
    console.log("WhatsApp message sent successfully! SID:", responseData.sid);

    return new Response(JSON.stringify({ success: true, message_sid: responseData.sid }), {
      headers: { "Content-Type": "application/json" },
    });

  } catch (error) {
    console.error("Error processing notification:", error);

    const message =
      error instanceof Error ? error.message : String(error);

    return new Response(
      JSON.stringify({ success: false, error: message }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
});
