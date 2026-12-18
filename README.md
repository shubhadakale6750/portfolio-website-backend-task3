\# Portfolio Website – Backend API



\## Project Overview

This project is a personal portfolio website with a REST API backend developed using Node.js, Express.js, and SQLite.



The backend supports Create, Read, Update, and Delete (CRUD) operations for contact messages.



\## Technologies Used

\- Node.js

\- Express.js

\- SQLite

\- better-sqlite3

\- JavaScript

\- Postman



\## Database Structure



\### Contacts Table

\- id

\- name

\- email

\- subject

\- message

\- created\_at



\### Users Table

\- id

\- name

\- email

\- password

\- created\_at



\## API Endpoints



| Method | Endpoint | Description |

|---|---|---|

| POST | /api/contacts | Create a contact |

| GET | /api/contacts | Get all contacts |

| GET | /api/contacts/:id | Get one contact |

| PUT | /api/contacts/:id | Update a contact |

| DELETE | /api/contacts/:id | Delete a contact |



\## Input Validation

\- All contact fields are required.

\- Email addresses are validated.

\- Contact IDs are validated before update and delete operations.



\## Error Handling

The API returns JSON responses for successful requests and errors, including validation errors and missing contacts.



\## How to Run the Project



1\. Install Node.js.

2\. Open the project folder in the terminal.

3\. Install backend dependencies.

4\. Configure the backend `.env` file with a secure SESSION\_SECRET.

5\. Start the backend:



```bash

node backend/server.js

```



6\. Open http://localhost:3000



\## API Testing

All five contact API operations were tested successfully using Postman.



\## Project Status

CRUD operations, SQLite database connection, input validation, and error handling have been implemented.

\## API Request Examples



\### 1. Create Contact

\*\*Method:\*\* POST



\*\*URL:\*\* `/api/contacts`



\*\*Request Body:\*\*

```json

{

&#x20; "name": "Shubhada",

&#x20; "email": "shubhada@example.com",

&#x20; "subject": "Portfolio Website",

&#x20; "message": "Hello, this is a test message."

}

```



\### 2. Get All Contacts

\*\*Method:\*\* GET



\*\*URL:\*\* `/api/contacts`



\### 3. Get Single Contact

\*\*Method:\*\* GET



\*\*URL:\*\* `/api/contacts/1`



\### 4. Update Contact

\*\*Method:\*\* PUT



\*\*URL:\*\* `/api/contacts/1`



\*\*Request Body:\*\*

```json

{

&#x20; "name": "Shubhada Updated",

&#x20; "email": "shubhada@example.com",

&#x20; "subject": "Updated Portfolio Website",

&#x20; "message": "Updated test message."

}

```



\### 5. Delete Contact

\*\*Method:\*\* DELETE



\*\*URL:\*\* `/api/contacts/1`



\## Common HTTP Status Codes

\- 200 – Request successful

\- 201 – Contact created successfully

\- 400 – Invalid input

\- 404 – Contact not found

\- 500 – Internal server error
## Task 4: User Authentication & Session Management

- User Registration using bcrypt password hashing.
- User Login with password verification.
- User Logout with session destruction.
- Express Session Management.
- Input validation and error handling.

### Authentication API Endpoints

POST /api/register
POST /api/login
POST /api/logout

### Testing
Registration, Login, Logout and Session tests completed successfully.
## Task 4: User Authentication & Session Management

### Authentication Features

- User Registration with input validation.
- Password hashing using bcrypt.
- User Login with password verification.
- User Logout with session destruction.
- Session management using Express Session.
- Protected Profile Route.
- Password Reset functionality.
- Error handling for invalid requests.
- SQLite database integration.

### Authentication API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/register | Register a new user |
| POST | /api/login | Login user |
| POST | /api/logout | Logout user |
| POST | /api/forgot-password | Request password reset |
| POST | /api/reset-password | Reset user password |
| GET | /api/profile | Access protected user profile |

### Security Measures

- Passwords are hashed using bcrypt before storing them in the database.
- Passwords are never returned in API responses.
- Express Session manages user login sessions.
- HTTP-only session cookies are configured.
- Protected routes require an authenticated session.
- Input validation is implemented.
- Sensitive configuration is stored in environment variables.

### Authentication Testing

The following authentication features were tested successfully using Postman:

- User Registration
- User Login
- User Logout
- Password Reset
- Session Management
- Protected Profile Access
- Unauthorized access after Logout

### Project Status

Task 3: REST API & Backend Development – Completed.

Task 4: User Authentication & Session Management – Local implementation and testing completed. Deployment and final documentation verification pending.

### Environment Configuration

Create a `.env` file inside the backend folder and configure:

SESSION_SECRET=your_secure_random_secret

Never upload the `.env` file or expose your actual session secret publicly.
