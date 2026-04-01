import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";




export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);

    const search = searchParams.get("search") || "";
    const page = Number(searchParams.get("page")) || 1;
    const limit = 10; // 10 per page

    // 🔹 Fetch users
    const users = await prisma.user.findMany({
      where: {
        name: {
          contains: search,
        },
      },
      skip: (page - 1) * limit,
      take: limit,
      orderBy: {
        id: "asc",
      },
    });

    // 🔹 Count total users (for pagination)
    const total = await prisma.user.count({
      where: {
        name: {
          contains: search,
        },
      },
    });

    return NextResponse.json({
      users,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    });

  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Failed to fetch users" },
      { status: 500 }
    );
  }
}

// CREATE user
export async function POST(req: Request) {
  try {
    const body = await req.json();

    // Validation
    if (!body.name || !body.email || !body.role) {
      return NextResponse.json(
        { error: "All fields required" },
        { status: 400 }
      );
    }

    const user = await prisma.user.create({
      data: {
        name: body.name,
        email: body.email,
        role: body.role,
      },
    });

    return NextResponse.json(user, { status: 201 });
  } catch (error: any) {
    if (error.code === "P2002") {
      return NextResponse.json(
        { error: "Email already exists" },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "User creation failed" },
      { status: 500 }
    );
  }
}