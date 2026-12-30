import { getSession } from "@/lib/auth/auth";
import connectDB from "@/lib/db";
import { Stylist } from "@/models";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
    await connectDB() 

    try {
        const stylists = await Stylist.find()
        if (stylists.length === 0) {
            return NextResponse.json({message: "No stylists found"}, {status: 404})
        }
        return NextResponse.json(stylists, {status: 200})
    } catch (error) {
        return NextResponse.json({message: "No stylists found"}, {status: 500})
    }
}

export async function POST(req: NextRequest) {
    await connectDB()

    try {
         const session = await getSession()
        if (!session) {
            return NextResponse.json({message: "Login or create and account to perfom this action"}, {status: 401})
        }
        const body = await req.json()
        const { 
            businessName,
            location,
            businessType,
            bio,
            photos,
            workingHours,
            } = body
            
        const stylist = await Stylist.create({
            userId: session.user.id,
            businessName,
            businessType,
            location,
            bio,
            photos,
            workingHours
        })
        if (!stylist) {
            return NextResponse.json({message: "Error creating stylist"}, {status: 401})
        }
        return NextResponse.json(stylist, {status: 201})
    } catch (error: any) {
    console.log("SERVER ERROR:", error); // This prints to VS Code terminal
    return NextResponse.json({ message: error.message || "Error creating stylist" }, { status: 500 })
}
}