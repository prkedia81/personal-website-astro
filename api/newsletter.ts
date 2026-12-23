import addRowToSheet from "../src/services/spreadsheet.js";
import sendMail from "../src/services/emailer.js";

export async function POST(request: Request) {
  // Refuse forms posted from other websites.
  const from = request.headers.get("origin")?.replace(/^https?:\/\//, "");
  if (from !== request.headers.get("host")) {
    return new Response("Cross-site POST form submissions are forbidden", { status: 403 });
  }

  const data = await request.formData();
  const email = data.get("email") as string;

  // Send Email
  await sendMail(
    "",
    "prannaykedia1@gmail.com",
    "prannaykedia1@gmail.com",
    "New Subscriber to your Newsletter!",
    `${email} subscribed to your newsletter at ${new Date().toDateString()}`
  );

  // Add data to sheet
  await addRowToSheet({ email, type: "NewsletterForm" }, "newsletter");

  console.log("Newsletter: ", email);

  return new Response(
    JSON.stringify({
      message: "Subscribed to Newsletter!",
    }),
    {
      status: 200,
    }
  );
}
