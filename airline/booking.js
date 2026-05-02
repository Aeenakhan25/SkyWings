const API_URL = 'http://localhost:5000/api';

document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("flightBookingForm");
    const returnDateGroup = document.getElementById("return-date-group");
    const tripType = document.getElementById("trip-type");
    const flightsSection = document.getElementById("availableFlights");
    const flightList = document.getElementById("flightList");
    const fareInfoSection = document.getElementById("fareInfo");
    const fareList = document.getElementById("fareList");

    // Get Flight ID from URL
    const urlParams = new URLSearchParams(window.location.search);
    const selectedFlightID = urlParams.get('id') || 1;
    tripType.addEventListener("change", () => {
        returnDateGroup.style.display = (tripType.value === "round-trip") ? "block" : "none";
    });

    form.addEventListener("submit", async (e) => {
        e.preventDefault();

        if (!Auth.isLoggedIn()) {
            alert('You must be logged in to book a flight.');
            window.location.href = 'login.html';
            return;
        }

        // Show loading state on button
        const submitBtn = form.querySelector('button[type="submit"]');

        const passengerName = document.getElementById("passenger-name").value;
        const flightClass = document.getElementById("class").value;
        const departureDate = document.getElementById("departure").value;
        const passengerCountStr = document.getElementById("passengers").value;

        let passengerCount = parseInt(passengerCountStr);
        if (isNaN(passengerCount)) passengerCount = 1;

        // Calculate total amount 
        let baseFare;
        switch (flightClass) {
            case "economy": baseFare = 12000; break;
            case "premium": baseFare = 25000; break;
            case "business": baseFare = 50000; break;
            case "first": baseFare = 70000; break;
            default: baseFare = 15000;
        }
        const totalAmount = baseFare * passengerCount;

        // Prepare data
        const bookingData = {
            userID: 1,
            flightID: selectedFlightID,
            bookingDate: new Date().toISOString().split('T')[0],
            seatNumber: 'AUTO-' + Math.floor(Math.random() * 100),
            totalAmount: totalAmount,
            passengers: [
                {
                    name: passengerName,
                    age: 30,
                    gender: 'Male'
                }
            ]
        };

        const errorDiv = document.getElementById('error-message');
        errorDiv.style.display = 'none';

        try {
            const response = await Auth.fetchWithAuth(`${API_URL}/bookings`, {
                method: 'POST',
                body: JSON.stringify(bookingData)
            });

            if (!response) return;

            const result = await response.json();

            if (result.success) {
                // Show success message
                flightsSection.style.display = "block";
                flightsSection.innerHTML = `
                    <div class="container">
                        <div style="background: #d4edda; color: #155724; padding: 24px; border-radius: 8px; text-align: center;">
                            <h3>Booking Confirmed!</h3>
                            <p>Thank you, ${passengerName}. Your booking has been saved.</p>
                            <p><strong>Booking Reference:</strong> ${result.confirmationNumber}</p>
                            <p><strong>Total Paid:</strong> $${totalAmount}</p>
                        </div>
                    </div>
                `;
                fareInfoSection.style.display = "none";
                form.reset();
            } else {
                errorDiv.textContent = 'Booking failed: ' + (result.error || 'Unknown error');
                errorDiv.style.display = 'block';
            }
        } catch (error) {
            console.error('Error submitting booking:', error);
            errorDiv.textContent = 'Unable to connect to the server. Please try again later.';
            errorDiv.style.display = 'block';
        } finally {
            submitBtn.classList.remove("btn-loading");
        }
    });
});