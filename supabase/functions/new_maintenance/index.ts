import "jsr:@supabase/functions-js/edge-runtime.d.ts";

console.log("Serverless function for new maintenance notifications is running.");

const TWILIO_ACCOUNT_SID = Deno.env.get("TWILIO_ACCOUNT_SID") || "AC830ffb6d1c074eef44347da9ee5d86d3";
const TWILIO_AUTH_TOKEN = Deno.env.get("TWILIO_AUTH_TOKEN") || "bb37396c8e516831bab734d80dbbd831";
const TWILIO_WHATSAPP_FROM = Deno.env.get("TWILIO_WHATSAPP_FROM") || "whatsapp:+14155238886";
const TWILIO_WHATSAPP_TO = Deno.env.get("TWILIO_WHATSAPP_TO") || "whatsapp:+359889197750";

Deno.serve(async (req: any) => {
  console.log("Received request:", req);

  if (req.method !== "GET") {
    return new Response("Method not allowed", { status: 405 });
  }

  try {
    const params = new URL(req.url).searchParams;

    const id = params.get("id");
    const maintenance_type = params.get("maintenance_type");
    const planned_date = params.get("planned_date");
    const description = params.get("description");
    const maintenance_action = params.get("maintenance_action");
    const mechanic_name = params.get("mechanic_name");
    const resource_name = params.get("resource_name");

    if (maintenance_type !== "Corrective") {
      return new Response(JSON.stringify({ success: true, message: "Not a corrective maintenance, skipping notification" }), {
        headers: { "Content-Type": "application/json" },
      });
    }

    const finalMessage = `
New Corrective Maintenance Scheduled
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
ID: ${id}
Type: ${maintenance_type}
Resource: ${resource_name}
Planned Date: ${planned_date}
Description: ${description}
Action: ${maintenance_action}
Assigned Mechanic: ${mechanic_name}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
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

    const responseData = await response.json();
    
    if (!response.ok) {
      console.error("Twilio API Error Response:", responseData);
      throw new Error(`Twilio API Error: ${response.status} ${response.statusText} - ${JSON.stringify(responseData)}`);
    }

    console.log("WhatsApp message sent successfully! SID:", responseData.sid);
    console.log("Twilio Response:", JSON.stringify(responseData, null, 2));
    
    const messageStatus = responseData.status;
    console.log("Message Status:", messageStatus);
    
    if (responseData.error_code || responseData.error_message) {
      console.error("Twilio Error Details:", {
        code: responseData.error_code,
        message: responseData.error_message,
        more_info: responseData.more_info,
        status: responseData.status
      });
    }
    
    if (messageStatus === 'failed' || messageStatus === 'undelivered') {
      console.warn("Message status indicates failure:", {
        sid: responseData.sid,
        status: messageStatus,
        error_code: responseData.error_code,
        error_message: responseData.error_message
      });
    }

    return new Response(JSON.stringify({ 
      success: true, 
      message_sid: responseData.sid,
      status: messageStatus,
      warning: messageStatus === 'failed' || messageStatus === 'undelivered' 
        ? 'Message may have failed to deliver. Check Twilio logs for details.' 
        : undefined
    }), {
      headers: { "Content-Type": "application/json" },
    });

  } catch (error) {
    console.error("Error processing maintenance notification:", error);

    const message =
      error instanceof Error ? error.message : String(error);

    return new Response(
      JSON.stringify({ success: false, error: message }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
});

