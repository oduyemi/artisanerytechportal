
import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";

import { dbConnect } from "@/utils/db";
import { getCurrentUser } from "@/utils/auth";

import FileModel from "@/models/file.model";

import {
  getAuthorizedProject,
  type FileCategory,
} from "@/utils/project-files";

interface RouteContext {
  params: Promise<{ id: string }>;
}

interface ReorderItem {
  id: string;
  order: number;
}

const CATEGORIES: FileCategory[] = [
  "image",
  "brand-asset",
  "deliverable",
];

export async function PATCH(
  request: NextRequest,
  { params }: RouteContext
) {
  try {
    await dbConnect();

    // ==========================================
    // AUTHENTICATION
    // ==========================================

    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { success: false, error: "Unauthorized." },
        { status: 401 }
      );
    }

    if (!mongoose.Types.ObjectId.isValid(user._id)) {
      return NextResponse.json(
        { success: false, error: "Invalid user ID." },
        { status: 400 }
      );
    }

    const authorizedUser = {
      _id: new mongoose.Types.ObjectId(user._id),
      role: user.role,
    };

    // ==========================================
    // VALIDATE PROJECT
    // ==========================================

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, error: "Invalid project ID." },
        { status: 400 }
      );
    }

    const projectObjectId = new mongoose.Types.ObjectId(id);

    const access = await getAuthorizedProject(
      id,
      authorizedUser
    );

    if (!access.project) {
      return NextResponse.json(
        { success: false, error: access.error },
        { status: access.status }
      );
    }

    // ==========================================
    // PARSE REQUEST
    // ==========================================

    const body = await request.json();

    const { category, items } = body as {
      category: FileCategory;
      items: ReorderItem[];
    };

    if (
      !CATEGORIES.includes(category) ||
      !Array.isArray(items) ||
      items.length === 0 ||
      items.length > 100
    ) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Provide a valid category and 1–100 items.",
        },
        { status: 400 }
      );
    }

    // ==========================================
    // VALIDATE FILE IDS AND ORDER VALUES
    // ==========================================

    const ids = items.map((item) => item.id);

    if (
      items.some(
        (item) =>
          !item ||
          typeof item.id !== "string" ||
          !Number.isInteger(item.order) ||
          item.order < 0
      ) ||
      ids.some(
        (fileId) =>
          !mongoose.Types.ObjectId.isValid(fileId)
      ) ||
      new Set(ids).size !== ids.length
    ) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid file IDs or order values.",
        },
        { status: 400 }
      );
    }

    const fileObjectIds = ids.map(
      (fileId) => new mongoose.Types.ObjectId(fileId)
    );

    // ==========================================
    // VERIFY FILE OWNERSHIP
    // ==========================================

    const matchingFiles = await FileModel.find({
      _id: { $in: fileObjectIds },
      project: projectObjectId,
      category,
    })
      .select("_id")
      .lean();

    if (matchingFiles.length !== fileObjectIds.length) {
      return NextResponse.json(
        {
          success: false,
          error:
            "One or more files do not belong to this project and category.",
        },
        { status: 400 }
      );
    }

    // ==========================================
    // UPDATE FILE ORDER
    // ==========================================

    await FileModel.bulkWrite(
      items.map((item) => ({
        updateOne: {
          filter: {
            _id: new mongoose.Types.ObjectId(item.id),
            project: projectObjectId,
            category,
          },
          update: {
            $set: {
              order: item.order,
            },
          },
        },
      }))
    );

    // ==========================================
    // RESPONSE
    // ==========================================

    return NextResponse.json({
      success: true,
      message: "File order updated.",
    });
  } catch (error) {
    console.error("REORDER FILES ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Unable to reorder files.",
      },
      { status: 500 }
    );
  }
}
