# Furniture Shop E-commerce Platform

A modern, full-stack e-commerce platform built with Next.js 15, TypeScript, and Prisma for selling furniture online.

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: NextAuth.js
- **Payments**: Stripe
- **State Management**: Zustand
- **Form Handling**: React Hook Form + Zod
- **Image Storage**: Cloudinary
- **UI Components**: Radix UI + Lucide Icons

## Features

### Customer Features

- Browse products by categories
- Product search and filtering
- Shopping cart functionality
- User authentication (Google OAuth)
- Secure checkout with Stripe
- Order history and tracking
- Responsive design

### Admin Features

- Admin dashboard with analytics
- Product management (CRUD)
- Category management
- Order management
- Customer management
- Image uploads via Cloudinary

## Database Schema

The application uses a comprehensive database schema with the following main entities:

- Users (with role-based access)
- Products with variants and images
- Categories
- Shopping carts
- Orders with shipping addresses
- NextAuth.js session management

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL database

### Installation

1. Clone the repository:

```bash
git clone <repository-url>
cd furniture-shop
```

2. Install dependencies:

```bash
npm install
```

3. Set up environment variables:
   Copy `.env.example` to `.env` and fill in your values:

```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/furniture_shop"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key-here"

# OAuth Providers
GOOGLE_CLIENT_ID=""
GOOGLE_CLIENT_SECRET=""

# Stripe
STRIPE_PUBLISHABLE_KEY=""
STRIPE_SECRET_KEY=""
STRIPE_WEBHOOK_SECRET=""

# Cloudinary
CLOUDINARY_CLOUD_NAME=""
CLOUDINARY_API_KEY=""
CLOUDINARY_API_SECRET=""
```

4. Set up the database:

```bash
# Generate Prisma client
npm run db:generate

# Run migrations
npm run db:migrate

# Seed the database (optional)
npm run db:seed
```

5. Start the development server:

```bash
npm run dev
```

Visit `http://localhost:3000` to see the application.

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run db:generate` - Generate Prisma client
- `npm run db:migrate` - Run database migrations
- `npm run db:push` - Push schema changes to database
- `npm run db:studio` - Open Prisma Studio
- `npm run db:seed` - Seed the database
- `npm run admin:setup` - Ensure admin user exists
- `npm run admin:verify` - Verify admin user setup

## Project Structure

```
src/
├── app/                    # Next.js App Router
│   ├── (storefront)/      # Customer-facing pages
│   ├── admin/             # Admin dashboard
│   ├── api/               # API routes
│   └── layout.tsx         # Root layout
├── components/            # React components
│   ├── ui/               # Reusable UI components
│   ├── layout/           # Layout components
│   └── admin/            # Admin-specific components
├── lib/                  # Utility libraries
│   ├── auth.ts           # NextAuth configuration
│   ├── db.ts             # Prisma client
│   └── utils.ts          # Helper functions
└── store/                # Zustand stores
    └── cart.ts           # Shopping cart state

prisma/
├── schema.prisma         # Database schema
└── seed.ts              # Database seeding
```

## Admin Access

The application includes a default admin user that is automatically created during database seeding.

### Default Admin Credentials

- **Email**: `admin@gmail.com`
- **Password**: `admin123`
- **Role**: `ADMIN`

### Setting up Admin User

1. **Automatic Setup (Recommended)**:

   ```bash
   npm run db:seed
   ```

   This will create the admin user along with sample data.

2. **Manual Setup**:

   ```bash
   npm run admin:setup
   ```

3. **Verify Admin User**:

   ```bash
   npm run admin:verify
   ```

4. **API Setup** (for production):
   You can also call the admin setup endpoint:
   ```bash
   GET /api/admin/setup
   ```

### Accessing Admin Panel

1. Sign in using the admin credentials at `/auth/signin`
2. Navigate to `/admin` to access the admin dashboard
3. The admin user has full access to manage products, categories, orders, and users

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests and linting
5. Submit a pull request

## License

This project is licensed under the MIT License.
