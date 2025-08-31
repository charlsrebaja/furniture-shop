import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const productId = params.id;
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

    // Check if product exists
    const existingProduct = await db.product.findUnique({
      where: { id: productId },
      include: {
        images: true,
        variants: true,
      },
    });

    if (!existingProduct) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    // Update product
    await db.product.update({
      where: { id: productId },
      data: {
        name,
        slug: name
          ? name
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, "-")
              .replace(/^-+|-+$/g, "")
          : undefined,
        description,
        price: price ? parseFloat(price) : undefined,
        categoryId,
        isActive: isActive ?? true,
      },
    });

    // Update or create image if provided
    if (imageUrlInput) {
      // Delete existing main image if it exists
      await db.productImage.deleteMany({
        where: {
          productId,
          isMain: true,
        },
      });

      // Create new main image
      await db.productImage.create({
        data: {
          url: imageUrlInput,
          altText: name || existingProduct.name,
          isMain: true,
          productId,
        },
      });
    }

    // Update stock if provided
    if (stock !== undefined) {
      // Delete existing default variant
      await db.productVariant.deleteMany({
        where: {
          productId,
          isDefault: true,
        },
      });

      // Create new default variant with stock
      if (parseInt(stock) > 0) {
        await db.productVariant.create({
          data: {
            name: "Default",
            value: "Default",
            stock: parseInt(stock),
            productId,
            isDefault: true,
          },
        });
      }
    }

    // Get updated product with relations
    const finalProduct = await db.product.findUnique({
      where: { id: productId },
      include: {
        category: true,
        images: true,
        variants: true,
      },
    });

    if (!finalProduct) {
      return NextResponse.json(
        { error: "Product not found after update" },
        { status: 404 }
      );
    }

    // Get main image URL and total stock
    const mainImage =
      finalProduct.images.find((img) => img.isMain) || finalProduct.images[0];
    const imageUrl = mainImage?.url || null;
    const totalStock = finalProduct.variants.reduce(
      (sum, variant) => sum + variant.stock,
      0
    );

    return NextResponse.json({
      product: {
        id: finalProduct.id,
        name: finalProduct.name,
        slug: finalProduct.slug,
        description: finalProduct.description,
        price:
          typeof finalProduct.price === "object" &&
          "toNumber" in finalProduct.price
            ? finalProduct.price.toNumber()
            : Number(finalProduct.price),
        salePrice: finalProduct.salePrice
          ? typeof finalProduct.salePrice === "object" &&
            "toNumber" in finalProduct.salePrice
            ? finalProduct.salePrice.toNumber()
            : Number(finalProduct.salePrice)
          : null,
        sku: finalProduct.sku,
        isActive: finalProduct.isActive,
        isFeatured: finalProduct.isFeatured,
        categoryId: finalProduct.categoryId,
        category: finalProduct.category,
        imageUrl,
        stock: totalStock,
        images: finalProduct.images,
        variants: finalProduct.variants,
        createdAt: finalProduct.createdAt,
        updatedAt: finalProduct.updatedAt,
      },
    });
  } catch (error) {
    console.error("Error updating product:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const productId = params.id;

    // Check if product exists
    const product = await db.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    // Delete product (cascade will handle related records)
    await db.product.delete({
      where: { id: productId },
    });

    return NextResponse.json({
      message: "Product deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting product:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
