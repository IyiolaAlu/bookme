import { getSession } from "@/lib/auth/auth";
import connectDB from "@/lib/db";
import { Stylist } from "@/models";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest, { params }: {
    params: Promise<{ id: string }>
}) {

    await connectDB()
    const { id } = await params

    try {
        const stylist = await Stylist.findById(id).populate("photos")
        if (!stylist) return NextResponse.json({ message: "Error fetching stylist" }, { status: 404 })
        return NextResponse.json(stylist, { status: 200 })
    } catch (error) {
        return NextResponse.json({ message: "Error fetching stylist" }, { status: 503 })
    }

}

export async function PUT(req: NextRequest, { params }: {
    params: Promise<{ id: string }>
}) {

    await connectDB()
    const session = await getSession()
    if (!session) {
        return NextResponse.json({ message: "Error fetching stylist" }, { status: 2401 })
    }
    const { id } = await params
    try {
        const body = await req.json()
        const { 
            businessType,
            businessName,
            bio,
            photos,
            location,
            workingHours } = body
        const stylist = await Stylist.findOneAndUpdate({_id: id, userId: session.user.id}, {
            
            businessType,
            businessName,
            bio,
            photos,
            location,
            workingHours
        }, {
            new: true
        })
        if (!stylist) return NextResponse.json({ message: "Error creating stylist" }, { status: 404 })
        return NextResponse.json(stylist, { status: 200 })
    } catch (error) {
        return NextResponse.json({ message: "Error fetching stylist" }, { status: 500 })
    }
}


export async function DELETE(req: NextRequest, { params }: {
    params: Promise<{ id: string }>
}) {

    await connectDB()
    const session = await getSession()
    if (!session) {
        return NextResponse.json({ message: "Error fetching stylist" }, { status: 401 })
    }
    const { id } = await params
    try {
     
        const stylist = await Stylist.findOneAndDelete({_id: id, userId: session.user.id})
        if (!stylist) return NextResponse.json({ message: "Error deleting stylist" }, { status: 404 })
        return NextResponse.json({message: "Stylist deleted successfully"}, { status: 200 })
    } catch (error) {
        return NextResponse.json({ message: "Error fetching stylist" }, { status: 500 })
    }

}