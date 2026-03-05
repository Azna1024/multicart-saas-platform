# MultiCart - Multi-Vendor E-Commerce Platform

A comprehensive multi-vendor e-commerce platform built with the MERN stack (MongoDB, Express, React, Node.js). 

## Project Overview

MultiCart allows administrators to manage multiple vendors, tracks platform-wide orders and commissions, and provides dedicated dashboards for Admins, Vendors, and Customers.

## Features

- **Admin Dashboard**: Manage vendors, approve products, track global sales and commissions, and configure platform settings.
- **Vendor Dashboard**: Vendors can manage their inventory, view their specific orders, track earnings, and request payouts.
- **Customer Storefront**: Customers can browse products, filter by categories, add to cart/wishlist, and checkout securely.

## Tech Stack

### Frontend
- Vite
- React
- TypeScript
- Tailwind CSS
- shadcn/ui

### Backend
- Node.js
- Express
- MongoDB (Mongoose)
- TypeScript

## Getting Started

### Prerequisites
- Node.js & npm
- MongoDB Atlas account or local MongoDB instance

### Installation
1. Clone the repository.
2. Install dependencies in both `frontend` and `backend` directories.
   ```bash
   cd frontend
   npm install

   cd ../backend
   npm install
   ```
3. Set up environment variables locally in the `backend` folder containing your `MONGODB_URI`.
4. Start both development servers.
   ```bash
   # Terminal 1 (Frontend)
   cd frontend
   npm run dev

   # Terminal 2 (Backend)
   cd backend
   npm run dev
   ```
