import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { Prisma } from "@prisma/client";

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const {
      name,
      description,
      price,
      imageUrl: imageUrlInput,
      categoryId,
      stock,
      isActive,
    } = body;

    // Validate required fields
    if (!name || !description || !price || !categoryId) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Validate category exists
    const category = await db.category.findUnique({
      where: { id: categoryId },
    });
    if (!category) {
      return NextResponse.json(
        { error: "Invalid categoryId - category not found" },
        { status: 400 }
      );
    }

    // Create product
    const newProduct = await db.product.create({
      data: {
        name,
        slug: name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-+|-+$/g, ""),
        description,
        price: parseFloat(price),
        sku: `SKU-${Date.now()}`,
        categoryId,
        isActive: isActive ?? true,
      },
      include: {
        category: true,
        images: true,
        variants: true,
      },
    });

    // If imageUrl provided, create a product image
    if (imageUrlInput) {
      await db.productImage.create({
        data: {
          url: imageUrlInput,
          altText: name,
          isMain: true,
          productId: newProduct.id,
        },
      });
    }

    // If stock provided, create a default variant
    if (stock && parseInt(stock) > 0) {
      await db.productVariant.create({
        data: {
          name: "Default",
          value: "Default",
          stock: parseInt(stock),
          productId: newProduct.id,
          isDefault: true,
        },
      });
    }

    // Get main image URL
    const mainImage =
      newProduct.images.find((img) => img.isMain) || newProduct.images[0];
    const imageUrl = mainImage?.url || null;

    // Get total stock from variants
    const totalStock = newProduct.variants.reduce(
      (sum, variant) => sum + variant.stock,
      0
    );

    return NextResponse.json({
      product: {
        id: newProduct.id,
        name: newProduct.name,
        slug: newProduct.slug,
        description: newProduct.description,
        price: newProduct.price,
        salePrice: newProduct.salePrice,
        sku: newProduct.sku,
        isActive: newProduct.isActive,
        isFeatured: newProduct.isFeatured,
        categoryId: newProduct.categoryId,
        category: newProduct.category,
        imageUrl,
        stock: totalStock,
        images: newProduct.images,
        variants: newProduct.variants,
        createdAt: newProduct.createdAt,
        updatedAt: newProduct.updatedAt,
      },
    });
  } catch (error) {
    console.error("Error creating product:", error);

    // Prisma unique constraint error
    const errObj = error as { code?: string; meta?: unknown } | undefined;
    if (errObj?.code === "P2002") {
      const meta = errObj.meta as { target?: unknown } | undefined;
      const target = meta?.target ? String(meta.target) : "unique field";
      return NextResponse.json(
        { error: `Duplicate value for ${target}` },
        { status: 409 }
      );
    }

    // Validation / casting issues
    if (error instanceof Prisma.PrismaClientValidationError) {
      return NextResponse.json(
        { error: "Validation error creating product" },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const search = searchParams.get("search") || "";
    const categoryId = searchParams.get("categoryId");

    const skip = (page - 1) * limit;

    // Build where clause
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const where: any = {
      isActive: true,
    };

    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
      ];
    }

    if (categoryId) {
      where.categoryId = categoryId;
    }

    // Get products with pagination
    const [products, total] = await Promise.all([
      db.product.findMany({
        where,
        include: {
          category: true,
          images: true,
          variants: true,
        },
        skip,
        take: limit,
        orderBy: {
          createdAt: "desc",
        },
      }),
      db.product.count({ where }),
    ]);

    return NextResponse.json({
      products: products.map((product) => {
        const mainImage =
          product.images.find((img) => img.isMain) || product.images[0];
        const imageUrl = mainImage?.url || null;
        const totalStock = product.variants.reduce(
          (sum, variant) => sum + variant.stock,
          0
        );

        return {
          id: product.id,
          name: product.name,
          slug: product.slug,
          description: product.description,
          price:
            typeof product.price === "object" && "toNumber" in product.price
              ? product.price.toNumber()
              : Number(product.price),
          salePrice: product.salePrice
            ? typeof product.salePrice === "object" &&
              "toNumber" in product.salePrice
              ? product.salePrice.toNumber()
              : Number(product.salePrice)
            : null,
          sku: product.sku,
          isActive: product.isActive,
          isFeatured: product.isFeatured,
          categoryId: product.categoryId,
          category: product.category,
          imageUrl,
          stock: totalStock,
          images: product.images,
          variants: product.variants,
          createdAt: product.createdAt,
          updatedAt: product.updatedAt,
        };
      }),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching products:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
