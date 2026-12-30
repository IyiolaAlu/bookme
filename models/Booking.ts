import mongoose, { Schema } from "mongoose";
import { Document } from "mongoose";

export interface BookingTypes extends Document{
    customerId: string
    stylistId: mongoose.Types.ObjectId
    serviceId: mongoose.Types.ObjectId
    appointmentDate: Date
    startTime: string
    endTime: string
    status: string
    notes?: string
    price: number
}

export const bookingSchema = new Schema<BookingTypes>({
    customerId: {
        type: String,
        required: true,
    },

    stylistId: {
        type: Schema.Types.ObjectId,
        ref: "Stylist",
        required: true,
    },

    serviceId: {
        type: Schema.Types.ObjectId,
        ref: "Service",
        required: true,
    },

     appointmentDate: {
        type: Date,
        required: true,
    },

    startTime: {
        type: String,
        required: true,
    },

    endTime: {
        type: String,
        required: true,
    },

    status: {
        type: String,
        enum: ["pending", "confirmed", "cancelled", "completed"],
        default: "pending",
        required: true
    },
      notes: {
        type: String,
        required: false,
    },
      price: {
        type: Number,
        required: true,
    }
}, {timestamps: true})

export default mongoose.models.Booking || mongoose.model<BookingTypes>("Booking", bookingSchema)