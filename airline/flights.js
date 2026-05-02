const API_URL = 'http://localhost:5000/api';

document.addEventListener("DOMContentLoaded", () => {
    const filterForm = document.getElementById("scheduleFilter");
    const tableBody = document.getElementById("flightTableBody");

    // Fetch and display flights
    const fetchFlights = async (filters = {}) => {
        try {
            const queryParams = new URLSearchParams(filters).toString();
            const response = await fetch(`${API_URL}/flights?${queryParams}`);
            const flights = await response.json();

            displayFlights(flights);
        } catch (error) {
            console.error('Error fetching flights:', error);
            tableBody.innerHTML = '<tr><td colspan="7">Failed to load flight schedule.</td></tr>';
        }
    };

    const displayFlights = (flights) => {
        tableBody.innerHTML = '';
        if (flights.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="7">No flights found matching your criteria.</td></tr>';
            return;
        }

        flights.forEach(flight => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${flight.FlightNumber}</td>
                <td>${flight.Origin}</td>
                <td>${flight.Destination}</td>
                <td>${new Date(flight.DepartureTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</td>
                <td>${new Date(flight.ArrivalTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</td>
                <td><span class="status-${flight.Status.toLowerCase().replace(' ', '-')}">${flight.Status}</span></td>
                <td><a href="booking.html?id=${flight.FlightID}" class="btn btn-primary"><i class="fas fa-ticket-alt"></i> Book</a></td>
            `;
            tableBody.appendChild(row);
        });
    };

    // Filter functionality
    filterForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const filters = {
            date: document.getElementById("filter-date").value,
            origin: document.getElementById("filter-origin").value,
            destination: document.getElementById("filter-destination").value
        };
        fetchFlights(filters);
    });

    // Load all flights initially
    fetchFlights();
});
