import connectDB from "@/lib/db"
import { Stylist } from "@/models"
import { connection } from "next/server"
import StylistCard from "./StylistCard"
import { StylistTypes } from "@/models/ModelTypes"

export default async function StylistsList() {
    await connection()
    await connectDB()
    const stylistsData = await Stylist.find().lean()
    const stylists = JSON.parse(JSON.stringify(stylistsData))
    const latestStylists = [...stylists]
  .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  .slice(0, 3)
    return (
        <div className="flex gap-10 flex-wrap">
            {
                latestStylists.slice(0, 3).map((stylist : StylistTypes)=>(
                    <StylistCard
                    key={stylist._id} {...stylist}
                    />
                ))
            }
        </div>
    )
}