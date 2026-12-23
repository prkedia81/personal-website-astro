import addRowToSheet from "../src/services/spreadsheet.js";
import sendMail from "../src/services/emailer.js";

export async function POST(request: Request) {
  // Refuse forms posted from other websites.
  const from = request.headers.get("origin")?.replace(/^https?:\/\//, "");
  if (from !== request.headers.get("host")) {
    return new Response("Cross-site POST form submissions are forbidden", { status: 403 });
  }

  const data = await request.formData();
  console.log("HERE");

  const firstName = data.get("first_name") as string;
  const lastName = data.get("last_name") as string;
  const email = data.get("email") as string;
  const company = data.get("company") as string;
  const phoneNumber = data.get("phone_number") as string;
  const message = data.get("message") as string;

  const name = firstName + " " + lastName;
  const toMail = "prannaykedia1@gmail.com";
  const fromEmail = email || "prannaykedia4@gmail.com";

  // Both always run, so the sheet still has the message when the email fails.
  const [mail, row] = await Promise.allSettled([
    sendMail(
      name,
      fromEmail,
      toMail,
      name + " reached out to you through your website",
      message
    ),
    addRowToSheet(
      {
        name,
        email,
        company,
        phone_number: phoneNumber,
        message,
        type: "ContactForm",
      },
      "contact-me"
    ),
  ]);

  if (row.status === "rejected") console.error("Sheet:", String(row.reason));
  if (mail.status === "rejected") {
    console.error("Email:", String(mail.reason));
    return new Response(JSON.stringify({ message: "Message not sent" }), { status: 500 });
  }

  console.log(name, email, message);

  return new Response(
    JSON.stringify({
      message: "Contact us message sent!",
    }),
    {
      status: 200,
    }
  );
}
