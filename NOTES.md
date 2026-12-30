//
startDateTime = when the appointment begins.

service.duration = how long the service takes.

addMinutes() = adds that duration to the starting time.

endDateTime = the calculated finishing time.
//



//1. Get the day of the week (e.g., "sunday", "monday")
getDay() returns 0 for Sunday, 1 for Monday, etc.
const daysOfWeek = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
const dayIndex = new Date(appointmentDate).getDay();
const dayName = daysOfWeek[dayIndex] as "monday" | "tuesday" | "wednesday" | "thursday" | "friday" | "saturday" | "sunday";

        2. Get the working hours for that specific day
        const dayConfig = stylist.workingHours[dayName];

        3. Check if the shop is closed
        if (!dayConfig || !dayConfig.isOpen) {
            return NextResponse.json({ message: `Stylist is closed on ${dayName}` }, { status: 400 });
        }

        4. Check if the time is outside working hours
        Since your times are strings like "09:00" and "17:00", we can compare them directly!
        if (startTime < dayConfig.open || startTime >= dayConfig.close) {
            return NextResponse.json({ message: `Stylist is only available between ${dayConfig.open} and ${dayConfig.close}` }, { status: 400 });
        }
//


//  const existingBooking = await Booking.findOne({
            stylistId: stylistId,
            appointmentDate: appointmentDate,
            // This is the overlap magic:
            startTime: { $lt: endTime },
            endTime: { $gt: startTime },
            status: { $ne: "cancelled" }
        })

//findOne() returns one matching booking or null.



$lt checks whether the existing booking starts before the new booking ends.



$gt checks whether the existing booking ends after the new booking starts.



$ne means "not equal to", so cancelled bookings are excluded.

//Page background: #0A0A0A



Card background: #161616



Input background: #111111



Border: #2A2A2A



Gold accent: #D6A8//