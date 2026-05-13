$baseUrl = if ($env:NISTULA_API_URL) { $env:NISTULA_API_URL } else { "http://localhost:4000" }

$payloads = @(
  @{
    source = "whatsapp"
    guest_name = "Rahul Sharma"
    message = "Is the villa available from April 20 to 24? What is the rate for 2 adults?"
    timestamp = "2026-05-05T10:30:00Z"
    booking_ref = "NIS-2024-0891"
    property_id = "villa-b1"
  },
  @{
    source = "airbnb"
    guest_name = "Maya Kapoor"
    message = "What time can we check in and what is the WiFi password?"
    timestamp = "2026-05-05T11:00:00Z"
    booking_ref = "NIS-2024-0892"
    property_id = "villa-b1"
  },
  @{
    source = "instagram"
    guest_name = "Arjun Mehta"
    message = "The AC is not working and I am not happy. I want this fixed now."
    timestamp = "2026-05-05T12:00:00Z"
    booking_ref = "NIS-2024-0893"
    property_id = "villa-b1"
  }
)

foreach ($payload in $payloads) {
  $json = $payload | ConvertTo-Json
  Invoke-RestMethod -Method Post -Uri "$baseUrl/webhook/message" -ContentType "application/json" -Body $json
}
