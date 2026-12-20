# Portfolio Website – REST API & Backend Development

## Project Overview

This project implements a RESTful backend API for managing contact messages submitted through a portfolio website.

The backend is developed using Node.js, Express.js, and SQLite. It supports Create, Read, Update, and Delete (CRUD) operations for contact records.

## Live Deployment

**Backend API URL:**  
https://portfolio-backend-api-6ew4.onrender.com

**API Root Endpoint:**  
https://portfolio-backend-api-6ew4.onrender.com/

**Portfolio Frontend:**  
https://my-portfolio-5ojr.onrender.com

## Technologies Used

- Node.js
- Express.js
- SQLite
- better-sqlite3
- JavaScript
- Postman

## Database Structure

### Contacts Table

| Column | Description |
|---|---|
| id | Unique contact ID |
| name | Contact name |
| email | Contact email |
| subject | Message subject |
| message | Contact message |
| created_at | Record creation timestamp |

## REST API Endpoints

Base URL:

`https://portfolio-backend-api-6ew4.onrender.com`

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/contacts` | Create a contact |
| GET | `/api/contacts` | Retrieve all contacts |
| GET | `/api/contacts/:id` | Retrieve a contact by ID |
| PUT | `/api/contacts/:id` | Update a contact |
| DELETE | `/api/contacts/:id` | Delete a contact |

## API Request Examples

### 1. Create Contact

**Method:** POST

**Endpoint:** `/api/contacts`

**Request Body:**

```json
{
  "name": "Test User",
  "email": "test@example.com",
  "subject": "Portfolio Website",
  "message": "Hello, this is a test message."
}
```

### 2. Get All Contacts

**Method:** GET

**Endpoint:** `/api/contacts`

### 3. Get Contact by ID

**Method:** GET

**Endpoint:** `/api/contacts/1`

### 4. Update Contact

**Method:** PUT

**Endpoint:** `/api/contacts/1`

**Request Body:**

```json
{
  "name": "Test User Updated",
  "email": "test@example.com",
  "subject": "Updated Subject",
  "message": "Updated contact message."
}
```

### 5. Delete Contact

**Method:** DELETE

**Endpoint:** `/api/contacts/1`

## Input Validation

- All contact fields are required.
- Email addresses are validated.
- Contact IDs are validated before update and delete operations.
- Empty or invalid inputs are rejected.

## Error Handling

The API returns JSON responses for successful requests and errors.

Common HTTP status codes:

| Status Code | Description |
|---|---|
| 200 | Request successful |
| 201 | Contact created successfully |
| 400 | Invalid input |
| 404 | Contact not found |
| 500 | Internal server error |

## How to Run Locally

1. Install Node.js.
2. Clone this repository.
3. Open the project folder in a terminal.
4. Install dependencies:

```bash
npm install
```

5. Create a `.env` file inside the `backend` folder and configure the required environment variables, including `SESSION_SECRET`.
6. Start the server:

```bash
npm start
```

7. Open:

`http://localhost:3000`

The root endpoint displays the API project information and available contact endpoints.

## API Testing

The following operations were tested successfully using Postman against the live Render deployment:

- Create Contact
- Get All Contacts
- Get Contact by ID
- Update Contact
- Delete Contact

The API responses and database operations were verified successfully.

## Project Status

- REST API implemented using Express.js.
- SQLite database integration completed.
- Contact CRUD operations implemented.
- Input validation and error handling implemented.
- Backend deployed on Render.
- Live API testing completed.

## API Documentation

For detailed API documentation, including endpoints,
request examples, response formats, and error handling,
see [API_DOCUMENTATION.md](./API_DOCUMENTATION.md).
