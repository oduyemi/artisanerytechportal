import { transporter } from "./tansporter";

export const sendEmail = async (
  to: string,
  subject: string,
  html: string
) => {
  await transporter.sendMail({
    from: `"Artisanery Tech" <info@artisanerytech.com>`,
    to,
    subject,
    html,
  });
};