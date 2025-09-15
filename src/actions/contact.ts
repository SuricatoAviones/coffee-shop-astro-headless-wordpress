import { nullToEmptyString } from "@/helpers";
import { defineAction } from "astro:actions";
import { z } from "zod";
export const contact = {
  sendEmail: defineAction({
    accept: 'form',
    input: z.object({
      name: z.preprocess(nullToEmptyString, z.string().min(1, { message: "El nombre es obligatorio" })),
      email: z.preprocess(nullToEmptyString, z.string().min(1,{ message: "El email no es válido" }).email({ message: "El email no es válido" })),
      subject: z.preprocess(nullToEmptyString, z.string().min(1, { message: "El asunto es obligatorio" })),
      message: z.preprocess(nullToEmptyString, z.string().min(30, { message: "El mensaje es obligatorio o es muy Corto" })),
    }),
    handler: async (input) => {
      const url = `${import.meta.env.HOME_URL}wp-json/contact-form-7/v1/contact-forms/136/feedback`

      const formData = new FormData();
      formData.append('your-name', input.name);
      formData.append('your-email', input.email);
      formData.append('your-subject', input.subject);
      formData.append('your-message', input.message);
      formData.append('_wpcf7_unit_tag', '_wpcf7_unit_tag');

      const res = await fetch(url, {
        method: 'POST',
        body: formData
      });

    await res.json();

      return{
        error: false,
        message: 'Mensaje se ha enviado correctamente',
      }

    },
  }),
};
