# E-commerce Application — Spring Boot & React

A full-stack e-commerce web application. The backend is a Spring Boot REST API secured with JWT and role-based access control, and the frontend is a React + TypeScript single-page app. Both run together with Docker Compose.

<!-- Add 2-3 screenshots here: login, product page, cart/checkout.
![Dashboard](docs/dashboard.png) -->

## Features

- **Authentication:** user registration and login with stateless JWT tokens
- **Role-based access:** `USER` and `ADMIN` roles enforced with Spring Security (`@PreAuthorize`)
- **Products:** browse the catalog and view product details
- **Shopping cart:** add items and update quantities
- **Checkout and orders:** place an order from the cart, view order history and order details
- **Admin:** manage users and products, view all orders, and update order status (pending, processing, shipped, delivered)
- **Tests:** unit and integration tests for controllers, services and security (JUnit 5, Mockito, Spring Boot Test)

## Tech Stack

| Layer | Technology |
|-------|------------|
| Backend | Java 17, Spring Boot 3.4.1, Spring Security, JWT, Spring Data JPA |
| Database | H2 for development, configurable for PostgreSQL or MySQL |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS, React Router, Axios |
| Build and run | Maven, Docker, Docker Compose |
| Testing | JUnit 5, Mockito, Spring Boot Test |

## Architecture

```
React + TypeScript (Vite)  --Axios + JWT-->  Spring Boot REST API  -->  Spring Data JPA  -->  H2 / PostgreSQL
        :5173                                        :8082
```

The backend uses a layered structure: `controller` (REST endpoints) → `service` (business logic) → `repository` (data access), with DTOs and centralized exception handling. The frontend keeps authentication and cart state in React Context and calls the API through a service layer in `frontend/src/services`.

## Getting Started

### Prerequisites

- Java 17+ and Maven (or use the Maven wrapper)
- Node.js 18+
- Docker and Docker Compose (optional)

### Option 1: Docker Compose

```bash
git clone https://github.com/azadmishra156/spring-boot-react-ecommerce-website.git
cd spring-boot-react-ecommerce-website

# create the backend config from the template, then set jwt.secret
cp backend/src/main/resources/application.properties.template backend/src/main/resources/application.properties

docker-compose up --build
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:8082

### Option 2: Run locally

**Backend**

```bash
cd backend
cp src/main/resources/application.properties.template src/main/resources/application.properties
# edit application.properties and set a strong jwt.secret (e.g. openssl rand -base64 64)
./mvnw spring-boot:run
```

**Frontend**

```bash
cd frontend
cp .env.example .env      # VITE_API_URL=http://localhost:8082
npm install
npm run dev
```

### Run the tests

```bash
cd backend
./mvnw test
```

## API Endpoints

| Area | Method and path | Access |
|------|-----------------|--------|
| Auth | `POST /api/auth/register`, `POST /api/auth/login` | Public |
| Products | `GET /api/products`, `GET /api/products/{id}` | Public |
| Cart | `GET /api/cart`, `POST /api/cart/items`, `PUT /api/cart/items/{itemId}` | User, Admin |
| Orders | `POST /api/orders/checkout`, `GET /api/orders`, `GET /api/orders/{id}` | User, Admin |
| User | `GET /api/user/dashboard`, `GET /api/user/profile/{email}` | User, Admin |
| Admin | `GET /api/admin/users`, `DELETE /api/admin/users/{id}` | Admin |
| Admin | `GET`, `POST`, `PUT`, `DELETE /api/admin/products` | Admin |
| Admin | `GET /api/admin/orders`, `GET /api/admin/orders/{id}` | Admin |
| Admin | `PUT /api/admin/orders/{id}/status` (PENDING → PROCESSING → SHIPPED → DELIVERED) | Admin |

## Project Structure

```
├── backend/                 Spring Boot API
│   └── src/main/java/com/ecommerce/app/
│       ├── controller/      REST endpoints
│       ├── service/         business logic
│       ├── repository/      Spring Data JPA repositories
│       ├── model/           JPA entities
│       ├── dto/             request and response objects
│       ├── security/        JWT and Spring Security configuration
│       └── exception/       custom exceptions and handlers
├── frontend/                React + TypeScript app
│   └── src/
│       ├── components/      Login, Dashboard, ShoppingCart, Checkout, OrderHistory, ...
│       ├── context/         AuthContext, CartContext
│       ├── services/        Axios API clients
│       └── types/           TypeScript types
└── docker-compose.yml
```

## Security Notes

- `application.properties` is not tracked in git. Create it from the `.template` file and set your own `jwt.secret`.
- The H2 console is for development only. Disable it in production (`spring.h2.console.enabled=false`).
- Use environment variables or a secret manager for credentials in production.

## License

This project is for educational purposes.
