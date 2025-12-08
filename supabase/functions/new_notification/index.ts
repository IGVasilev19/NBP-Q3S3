// Import types for Supabase Edge Functions
import "jsr:@supabase/functions-js/edge-runtime.d.ts";

console.log("Serverless function for new notifications is running.");

// CallMeBot credentials
const PHONE_NUMBER = "359889197750";      // Your WhatsApp phone number
const API_KEY = "6155356";                // Your CallMeBot API key

Deno.serve(async (req:any) => {
  console.log("Received request:", req);

  if (req.method !== "GET") {
    return new Response("Method not allowed", { status: 405 });
  }

  try {
    // Read query parameters from trigger URL
    const params = new URL(req.url).searchParams;

    const id = params.get("id");
    const status = params.get("status");
    const message = params.get("message");
    const detected_at = params.get("detected_at");

    // Build the WhatsApp message
    const finalMessage = `
New Notification
ID: ${id}
Status: ${status}
Message: ${message}
Detected At: ${detected_at}
`.trim();

    // URL encode message
    const encodedMessage = encodeURIComponent(finalMessage);

    // Build CallMeBot WhatsApp API URL
    const callMeBotUrl =
      `https://api.callmebot.com/whatsapp.php?` +
      `phone=${PHONE_NUMBER}&` +
      `text=${encodedMessage}&` +
      `apikey=${API_KEY}`;

    console.log("Calling CallMeBot:", callMeBotUrl);

    // Make GET request to CallMeBot API
    const response = await fetch(callMeBotUrl);

    if (!response.ok) {
      throw new Error(`CallMeBot API Error: ${response.statusText}`);
    }

    console.log("WhatsApp message sent successfully!");

    return new Response(JSON.stringify({ success: true }), {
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
