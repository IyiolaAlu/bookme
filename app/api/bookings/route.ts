import { getSession } from "@/lib/auth/auth";
import connectDB from "@/lib/db";
import { Booking, Service, Stylist } from "@/models";
import { addMinutes } from "date-fns";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { formatInTimeZone, fromZonedTime } from "date-fns-tz";

const bookingSchema = z.object({
    stylistId: z.string().min(1, "Stylist ID is required"),
    serviceId: z.string().min(1, "Service ID is required"),
    appointmentDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD"),
    startTime: z.string().regex(/^\d{2}:\d{2}$/, "Time must be HH:MM"),
    notes: z.string().optional()
});


export async function GET(req: NextRequest) {
    await connectDB()
    const session = await getSession() 
    if (!session) {
        return NextResponse.json({ message: "Unauthorized" }, { status: 401 })
    }
    try {
        const bookings = await Booking.find({ customerId: session?.user.id })
        if (bookings.length === 0) {
            return NextResponse.json({ message: "No booking found" }, { status: 404 })
        }
        return NextResponse.json(bookings, { status: 200 })
    } catch (error) {
        return NextResponse.json({ message: "No booking found" }, { status: 503 })
    }
}

export async function POST(req: NextRequest) {
    await connectDB()

    try {
        const session = await getSession()
        if (!session) {
            return NextResponse.json({ message: "Login or create and account to perfom this action" }, { status: 401 })
        }

        const body = await req.json()
        const parsed = bookingSchema.safeParse(body);
        if (!parsed.success) {
            return NextResponse.json({ message: "Invalid data", errors: parsed.error.issues }, { status: 400 });
        }


        const { stylistId, serviceId, appointmentDate, startTime, notes } = parsed.data;
        const [year, month, day] = appointmentDate.split("-").map(Number);

        const validDate = new Date(Date.UTC(year, month - 1, day));
        const bookingDate = validDate;

        if (
            validDate.getUTCFullYear() !== year ||
            validDate.getUTCMonth() !== month - 1 ||
            validDate.getUTCDate() !== day
        ) {
            return NextResponse.json(
                { message: "Invalid appointment date." },
                { status: 400 }
            );
        }
        const now = new Date();
        const timeZone = "Africa/Lagos";

        const today = formatInTimeZone(
            new Date(),
            timeZone,
            "yyyy-MM-dd"
        );

        if (appointmentDate < today) {
            return NextResponse.json(
                { message: "You cannot book an appointment in the past." },
                { status: 400 }
            );
        }



        const requestedDateTime = fromZonedTime(
            `${appointmentDate}T${startTime}:00`,
            timeZone
        );

        if (requestedDateTime <= now) {
            return NextResponse.json(
                { message: "You cannot book an appointment for a time that has passed." },
                { status: 400 }
            );
        }


        const stylist = await Stylist.findById(stylistId)
        if (!stylist) {
            return NextResponse.json({ message: "Stylist not found" }, { status: 404 })
        }

        const service = await Service.findById(serviceId)
        if (!service) {
            return NextResponse.json({ message: "Service not found" }, { status: 404 })
        }
        if (service.stylistId.toString() !== stylistId) {
            return NextResponse.json({ message: "Error" }, { status: 404 })
        }


        const daysOfWeek = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
        const dayIndex = validDate.getUTCDay();
        const dayName = daysOfWeek[dayIndex] as "monday" | "tuesday" | "wednesday" | "thursday" | "friday" | "saturday" | "sunday";


        const dayConfig = stylist.workingHours[dayName];


        if (!dayConfig || !dayConfig.isOpen) {
            return NextResponse.json({ message: `Stylist is closed on ${dayName}` }, { status: 400 });
        }

        if (startTime < dayConfig.open || startTime >= dayConfig.close) {
            return NextResponse.json({ message: `Stylist is only available between ${dayConfig.open} and ${dayConfig.close}` }, { status: 400 });
        }

        const startDateTime = fromZonedTime(
            `${appointmentDate}T${startTime}:00`,
            timeZone
        );

        const endDateTime = addMinutes(startDateTime, service.duration);

        const endTime = formatInTimeZone(
            endDateTime,
            timeZone,
            "HH:mm"
        );

        if (endTime > dayConfig.close) {
            return NextResponse.json(
                { message: "This service will run past closing time." },
                { status: 400 }
            )
        }
        const existingBooking = await Booking.findOne({
            stylistId: stylistId,
            appointmentDate: bookingDate,
            startTime: { $lt: endTime },
            endTime: { $gt: startTime },
            status: { $ne: "cancelled" }
        })


        if (existingBooking) {
            return NextResponse.json({ message: "This time slot overlaps with an existing booking." }, { status: 400 })
        }
        const booking = await Booking.create({
            customerId: session.user.id,
            stylistId,
            serviceId,
            appointmentDate: bookingDate,
            startTime,
            endTime,
            status: "pending",
            notes,
            price: service.price
        })
        if (!booking) {
            return NextResponse.json({ message: "Error creating booking" }, { status: 401 })
        }
        return NextResponse.json(booking, { status: 201 })
    } catch (error) {
        console.error(error);

        return NextResponse.json({ message: "Error creating booking" }, { status: 500 })
    }
}