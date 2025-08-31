import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Start seeding...");

  // Create admin user with password
  const hashedPassword = await bcrypt.hash("admin123", 12);

  const adminUser = await prisma.user.upsert({
    where: { email: "admin@gmail.com" },
    update: {
      password: hashedPassword,
      role: Role.ADMIN,
    },
    create: {
      email: "admin@gmail.com",
      name: "Admin User",
      password: hashedPassword,
      role: Role.ADMIN,
    },
  });

  console.log("Admin user created/updated:", adminUser.email);

  // Create sample categories
  const livingRoomCategory = await prisma.category.upsert({
    where: { slug: "living-room" },
    update: {},
    create: {
      name: "Living Room",
      slug: "living-room",
      description: "Comfortable and stylish furniture for your living room",
      isActive: true,
    },
  });

  const bedroomCategory = await prisma.category.upsert({
    where: { slug: "bedroom" },
    update: {},
    create: {
      name: "Bedroom",
      slug: "bedroom",
      description: "Peaceful and elegant bedroom furniture",
      isActive: true,
    },
  });

  const diningCategory = await prisma.category.upsert({
    where: { slug: "dining-room" },
    update: {},
    create: {
      name: "Dining Room",
      slug: "dining-room",
      description: "Perfect furniture for family gatherings",
      isActive: true,
    },
  });

  // Create sample products with images
  void (await prisma.product.upsert({
    where: { slug: "modern-sectional-sofa" },
    update: {
      images: {
        deleteMany: {},
        create: [
          {
            url: "/images/product1.jpg",
            altText: "Modern Sectional Sofa - Main View",
            isMain: true,
            order: 1,
          },
          {
            url: "/images/product2.jpg",
            altText: "Modern Sectional Sofa - Side View",
            isMain: false,
            order: 2,
          },
        ],
      },
    },
    create: {
      name: "Modern Sectional Sofa",
      slug: "modern-sectional-sofa",
      description:
        "A comfortable and stylish sectional sofa perfect for any living room.",
      price: 1299.99,
      salePrice: 999.99,
      sku: "SOFA-001",
      isActive: true,
      isFeatured: true,
      categoryId: livingRoomCategory.id,
      images: {
        create: [
          {
            url: "/images/product1.jpg",
            altText: "Modern Sectional Sofa - Main View",
            isMain: true,
            order: 1,
          },
          {
            url: "/images/product2.jpg",
            altText: "Modern Sectional Sofa - Side View",
            isMain: false,
            order: 2,
          },
        ],
      },
    },
  }));

  void (await prisma.product.upsert({
    where: { slug: "oak-dining-table" },
    update: {
      images: {
        deleteMany: {},
        create: [
          {
            url: "/images/product3.jpg",
            altText: "Oak Dining Table - Main View",
            isMain: true,
            order: 1,
          },
          {
            url: "/images/product4.jpg",
            altText: "Oak Dining Table - Detail View",
            isMain: false,
            order: 2,
          },
        ],
      },
    },
    create: {
      name: "Oak Dining Table",
      slug: "oak-dining-table",
      description:
        "Beautiful solid oak dining table that seats 6 people comfortably.",
      price: 899.99,
      sku: "TABLE-001",
      isActive: true,
      isFeatured: true,
      categoryId: diningCategory.id,
      images: {
        create: [
          {
            url: "/images/product3.jpg",
            altText: "Oak Dining Table - Main View",
            isMain: true,
            order: 1,
          },
          {
            url: "/images/product4.jpg",
            altText: "Oak Dining Table - Detail View",
            isMain: false,
            order: 2,
          },
        ],
      },
    },
  }));

  void (await prisma.product.upsert({
    where: { slug: "king-size-platform-bed" },
    update: {
      images: {
        deleteMany: {},
        create: [
          {
            url: "/images/product5.jpg",
            altText: "King Size Platform Bed - Main View",
            isMain: true,
            order: 1,
          },
          {
            url: "/images/product6.jpg",
            altText: "King Size Platform Bed - Storage Detail",
            isMain: false,
            order: 2,
          },
        ],
      },
    },
    create: {
      name: "King Size Platform Bed",
      slug: "king-size-platform-bed",
      description: "Modern platform bed with built-in nightstands.",
      price: 799.99,
      sku: "BED-001",
      isActive: true,
      categoryId: bedroomCategory.id,
      images: {
        create: [
          {
            url: "/images/product5.jpg",
            altText: "King Size Platform Bed - Main View",
            isMain: true,
            order: 1,
          },
          {
            url: "/images/product6.jpg",
            altText: "King Size Platform Bed - Storage Detail",
            isMain: false,
            order: 2,
          },
        ],
      },
    },
  }));

  // Create additional sample products with images
  void (await prisma.product.upsert({
    where: { slug: "leather-armchair" },
    update: {},
    create: {
      name: "Leather Armchair",
      slug: "leather-armchair",
      description: "Premium leather armchair with comfortable cushioning.",
      price: 599.99,
      sku: "CHAIR-001",
      isActive: true,
      isFeatured: false,
      categoryId: livingRoomCategory.id,
      images: {
        create: [
          {
            url: "/images/product7.jpg",
            altText: "Leather Armchair - Main View",
            isMain: true,
            order: 1,
          },
        ],
      },
    },
  }));

  void (await prisma.product.upsert({
    where: { slug: "modern-bookshelf" },
    update: {},
    create: {
      name: "Modern Bookshelf",
      slug: "modern-bookshelf",
      description: "Contemporary bookshelf with multiple shelves for storage.",
      price: 349.99,
      sku: "SHELF-001",
      isActive: true,
      isFeatured: false,
      categoryId: livingRoomCategory.id,
      images: {
        create: [
          {
            url: "/images/product8.jpg",
            altText: "Modern Bookshelf - Main View",
            isMain: true,
            order: 1,
          },
        ],
      },
    },
  }));

  void (await prisma.product.upsert({
    where: { slug: "glass-coffee-table" },
    update: {},
    create: {
      name: "Glass Coffee Table",
      slug: "glass-coffee-table",
      description: "Elegant glass coffee table with metal frame.",
      price: 299.99,
      sku: "TABLE-002",
      isActive: true,
      isFeatured: false,
      categoryId: livingRoomCategory.id,
      images: {
        create: [
          {
            url: "/images/product9.jpg",
            altText: "Glass Coffee Table - Main View",
            isMain: true,
            order: 1,
          },
        ],
      },
    },
  }));

  void (await prisma.product.upsert({
    where: { slug: "wooden-nightstand" },
    update: {},
    create: {
      name: "Wooden Nightstand",
      slug: "wooden-nightstand",
      description: "Solid wood nightstand with drawer storage.",
      price: 199.99,
      sku: "NIGHT-001",
      isActive: true,
      isFeatured: false,
      categoryId: bedroomCategory.id,
      images: {
        create: [
          {
            url: "/images/product10.jpg",
            altText: "Wooden Nightstand - Main View",
            isMain: true,
            order: 1,
          },
        ],
      },
    },
  }));

  console.log("Seeding finished.");
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
