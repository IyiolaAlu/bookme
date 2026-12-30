
import { Resend } from "resend"

const resend = new Resend(process.env.RESEND_API_KEY)

interface WelcomeEmailProps {
    email: string
    name: string
}

export async function sendWelcomeEmail({
    email,
    name,
}: WelcomeEmailProps) {
    const { error } = await resend.emails.send({
        from: "bookMe <onboarding@resend.dev>",
        to: email,
        subject: "Welcome to bookMe!",
        text: `Hi ${name},

Thank you for creating an account with bookMe!

You can now explore barbers and hairstylists, discover their services, and book your next appointment.

We're happy to have you!

The bookMe Team`,
    })

    if (error) {
        throw new Error(error.message)
    }
}
