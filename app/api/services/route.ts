import { getSession } from "@/lib/auth/auth";
import connectDB from "@/lib/db";
import { Service, Stylist } from "@/models";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
    await connectDB()
    
    try {
        const services = await Service.find()
        if (services.length === 0) {
            return NextResponse.json({ message: "No service found" }, { status: 404 })
        }
        return NextResponse.json(services, { status: 200 })
    } catch (error) {
        return NextResponse.json({ message: "No service found" }, { status: 503 })
    }
}

export async function POST(req: NextRequest) {
    await connectDB()

    try {
        const session = await getSession()
        if (!session) {
            return NextResponse.json({ message: "Login or create and account to perfom this action" }, { status: 401 })
        }
    
        const stylist = await Stylist.findOne({ userId: session.user.id})
        if (!stylist) {
            return NextResponse.json({message: "Stylist does not exist"}, {status: 404})
        }
        const body = await req.json()
        const {
            name,
            duration,
            price,
        } = body
        const service = await Service.create({
            stylistId: stylist._id,
            name,
            duration,
            price
        })
        if (!service) {
            return NextResponse.json({ message: "Error creating service" }, { status: 401 })
        }
        return NextResponse.json(service, { status: 201 })
    } catch (error) {
        return NextResponse.json({ message: "Error creating service" }, { status: 500 })
    }
}