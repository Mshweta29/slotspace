# SlotSpace

A web dashboard that simulates an RFID-based parking system. Register vehicles, "scan" an RFID card to mark entry or exit, and see fees, history and live slot occupancy.

**Live demo:** https://slotspace-parking.netlify.app/

## Why I built this

This project is inspired by my college IoT project, an RFID-based parking system. The physical setup was not in good condition anymore, so I could not show it working. I built SlotSpace to recreate how that system worked in software: a card is scanned at the gate, the system recognises the vehicle, records the entry time, and calculates the fee on exit.

There is no real RFID hardware in this version. The card scan is simulated by typing the RFID ID into the Parking Control page.

## Features

- Register a vehicle with owner name, mobile number, PAN or Driving Licence number, and vehicle number
- Input validation with clear error messages (document check is format-only, it does not verify authenticity)
- Automatic RFID card ID for every vehicle (`SS-0001`, `SS-0002`, ...)
- Simulated card scan: the first scan records entry, the second records exit
- Fee calculated by vehicle type and time parked, rounded up to started hours
- Dashboard with totals, revenue, recent entries and exits, and a 50-slot occupancy map
- Parking history with duration and fee for every completed session
- Search vehicles, delete vehicles, load demo data, reset data
- Data is saved in the browser with `localStorage`

## Fee rates

| Vehicle | First hour | Each extra hour |
|---|---|---|
| Bike | Rs 15 | Rs 10 |
| Car | Rs 30 | Rs 20 |
| SUV | Rs 40 | Rs 25 |
| Other | Rs 30 | Rs 20 |

## How to run

No install or build step needed.

1. Download or clone this repository
2. Open `index.html` in a browser
3. Go to **Vehicles** and click **Load demo data** to see the dashboard filled in

To try it yourself: register a vehicle, copy its RFID ID from the Vehicles page, then paste it in **Parking Control** once to enter and again to exit.

## Project structure

```
SlotSpace/
  index.html          page layout and all views
  css/style.css       styling, layout and theme
  js/validation.js    input checks (mobile, PAN, licence, vehicle number)
  js/storage.js       reading and writing localStorage
  js/vehicles.js      registration, entry/exit logic, fee calculation, demo data
  js/app.js           UI rendering and event handling
  assets/             logo and illustrations (SVG)
```

I split the JavaScript by responsibility so each file does one job. The logic files (`validation.js`, `storage.js`, `vehicles.js`) do not touch the page, and only `app.js` updates the screen.

## Built with

HTML, CSS and JavaScript (no frameworks or libraries).

## AI assistance

I used an AI assistant (Claude) while building this project. It helped me understand how to separate the JavaScript into different files, and it helped write parts of the CSS and code. I made the decisions on the project idea, name, features and design theme, tested it, and went through the code to understand how each part works.

## What I learned

- How to turn a real hardware system (RFID gate, card, entry and exit) into a software flow
- Splitting JavaScript into separate files and keeping logic separate from UI code
- Writing and testing validation rules, including handling edge cases like spaces, hyphens and lowercase input
- Storing and reading data with `localStorage`, and handling errors when saving fails
- Building layouts with CSS Grid and Flexbox, making them responsive, and designing a consistent dark theme
- Generating UI from data with JavaScript and escaping user input before showing it on the page
- Calculating time-based fees and handling rounding

## Limitations and future work

- Everything runs in the browser, so data is stored only on one device and there is no real login
- RFID scanning is simulated, not read from hardware
- Possible next steps: a Node.js backend with a database, real login, CSV export, charts for revenue, and connecting to a real RFID reader (for example ESP32 or Arduino with an RC522 module)

## Author

Shweta Madde, [LinkedIn](https://www.linkedin.com/in/shweta-madde/) , [GitHub](https://github.com/Mshweta29)
