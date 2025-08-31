import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

export async function PUT(
  request: NextRequest,
  { params }: { params: { itemId: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { quantity } = await request.json();

    if (typeof quantity !== "number" || quantity < 0) {
      return NextResponse.json({ error: "Invalid quantity" }, { status: 400 });
    }

    // Find user's cart
    const cart = await db.cart.findFirst({
      where: { userId: session.user.id },
    });

    if (!cart) {
      return NextResponse.json({ error: "Cart not found" }, { status: 404 });
    }

    if (quantity === 0) {
      // Remove item if quantity is 0
      await db.cartItem.deleteMany({
        where: {
          id: params.itemId,
          cartId: cart.id,
        },
      });
    } else {
      // Update quantity
      const updatedItem = await db.cartItem.updateMany({
        where: {
          id: params.itemId,
          cartId: cart.id,
        },
        data: { quantity },
      });

      if (updatedItem.count === 0) {
        return NextResponse.json(
          { error: "Cart item not found" },
          { status: 404 }
        );
      }
    }

    // Return updated cart
    const updatedCart = await db.cart.findFirst({
      where: { userId: session.user.id },
      include: {
        items: {
          include: {
            product: {
              include: {
                images: true,
                category: true,
              },
            },
            variant: true,
          },
        },
      },
    });

    if (!updatedCart) {
      return NextResponse.json({ error: "Cart not found" }, { status: 404 });
    }

    const cartItems = updatedCart.items.map((item) => ({
      id: item.id,
      productId: item.productId,
      variantId: item.variantId,
      quantity: item.quantity,
      name: item.product.name,
      price: Number(item.product.price),
      image:
        item.product.images.find((img) => img.isMain)?.url ||
        item.product.images[0]?.url,
      variantName: item.variant?.name,
    }));

    return NextResponse.json({
      id: updatedCart.id,
      items: cartItems,
      totalItems: cartItems.reduce((sum, item) => sum + item.quantity, 0),
      totalPrice: cartItems.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
      ),
    });
  } catch (error) {
    console.error("Error updating cart item:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { itemId: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Find user's cart
    const cart = await db.cart.findFirst({
      where: { userId: session.user.id },
    });

    if (!cart) {
      return NextResponse.json({ error: "Cart not found" }, { status: 404 });
    }

    // Delete cart item
    const deletedItem = await db.cartItem.deleteMany({
      where: {
        id: params.itemId,
        cartId: cart.id,
      },
    });

    if (deletedItem.count === 0) {
      return NextResponse.json(
        { error: "Cart item not found" },
        { status: 404 }
      );
    }

    // Return updated cart
    const updatedCart = await db.cart.findFirst({
      where: { userId: session.user.id },
      include: {
        items: {
          include: {
            product: {
              include: {
                images: true,
                category: true,
              },
            },
            variant: true,
          },
        },
      },
    });

    if (!updatedCart) {
      return NextResponse.json({ error: "Cart not found" }, { status: 404 });
    }

    const cartItems = updatedCart.items.map((item) => ({
      id: item.id,
      productId: item.productId,
      variantId: item.variantId,
      quantity: item.quantity,
      name: item.product.name,
      price: Number(item.product.price),
      image:
        item.product.images.find((img) => img.isMain)?.url ||
        item.product.images[0]?.url,
      variantName: item.variant?.name,
    }));

    return NextResponse.json({
      id: updatedCart.id,
      items: cartItems,
      totalItems: cartItems.reduce((sum, item) => sum + item.quantity, 0),
      totalPrice: cartItems.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
      ),
    });
  } catch (error) {
    console.error("Error deleting cart item:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
