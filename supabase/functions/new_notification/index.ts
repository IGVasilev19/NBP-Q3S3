// Import types for Supabase Edge Functions
import "jsr:@supabase/functions-js/edge-runtime.d.ts";

console.log("Serverless function for new notifications is running.");

// // Twilio credentials (replace with your actual credentials)
// const TWILIO_ACCOUNT_SID = "ACe2534cdb2875767dd063e5333276be6a";
// const TWILIO_AUTH_TOKEN = "e9bbdcb455438eb9a0c3c6dca8f075ad";
// const TWILIO_PHONE_NUMBER = "+12316346505"; // Your Twilio phone number
// const TARGET_PHONE_NUMBER = "+31610100232"; // Recipient phone number


const CALLMEBOT_API_KEY = "6155356";
//const TARGET_PHONE_NUMBER = "+31610100232"; // Recipient phone number (WhatsApp)
const TARGET_PHONE_NUMBER = "+359889197750";

Deno.serve(async (req) => {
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
    
    if (status !== "stilstand") {
      console.log(`Status is "${status}", not "stilstand". Skipping WhatsApp notification.`);
      return new Response(JSON.stringify({ 
        success: true, 
        message: "Notification received but status is not 'stilstand', skipping WhatsApp" 
      }), {
        headers: { "Content-Type": "application/json" },
      });
    }

    const whatsappMessage = `🚨 Machine Stilstand Alert 🚨
ID: ${id}
Status: ${status}
Message: ${message}
Detected At: ${detected_at}`;

    const phoneEncoded = encodeURIComponent(TARGET_PHONE_NUMBER);
    const textEncoded = encodeURIComponent(whatsappMessage.trim());
    const callmebotUrl = `https://api.callmebot.com/whatsapp.php?phone=${phoneEncoded}&text=${textEncoded}&apikey=${CALLMEBOT_API_KEY}`;

    const response = await fetch(callmebotUrl, {
      method: 'GET',
    });

    if (!response.ok) {
      throw new Error(`CallMeBot API Error: ${response.status} ${response.statusText}`);
    }

    const responseText = await response.text();
    console.log("CallMeBot API Response:", responseText);
    console.log("WhatsApp message sent successfully!");

    return new Response(JSON.stringify({ 
      success: true, 
      message: "WhatsApp notification sent successfully",
      apiResponse: responseText 
    }), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error processing notification:", error);

    return new Response(
      JSON.stringify({ success: false, error: error.message }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
});
