export interface StylistTypes {
    _id: string
    businessName: string
    bio?: string
    location: string
    photos: string[]
    businessType: "barber" | "hairstylist"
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

