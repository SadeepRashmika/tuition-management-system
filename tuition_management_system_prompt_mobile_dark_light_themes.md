# Tuition Management System -- Complete Development Prompt

Develop a modern, responsive, and user-friendly **Tuition Class
Management System** with five different user roles:

1.  Super Admin
2.  Owner
3.  Card Marker (Attendance Marker)
4.  Teacher
5.  Student

Each role must have a separate dashboard and role-based access
permissions. The system should include student registration, class
management, attendance tracking, payment management, online
examinations, assignments, learning materials, announcements, and
financial reports.

## 1. Authentication and User Management

-   Create a secure login system for all five user roles.
-   Each user must log in using their assigned username and password.
-   Implement role-based authentication and authorization.
-   Users should only access the features permitted for their roles.
-   Allow users to change their passwords.
-   Implement secure password hashing and session management.

## 2. Student Registration and Approval

-   Display a student registration form on the public home page.
-   Students should be able to register by entering their personal
    details.
-   Automatically generate a unique Registration Number (Reg No) when a
    student submits the registration form.
-   New student registrations must remain pending until approved by the
    Owner or Super Admin.
-   After approval, the student should receive their username and
    password.
-   Students can then log in using their assigned credentials.
-   Students should be able to view and edit their profile information.

## 3. Student Dashboard

Students should be able to:

-   View their personal profile and edit their details.
-   Browse available tuition classes.
-   Enroll in multiple classes.
-   Submit enrollment requests to join classes.
-   Wait for approval from the relevant Teacher before accessing a
    class.
-   View their enrolled classes.
-   View class timetables and schedules.
-   View teacher-uploaded lecture notes and learning materials.
-   Download lecture materials.
-   View teacher-created weekly work plans and study plans.
-   View important class announcements and special notices.
-   Access a Question and Answer (Q&A) section.
-   Ask questions related to their enrolled classes.
-   View answers provided by teachers or other students enrolled in the
    same class.
-   Submit assignments online.
-   Participate in online examinations.
-   View examination results and assignment feedback.
-   View attendance records.
-   View payment status and payment history.

## 4. Teacher Management

-   Teachers cannot create their own accounts.
-   Only the Owner or Super Admin can create teacher accounts.
-   Automatically generate a unique Teacher ID when creating an account.
-   Provide teachers with their login credentials.
-   Teachers can log in and change their passwords.
-   Teachers can edit their profile information.

Teachers should be able to:

-   Create and manage their own tuition classes.
-   Automatically receive a unique Class Number when creating a class.
-   Set class names, descriptions, dates, times, and other details.
-   Set and update class fees.
-   Decide the class fees independently.
-   Display class fees to students.
-   View student enrollment requests.
-   Approve or reject student enrollment requests.
-   View students enrolled in their classes.
-   View student personal information.
-   Upload lecture notes, PDFs, documents, presentations, and other
    learning materials.
-   Update weekly work plans and study schedules.
-   Create and manage online assignments.
-   Create and manage online examinations.
-   Add questions, answers, marks, examination duration, and deadlines.
-   Evaluate submitted assignments and examinations.
-   Publish examination results.
-   Participate in the class Q&A section.
-   Answer questions asked by students.
-   View and manage student attendance.
-   View attendance reports by date and month.
-   Send special announcements and notices to students.
-   Manage class advertisements.
-   Reset student passwords when necessary.

## 5. Card Marker (Attendance Marker) Management

-   Only the Owner or Super Admin can create Card Marker accounts.
-   Automatically generate a unique Card Marker ID.
-   Card Markers should have their own login credentials.

Card Markers should be able to:

-   View all classes in the system.
-   Select a particular class.
-   Search for students using their Registration Number.
-   View student names and relevant information.
-   Mark student attendance by clicking a simple attendance button or
    checkbox.
-   Record attendance for the correct class and date.
-   Prevent duplicate attendance records for the same student, class,
    and date.
-   View the total number of students attending each class.
-   View attendance information by individual date.
-   Filter attendance records by date, month, and class.
-   View attendance summaries and reports.

Card Markers should only have permission to access student information
required for attendance management. They must not have permission to
modify student profiles or other administrative data.

## 6. Attendance Management

Implement a complete attendance management system.

-   Allow Card Markers and Teachers to mark student attendance.
-   Record attendance with the class ID, student registration number,
    date, and status.
-   Display the total attendance count for each class.
-   Generate daily, monthly, and date-range attendance reports.
-   Allow Teachers and Owners to view attendance records.
-   Allow filtering by student, class, date, and month.
-   Prevent duplicate attendance entries.

## 7. Payment and Class Fee Management

-   Teachers should be able to decide and update their class fees.
-   Display the relevant class fee to students.
-   Owners should be able to manage student payments.
-   Allow the Owner to view payment details for each student.
-   When a student makes a payment, the Owner can mark it as Paid.
-   Maintain payment history for every student.
-   Allow Teachers to reset student passwords when necessary, but only
    Owners should manage financial records unless explicitly authorized.

Generate financial reports including:

-   Daily income.
-   Monthly income.
-   Annual income.
-   Class-wise income.
-   Student-wise payment details.
-   Paid and unpaid student lists.
-   Total income for selected date ranges.

Provide filters to easily view financial information.

## 8. Owner Dashboard

The Owner should have complete management capabilities for the tuition
institute.

### User Management

-   Approve or reject student registrations.
-   View, search, update, and manage student accounts.
-   Reset student passwords.
-   Create, update, and manage Teacher accounts.
-   Generate unique Teacher IDs.
-   Create and manage Card Marker accounts.
-   View all system users.

### Class Management

-   View all classes.
-   Create, update, and manage classes.
-   View class details and enrolled students.
-   Manage class schedules and timetables.
-   View class fees.
-   Monitor class activities.

### Payment Management

-   View all student payments.
-   Mark payments as Paid.
-   View unpaid and paid student lists.
-   Generate financial reports.
-   View daily, monthly, and annual income.

### Other Features

-   Create and publish advertisements.
-   Manage special announcements.
-   View overall system statistics.
-   Monitor teachers, students, classes, and attendance.
-   Reset student passwords when necessary.

## 9. Super Admin Dashboard

The Super Admin must have complete control over the entire system.

The Super Admin should be able to:

-   Manage all Owners.
-   Manage all Teachers.
-   Manage all Card Markers.
-   Manage all Students.
-   Approve and reject student registrations.
-   Create, update, and delete user accounts.
-   Reset passwords for all users.
-   Manage all tuition classes.
-   View all attendance records.
-   View and manage payment records.
-   Access all financial reports.
-   Manage class advertisements and announcements.
-   Monitor all system activities.
-   Access all dashboards and reports.
-   Manage system-wide settings and permissions.

The Super Admin must have unrestricted administrative access to the
entire platform.

## 10. Question and Answer (Q&A) System

Implement a class-specific Q&A discussion section.

-   Students enrolled in a class can ask questions.
-   Teachers can answer student questions.
-   Other students enrolled in the same class can also answer questions.
-   Display questions and answers in a discussion-style interface.
-   Show the question author's name and submission date.
-   Allow users to view previous questions and answers.
-   Only authorized class members should access their class discussions.

## 11. Online Assignment and Examination System

Teachers should be able to:

-   Create online assignments.
-   Set assignment titles, descriptions, deadlines, and maximum marks.
-   Upload assignment instructions and supporting files.
-   Create online examinations.
-   Add different types of questions.
-   Set examination duration and start/end dates.
-   Set marks for each question.
-   Publish examinations to enrolled students.

Students should be able to:

-   View available assignments.
-   Submit assignments online.
-   Upload required files.
-   Participate in online examinations.
-   Submit answers before the deadline.
-   View results after the Teacher publishes them.

## 12. Timetable and Work Plan Management

-   Teachers should be able to create and update class timetables.
-   Display class dates and times to enrolled students.
-   Teachers should be able to create weekly and monthly student work
    plans.
-   Students should be able to view their work plans.
-   Owners should be able to monitor class schedules.

## 13. Advertisement and Announcement Management

-   Owners, Teachers, and Super Admins should be able to publish
    announcements according to their permissions.
-   Display advertisements on relevant dashboards and class pages.
-   Allow Teachers to send special notices to students enrolled in their
    classes.
-   Display important notices on student dashboards.
-   Include announcement titles, descriptions, dates, and optional
    attachments.

## 14. Reports and Analytics

Create a dashboard with useful statistics and visual reports.

Include:

-   Total students.
-   Total teachers.
-   Total classes.
-   Total Card Markers.
-   Daily attendance.
-   Monthly attendance.
-   Class-wise attendance.
-   Daily income.
-   Monthly income.
-   Annual income.
-   Paid and unpaid payments.
-   Student enrollment statistics.

Provide interactive charts, summary cards, tables, and date filters.

## 15. User Interface and Design Requirements

Create a professional, modern, clean, and responsive user interface.

Requirements:

-   Responsive design for desktop, tablets, and mobile devices.
-   Separate dashboards for each user role.
-   Modern sidebar navigation.
-   Dashboard summary cards.
-   Clean tables with search, sorting, and filtering.
-   User-friendly forms with proper validation.
-   Confirmation messages for important actions.
-   Notification system.
-   Consistent colors, typography, spacing, and icons.
-   Easy-to-use navigation.
-   **Mobile-first responsive design:** Design and develop the entire system using a mobile-first approach. All pages, dashboards, forms, tables, charts, and components must be fully optimized for smartphones, tablets, and desktop devices.
-   Ensure that all pages work smoothly on different screen sizes without broken layouts or unnecessary horizontal scrolling.
-   Provide mobile-friendly navigation, such as a collapsible sidebar or hamburger menu.
-   Make buttons, input fields, dropdowns, and other interactive elements easy to use on touch screens.
-   Optimize tables for mobile devices using responsive layouts, scrollable tables where necessary, or card-based views.
-   Ensure that images, PDFs, lecture materials, and other content display properly on mobile devices.
-   Optimize loading speed and performance, especially for users accessing the system through mobile data connections.
-   Maintain a consistent and user-friendly experience across Android, iOS, tablets, laptops, and desktop computers.
-   Ensure that all five role-based dashboards (Super Admin, Owner, Card Marker, Teacher, and Student) are fully functional and easy to use on mobile devices. Do not simply shrink the desktop layout; provide an appropriate mobile experience.
-   **Light and Dark Theme Support:** Provide both Light Mode and Dark Mode across the entire system, including all five role-based dashboards and every page, form, table, chart, modal, and navigation component.
-   Add an easily accessible theme toggle so users can switch between Light Mode and Dark Mode at any time.
-   Support an optional System Default setting that follows the user's device or operating-system theme preference.
-   Remember each user's selected theme across sessions, so their preference remains active after logging out and logging back in or opening the system on the same device.
-   Apply consistent colors, backgrounds, text, borders, icons, and interactive states in both themes. Ensure readable text, sufficient color contrast, and clear focus, hover, active, disabled, and error states.
-   Ensure charts, tables, notifications, and uploaded content remain readable and visually consistent in both themes.
-   Avoid hard-coded colors that prevent proper theme switching. Use centralized theme variables or design tokens so both themes can be maintained consistently.
-   Make the theme switch work smoothly on desktop, tablets, and mobile devices without breaking the responsive layout.

## 16. Database and Technical Requirements

Design a well-structured relational database.

Suggested database entities:

-   Users
-   Roles
-   Students
-   Teachers
-   Owners
-   CardMarkers
-   Classes
-   ClassEnrollments
-   Attendance
-   Payments
-   LectureMaterials
-   WorkPlans
-   Assignments
-   AssignmentSubmissions
-   Examinations
-   ExaminationQuestions
-   ExaminationSubmissions
-   ExamResults
-   Questions
-   Answers
-   Announcements
-   Advertisements
-   Timetables
-   Notifications

Use proper primary keys, foreign keys, relationships, validation, and
database constraints.

Ensure:

-   Secure authentication.
-   Role-based access control.
-   Data integrity.
-   Proper error handling.
-   Secure file uploads.
-   Password hashing.
-   Prevention of duplicate records.
-   Database backup support.

## 17. Important Business Rules

1.  Students must be approved by the Owner or Super Admin before
    receiving access to the system.
2.  Each student must have a unique Registration Number.
3.  Students must receive Teacher approval before accessing an enrolled
    class.
4.  Teachers cannot register themselves; their accounts must be created
    by the Owner or Super Admin.
5.  Each Teacher must have a unique Teacher ID.
6.  Each class must have a unique Class Number.
7.  Card Marker accounts must be created by the Owner or Super Admin.
8.  Card Markers can only mark and view attendance-related information.
9.  Teachers can only manage their assigned classes and students
    enrolled in those classes.
10. Owners can manage the tuition institute and its users.
11. Super Admins have complete system-wide control.
12. All attendance, payment, enrollment, and examination records must be
    stored accurately.

## Final Development Instruction

Build this as a fully functional Tuition Management System, not just a
UI prototype or static dashboard.

Implement all frontend pages, backend functionality, database
relationships, authentication, authorization, CRUD operations, and
role-specific dashboards.

Ensure all buttons, forms, filters, tables, and actions work correctly.

Use realistic sample data for testing and make the system scalable,
secure, maintainable, and suitable for real-world tuition institute
operations.

Before completing development, test every user role and verify that
permissions and workflows work correctly.

## Additional Recommended Features

Consider adding these features to make the system more suitable for a
real-world tuition institute:

1.  **SMS / WhatsApp Notifications:** Send class date reminders, payment
    reminders, and special notices.
2.  **QR Code Attendance:** Allow Card Markers to scan student QR codes
    instead of manually entering Registration Numbers.
3.  **Payment Receipt Generation:** Generate downloadable PDF receipts
    when payments are recorded.
4.  **Audit Logs:** Record who performed each important action and when
    it happened.
5.  **Multiple Class Support:** Allow one Teacher to manage multiple
    classes.

## Important Workflow Note

Keep student registration approval and class enrollment approval as two
separate workflows:

-   First, the Owner or Super Admin approves the student's registration
    to the system.
-   After the student logs in, the student can request to enroll in a
    class.
-   The relevant Teacher then approves or rejects that class enrollment
    request.

This ensures that registering for the platform does not automatically
grant access to every tuition class.
