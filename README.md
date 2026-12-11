# CityCare Clinic

A responsive, browser-based hospital appointment booking interface built with HTML, CSS, and vanilla JavaScript.

## Features

- Four-step appointment booking flow
- Department and clinician selection
- Available date and 30-minute time slots
- Patient details and confirmation review
- Upcoming, past, and cancelled appointment views
- Appointment search by patient name or phone number
- Appointment cancellation
- Automatic light/dark theme support
- Browser persistence using `localStorage`

## Departments

The demo includes:

- General Medicine
- Cardiology
- Dermatology
- Orthopedics
- Pediatrics
- Dental Care

## Getting Started

No build tools or dependencies are required.

1. Clone or download this repository.
2. Open `index.html` directly in a web browser.

For a local server with automatic MIME and path handling:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Project Structure

```text
.
|-- index.html          # Page structure and booking panels
|-- style.css           # Layout, components, responsive styles, and themes
|-- script.js           # Booking flow, validation, and appointment management
|-- css/
|   `-- style.css       # Compatibility symlink to style.css
`-- js/
    `-- script.js       # Compatibility symlink to script.js
```

## How It Works

The application maintains its state in the browser:

- `wm_appointments` stores booked appointments.
- `wm_taken_slots` stores reserved appointment slots.

Generated busy slots simulate a clinic's existing schedule. Because this project has no backend or database, appointment data is private to the current browser and is not synchronized across devices.

## Usage

1. Choose a department and clinician.
2. Select an available date and time.
3. Enter patient details and confirm.
4. Review the appointment and book it.
5. Open **My appointments** to search or cancel appointments.

## Browser Support

The interface uses standard modern web features and works in current versions of Chrome, Firefox, Edge, and Safari.
