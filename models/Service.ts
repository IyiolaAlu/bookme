import mongoose, { Document, Schema } from "mongoose";

export interface ServiceTypes extends Document {
    stylistId: mongoose.Types.ObjectId
    name: string
    duration: number
    price: number
}

export const serviceSchema = new Schema<ServiceTypes>({
    stylistId: {
        type: Schema.Types.ObjectId,
        ref: "Stylist",
        required: true
    },
    name: {
        type: String,
        required: true
    },
    duration: {
        type: Number,
        required: true,
        min: 1
    },
    price: {
        type: Number,
        required: true,
        min: 0
    },
}, { timestamps: true })

export default mongoose.models.Service || mongoose.model<ServiceTypes>("Service", serviceSchema)