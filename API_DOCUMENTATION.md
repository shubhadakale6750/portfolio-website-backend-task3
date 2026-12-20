# Portfolio Contact Management API - API Documentation

## 1. Overview

This document describes the contact-management REST API implemented with Node.js, Express.js, and SQLite (`better-sqlite3`). The API supports creating, reading, updating, and deleting portfolio contact messages.

## 2. Base URLs

- Live API base URL: `https://portfolio-backend-api-6ew4.onrender.com`
- API information endpoint: `GET /`
- Local development base URL: `http://localhost:3000`

All request bodies must use JSON with the header `Content-Type: application/json`.

## 3. Contact Data Model

| Field | Type | Description |
|---|---|---|
| `id` | Integer | Auto-incremented contact identifier |
| `name` | String | Contact sender's name |
| `email` | String | Contact sender's email address |
| `subject` | String | Message subject |
| `message` | String | Contact message body |
| `created_at` | Date/time | Record creation timestamp |

## 4. Endpoints

### 4.1 API information

- Method: `GET`
- Path: `/`
- Purpose: Returns the API name, technologies, and available contact CRUD endpoint paths.

### 4.2 Create a contact

- Method: `POST`
- Path: `/api/contacts`
- Required JSON body:

```json
{
  "name": "Test User",
  "email": "test@example.com",
  "subject": "Portfolio enquiry",
  "message": "Hello, this is a test message."
}
```

- Success status: `201 Created`
- Success response:

```json
{
  "success": true,
  "message": "Contact saved successfully!",
  "contactId": 1
}
```

- Validation errors: `400 Bad Request` when a required field is missing/empty or the email address is invalid.

### 4.3 Retrieve all contacts

- Method: `GET`
- Path: `/api/contacts`
- Success status: `200 OK`
- Success response shape:

```json
{
  "success": true,
  "totalContacts": 1,
  "data": [
    {
      "id": 1,
      "name": "Test User",
      "email": "test@example.com",
      "subject": "Portfolio enquiry",
      "message": "Hello, this is a test message.",
      "created_at": "2026-12-20 05:37:13"
    }
  ]
}
```

The `data` array is empty when there are no contact records.

### 4.4 Retrieve one contact

- Method: `GET`
- Path: `/api/contacts/:id`
- Example: `/api/contacts/1`
- Success status: `200 OK`
- Success response shape:

```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "Test User",
    "email": "test@example.com",
    "subject": "Portfolio enquiry",
    "message": "Hello, this is a test message.",
    "created_at": "2026-12-20 05:37:13"
  }
}
```

- Error statuses: `400 Bad Request` for an invalid ID; `404 Not Found` when no contact exists for the supplied ID.

### 4.5 Update a contact

- Method: `PUT`
- Path: `/api/contacts/:id`
- Example: `/api/contacts/1`
- Required JSON body:

```json
{
  "name": "Test User Updated",
  "email": "test@example.com",
  "subject": "Updated enquiry",
  "message": "The contact message has been updated."
}
```

- Success status: `200 OK`
- Success response:

```json
{
  "success": true,
  "message": "Contact updated successfully!"
}
```

- Error statuses: `400 Bad Request` for an invalid ID, missing/empty fields, or invalid email; `404 Not Found` when the contact does not exist.

### 4.6 Delete a contact

- Method: `DELETE`
- Path: `/api/contacts/:id`
- Example: `/api/contacts/1`
- Success status: `200 OK`
- Success response:

```json
{
  "success": true,
  "message": "Contact deleted successfully!"
}
```

- Error statuses: `400 Bad Request` for an invalid ID; `404 Not Found` when the contact does not exist.

## 5. Validation and Error Handling

- `name`, `email`, `subject`, and `message` are required for create and update operations.
- The API checks that the email has a valid basic email-address format.
- Contact IDs must be positive integers.
- The API returns JSON error responses for validation failures and missing contact records.
- Unexpected database/server errors return `500 Internal Server Error`.

## 6. Postman Verification

The live deployment was manually tested with Postman for:

1. Create contact (`POST /api/contacts`).
2. Retrieve all contacts (`GET /api/contacts`).
3. Retrieve one contact (`GET /api/contacts/:id`).
4. Update a contact (`PUT /api/contacts/:id`).
5. Delete a contact (`DELETE /api/contacts/:id`).
6. Missing required field validation (`400`).
7. Invalid email validation (`400`).
8. Invalid contact ID validation (`400`).
9. Non-existent contact lookup (`404`).

## 7. Deployment

The live API is hosted on Render at `https://portfolio-backend-api-6ew4.onrender.com`.
The portfolio frontend is hosted separately at `https://my-portfolio-5ojr.onrender.com`.
