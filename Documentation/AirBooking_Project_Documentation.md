# AIRBOOKING
## Online Flight Booking and Management System

**Project Documentation**

---

## 1. Introduction

AirBooking is a web-based flight booking and management system developed to simplify the process of searching for flights, selecting seats, booking tickets and tracking flight information.

The application provides separate interfaces for customers and administrators. Customers can manage their bookings, while administrators can manage user registration approvals and other administrative operations.

## 2. Problem Statement

Traditional flight booking processes can involve multiple steps and separate platforms for searching, booking and managing travel information.

AirBooking aims to provide an integrated platform that makes these operations easier through a centralized web application.

## 3. Project Objectives

- Develop a user-friendly flight booking application.
- Provide secure user authentication.
- Enable customers to search and view flight details.
- Implement seat selection and booking functionality.
- Provide a payment workflow.
- Allow customers to view their trips and flight status.
- Provide administrator controls for user account management.
- Send email notifications for account approval and rejection.

## 4. System Requirements

### Hardware Requirements

- Computer or laptop
- Minimum 4 GB RAM
- Internet connection
- Sufficient storage for project dependencies

### Software Requirements

- Windows or Linux operating system
- Python
- Django
- React.js
- Node.js and npm
- SQLite
- Redis
- Celery
- Visual Studio Code or another code editor

## 5. Technologies Used

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| Vite | Frontend development server and build |
| Python | Backend programming |
| Django | Backend framework |
| Django REST Framework | API development |
| SQLite | Database |
| JWT | Authentication |
| Celery | Background task processing |
| Redis | Message broker |
| Gmail SMTP | Email notifications |

## 6. System Modules

### 6.1 Customer Module

Provides customer registration, login, flight searching, flight details, seat selection, booking, payment workflow, trip history and flight tracking.

### 6.2 Authentication Module

Manages user authentication and access to protected application features using JWT-based authentication.

### 6.3 Flight Module

Handles flight listing, searching and retrieval of flight details.

### 6.4 Booking Module

Manages seat selection, booking information and customer trip records.

### 6.5 Payment Module

Provides the payment workflow associated with flight reservations.

### 6.6 Administrator Module

Allows administrators to access the dashboard and manage registered users, including pending account approvals and rejections.

### 6.7 Email Notification Module

Uses Celery and Redis to process account approval and rejection email notifications asynchronously.

## 7. System Architecture

The application follows a client-server architecture.

1. The React frontend provides the user interface.
2. The frontend communicates with the Django backend through REST APIs.
3. Django processes requests and interacts with the SQLite database.
4. JWT authentication protects authorized endpoints.
5. Celery and Redis handle background email notification tasks.

## 8. Database Design

The application uses SQLite for persistent data storage.

The database supports information related to:

- User accounts
- Flight information
- Booking records
- Seat selections
- Payment records
- Flight status information

*Insert the actual database schema or ER diagram here.*

## 9. Application Workflow

### Customer Workflow

Registration → Login → Flight Search → Flight Details → Seat Selection → Booking → Payment → My Trips → Flight Tracking

### Administrator Workflow

Admin Login → Dashboard → View Registered Users → Review Pending Accounts → Approve or Reject → Email Notification

## 10. Testing

The following functional test cases should be documented with actual test results.

| Test Case | Expected Result |
|---|---|
| Customer login | User authentication succeeds |
| Flight search | Available flight results are displayed |
| Flight details | Selected flight information is displayed |
| Seat selection | Customer can select seats |
| Booking | Booking information is saved |
| Payment | Payment workflow responds correctly |
| My Trips | Customer booking records are displayed |
| Flight tracking | Flight status is displayed when available |
| User approval | Administrator can approve pending users |
| User rejection | Administrator can reject pending users |
| Email notification | Appropriate notification is sent |

## 11. Security Features

- JWT-based authentication
- Protected API endpoints
- Administrator access controls
- Environment-based configuration for sensitive credentials
- Password handling through Django authentication

## 12. Limitations

Document any features that depend on external services, such as live airline information and production payment gateway integration.

## 13. Future Enhancements

- Production payment gateway integration
- Real-time airline API integration
- Cloud deployment
- Advanced booking analytics
- Additional notification services

## 14. Conclusion

AirBooking demonstrates the development of an integrated flight booking and management application using modern frontend and backend technologies. It provides customer booking workflows and administrative account management in a centralized platform.