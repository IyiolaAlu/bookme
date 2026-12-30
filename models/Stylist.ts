import mongoose, { Document, Schema } from "mongoose"

const daySchema = new Schema({
    open: { type: String, required: true, default: "09:00" },
    close: { type: String, required: true, default: "17:00" },
    isOpen: { type: Boolean, required: true, default: false }
}, { _id: false })

export interface StylistTypes extends Document {
    userId: string
    businessName: string
    bio?: string
    location: string
    photos: string[]
    businessType: string
    workingHours: {
        monday: { open: string; close: string; isOpen: boolean }
        tuesday: { open: string; close: string; isOpen: boolean }
        wednesday: { open: string; close: string; isOpen: boolean }
        thursday: { open: string; close: string; isOpen: boolean }
        friday: { open: string; close: string; isOpen: boolean }
        saturday: { open: string; close: string; isOpen: boolean }
        sunday: { open: string; close: string; isOpen: boolean }
    }
}

const stylistSchema = new Schema<StylistTypes>({
    userId: {
        type: String,
        required: true,
        unique: true,
    },
    businessType: {
        type: String,
        enum: ["barber", "hairstylist"],
        required: true
    },
    businessName: {
        type: String,
        required: true,
    },
    location: {
        type: String,
        required: true,
    },
    bio: {
        type: String,
        required: false,
    },
    photos: {
        type: [String],
        default: [],
    }, 
    workingHours: {
        monday: {
            type: daySchema,
        },
        tuesday: {
            type: daySchema,
        },
        wednesday: {
          type: daySchema,
        },
        thursday: {
          type: daySchema,
        },
        friday: {
            type: daySchema,
        },
        saturday: {
            type: daySchema,
        },
        sunday: {
            type: daySchema,
        },
    }
}, { timestamps: true })


export default mongoose.models.Stylist || mongoose.model<StylistTypes>("Stylist", stylistSchema) 